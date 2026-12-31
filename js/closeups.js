// Now and then the game stops being pixels for a moment. The pictures are in img/close/, made by tools/closeups.py.
// at: how far down the picture the good part is, in percent, for screens that cannot show all of it.
// who: these monsters, after a sad goodbye: just the picture, no words. item: trying that item on somebody, or winning it: the picture and its name.
export const CLOSE = {
  rat: { at: 25, who: ['Sock Rat', 'Porch Hound', 'The Raccoon Regent'], name: 'A rat, up close' },
  lint: { at: 55, who: ['Lint Lurker', 'Hairball', 'Insulation Slime', 'Tar Slime'], name: 'Lint, up close' },
  dryer: { at: 30, who: ['Angry Dryer', 'The Furnace'], name: 'A dryer, up close' },
  crab: { at: 30, who: ['Paint Can Crab'], name: 'A paint can crab, up close' },
  doll: { at: 40, who: ['Porcelain Doll', 'Very Small God'], name: 'A porcelain doll, up close' },
  spider: { at: 20, who: ['Box Spider', 'Mother of Legs'], name: 'A spider, up close' },
  bat: { at: 35, who: ['Rafter Bat', 'Dream Moth'], name: 'A bat, up close' },
  toad: { at: 45, who: ['Gutter Toad'], name: 'A toad, up close' },
  bones: { at: 40, who: ['Restless Relative', 'Great-Great-Grandfather'], name: 'A skeleton in a hat, up close' },
  imp: { at: 40, who: ['Greeter Imp', 'Pitchfork Imp', 'The Toll Collector', 'The Welcome Committee', 'Middle Management', 'The Devil You Know'], name: 'An imp, up close' },
  ghost: { at: 25, who: ['Candle Ghost', 'Unpaid Soul', 'Forgotten Thought', 'Gary, Who Is a Ghost'], name: 'A ghost, up close' },
  eye: { at: 30, who: ['Drifting Eye'], item: 'soap', name: 'Soap. In the Eye.' },
  brick: { at: 70, item: 'brick', name: 'Brick (c. Last Tuesday)' },
  plunger: { at: 100, item: 'plunger', name: 'He Who Pulls This From the Stone' },
  cheese: { at: 60, item: 'cheese', name: 'It Is Not Looking at You' },
  sock: { at: 60, item: 'sock', name: 'The Left One' },
  pretzel: { at: 45, item: 'snack', name: 'Pretzel, in Repose' },
  spoon: { at: 80, item: 'spoon', name: 'Bent, but Not Broken' },
  rock: { at: 40, item: 'rock', name: 'Greg' },
};
/** The picture for a monster that just had its goodbye, or for an item. Undefined when there is none. */
export const forFoe = f => Object.keys(CLOSE).find(k => CLOSE[k].who?.includes(f.name));
export const forItem = key => Object.keys(CLOSE).find(k => CLOSE[k].item === key);
