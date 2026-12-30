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
// NPC look: [hat, face, body] from PARTS in sprites.js. pal: [clothes, shade, trim, skin, hat or hair]
// guide.talk: [question, answer] x3. Hearing all three earns a gift.
export const FLOORS = [
  { name: 'The Laundry Room', wall: '#3f6f8c', face: '#2c5069', tile: '#c9d9d6', alt: '#bccfcc',
    intro: 'Behind the dryer there is a second laundry room, much larger than your house. The machines are all running. Nobody has put anything in them.',
    mobs: [['Sock Rat', 'rat', ['#a78a7a', '#7b5f54', '#f0b7a8'], 'steal', { hp: .85, spd: 1.3 }],
      ['Lint Lurker', 'blob', ['#b9b4c9', '#8a849e', '#e7e4f2'], 'weak', { hp: 1.1, spd: .7 }],
      ['Angry Dryer', 'machine', ['#dfe5e8', '#9fabb3', '#ff7a5c'], 'burn', { def: 1.3, spd: .7 }]],
    warden: ['Folding Machine', 'golem', ['#9fc4d8', '#64899d', '#fff3c4'], 'stun', {}],
    boss: ['The Spin Cycle', 'eye', ['#7ec8e3', '#3e87a6', '#ffffff'], ['stun', 'multi'], {}, 'Colors with colors. Bones with bones.'],
    keeper: { name: 'Dot', line: 'Came down for a pillowcase in 1974. Business has been fine.', look: ['curlers', 'human', 'apron'], pal: ['#d96a8c', '#97405d', '#fff', '#e9b48c', '#f2b8d0'] },
    guide: { name: 'The Lint Man', line: 'Do not brush me off. People always brush me off.', look: ['fluff', 'fur', 'robe'], pal: ['#b9b4c9', '#8a849e', '#e7e4f2', '#d5d0e2', '#e7e4f2'], talk: [
      ['Why is the laundry room so scary?', 'Because you noticed. Everyone feels it: the hum, the dark behind the machines. That is the sound of a door that does not close all the way.'],
      ['Where do the socks go?', 'Down. Dryers have always leaked. A sock here, a mitten there. Something at the bottom keeps them, very neatly, in rows.'],
      ['How do I beat The Spin Cycle?', 'It winds up before it slams you. When you see that, guard. Or let your pet interrupt it. I have seen a goose win an argument with it.']] } },
  { name: 'The Basement', wall: '#6d5a48', face: '#4b3c30', tile: '#aaa090', alt: '#a09686',
    intro: 'Your basement, but it keeps going. There are boxes here labeled with your name, in handwriting you have not learned yet.',
    mobs: [['Box Spider', 'spider', ['#8a6a4a', '#5a4229', '#e8d2a8'], 'poison', { spd: 1.2 }],
      ['Paint Can Crab', 'crab', ['#c9574a', '#8a352c', '#cfd6dc'], 'stun', { def: 1.4, spd: .7 }],
      ['Porcelain Doll', 'doll', ['#8fb0d8', '#5a7aa6', '#fff'], 'weak', { hp: .85, spd: 1.2 }]],
    warden: ['Golem of Old Boxes', 'golem', ['#c39a63', '#8a6638', '#f4e3b8'], 'stun', {}],
    boss: ['The Furnace', 'machine', ['#8a8f96', '#565b62', '#ff8a3c'], ['burn', 'stun'], {}, 'WHO TOUCHED THE THERMOSTAT.'],
    keeper: { name: 'Uncle Ray', line: 'I just came down to fix the furnace. Tell nobody how long it has been.', look: ['cap', 'mustache', 'coat'], pal: ['#4a6fa5', '#2f4a73', '#ffd166', '#dba377', '#c9452f'] },
    guide: { name: 'Mabel', line: 'I was your grandmother’s doll. I blink when I want to.', look: ['bow', 'doll', 'dress'], pal: ['#e8615a', '#a63a3a', '#fff', '#fbe9dc', '#5a3522'], talk: [
      ['What is this place?', 'Every basement is the same basement, dear. That is why they all smell alike. You simply walked past where yours is supposed to stop.'],
      ['Did my grandmother come down here?', 'With a rolling pin and a lantern. She was after a tablecloth. She got it back, too. You have her chin.'],
      ['What about the Furnace?', 'He burns, so bring soap or finish him quickly. He used to be a good furnace. Then someone set him to seventy-four.']] } },
  { name: 'The Crawlspace', wall: '#a8657a', face: '#744354', tile: '#c4a27c', alt: '#b99772',
    intro: 'You have to duck. The pink stuff between the beams is breathing, slowly, like something pretending to be asleep.',
    mobs: [['Insulation Slime', 'blob', ['#f29ab5', '#bd6480', '#ffe0ea'], 'weak', { hp: 1.15, spd: .8 }],
      ['Rafter Bat', 'bat', ['#6a5470', '#43344a', '#ff9a8f'], 'drain', { hp: .85, spd: 1.4 }],
      ['Nail Beetle', 'beetle', ['#9aa3ab', '#646c74', '#f2b83b'], 'multi', { def: 1.2 }]],
    warden: ['The Raccoon Regent', 'rat', ['#8b8f98', '#4a4d56', '#e5e7eb'], 'steal', { spd: 1.3 }],
    boss: ['Mother of Legs', 'spider', ['#5a3a5e', '#38213c', '#ff5a7a'], ['poison', 'multi'], {}, 'Hush now. Count them with me. One. Two. Three…'],
    keeper: { name: 'Possum Pete', line: 'Everything is slightly used. I am slightly used.', look: ['ears', 'possum', 'coat'], pal: ['#7a8a5a', '#525e3a', '#ffd166', '#e8e4e0', '#8a8690'] },
    guide: { name: 'Wallace', line: 'I live in the walls. You hum when you brush your teeth. It is nice.', look: ['bald', 'pale', 'robe'], pal: ['#b7a07a', '#84714f', '#e9dcc0', '#dfe3d6', '#dfe3d6'], talk: [
      ['You live in our walls?', 'Between them. There is more between than there is house. I knock sometimes. Your mother knocks back.'],
      ['My mom knows about this?', 'She came through here when she was twelve, mad as a hornet, with a laundry basket on her head. She left the cots for whoever came next. That was her idea.'],
      ['Who is Mother of Legs?', 'She poisons, and she hits in threes. Guarding stops both. She is not cruel. She just wants everyone to stay for dinner.']] } },
  { name: 'The Drains', wall: '#2f7277', face: '#1e5156', tile: '#9dbcaa', alt: '#91b09e',
    intro: 'All pipes lead here. You can hear every bath anyone has ever taken. Somebody down here is still singing in one.',
    mobs: [['Drain Eel', 'serpent', ['#4b6a86', '#2e455a', '#b9f0ff'], 'stun', { spd: 1.2 }],
      ['Gutter Toad', 'toad', ['#7f9a4a', '#566728', '#f0f3b0'], 'poison', { hp: 1.2, spd: .8 }],
      ['Hairball', 'blob', ['#5a4a42', '#382c27', '#a58c7c'], 'weak', { hp: 1.1 }]],
    warden: ['The Grout Knight', 'knight', ['#a9c0b8', '#6c857c', '#f2e6b4'], 'stun', {}],
    boss: ['The Clog', 'octopus', ['#7a6a4a', '#4e422b', '#c9e08a'], ['poison', 'drain'], {}, 'Nothing… gets… past… me.'],
    keeper: { name: 'Madam Gill', line: 'Fresh catch! Mostly swords. The river provides.', look: ['fin', 'fish', 'apron'], pal: ['#f2b83b', '#b57d17', '#fff', '#7fc9b0', '#3f9a80'] },
    guide: { name: 'The Last Plumber', line: 'I am a ghost, before you ask. The invoice is still open.', look: ['cap', 'ghost', 'ghostbody'], pal: ['#a9d8e8', '#6fa6ba', '#fff', '#d5f0f8', '#5a8fa6'], talk: [
      ['What happened to you?', 'Your great-grandfather called about a drip. I followed it down. The drip is not water. It is time. It runs downhill, same as anything.'],
      ['What is under the drains?', 'Bones, then fire, then nothing, then something. In that order. Folks think the fire is the bottom. The fire is the halfway mark.'],
      ['Any advice on The Clog?', 'He drinks your health to mend himself. Hit hard, do not dawdle, and never reach in with your hand.']] } },
  { name: 'The Bone Cellar', wall: '#8b8468', face: '#5f5a45', tile: '#d8cfb4', alt: '#ccc3a8',
    intro: 'The walls are stacked with everyone who ever owned your house. They seem pleased to have company.',
    mobs: [['Restless Relative', 'skeleton', ['#efe9d8', '#b0a68c', '#9a4cb4'], 'drain', {}],
      ['Candle Ghost', 'ghost', ['#ffe2a0', '#c9a24e', '#ffffff'], 'burn', { spd: 1.3, def: .8 }],
      ['Coffin Beetle', 'beetle', ['#5a3f2e', '#38261a', '#d8cfb4'], 'poison', { def: 1.3 }]],
    warden: ['The Crypt Knight', 'knight', ['#75705e', '#4b4739', '#b4e08a'], 'weak', {}],
    boss: ['Great-Great-Grandfather', 'lord', ['#4a4436', '#2c281f', '#d8cfb4'], ['weak', 'drain'], {}, 'In MY day we did the laundry in a RIVER.'],
    keeper: { name: 'Old Marrow', line: 'Prices are to die for. I tell that one to everybody.', look: ['tophat', 'skull', 'coat'], pal: ['#6a3f74', '#43264b', '#ffd166', '#f3eedd', '#2c2333'] },
    guide: { name: 'Sister Tallow', line: 'I keep the candles. There is one for you. It is still quite tall.', look: ['veil', 'human', 'robe'], pal: ['#3a3a4a', '#23232f', '#fff', '#d9a987', '#f4f0e6'], talk: [
      ['Who is buried here?', 'Those who went for the laundry and got tired. There is no shame in it. Each made it a little farther than the one before.'],
      ['What are they afraid of?', 'Not the fire. The folding. Listen: crease, smooth, turn. Something below is putting the world away, one lost thing at a time.'],
      ['How do I face Great-Great-Grandfather?', 'He weakens you, then feeds on you. Guard when he is about to do either. And compliment the wallpaper. He hung it himself.']] } },
  { name: 'Hell’s Front Porch', wall: '#9c4a2b', face: '#6b2f1a', tile: '#d09a72', alt: '#c48e66',
    intro: 'There is a doormat. It says WELCOME, and it means it. There is also a line, and you have been moved to the front.',
    mobs: [['Greeter Imp', 'imp', ['#ff8a3c', '#c04a16', '#ffe58a'], 'burn', { spd: 1.3 }],
      ['Porch Hound', 'rat', ['#7a2d2c', '#4d1a1b', '#ffb03c'], 'multi', { spd: 1.3, hp: .9 }],
      ['Tar Slime', 'blob', ['#3a2c33', '#21181d', '#ff7a3c'], 'burn', { hp: 1.25, spd: .7 }]],
    warden: ['The Toll Collector', 'demon', ['#b8683e', '#7c3f20', '#fff3c4'], 'steal', {}],
    boss: ['The Welcome Committee', 'demon', ['#e2963a', '#9b5c17', '#fff0b0'], ['burn', 'multi'], {}, 'We are SO glad you could make it. Forever.'],
    keeper: { name: 'Azzy, Gift Shop', line: 'Every soul gets ten percent off. Yours, specifically.', look: ['horns', 'imp', 'apron'], pal: ['#3f9a80', '#28685a', '#fff', '#e8615a', '#ffe58a'] },
    guide: { name: 'A Poet, Lost', line: 'Midway through my life I went for the towels.', look: ['laurel', 'human', 'robe'], pal: ['#c23b3b', '#852525', '#fff', '#e9b48c', '#7fb04a'], talk: [
      ['Is this really Hell?', 'The porch of it. Most people never get past the porch. They argue with the committee about whether they belong here, and that is the punishment.'],
      ['Why does Hell want my laundry?', 'It does not. It is only on the way. Things fall through Hell like coins through a grate. Even the devils wonder who is catching them.'],
      ['Who is the Welcome Committee?', 'It hits in threes and it burns. Bring soap, bring manners, and do not sign the guest book.']] } },
  { name: 'Hell, Proper', wall: '#8a1f2c', face: '#5a1019', tile: '#6e4a4a', alt: '#644242',
    intro: 'It is exactly as advertised. Somewhere a dryer buzzes, and buzzes, and nobody is allowed to get it.',
    mobs: [['Pitchfork Imp', 'imp', ['#d8334a', '#8f1a2c', '#ffd166'], 'multi', { spd: 1.2 }],
      ['Flame Serpent', 'serpent', ['#ff7a2c', '#b8431a', '#ffe58a'], 'burn', { spd: 1.2 }],
      ['Unpaid Soul', 'ghost', ['#e8b0b0', '#a86a6a', '#ffffff'], 'drain', { def: .8 }]],
    warden: ['Middle Management', 'demon', ['#7a1f3a', '#4d1023', '#ffb0c0'], 'weak', {}],
    boss: ['The Devil You Know', 'lord', ['#c4162c', '#7d0c1b', '#ffd166'], ['burn', 'weak'], {}, 'Oh, it’s you. How is your mother?'],
    keeper: { name: 'Duchess Cinder', line: 'I ruled a circle once. Retail is worse, and I prefer it.', look: ['bighorns', 'demoness', 'dress'], pal: ['#2f2a3f', '#191624', '#ffd166', '#d8574a', '#2b1b24'] },
    guide: { name: 'The Ferryman', line: 'Off shift. Sit. The river can wait. It has nowhere to be.', look: ['hood', 'void', 'robe'], pal: ['#4a4a5e', '#2e2e40', '#9ff3e4', '#1b1420', '#5e5e76'], talk: [
      ['Do you know who is at the bottom?', 'I have ferried gods who would not say the name. They call it the One Who Folds. It was here before down was a direction.'],
      ['What does it want?', 'Tidiness. It finds a loose thing and folds it away. Socks, at first. Then keys. Then names. When all of it is folded, there will be nothing left out.'],
      ['How did my mom get past the Devil?', 'She asked him to hold her basket. He was so surprised that he did. If you lack a basket: he burns you, then weakens you. Soap answers both.']] } },
  { name: 'The Ether', wall: '#7fa8c9', face: '#5b82a6', tile: '#e6ecf5', alt: '#d9e2ef', speck: '#ffffff',
    intro: 'The fire ends and there is no floor, only the idea of one. Your footsteps arrive a moment after you do.',
    mobs: [['Dream Moth', 'moth', ['#f0c8e8', '#b98ab0', '#ffe9a8'], 'weak', { spd: 1.4 }],
      ['Forgotten Thought', 'ghost', ['#b8d8f0', '#86a8c6', '#ffffff'], 'drain', { hp: 1.1 }],
      ['Drifting Eye', 'eye', ['#ffd9a0', '#d0a05a', '#7ec8e3'], 'stun', { def: .9 }]],
    warden: ['An Unfinished Angel', 'seraph', ['#fff4d8', '#d8c294', '#ffc93c'], 'heal', {}],
    boss: ['The Sleeper', 'moth', ['#9a8fd8', '#6459a6', '#ffffff'], ['heal', 'stun'], {}, 'Five more minutes… five more centuries…'],
    keeper: { name: 'Nobody in Particular', line: 'I sell what people meant to buy. You were going to want this.', look: ['cloud', 'blank', 'robe'], pal: ['#f4f7fb', '#b9c8da', '#7fa8c9', '#dfeaf5', '#ffffff'] },
    guide: { name: 'Grandma', line: 'Oh, look at you. You are too thin and you are holding that wrong.', look: ['bun', 'glasses', 'ghostbody'], pal: ['#d8c8f0', '#a594c8', '#fff', '#f0d5c0', '#f4f7fb'], talk: [
      ['Grandma? Is it really you?', 'The part that got left over. That is all the ether is, sweet pea: what remains when nobody is looking. It is quite restful.'],
      ['Did you ever reach the bottom?', 'Once. I saw it folding. I threw my rolling pin and I ran. Your mother did better. She made it a deal, and she will not tell me what.'],
      ['How do I wake The Sleeper?', 'You do not. You finish before it dreams itself well again. Hit it hard whenever it is healing, and guard when it winds up.']] } },
  { name: 'The Fold', wall: '#2b2a5e', face: '#1a1942', tile: '#4a4a8c', alt: '#434380', speck: '#ffe9a8',
    intro: 'The dark is creased. Stars sit in stacks. At the very end, something vast is folding a pillowcase that belongs to you.',
    mobs: [['Star Mite', 'star', ['#ffe07a', '#d0a02c', '#ffffff'], 'burn', { spd: 1.4, hp: .9 }],
      ['Void Eel', 'serpent', ['#6a4ad0', '#3f2a8a', '#9ff3e4'], 'drain', { spd: 1.2 }],
      ['Very Small God', 'doll', ['#7fe0c3', '#3f9a80', '#ffd166'], 'multi', { def: 1.2 }]],
    warden: ['The Choir That Watches', 'seraph', ['#9ff3e4', '#4fa89a', '#ff5a7a'], 'stun', {}],
    boss: ['The One Who Folds', 'folder', ['#241f55', '#14113a', '#ffd9f0'], ['drain', 'stun'], { hp: 1.15 }, 'YOU ARE LEFT OUT. I WILL PUT YOU AWAY.'],
    keeper: { name: 'A Shape Selling Things', line: 'WE HAVE PRACTICED BEING A PERSON. IS THIS THE CORRECT NUMBER OF EYES?', look: ['stars', 'cyclops', 'coat'], pal: ['#d0508f', '#8a2f5e', '#9ff3e4', '#8f8ae0', '#ffe07a'] },
    guide: { name: 'A Girl With a Basket', line: 'You took forever. I am twelve. I am also your mom. Do not make it weird.', look: ['ponytail', 'human', 'dress'], pal: ['#ffc93c', '#c4912a', '#fff', '#e9b48c', '#8a4a2a'], talk: [
      ['Mom?', 'The part of me that stayed. That was the deal: it let the rest of me go home, and I keep it company. I have beaten it at cards four thousand times.'],
      ['Why did you send me down here?', 'I didn’t know it would open for you! …Okay. I hoped it would not. But I packed the cots, didn’t I? I always pack for you.'],
      ['How do we stop it?', 'It can fold stars. It can fold time. There is one thing in the universe it has never managed to fold, and it is in our laundry. Go get the fitted sheet.']] } },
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

// Companions. Feed them spare gear to level up. Orders are free actions once the meter is full.
// fx: dmg (x level), all, st, cancel (true or 'all'), fetch, heal, cure, shield, mp, shred, gulp (finish a weak mob)
export const PET = {
  max: 10, charge: 5,
  nose: 'Sniffs out treasure: chests on the floor show on your map.', nose4: 'Senses danger: wardens show on your map too.',
};
export const PETS = {
  frog: { name: 'Dennis', kind: 'frog', sprite: 'frog', verb: 'licks', blurb: 'Poisons, weakens, and swallows small problems whole.', trait: 'Makes you quicker', mods: { spd: 2 }, grow: { spd: .7 },
    mom: 'Dennis? Fine. But he does not get to lick the towels.', sense: 'Dennis stops blinking. Frogs do that when something is much bigger than they are.', voice: [180, 120],
    lines: ['RIBBIT.', 'Ribbit. Disgusting. Effective.', 'A wet slap echoes.'],
    orders: { bite: { lvl: 1, name: 'Tongue Lash', desc: 'Hits your target and poisons it.', fx: { dmg: .9, st: ['poison', 4] } }, croak: { lvl: 2, name: 'Mighty Croak', desc: 'Weakens every enemy for three turns.', fx: { all: 1, st: ['weak', 3] } }, gulp: { lvl: 3, name: 'Swallow Whole', desc: 'Eats an ordinary enemy under 40% health. Anything else takes a big hit.', fx: { dmg: 1.4, gulp: .4 } }, nap: { lvl: 5, name: 'Lily Pad', desc: 'Heals 30% of your health and cures ailments.', fx: { heal: .3, cure: 1 } } } },
  fish: { name: 'Kevin', kind: 'fish', sprite: 'bowl', verb: 'headbutts', blurb: 'In his bowl. Shields you and refills your juice.', trait: 'Gives you more juice', mods: { mp: 3 }, grow: { mp: 1.2 },
    mom: 'The fish. You are taking the fish. …Keep the lid on, please.', sense: 'The water in Kevin’s bowl is trembling. You are standing perfectly still.', voice: [900, 1400],
    lines: ['Blub.', 'Blub. With menace.', 'The bowl connects.'],
    orders: { bite: { lvl: 1, name: 'Splash', desc: 'Hits every enemy with a wall of cold bowl water.', fx: { dmg: .8, all: 1 } }, bubble: { lvl: 2, name: 'Bubble', desc: 'Shields you for 25% of your max health.', fx: { shield: .25 } }, wet: { lvl: 3, name: 'Wet Floor', desc: 'Your target slips and loses its next move. Works on bosses.', fx: { cancel: 1 } }, deep: { lvl: 5, name: 'Deep Breath', desc: 'Restores 70% juice and 15% health, and cures ailments.', fx: { mp: .7, heal: .15, cure: 1 } } } },
  goat: { name: 'Brenda', kind: 'goat', sprite: 'goat', verb: 'butts', blurb: 'Sturdy. Screams. Will eat absolutely anything.', trait: 'Makes you tougher', mods: { hp: 4, def: 1 }, grow: { hp: 1.5, def: .4 },
    mom: 'If Brenda eats one more bath mat, she is going to live with your father.', sense: 'Brenda, who once ate a car battery, takes one careful step backward.', voice: [420, 610],
    lines: ['MEHHHH.', 'MEHHHH. No remorse.', 'Horns first, questions never.'],
    orders: { bite: { lvl: 1, name: 'Headbutt', desc: 'A heavy hit on your target that can stun.', fx: { dmg: 1.1, st: ['stun', 1, .35] } }, chew: { lvl: 2, name: 'Eat Its Armor', desc: 'Halves your target’s defense for the fight.', fx: { shred: .5 } }, scream: { lvl: 4, name: 'Scream', desc: 'Every enemy loses its next move. Works on bosses.', fx: { cancel: 'all' } }, milk: { lvl: 5, name: 'Goat Milk', desc: 'Heals 30% of your health and cures ailments.', fx: { heal: .3, cure: 1 } } } },
  goose: { name: 'Gerald', kind: 'goose', sprite: 'goose', verb: 'bites', blurb: 'Bites hard, interrupts bosses, steals things.', trait: 'Sharpens your crits', mods: { crit: 3 }, grow: { crit: .8 },
    mom: 'Not the goose. …Fine. The goose. He is not allowed near the neighbors.', sense: 'Gerald lowers his neck and hisses at the dryer. The dryer, very quietly, hisses back.', voice: [330, 240],
    lines: ['HONK.', 'HONK. Objection!', 'HONK. No witnesses.', 'HONK. Let the record show teeth.'],
    orders: { bite: { lvl: 1, name: 'Bite', desc: 'The hardest single hit of any pet.', fx: { dmg: 1.25 } }, object: { lvl: 2, name: 'Objection!', desc: 'Your target loses its next move. Works on bosses and huge hits.', fx: { cancel: 1 } }, fetch: { lvl: 3, name: 'Fetch', desc: 'Steals an item or gold from the enemy. Once per fight.', fx: { fetch: 1 } }, egg: { lvl: 5, name: 'Golden Egg', desc: 'Heals 30% of your health and cures ailments. Do not ask how.', fx: { heal: .3, cure: 1 } } } },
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
  goose: { name: 'Pet Treats', desc: 'Your pet’s meter fills faster and it hits harder', mods: { goose: 1 } },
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
export const MOD_LABEL = { hp: 'health', mp: 'juice', atk: 'attack', def: 'defense', spd: 'speed', luck: 'luck', crit: '% crit', steal: '% lifesteal', thorns: '% thorns', regen: 'juice per turn', burn: '% burn on hit', gold: '% gold', goose: 'pet power' };

// One guaranteed trophy per boss: a piece of your family's laundry.
export const UNIQUES = [
  { name: 'The Missing Sock', slot: 'trinket', mods: { luck: 8, spd: 4, hp: 10 }, lore: 'You found it. The other one is already gone.' },
  { name: 'Dad’s Work Gloves', slot: 'weapon', mods: { atk: 11, crit: 8, spd: 3 }, lore: 'Smell like sawdust and being in charge.' },
  { name: 'The Good Winter Coat', slot: 'armor', mods: { def: 9, hp: 28, steal: 4 }, lore: 'There is a mint in the pocket. It is not safe.' },
  { name: 'Wet Towel, Rolled', slot: 'weapon', mods: { atk: 19, burn: 20, mp: 6 }, lore: 'Every sibling knows this weapon.' },
  { name: 'Grandma’s Church Hat', slot: 'hat', mods: { def: 9, mp: 14, regen: 2, hp: 20 }, lore: 'The Devil removes his own when he sees it.' },
  { name: 'Fireproof Pajamas', slot: 'armor', mods: { def: 17, hp: 50, thorns: 20 }, lore: 'With feet.' },
  { name: 'The Devil’s Good Tie', slot: 'weapon', mods: { atk: 34, burn: 40, hp: 20 }, lore: 'Not yours. It was in the load anyway.' },
  { name: 'Your Baby Blanket', slot: 'trinket', mods: { luck: 12, crit: 18, atk: 10, hp: 40 }, lore: 'You had forgotten it. It had not forgotten you.' },
  { name: 'The Fitted Sheet', slot: 'trinket', mods: { atk: 20, def: 20, hp: 80 }, lore: 'Cannot be folded. Has never been folded.' },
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

// Achievement: [id, name, box tier, line, test(stats, game)]
export const ACHIEVEMENTS = [
  ['first', 'Chores Begin', 'bronze', 'You defeated something. It had a family. They are on this floor too.', s => s.kills >= 1],
  ['k10', 'Heavy Load', 'bronze', 'Ten down. The machines have started whispering about you.', s => s.kills >= 10],
  ['k50', 'Noise Complaint', 'silver', 'Fifty. Upstairs, your mom turns up the radio.', s => s.kills >= 50],
  ['k120', 'Deep Clean', 'gold', 'One hundred and twenty. We are running out of monsters. Rude.', s => s.kills >= 120],
  ['ward', 'Hall Monitor', 'bronze', 'You beat a warden. Its hat was load-bearing.', s => s.wardens >= 1],
  ['boss1', 'One Sock Richer', 'silver', 'You beat a boss and got a sock back. Eight more loads to go.', s => s.bosses >= 1],
  ['boss5', 'Family Reunion', 'gold', 'Five bosses. You are farther down than most of your relatives.', s => s.bosses >= 5],
  ['crit', 'Right in the Lint Trap', 'bronze', 'Ten critical hits. You have an eye for soft bits.', s => s.crits >= 10],
  ['big', 'Extra Strength', 'silver', 'One hundred damage in a single hit. Removes stains and also walls.', s => s.maxHit >= 100],
  ['block', 'Read the Room', 'bronze', 'You guarded a huge hit. You can learn! Everyone is amazed.', s => s.blocked >= 1],
  ['block10', 'Brick Wall', 'silver', 'Ten huge hits guarded. You are now legally a wall.', s => s.blocked >= 10],
  ['close', 'Technically Alive', 'silver', 'You won a fight with under 10% health. Do not tell your mom.', s => s.close >= 1],
  ['rich', 'Allowance', 'bronze', 'You are carrying 200 gold. We can hear you jingling.', (s, g) => g.gold >= 200],
  ['rich2', 'Found in the Couch', 'gold', 'You are carrying 800 gold. That is a very deep couch.', (s, g) => g.gold >= 800],
  ['buy', 'Supporting Local Business', 'bronze', 'You bought something behind a dryer. The economy endures.', s => s.bought >= 1],
  ['sell', 'Side Hustle', 'bronze', 'Ten items sold. None of them were yours.', s => s.sold >= 10],
  ['lore', 'Good Listener', 'bronze', 'You heard someone’s whole story. They needed that.', s => s.lore >= 1],
  ['lore5', 'It All Connects', 'gold', 'Five stories heard. You are starting to see the shape of it. It is folded.', s => s.lore >= 5],
  ['chest', 'Not Yours', 'bronze', 'Five chests opened. None of them were addressed to you.', s => s.chests >= 5],
  ['flee', 'Cardio', 'bronze', 'You ran away three times. Good. That is what legs are for.', s => s.fled >= 3],
  ['goose', 'Bad Influence', 'silver', 'Your pet finished something off without you. It looks proud.', s => s.gooseKills >= 1],
  ['fed', 'Do Not Feed the Animals', 'silver', 'You fed your pet five pieces of gear. It is stronger now. This was a choice.', s => s.fed >= 5],
  ['object', 'Good Pet', 'bronze', 'Your pet stopped a huge hit. Treats are in order.', s => s.objected >= 1],
  ['nobed', 'Up Past Bedtime', 'gold', 'You cleared a floor without using the cot.', s => s.noBed >= 1],
  ['trio', 'Bulk Load', 'silver', 'Three enemies down in one turn. Efficient. Upsetting.', s => s.multi >= 3],
  ['skill5', 'Gifted Program', 'silver', 'You know five skills. Your teachers would be concerned.', (s, g) => g.hero.skills.length >= 5],
  ['epic', 'Dress for Success', 'bronze', 'You equipped something Epic or better. Look at you.', (s, g) => Object.values(g.hero.gear).some(i => i && i.rar >= 3)],
  ['deep', 'Below the Below', 'gold', 'You reached floor five. Dinner is getting cold.', (s, g) => g.floor >= 5],
  ['last', 'The End of the Load', 'platinum', 'You reached floor nine. Something has noticed you are not put away.', (s, g) => g.floor >= 9],
];

export const EPITAPHS = ['Upstairs, your mom checks the clock.', 'You have been folded and put away.', 'The dryer buzzes. Nobody comes.', 'Somewhere, a sock closes its eyes.', 'Your mom will send someone. She always does.'];

// The opening. pick: waits for a choice. {name}, {mom} and {sense} come from the chosen pet.
export const OPENING = [
  { bg: 'kitchen', who: 'Mom', t: 'Sweetie? Can you run down and get the laundry? It should be done by now.' },
  { bg: 'kitchen', who: 'You', t: 'The laundry room? …By myself?' },
  { bg: 'kitchen', who: 'Mom', t: 'It is one flight of stairs. You will be fine.' },
  { bg: 'kitchen', who: 'You', t: 'Can I bring my pet?' },
  { bg: 'kitchen', who: 'Mom', t: 'Which one?', pick: 'pet' },
  { bg: 'kitchen', who: 'Mom', t: '{mom}' },
  { bg: 'kitchen', who: 'Mom', t: 'It helps to pretend you are somebody brave. So, who are you today?', pick: 'class' },
  { bg: 'kitchen', who: 'Mom', t: 'Perfect. Be quick. And honey? Do not look behind the dryer.' },
  { bg: 'stairs', who: '', t: 'You have never liked these stairs. There are thirteen going down. There are always more coming up.' },
  { bg: 'laundry', who: '', t: 'The light switch clicks. The light does not. In the dark, the dryer is running. The laundry basket next to it is empty.' },
  { bg: 'laundry', who: '', t: '{sense}' },
  { bg: 'laundry', who: '', t: 'Everyone in your family says the dryer eats socks. Everyone laughs when they say it. Nobody ever laughs for very long.' },
  { bg: 'open', who: '', t: 'You open the door. The drum has no back. Where it should be, there are stairs, and warm air, and a sound like someone smoothing cloth.' },
  { bg: 'open', who: 'You', t: 'Okay, {name}. We get the laundry, and we go straight home.' },
];
export const FINALE = [
  { bg: 'fold', who: '', t: 'The One Who Folds picks up the fitted sheet. It tucks one corner. Another corner comes loose.' },
  { bg: 'fold', who: 'The One Who Folds', t: 'NO. WAIT. I HAVE IT. NO.' },
  { bg: 'fold', who: 'A Girl With a Basket', t: 'That should keep it busy for nine or ten billion years. Come on. I know a shortcut.' },
  { bg: 'open', who: '', t: 'You climb out of the dryer with a full basket. The girl does not climb out after you. But upstairs, someone starts humming.' },
  { bg: 'kitchen', who: 'Mom', t: 'There you are! That took a while. Did you get everything?' },
  { bg: 'kitchen', who: 'You', t: 'Everything but the fitted sheet.' },
  { bg: 'kitchen', who: 'Mom', t: '…Good. Thank you, sweetie. Dinner is ready. Yes, {name} can have some too.' },
];
