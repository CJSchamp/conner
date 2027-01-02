// All game content lives here. Add monsters, items, perks and jokes without touching the engine.
import { STARS } from './trees.js';

export const RARITY = [
  { name: 'Common', color: '#cbbfae', mult: 1, affixes: 0 },
  { name: 'Uncommon', color: '#7fe0a8', mult: 1.2, affixes: 1 },
  { name: 'Rare', color: '#6fc3ff', mult: 1.45, affixes: 2 },
  { name: 'Epic', color: '#e58bff', mult: 1.75, affixes: 3 },
  { name: 'Legendary', color: '#ffd166', mult: 2.1, affixes: 3 },
];

export const BOXES = {
  bronze: { name: 'Bronze box', color: '#d08a55', items: 1, bonus: 0 },
  silver: { name: 'Silver box', color: '#cfd8e0', items: 1, bonus: 0.35 },
  gold: { name: 'Gold box', color: '#ffd166', items: 2, bonus: 0.9 },
  platinum: { name: 'Platinum box', color: '#9ff3e4', items: 2, bonus: 1.5 },
};

// Enemy: [name, sprite, [main, shade, light], special, stat tweaks]
// Specials: poison, burn, stun, weak, steal, heal, drain, multi
// NPC look: [hat, face, body] from PARTS in sprites.js. pal: [clothes, shade, trim, skin, hat or hair]
// guide.talk: [question, answer] x3. Hearing all three earns a gift.
export const FLOORS = [
  { name: 'The Laundry Room', wall: '#3f6f8c', face: '#2c5069', tile: '#c9d9d6', alt: '#bccfcc',
    intro: 'Behind the dryer there’s a second laundry room, much larger than your house. The machines are all running. Nobody has put anything in them.',
    star: 'Sock Rat', mobs: [['Sock Rat', 'rat', ['#a78a7a', '#7b5f54', '#f0b7a8'], 'steal', { hp: .85, spd: 1.3 }],
      ['Lint Lurker', 'blob', ['#b9b4c9', '#8a849e', '#e7e4f2'], 'weak', { hp: 1.1, spd: .7 }],
      ['Angry Dryer', 'machine', ['#dfe5e8', '#9fabb3', '#ff7a5c'], 'burn', { def: 1.3, spd: .7 }],
      ['Detergent Pod', 'pod', ['#4a9ad0', '#2c6a9a', '#ff9a4a'], 'fuse', { hp: .8, spd: 1.1 }],
      ['Wire Hanger Bird', 'hanger', ['#a9b6c2', '#6d7a88', '#dfe8ee'], 'multi', { hp: .9, spd: 1.4 }],
      ['Steam Iron', 'iron', ['#5a8fc0', '#37618a', '#e8eef2'], ['burn', 'guard'], { def: 1.3, hp: 1.1, spd: .9 }]],
    warden: ['Folding Machine', 'golem', ['#9fc4d8', '#64899d', '#fff3c4'], 'stun', {}],
    more: [['The Fabric Softener', 'jelly', ['#f0a8d0', '#b86a98', '#ffffff'], 'weak', { hp: 1.05 }]],
    boss: ['The Spin Cycle', 'eye', ['#7ec8e3', '#3e87a6', '#ffffff'], ['stun', 'multi'], {}, 'Colors with colors. Bones with bones.'],
    keeper: { name: 'Dot', line: 'I came down for a pillowcase in 1974 and never found the way back up. So I opened a shop.', look: ['curlers', 'human', 'apron'], pal: ['#d96a8c', '#97405d', '#fff', '#e9b48c', '#f2b8d0'] },
    guide: { name: 'The Lint Man', line: 'Don’t brush me off. People always brush me off.', look: ['fluff', 'fur', 'robe'], pal: ['#b9b4c9', '#8a849e', '#e7e4f2', '#d5d0e2', '#e7e4f2'], talk: [
      ['Why is the laundry room so scary?', 'Because you’re smart. Everybody feels it: the hum, the dark behind the machines. There’s a door back there, and it doesn’t close all the way.'],
      ['Where do the socks go?', 'Down. Dryers have always leaked. A sock here, a mitten there. Something at the bottom keeps them, very neatly, in rows.'],
      ['Who’s The Spin Cycle?', 'It was the first machine down here. They only wanted it to do towels. Then somebody pressed Heavy Duty and went on vacation.']] } },
  { name: 'The Basement', wall: '#6d5a48', face: '#4b3c30', tile: '#aaa090', alt: '#a09686',
    intro: 'Your basement, but it keeps going. There are boxes here labeled with your name, in handwriting you have not learned yet.',
    star: 'Porcelain Doll', mobs: [['Box Spider', 'spider', ['#8a6a4a', '#5a4229', '#e8d2a8'], 'poison', { spd: 1.2 }],
      ['Paint Can Crab', 'crab', ['#c9574a', '#8a352c', '#cfd6dc'], 'stun', { def: 1.4, spd: .7 }],
      ['Porcelain Doll', 'doll', ['#8fb0d8', '#5a7aa6', '#fff'], 'weak', { hp: .85, spd: 1.2 }],
      ['Extension Cord', 'serpent', ['#ff8a2c', '#b8591a', '#3a3a42'], 'stun', { hp: .9, spd: 1.3 }],
      ['Mouse Trap', 'trap', ['#c9985a', '#8f6838', '#cfd6dc'], 'multi', { atk: 1.15, hp: .85 }],
      ['Haunted Lamp', 'lampmon', ['#f0c86a', '#8a6a3a', '#d8574a'], ['burn', 'cheer'], { hp: 1.15 }]],
    warden: ['Golem of Old Boxes', 'golem', ['#c39a63', '#8a6638', '#f4e3b8'], 'stun', {}],
    more: [['The Nutcracker', 'knight', ['#d8483c', '#8a2a24', '#ffe07a'], 'multi', { spd: 1.1 }]],
    boss: ['The Furnace', 'machine', ['#8a8f96', '#565b62', '#ff8a3c'], ['burn', 'stun'], {}, 'WHO TOUCHED THE THERMOSTAT.'],
    keeper: { name: 'Uncle Ray', line: 'I just came down to fix the furnace. That was eleven years ago. Don’t tell your aunt I’m here.', look: ['cap', 'mustache', 'coat'], pal: ['#4a6fa5', '#2f4a73', '#ffd166', '#dba377', '#c9452f'] },
    guide: { name: 'Mabel', line: 'I was your grandmother’s doll. I blink when I want to.', look: ['bow', 'doll', 'dress'], pal: ['#e8615a', '#a63a3a', '#fff', '#fbe9dc', '#5a3522'], talk: [
      ['What’s this place?', 'Every basement is the same basement, dear. That’s why they all smell alike. You simply walked past where yours is supposed to stop.'],
      ['Did my grandmother come down here?', 'With a rolling pin and a lantern. She was after a tablecloth. She got it back, too. You have her chin.'],
      ['What about the Furnace?', 'He used to be a good furnace. Sixty-eight degrees, day and night, and never a word. Then somebody turned him up to ninety and lost the knob.']] } },
  { name: 'The Underground', wall: '#3f5a5f', face: '#e6dfc8', tile: '#a9a59a', alt: '#a09c91',
    intro: 'There is a train station under your house. It is clean, and lit, and somebody has put out flowers. The sign says the next train is in 4 minutes. The sign has always said that.',
    star: 'Commuter Bat', mobs: [['Third Rail Slime', 'blob', ['#f2d24a', '#b8942a', '#fffbd0'], 'stun', { hp: 1.15, spd: .8 }],
      ['Commuter Bat', 'bat', ['#6a5470', '#43344a', '#ff9a8f'], 'drain', { hp: .85, spd: 1.4 }],
      ['Spike Beetle', 'beetle', ['#9aa3ab', '#646c74', '#f2b83b'], 'multi', { def: 1.2 }],
      ['Tunnel Mole', 'mole', ['#7a5a4a', '#c9a88f', '#e8c8b0'], 'steal', { spd: 1.2 }],
      ['Platform Mushroom', 'mushroom', ['#c0506a', '#8a3448', '#fff'], ['poison', 'fuse'], { hp: .95, spd: .7 }],
      ['Turnstile', 'turnstile', ['#8a98a8', '#56626f', '#ffd166'], ['stun', 'guard'], { def: 1.4, hp: 1.1, spd: .7 }]],
    warden: ['The Raccoon Regent', 'rat', ['#8b8f98', '#4a4d56', '#e5e7eb'], 'steal', { spd: 1.3 }],
    more: [['The Conductor', 'skeleton', ['#8fa8d8', '#4a5f96', '#ffd166'], 'multi', { spd: 1.15 }], ['The Boring Machine', 'mole', ['#d8a03c', '#8a6020', '#ffe8b0'], ['stun', 'guard'], { def: 1.3, spd: .7 }]],
    boss: ['Mother of Legs', 'spider', ['#5a3a5e', '#38213c', '#ff5a7a'], ['poison', 'multi'], {}, 'Hush now. Count them with me. One. Two. Three…'],
    keeper: { name: 'Possum Pete', line: 'Everything is slightly used. I’m slightly used.', look: ['ears', 'possum', 'coat'], pal: ['#7a8a5a', '#525e3a', '#ffd166', '#e8e4e0', '#8a8690'] },
    guide: { name: 'Wallace', line: 'I run the station. You hum when you brush your teeth. It comes down the pipes. It’s nice.', look: ['bald', 'pale', 'robe'], pal: ['#b7a07a', '#84714f', '#e9dcc0', '#dfe3d6', '#dfe3d6'], talk: [
      ['Is this a real subway?', 'It was going to be. They dug it in 1911, and then they saw where it went. So they bricked it up and built houses on top. The people who were waiting for the train are still very polite about it.'],
      ['My mom knows about this?', 'She came through here when she was twelve, mad as a hornet, with a laundry basket on her head. She paid for the beds at every inn from here down, for whoever came next. That was her idea.'],
      ['Who’s Mother of Legs?', 'She has four hundred children and she knows every single name. She’s not cruel. She just wants everyone to stay for dinner.']] } },
  { name: 'The Drains', wall: '#2f7277', face: '#1e5156', tile: '#9dbcaa', alt: '#91b09e',
    intro: 'All pipes lead here. You can hear every bath anyone has ever taken. Somebody down here is still singing in one.',
    star: 'Gutter Toad', mobs: [['Drain Eel', 'serpent', ['#4b6a86', '#2e455a', '#b9f0ff'], 'stun', { spd: 1.2 }],
      ['Gutter Toad', 'toad', ['#7f9a4a', '#566728', '#f0f3b0'], 'poison', { hp: 1.2, spd: .8 }],
      ['Hairball', 'blob', ['#5a4a42', '#382c27', '#a58c7c'], 'weak', { hp: 1.1 }],
      ['Shower Cap Jelly', 'jelly', ['#c8a8f0', '#8a6ac0', '#f4e8ff'], 'stun', { hp: .95, spd: .9 }],
      ['Plunger', 'plunger', ['#c9483a', '#8a2c22', '#d8a868'], ['sap', 'weak'], { def: 1.2 }],
      ['Bathtub Shark', 'shark', ['#6a8aa8', '#456078', '#e8f0f4'], 'multi', { atk: 1.15, spd: 1.3 }]],
    warden: ['The Grout Knight', 'knight', ['#a9c0b8', '#6c857c', '#f2e6b4'], 'stun', {}],
    more: [['Bog the Third', 'toad', ['#7aa83c', '#4a6a22', '#ffe07a'], 'heal', { hp: 1.1, spd: .8 }]],
    boss: ['The Clog', 'octopus', ['#7a6a4a', '#4e422b', '#c9e08a'], ['poison', 'drain'], {}, 'Nothing… gets… past… me.'],
    keeper: { name: 'Madam Gill', line: 'Fresh catch! Mostly swords. The river provides.', look: ['fin', 'fish', 'apron'], pal: ['#f2b83b', '#b57d17', '#fff', '#7fc9b0', '#3f9a80'] },
    guide: { name: 'The Last Plumber', line: 'Yes, I’m a ghost. And yes, your family still owes me for the pipes.', look: ['cap', 'ghost', 'ghostbody'], pal: ['#a9d8e8', '#6fa6ba', '#fff', '#d5f0f8', '#5a8fa6'], talk: [
      ['What happened to you?', 'Your great-grandfather called about a drip. I followed the pipe down, looking for where it starts. That was ninety years ago. I still haven’t found it. I do charge by the hour.'],
      ['What’s under the drains?', 'Bones, then fire, then nothing, then something. In that order. Folks think the fire is the bottom. The fire is the halfway mark.'],
      ['Who’s The Clog?', 'He started as one hair. ONE. Everybody saw him and everybody said, “I’ll get it later.” Well, now it’s later, and he’s enormous.']] } },
  { name: 'The Bone Cellar', wall: '#8b8468', face: '#5f5a45', tile: '#d8cfb4', alt: '#ccc3a8',
    intro: 'The walls are stacked with everyone who ever owned your house. They seem pleased to have company.',
    star: 'Restless Relative', mobs: [['Restless Relative', 'skeleton', ['#efe9d8', '#b0a68c', '#9a4cb4'], 'drain', {}],
      ['Candle Ghost', 'ghost', ['#ffe2a0', '#c9a24e', '#ffffff'], 'burn', { spd: 1.3, def: .8 }],
      ['Coffin Beetle', 'beetle', ['#5a3f2e', '#38261a', '#d8cfb4'], 'poison', { def: 1.3 }],
      ['Mourning Crow', 'crow', ['#3a3648', '#22202e', '#e0b13a'], 'steal', { spd: 1.4, hp: .85 }],
      ['Unstable Urn', 'urn', ['#5a8a8f', '#8a6a2a', '#e0b13a'], 'fuse', { hp: .9 }],
      ['Wallpaper Mummy', 'mummy', ['#d8cba0', '#a8824a', '#ffd166'], ['heal', 'weak'], { hp: 1.2, spd: .8 }]],
    warden: ['The Crypt Knight', 'knight', ['#75705e', '#4b4739', '#b4e08a'], 'weak', {}],
    more: [['The Bone Collector', 'skeleton', ['#e8dcb8', '#a08f62', '#e8574a'], 'steal', { spd: 1.1 }], ['Mildred, Mostly', 'ghost', ['#d8a8d8', '#9a6a9a', '#fff3c4'], ['weak', 'sap'], { def: .9 }]],
    boss: ['Great-Great-Grandfather', 'lord', ['#4a4436', '#2c281f', '#d8cfb4'], ['weak', 'drain'], {}, 'In MY day we did the laundry in a RIVER.'],
    keeper: { name: 'Old Marrow', line: 'Prices are to die for. I tell that one to everybody.', look: ['tophat', 'skull', 'coat'], pal: ['#6a3f74', '#43264b', '#ffd166', '#f3eedd', '#2c2333'] },
    guide: { name: 'Sister Tallow', line: 'I keep the candles. There’s one for you. It’s still quite tall.', look: ['veil', 'human', 'robe'], pal: ['#3a3a4a', '#23232f', '#fff', '#d9a987', '#f4f0e6'], talk: [
      ['Who’s buried here?', 'Those who went for the laundry and got tired. There’s no shame in it. Each made it a little farther than the one before.'],
      ['What are they afraid of?', 'Not the fire. The folding. Listen: crease, smooth, turn. Something below is putting the world away, one lost thing at a time.'],
      ['What was Great-Great-Grandfather like?', 'He built this whole cellar with his own two hands, and then he died, and then he kept complaining about the cellar. He’s very proud of the wallpaper.']] } },
  { name: 'Hell’s Front Porch', wall: '#9c4a2b', face: '#6b2f1a', tile: '#d09a72', alt: '#c48e66',
    intro: 'There is a doormat. It says WELCOME, and it means it. There is also a line, and you have been moved to the front.',
    star: 'Greeter Imp', mobs: [['Greeter Imp', 'imp', ['#ff8a3c', '#c04a16', '#ffe58a'], 'burn', { spd: 1.3 }],
      ['Porch Hound', 'rat', ['#7a2d2c', '#4d1a1b', '#ffb03c'], 'multi', { spd: 1.3, hp: .9 }],
      ['Tar Slime', 'blob', ['#3a2c33', '#21181d', '#ff7a3c'], 'burn', { hp: 1.25, spd: .7 }],
      ['Lawn Gnome', 'gnome', ['#d8303a', '#3f6fae', '#f4f0e6'], 'cheer', { hp: .95, def: 1.2 }],
      ['Jack, a Lantern', 'pumpkin', ['#f08a2a', '#b85a14', '#5f8f3f'], 'fuse', { hp: .95 }],
      ['The Grill', 'grill', ['#c0392c', '#3a3238', '#cfd6dc'], ['burn', 'guard'], { def: 1.3, hp: 1.15, spd: .8 }]],
    warden: ['The Toll Collector', 'demon', ['#b8683e', '#7c3f20', '#fff3c4'], 'steal', {}],
    more: [['The Neighborhood Watch', 'eye', ['#8ad0a0', '#4a8a62', '#ffffff'], 'stun', { spd: 1.2 }]],
    boss: ['The Welcome Committee', 'demon', ['#e2963a', '#9b5c17', '#fff0b0'], ['burn', 'multi'], { atk: .9 }, 'We are SO glad you could make it. Forever.'],
    keeper: { name: 'Azzy, Gift Shop', line: 'Every soul gets ten percent off! Off the price, I mean. Not off the soul. …Usually.', look: ['horns', 'imp', 'apron'], pal: ['#3f9a80', '#28685a', '#fff', '#e8615a', '#ffe58a'] },
    guide: { name: 'A Poet, Lost', line: 'Midway through my life I went down for some towels, and got lost. I’m writing a very long poem about it.', look: ['laurel', 'human', 'robe'], pal: ['#c23b3b', '#852525', '#fff', '#e9b48c', '#7fb04a'], talk: [
      ['Is this really Hell?', 'The porch of it. Most people never get past the porch. They argue with the committee about whether they belong here, and that’s the punishment.'],
      ['Why does Hell want my laundry?', 'It doesn’t. It’s only on the way. Things fall through Hell like coins through a grate. Even the devils wonder who’s catching them.'],
      ['Who’s the Welcome Committee?', 'There are nine of them in that one suit. They voted on it. They vote on everything. It once took them forty years to say hello.']] } },
  { name: 'Hell, Proper', wall: '#8a1f2c', face: '#5a1019', tile: '#6e4a4a', alt: '#644242',
    intro: 'It is exactly as advertised. Somewhere a dryer buzzes, and buzzes, and nobody is allowed to get it.',
    star: 'Unpaid Soul', mobs: [['Pitchfork Imp', 'imp', ['#d8334a', '#8f1a2c', '#ffd166'], 'multi', { spd: 1.2 }],
      ['Flame Serpent', 'serpent', ['#ff7a2c', '#b8431a', '#ffe58a'], 'burn', { spd: 1.2 }],
      ['Unpaid Soul', 'ghost', ['#e8b0b0', '#a86a6a', '#ffffff'], 'drain', { def: .8 }],
      ['Angry Stapler', 'stapler', ['#d84a3a', '#8a2a20', '#fff'], 'multi', { spd: 1.3, hp: .9 }],
      ['Lava Crab', 'crab', ['#ff6a2c', '#8a2a14', '#ffd166'], ['burn', 'guard'], { def: 1.3 }],
      ['Paper Shredder', 'machine', ['#6a6474', '#45404e', '#ff5a4e'], ['sap', 'multi'], { hp: 1.2, atk: 1.1 }]],
    warden: ['Middle Management', 'demon', ['#7a1f3a', '#4d1023', '#ffb0c0'], 'weak', {}],
    more: [['The Consultant', 'serpent', ['#a06ad8', '#64389a', '#ffe07a'], 'sap', { spd: 1.2 }], ['Human Resources', 'lord', ['#d8b04a', '#96762a', '#fff'], 'heal', { hp: 1.1 }]],
    boss: ['The Devil You Know', 'lord', ['#c4162c', '#7d0c1b', '#ffd166'], ['burn', 'weak'], {}, 'Oh, it’s you. How is your mother?'],
    keeper: { name: 'Duchess Cinder', line: 'I ruled a circle once. Retail is worse, and I prefer it.', look: ['bighorns', 'demoness', 'dress'], pal: ['#2f2a3f', '#191624', '#ffd166', '#d8574a', '#2b1b24'] },
    guide: { name: 'The Ferryman', line: 'Off shift. Sit. The river can wait. It has nowhere to be.', look: ['hood', 'void', 'robe'], pal: ['#4a4a5e', '#2e2e40', '#9ff3e4', '#1b1420', '#5e5e76'], talk: [
      ['Do you know who’s at the bottom?', 'I’ve ferried gods who wouldn’t say the name. They call it the One Who Folds. It was here before down was a direction.'],
      ['What does it want?', 'Tidiness. It finds a loose thing and folds it away. Socks, at first. Then keys. Then names. When all of it’s folded, there will be nothing left out.'],
      ['How did my mom get past the Devil?', 'She walked right by him, humming. He has never told anyone. He still hums it himself when he thinks nobody is around.']] } },
  { name: 'The Ether', wall: '#7fa8c9', face: '#5b82a6', tile: '#e6ecf5', alt: '#d9e2ef', speck: '#ffffff',
    intro: 'The fire ends and there is no floor, only the idea of one. Your footsteps arrive a moment after you do.',
    star: 'Drifting Eye', mobs: [['Dream Moth', 'moth', ['#f0c8e8', '#b98ab0', '#ffe9a8'], 'weak', { spd: 1.4 }],
      ['Forgotten Thought', 'ghost', ['#b8d8f0', '#86a8c6', '#ffffff'], 'drain', { hp: 1.1 }],
      ['Drifting Eye', 'eye', ['#ffd9a0', '#d0a05a', '#7ec8e3'], 'stun', { def: .9 }],
      ['Counted Sheep', 'sheep', ['#ffffff', '#5b6a86', '#6a7a9a'], ['sap', 'cheer'], { hp: 1.05 }],
      ['Alarm Clock', 'alarm', ['#e8615a', '#a63a3a', '#ffd166'], ['fuse', 'stun'], { spd: 1.3 }],
      ['Night Light', 'lampmon', ['#fff0a8', '#9a8fd8', '#7ec8e3'], ['burn', 'heal'], { def: 1.2, hp: 1.1 }]],
    warden: ['An Unfinished Angel', 'seraph', ['#fff4d8', '#d8c294', '#ffc93c'], 'heal', {}],
    more: [['The Snooze Button', 'alarm', ['#7a8af0', '#4a56a8', '#ffffff'], 'stun', { spd: .8, hp: 1.1 }]],
    boss: ['The Sleeper', 'moth', ['#9a8fd8', '#6459a6', '#ffffff'], ['heal', 'stun'], {}, 'Five more minutes… five more centuries…'],
    keeper: { name: 'Nobody in Particular', line: 'You know when you walk into a room and forget what you came for? I have it. I sell it. It’s probably one of these.', look: ['cloud', 'blank', 'robe'], pal: ['#f4f7fb', '#b9c8da', '#7fa8c9', '#dfeaf5', '#ffffff'] },
    guide: { name: 'Grandma', line: 'Oh, look at you, sweet pea! So tall! And you’re holding that completely wrong.', look: ['bun', 'glasses', 'ghostbody'], pal: ['#d8c8f0', '#a594c8', '#fff', '#f0d5c0', '#f4f7fb'], talk: [
      ['Grandma? Is it really you?', 'What’s left of me, sweet pea. That’s all the ether is: the part of you that stays around after everybody goes home. It’s quite restful.'],
      ['Did you ever reach the bottom?', 'Once. I saw it folding. I threw my rolling pin and I ran. Your mother did better. She made it a deal, and she won’t tell me what.'],
      ['What does The Sleeper dream about?', 'Everything up here. You. Me. That lamp. It had a bad one last week, and that’s why there’s no Floor Eight and a Half.']] } },
  { name: 'The Fold', wall: '#2b2a5e', face: '#1a1942', tile: '#4a4a8c', alt: '#434380', speck: '#ffe9a8',
    intro: 'The dark is creased. Stars sit in stacks. At the very end, something vast is folding a pillowcase that belongs to you.',
    star: 'Star Mite', mobs: [['Star Mite', 'star', ['#ffe07a', '#d0a02c', '#ffffff'], 'burn', { spd: 1.4, hp: .9 }],
      ['Void Eel', 'serpent', ['#6a4ad0', '#3f2a8a', '#9ff3e4'], 'drain', { spd: 1.2 }],
      ['Very Small God', 'doll', ['#7fe0c3', '#3f9a80', '#ffd166'], 'multi', { def: 1.2 }],
      ['Origami Crane', 'crane', ['#ffd9f0', '#c48ab0', '#ffffff'], 'multi', { spd: 1.5, hp: .9 }],
      ['A Hole, Small', 'hole', ['#6a4ad0', '#2a1a6a', '#ff9ae0'], ['sap', 'drain'], { hp: 1.1 }],
      ['Angry Little Moon', 'moon', ['#e8e4d0', '#a8a48e', '#fff'], ['stun', 'heal'], { def: 1.3, hp: 1.15 }]],
    warden: ['The Choir That Watches', 'seraph', ['#9ff3e4', '#4fa89a', '#ff5a7a'], 'stun', {}],
    more: [['The Iron Crease', 'iron', ['#e8864a', '#a04e22', '#ffe8c8'], ['burn', 'guard'], { def: 1.25 }], ['A Much Larger Hole', 'hole', ['#7a5ae0', '#3a2a80', '#ffffff'], ['sap', 'weak'], { hp: 1.15, atk: .95 }]],
    boss: ['The One Who Folds', 'folder', ['#241f55', '#14113a', '#ffd9f0'], ['drain', 'stun'], { hp: 1.15 }, 'YOU ARE LEFT OUT. I WILL PUT YOU AWAY.'],
    keeper: { name: 'A Shape Selling Things', line: 'WE HAVE PRACTICED BEING A PERSON. IS THIS THE CORRECT NUMBER OF EYES?', look: ['stars', 'cyclops', 'coat'], pal: ['#d0508f', '#8a2f5e', '#9ff3e4', '#8f8ae0', '#ffe07a'] },
    guide: { name: 'A Girl With a Basket', line: 'You took forever. I’m twelve. I’m also your mom. Don’t make it weird.', look: ['ponytail', 'human', 'dress'], pal: ['#ffc93c', '#c4912a', '#fff', '#e9b48c', '#8a4a2a'], talk: [
      ['Mom?', 'The part of me that stayed. That was the deal: it let the rest of me go home, and I keep it company. I’ve beaten it at cards four thousand times.'],
      ['Why did you send me down here?', 'I didn’t know it would open for you! …Okay. I hoped it wouldn’t. But I paid for the beds, didn’t I? I always pack for you.'],
      ['How do we stop it?', 'I asked it, once. It said it just wants everything to be neat. It folded my whole street into a square, and then it said “There,” and it sounded so happy. So show it something it can’t fold. Or hit it. I was twelve. I did both.']] } },
];

