// Everything the player sees and touches. Rules live in engine.js, content in data.js.
import { shade, paved, pond, houseIn, houseSide, thing as prop, shot, signboard, backdrop, ground, wallFace, wallTop, HOUSE, houseFloor, houseWall } from './scenery.js';
import * as HOME from './home.js';
import { speak, hush, voiceOf } from './speak.js';
import { JOB, STEPS, TRAITS, RANKS } from './growth.js';
import * as E from './engine.js';
import { BESTIARY, SKILL_USES, SLOTS, PET, PETS, OPENING, FINALE, FLOORS, minis, MUSIC, did, SKILLS, CLASSES, PERKS, CONSUMABLES, ACHIEVEMENTS, RARITY, BOXES, MOD_LABEL, EPITAPHS } from './data.js';
import { ODD, SECRETS, WANDERERS, RUMOR, EVENTS, ODDBEASTS, TWISTS, INTERCOM, DRAWER } from './extras.js';
import { GAMES, GRADE } from './games.js';
import { ALLIES } from './allies.js';
import * as Arcade from './arcade.js';
import { sprite, spriteURL, npc } from './sprites.js';
import { sfx, setMusic, setAudio, playing, NAMES, measure } from './audio.js';
import * as FX from './fx.js';
import * as Title from './title.js';
import * as Sky from './sky.js';
import { ELEMENTS, STYLES } from './trees.js';
import { CLOSE, forFoe, forItem } from './closeups.js';
import { FAREWELLS } from './farewells.js';
import { CASINOS, SMITHS, RED, WHEEL, SPOTS, face as cardFace, suit, total } from './casino.js';

const $ = id => document.getElementById(id), { W, H } = E;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const between = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const any = a => a[Math.floor(Math.random() * a.length)];
/** How long to stay on each line of a fight, and how slowly things move. New players get the slowest. */
const PACE = [['Slow', 2.1], ['Normal', 1.45], ['Fast', .9]];
let G = null, busy = false, target = 0, menu = 'main', walking = 0, skip = false;

/* ---------- storage ---------- */
const mem = {};
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return mem[k] || null; } }, set(k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: keep playing */ } }, del(k) { delete mem[k]; try { localStorage.removeItem(k); } catch { /* same */ } } };
const meta = Object.assign({ runs: 0, best: 0, wins: 0, kills: 0, last: [], mute: false }, store.get('s9.meta'));
const keep = () => { if (G?.ach.some(k => !meta.ach[k])) { for (const k of G.ach) meta.ach[k] ||= 1; store.set('s9.meta', meta); } }; // achievements outlive the run
const save = () => { keep(); if (G && !G.dead && !G.won) store.set('s9.save', G); };
function endRun() { // recorded once, the moment it happens, so closing the app changes nothing
  keep(); store.del('s9.save'); meta.runs++; meta.best = Math.max(meta.best, G.floor); meta.kills += G.s.kills; if (G.won) meta.wins++;
  meta.last.unshift({ f: G.floor, l: G.hero.lvl, by: G.won ? 'Got the laundry' : G.dead.by }); meta.socks += E.socks(G); if (G.mode === 'hardcore') { meta.hard = Math.max(meta.hard || 0, G.floor); if (G.won) meta.hardWins = (meta.hardWins || 0) + 1; } meta.last.length = Math.min(8, meta.last.length); store.set('s9.meta', meta);
}

/* ---------- sound ---------- */
meta.quiet ??= meta.mute; meta.book ||= {}; meta.react ||= {}; meta.tricks ||= {}; meta.drawer ||= []; meta.socks ||= 0; meta.arcade ||= {}; meta.shelf ||= []; meta.ach ||= {}; delete meta.soon; delete meta.daily; meta.close ||= { seen: [], wait: 0 };
const pace = () => PACE[meta.speed ?? 0][1], paced = () => { document.documentElement.style.setProperty('--pace', pace()); FX.speed(pace() ** .6); }; paced();
const sound = () => setAudio({ sfx: !meta.mute, music: !meta.quiet }); sound();
const PLACE = { kitchen: 'home', stairs: 'dread', laundry: 'dread', open: 'dread', fold: 8 };
function tune(rage = false) { // the right song for whatever is on screen
  if (!G) return setMusic('dread'); if (tale?.steps[tale.i]) return setMusic(PLACE[tale.steps[tale.i].bg]); if (G.dead) return setMusic(null); if (G.won) return setMusic('home');
  const B = G.battle; if (G.map.home) return setMusic('home'); if (B?.bye || adieu) return setMusic('sad'); setMusic(G.floor - 1, !B ? 'calm' : B.tier === 'boss' ? 'boss' : 'fight', !!B && B.tier === 'boss' && (rage || !!B.foes[0].rage));
}

let adieu = null; // the sad ending on screen: { s, f, i, kids, rest }
/* ---------- text helpers ---------- */

const rar = i => `<b style="color:${RARITY[i.rar].color}">${esc(i.name)}</b>`;
const shades = { 0: '#8f8474', 1: '#4a9a6c', 2: '#3f7fb0', 3: '#9a4cb4', 4: '#b88a1e' };
const USEPIC = { snack: ['food'], trout: ['trout', ['#8fb0c4', '#5a7f96', '#dff0f7']], burrito: ['burrito', ['#d9b98a', '#a9854f', '#c3cad0']], soda: ['can', ['#4a78c0', '#2f5188', '#cfd6dc']], bomb: ['bomb'], smoke: ['bomb'], soap: ['can', ['#7fe0c3', '#3f9a80', '#fff']], manual: ['book', ['#6fc3ff', '#2f6fa0', '#fff']] };
const icon = i => i.kind === 'odd' ? spriteURL(...ODD[i.key].pic) : i.kind === 'use' ? spriteURL(...(USEPIC[i.key] || ['food'])) : spriteURL(i.slot, [RARITY[i.rar].color, shades[i.rar], '#fff']);
const my = () => PETS[G?.pet.kind] || PETS.goose, petURL = () => spriteURL(my().sprite), folk = f => [npc(f.look), f.pal];
const costume = k => CLASSES[k] ? [npc(CLASSES[k].look), CLASSES[k].pal] : ['hero'], heroPic = () => costume(G?.hero.cls);
const modText = m => Object.entries(m).filter(([k]) => MOD_LABEL[k]).map(([k, v]) => `${v > 0 ? '+' : ''}${Number(v)}${MOD_LABEL[k][0] === '%' ? '' : ' '}${MOD_LABEL[k]}`).join(', ');
function delta(i, cur) {
  const a = i.mods, b = cur?.mods || {}, d = [...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, (a[k] || 0) - (b[k] || 0)]).filter(([k, v]) => v && MOD_LABEL[k]);
  return d.map(([k, v]) => `<span class="${v > 0 ? 'up' : 'down'}">${v > 0 ? '+' : ''}${v}${MOD_LABEL[k][0] === '%' ? '' : ' '}${MOD_LABEL[k]}</span>`).join(', ') || 'no change';
}
const upTag = i => E.isUpgrade(G, i) ? '<span class="better">Upgrade</span>' : '';
/** Fire, melee and so on, as small colored tags. */
const tagOf = k => { const d = ELEMENTS[k] || STYLES[k]; return d ? `<i class="el" style="--c:${d.color}">${d.name}</i>` : ''; }, kinds = i => i.ty ? tagOf(i.ty) + tagOf(i.el) : '';
function describe(i, compare = true) {
  if (i.kind === 'odd') return `<small>${ODD[i.key].desc}</small>`;
  if (i.kind === 'use') return `<small>${CONSUMABLES[i.key]?.desc || ''}</small>`;
  const cur = G.hero.gear[i.slot], lore = i.lore ? `<small><em>${esc(i.lore)}</em></small>` : '', kind = `<small>${RARITY[i.rar].name} ${SLOTS[i.slot].name.toLowerCase()}: ${modText(i.mods)}</small>${kinds(i)}`;
  if (!compare || cur?.id === i.id) return kind + lore;
  return kind + `<small>${cur ? `Instead of your ${esc(cur.name)}` : `Your ${SLOTS[i.slot].name.toLowerCase()} slot is empty`}: ${delta(i, cur)}</small>` + lore;
}
const row = (i, btn, cmp = true) => `<div class="row"><img alt="" src="${icon(i)}"><div>${rar(i)}${cmp && i.kind === 'gear' ? upTag(i) : ''}${describe(i, cmp)}</div>${btn}</div>`;
const bar = (cls, v, m, label = `${Math.max(0, v)}/${m}`) => `<div class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, 100 * v / m))}%"></i><span>${label}</span></div>`;

/* ---------- sheets ---------- */
let acts = {};
function sheet(title, body, foot, handlers = {}, extra = '') {
  walking++; $('toasts').replaceChildren(); acts = { close: closeSheet, to: k => { (G && k in TABOF) && (lastTab[TABOF[k]] = k); main[k](); }, ...handlers };
  $('sheet').innerHTML = `<div><header><h2>${title}</h2>${extra}</header><div class="body">${body}</div><footer>${foot}</footer></div>`;
  $('sheet').hidden = false; const p = $('sheet').querySelector('.talk p'); if (p && p.textContent !== lastSaid) talk(p, title.replace(/^Fight (.*)\?$/, '$1')); else if (!p) hush(); lastSaid = p?.textContent;
}
let lastSaid; // so that buying something does not make them start over
/** Let somebody say what is in el. */
const talk = (el, name, deep, how) => { if (!meta.novoice) speak(el, voiceOf(name, deep), { quiet: calm, ...how }); };
document.addEventListener('pointerdown', e => { if (e.target.closest('#sheet .body, #say') && !e.target.closest('button')) hush(); });
// Two buttons on the map open these six screens as tabs.
const TABOF = { gear: 'pack', bag: 'pack', boxes: 'pack', hero: 'me', levels: 'me', skills: 'me', pet: 'me' }, lastTab = { pack: 'gear', me: 'hero' };
const tabs = cur => `<div class="tabs top">${Object.entries({ pack: { gear: 'Gear', bag: 'Items', boxes: `Boxes${G.boxes.length ? ` (${G.boxes.length})` : ''}` }, me: { hero: 'Stats', levels: `Level up${E.owed(G) ? ` (${E.owed(G)})` : ''}`, skills: 'Skills', pet: my().name } }[TABOF[cur]]).map(([k, t]) => `<button aria-pressed="${k === cur}" data-act="to:${k}">${t}</button>`).join('')}</div>`;
/** Your health and juice, and how they just changed. was: [health, juice] before. */
const vitals = was => { const s = E.stats(G), h = G.hero, t = (n, a, b, m) => `${n} ${a !== undefined && a !== b ? `${a} → ${b}` : b}/${m}`; return `<div class="vitals">${bar('', h.hp, s.hp, t('Health', was?.[0], h.hp, s.hp))}${bar('mp', h.mp, s.mp, t('Juice', was?.[1], h.mp, s.mp))}</div>`; };
/** What using an item would do to your bars, found by using it on a copy of you. */
function gains(i) {
  if (i.kind !== 'use' || !(CONSUMABLES[i.key].heal || CONSUMABLES[i.key].mp)) return ''; const C = JSON.parse(JSON.stringify(G)), h = G.hero; C.battle = null; if (!E.useItem(C, i.id)) return ''; const a = C.hero.hp !== h.hp, b = C.hero.mp !== h.mp;
  return `${a ? `<span class="gain">Health ${h.hp} → ${C.hero.hp}</span>` : ''}${b ? `<span class="gain mp">Juice ${h.mp} → ${C.hero.mp}</span>` : ''}${a || b ? '' : '<span class="gain full">You are already full</span>'}`;
}
const closeBtn = (t = 'Close') => `<button data-act="close">${t}</button>`;
let up = null; // the title menu to go back to: 'play' or 'more'
function closeSheet() { hush(); lastSaid = 0; if (!G && up) return main[up](); $('sheet').hidden = true; settle(); }
function resheet(fn) { const y = $('sheet').querySelector('.body')?.scrollTop || 0; fn(); $('sheet').querySelector('.body').scrollTop = y; }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; const [a, ...r] = b.dataset.act.split(':');
  if (acts[a] && $('sheet').contains(b)) { sfx.tap(); acts[a](...r); } else if (main[a] && !$('sheet').contains(b)) { sfx.tap(); main[a](...r, e); }
});
function toast(t, line) {
  const b = document.createElement('button'); b.innerHTML = `<b>${esc(t)}</b>${esc(line)}`; b.onclick = () => b.remove(); $('toasts').append(b); if (/ceiling|^Mom/.test(t) && !G?.battle) talk(b, t.split(',')[0], 1, { quiet: true, all: true });
  while ($('toasts').children.length > 2) $('toasts').firstChild.remove(); setTimeout(() => b.remove(), 6500);
}

/* ---------- title ---------- */
function title() {
  G = null; adieu = null; tale = null; up = null; tune(); $('game').hidden = true; $('sheet').hidden = true; $('title').hidden = false;
  $('title').innerHTML = `<canvas id="hall" role="img" aria-label="A wizard waiting in front of some dryers"></canvas><header><h1>Sublevel Nine</h1></header><nav><button class="hot big" data-act="play">Play</button><button class="big" data-act="more">More</button></nav>`; Title.show($('hall'), calm);
}
const leave = { close() { up = null; $('sheet').hidden = true; } }, item = (act, name, note = '', cls = '') => `<button class="pick ${cls}" data-act="to:${act}"><b>${name}</b>${note ? `<small>${note}</small>` : ''}</button>`;
function enter() {
  $('title').hidden = true; $('game').hidden = false; $('sheet').hidden = true; $('story').hidden = true; tale = null; up = null; adieu = null; where = -1; menu = 'main'; target = 0; theme(); tune(); size(); cam = null; log(G.s.steps ? '' : 'Tap where you want to go. Hold to keep running.'); refresh(); settle(); if (G.map.home && !G.s.steps && G.scene === undefined) toast('Mom, from downstairs', '“Sweetie? Can you come here a second?”');
}
const theme = () => { const f = G.map.home ? HOUSE[5] : FLOORS[G.floor - 1], r = document.documentElement.style; r.setProperty('--wall', f.wall); r.setProperty('--face', f.face); r.setProperty('--tile', f.tile); };
const log = m => { hush(); $('log').textContent = m; };
function intro() {
  const f = FLOORS[G.floor - 1];
  sheet(`<span class="floor">Floor ${G.floor}</span>`, `<h3 class="floor">${f.name}</h3><p class="floor">${f.intro}</p>${G.map.twist ? `<div class="twist"><b>${TWISTS[G.map.twist][0]}</b><p>${TWISTS[G.map.twist][1]}</p></div>` : ''}${G.map.hard ? '<div class="twist"><b>The scary stairs</b><p>Everything here is tougher, and carrying better things.</p></div>' : ''}${G.floor === 1 ? `<div class="row"><img alt="" src="${petURL()}"><div><b>${my().name} the ${my().kind}</b><small>Finds chests, fights on command, and grows as you win. Spare gear is a treat.</small></div></div>` : ''}`, closeBtn('Start exploring'));
}

/* ---------- main buttons ---------- */
const main = {
  play() {
    up = 'play'; const s = store.get('s9.save'), ok = E.valid(s);
    sheet('Play', `${ok ? item('cont', 'Load game', s.map.home ? 'At home. So far.' : `${s.mode === 'hardcore' ? 'Hardcore. ' : ''}Floor ${s.floor}, level ${s.hero.lvl}. ${FLOORS[s.floor - 1].name}`, 'hotpick') : ''}${item('fresh', 'New game', ok ? 'Starts over from your bedroom' : 'It is one flight of stairs. You will be fine.', ok ? '' : 'hotpick')}${item('drawer', 'Sock Drawer', `${meta.socks} sock${meta.socks === 1 ? '' : 's'} to spend on things you keep`)}`, closeBtn('Back'), leave);
  },
  more() { up = 'more'; sheet('More', `${item('settings', 'Settings')}${item('arcade', 'Mini games')}${item('trophies', 'Achievements', `${Object.keys(meta.ach).length} earned so far`)}${item('book', 'Monster Book')}${item('records', 'Records')}${item('help', 'How to play')}`, closeBtn('Back'), leave); },
  settings() { sheet('Settings', `${switches()}<h3>Load a save code</h3><textarea id="code" aria-label="Save code" placeholder="Paste a code that starts with S9-"></textarea><p id="codemsg"></p>`, `${closeBtn('Back')}<button class="mint" data-act="load">Load code</button>`, { flip: k => flip(k, main.settings), load() { const g = E.decode($('code').value); if (!g) { $('codemsg').textContent = 'That code did not work. Check that you copied all of it.'; return; } G = E.migrate(g); save(); enter(); } }); },
  trophies() {
    const l = ACHIEVEMENTS.filter(a => meta.ach[a[0]]);
    sheet('Achievements', `<p>${l.length ? `You have earned ${l.length}. There are more. We are not going to tell you what they are.` : 'Nothing yet. They tend to happen when you least expect it.'}</p>${l.map(a => `<div class="row"><img alt="" src="${boxTint(a[2])}"><div><b>${a[1]}</b><small>${did(a[0])}. ${a[3]}</small></div></div>`).join('')}`, closeBtn('Back'));
  },
  cont() { G = E.migrate(store.get('s9.save')); save(); enter(); },
  drawer() {
    sheet('Sock Drawer', `<p>Every run brings home socks, even the bad ones. Spend them on things you keep for good.</p>${Object.entries(DRAWER).map(([k, d]) => { const own = meta.drawer.includes(k), pic = d.cls ? spriteURL(...costume(d.cls)) : d.pet ? spriteURL(PETS[d.pet].sprite) : spriteURL('oddsock', ['#7fe0c3', '#3f9a80', '#ff7a8a']); return `<div class="row"><img alt="" src="${pic}"><div><b>${d.name}</b><small>${d.desc}</small></div>${own ? '<small>Yours</small>' : `<button class="mint" ${meta.socks < d.cost ? 'disabled' : ''} data-act="get:${k}">${d.cost} socks</button>`}</div>`; }).join('')}`, closeBtn(), { get(k) { if (meta.socks < DRAWER[k].cost || meta.drawer.includes(k)) return; meta.socks -= DRAWER[k].cost; meta.drawer.push(k); store.set('s9.meta', meta); sfx.level(); resheet(main.drawer); } }, `<b style="color:var(--gold)">${meta.socks} sock${meta.socks === 1 ? '' : 's'}</b>`);
  },
  pack() { main[G.boxes.length ? 'boxes' : lastTab.pack](); }, me() { main[lastTab.me](); }, crack() { walkCrack(); },
  fresh() {
    const go = hardcore => { G = E.newGame(undefined, { extra: [...meta.drawer], home: true, hardcore }); save(); enter(); }, had = E.valid(store.get('s9.save'));
    sheet('New game', `${had ? '<p style="margin-bottom:12px"><b>This replaces the run you have now.</b></p>' : ''}<button class="pick hotpick" data-act="normal"><b>Normal</b><small>If you go down, somebody drags you back to town. It costs a quarter of your gold, and you keep everything else.</small></button><button class="pick" data-act="hard"><b>Hardcore</b><small>One life. Monsters are tougher, and the inn charges you. You bring home twice the socks.</small></button>`, closeBtn(had ? 'Keep my run' : 'Back'), { normal: () => go(false), hard: () => go(true) });
  },
  records() { sheet('Records', `<div class="grid"><div><b>${meta.best || 0}</b><small>deepest floor</small></div><div><b>${meta.runs}</b><small>runs ended</small></div><div><b>${meta.wins}</b><small>escapes</small></div>${meta.hard ? `<div><b>${meta.hard}</b><small>deepest in hardcore</small></div>` : ''}</div><h3>Recent trips</h3>${meta.last.map(l => `<div class="row"><div><b>${esc(l.by)}</b><small>Floor ${l.f}, level ${l.l}</small></div></div>`).join('') || '<p>No trips finished yet. The laundry is waiting.</p>'}`, closeBtn('Back')); },
  help() { sheet('How to play', `<h3 style="margin-top:0">Exploring</h3><p>Tap anywhere on the map to walk there. Tap a person, a monster or a thing to go straight to it. Tap somewhere new to stop or turn. Press and hold to keep running toward your finger. The buttons along the bottom of the map take you to other rooms, or to anything in view. Tap yourself to wait a turn. Monsters move when you do.</p><h3>Each floor</h3><p>Nobody is going to tell you what to do. If you are lost, ask somebody. Each floor has a town, where nothing will bite you. It has a shop, an inn, a kitchen, a fountain, two stands and someone with a story to tell. Some have a furnace, a library, a casino, or an armory that sells legendary gear. Look for the painted signs. Hear the whole story for a gift.</p><h3>Out of town</h3><p>Monsters get tougher the farther you walk from town, and they carry more XP. Beat them and they come back, so you can fight in one place for as long as you like. The ones far below your level are hardly worth anything. </p><h3>Small dungeons</h3><p>Every floor has two or three, with steps going down. Each is a few rooms, a locked door with a key hidden somewhere nearby, and a mini boss at the end. You can climb out whenever you like. Mini bosses come back too, more slowly.</p><h3>The boss</h3><p>The boss is behind a gate. You can walk in whenever you like, but it locks behind you, and there is no running away.</p><h3>In town</h3><p>The inn restores everything, and everything outside comes back while you sleep. The fountain restores half your health and all your juice, and fills up again after three fights. A meal from the kitchen lasts six fights. A furnace makes gear you are wearing better, up to five times for each piece.</p><h3>Fighting</h3><p>Watch what they do. When one winds up and starts to shake, choose Guard on your next turn. Guarding cuts damage by 65%, blocks ailments and restores juice, which powers skills. Tap an enemy to target it. If it all goes by too fast or too slow, change the speed in the menu.</p><h3>Your build</h3><p>Weapons and skills are melee, ranged or magic, and many are also fire, frost, lightning, poison or bleed. Gear and your skill tree make some of those stronger, so pick a favorite.</p><h3>Leveling up</h3><p>Every level gives you one point for a trait (Muscle, Guts, Feet, Brains or Heart) and one for your skill tree. Traits unlock something new at 5, 10 and 18 points. Most of the tree can be learned again later, for more. Every five levels you get promoted and pick a bonus.</p><h3>Being creative</h3><p>Odd items do nothing until you try them on somebody. In a fight, open Items and tap Try it. You can also use food, potions and spare gear this way, or just Talk. If nothing happens, you keep the item. What works is written in your Monster Book. Every boss can be beaten in ways that are not fighting.</p><h3>Secrets</h3><p>Every floor hides a room behind a cracked wall. People you meet know where, and somebody on each floor knows something about the boss. You can also pick a fight with any of them, but word gets around. Some are already in a fight. You can help, or keep walking.</p><h3>Games and friends</h3><p>Every floor has one mini game and one puzzle, with prizes. Some prizes are useful. Some are a spoon. People marked with ! will fight beside you if you do them a favor, but nothing can heal them, so they never stay for long.</p><h3>Gear</h3><p>You can wear seven things: a weapon (attack), hat (juice), outfit (health and defense), shoes (speed), gloves (crits), a ring (one kind of damage) and a charm (special bonuses). Your bag never fills up. The Gear screen shows what each item would replace.</p><h3>Your pet</h3><p>The pet meter fills by one each turn, or two when you guard. When it is full, give an order for free. Your pet levels up from every fight you win, and much faster if you feed it spare gear. New levels teach it new orders.</p><h3>Skills</h3><p>Skills get stronger the more you use them. Each has five levels.</p><h3>Monsters</h3><p>The Monsters button opens your Monster Book. In a fight, tap About to read up on what you are facing.</p><h3>Loot</h3><p>Ordinary monsters carry common things. Mini bosses carry uncommon to epic gear, and bosses carry the best there is. Boxes are rare: they come from doing something remarkable.</p><h3>Sound</h3><p>If you hear nothing on an iPhone, check that it is not in silent mode. Music and effects have their own switches in the Menu.</p><h3>Losing</h3><p>In a normal game you wake up back in town with a quarter of your gold gone. In hardcore, losing ends the run, but you bring home socks to spend in the Sock Drawer. The game saves after every move, so you can close it at any time.</p>`, closeBtn('Got it'), G ? {} : { close: () => { $('sheet').hidden = true; } }); },
  gear, bag, boxes, pet, hero, book, about() { if (!busy && G?.battle) about(G.battle.foes); }, menu: options, go: k => walkRoom(+k), near: id => walkEnt(+id),
  sub(m) { menu = m; controls(); }, order(id) { battleAct({ t: 'pet', id, target }); }, foe(n) { if (G.battle?.foes[n].hp > 0) { target = +n; drawBattle(); } },
  atk() { battleAct({ t: 'attack', target }); }, guard() { battleAct({ t: 'guard' }); }, flee() { battleAct({ t: 'flee' }); },
};
const SW = { mute: ['Sound effects', 1], quiet: ['Music', 1], novoice: ['Talking sounds', 1], noscare: ['Jump scares', 1] };
const switches = () => load() || Object.entries(SW).map(([k, [name, inv]]) => { const on = !!meta[k] !== !!inv; return `<button class="pick switch" role="switch" aria-checked="${on}" data-act="flip:${k}"><b>${name}</b><span>${on ? 'On' : 'Off'}</span><i></i></button>`; }).join('') + `<button class="pick switch" data-act="flip:speed"><b>Fight and text speed</b><span>${PACE[meta.speed ?? 0][0]}</span></button>`;
const flip = (k, again) => { if (k === 'speed') { meta.speed = ((meta.speed ?? 0) + 1) % 3; paced(); store.set('s9.meta', meta); return resheet(again); } if (k === 'noscare' && !meta[k]) lastOne(); meta[k] = !meta[k]; if (k === 'noscare') load(); store.set('s9.meta', meta); sound(); resheet(again); };
function options() {
  sheet('Menu', `${switches()}<button class="pick" data-act="help"><b>How to play</b></button><button class="pick" data-act="quit"><b>Save and go to title</b></button><h3>Save code</h3><p>Copy this to move your run to another device, or as a backup.</p><textarea id="code" readonly aria-label="Save code">${E.encode(G)}</textarea><button class="pick mint" data-act="copy"><b>Copy code</b></button>`, closeBtn(), {
    flip: k => flip(k, options), help: main.help, quit() { save(); title(); },
    async copy() { const b = $('sheet').querySelector('[data-act=copy] b'); try { await navigator.clipboard.writeText($('code').value); b.textContent = 'Copied'; } catch { $('code').select(); b.textContent = 'Press and hold the code to copy'; } },
  });
}

