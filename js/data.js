// All game content lives here. Add monsters, items, perks and jokes without touching the engine.

export const RARITY = [
  { name: 'Common', color: '#cbbfae', mult: 1, affixes: 0 },
  { name: 'Uncommon', color: '#7fe0a8', mult: 1.2, affixes: 1 },
  { name: 'Rare', color: '#6fc3ff', mult: 1.45, affixes: 2 },
  { name: 'Epic', color: '#e58bff', mult: 1.75, affixes: 3 },
  { name: 'Legendary', color: '#ffd166', mult: 2.1, affixes: 3 },
];

export const BOXES = {
  bronze: { name: 'Bronze box', color: '#d08a55', items: 1, bonus: 0 },
  silver: { name: 'Silver box', color: '#cfd8e0', items: 2, bonus: 0.35 },
  gold: { name: 'Gold box', color: '#ffd166', items: 2, bonus: 0.9 },
  platinum: { name: 'Platinum box', color: '#9ff3e4', items: 3, bonus: 1.5 },
};

// Enemy: [name, sprite, [main, shade, light], special, stat tweaks]
// Specials: poison, burn, stun, weak, steal, heal, drain, multi
export const FLOORS = [
  { name: 'The Laundry Level', wall: '#3f6f8c', face: '#2c5069', tile: '#c9d9d6', alt: '#bccfcc',
    intro: 'Your building has been folded into the ground. The laundry room survived. So did what lived behind the dryers.',
    mobs: [['Sock Rat', 'rat', ['#a78a7a', '#7b5f54', '#f0b7a8'], 'steal', { hp: .85, spd: 1.3 }],
      ['Lint Lurker', 'blob', ['#b9b4c9', '#8a849e', '#e7e4f2'], 'weak', { hp: 1.1, spd: .7 }],
      ['Angry Dryer', 'machine', ['#dfe5e8', '#9fabb3', '#ff7a5c'], 'burn', { def: 1.3, spd: .7 }]],
    warden: ['Folding Machine', 'golem', ['#9fc4d8', '#64899d', '#fff3c4'], 'stun', {}],
    boss: ['The Spin Cycle', 'eye', ['#7ec8e3', '#3e87a6', '#ffffff'], ['stun', 'multi'], {}, 'Quarters only. No refunds. No survivors.'],
    keeper: ['Dot', 'Everything here was left in a dryer. Finders keepers.'] },
  { name: 'Long-Term Parking', wall: '#6a6350', face: '#4b4637', tile: '#a9a596', alt: '#9f9b8c',
    intro: 'Parking validation is available on floor nine. Nobody has ever been validated.',
    mobs: [['Meter Mite', 'beetle', ['#8d99a6', '#5d6873', '#ffd84a'], 'steal', { spd: 1.2 }],
      ['Clamp Crab', 'crab', ['#f2b83b', '#b57d17', '#fff0b0'], 'stun', { def: 1.4, spd: .7 }],
      ['Ticket Imp', 'imp', ['#e8615a', '#a63a3a', '#fff'], 'weak', { hp: .85, spd: 1.2 }]],
    warden: ['Tow Golem', 'golem', ['#e2963a', '#9b5c17', '#ffe9a8'], 'stun', {}],
    boss: ['The Valet Supreme', 'lord', ['#b3283b', '#75182a', '#ffd166'], ['multi', 'weak'], {}, 'I will be keeping the keys. And the hand holding them.'],
    keeper: ['Ruiz', 'It all fell off a truck. I was driving the truck.'] },
  { name: 'The Feral Food Court', wall: '#a8443f', face: '#7a2d2c', tile: '#f0dcb4', alt: '#e8b98f',
    intro: 'The free samples have organized. They have demands, and one of them is you.',
    mobs: [['Grease Slime', 'blob', ['#e5b83c', '#ad7f1b', '#fff0a5'], 'burn', { hp: 1.15, spd: .8 }],
      ['Mall Cop Skeleton', 'skeleton', ['#efe9d8', '#b0a68c', '#4a74c9'], 'stun', {}],
      ['Nacho Toad', 'toad', ['#ef8f3a', '#b05a16', '#ffe28a'], 'poison', { hp: 1.1 }]],
    warden: ['The Fry Baron', 'knight', ['#d63c33', '#8f211d', '#ffd84a'], 'burn', {}],
    boss: ['Mother of All Combos', 'blob', ['#d9534a', '#93302c', '#ffe08a'], ['heal', 'burn'], {}, 'Would you like DEATH with that?'],
    keeper: ['Auntie Pell', 'You look thin. Buy a sword.'] },
  { name: 'Open-Plan Purgatory', wall: '#7a8795', face: '#57626e', tile: '#cfd0c4', alt: '#c4c5b8',
    intro: 'Everyone here died in a meeting that could have been an email. The meeting is still going.',
    mobs: [['Stapler Beetle', 'beetle', ['#c94848', '#8a2c2c', '#dfe5e8'], 'multi', { spd: 1.1 }],
      ['Unpaid Intern', 'skeleton', ['#dfe7c8', '#9aa67c', '#d9534a'], 'drain', { hp: .9 }],
      ['Copy Wraith', 'ghost', ['#cfe4f2', '#8fb0c7', '#ffffff'], 'weak', { spd: 1.3, def: .8 }]],
    warden: ['Middle Manager', 'lord', ['#8a8f63', '#5c6140', '#e8e2c0'], 'weak', {}],
    boss: ['The Quarterly Review', 'eye', ['#e0a83c', '#9c6c16', '#ffffff'], ['weak', 'drain'], {}, 'Let us circle back to your many failures.'],
    keeper: ['Brenda from Supplies', 'Fill out the form. There is no form. That is forty gold.'] },
  { name: 'The Drowned Library', wall: '#2f7277', face: '#1e5156', tile: '#a3c4b4', alt: '#97b9a9',
    intro: 'Late fees have been accruing for eleven thousand years. They would like to discuss your account.',
    mobs: [['Paper Piranha', 'fish', ['#f1ead2', '#b9ab82', '#e8615a'], 'multi', { hp: .85, spd: 1.4 }],
      ['Overdue Ghost', 'ghost', ['#9fe0cf', '#5ea393', '#ffffff'], 'drain', { def: .8 }],
      ['Ink Eel', 'serpent', ['#4b4a86', '#2e2d5a', '#b9b6ff'], 'poison', { spd: 1.2 }]],
    warden: ['The Shush Knight', 'knight', ['#7aa59a', '#4b726a', '#f2e6b4'], 'stun', {}],
    boss: ['The Head Librarian', 'octopus', ['#c8587c', '#873552', '#ffd9e4'], ['poison', 'multi'], {}, 'Shhhhhhh. Permanently.'],
    keeper: ['Oswin', 'We lend nothing. We sell. Quietly.'] },
  { name: 'The Rot Garden', wall: '#5a7a3a', face: '#3d5626', tile: '#b7a677', alt: '#ab9a6c',
    intro: 'Somebody forgot to cancel the compost service. The compost did not forget.',
    mobs: [['Sporeling', 'plant', ['#d96a8c', '#97405d', '#ffe6ee'], 'poison', {}],
      ['Vine Stalker', 'serpent', ['#6fae4a', '#43752a', '#e6ffb8'], 'stun', { spd: 1.2 }],
      ['Rot Toad', 'toad', ['#8f9a4a', '#5e6728', '#f0f3b0'], 'poison', { hp: 1.2, spd: .8 }]],
    warden: ['Compost Titan', 'golem', ['#8b6a45', '#5b4229', '#a7e06a'], 'heal', {}],
    boss: ['Queen Perennial', 'plant', ['#f05f8f', '#a2325c', '#fff0a5'], ['poison', 'heal'], {}, 'I come back every year. You will not.'],
    keeper: ['Moss', 'Organic. Free range. Mostly swords.'] },
  { name: 'The Boiler Below', wall: '#8c4a2b', face: '#5f2f1a', tile: '#b58a6c', alt: '#a97e61',
    intro: 'Tenants have complained about the heat. The heat has complained about the tenants.',
    mobs: [['Cinder Imp', 'imp', ['#ff8a3c', '#c04a16', '#ffe58a'], 'burn', { spd: 1.3 }],
      ['Pipe Serpent', 'serpent', ['#c98a5a', '#8a5630', '#dfffff'], 'stun', { def: 1.2 }],
      ['Slag Slime', 'blob', ['#7a4a4a', '#4c2b2d', '#ff9a4a'], 'burn', { hp: 1.3, spd: .7 }]],
    warden: ['Pressure Golem', 'golem', ['#b8683e', '#7c3f20', '#fff3c4'], 'burn', {}],
    boss: ['Old Furnace', 'machine', ['#b5483a', '#6e261e', '#ffd84a'], ['burn', 'stun'], { def: 1.2 }, 'YOU TOUCHED. THE THERMOSTAT.'],
    keeper: ['Stoker Jean', 'Hot deals. That is not a joke, wear gloves.'] },
  { name: 'The House Always Wins', wall: '#8a2350', face: '#5d1536', tile: '#4f8f6a', alt: '#488461',
    intro: 'Complimentary drinks are served to all doomed guests. Please gamble responsibly with your organs.',
    mobs: [['Dice Beetle', 'beetle', ['#f4f0e6', '#b8b09a', '#d63c33'], 'multi', { spd: 1.2 }],
      ['Card Shark', 'fish', ['#6f8fb0', '#466180', '#ffffff'], 'drain', { spd: 1.3 }],
      ['Loan Wraith', 'ghost', ['#b4e08a', '#79a354', '#ffffff'], 'steal', { hp: 1.1 }]],
    warden: ['The Pit Boss', 'lord', ['#3a3a4a', '#20202c', '#ff5a7a'], 'stun', {}],
    boss: ['The House', 'machine', ['#e0b23c', '#977016', '#ff3c5a'], ['steal', 'multi'], {}, 'Place your final bet.'],
    keeper: ['Lucky Vi', 'Prices are fixed. Everything is fixed.'] },
  { name: 'The Management Suite', wall: '#6b5a86', face: '#463a5c', tile: '#d9cfc0', alt: '#cfc4b4',
    intro: 'Marble floors. Fresh flowers. At the far end, a door marked LANDLORD. Your deed is behind it.',
    mobs: [['Clause Imp', 'imp', ['#8f6fd0', '#5c4394', '#fff'], 'weak', { spd: 1.3 }],
      ['Bailiff', 'knight', ['#8b93a6', '#575e70', '#ff5a4e'], 'stun', { def: 1.2 }],
      ['Repo Drone', 'drone', ['#d5dbe0', '#8c969e', '#ff5a4e'], 'multi', { spd: 1.4, hp: .9 }]],
    warden: ['Notary Golem', 'golem', ['#efe6d2', '#b3a585', '#c23b3b'], 'heal', {}],
    boss: ['The Landlord', 'lord', ['#2f2a3f', '#191624', '#ffd166'], ['drain', 'burn'], { hp: 1.15 }, 'Rent is due. It has always been due.'],
    keeper: ['Your Old Neighbor', 'Made it further than I did. Take what you need. Then pay for it.'] },
];

