// Pixel art as text. Each row is the LEFT half (mirrored), unless the sprite is listed in FULL.
// a main, b shade, c light, w white, k black, r red, g gold, n skin, u blue. Outlines are automatic.
const S = {
shoes: `
........
........
..bbbb..
..baab..
..aaca..
..aaca..
..aaaa..
..aaaa..
..aaaa..
.aaacaa.
aaaaaaa.
aacaaaa.
aaaaaaa.
bbbbbbb.
bbbbbbb.
........`,
gloves: `
........
..a.a...
.aa.aa..
.aa.aaa.
.aacaaa.
.aacaaa.
.aacaaaa
.aaaaaaa
.aaaaa.a
.aaaaa..
.aaaaa..
.baaab..
.ccccc..
.ccccc..
.bbbbb..
........`,
ring: `
........
.....ccc
....cddc
....cdaa
.....caa
...bbbbb
..baaaaa
.baacccc
.baac...
baac....
baac....
baac....
.baac...
.baaaccc
..bbaaaa
....bbbb`,
shirt: `
........
........
..bb..bb
.baaabcc
baaaaacc
baaaaaaa
baabaaaa
bab.baaa
.b..baaa
....baaa
....baaa
....baaa
....baaa
....baaa
....bbbb
........`,
shell: `
........
........
....bbbb
...bbbbb
...aaaaa
...acaaa
...acaaa
..aacaaa
..acaaaa
..acaaaa
..acaaaa
.aacaaaa
.accaaaa
.bbbbbbb
bbbbbbbb
........`,
oddboot: `
................
.....bbbbbb.....
.....aaaaaa.....
.....acaaaa.....
.....aaaaaa.....
.....acaaaa.....
.....aaaaaa.....
.....acaaaa.....
.....aaaaaaa....
.....aaaaaaaaa..
....aaaaaaaaaaa.
....aaaaaaaaaaa.
....bbbbbbbbbbb.
....bbb...bbbb..
................
................`,
cup: `
........
........
...aaaaa
...bbbbb
.b.aaaaa
b..acaaa
b..acaaa
.b.acaaa
..baaaaa
....aaaa
.....aaa
.......b
.......b
.....bbb
....bbbb
........`,
bird: `
................
................
.........aaa....
........aaaaa...
bb......aawka...
abb.....aaakaoo.
aabb...aaaaaao..
.aabbaaaaaaaa...
..abbbbaaaaaa...
..aabbbbaacca...
bbbabbbaaccca...
bbbbaaaaacca....
....aaaaaaa.....
......o..o......
.....oo.oo......
................`,
trout: `
................
................
................
.......bbb......
b.....bbbbb.....
bb..aaaaaaaaa...
bbbaaaaaaaaaaa..
.bbaabaabaawkaa.
.bbaaaaaaaakkaa.
bbbacacacaaaara.
bb..cccccccccc..
b.....bb..bb....
................
................
................
................`,
oddbox: `
........
........
........
........
.bbbbbbb
.baaaaaa
.baaaaaa
.baacccc
.baaccaa
.baacccc
.baaaaaa
.baaaaaa
.bbbbbbb
........
........
........`,
oddtool: `
................
...........aaaa.
..........aaaaaa
..........aaaaaa
..........aabaaa
..........baaaab
.........ccbbbb.
........ccc.....
.......ccc......
......ccc.......
.....ccc........
....ccc.........
...ccc..........
...cc...........
................
................`,
oddround: `
........
.......b
......bb
.......b
.....aaa
...aaaaa
..aacaaa
..accaaa
..aaaaaa
..aaaaaa
..baaaaa
...baaaa
....bbbb
........
........
........`,
oddsock: `
................
.....cccccc.....
.....aaaaaa.....
.....cccccc.....
.....aaaaaa.....
.....aaaaaa.....
.....aaaaab.....
.....aaaaab.....
....aaaaaab.....
..aaaaaaaab.....
.ccaaaaaab......
.cccaaaab.......
..cccbbb........
................
................
................`,
basket: `
........
........
.....www
...wwwww
..wwuuww
..wrrwww
.wwrwwww
dddddddd
dgkwkwkw
ddkkkkkk
.dgdgdgd
.ddddddd
.dgdgdgd
.ddddddd
..dddddd
........`,
gooddrain: `
........
........
........
........
........
.....bbb
...bbbbb
..bbkkbb
.bbkgkkb
.bbkkkgk
.bbkgkkk
..bbkkkg
...bbbbb
.....bbb
........
........`,
ironing: `
......uu
.....uuu
.....u..
....uuuu
...uuuuu
...wwwww
aaaaaaaa
.ccccccc
.....b..
....b...
...b...b
..b...b.
.b...b..
.b..b...
........
........`,
doorway: `
..dddddd
.ddddddd
.ddaaaaa
.ddaaaaa
.ddawwww
.ddawrrr
.ddawwww
.ddaaaaa
.ddaaaaa
.ddagaaa
.ddagaaa
.ddaaaaa
.ddaaaaa
.ddaaaaa
.ddddddd
........`,
mirrorframe: `
.....ggg
...ggggg
..ggllll
..glllww
..gllwwl
..gllwll
..glllll
..glllll
..glllll
..glllll
..glllll
..ggllll
...ggggg
.....ggg
....gggg
...ggggg`,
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
Object.assign(S, {
weapon: `
.......c
......cc
......ca
......ca
......ca
......ca
......ca
......ca
......ca
......ca
...bbbbb
...bbbbb
......dd
......dd
......dd
......gg`,
hat: `
........
........
........
.....aaa
....aaaa
...acaaa
...acaaa
...aaaaa
...aaaaa
...bbbbb
...bbbbb
.aaaaaaa
aaaaaaaa
.bbbbbbb
........
........`,
armor: `
........
...aa...
..aaaac.
.aaaaacc
aaaaaaac
aaaaaaaa
aabaaaag
bb.aaaaa
...aaaaa
...aaaag
...aaaaa
...bbbbb
...aaaag
...aaaaa
...bbbbb
........`,
trinket: `
...g....
..g.....
..g.....
..g.....
...g....
....g...
.....ggg
.....aaa
....acca
...accaa
...acaaa
...aaaaa
...aaaab
....aabb
.....bbb
........`,
food: `
........
........
....dddd
..dwdddd
.ddd..dd
.dd....d
.dd...dd
.dd..ddd
.dddwd.d
..dddd..
..ddd...
...dddww
....dddd
........
........
........`,
burrito: `
........
.....nnn
....nnnn
....nene
....nnrn
....nnnn
...wwwww
...wcccc
...wwwww
...wwwcw
...wwwww
...wcwww
...wwwww
....wwww
.....www
........`,
can: `
........
....cccc
...ccccc
...aaaaa
...aaaaa
...awwww
...awaaa
...awwww
...aaaaw
...awwww
...aaaaa
...aaaaa
...ccccc
....cccc
........
........`,
bomb: `
.......g
.......r
.......d
......kk
....kkkk
...kkkkk
..kkwkkk
..kwkkkk
..kkkkkk
..kkkkkk
..kkkkkk
...kkkkk
....kkkk
......kk
........
........`,
book: `
........
........
.aaaaaaa
.awwwwwa
.awkkkwa
.awwwwwa
.awkkkwa
.awwwwwa
.awkkkwa
.awwwwwa
.awwwwwa
.aaaaaaa
..bbbbba
........
........
........`,
});
Object.assign(S, {
spider: `
b....b..
.b..b...
.b..b..a
b.b..aaa
.b.baaaa
..bbaaaa
bb..aarr
..bbaraa
.b..aaaa
b.bbaaww
b.b.aaaa
..b..aac
.b..b.aa
.b..b...
b...b...
b....b..`,
bat: `
........
a......a
aa....aa
aaa..aaa
aaaa.aaa
abaaaaaa
abaaaawk
abbaaarr
a.bbaaaa
a..baaaw
....baaa
.....baa
......aa
......b.
........
........`,
doll: `
...ccccc
..cbbbbb
..bbbbbb
..bbwwww
..bwwwww
..bwkkww
..bwwkww
..bwrwww
..b.wwwr
...aaaaa
..aaaaca
.waaaaaa
.w.aaaca
..aaaaaa
.aaaaaaa
...ww...`,
demon: `
c.......
cc...aaa
.cc.aaaa
..caaaaa
...akkaa
...aagka
...aaaaa
.aa.awkw
aaaaakkk
aaabaaaa
aabbaacc
aa.baacc
ww.bbaaa
...bbbbb
..aab...
.kkk....`,
moth: `
.....c..
......c.
aa....cb
aaaa..bb
acaaabkb
accaaabb
acaaaabb
aaaaaabb
.aaaaabc
..aaaabb
.aaaaabc
aacaaabb
aaaa.abc
.aa...bb
......bc
.......b`,
seraph: `
...cccc.
..c....c
...cccc.
a......a
aa..aaaa
aaaaaaww
abaaawww
aabaawwu
aaabawuk
aabaawwu
abaaawww
aaaaaaww
aa..aaaa
a..aaaaa
..aab.aa
..b...b.`,
star: `
.......a
.......a
......aa
......aa
.....aca
aaaaacca
.aacccaa
..aakkaa
..aakkaa
...aaaaa
...aaakk
..aaaaaa
..aaabaa
.aabb..b
.ab.....
b.......`,
folder: `
..g..ggg
...gg...
....aaaa
..aaaaaa
..aakkkk
.aakkckk
.aakkkkk
caakkkck
.aaakkkk
caaaaaaa
.aabaaww
caabcwww
aaabawww
aaabcwww
aabbaaww
abbbaaaa`,
frog: `
........
........
..aaa...
.aawwa..
.awkwa..
.awwwaaa
.aaaaaaa
aaaaaaaa
aabkkkkk
aaaaaaaa
.aaacccc
.aacccc.
baaacccc
baaacccc
bbaa....
.ccc....`,
bowl: `
................
....llllllll....
...l........l...
..luuuuuuuuuul..
.luuuuuuuuuuuul.
luuuuuooooouuuul
luuouooooooouuul
luuooooooowkouul
luuoooooooooouul
luuouooooooouuul
luuuuuooooouuuul
.luuuuuuuuuuuul.
.lggdguguudggdl.
..lddddddddddl..
...llllllllll...
................`,
goat: `
................
..g..g..........
..gg.gg.........
...wwwww........
.bbwwwww........
...wkwwwbb......
..wwwwww........
.rwwwwwwwwwwww..
..wwwwwwwwwwwww.
...ccwwwwwwwwwww
...ccwwwbbbwwwww
....cwwwwwbbwww.
....wwwwwwwwwww.
....ww.ww.ww.ww.
....ww.ww.ww.ww.
....bb.bb.bb.bb.`,
});
// Townsfolk are layered from parts: body, then face (from row 3), then hat (from row 0). n skin, h hat or hair.
export const PARTS = {
body: {
mime: `
.....nnn
..aacccc
.ccaaaaa
.aaccccc
.nacaaaa
.nnccccc
...ccccc
..cccc..`,
boxbody: `
.....nnn
.aaaaaaa
.abaaaaa
naaacrgr
naaacccc
nnaaaaaa
.abbbbbb
..kkkk..`,
suit: `
.....nnn
..aaaaww
.aaaaawk
.aabaakk
.nabaaaa
.nnbaaaa
...bbbbb
..kkkk..`,
tie: `
.....nnn
..aaaacc
.aaaaacc
.aabaaac
.nabaaac
.nnbaaac
...uuuuu
..kkkk..`,
motley: `
.....ccc
..aaacca
.aaaabbb
.aabbbbb
.nabbaaa
.nnaaacc
...bbbbb
..cccc..`,
scrubs: `
.....nnn
..aaaaan
.aaaaaaa
.aabaacc
.nabaaac
.nnbaaaa
..aaaaaa
..kkkk..`,
sack: `
.....nnn
..aaaaaa
.aabaaaa
.naaaacc
.naaaacb
.nnaaacc
..aababa
..nnn...`,
apron: `
.....nnn
..aaaccc
.aaacccc
.aaccccc
.nacccbc
.nnccccc
...ccccc
...kkk..`,
robe: `
.....aaa
..aaaaaa
.aaaaaac
.aabaaac
.nabaaac
.nnbaaac
..aaaaac
.aaaaaaa`,
coat: `
.....nnn
.aaaaaww
aaaaaacw
aabaaaaw
aabaaaca
nn.aaaaa
...aabca
..kkkk..`,
dress: `
.....nnn
...aaaca
..aaaaaa
.nnaaaaa
.n.cccca
..aaaaaa
.aaaaaaa
...nn...`,
ghostbody: `
.....aaa
..aaaaaa
.aaaacaa
.aa.aaaa
.a.aaaca
...aaaaa
...aa.aa
...b..b.`,
},
face: {
human: `
....nnnn
...nnnnn
...nnknn
...nnnnn
...nnnnr
....nnnn`,
mustache: `
....nnnn
...nnnnn
...nnknn
...nnnnn
...nkkkk
....nnnn`,
glasses: `
....nnnn
...nnnnn
...nkkkk
...nkwkn
...nkkkr
....nnnn`,
fur: `
..nhnhnn
.hnnnnnn
.nnwwnnn
hnnwknnn
.nnnnnkk
.hnhnnnn`,
doll: `
...nnnnn
...nnnnn
...nwknn
...nwknn
...ncnnr
....nnnn`,
possum: `
...nnnnn
..nnnnnn
..nnkknn
...nnnnn
....nnnn
.....ncc`,
pale: `
...nnnnn
..nnnnnn
..nwwwnn
..nwkwnn
..nwwwnn
...nnnkk`,
fish: `
..nnnnnn
.nnnnnnn
.nwwnnnn
.nwknnnn
..nnnnrr
...nnnnn`,
ghost: `
....nnnn
...nnnnn
...nkknn
...nkknn
...nnnnk
....nnnn`,
skull: `
...nnnnn
..nnnnnn
..nkkknn
..nkgknk
...nnnnn
....nknk`,
imp: `
..nnnnnn
.nnnnnnn
...nggnn
...ngknn
...nnnnn
....nwkw`,
demoness: `
....nnnn
...nnnnn
...nggnn
...nnnnn
...nnnrr
....nnnn`,
void: `
....kkkk
...kkkkk
...kkckk
...kkkkk
...kkkkk
....kkkk`,
blank: `
....nnnn
...nnnnn
...nnnnn
...nnnnn
...nnnnn
....nnnn`,
cyclops: `
...nnnnn
..nnnnww
..ncnwwu
..nnnwwk
..nncnww
...nnnnk`,
},
hat: {
beanie: `
........
.....hhh
...hhhhh
..hhhhhh
..cccccc`,
boxhat: `
.......r
...hhhhh
..hhhhhh
..hbhhhh
..h.....`,
shades: `
........
....hhhh
...hhhhh
...hnnnn
...n....
...kkkkk
...nkkkn`,
wizard: `
.......h
......hh
.....hhh
....hchh
.hhhhhhh`,
flame: `
....h..g
..h.hhhg
..hhhggg
...hhhgg
...h....`,
jester: `
.c...a..
.aa.aaab
..aaaabb
..aaabbb
...ccccc`,
medcap: `
........
...hhhrr
...hhhhr
...hhhhh
...kk...`,
goblin: `
........
...hhhhh
...hhhhh
n..hhhhh
nnnh....
.nnn....`,
curlers: `
...hh.hh
..hhchhc
..hhhhhh
..hh....
..h.....`,
fluff: `
...h.h.h
..hhhhhh
.hhhhhhh
.hh.....
hh......`,
cap: `
........
....hhhh
...hhhhh
..hhhhhc
..wwwwww`,
bow: `
..rr...h
..rrrhhh
..rrhhhh
..hhhhhh
..hh....
..hh....
..hh....`,
ears: `
.hh.....
hhnh....
hnnh.hhh
.hhhhhhh`,
bald: `
........
........
.....nnn
........`,
fin: `
.......h
......hh
.....hhh
...hh..h
hh......
.hh.....
hh......`,
tophat: `
...hhhhh
...hhhhh
...aaaaa
.hhhhhhh`,
veil: `
....aaaa
...aaaaa
..aahhhh
..ah....
..ah....
..ah....
..aa....
..aa....`,
horns: `
.c......
.cc.....
..cc.nnn
...cnnnn`,
laurel: `
........
...hhhhh
..uhhhhh
..huhuhu
..hh....`,
bighorns: `
cc......
c.....hh
cc..hhhh
.cchhhhh
..chh...
...hh...
...hh...`,
hood: `
.....aaa
...aaaaa
..aaaaaa
..aaa...
..aa....
..aa....
..aa....
..aaa...`,
cloud: `
..hh.hhh
.hhhhhhh
hhhhhhhh
.hh..h.h`,
bun: `
......hh
......hh
...hhhhh
...hhhhh
...hh...
...h....`,
stars: `
h...h..h
...hhh.h
h...h.hh
.....hhh`,
ponytail: `
........
....hhhh
hh.hhhhh
hhhhh...
.hhh....
.hh.....
.h......`,
},
};
/** Register a townsperson's look and return its sprite name. */
export function npc([hat, face, body]) {
  const id = `npc-${hat}-${face}-${body}`; if (S[id]) return id;
  const g = Array.from({ length: 16 }, () => Array(8).fill('.'));
  for (const [part, top] of [[PARTS.body[body], 8], [PARTS.face[face], 3], [PARTS.hat[hat], 0]]) part.trim().split('\n').forEach((l, y) => [...l].forEach((c, x) => { if (c !== '.' && g[top + y]) g[top + y][x] = c; }));
  S[id] = g.map(l => l.join('')).join('\n'); return id;
}
const FULL = ['goose', 'bowl', 'goat', 'oddtool', 'oddsock', 'oddboot', 'bird', 'trout'];
const BASE = { w: '#ffffff', k: '#1b1420', r: '#e8443a', g: '#ffc93c', n: '#e9b48c', u: '#4a78c0', e: '#5b9a4b', d: '#8a5a33', l: '#dff4ff', o: '#ff8a2c', h: '#5a3522' };
const DEF = { hero: ['#ff5a4e', '#b8352f', '#ffd9b0'], goose: ['#fff', '#cfd6dc', '#fff'], goat: ['#fff', '#8a7a6a', '#d9c9b0'], frog: ['#6fbf4a', '#43802a', '#f0f3b0'], bowl: ['#fff', '#fff', '#fff'], stairs: ['#fff', '#a79bb0', '#d5cbdb'] };
const cache = {};

export function sprite(name, pal) {
  if (!S[name]) { const [, h, f, b] = name.split('-'); name = PARTS.hat[h] && PARTS.face[f] && PARTS.body[b] ? npc([h, f, b]) : 'blob'; } // people in saved fights
  const p = pal || DEF[name] || ['#aaa', '#777', '#fff'], key = name + p;
  if (cache[key]) return cache[key];
  const rows = S[name].trim().split('\n').map(r => FULL.includes(name) ? r : r + [...r].reverse().join(''));
  const c = document.createElement('canvas'); c.width = c.height = 18;
  const x = c.getContext('2d'), col = { ...BASE, a: p[0], b: p[1], c: p[2], ...(p[3] && { n: p[3] }), ...(p[4] && { h: p[4] }) };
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