// Total uses needed for skill levels 1 to 5.
export const SKILL_USES = [0, 10, 30, 60, 100];
// Skill: mult is damage relative to a basic attack. st: [status, chance, turns]
export const SKILLS = {
  haymaker: { name: 'Haymaker', mp: 4, ty: 'melee', mult: 1.8, desc: 'One big swing at one enemy.' },
  mop: { name: 'Mop Sweep', mp: 5, ty: 'melee', mult: .95, all: 1, desc: 'Hits every enemy.' },
  lob: { name: 'Bleach Lob', mp: 5, ty: 'ranged', el: 'poison', mult: 1, st: ['poison', 1, 4], desc: 'Damages and poisons one enemy.' },
  bandage: { name: 'Duct Tape', mp: 6, heal: .35, desc: 'Restores 35% of your health.' },
  headbutt: { name: 'Headbutt', mp: 6, ty: 'melee', mult: 1.2, st: ['stun', .7, 1], desc: 'Likely to stun one enemy.' },
  fire: { name: 'Aerosol Torch', mp: 7, ty: 'magic', el: 'fire', mult: 1.1, all: 1, st: ['burn', .7, 3], desc: 'Burns every enemy.' },
  flurry: { name: 'Fork Flurry', mp: 7, ty: 'melee', el: 'bleed', mult: .7, hits: 4, desc: 'Four quick hits on one enemy.' },
  heckle: { name: 'Heckle', mp: 4, ty: 'magic', mult: .5, all: 1, st: ['weak', 1, 3], desc: 'Weakens every enemy.' },
  siphon: { name: 'Siphon', mp: 7, ty: 'magic', mult: 1.5, drain: .6, desc: 'Damage one enemy and heal from it.' },
  bulwark: { name: 'Vending Shield', mp: 6, shield: .4, desc: 'Gain a shield worth 40% of max health.' },
  audit: { name: 'Hostile Audit', mp: 10, ty: 'magic', mult: 3, desc: 'Triple damage. Tax deductible.' },
  meteor: { name: 'Ceiling Collapse', mp: 13, ty: 'ranged', mult: 2, all: 1, desc: 'Drops the building on every enemy.' },
  bouncer: { name: 'Out You Go', mp: 6, ty: 'melee', mult: 1.6, st: ['stun', .5, 1], shield: .15, desc: 'Hit, maybe stun, and gain a shield.' },
  hedge: { name: 'Topiary Bolt', mp: 7, ty: 'magic', el: 'shock', mult: 1.6, all: 1, desc: 'Leafy lightning hits every enemy.' },
  itemize: { name: 'Itemized Inferno', mp: 7, ty: 'magic', el: 'fire', mult: 1.6, st: ['burn', 1, 4], desc: 'Heavy hit that always burns.' },
  juggle: { name: 'Knife Juggle', mp: 6, ty: 'ranged', el: 'bleed', mult: .65, hits: 5, desc: 'Five hits, each can crit.' },
  triage: { name: 'Triage', mp: 8, heal: .35, cure: 1, desc: 'Heal 35% and cure ailments.' },
  pocket: { name: 'Five Finger Discount', mp: 5, ty: 'melee', el: 'poison', mult: 1.5, gold: 1, desc: 'Hit one enemy and shake out gold.' },
  boo: { name: 'Boo', mp: 6, ty: 'magic', el: 'frost', mult: 1.1, all: 1, st: ['weak', 1, 2], desc: 'Hits and weakens every enemy.' },
  laser: { name: 'Pew Pew', mp: 6, ty: 'ranged', el: 'shock', mult: 1.9, st: ['stun', .35, 1], desc: 'A big hit that may stun. You make the noise yourself.' },
};

