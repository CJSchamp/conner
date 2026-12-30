// Pixel art as text. Each row is the LEFT half (mirrored), unless the sprite is listed in FULL.
// a main, b shade, c light, w white, k black, r red, g gold, n skin, u blue. Outlines are automatic.
const S = {
hero: `
....kkkk
...kkkkk
...knnnn
...nnnnn
...nwknn
...nnnnn
....nnnr
..aaannn
.aaaaaaa
.aabaaag
.nabaaaa
.nnbaaag
...bbbbb
...uuuu.
...uuuu.
..kkkk..`,
goose: `
................
.....www........
....wwkww.......
.ggggwwww.......
..gggwwww.......
.....rrrw.......
......www.......
......www....w..
.....wwwwwwwww..
....wwwwwwwwwww.
....wwwbbbbbwww.
....wwwwbbbwww..
.....wwwwwwww...
.......g..g.....
......gg.gg.....
................`,
rat: `
.cc.....
cbbc..aa
cbbbaaaa
.cbaaaaa
..aaaaaa
..aawkaa
..aakkaa
..aaaaac
...aaacr
....aaww
...aaaaw
..aaaaaa
.baaaacc
.baaaacc
.bbaaaac
..cc.cc.`,
blob: `
........
......aa
....aaaa
...accaa
..accaaa
..acaaaa
.aaawwaa
.aaawkaa
.aaawkaa
aaaaaaaa
aaaaakkk
aaaaakrr
aabaaakk
abbaaaaa
bbbbaabb
.bbb.bbb`,
machine: `
.aaaaaaa
aaaaaaaa
akkaacca
aaaaaaaa
abbbbbbb
aabbkkkk
aabkkkkk
aabkwwkk
aabkwckk
aabkkkkk
aabkkkcc
aabbkccc
aaabbkkk
aaaabbbb
abbbbbbb
bb......`,
golem: `
.....aaa
....aaaa
....akkk
....akca
.aaaakkk
aaabaaaa
aabbaaaa
aabaacca
aa.aacca
aa.aaaaa
ba.abbbb
bbaaabaa
bb.aaa..
...aab..
..aaab..
..bbbb..`,
eye: `
b......b
.b..b...
..b.aaaa
...aaaaa
..aawwww
.aawwwww
.awwwwcc
aawwwcck
aawwcckk
aawwwcck
.awwwwcc
.aarwwww
..aarwww
...aaaaa
..b.aaaa
.b..b..b`,
beetle: `
.b......
..b...bb
...b.bbb
....bkcb
.b..bbbb
..baaaab
..aaaaab
b.acaaab
.baaaaab
..aaacab
b.aaaaab
.bacaaab
..aaaaab
.b.aaaab
b...aaab
........`,
crab: `
.aa.....
aa.a....
aa..a..w
aaaa..wk
.aa...ww
..a...aa
..aaaaaa
...aaaaa
..aaccaa
.aaacaaa
.aaaaakk
.baaaaaa
..bbbbbb
.b.b.bb.
b..b.b..
...b....`,
imp: `
c.......
cc..aaa.
.cbaaaaa
..aaaaaa
..akkaaa
..aackaa
..aaaaaa
b.aaakwk
bb.aaaaa
bbb.aaaa
b.aaaacc
.aabaacc
.a.aaaaa
c..aa...
...aa...
..ccc...`,
lord: `
...kkkkk
...kkkkk
...kgggg
.kkkkkkk
....nnnn
....nknn
....nnnn
....nkkk
..aaannw
.aaaaaww
aaabaawr
aabbaaar
aab.aaaa
nn..aaaa
...bbbb.
..kkkk..`,
skeleton: `
...ccccc
..cccccc
..aaaaaa
..akkaaa
..akkaaa
..aaaaak
...aaaaa
...akaka
.aa.aaaa
aa.aaaba
a..bbbba
a..aaaba
aa..bbba
...aaaa.
...a....
..aa....`,
ghost: `
.....aaa
...aaaaa
..aacaaa
..acaaaa
.aakkaaa
.aakkaaa
.aaaaaaa
.aaaaakk
aaaaaakk
a.aaaaak
..aaaaaa
..abaaaa
.aabaaaa
.aabbaab
.a.bb.bb
....b..b`,
serpent: `
.....aaa
....aaaa
...aawka
...aakka
...aaaaa
....aaar
.....acr
.....acc
...aaacc
..aaaccc
.aabbbbb
.aaaaaac
aabbbbbb
aaaaaaac
.abbbbbb
..aaaaaa`,
fish: `
......aa
.....aab
....aaab
...aaaaa
..aaaaaa
.aawwaaa
baawkaaa
bbaaaaaa
b.akwkwk
..akkkkk
..akkccc
..akwkwk
...aaaaa
....aaab
.....b.b
....bb..`,
knight: `
.......c
......cc
....aaaa
...aaaaa
...akkkk
...akcka
...aakaa
.aabaaaa
aaabaaaa
aabbaaca
aa.baccc
bb.baaca
cc.bbbbb
c..aab..
...aab..
..bbbb..`,
toad: `
........
..aaa...
.aawwa..
.aawkaaa
.aaaaaaa
aaaaaaaa
aaabaaaa
akkkkkkk
aaaaarrr
.aaccrrr
baaccccc
baaacccc
bbaacccc
bbbaaaaa
abb.b...
aaa.....`,
plant: `
...aa..a
..aaaa.a
..aabaaa
.aaabccc
aabbcccc
aaacckcc
.aacckcc
aaaccccc
aaabcckk
.aaabccc
..aaabaa
...aa.ee
.ee...ee
..eee.ee
...eeeee
.....eee`,
octopus: `
.....aaa
...aaaaa
..aaaaaa
..acaaaa
..aaaaaa
..awwaaa
..awkaaa
..aaaaaa
...aaakk
..aaaaaa
.aabaaba
aab.aaba
ac.aab.a
a..ac.aa
aa.a..ac
.a.aa.a.`,
drone: `
bbbbb...
..b.....
..baaaaa
..aaaaaa
.aaccccc
.aackkkk
.aackrrk
.aackrwk
.aaccccc
..aaaaaa
...abbbb
...a.b..
..a..b..
..a..bbb
.cc....c
........`,
keeper: `
....eeee
...eeeee
..eeeeee
.eeennnn
...nnknn
...nnnnn
...wwnnn
...wwwww
..eewwww
.eeeewww
.eebeeww
.eebeeee
nn.eeeeg
...eeeee
...bbbbb
...kkk..`,
trader: `
.....uuu
....uuuu
...uuuuu
...ukkkk
..uukgkk
..uukkkk
..uuukkk
.uuuuuuu
.uuuuuuu
guubuuuu
guubuuug
.nubuuuu
..ubuuug
..uuuuuu
.uuuuuuu
........`,
chest: `
........
........
........
..dddddd
.ddddddd
.dgddddd
.dgddddd
.ggggggg
.dgddddk
.dgddddg
.dgddddd
.dgddddd
.ggggggg
........
........
........`,
bed: `
........
ddd.....
dwwwwwww
dwwwwwww
dwwwwwww
duuuuuuu
duuuuuuu
duuuuuuu
duuwwwww
duuuuuuu
duuuuuuu
duuuuuuu
dddddddd
d.......
........
........`,
stairs: `
kkkkkkkk
kwwwwwww
kwwwwwww
kkkkkkkk
kkcccccc
kkcccccc
kkkkkkkk
kkkbbbbb
kkkbbbbb
kkkkkkkk
kkkkdddd
kkkkdddd
kkkkkkkk
kkkkkkkk
kkkkkkkk
kkkkkkkk`,
};
const FULL = ['goose'];
const BASE = { w: '#ffffff', k: '#1b1420', r: '#e8443a', g: '#ffc93c', n: '#e9b48c', u: '#4a78c0', e: '#5b9a4b', d: '#8a5a33' };
const DEF = { hero: ['#ff5a4e', '#b8352f', '#ffd9b0'], goose: ['#fff', '#cfd6dc', '#fff'], keeper: ['#5b9a4b', '#3a6a30', '#fff'], trader: ['#4a78c0', '#2f5188', '#fff'], stairs: ['#fff', '#a79bb0', '#d5cbdb'] };
const cache = {};

export function sprite(name, pal) {
  const p = pal || DEF[name] || ['#aaa', '#777', '#fff'], key = name + p;
  if (cache[key]) return cache[key];
  const rows = S[name].trim().split('\n').map(r => FULL.includes(name) ? r : r + [...r].reverse().join(''));
  const c = document.createElement('canvas'); c.width = c.height = 18;
  const x = c.getContext('2d'), col = { ...BASE, a: p[0], b: p[1], c: p[2] };
  const at = (i, j) => rows[j]?.[i] && rows[j][i] !== '.';
  for (let j = -1; j < 17; j++) for (let i = -1; i < 17; i++) {
    if (at(i, j)) x.fillStyle = col[rows[j][i]];
    else if (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1)) x.fillStyle = '#1b1420';
    else continue;
    x.fillRect(i + 1, j + 1, 1, 1);
  }
  return cache[key] = c;
}
export const spriteURL = (n, p) => { const c = sprite(n, p); return c.url ||= c.toDataURL(); };
export const SPRITES = S;
