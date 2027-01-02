// What each floor looks like up close: things on the walls, things on the ground, and the place behind a fight.
// Nothing here changes the game, and the same tile always gets the same decoration.
// A picture is a list of [x, y, width, height, color] on a 16 by 16 tile. Things on a wall can use the whole tile; the wall's face is the part from 7 down.
const c = (x, y, w, h, k) => [x, y, w, h, k];
const shelf = (y, ...jars) => [c(0, y, 16, 1.2, '#5a3f2c'), c(1, y + 1, 1, 2, '#3f2a1c'), c(14, y + 1, 1, 2, '#3f2a1c'), ...jars.flatMap(([x, h, k, cap = '#fff8']) => [c(x, y - h, 2.6, h, k), c(x, y - h, 2.6, .8, cap), c(x + .3, y - h + 1.6, .6, Math.max(.6, h - 2.4), '#ffffff55')])];
const pipe = (y, k, d) => [c(0, y, 16, 2.6, d), c(0, y, 16, 1.7, k), c(0, y + .3, 16, .5, '#ffffff55'), c(6, y - .6, 2, 3.8, d), c(6, y - .6, 1.5, 3.4, k)];
const web = [c(0, 7, 8, .4, '#ffffff66'), c(0, 7, .4, 7, '#ffffff66'), c(1, 8, 5, .4, '#ffffff44'), c(1, 8, .4, 5, '#ffffff44'), c(2, 9, 3, .4, '#ffffff44'), c(2, 9, .4, 3, '#ffffff44'), c(3, 10, 1, .4, '#ffffff44')];
const poster = (bg, ...on) => [c(3, 7, 10, 8, '#0004'), c(2.6, 6.6, 10, 8, bg), ...on, c(7, 6, 1, 1, '#d8404a')];
const vent = [c(3, 8, 10, 6, '#7d8a94'), c(3.6, 8.6, 8.8, 4.8, '#2b333b'), ...[9.4, 10.8, 12.2].map(y => c(3.8, y, 8.4, .6, '#aeb9c2'))];
export const WALLS = [
  [ // laundry room
    [c(1, 3, 14, 13, '#cfd8dd'), c(1, 3, 14, 2.6, '#9fabb3'), c(2, 3.8, 2, 1, '#7fe0c3'), c(11, 3.7, 3, 1.1, '#34414d'), c(3.5, 6.6, 9, 8.4, '#8d99a3'), c(4.5, 7.6, 7, 6.4, '#26313b'), c(5.5, 10.6, 5, 3, '#4f7fa8'), c(5.5, 10.6, 5, .7, '#bfe6ff'), c(5.3, 8.4, 1.6, .7, '#ffffff88'), c(1, 15, 14, 1, '#7d8a94')],
    shelf(12, [1.5, 4.5, '#e8743a', '#fff'], [5, 3.6, '#4a9ad0', '#fff'], [8.4, 5, '#7fc06a', '#fff'], [12, 3, '#e58bb0', '#fff']), pipe(8, '#b7a07a', '#7a6648'),
    [c(0, 7.4, 16, .4, '#fff8'), c(1.5, 7.4, 3.6, 5, '#e8743a'), c(1.5, 9, 3.6, .8, '#fff8'), c(6.6, 7.4, 3, 6, '#f4e9d8'), c(11, 7.4, 3.8, 4.4, '#6a9ad8'), c(2, 7, .7, 1.2, '#c99a5a'), c(7.6, 7, .7, 1.2, '#c99a5a'), c(12, 7, .7, 1.2, '#c99a5a')],
    poster('#fff4dc', c(4, 8, 7, 1, '#d8404a'), c(4, 9.8, 5.6, .7, '#8a7a6a'), c(4, 11.2, 6.4, .7, '#8a7a6a'), c(4, 12.6, 4, .7, '#8a7a6a')),
  ],
  [ // basement
    [c(1, 8, 8, 8, '#b98a55'), c(1, 8, 8, 1.6, '#d3a56c'), c(4.4, 8, 1.2, 8, '#e6cb98'), c(9, 10.6, 6, 5.4, '#a87a48'), c(9, 10.6, 6, 1.2, '#c4955e'), c(2, 12, 2, 1, '#5a3f28'), c(3, 4, 5, 4, '#9c7040'), c(3, 4, 5, 1, '#bb8c54')],
    [c(2, 2, 12, 6.6, '#2b2018'), c(3, 3, 10, 4.6, '#26406a'), c(8.6, 3.6, 2.6, 2.6, '#fff3c4'), c(7.6, 3, .8, 4.6, '#2b2018'), c(1.4, 8.4, 13.2, 1, '#8a745c')],
    shelf(12, [1.4, 3.4, '#c9574a', '#cfd6dc'], [5.4, 3.4, '#4a78c0', '#cfd6dc'], [9.4, 3.4, '#e0b13a', '#cfd6dc'], [12.6, 5, '#3f4a52', '#8a9aa6']), pipe(8.6, '#a86a42', '#6e4227'),
    [c(3, 6, 10, 9, '#6b747c'), c(3.7, 6.7, 8.6, 7.6, '#8a949c'), ...[0, 1, 2].flatMap(i => [c(4.8 + i * 2.6, 8, 1.4, 2.4, '#2b333b'), c(4.8 + i * 2.6, i % 2 ? 9.4 : 8, 1.4, 1, i === 1 ? '#ff5a4e' : '#7fe0a0')]), c(4.6, 12, 6.6, .8, '#5a646c')],
    [c(1, 7.4, 14, 1, '#5a4030'), ...[[2, 6, '#8a949c'], [5.4, 7, '#c9574a'], [9, 5, '#d6a84a'], [12.6, 6.6, '#8a949c']].flatMap(([x, h, k]) => [c(x, 8, .8, h * .6, '#7a5a3c'), c(x - .7, 8 + h * .6, 2.2, h * .35, k)])], web,
  ],
  [ // the underground
    [c(0, 8, 16, 7, '#f4efe0'), c(0, 8, 16, 1.2, '#2f6f8a'), c(0, 13.8, 16, 1.2, '#2f6f8a'), c(2, 10, 12, 3, '#1f4a5f'), c(3, 10.8, 1.4, 1.4, '#fff'), c(5, 10.8, 3, 1.4, '#fff'), c(9, 10.8, 4, 1.4, '#fff')],
    [c(1, 6.6, 14, 9, '#4a5560'), c(1.8, 7.4, 12.4, 7.4, '#f4e9d0'), c(3, 9, 9, .9, '#d8404a'), c(4, 11, 7, .9, '#3f7fb0'), c(6, 8, .9, 5.6, '#4a9a6c'), c(3, 8.7, 1.4, 1.4, '#fff'), c(10.6, 8.7, 1.4, 1.4, '#fff'), c(6, 10.8, 1.2, 1.2, '#fff')],
    poster('#ffe9a8', c(4, 8, 7, 3, '#c0506a'), c(6.4, 11, 2, 2.4, '#fff')), vent, web, pipe(9, '#9aa3ab', '#5e666e'),
    [c(4, 10, 8, 6, '#1a0f14'), c(5, 9, 6, 1, '#1a0f14'), c(5.6, 12, 1, 1, '#ffd166'), c(8.6, 12, 1, 1, '#ffd166'), c(3, 15, 10, 1, '#5a3840')],
  ],
  [ // drains
    [c(2.6, 6, 11, 10, '#5e6e6a'), c(3.6, 7, 9, 9, '#16302f'), ...[5, 7.4, 9.8].map(x => c(x, 7, .8, 9, '#8fa39d')), c(3.6, 14.4, 9, 1.6, '#4f9a9a'), c(3.6, 14.4, 9, .5, '#a8e0dc')],
    [...pipe(7.6, '#7f9a8a', '#46594e'), c(10, 9, 3, 7, '#46594e'), c(10, 9, 2.2, 7, '#7f9a8a'), c(10.4, 9, .5, 7, '#ffffff55')],
    [c(0, 7, 16, 1.6, '#5f8f3f'), ...[[1, 4], [4, 2], [6, 5], [9, 3], [12, 6], [14, 2]].map(([x, h]) => c(x, 8.4, 1.4, h, '#5f8f3f')), c(6.4, 8.4, .5, 4, '#8fc05f'), c(12.4, 8.4, .5, 5, '#8fc05f')],
    [c(5, 7, 6, 6, '#8a4a2a'), c(6, 8, 4, 4, '#c4703c'), c(7.4, 6.4, 1.2, 7.2, '#8a4a2a'), c(4.4, 9.4, 7.2, 1.2, '#8a4a2a'), c(7, 9, 2, 2, '#e0a070')],
    poster('#ffd166', c(7, 7.6, 1.6, 3.6, '#2b2018'), c(7, 12, 1.6, 1.4, '#2b2018')), pipe(10, '#5f7f8f', '#36505c'),
  ],
  [ // bone cellar
    [c(3, 5.6, 10, 10.4, '#3f3a2c'), c(4, 6.6, 8, 9.4, '#1f1c14'), c(5.4, 8.6, 5.2, 4, '#efe9d8'), c(6, 12.4, 4, 1.4, '#efe9d8'), c(6.2, 10, 1.4, 1.5, '#1f1c14'), c(8.6, 10, 1.4, 1.5, '#1f1c14'), c(7.6, 11.4, .8, .8, '#1f1c14'), c(7, 13, .4, .8, '#8a8468'), c(8.6, 13, .4, .8, '#8a8468'), c(4, 14.4, 8, 1.6, '#6b654e')],
    [c(5, 12, 6, 1, '#8a7a4a'), c(7.4, 13, 1.2, 2, '#8a7a4a'), c(5.4, 8.6, 1.6, 3.4, '#f4ead0'), c(9, 9.6, 1.6, 2.4, '#f4ead0'), c(5.8, 7, .8, 1.6, '#ffb03c'), c(9.4, 8, .8, 1.6, '#ffb03c'), c(6, 7.4, .4, .8, '#fff3c4'), c(9.6, 8.4, .4, .8, '#fff3c4')],
    [c(2, 6, 12, 9.4, '#8a6a2a'), c(3, 7, 10, 7.4, '#2b2618'), c(6, 8, 4, 4, '#cbb48a'), c(5, 12, 6, 2.4, '#4a3a5a'), c(6.8, 9.6, .8, .8, '#1b1420'), c(8.6, 9.6, .8, .8, '#1b1420'), c(6, 11.2, 4, 1.4, '#efe9d8')],
    shelf(12.4, [1.6, 4, '#7a5a8a', '#d8cfb4'], [6.4, 5, '#4a6a5a', '#d8cfb4'], [11.4, 4, '#8a4a3a', '#d8cfb4']), web,
    [c(3, 9.6, 10, 1.2, '#efe9d8'), c(2.4, 8.8, 1.6, 1.4, '#efe9d8'), c(2.4, 10.2, 1.6, 1.4, '#efe9d8'), c(12, 8.8, 1.6, 1.4, '#efe9d8'), c(12, 10.2, 1.6, 1.4, '#efe9d8')],
  ],
  [ // the porch
    [c(2, 4.6, 12, 10.6, '#4a2418'), c(3, 5.6, 10, 8.6, '#ff8a3c'), c(3, 10, 10, 4.2, '#ffd166'), c(7.6, 5.6, .8, 8.6, '#4a2418'), c(3, 9.6, 10, .8, '#4a2418'), c(1.4, 14.6, 13.2, 1.2, '#7a3a24')],
    [c(7.6, 5, .8, 2, '#2b1a14'), c(5.6, 7, 4.8, 1, '#2b1a14'), c(6, 8, 4, 4.6, '#ffcf6a'), c(7, 9, 2, 2.6, '#fff3c4'), c(5.6, 12.6, 4.8, 1, '#2b1a14')],
    poster('#f4e3c0', c(4, 8, 6.8, 1.4, '#c0442c'), c(4.6, 10.2, 5.6, .8, '#7a4a35'), c(4, 11.8, 6.8, 1.4, '#c0442c')),
    [c(3, 13, 10, 3, '#8a4a2a'), c(3, 13, 10, 1, '#b5663c'), c(4, 9, 1, 4, '#3f7a3a'), c(6, 8, 1, 5, '#4f9a4a'), c(9, 8.6, 1, 4.4, '#3f7a3a'), c(11, 9.6, 1, 3.4, '#4f9a4a'), c(5.4, 7, 2, 2, '#ff5a4e'), c(8.6, 7.6, 2, 2, '#ffb03c'), c(3.4, 8.4, 2, 1.6, '#ffb03c')],
    [c(2, 7, 12, .8, '#5a2c1a'), ...[[3, 5], [5.4, 6.4], [7.8, 7], [10.2, 6], [12.4, 4.6]].flatMap(([x, h]) => [c(x + .3, 7.8, .3, 1, '#d8b08a'), c(x, 8.8, 1, h - 1.6, '#cfd6dc'), c(x, 8.8, .4, h - 1.6, '#fff')])], web,
  ],
  [ // hell, proper
    [c(3, 5, 10, 11, '#4a4450'), c(3.5, 5.5, 9, 3, '#6b6474'), c(3.5, 9, 9, 3, '#6b6474'), c(3.5, 12.5, 9, 3, '#6b6474'), ...[6.6, 10.1, 13.6].flatMap(y => [c(6.6, y, 2.8, .9, '#cfd6dc'), c(4.2, y - .4, 1.6, 1.2, '#fff4dc')]), c(11, 11.6, 2, 2, '#fff4dc')],
    poster('#2b2333', c(4, 8, 6.8, 3.2, '#ff8a3c'), c(5, 9.4, 1.6, 1.8, '#ffd166'), c(7.6, 9, 1.6, 2.2, '#ffd166'), c(4, 12.2, 6.8, .8, '#fff')),
    [...[2, 7.4, 12.6].flatMap((x, i) => Array.from({ length: 3 + i % 2 }, (_, j) => [c(x, 6.6 + j * 2.2, 1.4, 1.8, '#8a8494'), c(x + .4, 7 + j * 2.2, .6, 1, '#5a1019')]).flat())],
    [c(5, 6, 6, 6, '#e8e2d4'), c(5.6, 6.6, 4.8, 4.8, '#fff'), c(7.7, 7.2, .6, 2.2, '#1b1420'), c(7.7, 9, 2, .6, '#d8334a'), c(6, 12.8, 4, .8, '#ffffff44')],
    [c(4, 11.4, 8, 4.6, '#2b1a1a'), c(3, 10.6, 10, 1.2, '#4a2a2a'), c(5, 7, 2, 3.8, '#ff7a2c'), c(7.4, 5.6, 2, 5.2, '#ffb03c'), c(9.6, 7.4, 1.6, 3.4, '#ff7a2c'), c(7.8, 7.6, 1, 3, '#fff3c4')], vent,
  ],
  [ // the ether
    [c(3, 4, 10, 12, '#ffffff'), c(4, 5, 8, 11, '#bcd4ee'), c(5, 6, 6, 10, '#dceafa'), c(4, 4, 8, 1, '#ffe9a8'), c(8.6, 8, 2, 2, '#fff8dc')],
    [c(2, 9, 12, 4, '#ffffffcc'), c(4, 7.4, 5, 3, '#ffffffcc'), c(8, 8, 4, 3, '#ffffffcc'), c(3, 12.4, 10, .8, '#a8c4e4')],
    [c(6, 6.4, 5, 7, '#ffe9a8'), c(8, 6.4, 4, 5, '#5b82a6'), c(12.4, 12, 1, 1, '#fff'), c(3, 8, 1, 1, '#fff'), c(4, 13, .7, .7, '#fff')],
    [c(7.7, 5, .5, 3, '#ffffffaa'), c(5, 8, 6, 1, '#f0c8e8'), c(4, 9, 8, 4, '#f0c8e8'), c(5, 13, 1, 2, '#f0c8e8'), c(8, 13, 1, 2.6, '#f0c8e8'), c(10.4, 13, 1, 1.6, '#f0c8e8'), c(6, 10, 1, 1, '#7a6a9a'), c(9, 10, 1, 1, '#7a6a9a')],
  ],
  [ // the fold
    [c(1, 5, 14, 1, '#6a5fc0'), c(2, 6, 12, 9.4, '#e8e2f8'), c(4, 6, .7, 9.4, '#b9b0dc'), c(8, 6, .7, 9.4, '#b9b0dc'), c(11.6, 6, .7, 9.4, '#b9b0dc'), c(2, 13, 12, 1, '#ffd9f0'), c(3, 15.4, 3, .6, '#e8e2f8')],
    [c(3, 7, 1.2, 1.2, '#ffe9a8'), c(7, 10, 1.2, 1.2, '#ffe9a8'), c(11, 7.6, 1.2, 1.2, '#ffe9a8'), c(12.4, 13, 1.2, 1.2, '#ffe9a8'), ...[[4, 8], [5, 9], [6, 9.6], [8.4, 10], [9.4, 9], [10.2, 8.4], [11.6, 9.6], [12, 11.4]].map(([x, y]) => c(x, y, .6, .6, '#9ff3e4aa'))],
    [c(5, 6.6, 6, 8, '#d0a02c'), c(4, 7.6, 8, 6, '#d0a02c'), c(5, 7.4, 6, 6, '#ffe07a'), c(6, 8.6, 1.4, 1.4, '#7a5a1a'), c(8.6, 8.6, 1.4, 1.4, '#7a5a1a'), c(6, 11, 1.4, 1.4, '#7a5a1a'), c(8.6, 11, 1.4, 1.4, '#7a5a1a')],
    [c(4, 5.6, 8, 10.4, '#120f38'), c(5, 6.6, 6, 9.4, '#7fe0c3'), c(6, 8, 4, 8, '#c9fff0'), c(9, 11.4, .8, .8, '#120f38')],
  ],
];
/* On the ground: flat, so nobody mistakes it for something to pick up. */
const crack = k => [c(3, 4, 4, .8, k), c(6.4, 4.6, .8, 3, k), c(7, 7, 4, .8, k), c(10.4, 7.6, .8, 4, k), c(4, 8, 2.6, .7, k)], blot = (k, l) => [c(3, 6, 10, 5, k), c(5, 4.6, 6, 8, k), c(5, 6.2, 3, .9, l)], bone = [c(4, 7.4, 7, 1.4, '#efe6cc'), c(3, 6.4, 1.8, 1.6, '#efe6cc'), c(3, 8.2, 1.8, 1.6, '#efe6cc'), c(10.4, 6.4, 1.8, 1.6, '#efe6cc'), c(10.4, 8.2, 1.8, 1.6, '#efe6cc'), c(4, 9.6, 7, .5, '#0003')];
const grate = (k, d) => [c(3, 3, 10, 10, k), c(4, 4, 8, 8, d), ...[5.6, 8, 10.4].map(y => c(4, y, 8, .9, k))];
export const GROUND = [
  [blot('#8fc3d8aa', '#ffffffbb'), grate('#9fabb3', '#3a4a55'), [c(5, 5, 3, 4.6, '#e8743a'), c(5, 8.6, 6, 2.6, '#e8743a'), c(5, 5, 3, 1, '#fff'), c(10, 8.6, 1.4, 2.6, '#fff')], [c(4, 6, 2, 2, '#ffffffaa'), c(8, 4.6, 1.4, 1.4, '#ffffffaa'), c(9, 9, 2.6, 2.6, '#ffffffaa'), c(5.4, 10.6, 1.2, 1.2, '#ffffffaa'), c(9.6, 9.6, .7, .7, '#8fc3d8')], [c(3, 9, 9, 3, '#b9b4c9aa'), c(5, 8, 4, 2, '#d3cee0aa')]],
  [crack('#6f675a88'), blot('#4a403688', '#8a7f7044'), grate('#7d7568', '#2f2822'), [c(4, 5, 8, 6, '#c9a06a88'), c(4, 7.6, 8, .7, '#8a643c88')], [c(4, 6, 2.4, .7, '#cfd6dc'), c(8, 9, 2.4, .7, '#cfd6dc'), c(10, 5, .7, 2, '#cfd6dc')]],
  [[c(4, 5, 4.4, 2.4, '#f4e9d0'), c(4.6, 5.8, 3, .5, '#8a7a7a'), c(8, 9, 3, 1.8, '#f2d24a')], blot('#3f4a4f66', '#ffffff33'), [c(0, 3, 16, 1.2, '#8a8f94'), c(0, 11, 16, 1.2, '#8a8f94'), c(2, 2, 2, 11, '#5a423055'), c(7, 2, 2, 11, '#5a423055'), c(12, 2, 2, 11, '#5a423055')], crack('#5a5a5577')],
  [blot('#4f9a9a99', '#c8f0ec'), blot('#3f7f8a99', '#c8f0ec'), grate('#6f8a80', '#16302f'), [c(2, 11, 6, 3, '#6f9a4a99'), c(4, 9.6, 5, 3, '#7fae57aa'), c(9, 12, 3, 1.6, '#6f9a4a99')], crack('#5a7a6a88')],
  [bone, crack('#8a806688'), [c(6, 6, 4, 3.4, '#efe6cc'), c(6.6, 9, 2.8, 1.2, '#efe6cc'), c(6.7, 7.4, 1, 1, '#3f3a2c'), c(8.4, 7.4, 1, 1, '#3f3a2c')], [c(2, 2, 12, .5, '#8a806688'), c(2, 13, 12, .5, '#8a806688'), c(2, 2, .5, 11, '#8a806688'), c(13.5, 2, .5, 11.5, '#8a806688')], [c(5, 9, 5, 2, '#f4ead0aa'), c(6.6, 7.6, 1.6, 2, '#f4ead0')]],
  [[c(2, 5, 12, 7, '#8a5a34aa'), c(3, 6, 10, 5, '#a8703faa'), c(5, 8, 6, .9, '#4a2a1a')], crack('#7a3a22aa'), [c(4, 6, 1, 1, '#ffb03c'), c(9, 9, 1, 1, '#ff7a2c'), c(6.6, 11, .8, .8, '#ffd166'), c(11, 5, .8, .8, '#ff7a2c')], [c(4, 8, 3, 1.4, '#c0642c'), c(8, 6, 3, 1.4, '#d8903c'), c(7, 10.6, 2.6, 1.2, '#a8502a')]],
  [crack('#ff7a2c'), crack('#ffb03c'), [c(4, 4, 7, 8, '#f4ead0cc'), c(5, 6, 5, .6, '#8a7a7a'), c(5, 7.6, 5, .6, '#8a7a7a'), c(5, 9.2, 3, .6, '#d8334a')], blot('#3a1a1e99', '#7a3a3a88'), [c(3, 7, 10, 2, '#4a2a2a77'), c(5, 5, 6, 6, '#4a2a2a55')]],
  [[c(3, 8, 10, 3, '#ffffffaa'), c(5, 6.4, 5, 3, '#ffffffcc')], [c(7.6, 5, .9, 6, '#ffe9a8'), c(5, 7.6, 6, .9, '#ffe9a8'), c(7.2, 7.2, 1.7, 1.7, '#fff')], [c(3, 4, 4, 1, '#f0c8e888'), c(6, 5, 5, 1, '#f0c8e888'), c(9, 6, 4, 1, '#f0c8e888')], [c(5, 6, 5, 1.4, '#ffffff'), c(6, 7.4, 3, .8, '#d0dcec')]],
  [[c(7.6, 4, .8, 8, '#9ff3e4aa'), c(4, 7.6, 8, .8, '#9ff3e4aa')], [c(0, 7.6, 16, .5, '#8a84d8aa'), c(7.6, 0, .5, 16, '#8a84d8aa')], [c(4, 5, 1, 1, '#ffe9a8'), c(10, 8, 1.4, 1.4, '#ffe9a8'), c(6, 11, .8, .8, '#fff')], [c(4, 5, 8, 6, '#ffd9f055'), c(4, 7.6, 8, .7, '#ffd9f0aa'), c(5, 5, 6, .7, '#ffd9f0aa')]],
];
/* How the floor itself is laid: tiles, slabs, boards or nothing at all. */
const LAID = ['tile', 'slab', 'slab', 'brick', 'slab', 'board', 'carpet', 'soft', 'soft'];
const mix = (x, y, s) => { let h = Math.imul(x + 11, 374761393) ^ Math.imul(y + 7, 668265263) ^ Math.imul(s + 3, 2147483647); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 2 ** 32; };
const put = (R, x, y, l) => { for (const [a, b, w, h, k] of l) R(x + a / 16, y + b / 16, w / 16, h / 16, k); };