// mods apply from level 1, grow is added every level after that. look and pal are the costume.
export const CLASSES = {
  bouncer: { name: 'Bouncer', desc: 'Tough and slow. Melee, with bleeding. Good first pick.', mods: { hp: 10, def: 2, thorns: 12 }, grow: { hp: 1.4, def: .25 }, skill: 'bouncer', weapon: 'Velvet Rope Post', arm: ['melee', 'bleed'], look: ['shades', 'human', 'suit'], pal: ['#2f2f3d', '#1d1d28', '#fff', '#e9b48c', '#1b1420'], costume: 'Dad’s sunglasses and a very serious black suit.' },
  hedge: { name: 'Hedge Wizard', desc: 'Magic that hits everybody: lightning and poison.', mods: { hp: 6, mp: 6, regen: 1, atk: 1, def: 1 }, grow: { mp: 1, atk: .75, hp: 2.3, def: .2 }, skill: 'hedge', weapon: 'Enchanted Pruner', arm: ['magic', 'shock'], look: ['wizard', 'human', 'robe'], pal: ['#5b9a4b', '#3a6a30', '#ffd166', '#e9b48c', '#3a6a30'], costume: 'A pointy hat and a bathrobe covered in leaves.' },
  pyro: { name: 'Pyro-Accountant', desc: 'Fire magic. Big single hits that keep burning.', mods: { atk: 2, burn: 15 }, grow: { atk: 1.1, burn: .8, hp: 2.4 }, skill: 'itemize', weapon: 'Flammable Ledger', arm: ['magic', 'fire'], look: ['flame', 'glasses', 'tie'], pal: ['#f4f0e6', '#b8b09a', '#d8334a', '#e9b48c', '#ff8a2c'], costume: 'Office shirt, red tie, and hair gelled into flames.' },
  juggler: { name: 'Knife Juggler', desc: 'Throws things. Fast, with lots of crits and bleeding.', mods: { spd: 4, crit: 10, atk: 1 }, grow: { spd: .4, atk: .55, crit: .3, hp: 1.8 }, skill: 'juggle', weapon: 'Three Butter Knives', arm: ['ranged', 'bleed'], look: ['jester', 'human', 'motley'], pal: ['#c04fb0', '#5a4ad0', '#ffd166', '#e9b48c', '#c04fb0'], costume: 'A jester’s hat with bells and mismatched everything.' },
  medic: { name: 'Hall Medic', desc: 'Heals mid-fight. Poison and lightning, for medical reasons.', mods: { mp: 3, steal: 1 }, grow: { mp: .1 }, skill: 'triage', weapon: 'Expired Thermometer', arm: ['magic', 'poison'], look: ['medcap', 'human', 'scrubs'], pal: ['#eef4f5', '#a9bcc2', '#e8443a', '#e9b48c', '#eef4f5'], costume: 'A white coat and a nurse’s cap with a red cross.' },
  goblin: { name: 'Loot Goblin', desc: 'Melee and poison, more gold, better drops. Harder start.', mods: { luck: 10, gold: 40, atk: 1 }, grow: { luck: .6, atk: 1, hp: 3.2, def: .3 }, skill: 'pocket', weapon: 'Someone’s Umbrella', arm: ['melee', 'poison'], look: ['goblin', 'human', 'sack'], pal: ['#a5793f', '#73522a', '#ffc93c', '#8fbf5a', '#6f9a3e'], costume: 'Green face paint, big ears, and a sack for the loot.' },
  ghost: { name: 'Bedsheet Ghost', lock: 1, desc: 'Frost magic. Hard to hit, and scares everything at once.', mods: { spd: 7, luck: 3, mp: 3 }, grow: { spd: .5, atk: .45, hp: .7 }, skill: 'boo', weapon: 'Rattly Chain', arm: ['magic', 'frost'], look: ['bald', 'ghost', 'ghostbody'], pal: ['#f4f4fb', '#c3c6da', '#fff', '#f4f4fb', '#f4f4fb'], costume: 'The good sheet, with two holes cut in it. Mom does not know yet.' },
  robot: { name: 'Cardboard Robot', lock: 1, desc: 'Ranged lightning. Sturdy and loud. The laser is very real to you.', mods: { hp: 8, def: 3, mp: 2 }, grow: { def: .4, hp: 1.1, mp: .4 }, skill: 'laser', weapon: 'Wrapping Paper Tube', arm: ['ranged', 'shock'], look: ['boxhat', 'human', 'boxbody'], pal: ['#c39a63', '#8a6638', '#9ff3e4', '#e9b48c', '#c39a63'], costume: 'Two boxes, some foil, and a whole roll of tape.' },
};

