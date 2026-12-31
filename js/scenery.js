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
  [ // crawlspace
    [c(0, 7, 16, 9, '#e08aa4'), ...[[1, 8], [5, 10], [9, 8], [13, 11], [3, 13], [8, 13]].flatMap(([x, y]) => [c(x, y, 2.6, 1.3, '#f4b3c6'), c(x + .6, y + 1.3, 2, .6, '#b9647f')]), c(0, 6, 2, 10, '#8a6038'), c(14, 6, 2, 10, '#8a6038'), c(.4, 6, .5, 10, '#b58858')],
    [c(1, 5.6, 3, 10.4, '#8a6038'), c(1.4, 5.6, .7, 10.4, '#b58858'), c(12, 5.6, 3, 10.4, '#8a6038'), c(12.4, 5.6, .7, 10.4, '#b58858'), c(0, 8, 16, 2, '#7a5230'), c(0, 8, 16, .6, '#a87c4c'), c(2, 8.6, .8, .8, '#cfd6dc'), c(13, 8.6, .8, .8, '#cfd6dc')], vent, web, pipe(9, '#9aa3ab', '#5e666e'),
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
  [[c(3, 6, 1.6, .9, '#f2d8a8'), c(6, 9, 2, .8, '#f2d8a8'), c(10, 6.4, 1.4, .8, '#f2d8a8'), c(8, 12, 1.8, .8, '#f2d8a8'), c(5, 4, 1, .7, '#f2d8a8')], [c(4, 6, 7, 4, '#e59ab3aa'), c(6, 5, 4, 6, '#f4b3c6aa')], [c(5, 7, 4, .6, '#8a949c'), c(4.4, 6.6, .8, 1.4, '#8a949c'), c(9, 10, 3, .6, '#8a949c')], crack('#7a5a3a77')],
  [blot('#4f9a9a99', '#c8f0ec'), blot('#3f7f8a99', '#c8f0ec'), grate('#6f8a80', '#16302f'), [c(2, 11, 6, 3, '#6f9a4a99'), c(4, 9.6, 5, 3, '#7fae57aa'), c(9, 12, 3, 1.6, '#6f9a4a99')], crack('#5a7a6a88')],
  [bone, crack('#8a806688'), [c(6, 6, 4, 3.4, '#efe6cc'), c(6.6, 9, 2.8, 1.2, '#efe6cc'), c(6.7, 7.4, 1, 1, '#3f3a2c'), c(8.4, 7.4, 1, 1, '#3f3a2c')], [c(2, 2, 12, .5, '#8a806688'), c(2, 13, 12, .5, '#8a806688'), c(2, 2, .5, 11, '#8a806688'), c(13.5, 2, .5, 11.5, '#8a806688')], [c(5, 9, 5, 2, '#f4ead0aa'), c(6.6, 7.6, 1.6, 2, '#f4ead0')]],
  [[c(2, 5, 12, 7, '#8a5a34aa'), c(3, 6, 10, 5, '#a8703faa'), c(5, 8, 6, .9, '#4a2a1a')], crack('#7a3a22aa'), [c(4, 6, 1, 1, '#ffb03c'), c(9, 9, 1, 1, '#ff7a2c'), c(6.6, 11, .8, .8, '#ffd166'), c(11, 5, .8, .8, '#ff7a2c')], [c(4, 8, 3, 1.4, '#c0642c'), c(8, 6, 3, 1.4, '#d8903c'), c(7, 10.6, 2.6, 1.2, '#a8502a')]],
  [crack('#ff7a2c'), crack('#ffb03c'), [c(4, 4, 7, 8, '#f4ead0cc'), c(5, 6, 5, .6, '#8a7a7a'), c(5, 7.6, 5, .6, '#8a7a7a'), c(5, 9.2, 3, .6, '#d8334a')], blot('#3a1a1e99', '#7a3a3a88'), [c(3, 7, 10, 2, '#4a2a2a77'), c(5, 5, 6, 6, '#4a2a2a55')]],
  [[c(3, 8, 10, 3, '#ffffffaa'), c(5, 6.4, 5, 3, '#ffffffcc')], [c(7.6, 5, .9, 6, '#ffe9a8'), c(5, 7.6, 6, .9, '#ffe9a8'), c(7.2, 7.2, 1.7, 1.7, '#fff')], [c(3, 4, 4, 1, '#f0c8e888'), c(6, 5, 5, 1, '#f0c8e888'), c(9, 6, 4, 1, '#f0c8e888')], [c(5, 6, 5, 1.4, '#ffffff'), c(6, 7.4, 3, .8, '#d0dcec')]],
  [[c(7.6, 4, .8, 8, '#9ff3e4aa'), c(4, 7.6, 8, .8, '#9ff3e4aa')], [c(0, 7.6, 16, .5, '#8a84d8aa'), c(7.6, 0, .5, 16, '#8a84d8aa')], [c(4, 5, 1, 1, '#ffe9a8'), c(10, 8, 1.4, 1.4, '#ffe9a8'), c(6, 11, .8, .8, '#fff')], [c(4, 5, 8, 6, '#ffd9f055'), c(4, 7.6, 8, .7, '#ffd9f0aa'), c(5, 5, 6, .7, '#ffd9f0aa')]],
];
/* How the floor itself is laid: tiles, slabs, boards or nothing at all. */
const LAID = ['tile', 'slab', 'board', 'brick', 'slab', 'board', 'carpet', 'soft', 'soft'];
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
  if (!plain && mix(x, y, 1) < .13) { const s = GROUND[f]; put(R, x, y, s[Math.floor(mix(x, y, 2) * s.length)]); }
  if (f === 3 && !plain && mix(x, y, 1) < .13 && Math.floor(mix(x, y, 2) * 5) < 2) { const p = (now * .5 + mix(x, y, 3)) % 1; R(x + .5 - p * .2, y + .5 - p * .06, p * .4, .035, `rgba(255,255,255,${(.7 * (1 - p)).toFixed(2)})`); }
  // the room gets darker toward its walls
  if (!open(0, -1)) { R(x, y, 1, .1, '#0000003a'); R(x, y + .1, 1, .12, '#0000001e'); } if (!open(-1, 0)) { R(x, y, .07, 1, '#00000030'); R(x + .07, y, .08, 1, '#00000018'); } if (!open(1, 0)) R(x + .92, y, .08, 1, '#0000001c'); if (!open(0, 1)) R(x, y + .93, 1, .07, '#00000018');
}
const TOPS = ['tile', 'stone', 'wood', 'stone', 'stone', 'wood', 'stone', 'soft', 'soft'];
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
  R(x, y, 1, 1, (x + y) % 2 ? h.tile : h.alt); if (room === 6) { R(x, y, 1, .03, '#ffffff55'); R(x, y, .03, 1, '#ffffff44'); } else ground(R, 3, x, y, open, true, 0);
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