// Skill: mult is damage relative to a basic attack. st: [status, chance, turns]
export const SKILLS = {
  haymaker: { name: 'Haymaker', mp: 4, mult: 1.8, desc: 'One big swing at one enemy.' },
  mop: { name: 'Mop Sweep', mp: 5, mult: .95, all: 1, desc: 'Hits every enemy.' },
  lob: { name: 'Bleach Lob', mp: 5, mult: 1, st: ['poison', 1, 4], desc: 'Damages and poisons one enemy.' },
  bandage: { name: 'Duct Tape', mp: 6, heal: .35, desc: 'Restores 35% of your health.' },
  headbutt: { name: 'Headbutt', mp: 6, mult: 1.2, st: ['stun', .7, 1], desc: 'Likely to stun one enemy.' },
  fire: { name: 'Aerosol Torch', mp: 7, mult: 1.1, all: 1, st: ['burn', .7, 3], desc: 'Burns every enemy.' },
  flurry: { name: 'Fork Flurry', mp: 7, mult: .7, hits: 4, desc: 'Four quick hits on one enemy.' },
  heckle: { name: 'Heckle', mp: 4, mult: .5, all: 1, st: ['weak', 1, 3], desc: 'Weakens every enemy.' },
  siphon: { name: 'Siphon', mp: 7, mult: 1.5, drain: .6, desc: 'Damage one enemy and heal from it.' },
  bulwark: { name: 'Vending Shield', mp: 6, shield: .4, desc: 'Gain a shield worth 40% of max health.' },
  audit: { name: 'Hostile Audit', mp: 10, mult: 3, desc: 'Triple damage. Tax deductible.' },
  meteor: { name: 'Ceiling Collapse', mp: 13, mult: 2, all: 1, desc: 'Drops the building on every enemy.' },
  bouncer: { name: 'Out You Go', mp: 6, mult: 1.6, st: ['stun', .5, 1], shield: .15, desc: 'Hit, maybe stun, and gain a shield.' },
  hedge: { name: 'Topiary Bolt', mp: 7, mult: 1.6, all: 1, desc: 'Leafy lightning hits every enemy.' },
  itemize: { name: 'Itemized Inferno', mp: 7, mult: 1.6, st: ['burn', 1, 4], desc: 'Heavy hit that always burns.' },
  juggle: { name: 'Knife Juggle', mp: 6, mult: .65, hits: 5, desc: 'Five hits, each can crit.' },
  triage: { name: 'Triage', mp: 7, heal: .5, cure: 1, desc: 'Heal 50% and cure ailments.' },
  pocket: { name: 'Five Finger Discount', mp: 5, mult: 1.5, gold: 1, desc: 'Hit one enemy and shake out gold.' },
};

