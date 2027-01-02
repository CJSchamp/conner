// The nine floors. Each one is the same place every time: a town where people live, wilds that get worse the farther you walk,
// the way down into two or three small dungeons with a mini boss at the end of each, and the boss behind a gate. Only numbers, names and shapes here; the rules are in engine.js.
// All rectangles are [x, y, width, height] in tiles.
// The floor itself is the top 64 rows. The mini dungeons are dug into the rows below it, where you can only get by going in.
export const W = 56, H = 100, TOP = 64;

// houses: [kind, x, y, width, height, side the door is on]. The walls are part of it.
// wild: [name, x, y, width, height, how deep it is from 0 to 1]. lairs and boss: [name, x, y, width, height].
// dens: [name, color, [the rooms after the first one]]. The way in is in each lair, and for a third one in wild number `third`.
// halls: floor between rooms. gate: the last tile before the boss.
export const PLACES = [
  { town: ['Suds Corner', 15, 42, 26, 20], look: 'tile', pond: 'suds', bits: ['barrel', 'crate', 'plant'],
    houses: [['shop', 15, 42, 7, 6], ['kitchen', 24, 42, 8, 6], ['inn', 34, 42, 7, 6], ['home', 15, 56, 7, 6, 'N'], ['forge', 24, 56, 8, 6, 'N'], ['arcade', 34, 56, 7, 6, 'N']],
    wild: [['Sock Drift', 2, 45, 10, 14, 0], ['Detergent Falls', 44, 45, 10, 14, .05], ['Folding Hall', 17, 30, 22, 8, .2], ['The Hampers', 2, 28, 12, 13, .35], ['Hot Aisle', 42, 28, 12, 13, .4], ['Steam Works', 2, 13, 13, 11, .6], ['The Button Mine', 41, 13, 13, 11, .65], ['Static Fields', 2, 2, 14, 8, .8], ['The Long Cycle', 40, 2, 14, 8, .95]],
    lairs: [['The Press Room', 18, 17, 9, 9], ['The Starch Room', 30, 17, 8, 9]], boss: ['The Drum', 20, 2, 16, 11], gate: [36, 5],
    dens: [['The Laundry Chute', '#4a8ac8', ['The Slide Down', 'The Lint Trap', 'Lost Buttons', 'The Folding Floor']],
      ['The Dispenser', '#d86aa8', ['The Soft Hall', 'The Rinse', 'The Cap', 'The Scented Dark']]],
    halls: [[12, 50, 3, 2], [41, 50, 3, 2], [22, 38, 2, 4], [32, 38, 2, 4], [6, 41, 2, 4], [14, 33, 3, 2], [48, 41, 2, 4], [39, 33, 3, 2], [7, 24, 2, 4], [47, 24, 2, 4], [15, 19, 3, 2], [38, 19, 3, 2], [8, 10, 2, 3], [47, 10, 2, 3], [36, 5, 4, 1]] },
  { town: ['Fusebox', 2, 22, 26, 22], look: 'plank', pond: 'paint', bits: ['crate', 'barrel', 'crate'],
    houses: [['shop', 2, 22, 7, 6], ['kitchen', 11, 22, 7, 6], ['arcade', 20, 22, 7, 6], ['inn', 2, 30, 7, 6, 'E'], ['home', 2, 38, 7, 6, 'N'], ['home', 11, 38, 7, 6, 'N'], ['home', 20, 38, 7, 6, 'N']],
    wild: [['Box Canyon', 31, 27, 13, 12, 0], ['The Paint Pools', 4, 8, 14, 11, .15], ['Holiday Storage', 4, 47, 14, 12, .2], ['Fuse Fields', 21, 5, 14, 12, .4], ['Where the Bikes Go', 21, 48, 14, 12, .45], ['The Boiler Pipes', 47, 27, 7, 12, .6], ['Ash Road', 44, 16, 10, 8, .8], ['The Coal Heap', 44, 42, 10, 7, .95]],
    lairs: [['The Cardboard Fort', 37, 3, 8, 9], ['The Top Shelf', 47, 3, 7, 9]], boss: ['The Boiler Room', 40, 50, 14, 12], gate: [49, 49],
    dens: [['The Cardboard City', '#c08a3c', ['Flap Street', 'Packing Peanut Park', 'The Small Box', 'The Biggest Box']],
      ['The Toy Trunk', '#c0483c', ['The Block Stacks', 'The Train Set', 'The Music Box', 'The Parade Ground']]],
    halls: [[28, 32, 3, 2], [9, 19, 2, 3], [9, 44, 2, 3], [18, 11, 3, 2], [18, 52, 3, 2], [33, 17, 2, 10], [33, 39, 2, 9], [44, 32, 3, 2], [35, 7, 2, 2], [50, 24, 2, 3], [50, 39, 2, 3], [50, 12, 2, 4], [49, 49, 1, 1]] },
  { town: ['Platform Nine', 15, 22, 26, 20], look: 'metro', pond: 'mud', cave: 1, bits: ['crate', 'mushroom', 'barrel'],
    houses: [['shop', 15, 22, 7, 6], ['den', 24, 22, 9, 6], ['inn', 34, 22, 7, 6], ['kitchen', 15, 36, 7, 6, 'N'], ['library', 24, 36, 8, 6, 'N'], ['arcade', 34, 36, 7, 6, 'N']],
    wild: [['The Ticket Hall', 2, 26, 10, 12, 0], ['The Mezzanine', 44, 26, 10, 12, .1], ['The Northbound Tunnel', 16, 10, 22, 9, .25], ['The Southbound Tunnel', 16, 45, 22, 9, .35], ['Mushroom Line', 2, 8, 11, 14, .5], ['Lost Luggage', 2, 42, 11, 14, .55], ['The Signal Room', 43, 8, 11, 14, .7], ['Web Junction', 43, 42, 11, 13, .95]],
    lairs: [['The Regent’s Bins', 15, 2, 11, 6], ['The Regent’s Other Bins', 30, 2, 11, 6]], boss: ['The Last Stop', 18, 56, 20, 7], gate: [38, 59],
    dens: [['The Royal Dumpster', '#5a8a4a', ['The Recycling', 'The Good Trash', 'The Pantry of Lids', 'The Throne of Bags']],
      ['The Night Train', '#3a6ac0', ['The Quiet Car', 'The Louder Car', 'Lost Property', 'The Driver’s Cab']],
      ['The Unfinished Tunnel', '#b07a3a', ['The Dig', 'The Deeper Dig', 'The Tool Locker', 'The End of the Line']]], third: 4,
    halls: [[12, 31, 3, 2], [41, 31, 3, 2], [22, 19, 2, 3], [32, 42, 2, 3], [6, 22, 2, 4], [13, 13, 3, 2], [6, 38, 2, 4], [13, 49, 3, 2], [48, 22, 2, 4], [38, 13, 5, 2], [48, 38, 2, 4], [38, 49, 5, 2], [8, 5, 7, 2], [8, 7, 2, 1], [41, 5, 7, 2], [46, 7, 2, 1], [48, 55, 1, 5], [38, 59, 10, 1]] },
  { town: ['Gill Market', 14, 2, 28, 19], look: 'tile', pond: 'water', cave: 1, bits: ['barrel', 'crate', 'barrel'], canal: [[14, 11, 5, 2], [24, 11, 3, 2], [29, 11, 3, 2], [37, 11, 5, 2]],
    houses: [['shop', 14, 2, 7, 6], ['kitchen', 24, 2, 7, 6], ['inn', 34, 2, 8, 6], ['home', 14, 15, 7, 6, 'N'], ['arcade', 24, 15, 8, 6, 'N'], ['armory', 35, 15, 7, 6, 'N']],
    wild: [['Shampoo Shallows', 2, 4, 9, 14, 0], ['The Plug Hole', 45, 4, 9, 14, .1], ['The Long Bath', 14, 25, 28, 8, .2], ['Rust Falls', 2, 22, 9, 14, .4], ['Echo Pipe', 45, 22, 9, 14, .45], ['The Soap Caves', 2, 40, 13, 11, .6], ['Grease Bend', 41, 40, 13, 11, .7], ['The Undertow', 2, 54, 14, 8, .95], ['Lost Rings', 41, 54, 13, 8, .9]],
    lairs: [['The White Tiles', 19, 37, 8, 9], ['The Gray Tiles', 29, 37, 8, 9]], boss: ['The Blockage', 20, 49, 16, 13], gate: [19, 57],
    dens: [['The Tile Keep', '#4ab0a0', ['The Grout Lines', 'The Cold Floor', 'The Soap Dish', 'The Keep Itself']],
      ['The Overflow', '#6a9a3a', ['The Wet Steps', 'The Lily Pipes', 'The Hair Trap', 'The Bog']]],
    halls: [[11, 8, 3, 2], [42, 8, 3, 2], [22, 21, 2, 4], [33, 21, 2, 4], [5, 18, 2, 4], [11, 28, 3, 2], [49, 18, 2, 4], [42, 28, 3, 2], [5, 36, 2, 4], [49, 36, 2, 4], [15, 42, 4, 2], [37, 42, 4, 2], [7, 51, 2, 3], [47, 51, 2, 3], [16, 57, 4, 1]] },
  { town: ['Marrow Row', 30, 20, 24, 24], look: 'cobble', pond: 'dust', bits: ['tomb', 'candles', 'tomb'],
    houses: [['kitchen', 30, 20, 7, 6], ['home', 38, 20, 7, 6], ['shop', 47, 20, 7, 6], ['inn', 47, 29, 7, 6, 'W'], ['library', 30, 38, 7, 6, 'N'], ['arcade', 38, 38, 7, 6, 'N'], ['home', 47, 38, 7, 6, 'N']],
    wild: [['The Bone Yard', 19, 27, 8, 11, 0], ['Candle Walk', 33, 5, 14, 11, .15], ['The Ossuary', 33, 48, 14, 12, .25], ['The Family Plot', 14, 6, 13, 12, .5], ['Urn Stacks', 14, 46, 13, 13, .55], ['Moth Vault', 2, 42, 10, 5, .85], ['Wallpaper Hall', 2, 14, 10, 7, .95]],
    lairs: [['The Knight’s Rest', 2, 3, 10, 8], ['The Knight’s Other Rest', 2, 50, 9, 9]], boss: ['Great-Great-Grandfather’s Study', 2, 25, 13, 14], gate: [6, 24],
    dens: [['The Lower Crypt', '#8a8a5a', ['The Long Shelf', 'The Short Shelf', 'The Reliquary', 'The Last Guard Post']],
      ['The Spare Parts Room', '#c0b090', ['Arms', 'Legs', 'Odds and Ends', 'The Collection']],
      ['Mildred’s Parlor', '#a05a9a', ['The Front Hall', 'The Good Chairs', 'The Button Tin', 'The Parlor']]], third: 3,
    halls: [[27, 31, 3, 2], [45, 16, 2, 4], [45, 44, 2, 4], [27, 10, 6, 2], [27, 52, 6, 2], [21, 18, 2, 9], [21, 38, 2, 8], [12, 6, 2, 2], [6, 11, 2, 3], [6, 47, 2, 3], [11, 53, 3, 2], [6, 21, 1, 4]] },
  { town: ['Welcome Street', 10, 44, 36, 18], look: 'brick', pond: 'tar', bits: ['flowers', 'plant', 'flowers'],
    houses: [['shop', 10, 44, 7, 6], ['home', 19, 44, 7, 6], ['den', 28, 44, 9, 6], ['inn', 39, 44, 7, 6], ['kitchen', 10, 56, 7, 6, 'N'], ['arcade', 20, 56, 7, 6, 'N'], ['forge', 30, 56, 7, 6, 'N'], ['home', 39, 56, 7, 6, 'N']],
    wild: [['The Front Lawn', 4, 29, 16, 11, 0], ['The Line', 23, 31, 9, 9, .1], ['The Driveway', 35, 29, 17, 11, .15], ['The Garage', 2, 15, 13, 11, .45], ['The Tar Pits', 41, 15, 13, 11, .55], ['The Hedge Maze', 18, 17, 20, 10, .9]],
    lairs: [['The Left Booth', 2, 3, 10, 9], ['The Right Booth', 44, 3, 10, 9]], boss: ['The Reception', 19, 2, 18, 11], gate: [27, 13],
    dens: [['The Toll Plaza', '#d8903c', ['Lane One', 'Lane Two', 'The Coin Return', 'Exact Change Only']],
      ['The Gated Community', '#4aa06a', ['Maple Drive', 'Maple Court', 'The Mail Room', 'The Lookout']]],
    halls: [[17, 40, 2, 4], [26, 40, 2, 4], [37, 40, 2, 4], [20, 34, 3, 2], [32, 34, 3, 2], [8, 26, 2, 3], [47, 26, 2, 3], [15, 20, 3, 2], [38, 20, 3, 2], [6, 12, 2, 3], [48, 12, 2, 3], [27, 13, 1, 4]] },
  { town: ['Cinder Row', 16, 20, 24, 24], look: 'brick', pond: 'lava', cave: 1, bits: ['barrel', 'candles', 'crate'],
    houses: [['shop', 16, 20, 7, 6], ['inn', 33, 20, 7, 6], ['armory', 16, 29, 7, 6, 'E'], ['home', 33, 29, 7, 6, 'W'], ['kitchen', 16, 38, 7, 6, 'N'], ['arcade', 33, 38, 7, 6, 'N']],
    wild: [['The Coal Beds', 19, 6, 18, 11, 0], ['The Meeting Room', 19, 47, 18, 11, .15], ['Brimstone Walk', 2, 4, 14, 13, .35], ['The Suggestion Pits', 40, 2, 14, 10, .7], ['The Filing Pits', 2, 47, 14, 13, .45], ['The Break Room', 40, 47, 14, 13, .55], ['The Lava Stair', 2, 21, 10, 10, .85]],
    lairs: [['The Corner Office', 2, 34, 10, 9], ['The Other Corner Office', 43, 14, 11, 7]], boss: ['The Top Floor, Downstairs', 43, 25, 11, 15], gate: [48, 24],
    dens: [['The Open-Plan Office', '#c04a5a', ['The Cubicles', 'More Cubicles', 'The Supply Closet', 'The Glass Room']],
      ['The Offsite', '#8a4ac0', ['The Icebreaker', 'The Trust Falls', 'The Goody Bags', 'The Big Idea']],
      ['The Waiting Area', '#c0a03c', ['Take a Number', 'Take Another Number', 'The Lost Forms', 'The Little Office']]], third: 3,
    halls: [[27, 17, 2, 3], [27, 44, 2, 3], [16, 10, 3, 2], [37, 9, 3, 2], [16, 52, 3, 2], [37, 52, 3, 2], [6, 17, 2, 4], [6, 31, 2, 3], [6, 43, 2, 4], [48, 12, 2, 2], [48, 21, 1, 4]] },
  { town: ['Almost Morning', 2, 40, 26, 22], look: 'cloud', pond: 'sky', cave: 1, bits: ['plant', 'flowers', 'candles'],
    houses: [['shop', 2, 40, 7, 6], ['inn', 11, 40, 7, 6], ['kitchen', 20, 40, 8, 6], ['home', 2, 56, 7, 6, 'N'], ['arcade', 11, 56, 7, 6, 'N'], ['library', 20, 56, 8, 6, 'N']],
    wild: [['The Soft Field', 2, 25, 16, 11, 0], ['Stepping Clouds', 31, 44, 13, 14, .1], ['The Long Pause', 21, 24, 14, 13, .3], ['Nap Meadow', 38, 26, 15, 13, .4], ['The Moth Gardens', 2, 10, 14, 11, .55], ['The Room You Forgot', 20, 9, 12, 11, .7], ['The Late Stairs', 36, 10, 7, 12, .95]],
    lairs: [['The Rough Draft', 2, 1, 12, 7], ['The Second Draft', 47, 44, 7, 14]], boss: ['The Bed', 45, 3, 9, 19], gate: [44, 15],
    dens: [['The Workshop of Wings', '#e8c86a', ['The Feather Bins', 'The Glue Room', 'The Spare Halos', 'The Drawing Board']],
      ['Five More Minutes', '#6a7ae0', ['The First Snooze', 'The Second Snooze', 'The Cold Side', 'The Very Late Room']]],
    halls: [[9, 36, 2, 4], [28, 50, 3, 2], [18, 30, 3, 2], [40, 39, 2, 5], [35, 31, 3, 2], [8, 21, 2, 4], [16, 14, 4, 2], [26, 20, 2, 4], [7, 8, 2, 2], [49, 39, 2, 5], [32, 14, 4, 2], [39, 22, 2, 4], [43, 15, 2, 1]] },
  { town: ['Last Light', 30, 2, 24, 20], look: 'star', pond: 'void', cave: 1, bits: ['candles', 'crate', 'plant'],
    houses: [['shop', 30, 2, 7, 6], ['den', 38, 2, 8, 6], ['inn', 47, 2, 7, 6], ['kitchen', 30, 16, 7, 6, 'N'], ['armory', 39, 16, 7, 6, 'N'], ['arcade', 47, 16, 7, 6, 'N']],
    wild: [['The First Crease', 14, 5, 13, 13, 0], ['The Star Stacks', 33, 25, 16, 10, .1], ['The Second Crease', 2, 5, 9, 16, .3], ['Pillowcase Plains', 14, 23, 15, 12, .4], ['The Void Reeds', 2, 25, 9, 14, .6], ['The Tucked Corner', 40, 39, 14, 12, .65], ['The Last Hem', 2, 55, 14, 7, .95]],
    lairs: [['The Choir Loft', 2, 43, 10, 9], ['The Other Loft', 42, 54, 12, 8]], boss: ['The Folding Table of Everything', 19, 39, 17, 17], gate: [25, 56],
    dens: [['The Choir Stalls', '#4ac0b0', ['The Low Notes', 'The High Notes', 'The Sheet Music', 'The Held Note']],
      ['The Pressing Matter', '#e07a4a', ['The Warm Fold', 'The Hot Fold', 'The Water Tank', 'The Last Crease']],
      ['The Inside of a Hole', '#7a5ae0', ['The Edge', 'Past the Edge', 'Something That Fell In', 'The Middle of Nothing']]], third: 3,
    halls: [[27, 11, 3, 2], [37, 22, 2, 3], [11, 10, 3, 2], [29, 29, 4, 2], [19, 18, 2, 5], [5, 21, 2, 4], [11, 29, 3, 2], [44, 35, 2, 4], [5, 39, 2, 4], [47, 51, 2, 3], [5, 52, 2, 3], [16, 58, 10, 1], [25, 56, 1, 2]] },
];
export const KINDS = { shop: 'Shop', inn: 'Inn', kitchen: 'Kitchen', forge: 'Furnace house', armory: 'Armory', library: 'Library', home: 'House', arcade: 'Game room', den: 'Casino' };
/** What is along the back wall of each kind of house, from the left. A dot is left empty; * is where the thing people come for stands. */
const INSIDE = { shop: 'shelf shelf * shelf shelf', inn: '* . cot . cot', kitchen: 'fridge . * . table', forge: 'anvil . * . barrel', armory: 'rack . * . suit', library: 'books books . books table', home: 'tv . . . plant', arcade: '', den: '' };
/** The thing people come for. */
const MAIN = { shop: 'shop', inn: 'bed', kitchen: 'stove', forge: 'furnace', armory: 'furnace' };
/** Four shapes of mini dungeon, 16 by 32, with the way in at the bottom: the five rooms (in, first, second, where the key is, where the mini boss is), then hallways. The first hallway has the locked door in it. */
const DENS = [
  { rooms: [[5, 27, 6, 5], [2, 17, 12, 7], [1, 9, 8, 6], [10, 11, 5, 4], [3, 0, 10, 7]], halls: [[5, 7, 1, 2], [7, 24, 2, 3], [3, 15, 2, 2], [12, 15, 1, 2]] },
  { rooms: [[0, 27, 6, 5], [9, 23, 7, 9], [2, 13, 13, 7], [0, 22, 5, 3], [4, 1, 11, 9]], halls: [[9, 10, 1, 3], [6, 29, 3, 1], [11, 20, 2, 3], [2, 20, 1, 2]] },
  { rooms: [[5, 27, 6, 5], [4, 15, 8, 8], [0, 14, 3, 9], [13, 16, 3, 5], [2, 2, 12, 9]], halls: [[8, 11, 1, 4], [7, 23, 2, 4], [12, 18, 1, 1], [3, 18, 1, 1]] },
  { rooms: [[5, 27, 6, 5], [1, 21, 14, 4], [1, 10, 14, 4], [6, 15, 4, 4], [3, 0, 10, 7]], halls: [[7, 7, 1, 3], [7, 25, 2, 2], [2, 14, 2, 7], [12, 14, 2, 7], [7, 14, 1, 1]] },
];
/** How deep each one counts as, by its place on the floor. */
const DEPTH = [.35, .6, .9];