// Companions. Feed them spare gear to level up. Orders are free actions once the meter is full.
// fx: dmg (x level), all, st, cancel (true or 'all'), fetch, heal, cure, shield, mp, shred, gulp (finish a weak mob)
export const PET = {
   charge: 5,
  nose: 'Sniffs out treasure: chests show on your map.', nose4: 'Senses danger: mini bosses show on your map too.',
};
export const PETS = {
  frog: { name: 'Dennis', kind: 'frog', sprite: 'frog', verb: 'licks', blurb: 'Poisons, weakens, and swallows small problems whole.', trait: 'Makes you quicker', mods: { spd: 2 }, grow: { spd: .7 },
    mom: 'Dennis? Fine. But he doesn’t get to lick the towels.', sense: 'Dennis stops blinking. Frogs do that when something is much bigger than they are.', voice: [180, 120],
    lines: ['RIBBIT.', 'Ribbit. Disgusting. Effective.', 'A wet slap echoes.'],
    orders: { bite: { lvl: 1, name: 'Tongue Lash', desc: 'Hits your target and poisons it.', fx: { dmg: .9, st: ['poison', 4] } }, croak: { lvl: 2, name: 'Mighty Croak', desc: 'Weakens every enemy for three turns.', fx: { all: 1, st: ['weak', 3] } }, gulp: { lvl: 3, name: 'Swallow Whole', desc: 'Eats an ordinary enemy under 40% health. Anything else takes a big hit.', fx: { dmg: 1.4, gulp: .4 } }, nap: { lvl: 5, name: 'Lily Pad', desc: 'Heals 30% of your health and cures ailments.', fx: { heal: .3, cure: 1 } } } },
  fish: { name: 'Kevin', kind: 'fish', sprite: 'bowl', verb: 'headbutts', blurb: 'In his bowl. Shields you and refills your juice.', trait: 'Gives you more juice', mods: { mp: 3 }, grow: { mp: 1.2 },
    mom: 'The fish. You’re taking the fish. …Keep the lid on, please.', sense: 'The water in Kevin’s bowl is trembling. You are standing perfectly still.', voice: [900, 1400],
    lines: ['Blub.', 'Blub. With menace.', 'The bowl connects.'],
    orders: { bite: { lvl: 1, name: 'Splash', desc: 'Hits every enemy with a wall of cold bowl water.', fx: { dmg: .8, all: 1 } }, bubble: { lvl: 2, name: 'Bubble', desc: 'Shields you for 25% of your max health.', fx: { shield: .25 } }, wet: { lvl: 3, name: 'Wet Floor', desc: 'Your target slips and loses its next move. Works on bosses.', fx: { cancel: 1 } }, deep: { lvl: 5, name: 'Deep Breath', desc: 'Restores 70% juice and 15% health, and cures ailments.', fx: { mp: .7, heal: .15, cure: 1 } } } },
  goat: { name: 'Brenda', kind: 'goat', sprite: 'goat', verb: 'butts', blurb: 'Sturdy. Screams. Will eat absolutely anything.', trait: 'Makes you tougher', mods: { hp: 4, def: 1 }, grow: { hp: 1, def: .25 },
    mom: 'If Brenda eats one more bath mat, she’s going to live with your father.', sense: 'Brenda, who once ate a car battery, takes one careful step backward.', voice: [420, 610],
    lines: ['MEHHHH.', 'MEHHHH. No remorse.', 'Horns first, questions never.'],
    orders: { bite: { lvl: 1, name: 'Headbutt', desc: 'A heavy hit on your target that can stun.', fx: { dmg: 1.1, st: ['stun', 1, .35] } }, chew: { lvl: 2, name: 'Eat Its Armor', desc: 'Halves your target’s defense for the fight.', fx: { shred: .5 } }, scream: { lvl: 4, name: 'Scream', desc: 'Every enemy loses its next move. Works on bosses.', fx: { cancel: 'all' } }, milk: { lvl: 5, name: 'Goat Milk', desc: 'Heals 30% of your health and cures ailments.', fx: { heal: .3, cure: 1 } } } },
  goose: { name: 'Gerald', kind: 'goose', sprite: 'goose', verb: 'bites', blurb: 'Bites hard, interrupts bosses, steals things.', trait: 'Sharpens your crits', mods: { crit: 3 }, grow: { crit: .8 },
    mom: 'Not the goose. …Fine. The goose. He’s not allowed near the neighbors.', sense: 'Gerald lowers his neck and hisses at the dryer. The dryer, very quietly, hisses back.', voice: [330, 240],
    lines: ['HONK.', 'HONK. Objection!', 'HONK. No witnesses.', 'HONK. Let the record show teeth.'],
    orders: { bite: { lvl: 1, name: 'Bite', desc: 'The hardest single hit of any pet.', fx: { dmg: 1.25 } }, object: { lvl: 2, name: 'Objection!', desc: 'Your target loses its next move. Works on bosses and huge hits.', fx: { cancel: 1 } }, fetch: { lvl: 3, name: 'Fetch', desc: 'Steals an item or gold from the enemy. Once per fight.', fx: { fetch: 1 } }, egg: { lvl: 5, name: 'Golden Egg', desc: 'Heals 30% of your health and cures ailments. Do not ask how.', fx: { heal: .3, cure: 1 } } } },
  vacuum: { name: 'Dusty', kind: 'vacuum', lock: 1, sprite: 'drone', verb: 'bumps', blurb: 'A robot vacuum. Recharges you. Bumps into bosses.', trait: 'Finds loose change', mods: { gold: 15, def: 1 }, grow: { gold: 4, def: .3, mp: .5 },
    mom: 'That’s not a pet, that’s the vacuum. …Fine. It could use the exercise.', sense: 'Dusty rolls up to the dryer, stops, and plays its little “stuck” song. It is not stuck.', voice: [700, 980],
    lines: ['Beep.', 'Beep. Obstacle detected. Obstacle removed.', 'Bonk.', 'Beep. Cleaning.'],
    orders: { bite: { lvl: 1, name: 'Bump', desc: 'Drives into your target, twice as hard as it looks.', fx: { dmg: 1.05, st: ['weak', 2] } }, spin: { lvl: 2, name: 'Spin Brush', desc: 'Sweeps every enemy.', fx: { dmg: .85, all: 1 } }, suck: { lvl: 3, name: 'Suction', desc: 'Steals an item or gold from the enemy. Once per fight.', fx: { fetch: 1 } }, dock: { lvl: 4, name: 'Docking Station', desc: 'Restores 25% health and 40% juice.', fx: { heal: .25, mp: .4 } } } },
};