/** One tile of ground. open(dx, dy): is there ground there? plain: no clutter (somebody is standing on it, or it is a rug). */
export function ground(R, floor, x, y, open, plain, now) {
  const f = floor - 1, l = LAID[f], a = '#00000016', b = '#ffffff1c';
  if (l === 'tile') { R(x, y, 1, 1 / 24, '#ffffff66'); R(x, y, 1 / 24, 1, '#ffffff55'); R(x, y + .96, 1, .04, a); R(x + .96, y, .04, 1, a); }
  else if (l === 'slab') { R(x, y + .96, 1, .04, '#0000001f'); R(x + .96, y, .04, 1, '#0000001f'); R(x, y, 1, .03, b); if (mix(x, y, 5) < .4) R(x + .1 + mix(x, y, 6) * .6, y + .2 + mix(x, y, 7) * .5, .16, .06, a); }
  else if (l === 'board') { for (const i of [0, 1, 2]) { R(x, y + (i + 1) / 3 - .03, 1, .04, '#00000026'); R(x, y + i / 3, 1, .025, b); const s = mix(x, y, 20 + i); if (s < .45) { R(x + s * 2, y + i / 3, .035, .33, '#0000002c'); R(x + s * 2 - .07, y + i / 3 + .08, .04, .04, '#0000004a'); R(x + s * 2 + .08, y + i / 3 + .08, .04, .04, '#0000004a'); } else if (s > .75) R(x + (s - .75) * 2.4, y + i / 3 + .13, .34, .03, a); } }
  else if (l === 'brick') { for (const i of [0, 1]) { R(x, y + i / 2 + .46, 1, .04, '#00000024'); R(x + (i ? .5 : 0), y + i / 2, .04, .5, '#00000024'); R(x, y + i / 2, 1, .025, b); } }
  else if (l === 'carpet') { for (const [p, q] of [[.1, .15], [.6, .4], [.3, .7], [.8, .85]]) R(x + p, y + q, .07, .07, '#00000022'); R(x + .46, y + .46, .1, .1, '#ffb03c22'); }
  else { const s = mix(x, y, 9); R(x + s * .6, y + mix(x, y, 10) * .8, .34, .06, b); if (f === 8 && s > .8) R(x + s * .5, y + s * .4, .06, .06, Math.sin(now * 2 + x * 3 + y) > 0 ? '#ffe9a8' : '#ffe9a866'); }
  if (!plain && mix(x, y, 1) < .1) { const s = GROUND[f]; put(R, x, y, s[Math.floor(mix(x, y, 2) * s.length)]); }
  if (f === 3 && !plain && mix(x, y, 1) < .13 && Math.floor(mix(x, y, 2) * 5) < 2) { const p = (now * .5 + mix(x, y, 3)) % 1; R(x + .5 - p * .2, y + .5 - p * .06, p * .4, .035, `rgba(255,255,255,${(.7 * (1 - p)).toFixed(2)})`); }
  shade(R, x, y, open);
}
/** A room gets darker toward its walls. */
export function shade(R, x, y, open) {
  if (!open(0, -1)) { R(x, y, 1, .1, '#0000003a'); R(x, y + .1, 1, .12, '#0000001e'); } if (!open(-1, 0)) { R(x, y, .07, 1, '#00000030'); R(x + .07, y, .08, 1, '#00000018'); } if (!open(1, 0)) R(x + .92, y, .08, 1, '#0000001c'); if (!open(0, 1)) R(x, y + .93, 1, .07, '#00000018');
}
const TOPS = ['tile', 'stone', 'tile', 'stone', 'stone', 'wood', 'stone', 'soft', 'soft'];
/** The top of a wall, seen from above. */
export function wallTop(R, floor, x, y, open) {
  const k = TOPS[floor - 1], s = mix(x, y, 4); if (k === 'tile') { R(x, y + .48, 1, .03, '#00000022'); R(x + .48, y, .03, .5, '#00000022'); R(x + .98, y + .5, .03, .5, '#00000022'); } else if (k === 'stone') { R(x, y + .5, 1, .04, '#0000002a'); R(x + (s < .5 ? .3 : .6), y, .04, .5, '#0000002a'); R(x + (s < .5 ? .75 : .15), y + .5, .04, .5, '#0000002a'); if (s > .6) R(x + .2, y + .14, .24, .06, '#ffffff18'); } else if (k === 'wood') { for (const i of [.24, .5, .76]) R(x + i, y, .035, 1, '#00000026'); R(x + s * .8, y + .3, .08, .08, '#00000030'); } else if (s > .5) R(x + s * .6, y + .3, .3, .07, '#ffffff22');
  for (const [a, b, p, q, w, h] of [[-1, 0, 0, 0, .06, 1], [1, 0, .94, 0, .06, 1], [0, -1, 0, 0, 1, .06]]) if (open(a, b)) R(x + p, y + q, w, h, '#ffffff2e');
}
/** The front of a wall, above a piece of floor. bare: leave it alone. */
export function wallFace(R, floor, x, y, bare) {
  const k = TOPS[floor - 1]; if (k === 'tile') { for (const i of [.25, .5, .75]) R(x + i, y + .44, .025, .56, '#00000026'); for (const i of [.62, .81]) R(x, y + i, 1, .025, '#00000026'); R(x, y + .46, 1, .05, '#ffffff22'); } else if (k === 'stone') { for (const [q, o] of [[.6, .3], [.8, .7]]) { R(x, y + q, 1, .03, '#00000033'); R(x + o, y + q, .03, .2, '#00000033'); } R(x + .6, y + .44, .03, .16, '#00000033'); } else if (k === 'wood') for (const i of [.2, .45, .7, .95]) { R(x + i, y + .42, .035, .58, '#00000033'); R(x + i + .035, y + .42, .025, .58, '#ffffff14'); }
  R(x, y + .93, 1, .07, '#00000040'); // skirting
  if (!bare && mix(x, y, 12) < .42) { const s = WALLS[floor - 1]; put(R, x, y, s[Math.floor(mix(x, y, 13) * s.length)]); return true; }
}
/** The place behind a fight, as a picture. */
const backs = {};
export function backdrop(F, floor) {
  if (backs[floor]) return backs[floor]; const S = 24, w = 192, h = 176, el = document.createElement('canvas'), x = el.getContext('2d'); el.width = w; el.height = h; const R = (a, b, p, q, k) => { x.fillStyle = k; x.fillRect(Math.round(a * S), Math.round(b * S), Math.max(1, Math.round(p * S)), Math.max(1, Math.round(q * S))); }, line = h * .56 / S;
  R(0, 0, 9, 9, F.wall); for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) wallTop(R, floor, i, j - .3, () => false);
  const s = WALLS[floor - 1], g = x.createLinearGradient(0, 0, 0, line * S); g.addColorStop(0, '#120a1ccc'); g.addColorStop(1, '#120a1c22'); x.fillStyle = g; x.fillRect(0, 0, w, line * S);
  R(0, line - .72, 9, .72, F.face); R(0, line - .76, 9, .06, '#ffffff33'); [0, 1.75, 4.1, 6.1].forEach((a, i) => { x.save(); x.translate(a * S + 3, (line - 1.62) * S); x.scale(1.6, 1.6); put(R, 0, 0, s[(i + floor) % s.length]); x.restore(); }); R(0, line - .07, 9, .07, '#00000055');
  for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { R(i, line + j, 1, 1, (i + j) % 2 ? F.tile : F.alt); x.save(); x.translate(-40 * S, line * S); ground(R, floor, i + 40, j, () => true, false, 1); x.restore(); }
  const d = x.createLinearGradient(0, line * S, 0, h); d.addColorStop(0, '#00000055'); d.addColorStop(.25, '#00000000'); d.addColorStop(1, '#00000033'); x.fillStyle = d; x.fillRect(0, line * S, w, h); return backs[floor] = el.toDataURL();
}

