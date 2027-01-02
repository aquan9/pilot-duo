# pilot-duo
An Anki style flashcard setup for folks learning how to become pilots.

**Use it:** https://aquan9.github.io/pilot-duo/ (on an iPhone, open it in Safari and
tap **Share > Add to Home Screen**; it then opens full screen and works offline).

865 cards in 24 units follow the FAA curriculum in order: the 17 chapters of the
Pilot's Handbook of Aeronautical Knowledge (FAA-H-8083-25C), then regulations,
cross-country planning, radio and ATC, maneuvers and ACS standards, emergencies
and night flying, and the knowledge test and checkride.

- **Scheduling:** Anki's SM-2 scheduler with Anki's default settings: learning
  steps 1m 10m, graduating interval 1 day, easy interval 4 days, starting ease
  250%, Again / Hard / Good / Easy with the next interval shown on each button,
  leech detection, 4 AM day rollover. All settings can be changed in the app.
- **Pictures:** 249 figures from the PHAK and 34 from the Airplane Flying
  Handbook, plus 145 drawings. Most are instrument and chart drills (the six
  flight instruments one by one and as a whole panel, magnetic compass, engine,
  fuel, electrical and suction gauges, VOR, VASI/PAPI, signs and markings,
  airspace, sectional chart symbols, light gun signals, taxi wind, position
  lights, fronts); others show how airplane systems work (magneto check, fuel
  feed and vents, charging system, gear warning horn). Pictures sit on the answer
  side, so they never give the answer away. Only drills whose question is the
  picture (read this altimeter, name this airspace) show a drawing on the question
  side, without the labels that would answer it; the labels appear when you flip
  the card.
- **Books:** a Books tab opens the FAA's own copies of the PHAK and the Airplane
  Flying Handbook on faa.gov, whole or chapter by chapter, with their 2025
  addenda. Below them are the regulations (14 CFR parts 1, 61 and 91, and NTSB
  part 830, on the eCFR), the AIM, the Private Pilot ACS, the Aviation Weather
  Handbook, the Chart Users' Guide and the knowledge test supplement. The AIM
  and the chart guide open pages the FAA updates in place, because their PDF
  names change with each edition. The links are in `docs/js/books.js`.
- **On the radio:** the METAR decoding cards also play the report the way it
  sounds on the airport's ATIS, or on the ASOS broadcast at an airport without
  a tower: a recorded voice with the sound of an aircraft radio, with the words
  below it and the sentence being spoken marked. Tap a sentence to hear it
  again. Each made-up airport has its own magnetic variation, so the ATIS wind
  (magnetic) differs from the METAR's (true) as it does in real life.
- **ATC guide:** an ATC tab teaches how to talk to air traffic control, from how
  the radio works to emergencies: 21 short chapters with example calls,
  drawings, the phonetic alphabet, light signals and a phrasebook. Each rule
  links to its paragraph in the FAA's Aeronautical Information Manual (AIM). It
  works offline; only those links need a connection.
- **Offline:** a service worker caches the whole app (about 15 MB) on first visit.
  Later updates download only the files that changed. When one is ready, the app
  says so and offers a restart; **Settings > About** shows the version you are
  running and can check for updates.

## Folders

| Folder | What is in it |
| --- | --- |
| `content/` | The cards, one text file per unit. Edit these, then build. |
| `docs/` | The finished web app, which GitHub Pages serves. `cards.js`, `sw.js`, `img/faa/` and `audio/` are generated. |
| `figures/faa/` | Every cropped FAA figure (WebP): PHAK figures by number, Airplane Flying Handbook ones starting `afh-`, AIM ones starting `aim-`. The build copies the ones the cards and the ATC guide use into `docs/img/faa/`. |
| `audio/` | The radio recordings (MP3) that `tools/atis_audio.py` makes from the cards' `S:` lines, each with a `.json` of its length and sentence times. The build copies the ones the cards use into `docs/audio/`. |
| `tools/` | `build.mjs` (builds the app from `content/`), `atis_audio.py` (makes the radio recordings) and the offline service worker template. |
| `test/` | Scheduler tests and screenshot scripts. |

## Card format

```
@unit 8
@title Flight Instruments
@short Instruments
@src PHAK chapter 8
@ref PHAK (FAA-H-8083-25C), ch. 8

Q: Which instruments use the **pitot-static system**?
A: Airspeed indicator, altimeter and vertical speed indicator.
B: faa:8-1
N: Optional note shown under the answer.
R: Optional source; defaults to the unit's @ref.
```

A METAR card can also have an `S:` line: the same weather as it is spoken on the
radio, shown and played under the answer. Start it `<Airport> information
<Letter>.` for an ATIS, or `<Airport>, automated weather observation.` for the
ASOS of an airport without a tower, and say every number the way the FAA does
(AIM 4-1-13; FAA Orders JO 7110.65 2-4-17 and 2-9-3, JO 7110.10 2-4). Give the
wind in magnetic degrees. Each sentence ends with a period, and the app marks
it while it is spoken. After adding or changing an `S:` line, make its recording
with `tools/atis_audio.py` (below); the build stops until it exists.