/* ---------- inventory ---------- */
/** What there is to choose on a level: a promotion every five, a trait and a star every time. just: you got here by leveling up, so the tree gets its big entrance. */
function levelUp(just) {
  const h = G.hero, jobs = E.offers(G), next = 5 * (h.jobs.length + 1), again = () => { save(); refresh(); $('sheet').hidden ? levelUp(just) : resheet(() => levelUp(just)); }, s = n => n === 1 ? '' : 's';
  const work = Object.entries(TRAITS).map(([k, t]) => { const n = h.tr[k] || 0, i = STEPS.findIndex(v => n < v), p = t.perks[i]; return `<button class="pick trait" ${h.tp ? '' : 'disabled'} data-act="train:${k}"><img alt="" src="${spriteURL(...t.icon)}"><b>${t.name} ${n}</b><small>${t.gives}<br>${p ? `At ${STEPS[i]}: ${p[1].charAt(0).toLowerCase() + p[1].slice(1)}` : 'You have everything it unlocks'}</small></button>`; }).join('');
  const have = Object.entries(TRAITS).flatMap(([k, t]) => t.perks.filter((_, i) => (h.tr[k] || 0) >= STEPS[i])), got = [...h.jobs.map(k => [JOB[k].name, JOB[k].desc]), ...have];
  sheet(just ? `Level ${h.lvl}!` : E.title(G), `${just ? '' : tabs('levels')}${jobs.length ? `<h3 class="promo">You are being promoted</h3><p>Pick one. It is yours for the whole run.</p>${jobs.map(k => `<button class="pick job" data-act="job:${k}"><b>${JOB[k].name}</b><small>${JOB[k].desc}</small></button>`).join('')}` : ''}
  <h3>${h.tp ? `Work on something: ${h.tp} point${s(h.tp)}` : 'What you have worked on'}</h3>${work}<h3>Skill tree</h3><button class="pick starry" data-act="tree"><b>${h.pts ? `Spend ${h.pts} point${s(h.pts)}` : 'Look at your tree'}</b><small>${h.pts ? 'New stars, or better versions of the ones you have' : 'You get a point every level'}</small></button>${jobs.length || h.jobs.length > 3 ? '' : `<p><small>Next promotion at level ${next}.</small></p>`}${got.length ? `<h3>What you have earned</h3>${got.map(([a, b]) => `<div class="row"><div><b>${a}</b><small>${b}</small></div></div>`).join('')}` : ''}`, just ? `${closeBtn('Later')}<button class="hot" data-act="tree">Skill tree</button>` : closeBtn(), {
    train(k) { if (E.train(G, k)) { const p = STEPS.indexOf(h.tr[k]); p < 0 ? sfx.tap() : sfx.level(); again(); if (p >= 0) toast(TRAITS[k].perks[p][0], TRAITS[k].perks[p][1]); } },
    job(k) { if (E.promote(G, k)) { sfx.loot(); again(); toast(`You are now: ${E.title(G)}`, JOB[k].desc); } }, tree: () => skyTree(just),
  }, `<small>Level ${h.lvl}</small>`);
}
main.levels = () => levelUp();
/** The skill tree takes over the whole screen. Back to wherever you were afterwards. The long fall into the sky is only for leveling up. */
function skyTree(scene) {
  if (Sky.isOpen() || G.battle || !E.treeOf(G)) return; const from = !$('sheet').hidden && !scene; walking++; letGo(); $('toasts').replaceChildren(); if (scene) $('sheet').hidden = true; setMusic(null);
  const star = n => E.treeOf(G).stars[n];
  Sky.open({ tree: E.treeOf(G), name: E.title(G), hero: spriteURL(...heroPic()), sfx, calm, scene, points: () => G.hero.pts, taken: () => G.hero.tree, can: n => E.reachable(G, n), rank(n) { const k = E.rank(G, n), need = RANKS[k]; return !k ? 'Can be learned up to three times' : `Learned ${['once', 'twice', 'three times'][k - 1]}${need > G.hero.lvl ? `. Again at level ${need}` : ''}`; }, info: n => { const s = star(n); return { name: s.n || PERKS[s.k].name, desc: PERKS[s.k].desc, hue: PERKS[s.k].hue || '#cfd8ff', rule: PERKS[s.k].rule }; }, learn(n) { const ok = E.light(G, n); if (ok) { save(); refresh(); } return ok; }, close() { tune(); refresh(); if (from) levelUp(); else settle(); } });
}
main.tree = () => skyTree();
let slotTab = 'weapon';
function gear() {
  const spare = k => G.bag.filter(i => i.kind === 'gear' && i.slot === k).sort((a, b) => E.power(b, G) - E.power(a, G)), cur = G.hero.gear[slotTab], sp = spare(slotTab);
  sheet('Bag', `${tabs('gear')}<div class="slots">${Object.entries(SLOTS).map(([k, d]) => { const i = G.hero.gear[k], n = spare(k), up = n.some(x => E.isUpgrade(G, x)); return `<button aria-pressed="${k === slotTab}" data-act="slot:${k}"><img alt="" src="${i ? icon(i) : spriteURL(k, ['#6a5470', '#55405b', '#7a6480'])}"><b>${d.name}</b><small>${up ? '<span class="better">Upgrade</span>' : n.length ? `${n.length} spare` : 'No spares'}</small></button>`; }).join('')}</div>
  <h3>Wearing now</h3>${cur ? row(cur, '', false) : `<p>Nothing in your ${SLOTS[slotTab].name.toLowerCase()} slot.</p>`}<h3>Swap for</h3>${sp.map(i => `<div class="row"><img alt="" src="${icon(i)}"><div>${rar(i)}${upTag(i)}<small class="diff">${delta(i, cur)}</small>${kinds(i)}${i.lore ? `<small><em>${esc(i.lore)}</em></small>` : ''}</div><button class="${E.isUpgrade(G, i) ? 'mint' : ''}" data-act="wear:${i.id}">Swap</button></div>`).join('') || `<p>No spare ${SLOTS[slotTab].name.toLowerCase()}s. ${SLOTS[slotTab].name} gives: ${SLOTS[slotTab].job.toLowerCase()}.</p>`}`, closeBtn(), {
    slot(k) { slotTab = k; gear(); }, wear(id) { E.equip(G, +id); if (Object.values(G.hero.gear).some(i => i?.id === +id && i.cursed)) pa('curse'); save(); refresh(); resheet(gear); },
  });
}
const byName = (a, b) => a.name.localeCompare(b.name);
function bag(was, said) {
  const seen = {}, use = G.bag.filter(i => i.kind !== 'gear' && (seen[i.key] = (seen[i.key] || 0) + 1) === 1).sort(byName);
  sheet('Bag', `<div class="stuck">${tabs('bag')}${vitals(Array.isArray(was) ? was : null)}</div>` + (use.map(i => `<div class="row"><img alt="" src="${icon(i)}"><div>${rar(i)}${seen[i.key] > 1 ? `<span class="qty">×${seen[i.key]}</span>` : ''}${describe(i)}${gains(i)}</div>${i.kind === 'odd' || ['bomb', 'smoke', 'soap'].includes(i.key) ? '<small>Try it in a fight</small>' : `<button class="mint" data-act="use:${i.id}">Use</button>`}</div>`).join('') || '<p>No items left. The safe room has a shop.</p>'), closeBtn(), {
    use(id) { const it = G.bag.find(i => i.id === +id), was = [G.hero.hp, G.hero.mp], m = E.useItem(G, +id); if (m) sfx.hit(FX.ITEM_FX[it.key] || 'juice'); save(); refresh(); resheet(() => bag(was, m)); },
  }, said ? `<small>${said}</small>` : '');
}
const petMods = () => { const m = {}, l = G.pet.lvl - 1; for (const [k, v] of Object.entries(my().mods)) m[k] = Math.round(v + (my().grow[k] || 0) * l); return m; };
function pet() {
  const p = G.pet, bite = E.petBite(G), food = G.bag.filter(i => i.kind === 'gear' || i.key === 'trout').sort((a, b) => (b.key === 'trout') - (a.key === 'trout') || E.isUpgrade(G, a) - E.isUpgrade(G, b) || E.power(a, G) - E.power(b, G));
  sheet(my().name, `${tabs('pet')}<img class="hero" alt="" src="${petURL()}">${bar('xp', p.xp, E.petNeed(p.lvl), `${p.xp}/${E.petNeed(p.lvl)} to level ${p.lvl + 1}`)}
  <div class="row"><div><b>Jumps in by itself</b><small>${Math.round(bite.odds * 100)}% of the time after you hit something, for ${Math.round(bite.mult * 100)}% of your attack. Stronger every level, and there is no top level.</small></div></div>
  <h3>How ${my().name} levels up</h3><p>Win fights: +1 for monsters, +3 for a mini boss, +5 for a boss. Or feed ${my().name} gear you do not need. A fish is a feast.</p>${food.slice(0, 3).map(i => row(i, `<button class="${E.isUpgrade(G, i) ? '' : 'mint'}" data-act="feed:${i.id}">Feed +${E.petFood(i)}</button>`)).join('') || '<p style="margin-top:8px">You have no spare gear right now.</p>'}${food.length > 3 ? `<p><small>And ${food.length - 3} more after these.</small></p>` : ''}
  <h3>Orders</h3><p>Free to use in a fight when the pet meter is full.</p>${Object.values(my().orders).map(o => `<div class="row ${p.lvl < o.lvl ? 'off' : ''}"><div><b>${o.name}</b><small>${o.desc}</small></div>${p.lvl < o.lvl ? `<small>Level ${o.lvl}</small>` : ''}</div>`).join('')}
  <div class="row"><div><b>Nose</b><small>${PET.nose}${p.lvl >= 4 ? ' ' + PET.nose4 : ' From level 4, mini bosses too.'}</small></div></div><div class="row"><div><b>${my().trait}</b><small>${modText(petMods())}. Grows with each level.</small></div></div>`, closeBtn(), {
    feed(id) { const f = E.feed(G, +id); if (f) f.ups ? sfx.level() : sfx.hit('bite'); save(); refresh(); resheet(pet); jolt($('sheet').querySelector('.hero'), 'lunge'); if (f?.ups) $('sheet').querySelector('header small').textContent = `Level ${G.pet.lvl}!`; },
  }, `<small>Level ${p.lvl}</small>`);
}
function boxes() {
  const got = ACHIEVEMENTS.filter(a => G.ach.includes(a[0]));
  sheet('Bag', `${tabs('boxes')}${G.boxes.map((b, n) => `<div class="row"><img alt="" src="${boxPic(b)}"><div><b style="color:${BOXES[b.tier].color}">${BOXES[b.tier].name}</b>${why(b)}</div><button class="mint" data-act="open:${n}">Open</button></div>`).join('') || '<p>No boxes to open right now.</p>'}
  <h3>Where do they come from?</h3><p>Only from remarkable things: the hardest achievements, and beating a boss in a way nobody planned for. Small achievements pay gold.</p>${got.length ? `<h3>Earned this run</h3>${got.map(a => `<div class="row"><img alt="" src="${boxTint(a[2])}"><div><b>${a[1]}</b><small>${did(a[0])}</small></div></div>`).join('')}` : ''}`, closeBtn(), {
    open(n) {
      const r = E.openBox(G, +n); save(); refresh(); sfx.loot();
      sheet(BOXES[r.box.tier].name, `<img class="box" alt="" src="${boxPic(r.box)}"><div style="text-align:center;margin-bottom:10px">${why(r.box)}</div>${r.items.map(i => row(i, i.kind === 'gear' && G.bag.includes(i) ? `<button class="mint" data-act="wear:${i.id}">Equip</button>` : '')).join('')}<div class="row"><b style="color:var(--gold)">${r.gold} gold</b></div>`, `${closeBtn('Done')}${G.boxes.length ? `<button class="hot" data-act="open:0">Open next (${G.boxes.length})</button>` : ''}`, { open: acts.open, wear(id) { E.equip(G, +id); save(); refresh(); $('sheet').querySelector(`[data-act="wear:${id}"]`).outerHTML = '<small>Equipped</small>'; } });
    },
  });
}
const why = b => `<p>${esc(b.how)}</p><small>${b.title ? `“${esc(b.title)}”, floor` : 'Floor'} ${b.floor}</small>`;
const boxPic = b => boxTint(b.tier);
const tints = {}; // recolour the wooden chest by tier
function boxTint(t) {
  if (tints[t]) return tints[t]; const s = sprite('chest'), c = document.createElement('canvas'); c.width = c.height = 18; const x = c.getContext('2d'); x.drawImage(s, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = .55; x.fillStyle = BOXES[t].color; x.fillRect(0, 0, 18, 18); return tints[t] = c.toDataURL();
}
function hero() {
  const s = E.stats(G), h = G.hero, show = [['Attack', s.atk], ['Defense', s.def], ['Speed', s.spd], ['Luck', s.luck], ['Crit', s.crit + '%'], ['Lifesteal', s.steal + '%'], ['Thorns', s.thorns + '%'], ['Juice/turn', s.regen]], build = [...Object.keys(ELEMENTS), ...Object.keys(STYLES)].map(k => [k, s[k], ELEMENTS[k] ? s[ELEMENTS[k].on] : 0]).filter(([k, v, n]) => v || n || E.focus(G).has(k));
  sheet(E.title(G), `${tabs('hero')}<div class="grid">${show.map(([k, v]) => `<div><b>${v}</b><small>${k}</small></div>`).join('')}</div><h3>Your kind of fighting</h3>${build.map(([k, v, n]) => `<div class="row build">${tagOf(k)}<div><b>+${v}% damage${n ? `, ${n}% chance on every hit` : ''}</b><small>${(ELEMENTS[k] || STYLES[k]).does}</small></div></div>`).join('')}<button class="pick starry" data-act="to:levels"><b>Level up</b><small>${E.owed(G) ? `${E.owed(G)} thing${E.owed(G) === 1 ? '' : 's'} to choose` : 'Traits, promotions and your skill tree'}</small></button>${friend()}<h3>Wearing</h3>${Object.entries(h.gear).map(([k, i]) => i ? row(i, '', false) : `<div class="row"><small>No ${SLOTS[k].name.toLowerCase()}</small></div>`).join('')}<h3>Learned</h3>${Object.entries(h.perks).map(([k, n]) => `<div class="row"><div><b>${PERKS[k].name}${n > 1 ? ` ×${n}` : ''}</b><small>${PERKS[k].desc}</small></div></div>`).join('') || '<p>Nothing yet.</p>'}<h3>Achievements: ${G.ach.length} of ${ACHIEVEMENTS.length}</h3>${ACHIEVEMENTS.filter(a => G.ach.includes(a[0])).map(a => `<div class="row"><div><b>${a[1]}</b><small>${a[3]}</small></div></div>`).join('')}`, closeBtn(), {}, `<small>Level ${h.lvl}</small>`);
}

/* ---------- monster book ---------- */
const KIND = { break: 'destroys it', friend: 'makes a friend', scare: 'scares it off', sleep: 'stuns it', charm: 'makes it hit its friends', grow: 'makes it stronger', good: 'works', bad: 'makes it angry', meh: 'does nothing' };
const SAID = { nice: 'Being nice', joke: 'A joke', loud: 'Shouting' }, thing = k => k === 'gear' ? 'Spare gear' : k.startsWith('talk:') ? SAID[k.slice(5)] : (ODD[k] || CONSUMABLES[k])?.name;
const learned = n => { const l = Object.entries(meta.react[n] || {}).filter(([, v]) => v !== 'meh'); return l.length ? `<p class="learned">${l.map(([k, v]) => `${thing(k)} ${KIND[v]}`).join('. ')}.</p>` : ''; };
const ways = n => { const l = (SECRETS[n] || []).filter(s => (meta.tricks[n] || []).includes(s.id)); return l.length ? `<p class="learned">Secret wins: ${l.map(s => s.name).join(', ')}</p>` : ''; };
const rankOf = (f, i) => i < f.mobs.length ? 'Monster' : i === beasts(f).length - 1 ? 'Boss' : 'Mini boss', beasts = f => [...f.mobs, ...minis(f), f.boss];
function book() {
  const back = G ? {} : { close: () => { $('sheet').hidden = true; } }, all = FLOORS.flatMap(beasts), met = all.filter(m => m[0] in meta.book).length, at = G?.floor || 1, order = [...FLOORS.keys()].sort((a, b) => (b === at - 1) - (a === at - 1) || a - b);
  sheet('Monster Book', order.map(n => { const f = FLOORS[n], known = beasts(f).some(m => m[0] in meta.book); return known || n === at - 1 ? `<h3>Floor ${n + 1}: ${f.name}</h3>${beasts(f).map((m, i) => m[0] in meta.book ? `<div class="row beast"><img alt="" src="${spriteURL(m[1], m[2])}"><div><b>${m[0]}</b><small>${rankOf(f, i)}. Defeated ${meta.book[m[0]]} time${meta.book[m[0]] === 1 ? '' : 's'}.</small><p>${BESTIARY[m[0]]}</p>${ways(m[0])}${learned(m[0])}</div></div>` : `<div class="row beast off"><img class="dark" alt="" src="${spriteURL(m[1], m[2])}"><div><b>Not met yet</b><small>${rankOf(f, i)}</small></div></div>`).join('')}` : ''; }).join(''), closeBtn(), back, `<small>${met} of ${all.length} met</small>`);
}
/** Who you are fighting. Opens by itself the first time you meet something. */
function about(foes, fresh = false) {
  const kinds = foes.filter((f, i) => foes.findIndex(g => g.name === f.name) === i);
  sheet(fresh ? 'New in your Monster Book' : 'About', kinds.map(f => `<div class="beast big"><img alt="" src="${spriteURL(f.spr, f.pal)}"><h3>${esc(f.name)}</h3><small>Level ${f.lvl}</small><p>${BESTIARY[f.name] || ODDBEASTS[f.name] || 'Just a person, having a day. You could still apologize.'}</p>${ways(f.name)}${learned(f.name)}</div>`).join(''), closeBtn(fresh ? 'Fight' : 'Back'));
}
function meet(foes) { const fresh = foes.filter(f => f.tier !== 'npc' && !(f.name in meta.book)); if (!fresh.length) return; for (const f of fresh) meta.book[f.name] = 0; store.set('s9.meta', meta); about(fresh, true); }

/* ---------- safe room ---------- */
let shopTab = 'buy';
const purse = () => `<b style="color:var(--gold);white-space:nowrap">${G.gold} gold</b>`;
function shop(said) {
  const k = FLOORS[G.floor - 1].keeper, tabs = `<div class="tabs"><button aria-pressed="${shopTab === 'buy'}" data-act="tab:buy">Buy</button><button aria-pressed="${shopTab === 'sell'}" data-act="tab:sell">Sell</button></div>`;
  const list = shopTab === 'buy' ? G.map.shop.map((o, n) => row(o.i, `<button class="mint" ${G.gold < o.p ? 'disabled' : ''} data-act="buy:${n}">${o.p} gold</button>`)).join('') || '<p>Sold out. You did this.</p>' : [...G.bag].sort(byName).map(i => row(i, `<button data-act="sell:${i.id}">${E.sellPrice(G, i)} gold</button>`)).join('') || '<p>You have nothing to sell.</p>';
  sheet(k.name, `<div class="talk"><img alt="" src="${spriteURL(...folk(k))}"><p>“${said || k.line}”</p></div>${way()}${tabs}${vitals()}${list}`, `${fightBtn}${closeBtn('Leave')}`, { way() { const t = E.askWay(G); save(); refresh(); shop(t); }, brawl: () => brawl('shop'), tab(t) { shopTab = t; shop(); }, buy(n) { if (E.buy(G, +n)) sfx.loot(); save(); refresh(); resheet(() => shop()); }, sell(id) { E.sell(G, +id); save(); refresh(); resheet(() => shop()); } }, purse());
}
function story() {
  const g = FLOORS[G.floor - 1].guide, H = G.map.heard, face = `<img alt="" src="${spriteURL(...folk(g))}">`;
  const show = (text, extra = '') => sheet(g.name, `<div class="talk">${face}<p>“${text}”</p></div>${extra}${g.talk.map(([q], n) => `<button class="pick ${H.includes(n) ? 'old' : ''}" data-act="ask:${n}"><b>${q}</b></button>`).join('')}${way()}${H.length < 3 ? '<p><small>Hear their whole story for a gift.</small></p>' : ''}`, `${fightBtn}${closeBtn('Leave')}`, {
    brawl: () => brawl('lore'), way() { const t = E.askWay(G); save(); refresh(); show(t); },
    ask(n) { const gift = E.listen(G, +n); save(); refresh(); if (gift) sfx.loot(); show(g.talk[n][1], gift ? `<h3>“Here. Take this with you.”</h3>${row(gift, gift.kind === 'gear' && G.bag.includes(gift) ? `<button class="mint" data-act="wear:${gift.id}">Equip</button>` : '')}` : ''); },
    wear(id) { E.equip(G, +id); save(); refresh(); $('sheet').querySelector(`[data-act="wear:${id}"]`).outerHTML = '<small>Equipped</small>'; },
  });
  show(g.line);
}
/* ---------- the smith and the casino ---------- */
function smith(id) {
  const n = SMITHS[G.floor], l = G.map.forge || [];
  const show = (said, got) => sheet(n.name, `<div class="talk"><img alt="" src="${spriteURL(...folk(n))}"><p>“${said}”</p></div>${got ? `<h3>Yours now</h3>${row(got, `<button class="mint" data-act="wear:${got.id}">Equip</button>`)}` : ''}${l.length ? `<h3>Legendary, one of each</h3>${l.map((o, i) => `<div class="gilt">${row(o.i, `<button class="mint" ${G.gold < o.p ? 'disabled' : ''} data-act="buy:${i}">${o.p} gold</button>`)}</div>`).join('')}` : '<p>Sold out. The forge is taking a nap.</p>'}`, `${fightBtn}${closeBtn('Leave')}`, { brawl: () => brawl('smith', id), wear: wearHere, buy(i) { const g = E.forge(G, +i); if (!g) return; sfx.hit('smash'); setTimeout(() => sfx.level(), 200); save(); refresh(); show(any(['Good hands. Do not drop it. Do NOT drop it.', 'That one is my favorite. They are all my favorite. That one is, though.', 'No refunds. No returns. No crying in the shop.']), g); } }, purse());
  show(n.line);
}
const cash = v => v.toLocaleString('en-US');
function casino(id) { const e = G.map.e.find(e => e.id === id); dealt = 0; (e.t === 'bj' ? cards : wheel)(e); }
/** Broke, and still here. */
const pity = () => { const i = E.comp(G); return i ? `<p class="note">The house feels bad for you: +1 ${i.name}.</p>` : ''; };
const COURT = { J: [['jester', 'human', 'motley'], ['#c04fb0', '#5a4ad0', '#ffd166', '#e9b48c', '#c04fb0']], Q: [['bun', 'human', 'dress'], ['#d8485a', '#8f2a3c', '#ffd166', '#e9b48c', '#7a3f28']], K: [['wizard', 'mustache', 'robe'], ['#3f6fd0', '#294a96', '#ffd166', '#e9b48c', '#294a96']] };
/** n: how many cards were dealt before this one, or nothing if it was already on the table. */
const cardOf = (c, hid, n) => { const f = cardFace(c), s = suit(c), corner = `<i>${f}<br>${s}</i>`; return `<span class="pcard ${hid ? 'back' : '♥♦'.includes(s) ? 'r' : ''} ${n === undefined ? '' : 'new'}" ${n === undefined ? '' : `style="animation-delay:${n * .16}s"`}>${hid ? '' : `${corner}${COURT[f] ? `<img alt="" src="${spriteURL(npc(COURT[f][0]), COURT[f][1])}">` : `<b>${s}</b>`}${corner}`}</span>`; };
let stake = 0; // the last chip used, so you can keep tapping
let bet = 0, dealt = 0; // what is on the blackjack table, and how many cards you have already seen
/** A bet as a stack of chips, biggest at the bottom. */
const stack = (v, chips) => { const l = []; for (let i = 3; i >= 0; i--) while (v >= chips[i] && l.length < 9) { l.push(i); v -= chips[i]; } if (!l.length && v) l.push(0); return `<div class="stack">${l.map((c, i) => `<i class="c${c}" style="bottom:${i * 6}px"></i>`).join('')}</div>`; };
function cards(e) {
  const C = CASINOS[G.floor], n = C.bj, H = e.hand, live = H?.live, chips = C.chips; bet = Math.min(bet, G.gold);
  const say = !H ? n.line : live ? any(['Hit or stand?', 'Take your time. I have eternity.', 'I would hit. I would also not hit.']) : { natural: 'TWENTY-ONE. Turn out your pockets.', win: 'You win. I am smiling. This is me smiling.', push: 'A tie. Everybody keeps their money and their secrets.', lose: 'House wins. It is right there on the napkins.', bust: 'Over. So over.' }[H.r];
  const res = H && !live ? `<p class="payout ${H.pay > H.bet ? 'up' : H.pay ? '' : 'down'}">${H.pay > H.bet ? `+${cash(H.pay - H.bet)} gold` : H.pay ? 'Bet returned' : `−${cash(H.bet)} gold`}</p>` : '';
  let k = 0; const seen = dealt, show = (c, hid) => cardOf(c, hid, k++ < seen ? undefined : k - 1 - seen), count = (t, c = '') => `<b class="count21 ${c}">${t}</b>`, empty = '<span class="pcard slot"></span>'.repeat(2);
  const it = H ? H.it.map((c, i) => show(c, live && i)).join('') : empty, me = H ? H.me.map(c => show(c)).join('') : empty; dealt = H ? H.it.length + H.me.length : 0;
  sheet('Blackjack', `<div class="table21"><div class="dealer"><img alt="" src="${spriteURL(...folk(n))}"><p>${say}</p></div>
    <div class="hand">${it}${H && !live ? count(total(H.it)) : ''}</div><svg viewBox="0 0 320 44" aria-hidden="true"><path id="arc21" d="M20 8Q160 58 300 8" fill="none"/><text><textPath href="#arc21" startOffset="50%" text-anchor="middle">BLACKJACK PAYS 3 TO 2</textPath></text></svg>
    <div class="hand">${me}${H ? count(total(H.me), total(H.me) > 21 ? 'over' : total(H.me) === 21 ? 'best' : '') : ''}</div><div class="spot">${stack(live ? H.bet : bet, chips)}<b id="bet21">${cash(live ? H.bet : bet)}</b>${res}</div></div>
    ${live ? '' : `<div class="chips">${chips.map((v, i) => `<button class="chip c${i}" ${G.gold < bet + v ? 'disabled' : ''} data-act="chip:${v}">${cash(v)}</button>`).join('')}</div><div class="betting"><button data-act="none" ${bet ? '' : 'disabled'}>Take it back</button><button data-act="all" ${G.gold && bet < G.gold ? '' : 'disabled'}>Bet everything</button></div>${pity()}${H ? '' : '<p class="how21">Get closer to 21 than the dealer without going over. Aces are 1 or 11. The dealer stops at 17. Tap chips to build a bet, as big as you like.</p>'}`}`,
    live ? `<button data-act="move:stand">Stand</button><button data-act="move:double" ${E.canDouble(G, e) ? '' : 'disabled'}>Double</button><button class="hot" data-act="move:hit">Hit</button>` : `${H ? '' : fightBtn}${closeBtn('Leave')}<button class="hot" data-act="deal" ${bet ? '' : 'disabled'}>${bet ? `Deal for ${cash(bet)}` : 'Deal'}</button>`, {
      chip(v) { bet = Math.min(G.gold, bet + +v); sfx.tap(); resheet(() => cards(e)); }, none() { bet = 0; resheet(() => cards(e)); }, all() { bet = G.gold; sfx.loot(); resheet(() => cards(e)); }, deal() { dealt = 0; if (E.deal(G, e, bet)) after(); }, move(m) { if (E.play21(G, e, m)) after(); }, brawl: () => brawl('casino', e.id) }, purse());
  function after() { save(); refresh(); sfx.miss(); const H = e.hand; if (!H.live) setTimeout(() => H.r === 'natural' ? sfx.level() : H.pay > H.bet ? sfx.loot() : H.pay ? sfx.tap() : sfx.hit('thud'), 450); resheet(() => cards(e)); }
}
let bets = {}, turning = false;
function wheel(e) {
  const C = CASINOS[G.floor], n = C.rl, chips = C.chips; bets = {}; turning = false; if (!chips.includes(stake)) stake = chips[0];
  const sum = () => Object.values(bets).reduce((a, b) => a + b, 0), color = v => v === 0 ? 'g' : RED.includes(v) ? 'r' : 'k', spot = (k, cls = '') => `<button class="${cls}" data-act="put:${k}">${SPOTS[k][0]}<i hidden></i></button>`;
  sheet('Roulette', `<div class="talk"><img alt="" src="${spriteURL(...folk(n))}"><p id="croup">“${n.line}”</p></div><canvas id="wheel" width="300" height="190" role="img" aria-label="A roulette wheel inside a dryer"></canvas><p class="payout" id="paid" aria-live="polite">Tap a chip, then tap the table.</p>
    <div class="chips">${chips.map((v, i) => `<button class="chip c${i}" data-act="chip:${v}">${cash(v)}</button>`).join('')}</div>
    <div class="felt board"><div class="outs">${spot('red', 'r')}${spot('black', 'k')}${['odd', 'even', 'low', 'high'].map(k => spot(k)).join('')}</div><small>Pays 2 for 1</small><div class="outs three">${['d1', 'd2', 'd3'].map(k => spot(k)).join('')}</div><small>Pays 3 for 1</small><div class="betting"><button class="wipe" data-act="clear">Take my bets back</button><button class="wipe" data-act="twice">Double my bets</button></div><div class="nums">${Array.from({ length: 37 }, (_, i) => spot('n' + i, color(i))).join('')}</div><small>Pays 36 for 1</small></div>`,
    `${fightBtn}${closeBtn('Leave')}<button class="hot" data-act="spin">Spin</button>`, {
      chip(v) { stake = +v; sfx.tap(); mark(); }, clear() { if (!turning) { bets = {}; mark(); } }, twice() { if (turning || !sum()) return; if (sum() * 2 > G.gold) return tell('You do not have that much.'); for (const k in bets) bets[k] *= 2; sfx.tap(); mark(); }, brawl: () => turning || brawl('casino', e.id),
      put(k) { if (turning) return; if (sum() + stake > G.gold) return tell('You do not have that much.'); bets[k] = (bets[k] || 0) + stake; sfx.tap(); mark(); },
      async spin() {
        if (turning || !sum()) return tell('Put something on the table first.'); const r = E.spin(G, e, bets); if (!r) return; turning = true; save(); mark(); $('wheel').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); tell('Round and round it goes…');
        await roll($('wheel'), r.n); turning = false; refresh(); if (!$('wheel')?.isConnected) return; const up = r.pay - r.stake; $('croup').textContent = `“${up > 0 ? any(['Well, look at you.', 'Do not tell anyone how you did that.', 'Beginner’s luck. I hope.']) : any(['So close. Not really.', 'Somebody had to pay for the carpet.', 'It happens to everyone. Mostly you.'])}”`;
        tell(`${r.n} ${r.n ? (RED.includes(r.n) ? 'red' : 'black') : 'green'}. ${up > 0 ? `+${cash(up)} gold!` : up ? `${cash(up).replace('-', '−')} gold` : 'You break even.'}`, up > 0 ? 'up' : up ? 'down' : ''); r.hits.includes('n' + r.n) ? sfx.level() : up > 0 ? sfx.loot() : sfx.hit('thud');
        $('sheet').querySelectorAll('[data-act^="put:"]').forEach(b => b.classList.toggle('hit', r.hits.includes(b.dataset.act.slice(4)))); const gift = pity(); if (gift) $('paid').insertAdjacentHTML('afterend', gift); while (sum() > G.gold) bets = {}; mark();
      } }, `<span id="gold">${purse()}</span>`);
  function tell(t, c = '') { const p = $('paid'); if (p) { p.textContent = t; p.className = 'payout ' + c; } }
  function mark() { const s = $('sheet'); s.querySelectorAll('.chip').forEach(b => { b.setAttribute('aria-pressed', +b.dataset.act.slice(5) === stake); }); s.querySelectorAll('[data-act^="put:"]').forEach(b => { const v = bets[b.dataset.act.slice(4)], i = b.querySelector('i'); i.hidden = !v; i.textContent = v ? cash(v) : ''; }); $('gold').innerHTML = purse(); const b = s.querySelector('[data-act=spin]'); b.disabled = turning || !sum(); b.textContent = sum() ? `Spin ${cash(sum())}` : 'Spin'; s.querySelectorAll('footer [data-act=close]').forEach(b => { b.disabled = turning; }); }
  paintWheel($('wheel'), 0, null); mark();
}
/** The wheel is a dryer drum. a: how far it has turned. ball: [angle, distance from the middle] or null. */
function paintWheel(c, a, ball, won) {
  const x = c.getContext('2d'), X = 150, Y = 95, R = 88, st = Math.PI * 2 / 37; x.fillStyle = '#3c3350'; x.fillRect(0, 0, 300, 190); x.fillStyle = '#56496f'; x.fillRect(0, 0, 300, 14); for (const [q, k] of [[14, '#ffd166'], [30, '#7fe0c3'], [270, '#ff5a4d']]) { x.fillStyle = k; x.fillRect(q, 4, 9, 6); }
  const disc = (r, k) => { x.fillStyle = k; x.beginPath(); x.arc(X, Y + 4, r, 0, 7); x.fill(); }; disc(R + 3, '#b7bfca'); disc(R - 3, '#7b8494'); disc(R - 7, '#1b1420');
  x.save(); x.translate(X, Y + 4); x.rotate(a); WHEEL.forEach((n, i) => { x.fillStyle = n === won ? '#ffd166' : n ? RED.includes(n) ? '#d8404a' : '#231a2c' : '#2f9a6a'; x.beginPath(); x.arc(0, 0, R - 9, (i - .5) * st, (i + .5) * st); x.arc(0, 0, 46, (i + .5) * st, (i - .5) * st, true); x.fill(); x.save(); x.rotate(i * st); x.translate(R - 19, 0); x.rotate(Math.PI / 2); x.fillStyle = n === won ? '#241726' : '#fff'; x.font = '700 10px "Atkinson Hyperlegible",sans-serif'; x.textAlign = 'center'; x.fillText(n, 0, 4); x.restore(); }); x.fillStyle = '#8a93a3'; for (let i = 0; i < 3; i++) { x.rotate(Math.PI * 2 / 3); x.fillRect(12, -4, 30, 8); } x.restore(); disc(15, '#c9d2dc');
  if (ball) { const [b, r] = ball; x.fillStyle = '#fff'; x.beginPath(); x.arc(X + Math.cos(b) * r, Y + 4 + Math.sin(b) * r, 5, 0, 7); x.fill(); }
}
async function roll(c, n) { // the ball ends in the winning pocket, whatever the wheel does
  const at = WHEEL.indexOf(n) * Math.PI * 2 / 37, T = calm ? 1 : 3800, t0 = performance.now(); let tick = 0;
  await new Promise(done => { const f = now => { const t = Math.min(1, (now - t0) / T), k = 1 - (1 - t) ** 3, a = 7 * k, drop = Math.max(0, (t - .55) / .45), b = a + at - (1 - k) * 34, r = 80 - 22 * Math.min(1, drop * 1.4) + Math.abs(Math.sin(drop * 14)) * 9 * (1 - drop) * (drop > 0); if (!c.isConnected) return done(); paintWheel(c, a, [b, r], t === 1 ? n : undefined); if (Math.floor(k * 46) > tick) { tick = Math.floor(k * 46); sfx.tap(); } t < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
}
const fightBtn = '<button class="slim" data-act="brawl">Fight</button>';
const old = on => on ? 'old' : '', way = () => `<button class="pick ${old(G.map.way)}" data-act="way"><b>How do I get out of here?</b></button>`; // questions you have asked go grey
/** Fighting somebody who has done nothing wrong. Always asks first. */
function brawl(k, id) {
  id = +id; const e = G.map.e.find(e => id ? e.id === id : e.k === k), n = E.who(G, e); if (!n) return; const wiz = e.a === 'wizard';
  sheet(`Fight ${n.name}?`, `<div class="talk"><img alt="" src="${spriteURL(...folk(n))}"><p>${n.name} was just standing there.</p></div><p>${wiz ? 'He is level 99. He has ended wars. This is a terrible idea.</p><p>Also,' : 'They are tough, and they carry good things. But'} word gets around: every shop charges more after this${k === 'shop' ? ', and this one closes for good' : k === 'lore' ? ', and you will not hear the rest of their story' : k === 'game' ? ', and there will be no game' : k === 'ally' ? ', and they will not be joining you' : k === 'casino' ? ', and that table closes' : k === 'smith' ? ', and the forge goes cold. You might grab one piece on the way out' : ''}. Your mom may hear about it, too.</p>`, `${closeBtn('Never mind')}<button class="hot" data-act="go">Fight</button>`, { go() { if (E.pickFight(G, e)) { $('sheet').hidden = true; save(); clash(); pa('npc'); } } });
}
function wanderer(id) {
  const e = G.map.e.find(e => e.id === id), n = WANDERERS[e.w], face = `<img alt="" src="${spriteURL(...folk(n))}">`;
  const show = text => sheet(n.name, `<div class="talk">${face}<p>${text.startsWith('(') ? text : `“${text}”`}</p></div><button class="pick ${old(e.hid)}" data-act="ask:secret"><b>Is anything hidden around here?</b></button>${G.told ? e.tip ? `<button class="pick ${e.told ? 'old' : ''}" data-act="ask:boss"><b>How do I beat ${FLOORS[G.floor - 1].boss[0]}?</b></button>` : '' : way()}<button class="pick ${old(e.chat)}" data-act="chat"><b>${n.ask[0]}</b></button>`, `${fightBtn}${closeBtn('Leave')}`, { ask(w) { const t = E.askNpc(G, e, w); save(); refresh(); show(t); }, way() { const t = E.askWay(G); save(); refresh(); show(t); }, chat() { e.chat = 1; save(); show(n.ask[1]); }, brawl: () => brawl('npc', id) });
  show(e.thanks ? 'You! You saved my life. And my shoes. Ask me anything.' : e.sour ? 'Oh. You. I saw you leave. I won, by the way. By myself. With a spoon.' : G.s.brawls && G.lastHit ? RUMOR[id % 2].replace('{who}', G.lastHit) : n.line);
}
/* A strange room, or your mom on the phone: some text, some options, and a result. */
function ponder(title, face, text, opts, ent) {
  sheet(title, `<div class="talk">${face}<p>${text}</p></div>${opts.map((o, n) => { const c = E.cost(G, o); return `<button class="pick" ${G.gold < c ? 'disabled' : ''} data-act="opt:${n}"><b>${o.t.replace('{g}', c)}</b></button>`; }).join('')}`, ent ? `${E.who(G, ent) ? fightBtn : ''}${closeBtn('Walk away')}` : '', {
    brawl: () => brawl('event', ent.id),
    opt(n) {
      const r = E.decide(G, opts[n], ent); if (!r) return; save(); refresh(); (r.got.length || r.notes.some(x => /^\+|box|learned|cracked/.test(x)) ? sfx.loot : sfx.miss)();
      sheet(title, `<div class="talk">${face}<p>${r.say}</p></div>${r.notes.map(x => `<p class="note">${esc(x)}</p>`).join('')}${r.got.map(i => row(i, i.kind === 'gear' && G.bag.includes(i) ? `<button class="mint" data-act="wear:${i.id}">Equip</button>` : '')).join('')}`, r.fight ? '<button class="hot" data-act="close">Fight!</button>' : closeBtn(ent ? 'Move on' : 'Hang up'), { wear: wearHere, close() { $('sheet').hidden = true; if (r.fight) clash(); else settle(); } });
    } }, purse());
}
const wearHere = id => { E.equip(G, +id); save(); refresh(); $('sheet').querySelector(`[data-act="wear:${id}"]`).outerHTML = '<small>Equipped</small>'; };
const evOf = e => EVENTS.find(v => v.id === e.ev) || EVENTS[0], evPic = v => v.pic.look ? folk(v.pic) : [v.pic.spr, v.pic.pal];
/* ---------- mini games ---------- */
const gameFace = k => GAMES[k].by ? folk(GAMES[k].by) : gameArt(k), gameArt = k => { const p = GAMES[k].pic; return p.look ? folk(p) : [p.spr, p.pal]; }, stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
function runGame(k, seed, floor, end) { Arcade.start(k, { sheet, sfx, seed, floor, pet: { name: my().name, url: petURL() }, end(g, x = {}) { const b = meta.arcade[k] ||= { g: 0, n: 0 }; b.g = Math.max(b.g, g); b.n = Math.max(b.n, x.score || 0); store.set('s9.meta', meta); g ? sfx.level() : sfx.miss(); end(g, x); } }); }
function gameStop(id) {
  const e = G.map.e.find(e => e.id === id), g = GAMES[e.g], again = e.tries ? '<p style="margin-top:10px"><b>You were interrupted, so you get one more go.</b></p>' : '';
  if ((e.tries || 0) >= 2) { E.endGame(G, e, 0); save(); refresh(); return sheet(g.name, '<p>They got tired of waiting and packed up. They left something behind. It is not good.</p>', closeBtn()); }
  sheet(g.name, `<div class="talk"><img alt="" src="${spriteURL(...gameFace(e.g))}"><p>${g.text}</p></div><h3>How it works</h3><p>${g.how}</p>${again}`, `${E.who(G, e) ? fightBtn : ''}${closeBtn('Not now')}<button class="hot" data-act="go">Play</button>`, { brawl: () => brawl('game', id), go() { if (!E.startGame(G, e)) return; save(); runGame(e.g, (G.seed ^ e.id * 7919) >>> 0, G.floor, (grade, x) => {
    const r = E.endGame(G, e, grade, x.haul); shelve(r.got); save(); refresh(); glimpse(r.got.map(i => forItem(i.key)).find(Boolean));
    sheet(GRADE[grade], `<p class="stars" aria-label="${grade} of 3 stars">${stars(grade)}</p>${r.notes.map(n => `<p class="note">${esc(n)}</p>`).join('')}${r.got.map(i => row(i, i.kind === 'gear' && G.bag.includes(i) ? `<button class="mint" data-act="wear:${i.id}">Equip</button>` : '')).join('')}${grade || r.got.length > 1 ? '' : '<p>A prize for trying. It is not a good prize.</p>'}`, closeBtn('Move on'), { wear: wearHere });
  }); } });
}
/** Useless things are remembered, because somebody should. */
const shelve = l => { for (const i of l) if (ODD[i.key]?.junk && !meta.shelf.includes(i.key)) meta.shelf.push(i.key); store.set('s9.meta', meta); };
main.arcade = () => {
  const list = kind => Object.entries(GAMES).filter(([, g]) => g.kind === kind).map(([k, g]) => { const b = meta.arcade[k]; return `<div class="row"><img alt="" src="${spriteURL(...gameArt(k))}"><div><b>${g.name}</b><small>${b ? `${stars(b.g)}${['bats', 'birds'].includes(k) && b.n ? ` Best: ${b.n}` : ''}` : 'Not played yet'}</small></div><button class="mint" data-act="play:${k}">Play</button></div>`; }).join('');
  const junk = Object.entries(ODD).filter(([, o]) => o.junk);
  sheet('Mini games', `<p>Every floor has one game and one puzzle, with prizes. Here you can play any of them just for the stars.</p><h3>Games</h3>${list('play')}<h3>Puzzles</h3>${list('puzzle')}<h3>Shelf of useless things: ${meta.shelf.length} of ${junk.length}</h3><div class="shelf">${junk.map(([k, o]) => `<img alt="${meta.shelf.includes(k) ? o.name : 'Not found yet'}" title="${meta.shelf.includes(k) ? o.name : '?'}" class="${meta.shelf.includes(k) ? '' : 'dark'}" src="${spriteURL(...o.pic)}">`).join('')}</div>`, closeBtn(G ? 'Close' : 'Back'), { play(k) {
    sheet(GAMES[k].name, `<div class="talk"><img alt="" src="${spriteURL(...gameArt(k))}"><p>${GAMES[k].how}</p></div>`, `<button data-act="back">Back</button><button class="hot" data-act="go">Play</button>`, { back: main.arcade, go() { practice(k); } });
  } });
  const practice = k => runGame(k, (Math.random() * 2 ** 32) >>> 0, Math.max(1, Math.min(9, meta.best)), g => sheet(GRADE[g], `<p class="stars" aria-label="${g} of 3 stars">${stars(g)}</p><p>Play it in the dungeon to win prizes.</p>`, `<button data-act="back">Mini games</button><button class="hot" data-act="more">Play again</button>`, { back: main.arcade, more: () => practice(k) }));
};

/* ---------- people who join you ---------- */
function helper(id) {
  const e = G.map.e.find(e => e.id === id), d = ALLIES[e.a], q = d.quest, face = `<div class="talk"><img alt="" src="${spriteURL(...folk(d))}"><p>`, lv = `<small>Level ${d.lvl || G.hero.lvl + 1}</small>`;
  const swap = G.ally && !['wizard'].includes(G.ally.a) ? `<p><small>${ALLIES[G.ally.a].name} will go home if somebody else joins.</small></p>` : '';
  const joined = pay => { const r = E.recruit(G, e, pay); if (!r) return; save(); refresh(); sfx.level(); sheet(`${d.name} joins you`, `${face}${d.join}</p></div>${e.a === 'wizard' ? '<p>He is level 99. This is going to be so easy.</p>' : `<p>${d.name} attacks when you do, and takes some of the hits. Nothing can heal them, so they will not last forever.</p>`}`, closeBtn('Come on, then')); };
  const ask = (n, said = '', no = []) => { const o = q.qs[n]; if (!o) return joined(); const l = o.a.map((t, i) => [t, i]).sort((a, b) => (a[0].length * 7 + id) % 5 - (b[0].length * 7 + id) % 5 || a[1] - b[1]); sheet(d.name, `${face}${said || ''} ${o.q}</p></div>${l.map(([t, i]) => `<button class="pick ${old(no.includes(i))}" ${no.includes(i) ? 'disabled' : ''} data-act="say:${n}:${i}"><b>“${t}”</b></button>`).join('')}`, closeBtn('Leave'), { say(n, i) { +i ? (sfx.miss(), ask(+n, q.qs[n].bad, [...no, +i])) : (sfx.pet([520, 780]), ask(+n + 1)); } }, lv); };
  const st = E.favour(G, e), c = E.bribe(G);
  sheet(d.name, `${face}${d.line}</p></div>${q.ask ? `<p>${st === 'done' ? '' : q.ask}</p>` : ''}${st === 'done' ? `<p class="note">${q.t === 'item' ? `You found it: ${q.name}` : q.t === 'fish' ? 'You have a fish. She knows you have a fish.' : 'You already won one!'}</p>` : st === 'pay' ? `<p>${q.t === 'fish' ? 'Nobody is fishing on this floor any more. She looks at your purse. She has heard of tuna.' : 'There are no games left on this floor. “Nobody wins them all. Buy me a snack and we will call it even.”'}</p>` : ''}${swap}`, `${fightBtn}${closeBtn('Leave')}${q.t === 'talk' ? '<button class="hot" data-act="go">Answer</button>' : st === 'done' ? `<button class="hot" data-act="go">${q.t === 'item' ? 'Hand it over' : q.t === 'fish' ? 'Give her the fish' : 'Tell them'}</button>` : st === 'pay' ? `<button class="hot" ${G.gold < c ? 'disabled' : ''} data-act="pay">${q.t === 'fish' ? 'Buy her tuna' : 'Buy a snack'}: ${c} gold</button>` : ''}`, { brawl: () => brawl('ally', id), go() { q.t === 'talk' ? ask(0) : joined(); }, pay: () => joined(true) }, lv);
}
const friend = () => { const a = G.ally, d = a && ALLIES[a.a]; return a ? `<h3>With you</h3><div class="row"><img alt="" src="${spriteURL(...folk(d))}"><div><b>${d.name}</b><small>Level ${a.lvl}. Cannot be healed.</small>${bar('', a.hp, a.max, a.a === 'wizard' ? 'Inevitable' : undefined)}</div></div>` : ''; };

/** Somebody is losing a fight. */
function trouble(id) {
  const e = G.map.e.find(e => e.id === id), n = E.who(G, e), f = e.foes[0], many = e.foes.length > 1;
  sheet(`${n.name} is in trouble`, `<div class="versus"><img alt="" src="${spriteURL(...folk(n))}"><b>vs</b>${e.foes.map(f => `<img alt="" src="${spriteURL(f.spr, f.pal)}">`).join('')}</div><p>${e.foes.map(f => `${f.name} (${lvTag(f)})`).join(' and ')} ${many ? 'have' : 'has'} ${n.name} backed into a corner. ${['“A little HELP?”', '“I am FINE. I am not fine.”', '“Kid! Hey! Kid! Do you have a stick?”'][id % 3]}</p><p>${many ? 'They look' : 'It looks'} tired already. Whose side are you on?</p><button class="pick side" data-act="help:0"><img alt="" src="${spriteURL(...folk(n))}"><b>Help ${n.name}</b></button><button class="pick side" data-act="help:1"><img alt="" src="${spriteURL(f.spr, f.pal)}"><b>Help ${esc(f.name)}</b></button>`, closeBtn('Leave them').replace('close', 'leave'), {
    leave() { E.leaveScrap(G, e); save(); closeSheet(); log('You back away slowly. Nobody saw. Somebody saw.'); }, help(m) {
      if (!E.assist(G, e, m === '1')) return; const fight = () => { $('sheet').hidden = true; clash(); }; save(); if (m !== '1') return fight();
      const b = G.battle.mate.n; sfx.hit('smash'); sheet('You are on the monster’s side', `<div class="versus"><img alt="" src="${spriteURL(G.battle.mate.spr, G.battle.mate.pal)}"><img alt="" src="${spriteURL(...heroPic())}"><b>vs</b><img alt="" src="${spriteURL(...folk(n))}"></div>${[
        `<p>You walk over and stand next to ${b}. It looks at you. It gives you a tiny, grateful nod.</p><p>“WHOSE SIDE ARE YOU ON?” yells ${n.name}.</p>`,
        `<p>${b} climbs onto your shoulder. You are a team now.</p><p>“That is a MONSTER,” says ${n.name}. “It bit my LUNCH.”</p>`,
        `<p>${b} bursts into tears. “They STARTED it,” it seems to say. It has a little bandage on.</p><p>You look at ${n.name}, who is holding its lunch.</p>`,
        `<p>You tap ${n.name} on the shoulder. ${n.name} turns around, relieved. ${b} high-fives your ankle.</p><p>“Oh no,” says ${n.name}.</p>`][id % 4]}`, '<button class="hot" data-act="close">Fight!</button>', { close: fight }); } });
}
function oddity(id) { const e = G.map.e.find(e => e.id === id), v = evOf(e); ponder(v.name, `<img alt="" src="${spriteURL(...evPic(v))}">`, v.text, v.opts, e); }
const MOMPIC = [['ponytail', 'human', 'apron'], ['#4a78c0', '#2f5188', '#fff', '#e9b48c', '#8a4a2a']];
function phone() { sfx.ring(); const i = E.nextCall(G), c = E.callOf(G, i); save(); ponder('Mom is calling', `<img alt="" src="${spriteURL(npc(MOMPIC[0]), MOMPIC[1])}">`, c.text, c.opts); }
/** The voice in the ceiling. At most one comment of each kind per floor. */
const aired = {};
function pa(k) { const at = G.seed + '/' + G.floor; if (aired[k] === at || !INTERCOM[k]) return; aired[k] = at; notes.push(['A voice in the ceiling', any(INTERCOM[k]), 1]); }

const placeName = k => E.world(G.floor).rooms[k]?.name || '', townName = () => placeName(G.map.town);
function cot() {
  const c = E.bedCost(G); sheet('The inn', `<p>A real bed, with one of your mom’s old quilts on it. Somebody has paid for it in advance. Sleeping restores all of your health and juice.</p><p style="margin-top:10px">Everything outside ${townName()} gets a good night’s sleep too, and comes back.</p>${vitals()}`, `${closeBtn('Not yet')}<button class="mint" ${G.gold < c ? 'disabled' : ''} data-act="nap">${c ? `Sleep for ${c} gold` : 'Sleep'}</button>`, { nap() { if (!E.rest(G)) return; sfx.hit('heal'); save(); refresh(); closeSheet(); log(any(['You sleep for four minutes. It is the best sleep of your life.', 'You dream about soup. You wake up ready.', 'You wake up with a mint on your forehead.'])); } }, purse());
}
/* ---------- town ---------- */
const DEEP = { mouth: 'mouth', up: 'ladder', lock: 'lock', key: 'key' }, deepOf = e => E.world(G.floor).deeps[e.d];
const shotImg = k => `<img alt="" src="${shot(k)}">`, SHOT = e => DEEP[e.k] ? DEEP[e.k] : e.k === 'gate' ? 'gate' : e.t === 'stall' ? (e.n ? 'drinks' : 'stall') : e.t, CALLED = e => e.k === 'mouth' ? deepOf(e).name : e.k === 'up' ? 'Way out' : e.k === 'lock' ? 'Locked door' : e.k === 'key' ? 'Key' : e.k === 'gate' ? 'The gate' : { fountain: 'Fountain', stall: e.n ? 'Drinks stand' : 'Snack stand', stove: 'Kitchen', furnace: 'Furnace' }[e.t];
function townie(id) { const e = G.map.e.find(e => e.id === id); ({ fountain, stall: () => stand(e.n), stove: kitchen, furnace })[e.t](); }
function fountain() {
  const dry = G.map.dry || 0, s = E.stats(G), full = G.hero.hp >= s.hp && G.hero.mp >= s.mp; if (dry) return sheet('The fountain', `<p>It is only dripping. It should fill up again after ${dry === 1 ? 'one more fight' : `${dry} more fights`}.</p>${vitals()}`, closeBtn());
  sheet('The fountain', `<p>Cold, clean and a little fizzy. There are coins at the bottom, and every one of them is somebody’s wish to go home. A drink restores half your health and all of your juice.</p>${vitals()}`, `${closeBtn('Not now')}<button class="mint" ${full ? 'disabled' : ''} data-act="sip">${full ? 'You are not thirsty' : 'Drink'}</button>`, { sip() { if (!E.sip(G)) return; sfx.hit('heal'); save(); refresh(); closeSheet(); log('You drink until your ears hurt. Much better.'); } });
}
function stand(n) {
  const l = E.STANDS[n], name = n ? 'Drinks stand' : 'Snack stand', has = k => G.bag.filter(i => i.key === k).length; sheet(name, `<div class="talk">${shotImg(n ? 'drinks' : 'stall')}<p>${n ? 'Nobody is here. There is a cup for the money, and a sign: WE ARE TRUSTING YOU.' : 'It smells wonderful, and there is a sign: NO REFUNDS. NO QUESTIONS. NO PIGEONS.'}</p></div>${vitals()}${l.map(k => { const d = CONSUMABLES[k], c = E.standCost(G, k); return `<div class="row"><img alt="" src="${icon({ kind: 'use', key: k })}"><div><b>${d.name}</b><small>${d.desc}</small><small>You have ${has(k)}</small></div><button class="mint" ${G.gold < c ? 'disabled' : ''} data-act="buy:${k}">${c} gold</button></div>`; }).join('')}`, closeBtn('Leave'), { buy(k) { if (E.snackUp(G, k)) sfx.loot(); save(); refresh(); resheet(() => stand(n)); } }, purse());
}
function kitchen() {
  const m = G.meal; sheet('The kitchen', `<div class="talk">${shotImg('stove')}<p>Something is always on the stove. Whoever is cooking has gone to get more onions. Help yourself, and leave the money in the jar.</p></div>${m ? `<p class="note">You are full of ${E.MEALS[m.k].name}: ${E.MEALS[m.k].desc} for ${m.n} more fight${m.n > 1 ? 's' : ''}.</p>` : ''}<p>A meal lasts for your next ${E.MEAL_FIGHTS * (G.hero.perks.feast ? 2 : 1)} wins. You can only be full of one thing at a time.</p>${Object.entries(E.MEALS).map(([k, d]) => { const c = E.mealCost(G, k); return `<div class="row"><div><b>${d.name}</b><small>${d.desc}</small></div><button class="mint" ${G.gold < c ? 'disabled' : ''} data-act="eat:${k}">${c} gold</button></div>`; }).join('')}`, closeBtn('Leave'), { eat(k) { if (E.cook(G, k)) sfx.hit('heal'); save(); refresh(); resheet(kitchen); } }, purse());
}
function furnace() {
  const worn = Object.keys(SLOTS).filter(k => G.hero.gear[k]); sheet('The furnace', `<div class="talk">${shotImg('furnace')}<p>It is very hot, and it takes coins. Put something in and it comes out better. Nobody here can explain it, and everybody here has tried it with a sandwich.</p></div>${worn.map(k => { const i = G.hero.gear[k], c = E.heatCost(G, k), max = (i.up || 0) >= E.HEATS; return `<div class="row"><img alt="" src="${icon(i)}"><div>${rar(i)}${i.up ? ` <small class="heat">+${i.up}</small>` : ''}<small>${modText(i.mods)}</small>${max ? '' : `<small class="up">Next: ${modText(E.heatGain(i))}</small>`}</div>${max ? '<small>As good as it gets</small>' : `<button class="mint" ${G.gold < c ? 'disabled' : ''} data-act="heat:${k}">${c} gold</button>`}</div>`; }).join('') || '<p>You are not wearing anything it can work with.</p>'}`, closeBtn('Leave'), { heat(k) { if (E.heat(G, k)) { sfx.hit('fire'); } save(); refresh(); resheet(furnace); } }, purse());
}
/** The steps down to a small dungeon. */
function steps(id) {
  const e = G.map.e.find(e => e.id === id), d = deepOf(e), b = G.map.e.find(o => o.k === 'warden' && o.i === e.d)?.foes[0], n = minis(FLOORS[G.floor - 1])[e.d], met = n[0] in meta.book; sfx.event('creak');
  sheet(d.name, `<div class="talk">${shotImg('mouth')}<p>Steps, going down. It’s a small place, with its own smell and its own rules. ${b ? 'Something in there is in charge.' : 'It’s quiet. Whatever was in charge is not back yet.'}</p></div>${b ? `<div class="row beast"><img class="${met ? '' : 'dark'}" alt="" src="${spriteURL(n[1], n[2])}"><div><b>${met ? n[0] : 'A mini boss'}</b> ${lvTag(b)}<small>You are level ${G.hero.lvl}. You can climb out whenever you like.</small></div></div>` : ''}${vitals()}`, `${closeBtn('Not yet')}<button class="hot" data-act="go">Go down</button>`, { go() { if (!E.goIn(G, id)) return; cam = null; closeSheet(); log(''); air(); save(); refresh(); sfx.step(); } });
}
function gate() {
  const b = G.map.e.find(e => e.k === 'boss')?.foes[0]; if (!b) return; sfx.event('creak');
  sheet(placeName(G.map.arena), `<div class="talk">${shotImg('gate')}<p>Something very large is breathing on the other side. There is a sign. It says THE GATE LOCKS BEHIND YOU, and under that, in crayon, GOOD LUCK.</p></div><div class="row"><img alt="" src="${spriteURL(b.spr, b.pal)}"><div><b>${b.name}</b> ${lvTag(b)}<small>You are level ${G.hero.lvl}. Once you go in, the only way out is to win.</small></div></div>${vitals()}`, `${closeBtn('Not yet')}<button class="hot" data-act="go">Go in</button>`, { go() { if (!E.enterArena(G)) return; cam = null; save(); closeSheet(); sfx.hit('smash'); log('The gate slams shut behind you.'); } });
}
function stairs() {
  const last = G.floor === FLOORS.length;
  sheet(last ? 'One last thing' : 'Stairs down', `<p>${last ? 'The laundry is all here, stacked in perfect squares. Except the fitted sheet. You hold it out, and the whole dark leans in to look.' : `Floor ${G.floor + 1} is harder. You cannot come back up, so spend your gold and pick up what you need first.`}</p>${last ? '' : '<button class="pick" style="margin-top:14px" data-act="hard"><b>Take the scary stairs</b><small>The next floor is tougher (+2 levels), with better loot and an extra chest.</small></button>'}`, `${closeBtn('Not yet')}<button class="hot" data-act="go">${last ? 'Offer the sheet' : 'Go down'}</button>`, {
    hard() { E.descend(G, true); save(); theme(); cam = null; pa('hard'); refresh(); intro(); },
    go() { E.descend(G); if (G.won) { endRun(); $('sheet').hidden = true; refresh(); return play(FINALE, 0, settle); } save(); theme(); cam = null; refresh(); intro(); },
  });
}

/* ---------- flow ---------- */
let starry = true; // open the skill tree after a level
const notes = []; // pop-ups waiting for the open map
function settle() { // whatever needs the player's attention next
  if (!G) return title();
  if (G.scene !== undefined && !G.dead && !G.won) return opening();
  if (G.dead) return ending('Not today', `Defeated by ${esc(G.dead.by)} on floor ${G.floor}: ${FLOORS[G.floor - 1].name}.`, any(EPITAPHS), heroPic());
  if (G.won) return ending('Laundry done', 'You folded everything yourself. It took four minutes.', `${my().name} has already lost a sock.`, [my().sprite]);
  if (G.battle?.bye) return farewell();
  if (G.battle) { refresh(); return setTimeout(opener, 500); }
  if (G.pending.length) return choice();
  if (grew) { grew = false; if (starry && E.owed(G)) return levelUp(true); }
  // Only on the open map, so pop-ups never cover a fight or a decision.
  for (const n of G.news.splice(0)) { toast(`${n.name}: ${n.coins ? `${n.coins} gold` : BOXES[n.tier].name}`, `${n.how ? n.how + '. ' : ''}${n.line}`); sfx.loot(); }
  for (const n of notes.splice(0)) { toast(...n); if (!n[2]) sfx.level(); }
  refresh(); save();
}
/* ---------- story scenes ---------- */
let tale = null;
const fill = t => t.replace('{name}', my().name).replace('{mom}', my().mom).replace('{sense}', my().sense);
function play(steps, i, done, onStep) { tale = { steps, i, done, onStep }; frame(); }
function opening() { play(OPENING, G.scene, () => { E.begin(G); theme(); tune(); cam = null; where = -1; ghosts.clear(); save(); refresh(); intro(); }, n => { G.scene = n; save(); }); }
function frame() {
  const s = tale.steps[tale.i]; if (!s) { const d = tale.done; tale = null; $('story').hidden = true; scene.bg = ''; tune(); return d(); }
  const more = tale.steps.length > tale.i + 1;
  $('story').hidden = false; tune(); stage(s.bg, s.who);
  $('say').innerHTML = `${s.who ? `<h2>${s.who}</h2>` : ''}<p>${fill(s.t)}</p>`; talk($('say').querySelector('p'), s.who || (tale.steps === OPENING ? 'the dryer' : 'Mom'));
  $('tell').innerHTML = `<button data-act="skip">Skip</button><button class="hot" data-act="next">${more ? 'Next' : tale.steps === OPENING ? 'Go in' : 'The end'}</button>`;
}
Object.assign(main, {
  next() { if (!tale) return; tale.i++; tale.onStep?.(tale.i); frame(); },
  skip() { if (!tale) return; tale.i = tale.steps.length; tale.onStep?.(tale.i); frame(); },
});
const scene = { bg: '', who: '', t0: 0, raf: 0, last: 0 };
const OPENERS = { stairs: 'creak', laundry: 'drum', open: 'breath', fold: 'deep' };
function stage(bg, who) {
  if (bg !== scene.bg) { scene.t0 = performance.now(); if (OPENERS[bg]) sfx.event(OPENERS[bg]); } scene.bg = bg; scene.who = who; scene.last = 0;
  if (calm) return paint(bg, who, 9); if (!scene.raf) scene.raf = requestAnimationFrame(play1);
}
function play1(now) { // about 15 frames a second suits the pixels, and the battery
  if ($('story').hidden || !tale) { scene.raf = 0; return; } if (now - scene.last > 65) { scene.last = now; paint(scene.bg, scene.who, Math.max(0, now - scene.t0) / 1000); } scene.raf = requestAnimationFrame(play1);
}
/** Draw one frame of a story scene. t: seconds since the scene opened. */
function paint(bg, who, t) {
  const c = $('scene'), x = c.getContext('2d'), R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(Math.round(a), Math.round(b), w, h); }, sin = (s, o = 0) => Math.sin(t * s + o), on = (every, len, o = 0) => (t + o) % every < len;
  const P = (pic, a, b, s = 1, up = 0) => { const k = 18 * s; x.fillStyle = '#0004'; x.fillRect(a + k * .15, b + k - 2 * s, k * .7, 2 * s); x.drawImage(sprite(...pic), a, b - Math.max(0, Math.round(up)), k, k); };
  const talk = n => who === n && !calm ? Math.abs(sin(7)) * 2 : 0;
  x.imageSmoothingEnabled = false; const pet = G.pet.kind && my().sprite, kid = (a, b, s, up = 0) => { P(heroPic(), a, b, s, up || talk('You') || (on(3, .3) ? 1 : 0)); if (pet) P([pet], a - 15 * s * .8, b + 5 * s, s * .75, up || (on(2.6, .5, 1) ? Math.abs(sin(12)) * 4 : 0)); };
  if (bg === 'kitchen') {
    R(0, 0, 160, 84, '#f2c078'); for (let i = 0; i < 160; i += 16) R(i, 0, 8, 84, '#eeb768'); R(0, 84, 160, 36, '#b5654a'); for (let j = 0; j < 3; j++) for (let i = 0; i < 10; i++) if ((i + j) % 2) R(i * 16, 84 + j * 12, 16, 12, '#c97a5c');
    R(56, 14, 44, 34, '#7a4a35'); R(59, 17, 38, 28, '#34406e'); for (const [i, a, b] of [[0, 63, 20], [1, 71, 25], [2, 92, 31]]) if (sin(2, i * 2) > -.4) R(a, b, 1, 1, '#fff'); R(59, 35, 38, 10, '#e2725b'); R(82, 21, 7, 7, '#fff3c4'); R(77, 17, 2, 28, '#7a4a35'); const w = Math.round(sin(1.3)); R(50, 12, 10 + w, 38, '#d8574a'); R(96 + w, 12, 10 - w, 38, '#d8574a');
    R(4, 22, 30, 68, '#e8eef0'); R(4, 46, 30, 2, '#9fb0b8'); R(29, 30, 2, 12, '#7d8d95'); R(29, 52, 2, 18, '#7d8d95'); R(10, 30, 8, 8, '#ffd166'); R(12, 54, 9, 7, '#7fe0c3');
    R(112, 52, 48, 34, '#5a8f8a'); R(112, 48, 48, 5, '#f4e9d8'); R(116, 57, 18, 24, '#4a7a76'); R(138, 57, 18, 24, '#4a7a76'); R(124, 36, 18, 12, '#c23b3b'); R(121, 39 - (on(1.2, .15) ? 1 : 0), 24, 2, '#852525'); for (let i = 0; i < 4; i++) { const p = (t * .5 + i / 4) % 1; x.globalAlpha = .6 * (1 - p); R(128 + i * 3 + Math.sin(p * 6 + i) * 2, 34 - p * 22, 2, 5, '#fff'); } x.globalAlpha = 1;
    P([npc(['ponytail', 'human', 'apron']), ['#4a78c0', '#2f5188', '#fff', '#e9b48c', '#8a4a2a']], 88, 44, 3, talk('Mom') || (on(3.4, .4, 2) ? 1 : 0));
    if (who !== 'You') for (let i = 0; i < 2; i++) { const p = (t * .35 + i / 2) % 1, a = 140 + Math.sin(p * 7 + i) * 4, b = 52 - p * 34; x.globalAlpha = 1 - p; R(a, b, 1, 6, '#5a3522'); R(a - 2, b + 5, 3, 2, '#5a3522'); R(a, b, 3, 1, '#5a3522'); } x.globalAlpha = 1; kid(38, 62, 2.4); // she is humming
  } else if (bg === 'stairs') {
    R(0, 0, 160, 120, '#2a2030'); R(0, 0, 160, 30, '#3a2c40'); for (let i = 0; i < 7; i++) { const w = 120 - i * 14, y = 30 + i * 12; R(80 - w / 2, y, w, 12, ['#7a5a48', '#6a4d3f', '#5a4137', '#4a352f', '#3a2a27', '#2a1f20', '#1b1420'][i]); R(80 - w / 2, y, w, 2, '#0004'); }
    const lit = !on(4.1, .12, 1) && !on(4.1, .08, 1.3); R(66, 4, 28, 24, lit ? '#ffe2a0' : '#8a744c'); R(68, 6, 24, 22, lit ? '#f2c078' : '#6a5238'); const step = Math.min(3, Math.floor(t / 1.4)); if (step === 3 && on(5, 1.4)) { R(74, 112, 3, 2, '#ffd166'); R(83, 112, 3, 2, '#ffd166'); }
    kid(66, 22 + step * 12, 1.8 - step * .08, step < 3 && t % 1.4 > 1.1 ? 4 : 0);
  } else if (bg === 'laundry' || bg === 'open') {
    const o = bg === 'open', j0 = o || calm ? 0 : Math.round(sin(31)), sw = Math.round(sin(1.6) * 4);
    R(0, 0, 160, 84, '#26384a'); for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) R(i * 20 + (j % 2) * 10 - 10, j * 12, 19, 11, '#2c4156'); R(0, 84, 160, 36, '#1d2b39'); R(79, 0, 1, 8, '#111'); R(79 + sw / 2, 8, 1, 8, '#111'); R(76 + sw, 16, 7, 8, on(5.3, .1, 2) || on(5.3, .06, 2.25) ? '#ffe9a8' : '#5a6470');
    R(16, 44, 42, 48, '#9fabb3'); R(16, 44, 42, 8, '#7d8a94'); R(24, 58, 26, 26, '#5d6873'); R(28, 62, 18, 18, '#34414d');
    R(80 + j0, 34, 60, 60, '#c3ccd2'); R(80 + j0, 34, 60, 9, '#8d99a3'); R(86 + j0, 36, 5, 5, on(1, .5) ? '#ff5a4e' : '#7a2c2a'); R(95 + j0, 36, 14, 5, '#34414d'); R(90 + j0, 48, 40, 40, o ? (sin(2.4) > 0 ? '#ffb45a' : '#ffa544') : '#5d6873'); R(94 + j0, 52, 32, 32, o ? '#8a2c1a' : '#1b1420');
    if (o) {
      for (let i = 0; i < 5; i++) R(98 + i * 2, 60 + i * 5, 24 - i * 4, 4, ['#e8743a', '#c4532c', '#983a24', '#6a261c', '#3a1418'][(i + Math.floor(t * 1.5)) % 5]); R(132, 48, 6, 42, '#dfe5e8');
      for (let i = 0; i < 9; i++) { const p = (t * .4 + i / 9) % 1; x.globalAlpha = 1 - p; R(96 + (i * 13) % 28 - p * 14, 84 - p * 50, 2, 2, i % 2 ? '#ffd166' : '#ff8a5c'); } x.globalAlpha = 1;
    } else if (!on(4, .18, .4)) { const l = on(6, 2, 1) ? -3 : 0; R(103 + l + j0, 64, 4, 4, '#ffd166'); R(113 + l + j0, 64, 4, 4, '#ffd166'); }
    R(58, 98, 26, 13, '#d9b98a'); R(56, 95, 30, 4, '#b8935c'); kid(32, 70, 2.2);
  } else {
    R(0, 0, 160, 120, '#14113a'); for (let i = 0; i < 70; i++) { const n = noise(i, i * 7 + 3); if (sin(1.5 + n % 3, i) > -.75) R((i * 37) % 160, (n * 13 + i * 5) % 120, 1 + n % 2, 1 + n % 2, n % 3 ? '#ffe9a8' : '#9ff3e4'); } R(0, 96, 160, 24, '#2b2a5e'); R(0, 96, 160, 2, '#6a5fc0');
    const y = Math.round(sin(1.1) * 2), f = Math.round(sin(5) * 2); x.drawImage(sprite('folder', FLOORS[8].boss[2]), 52, 4 + y, 90, 90); R(66, 70 + y, 62, 18, '#fff4f8'); R(62, 66 + y + f, 12, 10, '#ffd9f0'); R(120, 80 + y - f, 13, 11, '#ffd9f0'); R(84, 74 + y, 30, 2, '#e3c3d8'); P(folk(FLOORS[8].guide), 118, 80, 1.9, talk('A Girl With a Basket')); kid(26, 80, 1.9);
  }
}
/** What this run was worth, and what it is getting you closer to. */
function haul() {
  const n = E.socks(G), next = Object.entries(DRAWER).filter(([k]) => !meta.drawer.includes(k)).sort((a, b) => a[1].cost - b[1].cost), can = next.filter(([, d]) => d.cost <= meta.socks), goal = next.find(([, d]) => d.cost > meta.socks);
  return `<div class="twist"><b>You brought home ${n} sock${n === 1 ? '' : 's'}</b>${goal ? `<p>${goal[1].cost - meta.socks} more for: ${goal[1].name}</p>${bar('xp', meta.socks, goal[1].cost, `${meta.socks}/${goal[1].cost}`)}` : ''}${can.length ? `<button class="mint" style="margin-top:10px;width:100%" data-act="drawer">Open the Sock Drawer</button>` : ''}</div>${G.daily ? `<p>Daily score: <b>${E.score(G)}</b>. Your best today: <b>${meta.daily?.best || 0}</b></p>` : ''}${G.s.tricks || G.s.rooms ? '' : '<p><small>You never found a secret room, or a secret way to beat a boss. They were there.</small></p>'}`;
}
function ending(t, how, line, pic) {
  sheet(t, `<img class="hero" alt="" src="${spriteURL(...pic)}"><p>${how}</p><p>${line}</p><div class="grid" style="margin-top:18px"><div><b>${G.floor}</b><small>floor</small></div><div><b>${G.hero.lvl}</b><small>level</small></div><div><b>${G.s.kills}</b><small>kills</small></div><div><b>${G.s.bosses}</b><small>bosses</small></div><div><b>${G.ach.length}</b><small>achievements</small></div><div><b>${G.s.maxHit}</b><small>biggest hit</small></div></div>${haul()}`, '<button data-act="home">Title</button><button class="hot" data-act="again">New run</button>', { drawer() { $('sheet').hidden = true; title(); main.drawer(); }, home() { $('sheet').hidden = true; title(); }, again() { G = null; main.fresh(); } });
}
const PERK = d => `${d.arm.map(tagOf).join('')}<br>${modText(d.mods)}<br>Skill: ${SKILLS[d.skill].name}. ${SKILLS[d.skill].desc}`;
/** The costume box. take: what to do with the one you pick. */
function costumes(o, take, foot = '') {
  sheet('The costume box', `<p style="margin-bottom:12px">Your costume is your class for the whole run. Each one has its own skill tree.</p>${o.map(k => { const d = CLASSES[k]; return `<button class="pick cls" data-act="take:${k}"><img alt="" src="${spriteURL(...costume(k))}"><b>${d.name}${G.hero.cls === k ? ' (wearing it)' : ''}</b><small><em>${d.costume}</em><br>${d.desc}<br>${PERK(d)}</small></button>`; }).join('')}`, foot, { take });
}
const choice = () => costumes(G.pending[0].o, k => { E.choose(G, k); save(); closeSheet(); }); // only runs from before there were costumes

/* ---------- your house ---------- */
const thingArt = h => { const d = HOME.THINGS[h]; return d.t === 'pet' ? [PETS[d.k].sprite] : d.look ? folk(d) : d.pic; }, thingName = h => { const d = HOME.THINGS[h]; return d.t === 'pet' ? PETS[d.k].name : d.name; };
function around(id) {
  const e = G.map.e.find(e => e.id === id), d = HOME.THINGS[e.h], done = m => { save(); refresh(); closeSheet(); log(m); }, pic = `<img alt="" src="${spriteURL(...thingArt(e.h))}">`;
  if (d.t === 'pet') { const p = PETS[d.k]; sfx.pet(p.voice); return sheet(`${p.name} the ${p.kind}`, `<img class="hero" alt="" src="${petOf(p)}"><p>${p.blurb}</p><h3>${p.trait}</h3><p>${modText(p.mods)} to start with. It grows with every level.</p><h3>What ${p.name} can learn</h3>${Object.values(p.orders).map(o => `<div class="row"><div><b>${o.name}</b><small>${o.desc}</small></div><small>${o.lvl > 1 ? `Level ${o.lvl}` : 'Right away'}</small></div>`).join('')}`, `${closeBtn('Not you')}<button class="hot" data-act="take">Come with me</button>`, { take() { const was = G.pet.kind; E.adopt(G, d.k); sfx.level(); done(was ? `${PETS[was].name} goes and sits back down. ${p.name} is coming with you.` : `${p.name} is coming with you.`); } }); }
  if (d.t === 'box') return costumes(E.wardrobe(G), k => { E.dress(G, k); sfx.level(); done(`You are the ${CLASSES[k].name}. ${G.pet.kind ? 'You are ready for anything. Even the basement.' : 'Now, who is coming with you?'}`); }, closeBtn());
  if (d.t === 'mom') return mom();
  if (d.t === 'down') return E.chores(G)[0] !== 'down' ? (log('“Hey! Come here first, please,” says Mom.'), talk($('log'), 'Mom')) : sheet(d.name, `<div class="talk">${pic}<p>It is only a door. It has a sticker of a duck on it, from when you were small. The air coming from under it is warm.</p></div><p>Once you go down, you are ${G.hero.cls ? `the ${CLASSES[G.hero.cls].name}` : 'you'}, and ${my().name} is with you, for the whole run.</p>`, `${closeBtn('Not yet')}<button class="hot" data-act="go">Go down</button>`, { go() { if (!E.leaveHome(G)) return; save(); $('sheet').hidden = true; sfx.event('creak'); opening(); } });
  const n = (e.n || 0) % d.say.length; e.n = n + 1; save(); sheet(d.name, `<div class="talk">${pic}<p>${d.say[n]}</p></div>`, closeBtn());
}
const petOf = p => spriteURL(p.sprite);
function mom() {
  const got = E.greet(G), face = `<img alt="" src="${spriteURL(...folk(HOME.THINGS.mom))}">`, asked = G.map.asked ||= []; if (got) { save(); refresh(); sfx.loot(); }
  const show = (text, extra = '') => sheet('Mom', `<div class="talk">${face}<p>“${text}”</p></div>${extra}${HOME.MOM.asks.map(([q], n) => n === 4 && !asked.includes(3) ? '' : `<button class="pick ${old(asked.includes(n))}" data-act="ask:${n}"><b>${fill(q)}</b></button>`).join('')}`, closeBtn('Okay, Mom'), { ask(n) { if (!asked.includes(+n)) asked.push(+n); save(); show(fill(HOME.MOM.asks[n][1])); }, close() { closeSheet(); log(`“${HOME.MOM.bye}”`); talk($('log'), 'Mom'); } });
  got ? show(`${HOME.MOM.first} ${HOME.MOM.gift}`, got.length ? '<p class="note">You got two snacks.</p>' : '') : show(any(['Still here? It is only laundry.', 'Go on. The soup is almost ready.', 'You look very brave. A little silly. Mostly brave.']));
}

/* ---------- walking ---------- */
const seenFoes = () => G.map.e.filter(e => ['mob', 'warden', 'boss', 'scrap'].includes(e.k) && E.visible(G, e.x, e.y)).length;
function move(dx, dy) {
  if (!canWalk()) return false; walking++; return doStep(dx, dy);
}
let still = 0;
function clash() { // a fight has begun
  $('toasts').replaceChildren(); menu = 'main'; target = 0; const b = G.battle, f = FLOORS[G.floor - 1]; log(b.tier === 'boss' ? `${b.foes[0].name}: “${f.boss[5]}”` : b.ambush ? `Ambush! ${b.foes[0].name} gets the first hit.` : b.tier === 'npc' ? `${b.foes[0].name} rolls up both sleeves.` : b.show === 1 ? 'Six of them. From MUCH further down. They all turn around.' : b.show === 2 ? `One ${b.foes[0].name} is standing in the way. It is level 1.` : `You face ${b.foes.map(f => f.name).join(', ')}.`); sfx.voice(b.foes[0].spr, b.tier); tune(); meet(b.foes); refresh(); if (b.tier === 'boss') talk($('log'), b.foes[0].name, .5); setTimeout(opener, 900);
}
/* ---------- close-ups ---------- */
let pics = true; // off in tests, unless they ask
/** Maybe show the detailed picture of an item. Rare, and new ones come before old ones. Resolves when it is put away. */
async function glimpse(k, odds = .2) {
  const C = meta.close; if (!k || !pics) return; if (C.wait > 0) { C.wait--; store.set('s9.meta', meta); return; }
  if (Math.random() > (C.seen.includes(k) ? odds * .3 : odds)) return; await closeup(k, true);
}
/** Only the picture. An item gets its name as well. Tap to go back. */
async function closeup(k, named = false) {
  const c = CLOSE[k], im = new Image(); im.src = `img/close/${k}.jpg`; try { await Promise.race([im.decode(), sleep(1500).then(() => { throw 0; })]); } catch { return; } // no picture, no joke
  meta.close.wait = 2; if (!meta.close.seen.includes(k)) meta.close.seen.push(k); store.set('s9.meta', meta); im.alt = c.name; im.style.objectPosition = `50% ${c.at ?? 40}%`; letGo(); walking++; $('close')?.remove();
  const d = document.createElement('button'); d.id = 'close'; if (calm) d.className = 'still'; d.append(im); if (named && c.item) d.insertAdjacentHTML('beforeend', `<b>${c.name}</b>`);
  document.body.append(d); sfx.hit(c.who && !c.item ? 'violin' : 'choir'); d.focus({ preventScroll: true }); await sleep(450); await new Promise(done => { d.onclick = done; }); d.remove(); sfx.tap();
}

/* ---------- the scare ---------- */
const zombie = new Image(); const load = () => { if (!meta.noscare && !zombie.src) zombie.src = 'img/scare.jpg'; };
/** Counts down in creepy rooms only. At most one per floor, some floors have none, and the count is in the save so reloading changes nothing. */
const lastOne = () => { load(); zombie.decode().then(boo, () => {}); };
function boo() {
  meta.scares = (meta.scares || 0) + 1; store.set('s9.meta', meta); letGo(); walking++; $('scare')?.remove(); const d = document.createElement('div'); d.id = 'scare'; if (calm) d.className = 'still'; d.append(zombie); d.setAttribute('aria-hidden', 'true'); document.body.append(d); sfx.hit('scream'); try { navigator.vibrate?.([90, 30, 260]); } catch { /* no buzz */ }
  setTimeout(() => { d.remove(); if (G && !G.battle && $('sheet').hidden) log(any(['…There is nothing there.', 'You check behind you. Nothing. You check again.', 'It was a coat. It was probably a coat.'])); }, 1000);
}
/** The name of a place, and how dangerous it is, as you walk in. */
function signpost(k) {
  const w = E.world(G.floor), q = w.rooms[k]; $('place')?.remove(); if (!q || !['wild', 'lair', 'boss', 'town', 'deep', 'mini'].includes(q.kind)) return; const l = G.map.e.filter(e => ['mob', 'warden', 'boss'].includes(e.k) && !e.show && E.roomAt(G, e.x, e.y) === k).flatMap(e => e.foes.map(f => f.lvl)), a = Math.min(...l), b = Math.max(...l);
  const d = document.createElement('div'); d.id = 'place'; d.innerHTML = `<b>${esc(q.name)}</b><small>${q.kind === 'town' ? 'Nothing will bite you here' : !l.length ? 'Quiet, for now' : a === b ? `Level ${a}` : `Levels ${a} to ${b}`}</small>`; $('stage').append(d); setTimeout(() => d.remove(), 2600);
}
/** A change of air when you walk into a room. */
function air() {
  if (G.map.home) return;
  const k = E.roomAt(G, G.map.x, G.map.y); if (k === where) return; const was = where; where = k; signpost(k); if (k < 0 || was === -1 && !G.s.steps) return; const f = E.feel(G, k), t = Date.now(); if (t - hushed < 7000 && !(k === G.map.den && !G.map.toured)) return;
  if (k === G.map.den && !G.map.toured) { G.map.toured = 1; hushed = t; sfx.found(); toast(CASINOS[G.floor].name, CASINOS[G.floor].line); return; }
  if (f > 0) { hushed = t; sfx.event(any(MUSIC[G.floor - 1].events)); } else if (f < 0) { hushed = t; sfx.event('chime'); }
}
function doStep(dx, dy) {
  const r = E.step(G, dx, dy); save(); still = dx || dy ? 0 : still + 1; if (still === 6 && !G.map.home) { pa('wait'); settle(); }
  if (r.moved && !r.fight) { sfx.step(); air(); } if (r.msg) { log(r.msg); if (r.loot) sfx.loot(); } else if (r.moved && $('log').textContent) log('');
  if (r.open) ({ shop, lore: story, bed: cot, town: townie, gate, mouth: steps, stairs, npc: wanderer, event: oddity, game: gameStop, ally: helper, scrap: trouble, casino, smith, home: around })[r.open](r.id);
  if (r.up) { cam = null; sfx.step(); air(); } if (r.door) sfx.event('creak'); if (r.shut) sfx.miss(); if (r.moved && G.map.home && !G.map.mom && E.roomAt(G, G.map.x, G.map.y) === HOME.ROOMS[2].c) { refresh(); mom(); return false; } // she has been waiting
  if (r.call) { refresh(); phone(); return false; }
  if (r.secret) { sfx.found(); pa('room'); }
  if (r.got) { sfx.loot(); sheet('Hidden treasure', `<p>Somebody put this here so nobody would find it. ${r.gold} gold, and:</p>${r.got.map(i => row(i, i.kind === 'gear' && G.bag.includes(i) ? `<button class="mint" data-act="wear:${i.id}">Equip</button>` : '')).join('')}<p><small>Odd items can be tried on anyone you fight.</small></p>`, closeBtn('Take it all'), { wear: wearHere }); }
  if (r.fight) clash();
  refresh(); if (G.news.length && !G.battle && $('sheet').hidden) settle();
  return r.moved && !r.fight && !$('scare');
}
const canWalk = () => G && !Sky.isOpen() && !$('scare') && !$('close') && !busy && !G.battle && $('sheet').hidden && $('story').hidden;
/** Walk step by step. next() returns the remaining route each time, or nothing to stop. */
async function walk(next, ms = 80) {
  if (!canWalk()) return; const me = ++walking; let foes = seenFoes();
  for (let n = 0; n < 400; n++) {
    const p = next(); if (!p?.length || me !== walking || !canWalk()) return;
    if (!doStep(p[0][0] - G.map.x, p[0][1] - G.map.y)) return;
    const now = seenFoes(); if (now > foes) return log('Something is moving up ahead.'); foes = now; await sleep(ms);
  }
}
const walkTo = (x, y) => walk(() => E.path(G, x, y));
const walkEnt = id => walk(() => { const e = G.map.e.find(e => e.id === id); return e && E.path(G, e.x, e.y); });
const walkCrack = () => walk(() => { const M = G.map, s = M.secret; return !s || s.open ? null : M.x === s.fx && M.y === s.fy ? [[s.x, s.y]] : E.path(G, s.fx, s.fy); });
function walkRoom(k) {
  const r = G.map.rooms[k];
  return walk(() => { const M = G.map; if (E.roomAt(G, M.x, M.y) === k) return; const p = E.path(G, r.cx, r.cy, true); if (p && M.e.some(e => e.x === p[0][0] && e.y === p[0][1] && e.k !== 'chest')) { log('Something is in the way.'); return; } return p; }, 60);
}
const cv = $('map'), cx = cv.getContext('2d'); let cam = null, raf = 0, T = 32; const ghosts = new Map();
/* Tap the map to go there, or to use whatever you tapped. Press and hold to keep running toward your finger. */
let held = null, mark = null, swallow = false, down = null; // down: the spot under the finger when it landed, as the map may be moving
// Lifting off after a run must not click whatever just appeared under the finger (a shop button, Attack).
addEventListener('pointerdown', () => { swallow = false; }, true);
addEventListener('click', e => { if (swallow && e.detail) { swallow = false; e.stopPropagation(); e.preventDefault(); } }, true);
const letGo = () => { held = null; };
for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, letGo);
document.addEventListener('visibilitychange', letGo);
addEventListener('pointermove', e => { if (held?.id === e.pointerId) { held.x = e.clientX; held.y = e.clientY; } });
/** Where a point on the screen is on the floor, in tiles. */
const spotAt = (x, y) => { const r = cv.getBoundingClientRect(), k = cv.width / r.width; return [((x - r.left) * k - cv.width / 2) / T + cam.x + .5, ((y - r.top) * k - cv.height / 2) / T + cam.y + .5]; };
/** The floor you know about that is closest to a point and that you can walk to. */
function closest(x, y) {
  const M = G.map, l = []; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (M.seen[j * W + i] && E.at(G, i, j) && !M.e.some(e => e.x === i && e.y === j)) l.push([i, j, Math.hypot(i + .5 - x, j + .5 - y)]);
  for (const o of l.sort((a, b) => a[2] - b[2]).slice(0, 40)) if ((o[0] === M.x && o[1] === M.y) || E.path(G, o[0], o[1])?.length) return o; return null;
}
async function touch(x, y) {
  if (!canWalk()) return; const M = G.map, me = mark = { x: 0, y: 0 }, at = (a, b, foe) => { me.x = a; me.y = b; me.foe = foe; kick(); }, s = M.secret;
  // people and things are drawn a little above their tile, so aim for the middle of the picture
  const hit = M.e.filter(e => E.visible(G, e.x, e.y) || (M.seen[e.y * W + e.x] && !['mob', 'warden', 'boss'].includes(e.k))).map(e => { const big = e.k === 'boss' ? 1 : e.k === 'warden' ? .8 : .62, up = e.k === 'boss' ? .1 : .4; return { e, d: Math.max(Math.abs(e.x + .5 - x), Math.abs(e.y + up - y)) / big }; }).filter(o => o.d < 1 || (Math.floor(x) === o.e.x && Math.floor(y) === o.e.y)).sort((a, b) => a.d - b.d)[0]?.e;
  if (s && !s.open && M.seen[s.fy * W + s.fx] && Math.max(Math.abs(s.x + .5 - x), Math.abs(s.y + .5 - y)) < .8 && !hit) { at(s.x, s.y); await walkCrack(); }
  else if (hit) { at(hit.x, hit.y, ['mob', 'warden', 'boss'].includes(hit.k)); me.id = hit.id; await walkEnt(hit.id); }
  else if (Math.floor(x) === M.x && Math.floor(y) === M.y) { mark = null; move(0, 0); }
  else for (let o = closest(x, y), last = 1e9; o && mark === me && o[2] < last - .5; o = canWalk() ? closest(x, y) : null) { last = o[2]; at(o[0], o[1]); await walkTo(o[0], o[1]); if (G?.map !== M || M.x !== o[0] || M.y !== o[1]) break; } // keep going as the dark gives way
  if (mark === me) { mark = null; kick(); }
}
cv.addEventListener('click', e => { const s = down; down = null; if (G && !G.battle && cam) touch(...(s || spotAt(e.clientX, e.clientY))); });
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', async e => {
  down = cam && spotAt(e.clientX, e.clientY); if (!cam || !canWalk() || e.button) return; const me = held = { id: e.pointerId, x: e.clientX, y: e.clientY }; await sleep(260); if (held !== me || !canWalk()) return;
  swallow = true; mark = null; walking++; let foes = seenFoes();
  while (held === me && canWalk()) {
    const M = G.map, [x, y] = spotAt(me.x, me.y), dx = x - M.x - .5, dy = y - M.y - .5, far = Math.abs(dx) > Math.abs(dy), ways = [[Math.sign(dx), 0, Math.abs(dx)], [0, Math.sign(dy), Math.abs(dy)]]; if (!far) ways.reverse();
    const go = ways.find(([a, b, d], i) => d > (i ? .8 : .6) && E.at(G, M.x + a, M.y + b)); if (!go) { await sleep(60); continue; }
    const talk = $('log').textContent; doStep(go[0], go[1]); const now = seenFoes(); if (now > foes) { if (!G.battle) log('Something is moving up ahead.'); break; } foes = now; if ($('log').textContent && $('log').textContent !== talk) break; await sleep(95);
  }
  if (held === me) held = null;
});

