// People who will fight beside you, once you have done something for them. Nothing can heal them, so nobody stays forever.
// on: the floors they are found on.
// quest: item (find what they lost on this floor), game (win any game or puzzle on this floor) or talk (say the right things).
// move: what they do every third turn. stun, all (hits everyone), shield (for you), big (one huge hit).
export const ALLIES = {
  wizard: { on: [2], name: 'Zandorf the Inevitable', look: ['wizard', 'human', 'robe'], pal: ['#5a4fc0', '#38308a', '#ffd166', '#e9b48c', '#5a4fc0'], lvl: 99,
    line: '“Child! I am ZANDORF. I have ended wars. I have ended weekends. I am coming with you, provided you can answer me two questions.”',
    quest: { t: 'talk', qs: [
      { q: '“What is the magic word?”', a: ['Please', 'Abracadabra', 'Now'], bad: '“No. That one is just for shows.”' },
      { q: '“And my robe. Is it too long? Be honest.”', a: ['It looks dangerous', 'You are going to trip on it', 'It is a nice bathrobe'], bad: '“I have worn this robe for nine hundred years and I have NEVER ONCE tripped. Answer again.”' }] },
    join: '“DANGEROUS. Yes. I like this one. Lead on! I shall handle everything, forever.”' },
  duchess: { on: [4], name: 'Princess, a Very Large Cat', look: ['ears', 'fur', 'coat'], pal: ['#e08a3c', '#a85a20', '#fff', '#f0a458', '#e08a3c'], verb: 'swats', move: ['big', 'Off the Table'],
    line: 'A cat the size of a couch looks at you. It looks at your bag. It looks at you again. It says, very clearly, “Fish.”',
    quest: { t: 'fish', ask: '“Fish,” says the cat. It will not be taking questions. (A Suspicious Fish will do. There is a fishing hole somewhere on this floor.)' },
    join: 'The fish is gone. You did not see it go. The cat stands up, stretches for an entire minute, and decides that you belong to her now.', bye: 'Princess lifts her head, gives you one slow blink, and is done working for good.' },
  gladys: { on: [3, 9], name: 'Gladys, Lunch Lady', look: ['curlers', 'glasses', 'apron'], pal: ['#e58aa5', '#a85570', '#fff', '#e9c3a6', '#d8d3e0'], verb: 'ladles', move: ['shield', 'Extra Helping'],
    line: '“I had forty years in that cafeteria and nobody ever got past me. Then I lost my ladle. Now look at me. Ladle-less.”',
    quest: { t: 'item', name: 'Gladys’s Ladle', pic: ['oddtool', ['#dfe5ea', '#9aa3ad', '#8a5a33']], ask: '“It’s on this floor somewhere. Find it, and I’ll fight anything you point at.”', got: 'A ladle. It is dented, on one side, in the shape of a face.' },
    join: '“There she is.” Gladys swings it once. The air hurts. “Who’s hungry?”', bye: '“Not on my good apron,” says Gladys. She looks at you. “You eat something, sweetie.” She closes her eyes.' },
  kevin: { on: [5], name: 'Neville, a Skeleton', look: ['bald', 'skull', 'suit'], pal: ['#4a4d66', '#2f3145', '#ffd166', '#efe7d2', '#efe7d2'], verb: 'rattles at', move: ['stun', 'Awkward Silence'],
    line: '“Oh! A person. Hi. Sorry. I don’t usually jump out at people who are nice. Are you nice?”',
    quest: { t: 'talk', qs: [
      { q: '“Do I look scary? You can say.”', a: ['You look great, Neville', 'Not even a little', 'You are a skeleton'], bad: 'Neville looks at his feet. You can see all of them. Maybe try something kinder.' },
      { q: '“Nobody ever picks me for the team.”', a: ['I pick you', 'I wonder why', 'There is a team?'], bad: 'Neville’s jaw falls off. He puts it back. “That’s okay,” he says. It is not okay.' }] },
    join: '“ME? You pick ME?” Neville does a little dance. It is all elbows.', bye: 'Neville falls into a neat pile. “Best day ever,” says the pile. “Go on without me.”' },
  tony: { on: [3], name: 'Big Tony, Raccoon', look: ['cap', 'possum', 'tie'], pal: ['#7a7f8c', '#4d515c', '#e8443a', '#b5b0a8', '#4d515c'], verb: 'bites', move: ['big', 'The Trash Can Lid'],
    line: '“Hey. Hey, kid. I only work with winners. You a winner? Don’t tell me. SHOW me.”',
    quest: { t: 'game', ask: '“Win a game or a puzzle on this floor. Any of them. Then we talk.”' },
    join: '“A winner! I knew it. I said to myself, Tony, that kid smells like a winner. Or soup.”', bye: '“Tell the guy… about the dumpster…” says Big Tony, to the ceiling. “You did good, kid.”' },
  barb: { on: [6], name: 'Barb, Barbarian (Part Time)', look: ['horns', 'human', 'suit'], pal: ['#a5543a', '#6e3424', '#ffd166', '#e9b48c', '#d9d3c4'], verb: 'cleaves', move: ['all', 'Quarterly Review'],
    line: '“I’m an accountant four days a week. Today is a Friday.” She has an axe. It has a tie on it.',
    quest: { t: 'game', ask: '“I need to know you can focus. Win one game or puzzle on this floor and I’ll clear my afternoon.”' },
    join: '“Excellent work. I’ve moved my three o’clock.” Barb picks up the axe.', bye: '“This is NOT in my contract.” Barb signs one last timesheet. She writes the time very neatly.' },
  mail: { on: [6, 8], name: 'The Lost Mailman', look: ['cap', 'mustache', 'coat'], pal: ['#4a78c0', '#2f5188', '#ffd166', '#c98d62', '#2f5188'], verb: 'delivers a kick to', move: ['stun', 'Signature Required'],
    line: '“Neither snow, nor rain, nor whatever THAT was. I have one letter left. I’ve had one letter left for eleven years. And now I’ve dropped it.”',
    quest: { t: 'item', name: 'The Last Letter', pic: ['oddbox', ['#f4f0e6', '#b8b09a', '#e8443a']], ask: '“It’s on this floor. Bring it to me and I’m yours.”', got: 'A very old letter. It is addressed to “Whoever Is Reading This.”' },
    join: 'He opens it. It says “HELP THE KID.” He folds it up very carefully. “Well,” he says. “You heard it.”', bye: '“My route is done,” says the mailman. He is still holding your letter. He looks happy about it.' },
  todd: { on: [7], name: 'Todd, Demon Intern', look: ['horns', 'imp', 'tie'], pal: ['#4a4d66', '#2f3145', '#fff', '#e0604a', '#2b2333'], verb: 'pokes', move: ['big', 'Performance Goals'],
    line: '“Hi! Todd! I’m an intern! I’m not allowed to fight anyone until somebody signs my form. Nobody will sign my form.”',
    quest: { t: 'talk', qs: [
      { q: '“Where do you see me in five years?”', a: ['Running this place', 'In a jar', 'Who are you again?'], bad: 'Todd writes that down. His lip wobbles. The form stays unsigned.' },
      { q: '“And would you say I’m a team player?”', a: ['The best one', 'What team?', 'You are standing on my foot'], bad: '“I’ll put ‘no comment,’” says Todd, very quietly. Maybe have another go.' }] },
    join: 'You sign the form with a crayon. Todd hugs it. “I’m going to poke SO many people.”', bye: '“That’s the end of my placement!” gasps Todd. “Please rate me!”' },
  nana: { on: [5], name: 'Nana Bones', look: ['bun', 'skull', 'dress'], pal: ['#7a5a8a', '#503a5c', '#ffd166', '#efe7d2', '#d8d3e0'], verb: 'whacks', move: ['shield', 'Put a Sweater On'],
    line: '“You are too thin. I’m nothing BUT thin, and you are too thin. I’d help you, but I can’t see a thing without my glasses.”',
    quest: { t: 'item', name: 'Nana’s Glasses', pic: ['oddtool', ['#a9dff0', '#5f93b0', '#7f4c8a']], ask: '“They’re on this floor, dear. They’re always on this floor.”', got: 'A tiny pair of glasses. Everything looks disappointed in you through them.' },
    join: '“THERE you are. Oh. You look worse in focus.” She picks up her cane like a baseball bat.', bye: '“Nana needs a lie-down,” says Nana Bones. She has already lain down.' },
};
export const HAT = ['Zandorf’s Hat', 'One previous owner. Briefly.'];