`B:` is a picture on the answer side and `F:` one on the question side. Put
pictures on the answer side so they can't give the answer away. Use `F:` only for
a drill whose question is the picture (read this instrument, name this
airspace), drawn without the labels that answer it.

Use `faa:<figure>` for a PHAK figure or `faa:afh-<figure>` for an Airplane Flying
Handbook figure in `figures/faa/`, or `svg:<drawing> key=value` for a drawn drill
(see `docs/js/figs.js`). When a drill hides its labels, add the same drawing with
`lab=1` as a `B:` line: once the card is flipped, the labeled drawing takes the
place of the question one. `**bold**` and `- ` bullet lines work.

Progress is stored by card id. The id comes from the question text and its `F:`
pictures, so rewording a question or changing its question picture gives it a
new id, and its progress would no longer show. To keep it, add `ID: <old id>`
to the card (the ids are in `docs/cards.js`). The build stops if an id from the
last build has gone; run it with `--allow-removed` only when you mean to remove
cards.

## The ATC guide

The text of the ATC tab is in `docs/js/atc.js`; the comment at the top explains
its format. Write `{4-2-3}` in a text to link to that AIM paragraph, and add the
paragraph's title to the list `p`. Put a call in the guide as an AIM quote
(`aim:`) only when it is word for word from that paragraph. The build checks
that every picture and chapter it names exists. When the FAA publishes a new
AIM (about twice a year), check the cited paragraphs, since they can be
renumbered, and update `edition`.

## Build and run

Needs Node 18 or later and nothing else.

```
node tools/build.mjs --check   # validate the cards
node tools/build.mjs           # rebuild docs/cards.js, docs/img/faa and docs/sw.js
node test/sched.test.js        # scheduler tests
cd docs && python3 -m http.server 8000   # then open http://localhost:8000
```

The radio recordings need Python 3.10 or later, ffmpeg and
`pip install kokoro-onnx soundfile scipy`:

```
python3 tools/atis_audio.py           # make the recordings that are missing
python3 tools/atis_audio.py --all     # make them all again, e.g. after changing the voice
python3 tools/atis_audio.py --prune   # also delete the ones no card uses
```

The first run downloads the Kokoro voice model (about 330 MB) from Hugging Face.
The voices and the radio sound are set at the top of the script.

Commit the rebuilt `docs/` folder and push: GitHub Pages updates the site within
a minute or two, and installed copies pick up the new version the next time
they are opened online. The build numbers each version (shown in Settings): the
number goes up by one when anything in the app changes since the last commit,
so building again before you commit keeps the same number.

## GitHub Pages setup (once)

In the repository's **Settings > Pages**, under **Build and deployment**, set
**Source** to **Deploy from a branch**, then **Branch** to `main` and the folder
to `/docs`, and save.

## Progress

Progress is saved on each device (the app asks the browser to keep it). To move
it between devices, or between this site and the Claude version, use
**Settings > Save a backup** and **Restore a backup**.

## Sources and licences

- Card content and figures: FAA Pilot's Handbook of Aeronautical Knowledge
  (FAA-H-8083-25C), Airplane Flying Handbook (FAA-H-8083-3C), Instrument Flying
  Handbook (FAA-H-8083-15B), Aviation Weather Handbook, Aeronautical Information
  Manual, 14 CFR (mainly parts 1, 61 and 91) and 49 CFR part 830, FAA advisory
  circulars and the Private Pilot Airplane ACS (FAA-S-ACS-6C). Some aircraft
  systems cards also use the FAA's handbooks for mechanics (FAA-H-8083-31B and
  -32B) and the Cessna 172's type certificate data sheet (3A12), and take limits
  and system facts from Cessna and Piper pilot's operating handbooks. Each card
  names its source. FAA publications are US government works and in the public
  domain. The content reflects FAA sources as of December 2026; rules change, so
  confirm against current FAA sources before a flight or a test.
- ATC guide: Aeronautical Information Manual, basic edition effective
  December 24, 2026, and the Pilot/Controller Glossary.
  Calls marked "From the AIM" are quoted; the others follow the AIM's formats
  and the phrases in the controllers' handbook (FAA Order JO 7110.65), with
  made-up airports.
- Radio recordings: spoken by Kokoro-82M (Apache-2.0,
  https://huggingface.co/hexgrad/Kokoro-82M), run on our side and shipped as MP3
  files, so they play offline. The wording follows the AIM's ATIS example, the
  controllers' handbook (JO 7110.65) and the Flight Service weather phraseology
  (JO 7110.10), and the NWS ASOS User's Guide for the ASOS broadcast. The
  airports are made up.
- Fonts: B612 (Airbus / PolarSys) and Atkinson Hyperlegible Next (Braille
  Institute), both under the SIL Open Font License 1.1.
- Scheduling follows Anki's published SM-2 behaviour; no Anki code is used.

This is a study aid, not flight instruction. Use it alongside an authorized
flight instructor.
