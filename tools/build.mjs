// Builds docs/cards.js from content/*.txt, copies the FAA figures that the cards and the
// ATC guide (docs/js/atc.js) use into docs/img/faa/, copies the radio recordings that the cards
// use (S: lines, MP3s made by tools/atis_audio.py) into docs/audio/, and writes docs/sw.js with the
// offline file list.
// docs/ is the finished web app; GitHub Pages serves it as the site.
//   node tools/build.mjs            build
//   node tools/build.mjs --check    validate only
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = path.join(ROOT, 'content');
const APP = path.join(ROOT, 'docs');
const FIGSRC = path.join(ROOT, 'figures', 'faa');
const IMGOUT = path.join(APP, 'img', 'faa');
const AUDIOSRC = path.join(ROOT, 'audio');
const AUDIOOUT = path.join(APP, 'audio');
const checkOnly = process.argv.includes('--check');
const Figs = createRequire(import.meta.url)(path.join(APP, 'js', 'figs.js'));

const errors = [];
const err = (file, line, msg) => errors.push(`${path.basename(file)}:${line}: ${msg}`);
const FIELDS = { 'Q': 'q', 'A': 'a', 'N': 'n', 'S': 's', 'F': 'f', 'B': 'b', 'R': 'r', 'ID': 'id' };
const LIST = new Set(['f', 'b']);

function parse(file) {
  const unit = { cards: [] };
  let card = null, field = null, cardLine = 0;
  const finish = () => {
    if (!card) return;
    if (!card.q) err(file, cardLine, 'card without Q:');
    if (!card.a) err(file, cardLine, 'card without A:');
    card._line = cardLine;
    unit.cards.push(card); card = null; field = null;
  };
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((raw, i) => {
    const ln = i + 1, line = raw.replace(/\s+$/, '');
    if (/^\s*#/.test(line)) return;
    if (!line.trim()) { field = null; return; }
    const dir = line.match(/^@(\w+)\s+(.*)$/);
    if (dir) {
      finish();
      const [, k, v] = dir;
      if (k === 'unit') unit.n = Number(v);
      else if (['title', 'short', 'src', 'ref', 'desc'].includes(k)) unit[k] = v.trim();
      else err(file, ln, 'unknown directive @' + k);
      return;
    }
    const m = line.match(/^(Q|A|N|S|F|B|R|ID):\s?(.*)$/);
    if (m) {
      const key = FIELDS[m[1]], val = m[2];
      if (key === 'q') { finish(); card = {}; cardLine = ln; }
      if (!card) { err(file, ln, 'field before the first Q:'); return; }
      if (LIST.has(key)) { (card[key] = card[key] || []).push(val.trim()); field = null; }
      else { if (card[key] != null) err(file, ln, `duplicate ${m[1]}:`); card[key] = val; field = key; }
      return;
    }
    if (card && field && !LIST.has(field)) { card[field] += '\n' + line.trim(); return; }
    err(file, ln, 'line outside a field: ' + line.slice(0, 50));
  });
  finish();
  return unit;
}

// A radio broadcast on the back of a card (S:): an ATIS, "<Airport> information <Letter>. ...", or
// the ASOS of an airport without a tower, "<Airport>, automated weather observation. ...".
// tools/atis_audio.py uses the same rule and names each recording after a hash of its text.
const radioKind = t => /^[A-Z][\w .'-]* information [A-Z][a-z]+\. /.test(t) ? 'atis' : /^[A-Z][\w .'-]*, automated weather observation\. /.test(t) ? 'asos' : '';
const audioUse = new Set();
function checkRadio(c, report) {
  const t = c.s.replace(/\s+/g, ' ').trim(), k = radioKind(t);
  if (!k) { report('S: must start "<Airport> information <Letter>." (ATIS) or "<Airport>, automated weather observation." (ASOS)'); return; }
  const name = k + '-' + crypto.createHash('sha1').update(t).digest('hex').slice(0, 10);
  let meta = null;
  try { meta = JSON.parse(fs.readFileSync(path.join(AUDIOSRC, name + '.json'), 'utf8')); } catch (e) { }
  if (!meta || meta.text !== t || !fs.existsSync(path.join(AUDIOSRC, name + '.mp3'))) { report(`no recording audio/${name}.mp3 for this S: text: run python3 tools/atis_audio.py`); return; }
  const p = t.split(/(?<=\.)\s+/);
  if (meta.cues.length !== p.length) { report(`audio/${name}.json has ${meta.cues.length} sentence times for ${p.length} sentences: run python3 tools/atis_audio.py --all`); return; }
  audioUse.add(name);
  // k: ATIS or ASOS; at: the airport; p: the sentences and c: when each starts (seconds); d: length
  c.s = { k: k.toUpperCase(), at: t.match(k === 'atis' ? /^(.*?) information / : /^(.*?)(?: Airport)?, automated/)[1], p, c: meta.cues, au: `audio/${name}.mp3`, d: meta.d };
}

// One picture: count it as used, or report what is wrong with it.
const figUse = new Map();
let svgCount = 0;
function checkFig(spec, report) {
  if (spec.startsWith('faa:')) {
    const id = spec.slice(4);
    if (!/^((afh-)?\d+-\d+|aim-\d+-\d+-\d+)$/.test(id) || !fs.existsSync(path.join(FIGSRC, id + '.webp'))) report('missing FAA figure ' + id);
    else figUse.set(id, (figUse.get(id) || 0) + 1);
  } else if (spec.startsWith('svg:')) {
    const name = spec.slice(4).trim().split(/\s+/)[0];
    if (!Figs.names.includes(name)) report('unknown drawing ' + name);
    else {
      let out = '';
      try { out = Figs.render(spec.slice(4)); } catch (e) { report('drawing failed: ' + spec + ' ' + e.message); }
      if (!out.includes('<svg')) report('drawing produced nothing: ' + spec);
      svgCount++;
    }
  } else report('bad figure spec ' + spec);
}

const files = fs.readdirSync(CONTENT).filter(f => /^\d+.*\.txt$/.test(f)).sort();
const units = [];
for (const f of files) {
  const file = path.join(CONTENT, f);
  const u = parse(file);
  if (!u.n) err(file, 1, 'missing @unit');
  for (const k of ['title', 'short', 'src', 'ref', 'desc']) if (!u[k]) err(file, 1, 'missing @' + k);
  u.id = 'u' + String(u.n).padStart(2, '0');
  const seen = new Set();
  for (const c of u.cards) {
    c.id = c.id ? c.id.trim() : u.id + '-' + crypto.createHash('sha1').update(c.q.trim().toLowerCase() + (c.f ? '|' + c.f.join('|') : '')).digest('hex').slice(0, 6);
    if (seen.has(c.id)) err(file, c._line, 'duplicate card id ' + c.id + ' (same question and picture twice?)');
    seen.add(c.id);
    for (const spec of [...(c.f || []), ...(c.b || [])]) checkFig(spec, msg => err(file, c._line, msg));
    if (c.s) checkRadio(c, msg => err(file, c._line, msg));
    for (const k of ['q', 'a', 'n']) if (c[k]) {
      c[k] = c[k].trim();
      if ((c[k].match(/\*\*/g) || []).length % 2) err(file, c._line, 'unbalanced ** in ' + k);
    }
  }
  units.push(u);
}
units.sort((a, b) => a.n - b.n);
units.forEach((u, i) => { if (u.n !== i + 1) err(CONTENT + '/' + u.id, 1, `unit numbers must run 1..N, found ${u.n} at position ${i + 1}`); });

// The ATC guide: its pictures, chapter links and AIM paragraphs must exist.
const cardFigs = figUse.size, cardDrawings = svgCount;
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(APP, 'js', 'atc.js'), 'utf8'), box);
const guide = box.window.PPF_ATC;
const chapters = guide.parts.flatMap(p => p.ch);
const wrong = (where, msg) => errors.push(`atc.js: ${where}: ${msg}`);
if (new Set(chapters.map(c => c.id)).size !== chapters.length) wrong('chapters', 'two chapters share an id');
for (const [id] of guide.quick) if (!chapters.some(c => c.id === id)) wrong('quick', 'no chapter ' + id);
for (const c of chapters) for (const b of c.b) {
  if (b.fig) checkFig(b.fig, msg => wrong(c.id, msg));
  const text = JSON.stringify(b);
  for (const p of [...[...text.matchAll(/\{(\d+-\d+-\d+)\}/g)].map(m => m[1]), ...(b.ref || []), ...(b.aim ? [b.aim] : [])]) if (!guide.p[p]) wrong(c.id, `AIM ${p} has no title in p`);
  if ((text.match(/\*\*/g) || []).length % 2) wrong(c.id, 'unbalanced ** in ' + text.slice(0, 60));
}