// mods apply from level 1, grow is added every level after that. pal is the shirt colour.
export const CLASSES = {
  bouncer: { name: 'Bouncer', desc: 'Tough and slow. Hits back when hit. Good first pick.', mods: { hp: 10, def: 2, thorns: 12 }, grow: { hp: 1.8, def: .35 }, skill: 'bouncer', weapon: 'Velvet Rope Post', pal: ['#4a4a5e', '#2e2e40', '#fff'] },
  hedge: { name: 'Hedge Wizard', desc: 'Skills hit every enemy, with juice to spare.', mods: { mp: 6, regen: 1, atk: 1 }, grow: { mp: 1, atk: .55, hp: .8 }, skill: 'hedge', weapon: 'Enchanted Pruner', pal: ['#5b9a4b', '#3a6a30', '#fff'] },
  pyro: { name: 'Pyro-Accountant', desc: 'Big single hits that keep burning.', mods: { atk: 2, burn: 15 }, grow: { atk: .5, burn: .8, hp: .5 }, skill: 'itemize', weapon: 'Flammable Ledger', pal: ['#ff8a3c', '#c04a16', '#fff'] },
  juggler: { name: 'Knife Juggler', desc: 'Fast, dodgy, lots of critical hits.', mods: { spd: 4, crit: 10, atk: 1 }, grow: { spd: .4, atk: .25, crit: .3 }, skill: 'juggle', weapon: 'Three Butter Knives', pal: ['#c04fb0', '#803078', '#fff'] },
  medic: { name: 'Hall Medic', desc: 'Heals mid-fight and drains health from hits.', mods: { hp: 6, mp: 4, steal: 4 }, grow: { hp: .9, mp: .4, steal: .08 }, skill: 'triage', weapon: 'Expired Defibrillator', pal: ['#f4f0e6', '#b8b09a', '#fff'] },
  goblin: { name: 'Loot Goblin', desc: 'More gold and better drops. Harder start.', mods: { luck: 10, gold: 40, atk: 1 }, grow: { luck: .6, atk: .5, hp: .8 }, skill: 'pocket', weapon: 'Someone’s Umbrella', pal: ['#e0b23c', '#977016', '#fff'] },
};

