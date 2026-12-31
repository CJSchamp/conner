// The casinos (floors 3, 6 and 9) and the legendary smiths (floors 4, 7 and 9): people, prices, items and odds. No UI here.
export const CASINOS = {
  3: { name: 'The Rafter Lounge', line: 'Velvet ropes, sticky carpet, no windows. There were never going to be windows.', chips: [10, 50, 100, 250],
    bj: { name: 'Slick Rick', line: 'Twenty-one or bust, kid. I don’t make the rules. I do bend them.', look: ['tophat', 'possum', 'tie'], pal: ['#2f6b4f', '#1d4533', '#ffd166', '#b9b4c0', '#1b1420'] },
    rl: { name: 'Miss Fortune', line: 'Put it on red. Or black. I’m legally not allowed to care.', look: ['bow', 'human', 'dress'], pal: ['#c9304f', '#861d35', '#ffd166', '#e9b48c', '#3a2230'] } },
  6: { name: 'The Burning Dollar', line: 'Everything here’s on fire except the drinks. The drinks are lukewarm.', chips: [50, 200, 500, 1500],
    bj: { name: 'Dealer Dave', line: 'I’ve been dealing for nine hundred years. My wrists hurt. Hit?', look: ['horns', 'imp', 'suit'], pal: ['#3a2a3f', '#241828', '#ffd166', '#e0533d', '#ffe9c4'] },
    rl: { name: 'Lady Luck, Off Duty', line: 'I’m on my break, so this is all you, sweetie.', look: ['bighorns', 'demoness', 'dress'], pal: ['#ffb03c', '#c0761a', '#fff3c4', '#d8505a', '#4a1c28'] } },
  9: { name: 'The Event Horizon', line: 'The carpet has stars in it. Real ones. Please don’t step on them.', chips: [100, 500, 1500, 5000],
    bj: { name: 'The House', line: 'I always win. It’s right there in the name.', look: ['hood', 'void', 'suit'], pal: ['#4a3f8f', '#2c2560', '#ffe07a', '#120c24', '#2c2560'] },
    rl: { name: 'The Wheel Keeper', line: 'It was a galaxy. Then somebody wanted roulette.', look: ['stars', 'cyclops', 'dress'], pal: ['#7ad0ff', '#3f7fb0', '#ffe07a', '#b7a6e8', '#ffe07a'] } },
};
/** Which floors have what. */
export const SMITHS = {
  4: { cost: 1100, name: 'Agnes the Armorer', line: 'Forged it in a storm drain. Quenched it in a bigger storm drain. You break it, you bought it. You buy it, you also bought it.', look: ['curlers', 'glasses', 'apron'], pal: ['#7a5a3a', '#523a24', '#c9d2d8', '#dba377', '#b7b0a6'],
    items: { weapon: ['The Plunger Excalibur', 'Pulled from a drain by the chosen one. The chosen one was a plumber.'], hat: ['Crown of the Drain King', 'It is a drain cover. It is also a crown. Do not overthink it.'], armor: ['Cast Iron Bathrobe', 'Very safe. Very cold. You will clank to the bathroom.'], trinket: ['The Last Dry Match', 'It has never been lit. It is saving itself for you.'], shoes: ['Waders of the Deep Clean', 'They go up to your neck. That is how you know.'], gloves: ['The Gauntlets of Elbow Grease', 'Already greased. Mostly at the elbow.'], ring: ['The Pipe Fitting of Power', 'One size fits all. One size also gets stuck on all.'] } },
  7: { cost: 3200, name: 'Brimstone Bev', line: 'Everything here’s hand-hammered, hellforged, and final sale. I take gold. I used to take souls, but you wouldn’t believe the paperwork.', look: ['bighorns', 'human', 'apron'], pal: ['#c0442c', '#7f2717', '#ffd166', '#c98a63', '#2b1a1a'],
    items: { weapon: ['The Spatula of Judgment', 'Everybody gets flipped, in the end.'], hat: ['Helm of a Thousand Meetings', 'Nothing can hurt you. You have already sat through worse.'], armor: ['The Devil’s Tailored Tracksuit', 'He wore it once. He said it was “too fast.”'], trinket: ['Bottled Thunder, Shaken', 'Do not open it. Do not shake it. Somebody already shook it.'], shoes: ['Hot Coals, With Laces', 'You will never stand still again.'], gloves: ['Hands of the Hand Model', 'Do not ask where the hand model is.'], ring: ['The Onion Ring of Fire', 'Fried once, in the beginning. Still too hot to eat.'] } },
  9: { cost: 5500, name: 'The First Blacksmith', line: 'I made the first hammer. I had to use a rock. I’m still upset about it.', look: ['flame', 'cyclops', 'apron'], pal: ['#5b4aa8', '#372c70', '#ffe07a', '#b9a0e0', '#ffb03c'],
    items: { weapon: ['The Hammer That Hammered Hammers', 'Every other hammer calls it “sir.”'], hat: ['The Lid of the Universe', 'Keeps the heat in. Please put it back when you are done.'], armor: ['The Coat Your Mom Told You to Bring', 'She was right. She has always been right.'], trinket: ['A Button From the Sky', 'It fell off. Nobody has noticed yet. Some of the stars are a little loose.'], shoes: ['The First Steps', 'Yours. Your mom kept them. How did they get here?'], gloves: ['The Mittens on a String', 'You cannot lose them. The universe has tried.'], ring: ['A Ring of Saturn', 'He has lots. He will not miss one. He might miss one.'] } },
};
export const RED = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
/** Every place on the roulette table: what it covers and what it pays, stake included. */
export const SPOTS = {
  red: ['Red', n => RED.includes(n), 2], black: ['Black', n => n > 0 && !RED.includes(n), 2], odd: ['Odd', n => n % 2 === 1, 2], even: ['Even', n => n > 0 && n % 2 === 0, 2], low: ['1 to 18', n => n > 0 && n < 19, 2], high: ['19 to 36', n => n > 18, 2],
  d1: ['1st 12', n => n > 0 && n < 13, 3], d2: ['2nd 12', n => n > 12 && n < 25, 3], d3: ['3rd 12', n => n > 24, 3], ...Object.fromEntries(Array.from({ length: 37 }, (_, i) => ['n' + i, [String(i), n => n === i, 36]])),
};
/** The order of the numbers around the wheel. */
export const WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
/** Cards are 0 to 51. Aces count 11 until that would go over. */
export const face = c => ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'][c % 13], suit = c => '♠♥♣♦'[Math.floor(c / 13)];
export function total(cards) { let t = 0, a = 0; for (const c of cards) { const v = c % 13; t += v === 0 ? 11 : Math.min(10, v + 1); a += v === 0; } while (t > 21 && a) { t -= 10; a--; } return t; }
export const natural = cards => cards.length === 2 && total(cards) === 21;
