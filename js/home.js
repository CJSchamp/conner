// Your house: the first level. It is the same every time. Only text and positions here; the rules are in engine.js.
// Rooms sit on the same grid as every other floor. The map is [x, y, width, height] rectangles of floor.
export const ROOMS = [
  { c: 1, name: 'Your room', x: 10, y: 1, w: 7, h: 6 },
  { c: 5, name: 'Living room', x: 10, y: 10, w: 7, h: 6 },
  { c: 6, name: 'Kitchen', x: 19, y: 10, w: 7, h: 6 },
];
export const HALLS = [[13, 7, 1, 3], [17, 13, 2, 1]];
export const START = [13, 3], STAIRS = [[13, 8], [13, 9]];
export const JOBS = { pet: 'Pick a pet', class: 'Put on a costume', mom: 'See what Mom wants', down: 'Go down to the basement' };

// t: what it does. pet (needs k), box, door, mom, down, or nothing: then it is just something to look at.
// say: what you find, one line per look. wall: it hangs on the wall.
export const THINGS = {
  frog: { t: 'pet', k: 'frog', x: 10, y: 4 }, fish: { t: 'pet', k: 'fish', x: 16, y: 3 }, goat: { t: 'pet', k: 'goat', x: 15, y: 6 }, goose: { t: 'pet', k: 'goose', x: 11, y: 6 }, vacuum: { t: 'pet', k: 'vacuum', x: 16, y: 5 },
  box: { t: 'box', x: 15, y: 1, name: 'The costume box', pic: ['chest', ['#c04fb0', '#8a2f80', '#ffd166']] },
  door: { t: 'door', x: 13, y: 7, name: 'Your bedroom door', pic: ['doorway', ['#b98a55', '#8a6038', '#ffd166']] },
  bed: { x: 10, y: 1, name: 'Your bed', pic: ['bed'], say: ['Unmade. You are going to make it later. You have been going to make it later since you were four.', 'You look under it. One sock. It looks back, in the way that socks do.', 'It is a very good bed. You will think about it a lot today.'] },
  mirror: { x: 12, y: 0, wall: 1, name: 'Mirror', pic: ['mirrorframe', ['#d9a441', '#8a5a33', '#dff4ff']], say: ['There you are. You practice your brave face. It needs work.', 'You practice again. Better. Now you look like somebody who is about to sneeze, bravely.'] },
  poster: { x: 14, y: 0, wall: 1, name: 'A poster', pic: ['poster', ['#5a4fc0', '#38308a', '#ffd166']], say: ['“ZANDORF THE INEVITABLE. LIVE! ONE NIGHT ONLY!” You have never met anybody who went to this show. You do not remember buying the poster.'] },
  tv: { x: 10, y: 10, name: 'The TV', pic: ['tv', ['#4a3a30', '#2b2320', '#7fe0c3']], say: ['A man on TV is selling a dryer. “It holds SO much,” he says. He says it again, slower, looking right at you.', 'Static. For a second it looks like somebody folding something very, very large.', 'It is a cooking show now. They are making soup. It is fine.'] },
  couch: { x: 12, y: 14, name: 'The couch', pic: ['couch', ['#c96a4a', '#8f452e', '#e58a68']], say: ['You check the cushions. Eleven cents, a cracker, and a button nobody in your family owns.', 'You check again. The button is gone.'] },
  photo: { x: 11, y: 9, wall: 1, name: 'A family photo', pic: ['photo', ['#d9a441', '#8a5a33', '#f4e9d8']], say: ['Your mom, when she was twelve. She is holding a laundry basket. She looks like she just won something, and like she is not going to talk about it.', 'There is something behind her in the photo. It is probably a curtain.'] },
  plant: { x: 16, y: 10, name: 'A plant', pic: ['plant', ['#5b9a4b', '#3a6a30', '#c4703c']], say: ['It is plastic. Your mom waters it anyway. It is doing very well.'] },
  clock: { x: 15, y: 9, wall: 1, name: 'The clock', pic: ['clock', ['#f4f0e6', '#8a5a33', '#1b1420']], say: ['Ten past four. It has been ten past four for a while.', 'Ten past four.'] },
  mom: { t: 'mom', x: 22, y: 13, name: 'Mom', look: ['ponytail', 'human', 'apron'], pal: ['#4a78c0', '#2f5188', '#fff', '#e9b48c', '#8a4a2a'] },
  fridge: { x: 19, y: 10, name: 'The fridge', pic: ['fridge', ['#e8eef0', '#a9b8c0', '#7d8d95']], say: ['There is a drawing of yours on the door. It is you, your mom, and a big dark square. You told her it was the dryer.', 'Inside: milk, half a lemon, and a burrito with your name on it. Not the name you use.', 'The light goes off when you close it. You check three times.'] },
  stove: { x: 24, y: 10, name: 'The stove', pic: ['stove', ['#5a8f8a', '#3b625e', '#e8443a']], say: ['Soup. It smells like every good day you ever had.', 'You are not allowed to touch the soup. The soup knows it.'] },
  table: { x: 24, y: 15, name: 'The kitchen table', pic: ['table', ['#c9925a', '#8a5a33', '#f4e9d8']], say: ['Three plates. There are two of you.', 'You count again. Three plates. “In case,” your mom always says.'] },
  down: { t: 'down', x: 22, y: 9, wall: 1, name: 'The basement door', pic: ['doorway', ['#4a3a4a', '#2b2333', '#ffd166']] },
};
/** What Mom says when you first come in, and what you can ask her after that. */
export const MOM = {
  first: 'There you are! Sweetie, can you run down and get the laundry? It should be done by now.',
  gift: 'And take these. You get weird when you’re hungry.',
  asks: [
    ['By myself?', 'It’s one flight of stairs. You’ll be fine. I did it when I was your age. …I was fine.'],
    ['Can I bring {name}?', '{mom}'],
    ['Can I wear this?', 'To get the laundry? …You know what, yes. Look at you. Very brave.'],
    ['Is there anything I should know?', 'Fold the towels in thirds. And honey? Don’t look behind the dryer.'],
    ['What’s behind the dryer?', 'Lint. …It’s just lint. Go on, before the soup gets cold.'],
  ],
  bye: 'Be quick! Love you!',
};