const hash = (x, y, n = 0) => { let h = Math.imul(x + 11, 374761393) ^ Math.imul(y + 7, 668265263) ^ Math.imul(n + 3, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const made = [];
/** A floor, worked out once. t: 0 rock, 1 floor, 2 something you can see over but not walk through. skin: what a tile looks like. */
export function world(f) {
  if (made[f]) return made[f]; const P = PLACES[f - 1], t = Array(W * H).fill(0), skin = Array(W * H).fill(''), props = {}, main = [], dig = ([x, y, w, h], v = 1) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) t[(y + j) * W + x + i] = v; }, paint = ([x, y, w, h], k) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) skin[(y + j) * W + x + i] = k; };
  const box = a => a.slice(1, 5), rooms = [], add = (kind, name, [x, y, w, h], p = 0) => rooms.push({ kind, name, x, y, w, h, p, n: [] }), prop = (x, y, k) => { t[y * W + x] = 2; props[y * W + x] = k; }, used = {};
  // Houses come first, so that a tile in one is in the house and not only in the town around it.
  dig(box(P.town)); paint(box(P.town), 'town');
  for (const [kind, x, y, w, h, side = 'S'] of P.houses) {
    dig([x, y, w, h], 0); paint([x, y, w, h], 'house:' + kind); dig([x + 1, y + 1, w - 2, h - 2]); used[kind] = (used[kind] || 0) + 1; add(kind, KINDS[kind] + (used[kind] > 1 ? ' next door' : ''), [x + 1, y + 1, w - 2, h - 2]);
    const dx = side === 'W' ? x : side === 'E' ? x + w - 1 : x + (w >> 1), dy = side === 'N' ? y : side === 'S' ? y + h - 1 : y + (h >> 1); t[dy * W + dx] = 1;
    // a door in the top wall needs the middle of the back row, so everything there moves one to the side
    INSIDE[kind].split(' ').forEach((k, i) => { const north = side === 'N', at = north ? [0, 1, 4, 3, 5][i] : i, px = x + 1 + at, py = y + 1; if (!k || k === '.' || at > w - 3 || (north && px === dx)) return; if (k === '*') main.push({ k: MAIN[kind], x: px, y: py }); else prop(px, py, k); });
  }
  add('town', P.town[0], box(P.town)); for (const r of P.wild) { dig(box(r)); add('wild', r[0], box(r), r[5]); } for (const r of P.lairs) { dig(box(r)); add('lair', r[0], box(r), .75); } dig(box(P.boss)); paint(box(P.boss), 'arena'); add('boss', P.boss[0], box(P.boss), 1);
  for (const h of P.halls) dig(h); for (const c of P.canal || []) { dig(c, 2); paint(c, 'pond'); }
  // Ragged corners in the caves, and something to walk around in every large room.
  const near = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const k = (y + b) * W + x + a; return t[k] && !rooms.some(r => x + a >= r.x && y + b >= r.y && x + a < r.x + r.w && y + b < r.y + r.h); });
  for (const r of rooms) {
    if (r.kind !== 'wild' && r.kind !== 'lair' && r.kind !== 'boss') continue; const { x, y, w, h } = r;
    if (P.cave) for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w - 1, y, -1, 1], [x, y + h - 1, 1, -1], [x + w - 1, y + h - 1, -1, -1]]) { const n = w < 8 || h < 8 ? 1 : 1 + Math.round(hash(cx, cy) * 1.6); for (let j = 0; j < n; j++) for (let i = 0; i < n - j; i++) if (!near(cx + i * sx, cy + j * sy)) t[(cy + j * sy) * W + cx + i * sx] = 0; }
    if (r.kind !== 'wild') continue; const q = hash(x, y, 5), mx = x + (w >> 1), my = y + (h >> 1), pool = (a, b, c, d) => { for (let j = 0; j < d; j++) for (let i = 0; i < c; i++) { if (c > 3 && d > 2 && (i === 0 || i === c - 1) && (j === 0 || j === d - 1)) continue; const k = (b + j) * W + a + i; t[k] = 2; skin[k] = 'pond'; } }, rock = (a, b) => { t[b * W + a] = 0; };
    if (w > 16) { pool(x + 4, my - 1, 4, 3); pool(x + w - 8, my - 1, 4, 3); } else if (q < .42 && w > 9 && h > 9) pool(mx - 2, my - 2, 5, 4); else if (q < .7 && w > 8 && h > 8) for (const a of [x + 2, x + w - 4]) for (const b of [y + 2, y + h - 4]) { rock(a, b); rock(a + 1, b); rock(a, b + 1); rock(a + 1, b + 1); } else if (h > 9) { pool(mx - 1, y + 2, 3, 3); pool(mx - 1, y + h - 5, 3, 3); } else pool(mx - 1, my - 1, 3, 2);
    for (let k = 0; k < 3; k++) { const a = x + 1 + Math.floor(hash(x, y, 20 + k) * (w - 2)), b = y + 1 + Math.floor(hash(x, y, 30 + k) * (h - 2)); if ([-1, 0, 1].every(i => [-1, 0, 1].every(j => t[(b + j) * W + a + i] === 1))) prop(a, b, P.bits[k % P.bits.length]); }
  }
  // The mini dungeons, each in its own third of the bottom of the map. Mirrored this way and that, so no two on a floor are alike.
  const deeps = P.dens.map(([name, color, names], i) => {
    const q = PLACES.slice(0, f - 1).reduce((a, b) => a + b.dens.length, 0) + i, D = DENS[q % 4], X = 1 + i * 19, Y = TOP + 3, fx = q >> 1 & 1, fy = q >> 2 & 1, turn = ([x, y, w, h]) => [X + (fx ? 16 - x - w : x), Y + (fy ? 32 - y - h : y), w, h], first = rooms.length, p = DEPTH[i];
    for (let y = Y - 1; y <= Y + 32; y++) for (let x = X - 1; x <= X + 16; x++) skin[y * W + x] = 'deep:' + i;
    const rs = D.rooms.map(turn), hs = D.halls.map(turn); rs.forEach((r, k) => { dig(r); add(k === 4 ? 'mini' : 'deep', k ? names[k - 1] : name, r, k ? p : 0); }); hs.forEach(h => dig(h));
    const [a, , c, v, b] = rs, foot = fy ? a[1] : a[1] + a[3] - 1, top = fy ? b[1] + b[3] - 1 : b[1], [lx, ly, , lh] = hs[0], up = { x: a[0] + 2, y: foot }, back = { x: fx ? b[0] : b[0] + b[2] - 1, y: top };
    const special = [up, back, { x: v[0] + (v[2] >> 1), y: v[1] + (v[3] >> 1) }], [first1, second] = [rs[1], rs[2]], clear3 = (x, y) => [-1, 0, 1].every(i => [-1, 0, 1].every(j => t[(y + j) * W + x + i] === 1)) && !special.some(s => Math.abs(s.x - x) < 2 && Math.abs(s.y - y) < 2);
    for (const [r, n] of [[first1, 3], [second, 2], [b, 2]]) for (let k = 0, left = n; k < 30 && left; k++) { const x = r[0] + 1 + Math.floor(hash(r[0], r[1], 60 + k) * (r[2] - 2)), y = r[1] + 1 + Math.floor(hash(r[0], r[1], 90 + k) * (r[3] - 2)); if (r === b && Math.hypot(x - r[0] - (r[2] - 1) / 2, y - r[1] - (r[3] - 1) / 2) < 2.6) continue; if (clear3(x, y)) { left--; if (left === 1 && r !== b) { t[y * W + x] = 2; skin[y * W + x] = 'pond'; } else prop(x, y, [...P.bits, 'crate', 'candles'][(k + i) % 5]); } }
    return { name, color, p, rooms: rs.map((_, k) => first + k), up, back, in: { x: up.x + 1, y: up.y }, key: special[2], lock: { x: lx, y: fy ? ly + lh - 1 : ly }, box: { x: X - 1, y: Y - 1, w: 18, h: 34 } };
  });
  // The square: a fountain in the middle of whatever is open, lamps around it, and two stands.
  const T = rooms.find(r => r.kind === 'town'), open = (x, y, n = 1) => { for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (t[(y + j) * W + x + i] !== 1) return false; return true; }, mx = T.x + (T.w >> 1), my = T.y + (T.h >> 1), spots = []; for (let y = T.y + 1; y < T.y + T.h - 1; y++) for (let x = T.x + 1; x < T.x + T.w - 1; x++) spots.push([x, y]);
  const put = (x, y, n, fn) => { const s = spots.filter(([a, b]) => open(a, b, n)).sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y))[0]; if (s) { fn(...s); return s; } }, [fx, fy] = put(mx, P.canal ? my - 2 : my, 1, (x, y) => { main.push({ k: 'fountain', x, y }); t[y * W + x] = 2; });
  for (const d of [-6, 6]) put(fx + d, fy, 1, (x, y) => { main.push({ k: 'stall', x, y, n: d < 0 ? 0 : 1 }); t[y * W + x] = 2; }); for (const [a, b] of [[-3, -2], [3, -2], [-3, 2], [3, 2], [-9, 1], [9, 1]]) put(fx + a, fy + b, 1, (x, y) => prop(x, y, 'lamp')); for (const [a, b, k] of [[-10, -2, P.bits[0]], [10, -2, P.bits[1]], [0, 3, 'bench'], [-5, 3, P.bits[2]], [5, 3, 'bench']]) put(fx + a, fy + b, 1, (x, y) => prop(x, y, k));
  // Something growing or stacked on both sides of every front door, and more along the edges of town.
  for (const r of rooms) if (KINDS[r.kind] && t[(r.y + r.h) * W + r.x + (r.w >> 1)] === 1) for (const d of [-2, 2]) { const x = r.x + (r.w >> 1) + d, y = r.y + r.h + 1; if (open(x, y, 0) && open(x, y + 1, 0) && y < T.y + T.h - 1) prop(x, y, hash(x, y) < .5 ? 'flowers' : P.bits[x % P.bits.length]); }
  for (const [x, y] of spots) if ((x - T.x) % 5 === 2 && (y - T.y) % 4 === 1 && Math.hypot(x - fx, y - fy) > 6 && open(x, y, 1)) prop(x, y, ['flowers', 'bench', P.bits[0], 'lamp', P.bits[1]][Math.floor(hash(x, y, 9) * 5)]);
  for (const m of main) t[m.y * W + m.x] = 1; // whoever stands there is in the way all by themselves
  const inside = (r, x, y) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h, at = (x, y) => rooms.findIndex(r => inside(r, x, y));
  for (const r of rooms) { let best = 1e9; for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { const d = Math.hypot(x - r.x - (r.w - 1) / 2, y - r.y - (r.h - 1) / 2); if (t[y * W + x] === 1 && at(x, y) === rooms.indexOf(r) && !main.some(m => m.x === x && m.y === y) && d < best) { best = d; r.cx = x; r.cy = y; } } }
  // Who is next to whom: fill each piece of hallway and see which rooms it touches.
  const link = (a, b) => { if (a !== b && !rooms[a].n.includes(b)) { rooms[a].n.push(b); rooms[b].n.push(a); } }, done = new Set(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { if (t[y * W + x] !== 1) continue; const a = at(x, y); if (a >= 0) { for (const [i, j] of [[1, 0], [0, 1]]) { const b = at(x + i, y + j); if (t[(y + j) * W + x + i] === 1 && b >= 0) link(a, b); } continue; } if (done.has(y * W + x)) continue; const q = [[x, y]], hit = new Set(); done.add(y * W + x); while (q.length) { const [p, o] = q.pop(); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (o + j) * W + p + i; if (t[k] !== 1) continue; const b = at(p + i, o + j); if (b >= 0) hit.add(b); else if (!done.has(k)) { done.add(k); q.push([p + i, o + j]); } } } const l = [...hit]; l.forEach((a, i) => l.slice(i + 1).forEach(b => link(a, b))); }
  const lairs = rooms.filter(r => r.kind === 'lair'), wilds = rooms.filter(r => r.kind === 'wild'); deeps.forEach((d, i) => { const r = lairs[i] || wilds[P.third]; d.at = { x: r.cx, y: r.cy }; });
  const [gx, gy] = P.gate, B = rooms.findIndex(r => r.kind === 'boss'), into = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([a, b]) => inside(rooms[B], gx + a, gy + b) && t[(gy + b) * W + gx + a] === 1);
  const start = put(fx, fy + 2, 0, () => {}); return made[f] = { t, skin, props, rooms, main, start, gate: { x: gx, y: gy, in: into && [gx + into[0], gy + into[1]] }, town: rooms.indexOf(T), boss: B, den: rooms.findIndex(r => r.kind === 'den'), deeps, pond: P.pond, look: P.look };
}