export const PERKS = {
  beef: { hue: '#ff9a86', name: 'Beefy', desc: '+18 max health', mods: { hp: 18 } },
  mean: { hue: '#ffb35c', name: 'Mean Streak', desc: '+3 attack', mods: { atk: 3 } },
  thick: { hue: '#8fb4ff', name: 'Thick Skin', desc: '+3 defense', mods: { def: 3 } },
  quick: { hue: '#9ff0b8', name: 'Quick Feet', desc: '+4 speed (dodge and flee)', mods: { spd: 4 } },
  juice: { hue: '#74a8ff', name: 'Extra Juice', desc: '+8 max juice', mods: { mp: 8 } },
  lucky: { hue: '#ffdf6e', name: 'Lucky Socks', desc: '+6 luck (better loot)', mods: { luck: 6 } },
  sharp: { hue: '#ff8ad8', name: 'Sharp Eye', desc: '+7% crit chance', mods: { crit: 7 } },
  leech: { hue: '#ff6a8a', name: 'Leech', desc: 'Heal for 5% of damage dealt', mods: { steal: 5 } },
  spiky: { hue: '#c9a6ff', name: 'Spiky', desc: 'Reflect 12% of damage taken', mods: { thorns: 12 } },
  hydrate: { hue: '#66e2ff', name: 'Stay Hydrated', desc: '+1 juice every turn', mods: { regen: 1 } },
  arson: { hue: '#ff8a3c', name: 'Light Arson', desc: '+12% chance to burn on hit', mods: { burn: 12 } },
  coupon: { hue: '#ffc94a', name: 'Coupon Book', desc: '+20% gold found', mods: { gold: 20 } },
  goose: { hue: '#7fe0c3', name: 'Pet Treats', desc: 'Your pet’s meter fills faster and it hits harder', mods: { goose: 1 } },
  // These change how you play. Each can be taken once.
  glass: { hue: '#d9f4ff', name: 'Glass Cannon', desc: '+50% attack, but 35% less max health', mods: {}, rule: 1 },
  leash: { hue: '#7fe0c3', name: 'Off the Leash', desc: 'Your pet attacks every turn, but you can never guard', mods: {}, rule: 1 },
  toxic: { hue: '#8fe04a', name: 'Acquired Taste', desc: 'Poison heals you instead of hurting you', mods: {}, rule: 1 },
  echo: { hue: '#9f9aff', name: 'Echo', desc: 'One in three skills costs no juice', mods: {}, rule: 1 },
  crunch: { hue: '#ff5a4e', name: 'Adrenaline', desc: 'Below 35% health, you deal 60% more damage', mods: {}, rule: 1 },
  rich: { hue: '#ffc93c', name: 'Big Spender', desc: 'The more gold you carry, the harder you hit (up to +50%)', mods: {}, rule: 1 },
  friendly: { hue: '#ffa8d8', name: 'People Person', desc: 'Monsters who leave as friends heal you 20% and always leave a gift', mods: {}, rule: 1 },
};

for (const [k, s] of Object.entries(STARS)) PERKS[k] = s;

// Seven slots, one job each.
export const SLOTS = {
  weapon: { name: 'Weapon', job: 'Attack' },
  hat: { name: 'Hat', job: 'Juice and some defense' },
  armor: { name: 'Outfit', job: 'Health and defense' },
  trinket: { name: 'Charm', job: 'Special bonuses' },
  shoes: { name: 'Shoes', job: 'Speed: dodge more, and run away better' },
  gloves: { name: 'Gloves', job: 'Critical hits' },
  ring: { name: 'Ring', job: 'One kind of damage, and a little luck' },
};
export const GEAR = {
  melee: ['Mop', 'Tire Iron', 'Rolling Pin', 'Box Cutter', 'Stop Sign', 'Garden Shears', 'Pipe Wrench', 'Pool Cue', 'Fire Axe'],
  ranged: ['Slingshot', 'Staple Gun', 'T-Shirt Cannon', 'Dart Blower', 'Water Balloons', 'Tennis Racket', 'Leaf Blower', 'Boomerang'],
  magic: ['TV Remote', 'Haunted Snow Globe', 'Crystal Doorknob', 'Glow Stick', 'Mystery Wand', 'Fortune Ball', 'Glass Ornament', 'Tuning Fork'],
  hat: ['Hard Hat', 'Shower Cap', 'Colander', 'Traffic Cone', 'Visor', 'Bike Helmet', 'Top Hat', 'Beanie'],
  armor: ['Bathrobe', 'Hi-Vis Vest', 'Apron', 'Cardboard Suit', 'Raincoat', 'Welding Smock', 'Hockey Jersey', 'Doorman Coat'],
  trinket: ['Bottle Opener', 'Rabbit Foot', 'Lanyard', 'Lucky Coin', 'Name Badge', 'Pocket Watch', 'Rubber Duck', 'Locket'],
  shoes: ['Rain Boots', 'Bowling Shoes', 'Bunny Slippers', 'Roller Skates', 'Flip-Flops', 'Dance Shoes', 'Moon Boots', 'Crocs'],
  gloves: ['Oven Mitts', 'Dish Gloves', 'Boxing Gloves', 'Mittens', 'Puppet Hands', 'Gardening Gloves', 'Goalie Gloves', 'Foam Finger'],
  ring: ['Mood Ring', 'Onion Ring', 'Napkin Ring', 'Candy Ring', 'Class Ring', 'Curtain Ring', 'Key Ring', 'Twist-Tie Ring'],
};
export const PREFIX = [['Used', 'Dented', 'Borrowed', 'Sticky'], ['Sturdy', 'Polished', 'Decent'], ['Vicious', 'Enchanted', 'Certified'], ['Forbidden', 'Screaming', 'Eldritch'], ['Mythic', 'Litigated', 'Cosmic']];

export const AFFIX = { // [min, per floor]
  hp: [6, 4], mp: [3, 1], atk: [1, .8], def: [1, .7], spd: [2, .5], luck: [3, .7], crit: [4, .5], steal: [2, .4], thorns: [6, 1], regen: [1, .1], burn: [6, 1], gold: [10, 2],
};
/** What gear can add to a build: a kind of damage or a way of fighting, in percent. [min, per floor] */
export const BUILD = { fire: [6, 1], frost: [6, 1], shock: [6, 1], poison: [6, 1], bleed: [6, 1], melee: [5, .8], ranged: [5, .8], magic: [5, .8] };
export const MOD_LABEL = { hp: 'health', mp: 'juice', atk: 'attack', def: 'defense', spd: 'speed', luck: 'luck', crit: '% crit', steal: '% lifesteal', thorns: '% thorns', regen: 'juice per turn', burn: '% burn on hit', gold: '% gold', goose: 'pet power', wit: '% skill damage', bond: '% pet damage', fire: '% fire damage', frost: '% frost damage', shock: '% lightning damage', poison: '% poison damage', bleed: '% bleed damage', melee: '% melee damage', ranged: '% ranged damage', magic: '% magic damage', chill: '% chill on hit', zap: '% shock on hit', venom: '% poison on hit', cut: '% bleed on hit' };