// Gerald. Feed him spare gear to level him up. Orders are free actions once his honk meter is full.
export const PET = {
  max: 10, charge: 5,
  orders: {
    bite: { lvl: 1, name: 'Bite', desc: 'A vicious bite on your target. Grows with his level.' },
    object: { lvl: 2, name: 'Objection!', desc: 'Your target’s next move is thrown out. Works on bosses and huge hits.' },
    fetch: { lvl: 3, name: 'Fetch', desc: 'Steals an item or gold from the enemy. Once per fight.' },
    egg: { lvl: 5, name: 'Golden Egg', desc: 'Heals 30% of your health and cures ailments. Do not ask how.' },
  },
  nose: 'Smells treasure: chests on the floor show on your map.',
  nose4: 'Smells trouble: wardens show on your map too.',
};

export const PERKS = {
  beef: { name: 'Beefy', desc: '+18 max health', mods: { hp: 18 } },
  mean: { name: 'Mean Streak', desc: '+3 attack', mods: { atk: 3 } },
  thick: { name: 'Thick Skin', desc: '+3 defense', mods: { def: 3 } },
  quick: { name: 'Quick Feet', desc: '+4 speed (dodge and flee)', mods: { spd: 4 } },
  juice: { name: 'Extra Juice', desc: '+8 max juice', mods: { mp: 8 } },
  lucky: { name: 'Lucky Socks', desc: '+6 luck (better loot)', mods: { luck: 6 } },
  sharp: { name: 'Sharp Eye', desc: '+7% crit chance', mods: { crit: 7 } },
  leech: { name: 'Leech', desc: 'Heal for 5% of damage dealt', mods: { steal: 5 } },
  spiky: { name: 'Spiky', desc: 'Reflect 12% of damage taken', mods: { thorns: 12 } },
  hydrate: { name: 'Stay Hydrated', desc: '+1 juice every turn', mods: { regen: 1 } },
  arson: { name: 'Light Arson', desc: '+12% chance to burn on hit', mods: { burn: 12 } },
  coupon: { name: 'Coupon Book', desc: '+20% gold found', mods: { gold: 20 } },
  goose: { name: 'Goose Fuel', desc: 'Gerald’s meter fills faster and he bites harder', mods: { goose: 1 } },
};

