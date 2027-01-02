# Sublevel Nine

A turn-based dungeon crawler for phones. Mom asks you to get the laundry; the dryer has no back. Nine floors run from the laundry room down through the underground and Hell to the ether and whatever is folding the universe. Each floor is a town under the ground (shop, inn, kitchen, fountain, stands, houses, and on some floors a furnace, a library, a casino or an armory) with the wilds all around it: six kinds of monster that come back after you beat them, tougher the farther you walk, two or three small dungeons with a mini boss at the end of each, a hidden room, and a boss behind a gate that locks behind you. In normal, going down costs a quarter of your gold. In hardcore, it ends the run. Every boss can also be beaten without fighting it, if you try the right strange thing. Plain HTML, CSS and JavaScript with no build step or dependencies.

## Run it

    npm start        # http://localhost:8080
    npm test         # rules tests. PART=0 OF=4 runs the first quarter, so the quarters can run side by side
    npm run sim 24   # a bot plays 24 full runs and reports how each floor went. HARDCORE=1 for one life
    CLASS=medic PET=frog npm run sim 24   # the same, for one class or pet
    node tests/ui.cjs [screenshot-folder]   # browser test on an emulated iPhone (needs Playwright)
                   # PART=play, sound, games, newgames, rooms, allies, mood, sad, casino or close runs one part

## Where things are

| File | What it holds |
|---|---|
| `js/data.js` | All content: story scenes, floors, townsfolk and their dialogue, monsters, pets and their orders, skills, classes, gear, items, achievements, the Monster Book, and the score for every floor and boss |
| `js/world.js` | The nine floors, drawn by hand: each town, its houses, the wilds, the small dungeons under it, hallways and the boss room |
| `js/extras.js` | More content: odd items and what each does to each monster, secret ways to beat bosses, wandering people, strange rooms, Mom's phone calls, floor twists, the announcer, and the Sock Drawer unlocks |
| `js/locals.js` | The people who live on each floor. The oddities who turn up anywhere are in `js/extras.js` |
| `js/home.js` | Your house, the first level: rooms, things to look at, and what Mom says |
| `js/growth.js` | What a level gives you: traits, promotions, titles and star ranks |
| `js/speak.js` | How people talk: text a letter at a time, with a voice for each person |
| `js/trees.js` | Damage types, fighting styles, every star and the skill tree of each class |
| `js/sky.js` | The skill tree screen: WebGL clouds, stars, camera, learning a star |
| `js/games.js` | Mini games and puzzles: hosts, rules, the checkers opponent, escape rooms and prizes |
| `js/arcade.js` | The mini games on screen |
| `js/title.js` | The start screen picture, painted in code |
| `js/closeups.js`, `img/close/` | The sudden detailed close-ups: which monster or item gets one, and pictures made from code by `tools/closeups.py` (Blender) |
| `img/scare.jpg` | The jump scare. An original 3D sculpt, rendered in Blender from the free MakeHuman base head; not a real person |
| `js/allies.js` | People who can join you, what they want first, and how they leave |
| `js/farewells.js` | Sad endings: what they say, how they fall, and what you can do about it. One monster per floor (`star` in `js/data.js`) can have one |
| `js/casino.js` | Casinos and legendary smiths: people, chips, prices, odds |
| `js/engine.js` | All rules, with no UI. Difficulty is the `TUNE` line at the top |
| `js/sprites.js` | Pixel art, drawn as text. Townsfolk are built from hat, face and body parts |
| `js/audio.js` | Music and sound effects, all synthesised live. No audio files |
| `js/fx.js` | Attack animations, and which attack uses which |
| `js/scenery.js` | Floor, wall and battle scenery for each of the nine floors, and the signs over the doors in town, painted in code |
| `fonts/` | Pixelify Sans for headings and Atkinson Hyperlegible for text and numbers and Cinzel for the skill tree (all SIL Open Font License) |
| `js/ui.js` | Screens, story scenes, map drawing, controls, saving |

A run is one plain JSON object. When its shape changes, extend `migrate()` in `js/engine.js` so existing saves keep working. Bumping `VERSION` discards old saves, so keep that for changes that cannot be converted.

After changing anything that affects combat or loot, run `npm run sim`. In normal the bot always gets there in the end. Watch that no floor is flat: it should go down now and then from floor 4 on, and need about 25 to 60 fights on each. In hardcore it wins roughly 1 run in 15.

## Home Screen app

`install.html` is the page to send people: it shows how to add the game to a phone. The live copy is https://cjschamp.github.io/conner/install.html (GitHub Pages, from this branch).

Serve the folder from any static HTTPS host, open it in Safari, then Share > Add to Home Screen. It then runs full screen and works offline.