if (errors.length) { console.error(errors.join('\n')); console.error(`\n${errors.length} problem(s).`); process.exit(1); }

// Progress is stored by card id (on the device, in the Claude version and in backups).
// Refuse to drop an id that the last build had, so an edit can't quietly reset someone's cards.
const prevFile = path.join(APP, 'cards.js');
if (fs.existsSync(prevFile) && !process.argv.includes('--allow-removed')) {
  const prev = (fs.readFileSync(prevFile, 'utf8').match(/"id":"u\d+-[^"]+"/g) || []).map(s => s.slice(6, -1));
  const now = new Set(units.flatMap(u => u.cards.map(c => c.id)));
  const gone = prev.filter(id => !now.has(id));
  if (gone.length) {
    console.error(`${gone.length} card id(s) from the last build are gone, so progress on them would no longer show:\n  ${gone.join('\n  ')}`);
    console.error('If you reworded a question or changed its front picture, add "ID: <old id>" to that card to keep its progress.');
    console.error('If you removed these cards on purpose, run the build again with --allow-removed.');
    process.exit(1);
  }
}

const total = units.reduce((s, u) => s + u.cards.length, 0);
const out = {
  version: '',
  units: units.map(u => ({
    id: u.id, n: u.n, title: u.title, short: u.short, src: u.src, desc: u.desc,
    cards: u.cards.map(c => {
      const o = { id: c.id, q: c.q, a: c.a };
      if (c.n) o.n = c.n;
      if (c.s) o.s = c.s;
      if (c.f) o.f = c.f;
      if (c.b) o.b = c.b;
      o.r = c.r ? c.r.trim() : u.ref;
      return o;
    }),
  })),
};
const body = JSON.stringify(out.units);
const today = new Date().toISOString().slice(0, 10);
out.version = today + '.' + crypto.createHash('sha1').update(body).digest('hex').slice(0, 6);
console.log(units.map(u => `${String(u.n).padStart(2)}. ${u.title.padEnd(48)} ${String(u.cards.length).padStart(3)} cards`).join('\n'));
console.log(`\n${total} cards in ${units.length} units; ${cardFigs} FAA figures, ${cardDrawings} drawings, ${audioUse.size} radio recordings.`);
console.log(`ATC guide: ${chapters.length} chapters; ${figUse.size - cardFigs} more FAA figures, ${svgCount - cardDrawings} drawings.`);
if (checkOnly) process.exit(0);

fs.mkdirSync(IMGOUT, { recursive: true });
for (const f of fs.readdirSync(IMGOUT)) if (!figUse.has(f.replace(/\.webp$/, ''))) fs.unlinkSync(path.join(IMGOUT, f));
for (const id of figUse.keys()) fs.copyFileSync(path.join(FIGSRC, id + '.webp'), path.join(IMGOUT, id + '.webp'));
fs.mkdirSync(AUDIOOUT, { recursive: true });
for (const f of fs.readdirSync(AUDIOOUT)) if (!audioUse.has(f.replace(/\.mp3$/, ''))) fs.unlinkSync(path.join(AUDIOOUT, f));
for (const n of audioUse) fs.copyFileSync(path.join(AUDIOSRC, n + '.mp3'), path.join(AUDIOOUT, n + '.mp3'));

// Offline file list for the service worker (used when the app is hosted on its own, e.g. GitHub Pages).
const list = [];
const walk = (dir, rel) => {
  for (const f of fs.readdirSync(dir).sort()) {
    const p = path.join(dir, f), r = rel ? rel + '/' + f : f;
    if (fs.statSync(p).isDirectory()) walk(p, r);
    else if (r !== 'sw.js' && !f.startsWith('.')) list.push(r);
  }
};
walk(APP, '');
if (!list.includes('cards.js')) list.push('cards.js');
list.sort();
const sha = buf => crypto.createHash('sha1').update(buf).digest('hex');
const template = fs.readFileSync(path.join(ROOT, 'tools', 'sw.template.js'), 'utf8');

// The build id covers every app file, the cards and the offline code. The release number shown in
// Settings goes up by one whenever the build id changes, counted from the last committed build, so
// building again before a commit keeps the same number.
const buildHash = crypto.createHash('sha1').update(body).update(template);
for (const f of list) if (f !== 'cards.js') buildHash.update(f + '\0').update(fs.readFileSync(path.join(APP, f)));
const build = buildHash.digest('hex').slice(0, 8);
const git = args => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 });
let prev = '';
try { prev = git(['show', 'HEAD:docs/cards.js']); } catch (e) { try { prev = fs.readFileSync(path.join(APP, 'cards.js'), 'utf8'); } catch (e2) { } }
const pm = prev.match(/"version":"([^"]+)","release":(\d+),"released":"([^"]+)","build":"([0-9a-f]+)"/);
let release, released;
if (pm && pm[4] === build) { out.version = pm[1]; release = +pm[2]; released = pm[3]; }
else {
  // Before release numbers existed, count the earlier versions of the app instead.
  let last = pm ? +pm[2] : 0;
  if (!pm) try { last = +git(['rev-list', '--count', 'HEAD', '--', 'docs']).trim() || 0; } catch (e) { }
  release = last + 1; released = new Date().toISOString().slice(0, 16) + 'Z';
}
const data = Object.assign({ version: out.version, release, released, build }, { units: out.units });
fs.writeFileSync(path.join(APP, 'cards.js'), '/* Generated by tools/build.mjs from content/*.txt. Do not edit by hand. */\nwindow.PPF_DATA = ' + JSON.stringify(data) + ';\n');

// Offline list. Figures and recordings carry their content hash, so an update downloads only the ones that changed.
const isMedia = f => f.startsWith('img/') || f.startsWith('audio/');
const core = list.filter(f => !isMedia(f));
const media = list.filter(isMedia).map(f => f + '?v=' + sha(fs.readFileSync(path.join(APP, f))).slice(0, 8));
const sw = template
  .replace('__VERSION__', 'r' + release + '.' + build)
  .replace('__CORE__', JSON.stringify(['./', ...core]))
  .replace('__MEDIA__', JSON.stringify(media));
fs.writeFileSync(path.join(APP, 'sw.js'), sw);
const size = list.reduce((s, f) => s + fs.statSync(path.join(APP, f)).size, 0);
console.log(`Wrote docs/cards.js (version ${release}, content ${out.version}, build ${build}), ${figUse.size} images, ${audioUse.size} recordings, sw.js with ${list.length} files (${(size / 1048576).toFixed(1)} MB).`);