// Four slots, one job each.
export const SLOTS = {
  weapon: { name: 'Weapon', job: 'Attack' },
  hat: { name: 'Hat', job: 'Juice and some defense' },
  armor: { name: 'Outfit', job: 'Health and defense' },
  trinket: { name: 'Charm', job: 'Special bonuses' },
};
export const GEAR = {
  weapon: ['Mop', 'Tire Iron', 'Rolling Pin', 'Box Cutter', 'Letter Opener', 'Stop Sign', 'Garden Shears', 'Pipe Wrench', 'Pool Cue', 'Fire Axe'],
  hat: ['Hard Hat', 'Shower Cap', 'Colander', 'Traffic Cone', 'Visor', 'Bike Helmet', 'Top Hat', 'Beanie'],
  armor: ['Bathrobe', 'Hi-Vis Vest', 'Apron', 'Cardboard Suit', 'Raincoat', 'Welding Smock', 'Hockey Jersey', 'Doorman Coat'],
  trinket: ['Key Ring', 'Mood Ring', 'Lanyard', 'Lucky Coin', 'Name Badge', 'Pocket Watch', 'Rubber Duck', 'Locket'],
};
export const PREFIX = [['Used', 'Dented', 'Borrowed', 'Sticky'], ['Sturdy', 'Polished', 'Decent'], ['Vicious', 'Enchanted', 'Certified'], ['Forbidden', 'Screaming', 'Eldritch'], ['Mythic', 'Litigated', 'Cosmic']];