/** One-tap buttons for everything in view, plus the rooms next door. */
let nearHTML = '';
const lvTag = f => `<i class="lv ${f.lvl >= G.hero.lvl + 3 ? 'hi' : f.lvl <= G.hero.lvl - 2 ? 'lo' : ''}">Lv ${f.lvl}</i>`;
function near() {
  let h = '';
  if (!G.battle) {
    const f = FLOORS[G.floor - 1], M = G.map, dist = e => Math.abs(e.x - M.x) + Math.abs(e.y - M.y), chip = (act, pic, text, cls = '') => `<button class="${cls}" data-act="${act}">${pic}<span>${text}</span></button>`, im = (n, p) => `<img alt="" src="${spriteURL(n, p)}">`;
    const what = { shop: [folk(f.keeper), 'Shop'], lore: [folk(f.guide), M.heard.length < 3 ? 'Talk' : f.guide.name], bed: [['bed'], 'Bed'], chest: [['chest'], 'Chest'], stairs: [['stairs'], 'Stairs down'], cache: [['chest', ['#fff']], 'Treasure!'] }, x = E.exits(G);
    for (const e of M.e.filter(e => E.visible(G, e.x, e.y) && !(e.k === 'bed' && !M.bed)).sort((a, b) => dist(a) - dist(b))) {
      if (e.k === 'town' || e.k === 'gate' || DEEP[e.k]) { if (!(e.k === 'gate' && M.trap)) h += chip(`near:${e.id}`, shotImg(SHOT(e)), CALLED(e), e.k === 'gate' ? 'foe' : e.k === 'mouth' || e.k === 'key' ? 'gold' : ''); } else if (e.k === 'home') { if (HOME.THINGS[e.h].t) h += chip(`near:${e.id}`, im(...thingArt(e.h)), thingName(e.h), HOME.THINGS[e.h].t === E.chores(G)[0].replace('class', 'box') ? 'new' : ''); } else if (e.k === 'scrap') h += chip(`near:${e.id}`, im(...folk(WANDERERS[e.w])), 'Somebody needs help', 'new'); else if (e.k === 'npc') h += chip(`near:${e.id}`, im(...folk(WANDERERS[e.w])), WANDERERS[e.w].name); else if (e.k === 'event') h += chip(`near:${e.id}`, im(...evPic(evOf(e))), evOf(e).name); else if (e.k === 'game') h += chip(`near:${e.id}`, im(...gameFace(e.g)), GAMES[e.g].name); else if (e.k === 'ally') h += chip(`near:${e.id}`, im(...folk(ALLIES[e.a])), ALLIES[e.a].name); else if (e.k === 'casino') h += chip(`near:${e.id}`, im(...folk(E.who(G, e))), e.t === 'bj' ? 'Blackjack' : 'Roulette', 'gold'); else if (e.k === 'smith') h += chip(`near:${e.id}`, im(...folk(SMITHS[G.floor])), SMITHS[G.floor].name, 'gold'); else if (e.k === 'lost') h += chip(`near:${e.id}`, im(...ALLIES[e.a].quest.pic), ALLIES[e.a].quest.name);
      else if (what[e.k]) h += chip(`near:${e.id}`, im(...what[e.k][0]), what[e.k][1]);
      else { const m = e.foes[0]; h += chip(`near:${e.id}`, im(m.spr, m.pal), `${m.name}${e.foes.length > 1 ? ` +${e.foes.length - 1}` : ''} ${lvTag(m)}`, 'foe'); }
    }
    if (M.trap) x.list = [], x.inside = true;
    const s = M.secret; if (s && !s.open && M.seen[s.fy * W + s.fx] && (M.hint || (Math.hypot(s.x - M.x, s.y - M.y) < 3 && E.visible(G, s.fx, s.fy)))) h = chip('crack', '', 'Cracked wall', 'new') + h;
    if (M.home) { if (!M.e.some(e => e.h === 'door')) for (const o of x.list) h += chip(`go:${o.room}`, arrow(o.dir), HOME.ROOMS.find(r => r.c === o.room).name); x.list = []; x.inside = true; }
    if (x.room !== undefined && !x.inside) h += chip(`go:${x.room}`, '', placeName(x.room), x.known ? '' : 'new');
    for (const o of x.list) if ((o.room !== M.arena || M.trap) && !M.e.some(e => e.k === 'lock' && E.world(G.floor).deeps[e.d].rooms[4] === o.room)) h += chip(`go:${o.room}`, arrow(o.dir), o.known || M.safe && E.inRoom(M.safe, M.rooms[o.room].cx, M.rooms[o.room].cy) ? placeName(o.room) : `New: ${placeName(o.room)}`, o.known ? '' : 'new');
    if (M.deep !== undefined) { const u = M.e.find(e => e.k === 'up' && e.d === M.deep); if (u && !E.visible(G, u.x, u.y)) h += chip(`near:${u.id}`, shotImg('ladder'), 'Way out'); } else if (!M.home && !M.trap && !M.haven.includes(x.room) && !x.list.some(o => o.room === M.town)) h += chip(`go:${M.town}`, '', 'Back to town');
  }
  if (h !== nearHTML) { $('near').innerHTML = nearHTML = h; $('near').scrollLeft = 0; }
}
addEventListener('keydown', e => {
  if (busy && (e.key === 'Enter' || e.key === ' ')) { skip = true; e.preventDefault(); return; }
  if (e.target.tagName === 'TEXTAREA') return; const d = { ArrowUp: 0, w: 0, ArrowRight: 1, d: 1, ArrowDown: 2, s: 2, ArrowLeft: 3, a: 3 }[e.key];
  if (e.key === 'Enter' && tale && $('sheet').hidden && e.target.tagName !== 'BUTTON') main.next();
  if (d !== undefined && G && $('sheet').hidden) { e.preventDefault(); move(...E.DIRS[d]); } if (e.key === 'Escape' && !$('sheet').hidden && $('sheet').querySelector('[data-act=close]')) acts.close();
});

