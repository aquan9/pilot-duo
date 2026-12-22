# pilot-duo
An Anki style flashcard setup for folks learning how to become pilots.

**Use it:** https://aquan9.github.io/pilot-duo/ (on an iPhone, open it in Safari and
tap **Share > Add to Home Screen**; it then opens full screen and works offline).

808 cards in 24 units follow the FAA curriculum in order: the 17 chapters of the
Pilot's Handbook of Aeronautical Knowledge (FAA-H-8083-25C), then regulations,
cross-country planning, radio and ATC, maneuvers and ACS standards, emergencies
and night flying, and the knowledge test and checkride.

- **Scheduling:** Anki's SM-2 scheduler with Anki's default settings: learning
  steps 1m 10m, graduating interval 1 day, easy interval 4 days, starting ease
  250%, Again / Hard / Good / Easy with the next interval shown on each button,
  leech detection, 4 AM day rollover. All settings can be changed in the app.
- **Pictures:** 249 figures from the PHAK and 34 from the Airplane Flying
  Handbook, plus 97 drawn instrument and chart drills (altimeter, airspeed
  indicator, attitude indicator, turn coordinator, heading indicator, VOR,
  VASI/PAPI, signs and markings, airspace, sectional chart symbols, light gun
  signals, taxi wind, position lights, fronts). Pictures sit on the answer side,
  so they never give the answer away. Only drills whose question is the picture
  (read this altimeter, name this airspace) show a drawing on the question side,
  without the labels that would answer it; the labels appear when you flip the
  card.
- **Books:** a Books tab opens the FAA's own copies of the PHAK and the Airplane
  Flying Handbook on faa.gov, whole or chapter by chapter, with their 2025
  addenda. Below them are the regulations (14 CFR parts 1, 61 and 91, and NTSB
  part 830, on the eCFR), the AIM, the Private Pilot ACS, the Aviation Weather
  Handbook, the Chart Users' Guide and the knowledge test supplement. The AIM
  and the chart guide open pages the FAA updates in place, because their PDF
  names change with each edition. The links are in `docs/js/books.js`.
- **ATC guide:** an ATC tab teaches how to talk to air traffic control, from how
  the radio works to emergencies: 21 short chapters with example calls,
  drawings, the phonetic alphabet, light signals and a phrasebook. Each rule
  links to its paragraph in the FAA's Aeronautical Information Manual (AIM). It
  works offline; only those links need a connection.
- **Offline:** a service worker caches the whole app (about 13 MB) on first visit.
  Later updates download only the files that changed. When one is ready, the app
  says so and offers a restart; **Settings > About** shows the version you are
  running and can check for updates.

## Folders

| Folder | What is in it |
| --- | --- |
| `content/` | The cards, one text file per unit. Edit these, then build. |
| `docs/` | The finished web app, which GitHub Pages serves. `cards.js`, `sw.js` and `img/faa/` are generated. |
| `figures/faa/` | Every cropped FAA figure (WebP): PHAK figures by number, Airplane Flying Handbook ones starting `afh-`, AIM ones starting `aim-`. The build copies the ones the cards and the ATC guide use into `docs/img/faa/`. |
| `tools/` | `build.mjs` (builds the app from `content/`) and the offline service worker template. |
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
  (FAA-H-8083-25C), Airplane Flying Handbook (FAA-H-8083-3C), Aviation Weather
  Handbook, Aeronautical Information Manual, 14 CFR (mainly parts 1, 61 and 91)
  and 49 CFR part 830, FAA advisory circulars and the Private Pilot Airplane ACS
  (FAA-S-ACS-6C). Each card names its source. FAA publications are US government
  works and in the public domain. The content reflects FAA sources as of December
  2026; rules change, so confirm against current FAA sources before a flight or
  a test.
- ATC guide: Aeronautical Information Manual dated February 20, 2025, with
  Changes 1 to 3 (effective July 9, 2026), and the Pilot/Controller Glossary.
  Calls marked "From the AIM" are quoted; the others follow the AIM's formats
  and the phrases in the controllers' handbook (FAA Order JO 7110.65), with
  made-up airports.
- Fonts: B612 (Airbus / PolarSys) and Atkinson Hyperlegible Next (Braille
  Institute), both under the SIL Open Font License 1.1.
- Scheduling follows Anki's published SM-2 behaviour; no Anki code is used.

This is a study aid, not flight instruction. Use it alongside an authorized
flight instructor.
