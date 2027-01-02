// What a level gets you besides a point for the skill tree: something to work on every level, and a promotion every five.
// Only names, words and numbers here. The rules are in engine.js.

/** One point a level goes into one of these. perks: what five, ten and eighteen points in it unlock. */
export const TRAITS = {
  muscle: { name: 'Muscle', gives: '+2 attack', mods: { atk: 2 }, icon: ['weapon', ['#ff9a7a', '#c4553a', '#ffe0c8']], perks: [['Big Entrance', 'Your first hit in every fight is a critical hit'], ['Pick on Someone Bigger', 'You do 20% more damage to mini bosses and bosses'], ['Wrecking Ball', 'Your hits ignore half of what protects them']] },
  guts: { name: 'Guts', gives: '+7 health, +1 defense', mods: { hp: 7, def: 1 }, icon: ['armor', ['#8fb4ff', '#4a6ab8', '#e0ecff']], perks: [['Packed for This', 'You start every fight with a shield worth 12% of your health'], ['Been Through Worse', 'Everything hurts you 12% less'], ['Spread It Out', 'No single hit can take more than 35% of your health']] },
  feet: { name: 'Feet', gives: '+2 speed, +1% crit', mods: { spd: 2, crit: 1 }, icon: ['shoes', ['#9ff0b8', '#4a9a68', '#e8fff0']], perks: [['Fire Drill', 'Running away always works, and nothing can ambush you'], ['Missed Me', 'When you dodge, you hit back at half strength'], ['Hard to Pin Down', 'You dodge one more hit in every eight']] },
  brains: { name: 'Brains', gives: '+3 juice, +3% skill damage', mods: { mp: 3, wit: 3 }, icon: ['hat', ['#c79aff', '#7a4ab8', '#f0e0ff']], perks: [['Did the Reading', 'Your first skill in every fight costs no juice'], ['Good Night’s Sleep', 'You get 30% of your juice back after every win'], ['By Heart', 'Every skill costs 2 less juice']] },
  heart: { name: 'Heart', gives: '+2 luck, and your pet hits 6% harder', mods: { luck: 2, bond: 6 }, icon: ['trinket', ['#ff8aa8', '#c44a6a', '#ffe0ea']], perks: [['Best Friends', 'Your pet starts every fight more than halfway ready'], ['Inseparable', 'Your pet starts every fight completely ready'], ['Group Hug', 'Every order you give your pet heals you 12%']] },
};
export const STEPS = [5, 10, 18];

/** Promotions. Every five levels you pick one of three from the next list. */
export const JOBS = [
  { posture: ['Good Posture', '+12% max health'], grip: ['Firm Grip', '+10% attack'], snacker: ['Professional Snacker', 'Food and drinks heal you 50% more'], finder: ['Finders Keepers', '+30% gold and +8 luck', { gold: 30, luck: 8 }], bounce: ['Spring in Your Step', '+6 speed and +6% crit chance', { spd: 6, crit: 6 }] },
  { plate: ['Clean Plate', 'Every enemy you beat heals you 3%'], homework: ['Homework', 'Your skills level up twice as fast'], hardhead: ['Hard Head', 'Nothing can stun you or weaken you'], finish: ['Right on the Nose', 'Your critical hits do 25% more damage'] },
  { closer: ['Closer', 'You do 30% more damage to anything under 40% health'], crowd: ['Works Well With Others', 'You do 12% more damage for every enemy after the first'], saver: ['Leftovers', 'One time in three, using an item does not use it up'], steady: ['Second Helping', 'You heal 2% of your health every turn'] },
  { legend: ['Living Legend', '+10% health, attack and defense'], stubborn: ['Not Done Yet', 'Once a fight, a hit that would beat you leaves you with 1 health'], encore: ['Encore', 'One Attack or skill in four gets a free extra hit'], shine: ['Show-Off', '+12% crit chance and +30% skill damage', { crit: 12, wit: 30 }] },
  { gourmet: ['Gourmet', 'Meals do half again as much'], deep: ['Deep Pockets', '+25% juice and +25% gold', { gold: 25 }], iron: ['Ironed Shirt', '+20% defense'], early: ['Always Early', '+12 speed', { spd: 12 }] },
  { straw: ['Straw in Every Drink', 'You heal for 4% of the damage you do', { steal: 4 }], sevens: ['Lucky Sevens', '+25 luck', { luck: 25 }], twohands: ['Two Hands', '+14% attack'], bond: ['Best in Show', 'Your pet hits 60% harder', { bond: 60 }] },
  { breather: ['Long Breath', 'Guarding also heals you 6%'], bully: ['Pecking Order', 'You do 20% more damage to anything below your level'], underdog: ['Underdog', 'You do 20% more damage to anything above your level'], loose: ['Loose Change', 'One skill in five costs no juice'] },
  { giant: ['Larger Than Life', '+18% health and +10% defense'], lead: ['Main Character', '+18% attack'], oracle: ['Seen It All', '+50% skill damage', { wit: 50 }], ninth: ['Ninth Life', 'Once per floor, get back up with half your health'] },
];
export const JOB = Object.fromEntries(JOBS.flatMap(l => Object.entries(l).map(([k, [name, desc, mods = {}]]) => [k, { name, desc, mods }])));
/** What people call you after each promotion. */
export const TITLES = {
  bouncer: ['Head Bouncer', 'The Velvet Rope', 'The Whole Door', 'The Guest List Itself', 'The Bouncer Other Bouncers Call', 'The Wall, Capitalized', 'Head of Everything Security', 'The Door at the End of the World'],
  hedge: ['Licensed Hedge Wizard', 'Topiary Sorcerer', 'Archmage of the Yard', 'The Last Leaf', 'Keeper of the Very Long Hedge', 'The Maze Itself', 'Wizard of Every Yard', 'The Green Thumb of Doom'],
  pyro: ['Senior Pyro-Accountant', 'Head of Burning', 'Chief Fire Officer', 'The Final Audit', 'Partner in the Firm', 'The Burning Ledger', 'Auditor of Suns', 'The Bottom Line'],
  juggler: ['Sharp Juggler', 'Main Attraction', 'Ringmaster of Knives', 'The Greatest Show Under Earth', 'Star of Every Show', 'Too Many Knives', 'Nine Balls, One Hand', 'The Last Act'],
  medic: ['Certified Hall Medic', 'Head Nurse', 'Chief of Hallway Surgery', 'The Cure', 'Surgeon General, Hallway', 'Miracle Worker', 'Doctor to the Monsters', 'The Second Opinion'],
  goblin: ['Goblin, First Class', 'Loot Baron', 'Hoard Manager', 'The Goblin King', 'Goblin Emperor', 'Owner of Most of It', 'The Hoard Itself', 'The One Percent'],
  ghost: ['Fitted-Sheet Ghost', 'Resident Haunting', 'Poltergeist in Chief', 'The Big Boo', 'Haunter of Linen Closets', 'The Cold Spot', 'Thread Count: Infinite', 'The Whole Haunted House'],
  robot: ['Double-Cardboard Robot', 'Titanium Robot (Foil)', 'Mega Robot', 'The Singularity, in a Box', 'Robot, Now With Wheels', 'Robot of Robots', 'Cardboard, But Alive', 'The Machine That Loves You'],
};
/** How good a star can get, and the level you need for each rank. */
export const RANKS = [1, 12, 24];