/* ---------- drawing ---------- */
function size() { const r = $('stage').getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1); if (!r.width) return; cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); T = Math.max(18, Math.floor(Math.min(cv.width / 9.5, cv.height / 9))); draw(); }
FX.attach($('fx'));
const ro = new ResizeObserver(size); ro.observe($('stage'));
const noise = (x, y) => ((x * 73856093 ^ y * 19349663) >>> 0) % 97;
/* Rooms with something hostile in them go dark and wrong. Rooms with only people in them get lanterns and a rug. */
const gloom = {}; let gloomOf = null, where = -1, hushed = 0;
function moods() { // eased, so a room visibly relaxes once you have cleared it
  const fresh = gloomOf !== G.map; gloomOf = G.map; (G.map.rooms || []).forEach((_, k) => { const w = G.map.home ? null : E.world(G.floor).rooms[k], f = E.feel(G, k), v = f > 0 && w ? f * (.3 + .7 * w.p) : f; gloom[k] = fresh || calm ? v : gloom[k] + (v - gloom[k]) * .16; });
}
setInterval(() => { if (!calm && G?.map && !G.battle && !document.hidden && !$('game').hidden && $('sheet').hidden && $('story').hidden) kick(); }, 110);
const LAMP = (x, n) => x % 3 === 1 && n % 5 !== 0, EYES = (x, n) => n % 9 === 4;
function decor(x, y, n, g, R, now) { // one floor tile
  const o = (a, b) => !!G.map.t[(y + b) * W + x + a];
  if (g > .02) {
    R(x, y, 1, 1, `rgba(20,4,34,${(.42 * g).toFixed(3)})`); const a = v => Math.round(v * g * 255).toString(16).padStart(2, '0');
    if (n > 88) { R(x + .2, y + .35, .5, .3, '#3a0a16' + a(.6)); R(x + .3, y + .25, .28, .5, '#3a0a16' + a(.6)); R(x + .75, y + .7, .1, .1, '#3a0a16' + a(.6)); }
    else if (n > 82) { R(x + .25, y + .5, .46, .09, '#e6dcc4' + a(.8)); for (const [p, q] of [[.18, .43], [.18, .56], [.68, .43], [.68, .56]]) R(x + p, y + q, .11, .1, '#e6dcc4' + a(.8)); }
    else if (n > 77) for (let i = 0; i < 3; i++) R(x + .25 + i * .18, y + .2 + i * .06, .05, .55, '#0a0410' + a(.55));
    for (const s of [-1, 1]) if (!o(s, 0) && !o(0, -1)) for (let i = 0; i < 5; i++) { const w = .5 - i * .1; R(s < 0 ? x : x + 1 - w, y + i * .1, w, .025, '#ffffff' + a(.3)); R(s < 0 ? x + i * .1 : x + .97 - i * .1, y, .025, w, '#ffffff' + a(.22)); }
  } else if (g < -.02) R(x, y, 1, 1, `rgba(255,178,84,${(-.13 * g).toFixed(3)})`);
}
function trim(x, y, n, g, R, now, full) { // the wall above a floor tile
  if (g > .3) { R(x, y + .42, 1, .58, `rgba(20,4,34,${(.4 * g).toFixed(3)})`); if (full) return; if (EYES(x, n)) { const t = (now * .35 + n * .137) % 1; if (t > .3 && t < .93 && !(t > .6 && t < .62)) { const l = Math.sin(now * .8 + n) * .05; for (const i of [0, .22]) { R(x + .33 + i + l, y + .6, .1, .09, '#ffcf4a'); R(x + .36 + i + l * 1.5, y + .61, .04, .07, '#1a0410'); } } } else if (n % 4 === 1) for (let i = 0; i < 3; i++) R(x + .3 + i * .17, y + .46, .05, .3 + (n + i * 3) % 4 * .06, '#3a0a16aa'); }
  else if (g < -.3 && LAMP(x, n)) { R(x + .42, y + .5, .16, .04, '#5a3522'); R(x + .4, y + .54, .2, .24, '#ffd98a'); R(x + .46, y + .58, .08, .14, '#fff8dc'); R(x + .38, y + .78, .24, .05, '#5a3522'); }
}
function draw() {
  raf = 0; if (!G || G.battle || $('game').hidden) return; const M = G.map, f = FLOORS[G.floor - 1], home = M.home, next = home && E.chores(G)[0], now = calm ? 1 : performance.now() / 1000, lamps = [], glows = []; let moving = false; moods();
  const ease = (o, x, y) => { const k = calm ? 1 : .35; o.x += (x - o.x) * k; o.y += (y - o.y) * k; if (Math.abs(o.x - x) + Math.abs(o.y - y) > .02) moving = true; else { o.x = x; o.y = y; } return o; };
  cam = cam || { x: M.x, y: M.y }; ease(cam, M.x, M.y); cx.imageSmoothingEnabled = false; cx.fillStyle = '#241726'; cx.fillRect(0, 0, cv.width, cv.height);
  const ox = cv.width / 2 - (cam.x + .5) * T, oy = cv.height / 2 - (cam.y + .5) * T, R = (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(Math.floor(ox + x * T), Math.floor(oy + y * T), Math.ceil(w * T) + 1, Math.ceil(h * T) + 1); };
  const S = M.safe, x0 = Math.max(0, Math.floor(-ox / T)), y0 = Math.max(0, Math.floor(-oy / T)), x1 = Math.min(W - 1, Math.ceil((cv.width - ox) / T)), y1 = Math.min(H - 1, Math.ceil((cv.height - oy) / T));
  const wd = home ? null : E.world(G.floor), cozy = (x, y) => !home && x >= S.x - 1 && y >= S.y - 1 && x <= S.x + S.w && y <= S.y + S.h;
  const stood = new Set(M.e.filter(e => !['mob', 'warden', 'boss'].includes(e.k)).map(e => e.y * W + e.x));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!M.seen[y * W + x]) continue; const n = noise(x, y); if (!home && wd.skin[y * W + x] === 'pond' && M.t[y * W + x] === 2) { pond(R, wd.pond, x, y, (a, b) => M.t[(y + b) * W + x + a] !== 2 || wd.skin[(y + b) * W + x + a] !== 'pond', now); if (!cozy(x, y) && !E.visible(G, x, y)) R(x, y, 1, 1, '#24172688'); continue; }
    if (home) { const k = [[0, 0], [0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => E.roomAt(G, x + a, y + b)).find(k => k >= 0); E.at(G, x, y) ? houseFloor(R, E.roomAt(G, x, y), x, y, (a, b) => E.at(G, x + a, y + b), HOME.STAIRS.some(([a, b]) => a === x && b === y)) : houseWall(R, y < H - 1 && E.roomAt(G, x, y + 1) >= 0 ? E.roomAt(G, x, y + 1) : k, x, y, y < H - 1 && !!E.at(G, x, y + 1)); }
    else if (M.t[y * W + x]) {
      const sk = wd.skin[y * W + x], safe = sk === 'town' || sk.startsWith('house'), open = (a, b) => !!M.t[(y + b) * W + x + a];
      if (sk.startsWith('house')) { houseIn(R, sk.slice(6), x, y, E.roomAt(G, x, y) === M.town); shade(R, x, y, open); continue; } if (safe) { paved(R, wd.look, x, y, now); shade(R, x, y, open); continue; }
      R(x, y, 1, 1, (x + y) % 2 ? f.tile : f.alt); if (sk === 'arena') { R(x, y, 1, 1, '#1a061433'); if ((x + y) % 4 === 0) R(x + .3, y + .3, .4, .4, '#c4162c2e'); }
      if (sk.startsWith('deep')) R(x, y, 1, 1, wd.deeps[+sk[5]].color + ((x + y) % 2 ? '66' : '5a')); const k = E.roomAt(G, x, y), g = k < 0 ? 0 : gloom[k]; ground(R, G.floor, x, y, open, k < 0 || stood.has(y * W + x) || !!wd.props[y * W + x], now); decor(x, y, n, g, R, now);
    } else if (wd.skin[y * W + x].startsWith('house')) { const b = y < H - 1 && !!M.t[(y + 1) * W + x], k = wd.skin[y * W + x].slice(6), q = E.roomAt(G, x, y + 1); houseSide(R, k, x, y, b && (wd.skin[(y + 1) * W + x].startsWith('house') ? 'in' : 'out'), now, M.t[y * W + x + 1] ? -1 : M.t[y * W + x - 1] ? 1 : 0); if (b && q >= 0 && k === 'den' && wd.skin[(y + 1) * W + x].startsWith('house')) for (let i = 0; i < 4; i++) R(x + .08 + i * .25, y + .5, .1, .1, (i + x + Math.floor(now * 3)) % 2 ? '#ffd166' : '#ff5a4d');
    } else { R(x, y, 1, 1, f.wall); wallTop(R, G.floor, x, y, (a, b) => M.t[(y + b) * W + x + a]); if (y < H - 1 && M.t[(y + 1) * W + x]) { R(x, y + .42, 1, .58, f.face); R(x, y + .38, 1, .06, '#fff3'); const k = E.roomAt(G, x, y + 1), lit = k >= 0 && gloom[k] < -.3 && LAMP(x, n), bare = lit || k === M.den || stood.has(y * W + x) || (M.secret && !M.secret.open && Math.abs(M.secret.x - x) < 2 && M.secret.y === y), full = wallFace(R, G.floor, x, y, bare); if (k >= 0) { trim(x, y, n, gloom[k], R, now, full); if (gloom[k] < -.3 && LAMP(x, n) && E.visible(G, x, y + 1)) lamps.push([x + .5, y + .7, -gloom[k], n]); } } }
    if (!M.t[y * W + x] && !home && wd.skin[y * W + x].startsWith('deep')) R(x, y, 1, 1, wd.deeps[+wd.skin[y * W + x][5]].color + '3c');
    if (!cozy(x, y) && !E.visible(G, x, y)) R(x, y, 1, 1, '#24172688');
  }
  if (!home) wd.rooms.forEach((q, k) => { // a painted board over each door. Where the door is in the back wall, it hangs beside it
    if (k >= wd.town) return; const mid = q.x + (q.w >> 1), front = M.t[(q.y - 1) * W + mid] !== 1, x = front ? mid : mid - 2, y = front ? q.y + q.h : q.y - 1; if (M.seen[y * W + x] && Math.abs(x - cam.x) < 9 && Math.abs(y - cam.y) < 11) signboard(R, q.kind, x, y - (front ? .34 : .1)); });
  if (lamps.length) { cx.globalCompositeOperation = 'lighter'; for (const [x, y, a, n] of lamps) { const p = ox + x * T, q = oy + y * T, r = T * (1.9 + Math.sin(now * 5 + n) * .1), g = cx.createRadialGradient(p, q, 0, p, q, r); g.addColorStop(0, `rgba(255,170,70,${.3 * a})`); g.addColorStop(1, 'rgba(255,170,70,0)'); cx.fillStyle = g; cx.fillRect(p - r, q - r, r * 2, r * 2); } cx.globalCompositeOperation = 'source-over'; }
  const here = E.roomAt(G, M.x, M.y), dread = here < 0 ? 0 : Math.max(0, gloom[here]);
  const pic = (img, x, y, s = 1.1, lift = .12) => { cx.fillStyle = '#0004'; cx.beginPath(); cx.ellipse(ox + (x + .5) * T, oy + (y + .92) * T, T * .36 * s, T * .11, 0, 0, 7); cx.fill(); cx.drawImage(img, Math.round(ox + (x + .5 - s / 2) * T), Math.round(oy + (y + 1 - s - lift + .08) * T), Math.round(s * T), Math.round(s * T)); };
  const fixed = { shop: folk(f.keeper), lore: folk(f.guide), bed: ['bed'], chest: ['chest'], stairs: ['stairs'], cache: ['chest'], npc: 1, event: 1, game: 1, ally: 1, lost: 1, casino: 1, smith: 1, home: 1 }, look = e => e.k === 'home' ? thingArt(e.h) : e.k === 'casino' || e.k === 'smith' ? folk(E.who(G, e)) : e.k === 'game' ? gameFace(e.g) : e.k === 'ally' ? folk(ALLIES[e.a]) : e.k === 'lost' ? ALLIES[e.a].quest.pic : e.k === 'npc' ? folk(WANDERERS[e.w]) : e.k === 'event' ? evPic(evOf(e)) : fixed[e.k];
  const hid = M.secret; if (hid && !hid.open && M.seen[hid.y * W + hid.x]) { const c = M.hint ? '#ffd166' : '#0007'; for (const [a, b, w, h] of [[.48, .08, .07, .22], [.38, .28, .16, .07], [.36, .32, .07, .2], [.42, .5, .2, .07], [.58, .54, .07, .26], [.48, .76, .14, .07], [.62, .24, .14, .07]]) R(hid.x + a, hid.y + b, w - 1 / T, h - 1 / T, c); }
  const me = () => { if (G.ally) pic(sprite(...folk(ALLIES[G.ally.a])), cam.x + .62, cam.y - .1, .95, .03); if (G.pet.kind) pic(sprite(my().sprite), cam.x - .62, cam.y + .12, .66, 0); pic(sprite(...heroPic()), cam.x, cam.y, 1.15); }; let drawn = false;
  if (mark) { const t = M.e.find(e => e.id === mark.id) || mark, c = mark.foe ? '#ff5a4e' : '#ffd166'; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { R(t.x + a * .7, t.y + b * .92, .28, .06, c); R(t.x + a * .92, t.y + b * .7, .06, .28, c); } }
  const props = []; if (!home) for (let y = y0; y <= y1 + 1; y++) for (let x = x0; x <= x1; x++) { const p = wd.props[y * W + x]; if (p && M.seen[y * W + x] && M.t[y * W + x] === 2) props.push({ k: 'prop', p, x, y }); }
  for (const e of [...M.e, ...props].sort((a, b) => ['boss', 'warden'].includes(b.k) - ['boss', 'warden'].includes(a.k) || a.y - b.y)) {
    if (!drawn && e.y > M.y && !['boss', 'warden'].includes(e.k)) { me(); drawn = true; }
    if (e.k === 'prop') { cx.fillStyle = '#0003'; cx.beginPath(); cx.ellipse(ox + (e.x + .5) * T, oy + (e.y + .93) * T, T * .46, T * .12, 0, 0, 7); cx.fill(); if (['fridge', 'tv', 'table', 'plant'].includes(e.p)) pic(sprite(e.p), e.x, e.y, 1.15, .04); else prop(R, e.p, e.x, e.y); if (e.p === 'lamp' || e.p === 'candles') glows.push([e.x + .5, e.y - (e.p === 'lamp' ? .6 : -.3)]); continue; }
    if (e.k === 'town' || e.k === 'gate' || DEEP[e.k]) { if (e.k === 'mouth' && M.seen[e.y * W + e.x]) for (const d of [-.7, 1.7]) glows.push([e.x + d, e.y - .1]); if (e.k === 'key' && !calm) R(e.x + .3 + Math.sin(now * 2) * .2, e.y + .1 + Math.cos(now * 2.7) * .2, .07, .07, '#fff'); if (!M.seen[e.y * W + e.x]) continue; cx.fillStyle = '#0003'; cx.beginPath(); cx.ellipse(ox + (e.x + .5) * T, oy + (e.y + .95) * T, T * (e.t === 'fountain' ? 1 : .7), T * .16, 0, 0, 7); cx.fill(); prop(R, SHOT(e), e.x, e.y); if (e.k === 'gate') { if (M.trap) prop(R, 'bars', e.x, e.y); } if (e.t === 'furnace' || e.t === 'stove') glows.push([e.x + .5, e.y + .6]); if (e.t === 'fountain') for (let i = 0; i < 8; i++) { const p = (now * .9 + i / 8) % 1, d = (i % 2 ? 1 : -1) * (.1 + p * (.35 + i * .03)); if (!M.dry || i < 2) R(e.x + .46 + d, e.y - .5 + p * p * .95 - p * .25, .08, .1, i % 3 ? '#bfeaff' : '#fff'); } continue; }
    const vis = E.visible(G, e.x, e.y); if (!vis && !(fixed[e.k] && M.seen[e.y * W + e.x])) { ghosts.delete(e.id); continue; }
    let g = ghosts.get(e.id); if (!g) ghosts.set(e.id, g = { x: e.x, y: e.y }); ease(g, e.x, e.y);
    if (e.k === 'scrap') { const m = e.foes[0], b = calm ? 0 : Math.sin(now * 7 + e.id) * .09, hit = Math.sin(now * 7 + e.id) > .6; pic(sprite(...folk(WANDERERS[e.w])), g.x - .36 + b, g.y, 1, .04); pic(sprite(m.spr, m.pal), g.x + .38 - b, g.y, .98); if (hit) label('✶', g.x + .5, g.y + .3, '#fff'); label('Help!', g.x + .1, g.y - .12, '#ff8a7a'); continue; }
    if (e.k === 'game' && e.g === 'fish') { // the hole he is fishing in
      for (const [q, k] of [[.86, '#0004'], [.8, '#8a7f74'], [.72, '#1f5f86'], [.6, '#2f86b4']]) { cx.fillStyle = k; cx.beginPath(); cx.ellipse(ox + (g.x + .5) * T, oy + (g.y + .92) * T, T * q, T * q * .42, 0, 0, 7); cx.fill(); }
      for (let i = 0; i < 2; i++) { const p = (now * .4 + i / 2) % 1; cx.strokeStyle = `rgba(220,245,255,${(.8 * (1 - p)).toFixed(2)})`; cx.lineWidth = T * .035; cx.beginPath(); cx.ellipse(ox + (g.x + .72) * T, oy + (g.y + 1.02) * T, T * .3 * p, T * .11 * p, 0, 0, 7); cx.stroke(); }
    }
    if (E.inWall(e) && !E.at(G, e.x, e.y)) { // hung on the wall, facing you
      const s = e.g === 'lights' || e.ev === 'mirror' || (e.k === 'home' && e.h !== 'down') ? .95 : 1.3, im = sprite(...look(e)); if (s > 1) R(g.x + .5 - s * .4, g.y + 1.06 - s * .92, s * .8, s * .92, '#1b1014'); cx.drawImage(im, Math.round(ox + (g.x + .5 - s / 2) * T), Math.round(oy + (g.y + 1.05 - s) * T), Math.round(s * T), Math.round(s * T)); if (s > 1) R(g.x + .15, g.y + 1.02, .7, .07, '#0005');
      if (home) { if (e.h === 'down' && next === 'down') label('Basement', g.x + .5, g.y - .3, '#ffd166'); continue; }
      label(e.k === 'game' ? 'Play' : '?', g.x + .5, g.y - .24, e.k === 'game' ? '#7fe0c3' : '#e58bff'); continue;
    }
    if (e.show === 1) { e.foes.forEach((f, i) => pic(sprite(f.spr, f.pal), g.x + (i % 3 - 1) * .95, g.y - .55 + (i > 2) * .8, 1.05)); label(`Lv ${Math.max(...e.foes.map(f => f.lvl))}`, g.x + .5, g.y + 1.5, '#ff8a7a'); label('6', g.x + 2, g.y - .5, '#ff5a4e'); continue; }
    if (e.k === 'home') { const d = HOME.THINGS[e.h], p = d.t === 'pet', hop = p && !calm && next === 'pet' ? Math.max(0, Math.sin(now * 3 + e.id * 1.9)) * .12 : 0; pic(sprite(...look(e)), g.x, g.y, p ? .85 : e.h === 'couch' || e.h === 'bed' ? 1.25 : 1.1, .04 + hop); const t = p ? (next === 'pet' ? thingName(e.h) : '') : d.t === 'box' && next === 'class' ? 'Costumes' : d.t === 'mom' && next === 'mom' ? 'Mom' : ''; if (t) label(t, g.x + .5, g.y - .02, '#ffd166'); continue; }
    if (fixed[e.k]) { if (e.k === 'bed' && !M.bed) cx.globalAlpha = .45; pic(sprite(...look(e)), g.x, g.y, 1.05, .04); cx.globalAlpha = 1; if (e.k === 'event') label('?', g.x + .5, g.y - .1, '#e58bff'); if (e.k === 'game') label('Play', g.x + .5, g.y - .1, '#7fe0c3'); if (e.k === 'ally') label('!', g.x + .5, g.y - .1, '#ffd166'); if ((e.k === 'lore' && M.heard.length < 3) || (e.k === 'npc' && !e.told)) label('…', g.x + .9, g.y - .02, '#ffd166'); continue; }
    const m = e.foes[0], s = e.k === 'boss' ? 1.9 : e.k === 'warden' ? 1.45 : 1.05; pic(sprite(m.spr, m.pal), g.x, g.y, s);
    label(`Lv ${m.lvl}`, g.x + .5, g.y + 1.12, m.lvl >= G.hero.lvl + 3 ? '#ff8a7a' : m.lvl <= G.hero.lvl - 2 ? '#9fe8b8' : '#fff'); if (e.foes.length > 1) label(String(e.foes.length), g.x + .9, g.y + .1, '#ff5a4e'); if (e.nap) label('z', g.x + .85, g.y - .1, '#fff');
  }
  function label(t, x, y, c) { cx.font = `700 ${Math.round(T * .37)}px "Atkinson Hyperlegible",system-ui,sans-serif`; cx.lineJoin = 'round'; cx.textAlign = 'center'; cx.lineWidth = T * .1; cx.strokeStyle = '#1b1420'; cx.strokeText(t, ox + x * T, oy + y * T); cx.fillStyle = c; cx.fillText(t, ox + x * T, oy + y * T); }
  if (!home) { // warm light around lamps, fires and the steps down
    if (glows.length) { cx.globalCompositeOperation = 'lighter'; for (const [x, y] of glows) { const p = ox + x * T, q = oy + y * T, r = T * (2 + Math.sin(now * 4 + x) * .06), g = cx.createRadialGradient(p, q, 0, p, q, r); g.addColorStop(0, `rgba(255,180,80,${[.13, .26, .2, .13, .26, .22, .22, .07, .28][G.floor - 1]})`); g.addColorStop(1, 'rgba(255,170,70,0)'); cx.fillStyle = g; cx.fillRect(p - r, q - r, r * 2, r * 2); } cx.globalCompositeOperation = 'source-over'; }
  }
  if (!drawn) me();
  if (dread > .02) { // the dark leans in, and something drifts through it
    const w = cv.width, h = cv.height, r = Math.hypot(w, h) / 2, p = 1 + Math.sin(now * 1.3) * .05, g = cx.createRadialGradient(w / 2, h / 2, r * .24 * p, w / 2, h / 2, r * .95); g.addColorStop(0, 'rgba(10,2,18,0)'); g.addColorStop(1, `rgba(10,2,18,${(.86 * dread).toFixed(3)})`); cx.fillStyle = g; cx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { const x = ((now * (9 + i * 4) + i * 260) % 900 / 900 * 1.5 - .25) * w, y = h * (.3 + i * .16) + Math.sin(now * .5 + i) * T * .4, R2 = T * 2.4; const q = cx.createRadialGradient(x, y, 0, x, y, R2); q.addColorStop(0, `rgba(176,160,200,${(.1 * dread).toFixed(3)})`); q.addColorStop(1, 'rgba(176,160,200,0)'); cx.fillStyle = q; cx.fillRect(x - R2, y - R2, R2 * 2, R2 * 2); }
  }
  if (home) { if (moving) kick(); return; } // you know your own house
  // The small map: the whole floor, or only the small dungeon you are in.
  const z = M.deep !== undefined ? wd.deeps[M.deep].box : { x: 0, y: 0, w: W, h: E.TOP }, u = Math.max(2, Math.floor(cv.width / 290)) * (M.deep !== undefined ? 2 : 1), mx = cv.width - z.w * u - 8 - z.x * u, top = 8 - z.y * u, on = e => e.x >= z.x && e.y >= z.y && e.x < z.x + z.w && e.y < z.y + z.h; cx.fillStyle = '#1b1420cc'; cx.fillRect(mx + z.x * u - 4, 4, z.w * u + 8, z.h * u + 8);
  for (let y = z.y; y < z.y + z.h; y++) for (let x = z.x; x < z.x + z.w; x++) if (M.seen[y * W + x] && M.t[y * W + x]) { const k = wd.skin[y * W + x]; cx.fillStyle = k === 'town' ? '#e6c48a' : k.startsWith('house') ? '#c98a5a' : k === 'pond' ? '#5a7a9a' : k === 'arena' ? '#c0606a' : '#b9a6bd'; cx.fillRect(mx + x * u, top + y * u, u, u); }
  const smells = e => e.k === 'chest' || (e.k === 'warden' && G.pet.lvl >= 4);
  for (const e of M.e) if (on(e) && e.k !== 'town' && (smells(e) || (M.seen[e.y * W + e.x] && (e.k === 'gate' || DEEP[e.k] || fixed[e.k] || E.visible(G, e.x, e.y))))) { cx.fillStyle = { shop: '#7fe0c3', lore: '#7fe0c3', bed: '#7fe0c3', chest: '#ffd166', cache: '#ffd166', stairs: '#fff', npc: '#6fc3ff', scrap: '#ff9f4a', event: '#e58bff', game: '#7fe0c3', casino: '#ffd166', smith: '#ffd166', ally: '#6fc3ff', lost: '#ffd166', mouth: '#ffb07a', up: '#fff', key: '#ffd166', lock: '#c98a5a' }[e.k] || '#ff5a4e'; cx.fillRect(mx + e.x * u - 1, top + e.y * u - 1, u + 2, u + 2); }
  if (hid && !hid.open && M.hint && M.deep === undefined) { cx.fillStyle = '#ffd166'; cx.fillRect(mx + hid.x * u - u, top + hid.y * u - u, u * 3, u * 3); cx.fillStyle = '#1b1420'; cx.fillRect(mx + hid.x * u, top + hid.y * u, u, u); }
  cx.fillStyle = '#fff'; cx.fillRect(mx + M.x * u - 1, top + M.y * u - 1, u + 2, u + 2);
  if (moving) kick();
}
const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };

