# Pond Sling

A hand-inked HTML5 koi pond action game starring **Bento the Frog**, integrated with the **Playgama Bridge SDK (v2)**.

**Play live on Playgama:** https://playgama.ai/play/qdkbjohztvbxhy

## How to Play
- **Left-Click / Tap** bugs to whip-snap Bento's elastic tongue and build Feast streaks.
- **Smack red wasps** to parry them into snapping turtles or other wasps.
- **Hop between lilypads** (`WASD` / Arrow keys / Right-Click / click or tap an open pad / `Space` to dodge) to escape the breaching shadow pike.
- **6+ streak** activates **Ribbit Fever** (double score and faster tongue).
- Clear each Day to pick a stackable **Pond Charm** upgrade.
- **P** pauses and **M** toggles sound.

## Files
- `index.html` — game shell and Playgama Bridge v2 bootstrap
- `style.css` — storybook UI styling
- `audio.js` — procedural Web Audio foley
- `game.js` — canvas renderer, physics, critters, pike & turtle AI, perks, and input
- `playgama-bridge-config.json` — Playgama Bridge configuration

## Run Locally
Serve this folder with any static HTTP server (for example `python -m http.server 8000`) and open `http://localhost:8000/`.
