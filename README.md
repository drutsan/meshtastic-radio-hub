# Meshtastic radio hub

Free, unofficial tools for Meshtastic and LoRa, in English and Russian. Every page is a small static app: inputs, logs and channel links stay in your browser. There is no account, no tracking and no server-side processing.

**Live:** https://drutsan.github.io/meshtastic-radio-hub/

| Tool | What it does |
|---|---|
| [Node planner](https://drutsan.github.io/meshtastic-radio-hub/meshtastic-node-planner/) | Pick a board for your region, use and build style: band version, parts list, solar sizing, setup checklist. |
| [Channel calculator](https://drutsan.github.io/meshtastic-radio-hub/meshtastic-channel-calculator/) | The exact frequency slot your channel name picks, time on air, the duty-cycle budget, and a decoder that compares two channel links. |
| [Link budget](https://drutsan.github.io/meshtastic-radio-hub/lora-link-budget/) | Link margin per preset, free-space range, radio horizon, cable and connector loss, and Fresnel zone clearance. |
| [Antenna calculator](https://drutsan.github.io/meshtastic-radio-hub/lora-antenna-calculator/) | Cut lengths for a ground plane, dipole, J-pole and coaxial collinear, SWR to mismatch loss, and which band a whip is for. |
| [Boot log doctor](https://drutsan.github.io/meshtastic-radio-hub/meshtastic-boot-log-doctor/) | Paste a serial boot log and see why the LoRa radio did or did not start. |

## Where the numbers come from

- Regions, presets, frequency slots, time on air and duty-cycle limits follow the Meshtastic firmware source (`src/mesh/RadioInterface.cpp`, `src/mesh/MeshRadio.h`, `src/mesh/Channels.cpp`, `src/mesh/NodeDB.cpp`), 2.8.x with the 2.7.x slot formula as an option.
- Receiver sensitivity: Semtech SX1261/2, SX1276, LR1110 and LR1121 datasheets.
- Coax loss: Times Microwave LMR datasheets and Belden RG tables; РК cables use typical reference figures.
- Radio horizon and Fresnel zone: ITU-R P.526 and P.530.

Each page lists its own sources. Results are starting points: check them against your hardware and your local rules.

## Build

```
python3 build.py
```

Pages live in `pages/<slug>/` (`body.html` plus `app.js` or `src/*.js`), the shared shell in `shell/`, the shared radio and cable data in `shared/`, and titles and descriptions in `tools.json`. The build writes `docs/` for GitHub Pages and `dist/perunlight/` for the copy hosted at perunlight.com/tools/. No dependencies beyond Python 3.

## Licence

MIT, see `LICENSE`.

Unofficial community project, not affiliated with or endorsed by Meshtastic LLC. Meshtastic® is a registered trademark of Meshtastic LLC.