function hud(v = {}) {
  const s = E.stats(G), h = G.hero; $('hud').classList.toggle('home', !!G.map.home);
  if (G.map.home) { $('hud').innerHTML = `<div class="lift"><img alt="" src="${spriteURL('basket')}"></div><div class="nm"><b>Home</b></div><div class="job">Next: ${HOME.JOBS[E.chores(G)[0]].toLowerCase().replace('mom', 'Mom')}</div>`; return; }
  $('hud').innerHTML = `<div class="lift">${G.floor}</div><div class="nm"><b>Level ${h.lvl}</b> ${FLOORS[G.floor - 1].name}${G.mode === 'hardcore' ? ' <i class="core">Hardcore</i>' : ''}</div><div class="gold">${G.gold} gold</div><div class="bars">${bar('', v.hp ?? h.hp, s.hp, `${v.hp ?? h.hp}/${s.hp}${v.sh || (v.sh === undefined && G.battle?.sh) ? ` +${v.sh ?? G.battle.sh}` : ''}`)}${bar('mp', v.mp ?? h.mp, s.mp)}${bar('xp', h.xp, E.xpNeed(h.lvl), 'XP')}</div>`;
}
const arrow = d => `<svg viewBox="0 0 10 10" style="transform:rotate(${d * 90}deg)"><path d="M5 1 9 7H1z"/></svg>`;
let lastControls = '';
function controls() {
  const c = { set innerHTML(h) { if (h !== lastControls) $('controls').innerHTML = lastControls = h; } };
  $('game').classList.toggle('roam', !G.battle && !busy);
  if (G.map.home && !G.battle) { c.innerHTML = '<div class="walk home"><button data-act="menu">Menu</button></div>'; return; }
  if (!G.battle && !busy) {
    const ups = Object.keys(SLOTS).filter(k => G.bag.some(i => i.slot === k && E.isUpgrade(G, i))).length;
    const n = ups + G.boxes.length, pts = E.owed(G);
    c.innerHTML = `<div class="walk"><button data-act="pack"><img alt="" src="${spriteURL('basket')}"><span>Bag</span>${n ? `<span class="count">${n}</span>` : ''}</button><button data-act="me"><img alt="" src="${spriteURL(...heroPic())}"><span>You</span>${pts ? `<span class="count star">${pts}</span>` : ''}</button><button data-act="book">Monsters</button><button data-act="menu">Menu</button></div>`; return;
  }
  if (busy && adieu) { c.innerHTML = '<div class="cmd"><button class="wide next" disabled>Tap to continue</button></div>'; return; }
  if (busy) { c.innerHTML = `<div class="cmd">${['Attack', 'Guard'].map(t => `<button disabled>${t}</button>`).join('')}<button class="wide next" disabled>Tap to continue</button></div>`; return; }
  if (adieu) { c.innerHTML = `<div class="cmd sad">${finale() ? E.byeChoices(G).map((o, i, l) => `<button class="${l.length === 1 ? 'one' : o.id === 'save' || o.id === 'feed' ? 'mint' : ''}" data-act="bye:${o.id}">${o.t}</button>`).join('') : '<button class="hot" data-act="stay">Stay</button><button data-act="away">Look away</button>'}</div>`; return; }
  const run = E.canFlee(G), quick = G.hero.skills.slice(0, 2), ready = E.petReady(G);
  c.innerHTML = `<div class="cmd"><button class="hot" data-act="atk">Attack</button><button class="mint" data-act="guard" ${G.hero.perks.leash ? 'disabled' : ''}>Guard</button><div class="quick">${quick.map(k => { const s = E.skill(G, k); return `<button data-act="cast:${k}" ${G.hero.mp < s.mp ? 'disabled' : ''}><b>${s.name}</b><small>${s.mp} juice</small></button>`; }).join('')}${G.hero.skills.length > 2 ? '<button class="more" data-act="skills" aria-label="All skills"><b>All</b><small>skills</small></button>' : ''}</div><div class="four"><button data-act="items">Items</button><button data-act="talk">Talk</button><button class="${ready ? 'honk' : ''}" data-act="orders"><img alt="" src="${petURL()}">${ready ? 'Go!' : `${G.pet.charge}/${PET.charge}`}</button><button data-act="flee" ${run ? '' : 'disabled'}>Run${run ? `<small>${Math.round(E.fleeChance(G) * 100)}%</small>` : ''}</button></div></div>`;
}
main.skills = () => {
  const fight = !!G.battle, line = k => { // level, uses to go, and what it does
    const s = E.skill(G, k), n = G.hero.sk[k] || 0, next = SKILL_USES[s.lvl], from = SKILL_USES[s.lvl - 1];
    return `<b>${s.name}</b><small>${s.mp} juice. ${SKILLS[k].desc}</small>${bar('xp', next ? n - from : 1, next ? next - from : 1, next ? `Level ${s.lvl}: ${next - n} more use${next - n > 1 ? 's' : ''} to level ${s.lvl + 1}` : 'Level 5: mastered')}`;
  };
  sheet('Skills', `${fight ? '' : tabs('skills')}<p style="margin-bottom:12px">${fight ? '' : 'The first two get their own buttons in a fight. '}Skills level up as you use them: 10% stronger each level, cheaper at 3 and 5, and ailments last longer from 4.</p>${G.hero.skills.map((k, n) => fight ? `<button class="pick" ${G.hero.mp < E.skill(G, k).mp ? 'disabled' : ''} data-act="cast:${k}">${line(k)}</button>` : `<div class="pick skill">${line(k)}${n > 1 ? `<button data-act="pin:${k}">Move to first</button>` : ''}</div>`).join('')}`, closeBtn(fight ? 'Back' : 'Close'), { pin(k) { E.pin(G, k); save(); resheet(main.skills); }, cast(id) { $('sheet').hidden = true; battleAct({ t: 'skill', id, target }); } }, `<small>${G.hero.mp} juice</small>`);
};
main.cast = id => battleAct({ t: 'skill', id, target });
main.talk = () => { const f = G.battle.foes[target], m = meta.react[f.name] || {}; sheet(`Talk to ${esc(f.name)}`, `${E.talkOptions(G, f).map(o => `<button class="pick ${o.boss ? 'odd' : ''} ${old(f.asked?.includes(o.id))}" data-act="say:${o.id}"><b>${o.q}</b>${m['talk:' + o.id] ? `<small>You know this one: ${KIND[m['talk:' + o.id]]}.</small>` : ''}</button>`).join('')}<p><small>The right words cost a monster its turn, or make a friend. The wrong ones make it angry.</small></p>`, closeBtn('Back'), { say(...id) { $('sheet').hidden = true; battleAct({ t: 'talk', id: id.join(':'), target }); } }); };
main.orders = () => sheet(my().name, `<p style="margin-bottom:12px">${E.petReady(G) ? 'Orders are free. You still get your turn.' : `The pet meter is at ${G.pet.charge} of ${PET.charge}. It fills by one each turn, or two if you guard.`}</p>${Object.entries(my().orders).map(([k, o]) => { const no = G.pet.lvl < o.lvl, spent = o.fx.fetch && G.battle.fetched; return `<button class="pick" ${no || spent || !E.petReady(G) ? 'disabled' : ''} data-act="cast:${k}"><b>${o.name}</b><small>${no ? `Unlocks at level ${o.lvl}. ` : spent ? 'Already used this fight. ' : ''}${o.desc}</small></button>`; }).join('')}`, closeBtn('Back'), { cast(k) { $('sheet').hidden = true; battleAct({ t: 'pet', id: k, target }); } }, `<small>Level ${G.pet.lvl}</small>`);
main.items = () => {
  const f = G.battle.foes[target], seen = {}, m = meta.react[f.name] || {}, tricks = (SECRETS[f.name] || []).filter(s => (meta.tricks[f.name] || []).includes(s.id));
  const all = G.bag.filter(i => i.kind !== 'gear' && (seen[i.key] = (seen[i.key] || 0) + 1) === 1).sort(byName), spare = G.bag.filter(i => i.kind === 'gear' && !E.isUpgrade(G, i)).sort((a, b) => E.power(a, G) - E.power(b, G)).slice(0, 4);
  const hint = k => tricks.some(s => s.item === k) ? '<small class="up">You know what this does to it.</small>' : m[k] ? `<small class="up">You know this one: ${KIND[m[k]]}.</small>` : '', give = i => `<button class="odd" data-act="give:${i.id}">Try it</button>`;
  sheet('Items', `<div class="stuck">${vitals()}</div><p style="margin-bottom:8px"><b>Use</b> it yourself, or <b>try it</b> on ${esc(f.name)} and see what happens. If nothing does, you keep it.</p>${all.map(i => `<div class="row"><img alt="" src="${icon(i)}"><div>${rar(i)}${seen[i.key] > 1 ? `<span class="qty">×${seen[i.key]}</span>` : ''}${describe(i)}${gains(i)}${hint(i.key)}</div><div class="two">${i.kind === 'use' && i.key !== 'manual' && !(i.key === 'smoke' && !E.canFlee(G)) ? `<button class="mint" data-act="use:${i.id}">Use</button>` : ''}${give(i)}</div></div>`).join('') || '<p>Your pockets are empty.</p>'}${spare.length ? `<h3>Throw spare gear</h3>${spare.map(i => `<div class="row"><img alt="" src="${icon(i)}"><div>${rar(i)}<small>Hurts, once. You will not get it back.</small>${hint('gear')}</div><button class="odd" data-act="give:${i.id}">Throw</button></div>`).join('')}` : ''}`, closeBtn('Back'), { use(id) { $('sheet').hidden = true; battleAct({ t: 'item', id: +id, target }); }, give(id) { $('sheet').hidden = true; battleAct({ t: 'give', id: +id, target }); } });
};

