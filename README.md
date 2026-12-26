# THE EXILE — Saffron City (v4)

A full-screen, original pixel-style feline adventure. Begin at the city limits, explore a botanical conservatory or scrapyard, and discover a city whose four clans are struggling to survive. Your choices can reshape its government, friendships, habitats, and future.

## Run / publish
Open index.html in a modern browser. No build tools, installs, external fonts, or network requests are needed. To publish on GitHub Pages, upload the **contents** of this folder at your repository root (replace the older files), then deploy the main branch and / (root). Version 4 uses a separate local save key so the previous game's save is not loaded into this substantially different story.

## Controls
- Map: click available territories, then interact with a highlighted encounter or object.
- NEXT / Space / Enter: reveal the rest of a line, then advance. Text appears at 26 ms per character, with no automatic advance. Reduced-motion settings display it immediately. Choose with mouse or displayed number.
- Combat: SCRATCH is reliable, BITE is riskier, GUARD reduces the incoming hit. A fatal loss opens the dark death screen with restore-last-save, choose-checkpoint, and restart options. A loss against Littlefall instead leads to the flood route. Calderasnow adds +2 damage to offensive moves when travelling with you.
- Four glowing save stars: city limits, railway, Towerclan camp, and spillway. Save each independently. The city-limits checkpoint is also initialized automatically after the opening.
- Verbal encounters: three rounds of spoken choices for Coldsky, Cliffspring, Calderasnow, and Littlefall. Openness and pressure determine available outcomes; conscience records the ethical direction of the player’s responses.
- After the spillway events, challenge Kestralstar at Towerclan camp if she is alive and you are not an escaped prisoner. Winning unlocks the leadership ending.
- CATS: biographies are unlocked only when cats speak to you. The descriptions contain public facts rather than hidden personality profiles. A close friendship or confirmed death is shown after it occurs.
- BAG: food, health, hunger and collected objects. Rest in camp, eat a ration if needed.
- CEMETERY: visit its map location and read the stones. The three original inscriptions are present from the start; confirmed deaths add names automatically.
- Progress is saved locally. If file:// storage is restricted by your browser, use GitHub Pages or a local static HTTP server.

## Structure
- index.html, style.css: game screen, pixel layout, menus and combat interface.
- story.js: original narrative, biographies, locations, memorials and branching dialogue.
- game.js: state machine, map, inventory, friendship, combat, deaths and saves.
- assets/cats: all seven supplied transparent WebP portraits, displayed directly without runtime background removal.
- assets/backgrounds: replaceable original JPG scenery, 960×540.
- assets/ui: player silhouette and original pixel font.
- tools: optional art generators. Do not run over your replacement artwork.
- tests: state engine and DOM interaction harness.

## Scenery
All prior filenames remain. Distinct new versions of conservatory.jpg, scrapyard.jpg, rail-station.jpg and city-map.jpg feature purple flowers, rusty containers/cranes, cold tunnels, and an overhead map with recognizable territory landmarks. New scenes:
- road-sign.jpg — sign close-up
- cemetery.jpg / cemetery-night.jpg — graveyard
- mud-chambers.jpg — detention site
- glass-flooded.jpg / scrap-flooded.jpg / rail-flooded.jpg — changing territories
- city-map-flooded.jpg — changing map

Seven ending backgrounds (ending-peace.jpg, ending-flood.jpg, ending-tragedy.jpg, ending-detained.jpg, ending-escaped.jpg, ending-leader.jpg, ending-leader-flood.jpg) show distinct conclusion settings, with surviving characters arranged in each scene. The new generator is tools/make_endings.py.

The old roof-night.jpg, highest-tower.jpg, roof-crossing.jpg are retained, and the seven original character portraits have been replaced with the supplied transparent WebP versions. Brassstar is an added narrative role with no supplied portrait; his lines appear as text. Change his name or add a portrait if desired.

## Content note / creative decisions
Includes non-graphic fictional deaths, abuse of trust, and a suicide-related tragedy. The latter is written as an off-screen outcome, not as a method or step-by-step persuasion sequence; there is an alternative non-lethal resolution. Calderasnow's personality is expressed through fluctuating emotion, fear, trust, and impulsiveness rather than equating a diagnosis with violence.

The opening uses four days consistently (the supplied draft mentioned both four days and four moons). Brassstar is a provisional name for the unspecified current Rustclan leader. The author's requested secret personality traits are not exposed to players as biography fields.

## Tests
Run:
    node tests/story.test.js
    node tests/ui.test.js

Routes checked: both introductory paths, successful/failed combat, hidden healing, verbal encounters and their political consequences, companion, peaceful coalition, detention and escape, map flood variants, discovered biographies and save restoration, Calderasnow’s +2 assist, Littlefall’s duel and Towerclan leadership. A full real-browser visual check remains recommended (the local Chromium executable was unavailable during development).
