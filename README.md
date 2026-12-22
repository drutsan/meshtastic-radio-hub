# Meshtastic radio hub

Free, unofficial tools for Meshtastic and LoRa, in Ukrainian, English and Russian. Every page is a small static app: inputs, logs and channel links stay in your browser. There is no account, no tracking and no server-side processing.

Every page has three addresses: `<tool>/`, `uk/<tool>/` and `ru/<tool>/`. The Ukrainian and Russian ones are written in their language and keep it, so search engines can index them. The plain one is English in the HTML and opens in the visitor's browser language (Ukrainian for `uk`, Russian for `ru`, `be` and `kk`, English otherwise) until they pick one. The EN / UA / RU switch changes the text in place, so a pasted log stays, and moves the address to that language. Every tool starts on Ukraine's region, EU_433, where the national Meshtastic network runs (LongFast with Frequency slot 1 pinned, 433.125 MHz, as its QR code at meshtastic.kyiv.ua/join sets it); the channel calculator and the node planner say so when a node would miss it. Every text is written as `L(en, ru, uk)`; `scripts/test_i18n.py` fails if a string anywhere lacks its Ukrainian.

**Live:** https://drutsan.github.io/meshtastic-radio-hub/

| Tool | What it does |
|---|---|
| [Node planner](https://drutsan.github.io/meshtastic-radio-hub/meshtastic-node-planner/) | Pick a board for your region, use and build style: band version, parts list, solar sizing, setup checklist. |
| [Channel calculator](https://drutsan.github.io/meshtastic-radio-hub/meshtastic-channel-calculator/) | The exact frequency slot your channel name picks, time on air, the duty-cycle budget, and a decoder that compares two channel links. |
| [Link budget](https://drutsan.github.io/meshtastic-radio-hub/lora-link-budget/) | Link margin per preset, free-space range, radio horizon, cable and connector loss, and Fresnel zone clearance. |
| [Path profile](https://drutsan.github.io/meshtastic-radio-hub/lora-path-profile/) | The real terrain between two points with the Earth bulge and the first Fresnel zone: clear, partly blocked or blocked, the diffraction loss (ITU-R P.526 general-path method) and the antenna raise that clears it. Terrain for Ukraine is built in; other areas take Copernicus or SRTM tiles you add. The result opens in the link budget. |
| [Antenna calculator](https://drutsan.github.io/meshtastic-radio-hub/lora-antenna-calculator/) | Cut lengths for a ground plane, dipole, J-pole and coaxial collinear from the conductor diameter, SWR to mismatch loss (also at the antenna when read through a cable), and which band a whip is for. |
| [DIY wiring](https://drutsan.github.io/meshtastic-radio-hub/meshtastic-wiring/) | Every wire for 21 DIY builds (nRF52840, ESP32, ESP32-S3, ESP32-C3, RP2040/RP2350, Raspberry Pi) with 18 radio modules: the TXEN–DIO2 link, the power rail, known pitfalls, and the 28 ready Raspberry Pi radios. |
| [Printable cases](https://drutsan.github.io/meshtastic-radio-hub/meshtastic-cases/) | 49 checked Printables models for 11 boards, filtered by battery, GPS, SMA antenna and licence (each licence in plain words), a generator that writes STL files for a plain box with a push-on lid to your own sizes, and six flat cases of our own (STL, 3MF, STEP and test pieces): a YD-ESP32-S3 or a Raspberry Pi Zero 2 W with an E22-400M30S module, the Heltec V3, the Heltec T114, a RAK19007 with a RAK4631, and an RP2040-Zero or ESP32-C3 Super Mini with a DX-LR30 module. |
| [Boot log doctor](https://drutsan.github.io/meshtastic-radio-hub/meshtastic-boot-log-doctor/) | Paste a serial log, or read it over USB in Chrome or Edge, and see why the LoRa radio did not start or why it hangs later. |
| [Moving to 2.8](https://drutsan.github.io/meshtastic-radio-hub/meshtastic-2-8-upgrade/) | What to do before, during and after updating a node from Meshtastic 2.7 to 2.8, for its board and region: backup, UA_868, the new node number, position and telemetry, the 24-byte name, boot loops. |

## Where the numbers come from

- Regions, presets, frequency slots, time on air and duty-cycle limits follow the Meshtastic firmware source (`src/mesh/RadioInterface.cpp`, `src/mesh/MeshRadio.h`, `src/mesh/Channels.cpp`, `src/mesh/NodeDB.cpp`, `src/mesh/RF95Interface.cpp` for the SX127x power limit, and `src/mesh/Router.cpp` with `src/airtime.cpp` for the duty-cycle limits): the stable 2.7.x line by default, with 2.8.x (still alpha builds) as an option.
- Receiver sensitivity: Semtech SX1261/2 (the SX1268 is given the same figures), LLCC68, SX1276 (the SX1278 is given the same figures; its 137–525 MHz range is from Semtech’s SX1278 page), LR1110, LR1121 and LR2021 datasheets; chip limits: the same datasheets and RadioLib.
- Coax loss: Times Microwave LMR datasheets and Belden RG tables; РК cables use typical reference figures. Connector loss: Amphenol RF (N-type) and TE (U.FL).
- Radio horizon and Fresnel zone: ITU-R P.526 and P.530; diffraction loss: the general-path method of ITU-R P.526-16 §4.5 (delta-Bullington with the spherical-Earth loss); shortening factor: the formula for a bare wire or tube from the ARRL Antenna Book (24th edition, chapter 2).
- Terrain: Copernicus GLO-90 digital surface model (90 m grid), see [Terrain data](#terrain-data).
- Wiring: pin numbers are read from each build's `variant.h` in the Meshtastic firmware, and Raspberry Pi pins from `bin/config.d/*.yaml`; the commit is recorded in `pages/meshtastic-wiring/src/2-pins.js`.
- Boot log diagnoses: the firmware's `src/mesh/RadioInterface.cpp`, `src/mesh/RadioLibInterface.cpp`, `src/mesh/SX126xInterface.cpp` and `mesh.proto` (critical error codes), and RadioLib's `src/TypeDef.h` (result codes).

- Cases: models, licences and print counts are read from Printables on the date set in `pages/meshtastic-cases/src/1-data.js`; board sizes come from the makers' pages, each linked on the page.

Each page lists its own sources. Results are starting points: check them against your hardware and your local rules.

## Build

```
python3 build.py
```

Pages live in `pages/<slug>/` (`body.html` plus `app.js` or `src/*.js`), the shared shell in `shell/`, the shared radio and cable data in `shared/`, and titles and descriptions in `tools.json`. The build translates the HTML of the `uk/` and `ru/` pages with the same texts the scripts use (`jstext.py` reads them out of the JavaScript); a tool's own files (`static/`) and scripts are written once, beside the English page, and the scripts reach them through `RH.asset()`. The build writes `docs/` for GitHub Pages and `dist/perunlight/` for the copy hosted at perunlight.com/tools/. No dependencies beyond Python 3.

The perunlight.com copy needs an untracked `perunlight.local.json` with the operator's footer details; without it only `docs/` is built.

### Regenerating the wiring data

`pages/meshtastic-wiring/src/2-pins.js` is generated from a firmware checkout by running each build listed in `scripts/wiring_envs.json` through the C preprocessor (needs `clang`):

```
git clone https://github.com/meshtastic/firmware.git ../fw-upstream
python3 scripts/wiring_extract.py --firmware ../fw-upstream
python3 -m unittest scripts/test_wiring_extract.py
sh scripts/test_wiring.sh
```

`scripts/test_wiring.sh` runs the page logic under JavaScriptCore (`jsc`, part of macOS). The whole suite; its last line needs the firmware checkout above, at `../fw-upstream` (or set `MESHTASTIC_FW` to another checkout), and fails without one:

```
for t in scripts/test_*.sh; do sh "$t" || echo "FAILED $t"; done
python3 -m unittest scripts/test_terrain_build.py scripts/test_build.py scripts/test_lang.py scripts/test_i18n.py
python3 -m unittest scripts/test_wiring_extract.py
```

### Terrain data

The path profile's built-in terrain lives in `pages/lora-path-profile/static/terrain/` (one `<cell>.bin` per 1° cell, about 67 MB in all) and is copied as it is into both builds. It comes from the Copernicus GLO-90 surface model in the public bucket `copernicus-dem-90m.s3.amazonaws.com`; the cells are the ones along the Natural Earth admin-0 outline of Ukraine (Ukrainian point of view, Crimea included) with a 0.1° margin, listed in `scripts/terrain_cells.json`. To rebuild them (standard library only, downloads cached in the git-ignored `terrain-cache/`):

```
python3 -I scripts/terrain_build.py cells
python3 -I scripts/terrain_build.py build
python3 -m unittest scripts/test_terrain_build.py
sh scripts/test_profile.sh
sh scripts/test_link.sh
```

`SOURCES.txt` names the source tile of every file and `SHA256SUMS` their hashes. **The terrain files are not under the MIT licence**: they are derived from Copernicus WorldDEM-90 data and carry its licence notice, in `DATA-LICENSE` next to them and in the path profile page's footer:

> produced using Copernicus WorldDEM-90 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.
> The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-90.

Anyone passing the files on is bound by the same obligations.

## Licence

The code is MIT, see `LICENSE`. The terrain files in `pages/lora-path-profile/static/terrain/` (and their copies in `docs/`) are not: see [Terrain data](#terrain-data) and the `DATA-LICENSE` there.
Our own cases in `pages/meshtastic-cases/static/models/` (and their copy in `docs/`) are not MIT either: they are CC BY-NC 4.0, © 2026 Perunlight, as `license.txt` there says.

Unofficial community project, not affiliated with or endorsed by Meshtastic LLC. Meshtastic® is a registered trademark of Meshtastic LLC.