// One guaranteed trophy per boss: a piece of your family's laundry.
export const UNIQUES = [
  { name: 'The Missing Sock', slot: 'trinket', mods: { luck: 8, spd: 4, hp: 10 }, lore: 'You found it. The other one is already gone.' },
  { name: 'Dad’s Work Gloves', slot: 'weapon', ty: 'melee', mods: { atk: 11, crit: 8, spd: 3, melee: 10 }, lore: 'Smell like sawdust and being in charge.' },
  { name: 'The Good Winter Coat', slot: 'armor', mods: { def: 9, hp: 28, steal: 4 }, lore: 'There is a mint in the pocket. It is not safe.' },
  { name: 'Wet Towel, Rolled', slot: 'weapon', ty: 'ranged', el: 'frost', mods: { atk: 19, chill: 20, mp: 6, frost: 15 }, lore: 'Every sibling knows this weapon.' },
  { name: 'Grandma’s Church Hat', slot: 'hat', mods: { def: 9, mp: 14, regen: 2, hp: 20 }, lore: 'The Devil removes his own when he sees it.' },
  { name: 'Fireproof Pajamas', slot: 'armor', mods: { def: 17, hp: 50, thorns: 20 }, lore: 'With feet.' },
  { name: 'The Devil’s Good Tie', slot: 'weapon', ty: 'magic', el: 'fire', mods: { atk: 34, burn: 40, hp: 20, fire: 25 }, lore: 'Not yours. It was in the load anyway.' },
  { name: 'Your Baby Blanket', slot: 'trinket', mods: { luck: 12, crit: 18, atk: 10, hp: 40 }, lore: 'You had forgotten it. It had not forgotten you.' },
  { name: 'The Fitted Sheet', slot: 'trinket', mods: { atk: 20, def: 20, hp: 80 }, lore: 'Cannot be folded. Has never been folded.' },
];

export const CONSUMABLES = {
  snack: { name: 'Stale Pretzel', desc: 'Restores 30% health', heal: .3, price: 12, w: 34 },
  burrito: { name: 'Gas Station Burrito', desc: 'Restores 65% health', heal: .65, price: 28, w: 14 },
  trout: { name: 'Suspicious Fish', desc: 'Restores 45% health. Pets love it. So does something with whiskers.', heal: .45, price: 14, w: 0 },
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
  ['ward', 'Hall Monitor', 'bronze', 'You beat a mini boss. Its hat was load-bearing.', s => s.wardens >= 1],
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
  ['nobed', 'Up Past Bedtime', 'gold', 'You cleared a floor without sleeping once.', s => s.noBed >= 1],
  ['trio', 'Bulk Load', 'silver', 'Three enemies down in one turn. Efficient. Upsetting.', s => s.multi >= 3],
  ['skill5', 'Gifted Program', 'silver', 'You know five skills. Your teachers would be concerned.', (s, g) => g.hero.skills.length >= 5],
  ['master', 'Ten Thousand Hours', 'gold', 'You mastered a skill. It took a hundred swings and no homework.', (s, g) => Object.keys(g.hero.sk || {}).some(k => g.hero.sk[k] >= SKILL_USES[4])],
  ['epic', 'Dress for Success', 'bronze', 'You equipped something Epic or better. Look at you.', (s, g) => Object.values(g.hero.gear).some(i => i && i.rar >= 3)],
  ['deep', 'Below the Below', 'gold', 'You reached floor five. Dinner is getting cold.', (s, g) => g.floor >= 5],
  ['odd', 'Weird Science', 'bronze', 'You tried an odd item on a monster and something HAPPENED. Take notes.', s => s.reacts >= 1],
  ['odd8', 'Mad Science', 'gold', 'Eight strange reactions. You should be on some kind of list.', s => s.reacts >= 8],
  ['pals', 'Everybody Loves You', 'silver', 'Five monsters left as friends. You will be getting so many holiday cards.', s => s.friends >= 5],
  ['room', 'Loose Drywall', 'silver', 'You found a room that did not want to be found.', s => s.rooms >= 1],
  ['trick', 'That Is Cheating (Good)', 'gold', 'You beat a boss in a way nobody planned for. We are so proud and so annoyed.', s => s.tricks >= 1],
  ['trick4', 'Think Outside the Basket', 'platinum', 'Four bosses, four bad ideas, four wins.', s => s.tricks >= 4],
  ['brawl', 'Customer Service Issue', 'bronze', 'You fought a person who was just standing there. Your mom has questions.', s => s.brawls >= 1],
  ['hard', 'The Scary Stairs', 'silver', 'You took the scary stairs on purpose.', s => s.hard >= 1],
  ['game', 'Playing on the Job', 'bronze', 'You won a game down here. The laundry is still not done.', s => s.games >= 1],
  ['games5', 'Easily Distracted', 'silver', 'Five games won. Your mom has started eating without you.', s => s.games >= 5],
  ['games10', 'Professional Kid', 'gold', 'Ten games won. There is a plaque. It is made of lint.', s => s.games >= 10],
  ['perfect', 'Show-Off', 'silver', 'Three perfect scores. Nobody likes a show-off. Here is some change.', s => s.perfect >= 3],
  ['junk', 'One Person’s Trash', 'silver', 'Six useless things. You are becoming your grandpa.', s => s.junk >= 6],
  ['ally', 'Plus One', 'bronze', 'Somebody joined you on purpose. Try not to let it go to your head.', s => s.allies >= 1],
  ['ally4', 'Popular', 'gold', 'Four people have fought beside you. None of them stayed. It is not you. Probably.', s => s.allies >= 4],
  ['help', 'Good Neighbor', 'bronze', 'You helped somebody who was losing badly. They will tell it differently.', s => s.helped >= 1],
  ['natural', 'Twenty-One, Allegedly', 'silver', 'Dealt a perfect hand. The dealer is checking your sleeves. You are wearing a hoodie. You are ALL sleeves.', s => s.naturals >= 1],
  ['number', 'Straight Up', 'gold', 'One number. One. Somewhere, a math teacher just sat down.', s => s.numbers >= 1],
  ['busted', 'The House Says Thanks', 'bronze', 'Not one coin left. The chandelier is named after you now.', s => s.busts >= 1],
  ['legend', 'Hand-Forged', 'silver', 'You bought something legendary. With money. Like a grown-up.', s => s.legends >= 1],
  ['mercy', 'Big Softie', 'silver', 'You let one go. It is telling everyone. You are ruining your reputation.', s => s.mercy >= 1],
  ['mercy5', 'Soft as a Dryer Sheet', 'gold', 'Five of them. They have started a group chat about you.', s => s.mercy >= 5],
  ['cold', 'Cold Water Wash', 'bronze', 'It said please. Wow. Okay. Here is some change, we guess.', s => s.cold >= 1],
  ['help5', 'Neighborhood Watch', 'gold', 'Five rescues. People have started falling over near you on purpose.', s => s.helped >= 5],
  ['wizard', 'Wet Floor Sign', 'silver', 'You knew the greatest wizard who ever lived, for about four minutes.', s => s.wizard >= 2],
  ['last', 'The End of the Load', 'platinum', 'You reached floor nine. Something has noticed you are not put away.', (s, g) => g.floor >= 9],
];

export const EPITAPHS = ['Upstairs, your mom checks the clock.', 'You have been folded and put away.', 'The dryer buzzes. Nobody comes.', 'Somewhere, a sock closes its eyes.', 'Your mom will send someone. She always does.'];

