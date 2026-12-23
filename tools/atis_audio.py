#!/usr/bin/env python3
"""Makes the radio recordings on the METAR cards: each card's S: text (an ATIS, or an ASOS
broadcast at an airport without a tower), spoken and made to sound like an aircraft radio.

  python3 tools/atis_audio.py           make the recordings that are missing
  python3 tools/atis_audio.py --all     make every recording again (after changing the voice or the sound)
  python3 tools/atis_audio.py --prune   also delete recordings that no card uses any more

Each recording is named after a hash of its text, so changing a card's S: text needs a new one;
tools/build.mjs stops and says so. Writes audio/<atis|asos>-<hash>.mp3, and beside it a .json with
the length and the time each sentence starts (the app marks the sentence being spoken). The build
copies the recordings the cards use into docs/audio/.

Speech: Kokoro-82M (Apache-2.0, https://huggingface.co/hexgrad/Kokoro-82M), run on this computer
through the kokoro-onnx package. The first run downloads the model (about 330 MB) and the voices
from Hugging Face into ~/.cache/pilot-duo-tts.
Needs Python 3.10+, `pip install kokoro-onnx soundfile scipy`, and ffmpeg.

MP3, because every browser plays it and the Claude artifact host serves it (it refuses .m4a and .aac).

Radio: the band a VHF airband receiver passes (about 300 to 3,000 Hz), compressed and lightly
clipped like a broadcast chain, with receiver hiss, a little static and slow fading. The noise is
seeded from the text, so making a recording again gives the same sound.
"""
import argparse, glob, hashlib, json, os, re, subprocess, sys, tempfile, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'audio')
CACHE = os.path.join(os.path.expanduser('~'), '.cache', 'pilot-duo-tts')
HF = 'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/'
# A person records an ATIS; an ASOS broadcast is a computer voice, so it gets a different one.
VOICE = {'atis': 'am_michael', 'asos': 'am_echo'}
SPEED = 1.0
SR = 24000
# Said letter by letter on the radio; Kokoro would read them as words.
SAY = [(r'\bILS\b', 'I L S'), (r'\bRVR\b', 'R V R')]


def kind(text):
    """ATIS: '<Airport> information <Letter>. ...'; ASOS: '<Airport>, automated weather observation. ...'
    The same rule as radioKind() in tools/build.mjs."""
    if re.match(r'^[A-Z][\w .\'-]* information [A-Z][a-z]+\. ', text): return 'atis'
    if re.match(r'^[A-Z][\w .\'-]*, automated weather observation\. ', text): return 'asos'
    return None


def name(text):
    return kind(text) + '-' + hashlib.sha1(text.encode('utf-8')).hexdigest()[:10]


def sentences(text):
    return [s for s in re.split(r'(?<=\.)\s+', text) if s]


def card_texts():
    """The S: text of every card, joined the way tools/build.mjs joins it."""
    out = []
    for f in sorted(glob.glob(os.path.join(ROOT, 'content', '[0-9]*.txt'))):
        field = None
        for raw in open(f, encoding='utf-8'):
            line = raw.rstrip()
            if line.lstrip().startswith('#'): continue
            if not line.strip() or line.startswith('@'): field = None; continue
            m = re.match(r'^(Q|A|N|S|F|B|R|ID):\s?(.*)$', line)
            if m:
                field = m.group(1)
                if field == 'S': out.append([f, m.group(2)])
                continue
            if field == 'S': out[-1][1] += ' ' + line.strip()
    texts = []
    for f, t in out:
        t = re.sub(r'\s+', ' ', t).strip()
        if not kind(t): sys.exit(f'{os.path.basename(f)}: S: text must start "<Airport> information <Letter>." or "<Airport>, automated weather observation.": {t[:60]}')
        texts.append(t)
    return texts


def fetch(url, path):
    if os.path.exists(path): return path
    os.makedirs(os.path.dirname(path), exist_ok=True)
    print('downloading', url)
    tmp = path + '.part'
    urllib.request.urlretrieve(url, tmp)
    os.replace(tmp, path)
    return path


def engine():
    import numpy as np
    from kokoro_onnx import Kokoro
    model = fetch(HF + 'onnx/model.onnx', os.path.join(CACHE, 'model.onnx'))
    voices = {v: np.fromfile(fetch(HF + f'voices/{v}.bin', os.path.join(CACHE, v + '.bin')), dtype=np.float32).reshape(-1, 1, 256) for v in set(VOICE.values())}
    pack = os.path.join(CACHE, 'voices-' + '-'.join(sorted(voices)) + '.npz')
    if not os.path.exists(pack): np.savez(pack, **voices)
    return Kokoro(model, pack)


