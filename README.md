# Sublevel Nine

A turn-based, permadeath dungeon crawler for phones. Nine floors, each with roaming mobs, two wardens and a boss standing on the stairs down. Plain HTML, CSS and JavaScript with no build step or dependencies.

## Run it

    npm start        # http://localhost:8080
    npm test         # rules tests
    npm run sim 200  # a bot plays 200 full runs and reports deaths per floor
    CLASS=medic npm run sim 100   # the same, for one class
    node tests/ui.cjs [screenshot-folder]   # browser test on an emulated iPhone (needs Playwright)

## Where things are

| File | What it holds |
|---|---|
| `js/data.js` | All content: floors, monsters, skills, classes, perks, gear slots, Gerald's orders, items, achievements, jokes |
| `js/engine.js` | All rules, with no UI. Difficulty is the `TUNE` line at the top |
| `js/sprites.js` | Pixel art, drawn as text |
| `js/ui.js` | Screens, map drawing, controls, sound, saving |

A run is one plain JSON object. When its shape changes, extend `migrate()` in `js/engine.js` so existing saves keep working. Bumping `VERSION` discards old saves, so keep that for changes that cannot be converted.

After changing anything that affects combat or loot, run `npm run sim`. The current settings let the bot win roughly 5 to 30% of runs, depending on class.

## Home Screen app

Serve the folder from any static HTTPS host, open it in Safari, then Share > Add to Home Screen. It then runs full screen and works offline.