// What happens when you go through the basement door. The house before it is in home.js. {name} and {sense} come from the chosen pet.
export const OPENING = [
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

// Plain-language reason for each achievement, shown on its box and in the list of ways to earn more.
export const HOW = {
  help: 'Help somebody win a fight', help5: 'Help 5 people win a fight', natural: 'Get dealt 21 at blackjack', number: 'Land a single number at roulette', busted: 'Lose your last coin in a casino', legend: 'Buy a legendary piece from a smith', mercy: 'Spare somebody who was beaten', mercy5: 'Spare 5 who were beaten', cold: 'Finish somebody who begged', first: 'Defeat your first monster', k10: 'Defeat 10 monsters', k50: 'Defeat 50 monsters', k120: 'Defeat 120 monsters', ward: 'Defeat a mini boss', boss1: 'Defeat a boss', boss5: 'Defeat 5 bosses',
  crit: 'Land 10 critical hits', big: 'Deal 100 damage in one hit', block: 'Guard against a huge hit', block10: 'Guard against 10 huge hits', close: 'Win a fight with less than 10% health left',
  rich: 'Carry 200 gold at once', rich2: 'Carry 800 gold at once', buy: 'Buy something from a shop', sell: 'Sell 10 items', lore: 'Hear one storyteller’s whole story', lore5: 'Hear 5 storytellers’ whole stories',
  chest: 'Open 5 chests', flee: 'Run away from 3 fights', goose: 'Have your pet land a finishing blow', fed: 'Feed your pet 5 pieces of gear', object: 'Have your pet cancel a huge hit', nobed: 'Leave a floor without sleeping at the inn',
  trio: 'Defeat 3 monsters in one turn', skill5: 'Learn 5 skills', epic: 'Equip an Epic or Legendary item', deep: 'Reach floor 5', last: 'Reach floor 9', master: 'Raise a skill to level 5',
  odd: 'Find something an odd item does to a monster', odd8: 'Find 8 things odd items do to monsters', pals: 'Befriend 5 monsters', room: 'Find a secret room', trick: 'Win a boss fight in a secret way', trick4: 'Win 4 boss fights in secret ways', brawl: 'Win a fight against a person', hard: 'Take the scary stairs', game: 'Win a mini game or puzzle', games5: 'Win 5 mini games or puzzles', games10: 'Win 10 mini games or puzzles', perfect: 'Win 3 games with a perfect score', junk: 'Find 6 useless things', ally: 'Have somebody join you', ally4: 'Have 4 people join you', wizard: 'Have a wizard slip',
};

const PAST = { Defeat: 'Defeated', Land: 'Landed', Deal: 'Dealt', Guard: 'Guarded', Win: 'Won', Carry: 'Carried', Buy: 'Bought', Sell: 'Sold', Hear: 'Heard', Open: 'Opened', Run: 'Ran', Have: 'Had', Feed: 'Fed', Leave: 'Left', Help: 'Helped', Spare: 'Spared', Get: 'Got', Lose: 'Lost', Finish: 'Finished', Learn: 'Learned', Equip: 'Equipped', Reach: 'Reached', Raise: 'Raised', Find: 'Found', Befriend: 'Befriended', Take: 'Took' };
/** 'Defeat 10 monsters' -> 'Defeated 10 monsters' */
export const did = id => HOW[id].replace(/^\w+/, w => PAST[w]);

// The Monster Book. One entry per monster, in the voice of whatever is keeping records down here.
export const BESTIARY = {
  // mini bosses
  'The Fabric Softener': 'It says it only wants to take the edge off. It has taken the edge off six people, and the corners. Everything it says smells like a mountain nobody has been to.',
  'The Nutcracker': 'He marches up and down the toy trunk, guarding it from children. He has cracked four thousand walnuts and one piano. He is very proud, and he does not blink, because he can’t.',
  'The Conductor': 'The night train has not stopped since 1961, and neither has he. He will ask to see your ticket. There are no tickets. He knows there are no tickets.',
  'The Boring Machine': 'It digs tunnels. It will also tell you about the tunnels: length, width, kinds of gravel. Nobody has ever heard the end of a sentence. That’s how it gets you.',
  'Bog the Third': 'King of everything that overflows. Bog the First was a leak. Bog the Second was a bigger leak. He wears his crown in the bath, and he is always in the bath.',
  'The Bone Collector': 'He has all two hundred and six, in order, in a nice case. He is looking for a spare set. He thinks yours would look wonderful next to the window.',
  'Mildred, Mostly': 'She stayed for one more cup of tea in 1911. Some of her has since moved on. The rest would like you to sit down, take a hard candy, and never, ever leave.',
  'The Neighborhood Watch': 'It watches. That’s the whole program. It has written down your height, your shoes and the time you got here, and it has told everybody on Maple Court.',
  'The Consultant': 'Nobody remembers hiring it. It wraps around a problem and squeezes until there are two problems. It bills by the minute, and it has been talking since you came in.',
  'Human Resources': 'It’s here to help. It has a form for that. It has a form for the form. Everybody who went into the little office came out smiling, and not one of them has stopped.',
  'The Snooze Button': 'Nine more minutes, it says, in a voice like a warm blanket. People have been lying here for nine more minutes since the invention of clocks.',
  'The Iron Crease': 'It pressed the first fold into the universe, and it has never once been told it did a good job. It is running very hot. Say something nice, or move.',
  'A Much Larger Hole': 'You met the small one. This is its mother. She has heard you were unkind to her son, and she would like you to come a little closer and say it again.',
  // 1
  'Sock Rat': 'It does not eat socks. It wears them, four at a time, and never a matching set. It will go through your pockets while maintaining eye contact. Its mother is very proud.',
  'Lint Lurker': 'Everything you have ever washed left a little of itself behind. This is all of it, together, with feelings. Mostly it wants a hug. The hug is the problem.',
  'Angry Dryer': 'Rated for eighteen pounds of laundry or one medium child. It has been set to High for eleven years and has had time to think about who did that.',
  'Folding Machine': 'Built to fold one shirt every four seconds. Has never met a shirt with bones in it, but is excited to learn. Warranty void if screaming.',
  'The Spin Cycle': 'An enormous eye that has watched your underwear go around since you were born. It knows things. It has opinions about the ones with the dinosaurs.',
  // 2
  'Box Spider': 'Lives in the box marked FRAGILE. Is not fragile. Lays its eggs in the holiday decorations because it, too, believes in the magic of the season.',
  'Paint Can Crab': 'A soft, shy creature that found a hard metal can and decided never to be vulnerable again. We should all be so lucky. The color is called Autumn Regret.',
  'Porcelain Doll': 'Was on the shelf when you went to bed. Was on a different shelf when you woke up. Would like to play. The rules keep changing and you keep losing.',
  'Golem of Old Boxes': 'Eight hundred pounds of things your family might need someday. Contains three fondue sets, a broken lamp, and rage. You are not allowed to throw any of it away.',
  'The Furnace': 'It has kept your family warm for forty winters and not one of you has said thank you. That clanking at night? That was it, asking nicely.',
  // 3
  'Third Rail Slime': 'Every station has a sign that says DO NOT TOUCH. This is what it was talking about. It hums. It is lonely. It would love it if you touched it.',
  'Detergent Pod': 'It looks like candy. It is NOT candy. It has been waiting its whole life for somebody to get that wrong, and it is under a lot of pressure.',
  'Wire Hanger Bird': 'You bought four hangers. Now there are two hundred. This is how. They nest in closets and they have no interest in your coats.',
  'Steam Iron': 'Did you leave it on? You did. You thought about it all the way to the airport. It thought about you too.',
  'Extension Cord': 'Coiled neatly, left alone for one night, and now look at it. Nobody has ever seen it tie the knot. It bites at one end and begs at the other.',
  'Mouse Trap': 'It has never caught a mouse. It has caught eleven thumbs. It keeps score on the underside.',
  'Haunted Lamp': 'Flickers to get attention, then acts as if nothing happened. Whenever it has an idea, a little person lights up over its head.',
  'Tunnel Mole': 'Wears a hard hat and a vest, and nobody has ever asked it a single question. It has dug under every pocket in town.',
  'Platform Mushroom': 'Grows wherever somebody waited too long. Say “excuse me” and it puffs. Say nothing and it puffs. It is mostly puff.',
  'Turnstile': 'It wants one token. You do not have one. You have a sword, an outfit and a goose, and it does not accept any of them.',
  'Shower Cap Jelly': 'It floats up behind you and settles gently on your head. It thinks that is where it goes. The tentacles are a design flaw.',
  'Plunger': 'It has seen things. It has been pushed face first INTO things. Whatever you are about to do to it will not be the worst part of its week.',
  'Bathtub Shark': 'There was never one in the tub. That was the truth, at the time. It has since moved in, and it is very sorry about the timing.',
  'Mourning Crow': 'Attends every funeral and leaves each one with a spoon. It is honestly sad. It also honestly has eighty spoons.',
  'Unstable Urn': 'Great-Uncle Mort had a short temper, and now he is in a jar. Please do not shake him. Please do not LOOK as though you might shake him.',
  'Wallpaper Mummy': 'Wrapped in nine layers of floral print, one for every owner. Peel a strip and there is an older, uglier strip. It is healing. So is the wall.',
  'Lawn Gnome': 'It was facing the other way a second ago. It does not fight much. It stands at the back and believes in everyone, and that is the problem.',
  'Jack, a Lantern': 'Had his brain scooped out with a spoon and a candle put in. He is handling it the way you would expect, which is loudly.',
  'The Grill': 'Somebody’s dad is still standing behind it, in spirit. Do not touch it. Do not suggest gas. Do not ask when the food will be ready.',
  'Angry Stapler': 'It jams on the only page that matters. It has been borrowed without asking four thousand times, and today it is taking itself back.',
  'Lava Crab': 'Walks sideways through melted rock because the front way was too easy. Comes with its own butter. It does not want to talk about the butter.',
  'Paper Shredder': 'Ate a tie once, with the man still in it. He works from home now. It would like your sleeve, please, and then a little more of your sleeve.',
  'Counted Sheep': 'Number 4,012. It has jumped that fence every night of its life, and not one person has ever stayed awake to say well done.',
  'Alarm Clock': 'Goes off in nine minutes. Then nine more. Hit it on the head as hard as you can. Honestly, it expects that.',
  'Night Light': 'It kept the monsters away for six years. Then you said you were too big for it, and it went and met the monsters, and they were really nice.',
  'Origami Crane': 'If you fold a thousand, you get a wish. This is number nine hundred and ninety-nine, and it has figured out what happens to the paper.',
  'A Hole, Small': 'It is not a thing. It is where a thing was. It would like to know what you have got there, and it would like you to lean closer.',
  'Angry Little Moon': 'Not THE moon. A moon. People keep making that mistake, and it has been keeping a list, and the list is about to do something about it.',
  'Commuter Bat': 'Hangs from the handrail because that is what it is FOR. Drinks blood, but only socially, and only before nine in the morning.',
  'Spike Beetle': 'Eats railroad spikes. The reason your floor creaks in one spot is that this fellow is directly below it, chewing, and waiting for you to put on a little weight.',
  'The Raccoon Regent': 'Sovereign of all he can carry. Washes his hands before every meal, which is more than we can say for you. Taxes are collected at night, from the bins.',
  'Mother of Legs': 'Has ten thousand children and remembers every birthday. She has always wanted one more, ideally with a good strong name and only two legs. She can fix the legs.',
  // 4
  'Drain Eel': 'You know that gurgle at the end of a bath? That is him, saying “again.” Slightly electric. Extremely lonely. Has read every shampoo bottle.',
  'Gutter Toad': 'Weighs forty pounds and secretes a mild poison that tastes, reportedly, like pennies and Tuesday. Do not kiss it. It is not a prince. We checked, at some cost.',
  'Hairball': 'Your sister’s. Your cousin’s. Yours. Nineteen years of shedding, braided by the current into a single wet animal that calls everyone “family.”',
  'The Grout Knight': 'Sworn to defend the space between the tiles. Has not been scrubbed since the Crusades and considers bleach to be a war crime.',
  'The Clog': 'It began as one wad of paper towel. Someone said, “It’ll probably be fine.” It has eight arms now. It would like to speak to whoever said that.',
  // 5
  'Restless Relative': 'Technically your great-uncle. Will ask how school is going, whether you are seeing anyone, and for roughly a pint of your life force. Pretend to remember him.',
  'Candle Ghost': 'Died waiting for the power to come back on. Still warm, still flickering, still insisting everybody stay calm. Everybody is on fire.',
  'Coffin Beetle': 'Knocks three times on the lid. It is not an omen, it is manners. If somebody knocks back, that is when we all leave.',
  'The Crypt Knight': 'Buried in his armor by request. Has regretted it every summer since. Fights slowly, sighs loudly, and will absolutely tell you about his knees.',
  'Great-Great-Grandfather': 'Built the house by hand, on a crease in reality, against the advice of the surveyor. Walked uphill to his own funeral. Thinks you have had it easy, and he is about to fix that.',
  // 6
  'Greeter Imp': 'Hi! Welcome to Hell! Do you have a rewards number? He gets paid per smile and has not been told that yours needs to still be attached.',
  'Porch Hound': 'Who is a good boy? Not him. That is the whole reason he is here. He bites in threes because he used to have two more heads and refuses to talk about it.',
  'Tar Slime': 'Made of every road paved with good intentions, warmed to a gentle boil. Will apologize the entire time it is dissolving your shoes.',
  'The Toll Collector': 'Exact change only. Accepts coins, teeth, and childhood memories. If you ask for a receipt, he will cry, because in nine hundred years no one has.',
  'The Welcome Committee': 'Has baked you a casserole. The casserole is also on the committee. There will be name tags, an icebreaker, and an eternity of parking lot conversation.',
  // 7
  'Pitchfork Imp': 'Unionized, fully vested, and strictly nine-to-five. It is currently 4:52, and you are the only thing standing between him and going home.',
  'Flame Serpent': 'Tempted one couple with one apple, one time, and has been typecast ever since. Went to school for dance. Would rather not discuss it. Will burn you instead.',
  'Unpaid Soul': 'Sold itself for concert tickets. The band canceled. It drifts now, clinging to strangers and explaining the refund policy in a very small voice.',
  'Middle Management': 'Does not torture anyone personally. Schedules the torture. Then schedules a meeting to discuss why the torture is behind. You have been added as optional.',
  'The Devil You Know': 'Charming, well dressed, and has your mother’s handwriting on a sticky note in his wallet. It says NICE TRY. He has never been so happy or so afraid.',
  // 8
  'Dream Moth': 'Eats holes in dreams the way ordinary moths eat holes in sweaters. That nightmare where you are late and cannot find the room? It ate the room.',
  'Forgotten Thought': 'You walked into the kitchen and could not remember why. This is why. It has been waiting for you ever since, and it is a little bit upset.',
  'Drifting Eye': 'It is not looking at you. It is looking at the version of you that turned left this morning. That one is doing great. Sorry.',
  'An Unfinished Angel': 'All wings and one eye. The budget ran out before the mercy went in. Says BE NOT AFRAID in a tone that suggests it has read the statistics.',
  'The Sleeper': 'The ether is what it is dreaming, and you are a strange part near the end. It does not want to hurt you. It just wants five more minutes, and you are standing in them.',
  // 9
  'Star Mite': 'Lives in the warm fur of dying suns. Nine hundred degrees, no bigger than a dog, and it wants, with its entire burning heart, to sit on your lap.',
  'Void Eel': 'There is nothing inside it. We do not mean that it is hungry. We mean we sent somebody in to check, and there was nothing, and now there is less.',
  'Very Small God': 'Created one puddle, one ant, and one commandment, which is “Ow.” Demands worship. Will accept a nod. Hits like the end of the world, because for the ant, it was.',
  'The Choir That Watches': 'It sings the note that everything else is an echo of. The song has no words. If you begin to understand the words, sit down and think very hard about soup.',
  'The One Who Folds': 'It was here before down was a direction. It is not angry. It is TIDY. Every lost sock, every lost key, every lost hour of your life is squared away in the dark, corners matched. You are the last thing left out.',
};

// Sound of each floor. root: MIDI note. scale: semitones. lead: motif voice. perc: one letter per eighth note (see audio.js). events: things in the dark.
export const HOME_MUSIC = { root: 60, scale: [0, 2, 4, 5, 7, 9, 11], bpm: 92, lead: 'box', rest: .1, perc: '................', bass: 'warm', events: [], odds: 0 };
export const SAD_MUSIC = { root: 57, scale: [0, 2, 3, 5, 7, 8, 10], bpm: 50, lead: 'box', rest: .3, perc: '................', bass: 'warm', events: [], odds: 0 };
export const DREAD_MUSIC = { root: 45, scale: [0, 1, 3, 6, 7, 8, 11], bpm: 52, lead: 'box', rest: .55, perc: 't.......t.......', bass: 'drone', events: ['creak', 'buzz', 'breath'], odds: .07 };
export const MUSIC = [
  { root: 57, scale: [0, 2, 3, 5, 7, 8, 10], bpm: 84, lead: 'box', rest: .25, perc: 't..r..t.t..r.rt.', bass: 'pulse', events: ['buzz', 'creak', 'drum'], odds: .05 },
  { root: 50, scale: [0, 2, 3, 5, 7, 8, 11], bpm: 66, lead: 'piano', rest: .35, perc: 't.......t..k....', bass: 'drone', events: ['creak', 'knock', 'fire', 'giggle'], odds: .06 },
  { root: 47, scale: [0, 1, 3, 5, 6, 8, 10], bpm: 74, lead: 'pluck', rest: .5, perc: '..s.ss....s..sss', bass: 'drone', events: ['scratch', 'breath', 'knock', 'scuttle'], odds: .08 },
  { root: 48, scale: [0, 2, 3, 6, 7, 8, 11], bpm: 60, lead: 'glass', rest: .4, perc: 'd.....d...d.....', bass: 'drone', events: ['drip', 'gurgle', 'hum', 'drip'], odds: .1 },
  { root: 45, scale: [0, 2, 3, 5, 7, 8, 11], bpm: 58, lead: 'organ', rest: .3, perc: 't...k...t...k.k.', bass: 'organ', events: ['bell', 'rattle', 'whisper'], odds: .06 },
  { root: 53, scale: [0, 2, 4, 6, 7, 9, 10], bpm: 108, lead: 'organ', rest: .3, perc: 't.st.st.t.st.sts', bass: 'walk', events: ['ding', 'chuckle', 'fire'], odds: .05 },
  { root: 40, scale: [0, 1, 4, 5, 7, 8, 10], bpm: 96, lead: 'reed', rest: .4, perc: 't.k.t.kkt.k.tkk.', bass: 'growl', events: ['wail', 'fire', 'clank', 'chuckle'], odds: .08 },
  { root: 57, scale: [0, 2, 4, 6, 7, 9, 11], bpm: 46, lead: 'swell', rest: .35, perc: '................', bass: 'choir', events: ['swell', 'whisper', 'chime', 'breath'], odds: .09 },
  { root: 42, scale: [0, 1, 4, 6, 7, 10, 11], bpm: 50, lead: 'glass', rest: .3, perc: 'h.h.....h.h.....', bass: 'choir', events: ['deep', 'chime', 'swell', 'whisper', 'fold'], odds: .1 },
];

// One theme per boss. riff: bass line. hook: melody on top. turn: where the third bar moves to. cry: how it opens. All in steps of the floor's own scale.
const o = null;
export const BOSS_MUSIC = [
  { bpm: 138, riff: [0, 0, o, 0, 2, 0, o, 4, 0, 0, o, 0, 5, 4, 2, 1], turn: 3, drum: 't.s.x.s.t.t.x.s.', lead: 'box', hook: [7, o, 6, 4, o, 4, 2, o, 4, o, 5, 4, o, 2, 1, o], cry: 'drum' }, // The Spin Cycle: round and round
  { bpm: 116, riff: [0, o, o, 0, o, o, 3, o, 0, o, o, 0, 1, o, 6, o], turn: 5, drum: 't..kx..kt.tkx.k.', lead: 'reed', hook: [0, o, o, 2, o, o, 4, o, 3, o, o, 1, o, o, o, o], cry: 'fire' }, // The Furnace: stoking
  { bpm: 152, riff: [0, 1, 0, o, 0, 1, 3, o, 0, 1, 0, o, 4, 3, 1, o], turn: 1, drum: 'tsssxssststsxsss', lead: 'pluck', hook: [7, 8, 7, o, 4, o, 7, 8, 10, o, 8, 7, o, 4, 3, o], cry: 'scuttle' }, // Mother of Legs: many feet
  { bpm: 104, riff: [0, o, 0, 3, o, o, 0, o, 4, o, 3, o, 0, o, o, o], turn: 2, drum: 't...x..dt.t.x.d.', lead: 'glass', hook: [4, o, o, 3, o, o, 0, o, o, o, 3, o, 4, o, 6, o], cry: 'gurgle' }, // The Clog
  { bpm: 126, riff: [0, o, 4, o, 2, o, 4, o, 0, o, 4, o, 6, o, 4, o], turn: 3, drum: 't.k.x.k.t.k.x.kk', lead: 'organ', hook: [7, 6, 7, o, 4, o, 2, o, 5, 4, 5, o, 2, o, 0, o], cry: 'bell' }, // Great-Great-Grandfather: a haunted waltz in a hurry
  { bpm: 148, riff: [0, o, 2, 4, 0, o, 2, 5, 0, o, 2, 4, 6, 5, 4, 2], turn: 4, drum: 't.stx.stt.stx.ss', lead: 'organ', hook: [4, o, 4, 5, o, 4, o, 2, 4, o, 6, 7, o, o, 4, o], cry: 'chuckle' }, // The Welcome Committee: far too cheerful
  { bpm: 160, riff: [0, 0, 1, 0, 0, 0, 3, 0, 0, 0, 1, 0, 5, 4, 3, 1], turn: 2, drum: 't.txt.x.t.txttxs', lead: 'reed', hook: [7, o, 8, 7, o, 5, 4, o, 7, o, 8, 10, o, o, 8, o], cry: 'wail' }, // The Devil You Know
  { bpm: 92, riff: [0, o, o, o, 4, o, o, o, 6, o, o, o, 4, o, 2, o], turn: 5, drum: 'h...x...h.h.x...', lead: 'glass', hook: [6, o, 4, o, o, o, 2, o, 3, o, o, o, 4, o, o, o], cry: 'swell' }, // The Sleeper: a lullaby with teeth
  { bpm: 132, riff: [0, o, 0, 1, o, 0, 6, o, 0, o, 0, 1, 4, o, 3, o], turn: 1, drum: 'h.tsx.h.t.tsx.xx', lead: 'box', hook: [4, o, 2, o, 0, o, 2, o, 4, o, 4, o, 5, o, 4, o], cry: 'deep' }, // The One Who Folds: it knows the tune your mom hums
];

/** The mini bosses of a floor, in the order of its small dungeons. */
export const minis = F => [F.warden, ...F.more];
