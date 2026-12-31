// How people talk: their words appear a letter at a time, and every letter makes a small sound in that person's own voice.
import { sfx } from './audio.js';

const hash = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
/** Voices that should not be left to chance. [pitch, roughness from 0 to 1] */
const CAST = { Mom: [262, .1], Grandma: [214, .3], 'Great-Aunt Ruth': [205, .45], Mabel: [390, 0], 'A Girl With a Basket': [340, .05], 'A voice in the ceiling': [104, .8], 'A Very Small Lawyer': [470, .3], 'Somebody’s Flushed Goldfish': [500, 0], 'A Shape Selling Things': [84, .9], 'You, But Older': [170, .15], 'A Possum Playing Dead': [330, .5] };
/** Somebody's voice, always the same for the same name. deep: 1 for people, less for big things. */
export const voiceOf = (name, deep = 1) => { const c = CAST[name], h = hash(name); return { f: (c ? c[0] : 135 + h % 210) * deep, rough: c ? c[1] : (h >>> 9) % 70 / 100, pace: c ? 1 : .9 + (h >>> 17) % 30 / 100 }; };

let timer = 0, now = null;
/** Finish the sentence right away. */
export function hush() { clearTimeout(timer); now?.(); now = null; }
/** Type out the text of el. Only what is between quotation marks is spoken; the rest just appears a little faster. quiet: sounds only, all the text at once. */
export function speak(el, voice, { quiet = false, all = false } = {}) {
  hush(); const text = el.textContent; if (!all && !/“/.test(text)) return;
  const html = el.innerHTML, on = document.createElement('span'), off = document.createElement('span'), type = !quiet && !el.children.length; let i = 0, n = 0, loud = all;
  if (type) { off.style.visibility = 'hidden'; off.textContent = text; const line = document.createElement('span'); line.append(on, off); el.replaceChildren(line); } // one box, because some of these are flex rows
  now = () => { if (type && el.contains(on)) el.innerHTML = html; };
  const step = () => {
    if (!el.isConnected || document.hidden) return hush(); let ch, wait = 0;
    do { // narration goes by several letters at a time
      ch = text[i++]; if (ch === '“') loud = true; if (ch === '”' && !all) loud = false;
    } while (!loud && i < text.length && i % 3);
    if (type) { on.textContent = text.slice(0, i); off.textContent = text.slice(i); }
    if (loud && /[\p{L}\d]/u.test(ch)) { if (n++ % 2 === 0) { const word = /^[^\s]*/.exec(text.slice(i))[0] + (/[^\s]*$/.exec(text.slice(0, i))[0]); sfx.letter(ch.toLowerCase(), voice, { shout: word.length > 2 && word === word.toUpperCase() && /\p{L}{2}/u.test(word), ask: /^[^.!”]{0,9}\?/.test(text.slice(i)) }); } }
    else if (/[.!?…]/.test(ch) && !/[.!?…”]/.test(text[i] || '')) wait = 190; else if (/[,;:]/.test(ch)) wait = 90;
    if (i >= text.length) return hush(); timer = setTimeout(step, (loud ? 31 : 14) * voice.pace + wait);
  }; step();
}