export const AFFIX = { // [min, per floor]
  hp: [6, 4], mp: [3, 1], atk: [1, .8], def: [1, .7], spd: [2, .5], luck: [3, .7], crit: [4, .5], steal: [2, .4], thorns: [6, 1], regen: [1, .1], burn: [6, 1], gold: [10, 2],
};
export const MOD_LABEL = { hp: 'health', mp: 'juice', atk: 'attack', def: 'defense', spd: 'speed', luck: 'luck', crit: '% crit', steal: '% lifesteal', thorns: '% thorns', regen: 'juice per turn', burn: '% burn on hit', gold: '% gold', goose: 'goose power' };

// One guaranteed trophy per boss.
export const UNIQUES = [
  { name: 'The Missing Sock', slot: 'trinket', mods: { luck: 8, spd: 4, hp: 10 }, lore: 'You found it. The other one is gone.' },
  { name: 'Skeleton Key Fob', slot: 'weapon', mods: { atk: 11, crit: 8, spd: 3 }, lore: 'Beeps when you win.' },
  { name: 'Apron of Plenty', slot: 'armor', mods: { def: 10, hp: 25, steal: 4 }, lore: 'Kiss the cook. Fear the cook.' },
  { name: 'Performance Improvement Plan', slot: 'weapon', mods: { atk: 19, burn: 20, mp: 6 }, lore: 'Three hundred pages. Hardcover.' },
  { name: 'The Shushing Cap', slot: 'hat', mods: { def: 9, mp: 14, regen: 2, hp: 20 }, lore: 'Silence, in a flattering shape.' },
  { name: 'Barkskin Tuxedo', slot: 'armor', mods: { def: 19, hp: 45, thorns: 20 }, lore: 'Formal. Splintery.' },
  { name: 'The Thermostat', slot: 'weapon', mods: { atk: 34, burn: 40, hp: 20 }, lore: 'Set to your preference at last.' },
  { name: 'Loaded Die', slot: 'trinket', mods: { luck: 18, crit: 18, atk: 10 }, lore: 'Always lands on you.' },
  { name: 'The Deed', slot: 'trinket', mods: { atk: 20, def: 20, hp: 80 }, lore: 'One (1) planet, lightly used.' },
];

export const CONSUMABLES = {
  snack: { name: 'Stale Pretzel', desc: 'Restores 30% health', heal: .3, price: 12, w: 34 },
  burrito: { name: 'Gas Station Burrito', desc: 'Restores 65% health', heal: .65, price: 28, w: 14 },
  soda: { name: 'Mystery Soda', desc: 'Restores 60% juice', mp: .6, price: 16, w: 22 },
  bomb: { name: 'Shaken Soda Keg', desc: 'Blasts every enemy', bomb: 2.2, price: 26, w: 12 },
  smoke: { name: 'Smoke Bomb', desc: 'Guaranteed escape (not from bosses)', smoke: 1, price: 18, w: 8 },
  soap: { name: 'Industrial Soap', desc: 'Cures ailments, shields you', cure: 1, shield: .25, price: 18, w: 8 },
  manual: { name: 'Torn Manual', desc: 'Read it to learn a random skill', teach: 1, price: 60, w: 5 },
};