def speak(k, text, voice, rng):
    """Each sentence is spoken on its own and joined with short pauses, as a recorded ATIS sounds.
    Returns the speech and the time (seconds) each sentence starts."""
    import numpy as np
    out, starts, at = [], [], 0
    for s in sentences(text):
        for pat, rep in SAY: s = re.sub(pat, rep, s)
        a, sr = k.create(s, voice=voice, speed=SPEED, lang='en-us')
        assert sr == SR
        idx = np.where(np.abs(a) > 0.01)[0]
        if len(idx): a = a[max(0, idx[0] - 1200): idx[-1] + 1900]  # keep 50 ms before and 80 ms after, so soft first and last sounds stay
        gap = np.zeros(int(SR * rng.uniform(0.28, 0.42)), np.float32)
        starts.append(at / SR)
        out += [a, gap]; at += len(a) + len(gap)
    return np.concatenate(out[:-1]), starts


def radio(x, rng, hiss_db=-29, drive=2.2, lead=0.6, tail=0.5):
    import numpy as np
    from scipy import signal
    x = x / (np.max(np.abs(x)) + 1e-9)
    # even out loud and soft syllables, as a broadcast chain does
    env = signal.sosfiltfilt(signal.butter(2, 12, fs=SR, output='sos'), np.abs(x))
    x = x / np.maximum(env, 0.08) ** 0.55
    x = signal.sosfilt(signal.butter(4, [300, 3000], btype='bandpass', fs=SR, output='sos'), x / np.max(np.abs(x)))
    x = np.tanh(drive * x / np.max(np.abs(x))) / np.tanh(drive)  # grain
    x = signal.sosfilt(signal.butter(6, 3200, fs=SR, output='sos'), x)
    a, b = int(SR * lead), int(SR * tail)
    x = np.concatenate([np.zeros(a), x, np.zeros(b)])
    n = len(x); t = np.arange(n) / SR
    # receiver hiss in the same band, and a few soft static crackles
    hiss = signal.sosfilt(signal.butter(2, [250, 3400], btype='bandpass', fs=SR, output='sos'), rng.standard_normal(n))
    crack = np.zeros(n); pos = rng.integers(0, n, int(n / SR * 2.5)); crack[pos] = rng.uniform(-1, 1, len(pos))
    crack = signal.sosfilt(signal.butter(2, [800, 3000], btype='bandpass', fs=SR, output='sos'), crack) * 6
    rms = np.sqrt(np.mean(x[a:n - b] ** 2))
    noise = hiss / np.sqrt(np.mean(hiss ** 2)) * rms * 10 ** (hiss_db / 20) + crack * rms * 0.35
    fade = 1 + 0.07 * np.sin(2 * np.pi * 0.23 * t + rng.uniform(0, 6)) + 0.04 * np.sin(2 * np.pi * 0.71 * t + rng.uniform(0, 6))
    y = (x + noise) * fade
    r = int(SR * 0.05); y[:r] *= np.linspace(0, 1, r); y[-r:] *= np.linspace(1, 0, r)  # the hiss comes and goes quickly, like a squelch
    return (y / np.max(np.abs(y)) * 0.89).astype(np.float32)


def make(k, text):
    import numpy as np, soundfile as sf
    n = name(text)
    rng = np.random.default_rng(int(hashlib.sha1(text.encode('utf-8')).hexdigest()[:8], 16))
    speech, starts = speak(k, text, VOICE[kind(text)], rng)
    lead = 0.6
    y = radio(speech, rng, lead=lead)
    os.makedirs(OUT, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, n + '.wav')
        sf.write(wav, y, SR, subtype='PCM_16')
        # constant bit rate, so players seek to the exact second of a sentence
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '40k', '-ac', '1', '-ar', str(SR),
                        '-map_metadata', '-1', '-id3v2_version', '0', '-write_xing', '0', os.path.join(OUT, n + '.mp3')], check=True)
    d = round(len(y) / SR, 2)
    meta = {'text': text, 'voice': VOICE[kind(text)], 'speed': SPEED, 'd': d, 'cues': [round(lead + s, 2) for s in starts]}
    with open(os.path.join(OUT, n + '.json'), 'w', encoding='utf-8') as f: json.dump(meta, f, ensure_ascii=False, indent=1)
    print(f'audio/{n}.mp3  {d} s  {text[:50]}...')


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n\n')[0])
    ap.add_argument('--all', action='store_true', help='make every recording again')
    ap.add_argument('--prune', action='store_true', help='delete recordings no card uses')
    o = ap.parse_args()
    texts = card_texts()
    want = {name(t): t for t in texts}
    todo = [t for n, t in want.items() if o.all or not (os.path.exists(os.path.join(OUT, n + '.mp3')) and os.path.exists(os.path.join(OUT, n + '.json')))]
    print(f'{len(want)} recordings on the cards, {len(todo)} to make.')
    if todo:
        k = engine()
        for t in todo: make(k, t)
    if o.prune:
        for f in glob.glob(os.path.join(OUT, '*')):
            if os.path.splitext(os.path.basename(f))[0] not in want: os.remove(f); print('removed', os.path.relpath(f, ROOT))


if __name__ == '__main__':
    main()