const STATUS = { poison: ['Poisoned', ELEMENTS.poison.color], burn: ['Burning', ELEMENTS.fire.color], bleed: ['Bleeding', ELEMENTS.bleed.color], chill: ['Chilled', ELEMENTS.frost.color], zap: ['Shocked', ELEMENTS.shock.color], stun: ['Stunned', '#fff3b0'], weak: ['Weak', '#d9c2ff'] };
const stText = (st, cuts) => Object.keys(STATUS).filter(k => st[k] > 0).map(k => `<i class="el" style="--c:${STATUS[k][1]}">${STATUS[k][0]}${k === 'bleed' && cuts > 1 ? ` ×${cuts}` : ''}</i>`).join('');
/* ---------- sad endings ---------- */
function farewell() { const b = G.battle.bye; adieu = { s: b.s, f: G.battle.foes[b.f], i: 0 }; adieu.face = pics && Math.random() < FACE && forFoe(adieu.f); target = 0; tune(); refresh(); mourn(); }
let FACE = .45; // how often a sad ending stops for a very close look, right before the end
/** The beat where they go down for the last time, or -1 if that only happens after you choose. */
const lastFall = s => { let n = s.beats.length; while (n && ['down', 'still', 'ghost', 'kids'].includes(s.beats[n - 1][0])) n--; return s.k === 'plea' || n === s.beats.length ? -1 : n; };
async function face() { const k = adieu?.face; if (!k) return; adieu.face = 0; busy = true; await closeup(k); busy = false; }
const TEARS = '<i class="tear"></i><i class="tear b"></i>';
function drawAdieu() { // built once, then only the pose changes, so every move is slow and smooth
  const f = adieu.f, art = spriteURL(f.spr, f.pal), kid = `<span class="kid"><img alt="" src="${art}">${TEARS}</span>`, big = f.tier === 'boss' ? 'huge' : '';
  $('battle').hidden = false; $('battle').style.backgroundImage = `url(${backdrop(FLOORS[G.floor - 1], G.floor)})`; $('battle').innerHTML = `<div class="adieu"><div class="lit"></div><div class="dying ${big}"><img class="soul" alt="" src="${art}"><span class="body"><img alt="${esc(f.name)}" src="${art}">${TEARS}</span></div>${FAREWELLS[adieu.s].k === 'babies' ? `<div class="kids ${adieu.s === 'party' ? 'hats' : ''}">${kid.repeat(f.tier === 'boss' ? 7 : 3)}</div>` : ''}<div class="party"><img alt="" src="${spriteURL(...heroPic())}"><img alt="" src="${petURL()}"></div></div>`; void $('battle').offsetWidth;
}
async function mourn() {
  const s = FAREWELLS[adieu.s]; if (adieu.i === lastFall(s)) { await face(); if (!adieu) return; } const [pose, text] = s.beats[adieu.i], el = $('battle').firstElementChild, kids = s.beats.findIndex(b => b[0] === 'kids'); if (kids >= 0 && adieu.i >= kids) el.classList.add('brood');
  el.dataset.pose = pose === 'kids' ? 'down' : pose; log(text.replaceAll('{n}', adieu.f.name).replaceAll('{pet}', my().name)); sfx.hit(kids >= 0 && adieu.i >= kids ? 'sob' : 'violin'); if (pose === 'down') setTimeout(() => sfx.hit('thud'), 900); controls();
}
const finale = () => adieu.i >= FAREWELLS[adieu.s].beats.length - 1;
Object.assign(main, {
  stay() { if (!adieu || busy || finale()) return; adieu.i++; mourn(); }, away() { if (!adieu || busy) return; adieu.face = 0; adieu.i = FAREWELLS[adieu.s].beats.length - 1; mourn(); },
  bye(id) { if (adieu && !busy && finale()) battleAct({ t: 'bye', id }); },
});
function drawBattle(v) {
  if (adieu) return $('battle').querySelector('.adieu') ? undefined : drawAdieu();
  const B = v?.B || G.battle; if (!B) return; $('battle').hidden = false; $('battle').style.backgroundImage = `url(${backdrop(FLOORS[G.floor - 1], G.floor)})`;
  if (!(B.foes[target]?.hp > 0)) target = Math.max(0, B.foes.findIndex(f => f.hp > 0));
  $('battle').innerHTML = `<div class="foes ${B.foes.length > 3 ? 'many' : ''}">${B.foes.map((f, i) => `<button class="foe ${f.tier} ${i === target && B.foes.length > 1 ? 'sel' : ''} ${f.hp <= 0 ? 'dead' : ''} ${f.intent === 'slam' ? 'wound' : ''}" data-act="foe:${i}" aria-label="Target ${esc(f.name)}"><img alt="" src="${spriteURL(f.spr, f.pal)}"><span class="st">${stText(f.st, f.cuts)}</span><span class="nm">${lvTag(f)} ${esc(f.name)}</span>${bar('', f.hp, f.max)}</button>`).join('')}</div><div class="party"><img alt="" src="${spriteURL(...heroPic())}"><img alt="" src="${petURL()}">${G.ally ? `<div class="pal"><img alt="" src="${spriteURL(...folk(ALLIES[G.ally.a]))}">${G.ally.a === 'wizard' ? '<span class="bar"><span>Lv 99</span></span>' : bar('', G.ally.hp, G.ally.max)}</div>` : ''}${B.pal !== undefined ? `<div class="pal bud"><img alt="" src="${B.mate ? spriteURL(B.mate.spr, B.mate.pal) : spriteURL(...folk(WANDERERS[B.pal]))}"></div>` : ''}${stText(B.st) ? `<p>${stText(B.st)}</p>` : ''}<button data-act="about">About</button></div>`;
}
for (const k of ['battle', 'controls', 'log']) $(k).addEventListener('pointerdown', () => { if (busy) skip = true; });
function pop(el, text, cls = '') { if (!el) return; const r = el.getBoundingClientRect(), s = $('stage').getBoundingClientRect(), p = document.createElement('span'); p.className = 'pop ' + cls; p.textContent = text; p.style.left = r.left - s.left + r.width / 2 - 18 + Math.random() * 16 + 'px'; p.style.top = r.top - s.top + r.height * .25 + 'px'; $('stage').append(p); setTimeout(() => p.remove(), 850 * pace()); }
const jolt = (el, c) => { if (!el) return; const all = ['shake', 'lunge', 'strike']; el.classList.remove(...all); void el.offsetWidth; el.classList.add(c); el.onanimationend = () => el.classList.remove(...all); };