// Achievement: [id, name, box tier, announcer line, test(stats, game)]
export const ACHIEVEMENTS = [
  ['first', 'Eviction Notice', 'bronze', 'You killed something. It had a family. They are on this floor too.', s => s.kills >= 1],
  ['k10', 'Serial Tenant', 'bronze', 'Ten kills. The neighbors are starting to talk.', s => s.kills >= 10],
  ['k50', 'Noise Complaint', 'silver', 'Fifty kills. We have received fifty complaints.', s => s.kills >= 50],
  ['k120', 'Population Control', 'gold', 'One hundred and twenty. We are running out of monsters. Rude.', s => s.kills >= 120],
  ['ward', 'Hall Monitor', 'bronze', 'You beat a warden. Its hat was load-bearing.', s => s.wardens >= 1],
  ['boss1', 'Management Material', 'silver', 'You killed a boss. There are eight more. This is called a career.', s => s.bosses >= 1],
  ['boss5', 'Corner Office', 'gold', 'Five bosses. Ratings are through the ceiling, which is also the floor.', s => s.bosses >= 5],
  ['crit', 'Right in the Lease', 'bronze', 'Ten critical hits. You have an eye for soft bits.', s => s.crits >= 10],
  ['big', 'Property Damage', 'silver', 'One hundred damage in a single hit. That is coming out of your deposit.', s => s.maxHit >= 100],
  ['block', 'Read the Room', 'bronze', 'You guarded a haymaker. You can learn! Viewers are amazed.', s => s.blocked >= 1],
  ['block10', 'Brick Wall', 'silver', 'Ten heavy blows guarded. You are now legally a wall.', s => s.blocked >= 10],
  ['close', 'Technically Alive', 'silver', 'You won a fight with under 10% health. The audience had money on this.', s => s.close >= 1],
  ['rich', 'Moderately Wealthy', 'bronze', 'You are carrying 200 gold. We can hear you jingling.', (s, g) => g.gold >= 200],
  ['rich2', 'Landed Gentry', 'gold', 'You are carrying 800 gold. Rent just went up.', (s, g) => g.gold >= 800],
  ['buy', 'Supporting Local Business', 'bronze', 'You bought something in a death dungeon. The economy endures.', s => s.bought >= 1],
  ['sell', 'Side Hustle', 'bronze', 'Ten items sold. Please declare this income.', s => s.sold >= 10],
  ['trade', 'Art of the Swap', 'silver', 'You made a trade. Someone got robbed. Statistically, you.', s => s.trades >= 1],
  ['chest', 'Not Yours', 'bronze', 'Five chests opened. None of them were addressed to you.', s => s.chests >= 5],
  ['flee', 'Cardio', 'bronze', 'You ran away three times. Your health insurance thanks you.', s => s.fled >= 3],
  ['goose', 'Accessory to Murder', 'silver', 'Gerald killed something without you. He wants it on the record.', s => s.gooseKills >= 1],
  ['fed', 'Emotional Support Goose', 'silver', 'You fed Gerald five pieces of gear. He is stronger now. This was a choice.', s => s.fed >= 5],
  ['object', 'Sustained', 'bronze', 'Gerald objected to a huge hit and won. He will be insufferable.', s => s.objected >= 1],
  ['nobed', 'Insomniac', 'gold', 'You cleared a floor without using the cot. Sleep is for the solvent.', s => s.noBed >= 1],
  ['trio', 'Crowd Work', 'silver', 'Three enemies dead in one turn. Efficient. Upsetting.', s => s.multi >= 3],
  ['skill5', 'Overqualified', 'silver', 'You know five skills and are still unemployed.', (s, g) => g.hero.skills.length >= 5],
  ['epic', 'Label Snob', 'bronze', 'You equipped something Epic or better. Look at you.', (s, g) => Object.values(g.hero.gear).some(i => i && i.rar >= 3)],
  ['deep', 'Halfway to Nowhere', 'gold', 'You reached floor five. We printed shirts of you dying on four.', (s, g) => g.floor >= 5],
  ['last', 'Penthouse, Inverted', 'platinum', 'You reached floor nine. The Landlord would like a word.', (s, g) => g.floor >= 9],
];

export const GOOSE_LINES = ['HONK. Objection!', 'HONK. Sustained violence.', 'HONK. Let the record show teeth.', 'HONK. My client pleads stabby.'];
export const EPITAPHS = ['Your security deposit will not be returned.', 'Your unit has already been relisted.', 'Viewers rated your death four stars.', 'Gerald has filed the paperwork. He is taking it hard.', 'Please collect your belongings. Oh. Never mind.'];