/* ---------- your house ---------- */
/** Colors for each room, by its number on the map: your room, the living room and the kitchen. */
export const HOUSE = { 1: { wall: '#5f7fb0', face: '#7f9fd0', tile: '#c99a68', alt: '#c39462', trim: '#f4ead8' }, 5: { wall: '#a8744e', face: '#d9a878', tile: '#b98556', alt: '#b37f50', trim: '#fff4dc' }, 6: { wall: '#c99a4a', face: '#f2c078', tile: '#f4e9d8', alt: '#d9826a', trim: '#fff' } };
const RUGS = { 1: { x: 12, y: 3, w: 3, h: 2, a: '#e8745a', b: '#ffd166' }, 5: { x: 11, y: 12, w: 5, h: 3, a: '#5a8f8a', b: '#f4e9d8' } };
export function houseFloor(R, room, x, y, open, stair) {
  const h = HOUSE[room] || HOUSE[5]; if (stair) { for (let i = 0; i < 4; i++) { R(x, y + i / 4, 1, .25, ['#b98a55', '#a87a48', '#98693c', '#875c33'][i]); R(x, y + i / 4, 1, .04, '#e0b57c'); } R(x, y, .08, 1, '#5a3f28'); R(x + .92, y, .08, 1, '#5a3f28'); return; }
  R(x, y, 1, 1, (x + y) % 2 ? h.tile : h.alt); if (room === 6) { R(x, y, 1, .03, '#ffffff55'); R(x, y, .03, 1, '#ffffff44'); } else ground(R, 6, x, y, open, true, 0);
  const q = RUGS[room]; if (q && x >= q.x && y >= q.y && x < q.x + q.w && y < q.y + q.h) { const l = x === q.x, t = y === q.y, r = x === q.x + q.w - 1, b = y === q.y + q.h - 1; R(x, y, 1, 1, q.a); if (t) R(x, y + .12, 1, .08, q.b); if (b) R(x, y + .8, 1, .08, q.b); if (l) { R(x + .12, y, .08, 1, q.b); for (let i = 0; i < 5; i++) R(x - .08, y + .06 + i * .2, .1, .08, q.b); } if (r) { R(x + .8, y, .08, 1, q.b); for (let i = 0; i < 5; i++) R(x + 1, y + .06 + i * .2, .08, .08, q.b); } R(x + .42, y + .42, .16, .16, q.b + '99'); }
  if (room === 6 && !open(0, -1)) R(x, y, 1, .12, '#0000002a');
}
/** Seen from above, and from the front when there is a room below it. */
export function houseWall(R, room, x, y, front) {
  const h = HOUSE[room] || HOUSE[5]; R(x, y, 1, 1, h.wall); R(x, y, 1, .06, '#ffffff22'); if (!front) return;
  R(x, y + .3, 1, .7, h.face); if (room === 1) { R(x + .2, y + .42, .1, .1, '#fff6'); R(x + .7, y + .6, .1, .1, '#fff6'); } else if (room === 5) for (const i of [.1, .43, .76]) R(x + i, y + .3, .12, .7, '#ffffff22'); else { for (const i of [.33, .66]) R(x + i, y + .3, .03, .7, '#ffffff55'); for (const i of [.53, .76]) R(x, y + i, 1, .03, '#ffffff55'); }
  R(x, y + .27, 1, .06, h.trim); R(x, y + .9, 1, .1, h.trim); R(x, y + .97, 1, .03, '#0004');
  if (room === 6 && x === 20) { R(x + .05, y - .08, 1.3, .84, '#7a4a35'); R(x + .13, y, 1.14, .68, '#8fd0f0'); R(x + .13, y + .48, 1.14, .2, '#7fc06a'); R(x + .9, y + .06, .2, .2, '#fff3c4'); R(x + .66, y, .07, .68, '#7a4a35'); R(x + .02, y - .1, .2, .8, '#d8574a'); R(x + 1.17, y - .1, .2, .8, '#d8574a'); }
}