let grew = false; // a level was gained and nobody has been asked what to do with it yet
const BONE = ['#e9e0c8', '#c9bd9c', '#fff8e6'], BLOOD = ['#c4162c', '#8f0d1e', '#ff4a5a'];
/** An ally's last moment. how: 'roll', a very long tumble, or 'half', exactly what it sounds like. Nothing here is subtle. */
async function perish(mate, d, how, spot) {
  if (!mate) return; const st = $('stage'), at = spot(mate), red = d.look[1] === 'skull' ? BONE : BLOOD, S = 84, W = st.clientWidth, floor = Math.min(st.clientHeight - S / 2 - 4, at.y), box = document.createElement('div'); box.className = 'perish'; st.append(box); mate.parentElement.style.visibility = 'hidden'; jolt($('battle'), 'shake'); sfx.hit('smash');
  const part = (clip = 'none') => { const p = document.createElement('img'); p.alt = ''; p.src = mate.src; Object.assign(p.style, { left: at.x - S / 2 + 'px', top: floor - S / 2 + 'px', width: S + 'px', clipPath: clip }); box.append(p); return p; };
  const spill = (x, y, n, up = 1) => { for (let i = 0; i < n; i++) { const b = document.createElement('i'), k = 4 + Math.floor(Math.random() * 3) * 3, dx = (Math.random() - .5) * 170, high = (30 + Math.random() * 90) * up, down = floor + S / 2 - 6 - Math.random() * 22 - y; b.style.cssText = `left:${x}px;top:${y}px;width:${k}px;height:${k}px;background:${any(red)}`; box.append(b); if (calm) b.style.transform = `translate(${dx}px,${down}px)`; else b.animate([{ transform: 'none' }, { transform: `translate(${dx * .5}px,${-high}px)`, easing: 'ease-in', offset: .4 }, { transform: `translate(${dx}px,${down}px)` }], { duration: (500 + Math.random() * 350) * pace() ** .5, fill: 'forwards', easing: 'ease-out' }); } };
  const pool = x => { const p = document.createElement('u'); p.style.cssText = `left:${x - 60}px;top:${floor + S / 2 - 16}px;background:${red[1]}`; box.prepend(p); if (!calm) p.animate([{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 1500, easing: 'ease-out' }); };
  if (how === 'half') {
    const low = part('inset(52% 0 0 0)'), top = part('inset(0 0 48% 0)'); FX.play('chop', at, at); sfx.hit('chop'); if (calm) { top.style.transform = 'translate(64px,38px) rotate(100deg)'; spill(at.x, floor, 30); pool(at.x + 30); return sleep(300); }
    top.animate([{ transform: 'none' }, { transform: 'translate(3px,0)', offset: .28 }, { transform: 'translate(16px,-3px) rotate(6deg)', offset: .45 }, { transform: 'translate(58px,4px) rotate(74deg)', offset: .8, easing: 'ease-in' }, { transform: 'translate(66px,36px) rotate(98deg)' }], { duration: 1700, fill: 'forwards' }); await sleep(520); for (let i = 0; i < 6; i++) { spill(at.x, floor + 2, 11, 1.5 - i * .16); if (i % 2 === 0) sfx.hit('splash'); await sleep(150); }
    sfx.hit('thud'); pool(at.x + 26); await sleep(420); low.animate([{ transform: 'none' }, { transform: 'rotate(-8deg)', offset: .3 }, { transform: 'rotate(6deg)', offset: .55 }, { transform: 'translate(-20px,20px) rotate(-88deg)' }], { duration: 1100, fill: 'forwards', easing: 'ease-in' }); await sleep(1050); sfx.hit('thud'); spill(at.x - 26, floor + 20, 10, .3); await sleep(500);
  } else {
    const p = part(), far = Math.max(70, W - at.x - 58); spill(at.x, at.y, 16); if (calm) { p.style.transform = `translate(${far}px,16px) rotate(90deg)`; spill(at.x + far, floor, 24); pool(at.x + far); return sleep(300); }
    const T = 2300, X = k => far * (1 - (1 - k) ** 2.2), hop = k => -Math.abs(Math.sin(k * Math.PI * 4)) * 74 * (1 - k) ** 1.2, steps = Array.from({ length: 41 }, (_, i) => { const k = i / 40; return { transform: `translate(${X(k)}px,${hop(k) + 16 * k}px) rotate(${1530 * (1 - (1 - k) ** 1.7)}deg)` }; }); p.animate(steps, { duration: T, fill: 'forwards' });
    for (let i = 1; i <= 8; i++) { await sleep(T / 8); spill(at.x + X(i / 8), floor + 10, 12 - i, 1.1 - i * .1); if (i % 2 === 0) sfx.hit(i === 8 ? 'thud' : 'smash'); } pool(at.x + far); p.animate([{ translate: '0 0' }, { translate: '0 -7px' }, { translate: '0 0' }], { duration: 260, delay: 420 }); await sleep(900);
  }
}
/** Lines like these are somebody saying or doing something, so they stay until you tap. Plain hits go by on their own. */
const STORY = ['owed', 'cry', 'wipe', 'slip', 'bye', 'last', 'said', 'react', 'hush', 'trick', 'shrug'];
async function tapped() { await sleep(160); skip = false; $('log').classList.add('wait'); while (!skip && $('log').classList.contains('wait')) await sleep(40); $('log').classList.remove('wait'); skip = false; sfx.tap(); }
async function battleAct(a) {
  if (busy || !G?.battle) return; const B = G.battle, chum = G.ally && { ...G.ally }, lvl = G.hero.lvl; if (a.t === 'bye' && !['save', 'feed'].includes(a.id)) { await face(); if (!G?.battle) return; } const r = E.act(G, a);
  if (r.err) return log(r.err);
  busy = true; skip = false; if (G.dead) endRun(); else save(); controls();
  const spot = el => { const a = el.getBoundingClientRect(), s = $('stage').getBoundingClientRect(); return { x: a.left - s.left + a.width / 2, y: a.top - s.top + a.height / 2 }; };
  const show = (name, to, from, o) => { if (!to) return; sfx.hit(name); if (!calm) FX.play(name, spot(to), from ? spot(from) : undefined, o); };
  let mine = FX.ATTACK_FX[G.hero.cls] || 'slash', pets = FX.PET_FX[G.pet.kind].bite, own = false; // the look of the current action, and whether it was already shown on ourselves
  for (const e of r.ev) {
    if (e.end) continue; const read = (e.m || '').length > 64 || STORY.some(k => e[k] !== undefined); log(e.m); if (/“/.test(e.m)) { const f = B.foes[e.at ?? 0], pal = e.at === undefined && chum && (e.cry || e.last || e.slip || /he (says|whispers)/.test(e.m)); talk($('log'), pal ? ALLIES[chum.a].name : f?.name || 'somebody', pal ? 1 : { warden: .7, boss: .5 }[f?.tier] || 1); } if (e.hp !== undefined) hud(e);
    if (e.owed === undefined) $('battle').querySelector('.owed')?.remove();
    const els = $('battle').querySelectorAll('.foe'), [me, pal] = $('battle').querySelectorAll('.party img'), mate = $('battle').querySelector('.pal:not(.bud) img'), bud = $('battle').querySelector('.bud img');
    if (chum && e.ally !== undefined && mate) { const b = $('battle').querySelector('.pal .bar'); if (chum.a !== 'wizard') { b.firstChild.style.width = 100 * e.ally / chum.max + '%'; b.lastChild.textContent = `${e.ally}/${chum.max}`; } }
    e.foes?.forEach((hp, i) => { const b = els[i]?.querySelector('.bar'); if (b) { b.firstChild.style.width = 100 * hp / B.foes[i].max + '%'; b.lastChild.textContent = `${hp}/${B.foes[i].max}`; } });
    const im = els[e.at]?.querySelector('img'), foe = els[e.from]?.querySelector('img'), aim = () => [...els].filter((el, i) => e.foes[i] > 0 && (a.all || i === target)).map(el => el.querySelector('img')), tint = { tint: G.pet.kind === 'frog' && e.pet ? 'poison' : 'water' };
    if (e.learn) { (meta.react[e.learn[0]] ||= {})[e.learn[1]] = e.learn[2]; store.set('s9.meta', meta); await glimpse(forItem(e.learn[1])); }
    if (e.cry) { jolt(mate, 'lunge'); sfx.pet([300, 420]); }
    else if (e.wipe) { const w = document.createElement('div'); w.className = 'wipe'; $('stage').append(w); setTimeout(() => w.remove(), 1600); sfx.crit(); sfx.hit('bomb'); setTimeout(() => sfx.hit('smash'), 260); jolt($('battle'), 'shake'); await sleep(calm ? 0 : 420); [...els].forEach((el, i) => { const t = el.querySelector('img'); if (!calm) { FX.play('bolt', spot(t), spot(mate || me)); FX.play('bomb', spot(t)); } pop(t, e.n, 'crit'); el.classList.add('dead'); }); for (const f of B.foes) meta.book[f.name] = (meta.book[f.name] || 0) + 1; pa('zap'); }
    else if (e.slip) { mate?.parentElement.classList.add('slip'); sfx.miss(); setTimeout(() => { sfx.hit('smash'); jolt($('battle'), 'shake'); }, 750); pa('slip'); }
    else if (e.bye) await perish(mate, ALLIES[chum.a], e.bye, spot);
    else if (e.hurt) { jolt(foe, 'strike'); show(FX.foeFx(B.foes[e.from].spr, e.move), mate, foe); jolt(mate, 'shake'); pop(mate, '-' + e.n, 'me'); }
    else if (e.buddy) { jolt(bud, 'lunge'); show('smash', im, bud); jolt(im, 'shake'); pop(im, e.n); }
    else if (e.helper) { jolt(mate, 'lunge'); show('slash', im, mate); jolt(im, 'shake'); pop(im, e.n); }
    else if (e.soft) { els[e.die]?.classList.add('dead'); if (e.soft === 'friend') { sfx.hit('heal'); pa('friend'); } else sfx.miss(); }
    else if (e.give) { jolt(me, 'lunge'); sfx.miss(); if (!calm && els[target]) FX.play('knives', spot(els[target].querySelector('img')), spot(me)); mine = 'smash'; }
    else if (e.trick) { sfx.level(); show('stars', im); jolt(im, 'shake'); pa('trick'); }
    else if (e.react) { show(FX.REACT_FX[e.react], im, me); jolt(im, 'shake'); if (e.n !== undefined) pop(im, e.n); if (e.react === 'grow') pa('grow'); }
    else if (e.shrug) { sfx.miss(); jolt(im, 'shake'); if (e.m.length > 40) pa('shrug'); }
    else if (e.hush) show('notes', im, me);
    else if (e.said) { if (e.said === 'meh') sfx.miss(); else show(e.said === 'good' ? 'notes' : 'shout', im, me); jolt(im, 'shake'); }
    else if (e.rest) { const d = $('battle').querySelector('.adieu'); if (d) d.dataset.rest = e.rest; sfx.hit(e.rest === 'end' ? 'violin' : 'heal'); }
    else if (e.owed) { const p = document.createElement('img'); p.className = 'owed'; p.alt = ''; p.src = spriteURL(...e.owed); $('battle').append(p); sfx.level(); await sleep(calm ? 0 : 420); show('smash', im); jolt(im, 'shake'); pop(im, e.n, 'crit'); p.dataset.owed = 1; }
    else if (e.linger) { els[e.die]?.classList.add('sink'); sfx.voice(B.foes[e.die].spr, 'warden'); meta.book[B.foes[e.die].name] = (meta.book[B.foes[e.die].name] || 0) + 1; }
    else if (e.die !== undefined) { els[e.die]?.classList.add('dead'); sfx.foeDie(); if (!calm) FX.play('smoke', spot(els[e.die].querySelector('img'))); meta.book[B.foes[e.die].name] = (meta.book[B.foes[e.die].name] || 0) + 1; }
    else if (e.order) { const fx = my().orders[e.order].fx; pets = FX.PET_FX[G.pet.kind][e.order]; a.all = fx.all || fx.cancel === 'all'; sfx.pet(my().voice); log(`${e.m} ${any(my().lines)}`); jolt(pal, 'lunge'); if (FX.SELF_FX.includes(pets)) { own = true; show(pets, me); } else if (!fx.dmg) aim().forEach(t => show(pets, t, pal, tint)); }
    else if (e.cast) {
      jolt(me, 'lunge'); mine = e.skill ? FX.SKILL_FX[e.skill] : FX.ITEM_FX[e.item] || 'juice'; const s = SKILLS[e.skill]; a.all = s?.all;
      if (FX.SELF_FX.includes(mine)) { own = true; show(mine, me); mine = FX.ATTACK_FX[G.hero.cls] || 'slash'; } else if (s && !s.mult) aim().forEach(t => show(mine, t, me, tint));
    }
    else if (e.up) { sfx.level(); pop(me, 'Skill up!', 'crit'); }
    else if (e.tick && e.n !== undefined) { const to = e.me ? me : im; show({ poison: 'splash', burn: 'fire', thorns: 'sting', bleed: 'bleed' }[e.tick], to, null, { tint: 'poison' }); jolt(to, 'shake'); pop(to, e.me ? '-' + e.n : e.n, e.me ? 'me' : ''); }
    else if (e.pet && im) { show(pets, im, pal, tint); jolt(pal, 'lunge'); jolt(im, 'shake'); if (e.n !== undefined) pop(im, e.n); }
    else if (e.at !== undefined && e.n !== undefined) { if (e.crit) sfx.crit(); show(mine, im, me, tint); if (e.el) show(FX.EL_FX[e.el], im, e.jump !== undefined ? els[e.jump]?.querySelector('img') : me); jolt(me, 'lunge'); jolt(im, 'shake'); pop(im, e.n, e.crit ? 'crit' : ''); if (e.rage) { sfx.voice(B.foes[e.at].spr, 'boss'); tune(true); } }
    else if (e.me && e.n !== undefined && foe) { const f = B.foes[e.from]; jolt(foe, 'strike'); show(FX.foeFx(f.spr, e.move), me, foe); jolt(e.big ? $('battle') : me, 'shake'); pop(me, '-' + e.n, 'me'); }
    else if (e.mark) show(FX.EL_FX[e.mark], im);
    else if (e.miss) { sfx.miss(); jolt(e.me ? foe : me, e.me ? 'strike' : 'lunge'); pop(e.me ? me : im, 'Miss'); }
    else if (e.warn) { jolt(im, 'shake'); sfx.warn(); sfx.voice(B.foes[e.at].spr, B.foes[e.at].tier); }
    else if (e.regrow) show('heal', im); else if (e.cover) show('shield', im); else if (e.stolen) show('coins', me);
    else if ((e.heal || e.guard) && !own) show(e.guard ? 'shield' : 'heal', me);
    if (e.crit && e.n > 40 * G.floor) pa('big');
    if (read) await tapped(); else { for (let t = 0, w = ((e.n !== undefined || e.miss ? 420 : 460) + (e.m || '').length * 4) * pace(); t < w && !skip; t += 40) await sleep(40); if (skip) await sleep(60); }
  }
  const end = r.ev.at(-1) || {}; if (G.hero.lvl > lvl) grew = true;
  busy = false;
  if (end.end === 'bye') { store.set('s9.meta', meta); await sleep(300); return farewell(); }
  if (end.end) { adieu = null;
    await sleep(skip ? 100 : 350); $('battle').hidden = true;
    if (end.end === 'down') { log(''); sfx.die(); tune(); where = -1; cam = null; refresh(); return sheet('Back in town', `<img class="hero" alt="" src="${spriteURL(...heroPic())}"><p>You went down. ${esc(end.by)} looked very pleased. Somebody dragged you back to ${townName()} by one foot, and put a blanket on you.</p><p style="margin-top:10px">${end.lost ? `They kept ${end.lost} gold for the trouble. ` : 'They went through your pockets for the trouble, and felt bad for you. '}You still have everything else.</p>`, closeBtn('Get up')); }
    if (end.end === 'dead') { sfx.die(); tune(); refresh(); return settle(); }
    if (end.end === 'peace') { tune(); refresh(); log(end.fate ? 'You have made a friend. A damp one.' : 'No hard feelings.'); return settle(); }
    if (end.end === 'fled') { pa('flee'); tune(); log('You get away. They need a moment to regroup.'); return settle(); }
    if (end.petUps) { const o = Object.values(my().orders).filter(o => o.lvl <= G.pet.lvl && o.lvl > G.pet.lvl - end.petUps).map(o => o.name); notes.push([`${my().name} is level ${G.pet.lvl}`, o.length ? `New order: ${o.join(' and ')}.` : 'Stronger hits and a bigger bonus for you.']); }
    if (end.trick) { const l = meta.tricks[end.trick.foe] ||= []; if (!l.includes(end.trick.id)) l.push(end.trick.id); } if (G.hero.hp < E.stats(G).hp * .2) pa('low');
    store.set('s9.meta', meta); tune(); refresh(); sfx.loot();
    if (end.tier === 'mob' && !end.loot.length && end.fate !== 'save') { if (grew && starry) return settle(); log(`Victory! +${end.gold} gold, +${end.xp} XP.${grew ? ` You are level ${G.hero.lvl}!` : ''}`); return settle(); }
    return sheet(end.trick ? end.trick.name : end.fate ? { save: 'You let it live', end: end.tier === 'npc' ? 'You finished them' : 'You finished it', feed: 'Good kid', go: 'Goodbye' }[end.fate] : { mob: end.thanks ? 'You saved them' : 'Victory', warden: 'Mini boss down', boss: 'Boss defeated', npc: end.thanks ? 'You helped. Sort of.' : 'Well, that happened' }[end.tier], `${end.trick ? `<p class="tale">${end.trick.win}</p><p class="learned" style="margin:10px 0">A secret win against ${end.trick.foe}. Gold box earned.</p>` : ''}<p><b style="color:var(--gold)">${end.gold} gold</b>, ${end.xp} XP${grew ? `. You are level ${G.hero.lvl}!` : ''}${end.tier === 'boss' ? '. The stairs are open.' : ''}</p>${end.fate === 'save' || end.fate === 'feed' ? '<p class="note">They will not forget this.</p>' : ''}${end.thanks ? `<div class="talk"><img alt="" src="${end.thanks.m ? spriteURL(end.thanks.m.spr, end.thanks.m.pal) : spriteURL(...folk(WANDERERS[end.thanks.w]))}"><p>${end.thanks.m ? `${end.thanks.m.n} hugs your shin, hands you something that was not its to give, and scurries off. It will remember you. So will the other one.` : '“You stayed! Nobody ever stays. Here, take this. I was going to sell it.”'}</p></div>` : ''}<div style="margin-top:10px">${end.loot.map(i => row(i, i.kind === 'gear' && G.bag.includes(i) ? `<button class="mint" data-act="wear:${i.id}">Equip</button>` : '')).join('')}</div>`, closeBtn(grew && starry && E.owed(G) ? 'Level up' : 'Continue'), { wear: wearHere });
  }
  settle();
}
/** The wizard likes to go first. */
const opener = () => { if (G?.battle?.enter && !busy && $('sheet').hidden) battleAct({ t: 'enter' }); };
function refresh() {
  if (!G) return; hud(); controls(); near(); if (G.battle) drawBattle(); else { $('battle').hidden = true; kick(); }
}

/* ---------- boot ---------- */
title();
document.fonts?.ready.then(kick);
if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.claude && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => {});
if (new URLSearchParams(location.search).has('debug')) { pics = starry = false; meta.speed ??= 2; paced(); window.S9 = { Sky: Sky.probe, tree: () => main.tree(), level: () => levelUp(true), perish(how, a = 'gladys') { return perish($('battle').querySelector('.pal img'), ALLIES[a], how, el => { const a = el.getBoundingClientRect(), s = $('stage').getBoundingClientRect(); return { x: a.left - s.left + a.width / 2, y: a.top - s.top + a.height / 2 }; }); }, set starry(v) { starry = v; }, set face(v) { FACE = v; }, set speed(v) { meta.speed = v; paced(); },  E, FX, get play() { return Arcade.probe; }, runGame, boo, closeup, set pics(v) { pics = v; }, fresh() { meta.close = { seen: [], wait: 0 }; }, load, zombie, tile: (x, y) => { const r = cv.getBoundingClientRect(), k = cv.width / r.width, c = cam || G.map; return [r.left + ((x + .5 - c.x - .5) * T + cv.width / 2) / k, r.top + ((y + .5 - c.y - .5) * T + cv.height / 2) / k]; }, audio: { NAMES, measure, playing }, get G() { return G; }, set G(g) { G = E.migrate(g); enter(); }, settle }; }