/* ---------- towns ---------- */
/** How each town is paved: two colors and a pattern. */
const PAVED = { tile: ['#dfe9e2', '#cfe0dc', '#8fb5b0'], plank: ['#c79c68', '#bd925e', '#8a6238'], metro: ['#d8cdb4', '#cec2a6', '#9a8c6c'], cobble: ['#b0a68c', '#a69b80', '#756b54'], brick: ['#c98a62', '#bf8058', '#8a5236'], cloud: ['#f4f1fb', '#eae6f6', '#c8bfe4'], star: ['#4a4592', '#433e88', '#8a84d8'] };
export function paved(R, look, x, y, now) {
  const [a, b, d] = PAVED[look], m = mix(x, y, 31); R(x, y, 1, 1, (x + y) % 2 ? a : b);
  if (look === 'tile' || look === 'metro') { R(x, y + .96, 1, .04, d + '88'); R(x + .96, y, .04, 1, d + '88'); if ((x + 2 * y) % 5 === 0) R(x + .36, y + .36, .26, .26, d + (look === 'tile' ? '77' : '55')); }
  else if (look === 'plank') for (const i of [0, 1, 2]) { R(x, y + (i + 1) / 3 - .03, 1, .035, d + '99'); if ((x + i * 2 + y) % 4 === 0) R(x, y + i / 3, .035, .33, d + '99'); }
  else if (look === 'cobble') { for (const [p, q, w, h] of [[.04, .06, .42, .36], [.52, .04, .42, .44], [.06, .5, .5, .42], [.62, .56, .32, .36]]) { R(x + p, y + q, w, h, m > .5 ? '#ffffff1c' : '#ffffff10'); R(x + p, y + q + h, w, .05, d + 'aa'); } }
  else if (look === 'brick') for (const i of [0, 1, 2, 3]) { R(x, y + i / 4 + .22, 1, .03, d + '99'); R(x + (i % 2 ? .25 : .75), y + i / 4, .03, .24, d + '99'); }
  else if (look === 'cloud') { if (m > .6) R(x + m * .4, y + .3, .4, .08, '#ffffff'); if (m < .2) R(x + m, y + .7, .5, .07, d + '77'); }
  else if (m > .8) R(x + m * .6, y + m * .5, .08, .08, Math.sin(now * 2 + x * 3 + y) > 0 ? '#ffe9a8' : '#ffe9a877'); else if (m < .25) R(x, y + .48, 1, .03, d + '44');
}
/** Water and worse. open(dx, dy): is it dry there? */
const PONDS = { suds: ['#7ec8e3', '#a8def0', '#ffffff'], paint: ['#5a8fc9', '#c9574a', '#ffd166'], mud: ['#5f5040', '#786650', '#8fae6a'], water: ['#3f9aa8', '#5fb8c0', '#d5f5f5'], dust: ['#6f674f', '#857b60', '#d8cfb4'], tar: ['#2b2128', '#3f313a', '#7a6470'], lava: ['#d8481c', '#ff8a2c', '#ffe07a'], sky: ['#8fb8ea', '#a8ccf4', '#ffffff'], void: ['#0c0a26', '#1a1748', '#ffe9a8'] };
export function pond(R, kind, x, y, dry, now) {
  const [a, b, l] = PONDS[kind], m = mix(x, y, 41); R(x, y, 1, 1, kind === 'paint' ? ['#5a8fc9', '#c9574a', '#d8b03c', '#6fae6a'][(x * 3 + y * 5 >> 2) % 4] : a); const w = Math.sin(now * 1.1 + x * 1.7 + y * 2.3); R(x + .1 + m * .3 + w * .06, y + .25, .4, .07, b); R(x + .45 - m * .3 - w * .06, y + .66, .38, .07, b); if (m > .55) R(x + m * .7, y + .42 + w * .04, .12, .1, l + (kind === 'void' || kind === 'sky' ? 'cc' : '99'));
  if (dry(0, -1)) { R(x, y, 1, .16, '#0000004a'); R(x, y + .16, 1, .05, l + '66'); } if (dry(-1, 0)) R(x, y, .07, 1, '#00000038'); if (dry(1, 0)) R(x + .93, y, .07, 1, '#00000026'); if (dry(0, 1)) R(x, y + .94, 1, .06, l + '55');
}
/** Roof, front and inside wall for each kind of house. */
const HOMES = { shop: ['#c9574a', '#f2dcb8', '#e8b87a'], inn: ['#4a6fa5', '#e9e2d0', '#9fb4d8'], kitchen: ['#3f8a6a', '#f6e8c8', '#f0cf8a'], forge: ['#4a4450', '#9a8a80', '#8a5a48'], armory: ['#5f6a78', '#c8b898', '#7a3f3a'], library: ['#5a7040', '#ece0c0', '#a88a60'], home: ['#a8683a', '#f0dcc0', '#d8a0a0'], arcade: ['#7a4a9a', '#e6d6f0', '#6a5aa8'], den: ['#8a1f3d', '#f4d98a', '#7a1f3d'] };
export function houseIn(R, kind, x, y, mat) {
  if (mat) { R(x, y, 1, 1, '#b98a55'); R(x + .1, y + .2, .8, .6, '#8a4a3a'); R(x + .16, y + .27, .68, .46, '#c9705a'); return; }
  const o = (x + y) % 2; if (kind === 'kitchen') { R(x, y, 1, 1, o ? '#fbf3e0' : '#e8897a'); R(x, y, 1, .03, '#ffffff66'); } else if (kind === 'forge' || kind === 'armory') { R(x, y, 1, 1, o ? '#7d7478' : '#756c70'); R(x, y + .96, 1, .04, '#0003'); R(x + .96, y, .04, 1, '#0003'); } else if (kind === 'arcade') { R(x, y, 1, 1, o ? '#4a3a7a' : '#443572'); R(x + .4, y + .4, .2, .2, ['#ff7ab0', '#7fe0c3', '#ffd166'][(x * 2 + y) % 3]); } else if (kind === 'den') { R(x, y, 1, 1, o ? '#7a1f3d' : '#691734'); R(x + .42, y + .3, .16, .4, '#ffd16655'); R(x + .3, y + .42, .4, .16, '#ffd16655'); }
  else { R(x, y, 1, 1, kind === 'inn' ? (o ? '#8a6a9a' : '#836392') : o ? '#c99a62' : '#c1925a'); if (kind === 'inn') R(x + .44, y + .44, .12, .12, '#e8d08a88'); else for (const i of [.32, .65, .97]) R(x, y + i, 1, .03, '#00000026'); }
}
/** A wall of a house. below: 'in' (you see wallpaper), 'out' (you see the front of the house) or nothing (only the roof). */
export function houseSide(R, kind, x, y, below, now, by) {
  const [roof, front, paper] = HOMES[kind], m = mix(x, y, 51); R(x, y, 1, 1, roof); for (const i of [0, 1, 2, 3]) { R(x, y + i / 4 + .21, 1, .04, '#0000002e'); R(x + (i % 2 ? .25 : .75), y + i / 4, .03, .22, '#00000024'); } R(x, y, 1, .05, '#ffffff33'); if (!below) return;
  if (below === 'in') { R(x, y + .3, 1, .7, paper); R(x, y + .27, 1, .07, '#fff4dc'); for (const i of [.2, .5, .8]) R(x + i, y + .36, .06, .56, '#ffffff2e'); R(x, y + .88, 1, .12, '#7a5232'); return; }
  R(x, y + .22, 1, .78, front); R(x, y + .2, 1, .07, '#00000044'); R(x, y + .93, 1, .07, '#00000044'); if (by) { R(x + (by < 0 ? .8 : .06), y + .4, .14, .2, '#ffd98a'); R(x + (by < 0 ? .84 : .1), y + .44, .06, .12, '#fff8dc'); return; }
  R(x + .2, y + .38, .6, .42, '#6a4630'); R(x + .26, y + .43, .48, .32, Math.sin(now + m * 9) > -.8 ? '#ffdf9a' : '#ffd07a'); R(x + .48, y + .43, .05, .32, '#6a4630'); R(x + .16, y + .8, .68, .07, '#6a4630'); if (kind === 'home' || kind === 'inn') for (const [i, k] of [[.2, '#ff7a8a'], [.38, '#ffd166'], [.56, '#ff7a8a'], [.7, '#c98ae0']]) { R(x + i, y + .74, .1, .08, k); }
  if (kind === 'shop' || kind === 'kitchen') for (const i of [0, 1, 2, 3]) { R(x + i / 4, y + .2, .25, .17, i % 2 ? '#fff8ec' : roof); R(x + i / 4 + .03, y + .37, .19, .04, i % 2 ? '#fff8ec' : roof); }
}
/* Things that stand around, on a 16 by 16 tile. Tall ones stick out of the top. */
const bottle = (x, y, k) => [c(x, y, 1.8, 2.8, k), c(x + .5, y - .8, .8, .8, k), c(x + .2, y + .4, .4, 1.6, '#fff8')];
export const THINGS = {
  shelf: [c(1, -5, 14, 20, '#7a5232'), c(2, -4, 12, 18, '#4a3020'), ...[1, 7, 13].map(y => c(1, y, 14, 1, '#8a6038')), ...bottle(3, -2, '#e8743a'), ...bottle(6, -2, '#4a9ad0'), ...bottle(10, -2, '#7fc06a'), ...bottle(4, 4, '#e58bb0'), ...bottle(9, 4, '#ffd166'), ...bottle(12, 4, '#9a6ad0'), c(3, 9.6, 4, 3.4, '#c99a5a'), c(8.6, 10, 4.4, 3, '#8a93a3')],
  cot: [c(2, -3, 12, 18, '#6a4630'), c(3, -1, 10, 15, '#f4efe4'), c(4, 0, 8, 4, '#fff'), c(3, 5, 10, 9, '#5a7fc0'), c(3, 5, 10, 1.4, '#8aa8dc'), c(5, 8, 2, 2, '#ffd166'), c(9, 10, 2, 2, '#ff8a7a')],
  anvil: [c(4, 11, 8, 4, '#5a3f2c'), c(1, 5, 14, 3.4, '#6b747c'), c(1, 5, 14, 1, '#aab4bc'), c(4, 8.4, 8, 2.6, '#4f575e'), c(11, 2, 1.2, 3, '#8a6038'), c(9.4, .6, 4.4, 2, '#8a949c')],
  barrel: [c(3, 2, 10, 13, '#9a6a3c'), c(2, 4, 12, 9, '#a87444'), c(2, 5, 12, 1.2, '#5a5f66'), c(2, 11, 12, 1.2, '#5a5f66'), c(4, 1.4, 8, 1.6, '#c49058'), c(5, 4, 1, 9, '#00000022'), c(9, 4, 1, 9, '#00000022')],
  crate: [c(2, 3, 12, 12, '#b98a55'), c(2, 3, 12, 1.6, '#d8ab74'), c(2, 13.4, 12, 1.6, '#8a6238'), c(2, 3, 1.6, 12, '#9c7040'), c(12.4, 3, 1.6, 12, '#9c7040'), c(4.6, 8, 7, 1.4, '#8a6238')],
  mushroom: [c(6, 7, 4, 8, '#f4ead0'), c(2, 2, 12, 6, '#c0506a'), c(3.4, .6, 9, 2, '#d86a84'), c(4, 3, 2, 2, '#fff'), c(9, 4, 2.4, 2, '#fff'), c(1, 11, 3, 4, '#f4ead0'), c(0, 9, 5, 2.6, '#d8a04a')],
  tomb: [c(3, 2, 10, 13, '#8d8878'), c(4, .6, 8, 2, '#a39e8c'), c(4, 3, 8, 1, '#b8b3a0'), c(7.3, 4, 1.4, 6, '#5a5648'), c(5.4, 5.6, 5.2, 1.4, '#5a5648'), c(1, 13.6, 14, 1.8, '#5f6a42')],
  candles: [c(2, 13, 12, 2, '#8a7a4a'), c(3, 7, 2.6, 6, '#f4ead0'), c(7, 4, 2.6, 9, '#f4ead0'), c(11, 9, 2.4, 4, '#f4ead0'), ...[[3.7, 4.4], [7.7, 1.4], [11.6, 6.4]].flatMap(([x, y]) => [c(x, y, 1.2, 2.4, '#ffb03c'), c(x + .3, y + .8, .6, 1.3, '#fff3c4')])],
  flowers: [c(2, 9, 12, 6, '#8a4a2a'), c(1, 8, 14, 2, '#b5663c'), ...[[2, 4, '#ff5a7a'], [5, 2, '#ffd166'], [8.4, 3.6, '#ff8a3c'], [11.4, 2.4, '#e58bff']].flatMap(([x, y, k]) => [c(x + 1, y + 2, .7, 5, '#4f9a4a'), c(x, y, 2.8, 2.8, k), c(x + .9, y + .9, 1, 1, '#fff6c8')])],
  lamp: [c(7, -8, 2, 22, '#3f3a48'), c(5, 13, 6, 2, '#3f3a48'), c(4.4, -14, 7.2, 1.4, '#3f3a48'), c(5, -12.6, 6, 5, '#ffdc8a'), c(6.4, -11.6, 3, 3, '#fffbe6'), c(5, -7.6, 6, 1, '#3f3a48')],
  bench: [c(-2, 4, 20, 2.4, '#a8703c'), c(-2, 7, 20, 2, '#a8703c'), c(-2, 9.6, 20, 2.6, '#c98a50'), c(0, 12.2, 2, 3, '#3f3a48'), c(14, 12.2, 2, 3, '#3f3a48')],
  fountain: [c(-6, 4, 28, 10, '#8a949c'), c(-7, 5, 30, 7, '#aab4bc'), c(-5, 5.6, 26, 5, '#3f9ac0'), c(-3, 6.4, 22, 2, '#7ecdea'), c(-7, 12, 30, 3.6, '#7d8790'), c(-5, 12.6, 26, 1, '#c5ced6'), c(6, -6, 4, 14, '#aab4bc'), c(6.6, -6, 1, 14, '#d5dde3'), c(1, -6, 14, 2.6, '#8a949c'), c(2, -7, 12, 1.6, '#7ecdea')],
  stall: [c(-3, 6, 22, 9, '#a8703c'), c(-3, 6, 22, 1.6, '#d8a468'), c(-2, -7, 1.4, 14, '#7a4f2c'), c(16.6, -7, 1.4, 14, '#7a4f2c'), ...Array.from({ length: 6 }, (_, i) => [c(-4 + i * 4, -11, 4, 6, i % 2 ? '#fff8ec' : '#d8574a'), c(-3.6 + i * 4, -5, 3.2, 1.2, i % 2 ? '#fff8ec' : '#d8574a')]).flat(), c(0, 3, 3, 3, '#e8743a'), c(4, 2.6, 3.4, 3.4, '#ffd166'), c(8.6, 3.4, 3, 2.6, '#7fc06a'), c(13, 2, 2.6, 4, '#c94f6d')],
  drinks: [c(-3, 6, 22, 9, '#4a7a8a'), c(-3, 6, 22, 1.6, '#7ab4c4'), c(-2, -7, 1.4, 14, '#3a5a66'), c(16.6, -7, 1.4, 14, '#3a5a66'), ...Array.from({ length: 6 }, (_, i) => [c(-4 + i * 4, -11, 4, 6, i % 2 ? '#fff8ec' : '#3f8ac0'), c(-3.6 + i * 4, -5, 3.2, 1.2, i % 2 ? '#fff8ec' : '#3f8ac0')]).flat(), ...bottle(0, 3, '#e8743a'), ...bottle(3.6, 3, '#4ac07a'), ...bottle(7.2, 3, '#9a6ad0'), ...bottle(10.8, 3, '#4a9ad0'), ...bottle(14, 3, '#e58bb0')],
  stove: [c(0, -2, 16, 17, '#e9e4da'), c(0, -2, 16, 2, '#fff'), c(1, .6, 14, 3, '#3a3a42'), c(2, -5, 5, 4, '#c94f4a'), c(1.4, -5.6, 6.2, 1, '#e8837e'), c(9, -4, 5, 3, '#8a949c'), c(2, 6, 12, 7, '#3a3a42'), c(3.4, 7.4, 9.2, 4, '#ff9a3c'), c(4.6, 8.6, 6.8, 2.4, '#ffd98a'), c(2, 4.4, 1.4, 1.2, '#d8404a'), c(5, 4.4, 1.4, 1.2, '#d8404a')],
  furnace: [c(-2, -4, 20, 19, '#6a5a58'), c(-2, -4, 20, 2, '#8f7d78'), c(1, -12, 6, 8, '#5a4c4a'), c(0, -13, 8, 1.6, '#7a6a66'), ...[0, 5, 10].flatMap(y => [c(-2, y, 20, .7, '#4a3e3c'), c(4 + y % 3, y - 4.4, .7, 4.6, '#4a3e3c'), c(13 - y % 4, y - 4.4, .7, 4.6, '#4a3e3c')]), c(2, 3, 12, 12, '#2b1a14'), c(3, 7, 10, 7, '#e8541c'), c(4.6, 5.6, 3, 5, '#ffb03c'), c(8.4, 6.6, 3, 5, '#ffb03c'), c(5.6, 9, 5, 4.6, '#fff0a5')],
  rack: [c(0, -6, 16, 2, '#6a4630'), c(0, 6, 16, 2, '#6a4630'), c(0, -6, 1.6, 21, '#8a6038'), c(14.4, -6, 1.6, 21, '#8a6038'), c(3, -9, 1.8, 15, '#dfe7ee'), c(2, 5, 3.8, 1.4, '#d0a02c'), c(3.2, 6.4, 1.4, 4, '#5a3522'), c(7, -8, 1.4, 21, '#9a6a3c'), c(5.6, -10, 4.2, 4, '#aab4bc'), c(11, -8, 1.6, 21, '#9a6a3c'), c(10, -9, 4, 5, '#8a949c'), c(13, -8, 1.4, 3, '#c5ced6')],
  suit: [c(4, 13, 8, 2, '#5a3f2c'), c(7, 8, 2, 6, '#5a3f2c'), c(5, -9, 6, 6, '#aab4bc'), c(5.6, -7, 4.8, 1.2, '#2b2430'), c(7.4, -12, 1.4, 3, '#d8483c'), c(3, -3, 10, 11, '#8a98a6'), c(3, -3, 10, 1.6, '#c5ced6'), c(1, -3, 3, 6, '#aab4bc'), c(12, -3, 3, 6, '#aab4bc'), c(7, -1, 2, 6, '#d0a02c'), c(5.4, 1, 5.2, 1.8, '#d0a02c')],
  books: [c(1, -7, 14, 22, '#6a4630'), c(2, -6, 12, 20, '#3f2a1c'), ...[0, 1, 2].flatMap(r => [...[['#d8574a', 2, 5], ['#4a8ac0', 1.6, 4.4], ['#ffd166', 2.2, 5], ['#7fc06a', 1.6, 4], ['#9a6ad0', 2, 5]].map(([k, w, h], i) => c(2.4 + i * 2.25, r * 6.8 - h, w * .95, h, [k, '#e8dcc0', k][(i + r) % 3])), c(1, r * 6.8, 14, 1, '#8a6038')])],
  mouth: [c(-4, -9, 24, 24, '#4a4450'), c(-4, -11, 24, 4, '#6a6274'), c(-4, -11, 24, 1.4, '#9a92a8'), c(-1, -6, 18, 21, '#140a14'), ...[0, 1, 2, 3].map(i => c(-1 + i, -1 + i * 4, 18 - i * 2, 4, ['#8a8294', '#6f6878', '#524c5c', '#38333f'][3 - i])), ...[0, 1, 2, 3].map(i => c(-1 + i, -1 + i * 4, 18 - i * 2, .8, '#ffffff33')), c(-3.4, -5, 1.6, 3, '#ffb03c'), c(17.8, -5, 1.6, 3, '#ffb03c'), c(-3, -4.4, .8, 1.6, '#fff3c4'), c(18.2, -4.4, .8, 1.6, '#fff3c4')],
  ladder: [c(1, 12, 14, 3, '#0005'), c(-1, -16, 18, 6, '#fff3c433'), c(3, -16, 2, 30, '#b98a55'), c(11, -16, 2, 30, '#b98a55'), ...[0, 1, 2, 3, 4, 5].map(i => c(3, -13 + i * 4.6, 10, 1.6, '#d8ab74'))],
  lock: [c(0, -9, 16, 24, '#7a4f2c'), c(0, -9, 16, 1.6, '#a8703c'), c(5, -7, .8, 22, '#5a3822'), c(10.4, -7, .8, 22, '#5a3822'), c(0, -5, 16, 2, '#6b747c'), c(0, 9, 16, 2, '#6b747c'), c(5, 0, 6, 6, '#d0a02c'), c(5, 0, 6, 1.2, '#ffe07a'), c(7.3, 2, 1.4, 2.8, '#3a2a10')],
  key: [c(3, 13, 10, 1.6, '#0003'), c(4, 1, 7, 7, '#ffd166'), c(6, 3, 3, 3, '#8a6010'), c(6.6, 8, 2, 7, '#ffd166'), c(8.6, 10, 2.4, 1.4, '#ffd166'), c(8.6, 13, 2.4, 1.4, '#ffd166'), c(4, 1, 7, 1, '#fff3c4')],
  gate: [c(-3, -12, 4, 27, '#4a4450'), c(15, -12, 4, 27, '#4a4450'), c(-4, -15, 24, 5, '#5f5868'), c(-4, -15, 24, 1.4, '#8a8294'), c(5.4, -14.6, 5.2, 4.6, '#efe7d2'), c(6.2, -13, 1.3, 1.4, '#2b1420'), c(8.5, -13, 1.3, 1.4, '#2b1420'), c(1, -10, 14, 24, '#1b0a14cc')],
  bars: [...[1.6, 5, 8.4, 11.8].map(x => c(x, -10, 1.8, 25, '#9aa3ab')), c(0, -5, 16, 1.6, '#6b747c'), c(0, 5, 16, 1.6, '#6b747c'), c(6, -1, 4, 5, '#d0a02c'), c(7.4, 1, 1.2, 2, '#3a2a10')],
};
export function thing(R, name, x, y) { put(R, x, y, THINGS[name]); }
/** What is painted on the board over each door, in the middle of it. */
const SIGNS = {
  shop: [c(5, -1, 6, 1.4, '#8a5a24'), c(4, .4, 8, 6, '#c98a3c'), c(5, 6, 6, 1.2, '#c98a3c'), c(5, -2.4, 2, 1.6, '#c98a3c'), c(9, -2.4, 2, 1.6, '#c98a3c'), c(6.6, 1.6, 2.8, 3.4, '#ffe07a')],
  inn: [c(2.4, -1, 1.4, 8, '#5a3822'), c(2.4, 3, 11.4, 2.6, '#4a7fc0'), c(4, 1, 3.4, 2, '#fff'), c(7.4, 1.8, 6.4, 1.6, '#7aa8e0'), c(12.6, 3, 1.4, 4, '#5a3822')],
  kitchen: [c(4, 1.4, 8, 5.4, '#4f575e'), c(2.4, 2.4, 11.2, 1.4, '#4f575e'), c(3.6, .6, 8.8, 1.2, '#8a949c'), c(5.4, -2, 1.2, 1.8, '#9fb4c0'), c(8.8, -2.4, 1.2, 2.2, '#9fb4c0')],
  forge: [c(5, .4, 6, 6.6, '#e8541c'), c(7, -2.4, 3, 4, '#e8541c'), c(6.2, 2.6, 4, 4.2, '#ffb03c'), c(7.2, 4.4, 2, 2.4, '#fff0a5')],
  armory: [c(4, -2, 8, 6, '#4a7fc0'), c(5, 4, 6, 1.6, '#4a7fc0'), c(6.4, 5.6, 3.2, 1.4, '#4a7fc0'), c(4, -2, 8, 1, '#aab4bc'), c(7.3, -1, 1.4, 6.6, '#ffe07a'), c(5, .8, 6, 1.4, '#ffe07a')],
  library: [c(2.6, -1, 5, 7, '#d8574a'), c(8.4, -1, 5, 7, '#d8574a'), c(3.2, -1.6, 4.4, 6.8, '#fffbe8'), c(8.4, -1.6, 4.4, 6.8, '#fffbe8'), ...[0, 1.8, 3.6].flatMap(y => [c(4, y - .4, 2.8, .6, '#9a8a70'), c(9.2, y - .4, 2.8, .6, '#9a8a70')])],
  arcade: [c(3.6, -1.8, 8.8, 8.4, '#fff'), c(3.6, 5.6, 8.8, 1, '#c8b8d8'), c(5, -.6, 1.8, 1.8, '#7a4a9a'), c(9.2, -.6, 1.8, 1.8, '#7a4a9a'), c(7.1, 1.5, 1.8, 1.8, '#7a4a9a'), c(5, 3.6, 1.8, 1.8, '#7a4a9a'), c(9.2, 3.6, 1.8, 1.8, '#7a4a9a')],
  den: [c(7, -2.4, 2, 2, '#1b1420'), c(5.8, -1, 4.4, 2, '#1b1420'), c(4.4, .6, 7.2, 3.4, '#1b1420'), c(7.3, 3.6, 1.4, 2.4, '#1b1420'), c(6, 5.8, 4, 1, '#1b1420')],
};
/** A painted wooden board, part of the building. It hangs from the edge of the roof. */
export function signboard(R, kind, x, y) {
  const s = SIGNS[kind]; if (!s) return; put(R, x, y, [c(1.6, -6, .9, 3, '#3f3a48'), c(13.5, -6, .9, 3, '#3f3a48'), c(-1, -4, 18, 12.6, '#00000038'), c(-1, -4.6, 18, 12.4, '#6a4630'), c(0, -3.6, 16, 10.4, '#e0bd84'), c(0, -3.6, 16, .9, '#f4dcae'), c(0, 1.6, 16, .5, '#c9a468'), ...s]);
}
/** One of them as a small picture, for a button. */
const shots = {};
export function shot(name) {
  if (shots[name]) return shots[name]; const l = THINGS[name], x0 = Math.min(...l.map(q => q[0])), y0 = Math.min(...l.map(q => q[1])), n = Math.max(Math.max(...l.map(q => q[0] + q[2])) - x0, Math.max(...l.map(q => q[1] + q[3])) - y0), el = document.createElement('canvas'), g = el.getContext('2d'), k = 48 / n; el.width = el.height = 48; for (const [a, b, w, h, col] of l) { g.fillStyle = col; g.fillRect((a - x0) * k, (b - y0) * k, w * k, h * k); } return shots[name] = el.toDataURL();
}
