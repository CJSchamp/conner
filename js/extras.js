// Things to find, people to meet, and strange ways to win. Pure content: the rules are in engine.js.
import { LOCALS } from './locals.js';

/* ---------- odd items: useless until you try them on somebody ---------- */
// pic: [sprite, palette]
export const ODD = {
  brick: { name: 'Loose Brick', desc: 'Heavy. Red. Somebody is going to miss this.', pic: ['oddbox', ['#b5533c', '#7d3526', '#d98a70']] },
  magnet: { name: 'Fridge Magnet', desc: 'Shaped like a lobster. Alarmingly strong.', pic: ['oddtool', ['#e8443a', '#9c2a26', '#cfd6dc']] },
  plunger: { name: 'Old Plunger', desc: 'It has seen things. It has un-seen them, too.', pic: ['oddtool', ['#c4603a', '#7d3a22', '#d9b98a']] },
  musicbox: { name: 'Music Box', desc: 'It plays the tune your mom hums, a little too slowly.', pic: ['oddbox', ['#c98ad0', '#7f4c8a', '#ffd166']] },
  mirror: { name: 'Hand Mirror', desc: 'Your reflection waves first.', pic: ['oddtool', ['#a9dff0', '#5f93b0', '#d9a441']] },
  salt: { name: 'Box of Salt', desc: 'For soup, sidewalks, and spirits.', pic: ['oddbox', ['#3f5fa0', '#2a3f70', '#fff']] },
  sock: { name: 'Missing Sock', desc: 'Not yours. Somebody down here is one short.', pic: ['oddsock', ['#7fe0c3', '#3f9a80', '#ff7a8a']] },
  marbles: { name: 'Bag of Marbles', desc: 'You have finally found your marbles.', pic: ['oddround', ['#6a5fd0', '#3f3790', '#9ff3e4']] },
  lint: { name: 'Lint Roller', desc: 'Forty sheets left. Sticky. Merciless.', pic: ['oddtool', ['#f4f0e6', '#b8b09a', '#4a78c0']] },
  water: { name: 'Water Balloon', desc: 'It wobbles like it knows what it is for.', pic: ['oddround', ['#4aa3e0', '#2a68a0', '#d5f0ff']] },
  light: { name: 'Flashlight', desc: 'One bar of battery. The dark hates it.', pic: ['oddtool', ['#ffe58a', '#c79a2e', '#4a4d56']] },
  pen: { name: 'Red Pen', desc: 'For corrections. It has never once been wrong.', pic: ['oddtool', ['#e8443a', '#9c2a26', '#e8443a']] },
  photo: { name: 'Family Photo', desc: 'Everyone is smiling except one person nobody can name.', pic: ['oddbox', ['#e9d3a0', '#a5793f', '#7ec8f0']] },
  cheese: { name: 'Powerful Cheese', desc: 'It is not looking at you. It just smells that way.', pic: ['oddbox', ['#ffd166', '#c4912a', '#fff3b0']] },
  // Prizes and catches that are no use at all. Almost. A few monsters feel strongly about them.
  boot: { junk: 1, name: 'Wet Boot', desc: 'Left foot. Full of water. Not your size.', pic: ['oddboot', ['#7a5a40', '#4d3826', '#a9854f']] },
  can: { junk: 1, name: 'Empty Can', desc: 'Contains air, and regret.', pic: ['can', ['#b8c0c8', '#7d858e', '#e8443a']] },
  plate: { junk: 1, name: 'License Plate', desc: 'OHIO. It says “L8 4 LNDRY.”', pic: ['oddbox', ['#e8ecf2', '#7d8fb0', '#4a78c0']] },
  homework: { junk: 1, name: 'Soggy Homework', desc: 'Long division. Somebody gave up halfway and drew a horse.', pic: ['oddbox', ['#f4f0e6', '#b8b09a', '#e8443a']] },
  spoon: { junk: 1, name: 'Bent Spoon', desc: 'Bent by the power of the mind, or a drawer.', pic: ['oddtool', ['#dfe5ea', '#9aa3ad', '#c3cad0']] },
  trophy: { junk: 1, name: 'Participation Trophy', desc: 'It says “YOU WERE THERE.”', pic: ['cup', ['#d9b98a', '#a9854f', '#fff']] },
  coupon: { junk: 1, name: 'Expired Coupon', desc: 'Ten cents off. Expired 1987. You will ask anyway.', pic: ['oddbox', ['#ffd9e0', '#c97a8a', '#5fbf5a']] },
  rock: { junk: 1, name: 'Rock With a Face', desc: 'You drew the face. You will never leave him. His name is Greg.', pic: ['oddround', ['#9aa0a8', '#666c75', '#1b1420']] },
  feather: { junk: 1, name: 'Suspicious Feather', desc: 'It is still warm.', pic: ['oddtool', ['#c9d2e3', '#8f9bb3', '#f4f0e6']] },
  fuse: { junk: 1, name: 'Blown Fuse', desc: 'It blew. You were near it at the time. Nobody saw.', pic: ['can', ['#4a4d56', '#2b2d33', '#ffd166']] },
  key: { junk: 1, name: 'Key to Nothing', desc: 'You have tried it on everything. You will keep trying.', pic: ['oddtool', ['#ffd166', '#c4912a', '#ffd166']] },
  ball: { junk: 1, name: 'The Little Red Ball', desc: 'From the cup game. It was up his sleeve.', pic: ['oddround', ['#e8443a', '#9c2a26', '#ffb0a0']] },
};
// What an item does to a kind of creature, by sprite, or by name for exceptions.
// break: ruins it. friend: it leaves happy. scare: it runs. sleep: it misses turns. charm: it hits its friends. grow: you have made this worse, but it will drop more.
export const REACT = {
  trout: { 'Porch Hound': ['friend', '{n} eats the fish in one bite, bones and all, and then leans on you with its entire weight.'], toad: ['friend', 'You hold out the fish. {n} holds out a smaller fish. You have made a trade. You have made a friend.'], serpent: ['sleep', '{n} swallows the fish whole and has to lie down about it.'], crab: ['charm', '{n} grabs the fish with both claws and refuses to share. It is swinging it around.'], imp: ['scare', '{n} gets a noseful of fish and remembers an appointment.'], spider: ['sleep', '{n} wraps the fish up neatly for later. This takes all eight hands.'], ghost: ['friend', '“Is that… Tuesday fish?” {n} was a person once. It loved Tuesdays.'] },
  boot: { 'Gutter Toad': ['friend', '{n} climbs into the boot. {n} has been looking for a place in this area for YEARS.'], golem: ['grow', '{n} puts the boot on. {n} is now taller, and very pleased.'] },
  homework: { 'Pitchfork Imp': ['sleep', '{n} starts correcting your long division. This will take a while.'], imp: ['scare', '{n} sees homework and remembers it has some of its own, due today.'] },
  coupon: { 'Unpaid Soul': ['friend', '{n} reads the coupon. Ten cents off. That was EXACTLY what it owed. It is free.'] },
  rock: { 'Very Small God': ['friend', '{n} looks at Greg. Greg looks at {n}. “Finally,” says {n}, “a follower.” They leave together.'], crab: ['charm', '{n} thinks Greg is another crab, and is showing off.'] },
  feather: { bat: ['scare', '{n} sees the feather and thinks a much bigger bird was here first.'] },
  ball: { rat: ['friend', '{n} chases the ball down the hall and does not come back. You hear tiny happy noises.'] },
  brick: { machine: ['break', 'You put the brick in the drum and close the door. CLUNK. CLUNK. CLUNK. {n} shakes itself to pieces.'], crab: ['break', 'You drop the brick on the can. The can loses.'], beetle: ['break', 'Crunch. You apologize to the brick.'], golem: ['grow', '{n} adds the brick to itself, delighted. There is now more {n}.'], skeleton: ['break', '{n} catches the brick with a hand it needed.'], seraph: ['sleep', '{n} stares at the brick. It has never seen anything so finished.'], star: ['grow', '{n} eats the brick. It is a rocky planet now.'] },
  magnet: { knight: ['break', 'CLANG. {n} is now a permanent part of a pipe.'], machine: ['sleep', 'The magnet scrambles its settings. {n} is stuck on Delicate.'], crab: ['sleep', '{n} sticks to the floor and pretends it meant to.'], beetle: ['scare', '{n} feels its nails moving on their own and leaves very quickly.'], golem: ['charm', 'The magnet swings one enormous arm the wrong way.'], serpent: ['sleep', 'You have reversed its poles. {n} swims in place.'], eye: ['sleep', 'It cannot look away from the lobster.'] },
  plunger: { octopus: ['break', 'Eight suckers meet one bigger sucker. It is no contest.'], eye: ['break', 'POP. You would rather not talk about it.'], blob: ['break', 'Two good pumps and {n} goes down the nearest drain.'], toad: ['scare', '{n} takes the plunger personally and leaves.'], serpent: ['sleep', 'The plunger is on its face. {n} needs a moment.'], doll: ['charm', '{n} thinks it is a hat. {n} looks incredible and stops paying attention to its aim.'] },
  musicbox: { doll: ['friend', '{n} dances a slow little circle, curtsies, and goes home to its shelf.'], ghost: ['sleep', '{n} hums along and forgets what it was angry about.'], spider: ['sleep', 'All eight eyes droop, one at a time.'], moth: ['sleep', '{n} settles on the music box and folds its wings.'], bat: ['sleep', '{n} hangs up its feet for the night.'], demon: ['sleep', 'Nobody has played {n} a song in nine hundred years. It is weeping too hard to fight.'], seraph: ['friend', '{n} knows this one. It sings the harmony, and rises out of sight.'], serpent: ['charm', '{n} sways. You sway. Its friends should not have stood so close.'] },
  mirror: { eye: ['sleep', '{n} has met its match. It is winning the staring contest. It is also losing.'], doll: ['scare', '{n} sees what everyone else sees, and runs.'], lord: ['friend', '{n} is lost in his own reflection and bids you good evening.'], imp: ['scare', '{n} screams at the ugly little fellow and flees from him.'], seraph: ['break', 'BE NOT AFRAID, it tells the mirror. The mirror says it back. This does not end well for {n}.'], skeleton: ['scare', 'Nobody had told {n}. It takes the news badly.'], golem: ['sleep', '{n} did not know it had a face. It would like a minute.'], ghost: ['sleep', '{n} finds no one in the mirror and starts looking for itself.'], folder: ['grow', 'It squares the corners of the mirror. It is pleased. Oh no.'] },
  salt: { blob: ['break', '{n} shrivels to the size of a raisin and swears at you in a tiny voice.'], ghost: ['break', 'You throw the salt. {n} says “ow” from very far away.'], toad: ['scare', '{n} has somewhere wetter to be.'], octopus: ['grow', '“Finally,” gurgles {n}, “some seasoning.”'], serpent: ['scare', '{n} is a freshwater creature. It leaves a bad review.'], doll: ['sleep', 'You draw a circle of salt. {n} walks around it. And around it. And around it.'], demon: ['scare', '{n} respects the classics, and backs away.'] },
  sock: { rat: ['friend', '{n} tries it on. It MATCHES. {n} hugs your ankle and leaves in tears.'], ghost: ['friend', '{n} has had cold feet since the day it lost them. It thanks you.'], skeleton: ['friend', 'You put the sock on its bony foot. {n} wiggles its toes, for the first time in ages, and lies down.'], doll: ['friend', '{n} uses it as a sleeping bag. Good night, {n}.'], spider: ['grow', 'One sock. For eight feet. {n} is insulted.'], imp: ['friend', '{n} has been freed! Probably! It does not check!'], golem: ['sleep', '{n} searches itself for the other one.'], star: ['friend', '{n} snuggles into the sock, which is now slightly on fire, and purrs.'] },
  marbles: { beetle: ['break', '{n} skates by with its legs going in all directions and meets a wall.'], spider: ['sleep', 'Eight legs. Eight different directions.'], lord: ['sleep', '{n} performs four seconds of excellent, unplanned ballet.'], knight: ['sleep', '{n} goes down like a kitchen falling down stairs.'], imp: ['charm', '{n} loses its footing and its pitchfork. The pitchfork finds a friend.'], skeleton: ['break', '{n} lands as a pile. It will be sorting itself until spring.'], crab: ['sleep', '{n} can only slip sideways, but it slips sideways a lot.'], golem: ['break', '{n} takes one step and unpacks itself all over the floor.'], demon: ['sleep', 'All four paws leave. {n} remains.'], star: ['friend', '{n} arranges the marbles into a tiny solar system and rolls it proudly away.'] },
  lint: { blob: ['break', 'Thirty-nine sheets later, there is no {n}.'], moth: ['break', 'One roll and {n} is mostly a sticker.'], rat: ['scare', '{n} is bald on one side now. It leaves to think about its life.'], bat: ['scare', '{n} did not consent to being tidy.'], demon: ['friend', 'You found the spot behind its ear. Its leg is thumping. {n} is your best friend.'], spider: ['scare', 'The web comes off. ALL the web comes off. {n} feels very exposed.'], folder: ['sleep', 'You missed a bit, you say. It checks. It checks again.'] },
  water: { machine: ['break', 'Splash. Fzzt. {n} plays its little finished-cycle song and never moves again.'], ghost: ['scare', 'You have put out its candle, or its mood. {n} drifts off, dripping.'], demon: ['scare', '{n} hates baths. {n} has always hated baths.'], star: ['break', '{n} goes fsssss and becomes a warm pebble. You feel terrible.'], imp: ['scare', '{n} is steaming. It storms off to file a complaint.'], golem: ['break', 'Wet cardboard is not known for its posture. {n} sags, then sogs, then stops.'], toad: ['grow', 'Ahhh. {n} feels so much better now. Wait.'], serpent: ['break', '{n} hisses. All of it. Until there is only steam.'], 'Drain Eel': ['grow', 'You have given an eel some water. It seems grateful, and larger.'], doll: ['sleep', 'Its painted face runs. {n} feels around for its eyebrows.'] },
  light: { bat: ['scare', '{n} leaves at great speed, through a wall if necessary.'], moth: ['charm', '{n} chases the beam. You point the beam at its friends.'], ghost: ['scare', '{n} is only scary in bad lighting.'], spider: ['scare', '{n} had no idea its corner looked like THAT. It scuttles off, embarrassed.'], eye: ['sleep', 'Straight in the pupil. {n} sees only a large green blob now.'], rat: ['scare', 'Caught in the act. {n} drops everything and runs.'], beetle: ['scare', 'You lift the light. {n} does what beetles do.'], star: ['friend', '{n} thinks the flashlight is a baby star. It carries it home, gently.'] },
  pen: { imp: ['friend', 'You sign its timesheet. {n} is DONE for the day. It skips.'], demon: ['sleep', 'You circle three typos in its reign of terror. {n} is crushed.'], 'Middle Management': ['friend', 'You give {n} a promotion. It leaves at once to tell nobody who cares.'], lord: ['sleep', '{n} begins a letter to the editor and will be some time.'], skeleton: ['friend', 'You sign its cast. It is all cast. {n} is touched.'], seraph: ['break', 'You finish the drawing. {n} looks at its new hands, says “oh,” and is gone.'], doll: ['charm', 'You draw on angry eyebrows. Its friends are not sure about it now, and the feeling is mutual.'], knight: ['friend', 'You sign his permission slip. {n} may go home. He has waited so long.'] },
  photo: { skeleton: ['friend', '“Is that… me?” It is. {n} holds the photo to its ribs and rests.'], ghost: ['friend', '{n} remembers a kitchen, and a smell, and somebody laughing. It goes to find them.'], doll: ['sleep', '{n} finds herself in the back of the photo. She was not there a second ago.'], lord: ['sleep', '{n} would like to point out every single person and what they died of.'], spider: ['friend', '{n} shows you hers. There are ten thousand of them. You say something nice about each one.'], demon: ['sleep', '{n} turns the photo over, looking for the ransom note.'], rat: ['friend', '{n} tucks it in with its other valuables, next to somebody’s tooth.'] },
  cheese: { rat: ['friend', '{n} has lived its whole life for this moment.'], beetle: ['friend', '{n} pushes the cheese away into the dark, like a tiny sun.'], bat: ['scare', '{n} sees with its nose. It has just gone blind.'], demon: ['friend', 'Sit. SIT. Good {n}. It trots off with the entire cheese.'], blob: ['grow', '{n} absorbs the cheese. You have invented fondue. It is angry.'], toad: ['sleep', '{n} swallows it whole and immediately regrets everything.'], crab: ['charm', '{n} starts a fight over the cheese. Not with you.'], moth: ['sleep', '{n} faints.'], octopus: ['sleep', 'Eight arms, one nose, no escape.'] },
  snack: { rat: ['friend', '{n} takes the pretzel in both hands and nods, one professional to another.'], bat: ['friend', '{n} wears the pretzel as a necklace and flies off to show everyone.'], imp: ['friend', '{n} was only cranky. It has not had a break since 1702.'], crab: ['sleep', '{n} has its claw stuck in the middle hole.'], toad: ['friend', 'Thlup. {n} forgives you.'], moth: ['scare', 'Salt. {n} would prefer a sweater.'] },
  burrito: { demon: ['sleep', '{n} eats it in one bite. There is a silence. There is a noise. {n} lies down.'], blob: ['grow', '{n} now contains a burrito. It has never felt so alive.'], lord: ['sleep', 'Food coma. {n} loosens his belt and drifts off mid-insult.'], imp: ['sleep', '{n} has made a mistake it will remember.'], toad: ['sleep', '{n} is a perfect sphere now.'], rat: ['friend', '{n} will feed a family of sixty with this.'], golem: ['friend', '“Leftovers,” rumbles {n}, moved. It puts them away, somewhere inside, and shuffles off.'] },
  soda: { machine: ['sleep', 'You pour it into the control panel. {n} speaks only Portuguese now.'], skeleton: ['scare', 'It runs straight through. {n} is mortified and leaves.'], imp: ['charm', '{n} has never had sugar before. EVERYONE is getting stabbed.'], octopus: ['sleep', 'Fizz. Fizz. {n} gets the hiccups in all eight arms.'], star: ['grow', '{n} goes slightly supernova.'], beetle: ['charm', '{n} is vibrating. {n} can hear colors. {n} attacks one.'] },
  soap: { blob: ['break', '{n} is, it turns out, entirely made of dirt.'], eye: ['break', 'Soap. In the eye. That big. You wince.'], toad: ['scare', '{n} leaves before you find the washcloth.'], demon: ['scare', 'You say the word “bath.” {n} is gone.'], knight: ['friend', 'You scrub off three centuries of grime. {n} sees himself shine, salutes, and retires.'], rat: ['scare', '{n} worked hard on that smell.'], serpent: ['sleep', '{n} cannot get a grip on anything, including the situation.'] },
  manual: { machine: ['friend', 'You read it page nine. “FINALLY,” says {n}, “somebody read the manual.” It switches itself off, content.'], golem: ['sleep', '{n} finds the assembly instructions and starts over from step one.'], imp: ['sleep', '{n} skips to the end and spoils it for itself.'] },
  gear: { 'The Raccoon Regent': ['sleep', 'Tribute! {n} accepts it, washes it, and washes it again.'], golem: ['grow', '{n} has room for one more thing. {n} always has room for one more thing.'] },
};
export const SHRUG = ['{n} looks at the {i}. {n} looks at you. Nothing happens, at length.', 'You offer the {i}. {n} declines. You pick it back up and pretend that was a stretch.', 'The {i} bounces off {n} and rolls back to you. Even the {i} is embarrassed.', '{n} is not a {i} person.', 'A fascinating idea. It does nothing. You keep the {i}.'];

/* ---------- secret ways to beat each boss ---------- */
// item, order ('goat:chew' or 'fish:*'), say (a line in the Talk menu), or quiet (turns without hurting it). n: how many times. below: only once it is hurt this much.
// luck: chance each try works. step: what happens on the way. win: how it ends. hint: a riddle somebody tells you.
export const SECRETS = {
  'The Spin Cycle': [
    { id: 'brick', name: 'Unbalanced Load', item: 'brick', hint: 'Every washing machine fears the same thing. It’s heavy, it’s red, and it’s supposed to be holding up a house.', win: 'You lob the brick into the drum. CLUNK. CLUNK. CLUNK-CLUNK-CLUNK. The Spin Cycle walks itself across the room, off its hoses, and into several large pieces.' },
    { id: 'suds', name: 'Too Many Suds', item: 'soap', n: 2, hint: 'The label says one scoop. ONE. Ask yourself what happens at two.', step: 'Foam creeps out around the door. The eye blinks. There is definitely room for more.', win: 'Foam. Foam everywhere. The Spin Cycle sneezes once, enormously, and washes itself down the floor drain.' },
    { id: 'advice', name: 'Laundry Advice', say: 'Ask what the symbols on the tags mean', n: 4, below: .7, hint: 'Nobody knows what those little symbols on the tags mean. Nobody. Not even the machines. Especially not the machines.', step: 'It pauses. “THE TRIANGLE IS… THE TRIANGLE MEANS…” It is sweating.', win: '“I DO NOT KNOW,” it wails. “I HAVE NEVER KNOWN.” The Spin Cycle switches to Off, and stays there.' }],
  'The Furnace': [
    { id: 'thanks', name: 'Common Courtesy', say: 'Say thank you for all the warm winters', n: 3, below: .75, hint: 'Forty years of heat, and what does he get? Banging on the pipes. Manners cost nothing, you know.', step: 'The flames flicker. “…WHAT DID YOU SAY.”', win: 'The Furnace makes a sound like a kettle trying not to cry. “YOU ARE WELCOME,” it says, and it turns itself down to a very comfortable sixty-eight.' },
    { id: 'splash', name: 'Cold Shower', item: 'water', hint: 'Fire is very brave until somebody brings a balloon.', win: 'Splat. Fsssssssh. There is a great deal of steam, and one very small voice saying “rude.”' },
    { id: 'fish', name: 'Kevin the Fireman', order: 'fish:*', n: 3, hint: 'I once saw a goldfish put out a house fire. It took him three tries. We were all very proud.', step: 'Steam pours off the grate. One more splash might do it.', win: 'Kevin empties the bowl, all of it, right down to the little castle. The Furnace goes out. You catch Kevin. Everybody claps.' }],
  'Mother of Legs': [
    { id: 'veg', name: 'Clean Your Plate', say: 'Tell her you ate all your vegetables', n: 4, below: .7, hint: 'She only wants what every mother wants. So tell her you ate properly. Even if you didn’t.', step: '“All of them?” Her thousand eyes narrow. “Even the beets?”', win: '“Oh, GOOD.” She pats your head with several feet, tucks in your shirt, and goes to tell the others what a nice child came by.' },
    { id: 'sock', name: 'One Down', item: 'sock', hint: 'All those feet. All that cold floor. In all these years, has anyone brought her ONE sock?', win: 'She holds it for a long time. “Nobody ever,” she says, and stops. She puts it on the smallest foot, and lets you by.' },
    { id: 'marble', name: 'Ten Thousand Slips', item: 'marbles', hint: 'That many legs, on that floor? If somebody spilled something small and round, I wouldn’t want to be her.', win: 'For one second, every leg she owns is in the air. The crash goes on for a minute and a half.' }],
  'The Clog': [
    { id: 'plunge', name: 'The Right Tool', item: 'plunger', hint: 'Swords! Spells! Not one of these heroes thinks to ask what a PLUMBER would do.', win: 'You take a stance. You take a breath. SHLOOOORP. Nineteen years of regret leave the pipes at once.' },
    { id: 'fizz', name: 'Science Fair', item: 'soda', n: 2, hint: 'You know what happens if you shake up a soda in a closed pipe? I did it for the science fair. I got second place. The gym is still closed.', step: 'Something deep inside The Clog goes blorp. It looks worried.', win: 'It rumbles. It bulges. It says “oh no.” You will be washing this out of your hair for a week, but the pipe is VERY clear.' },
    { id: 'goat', name: 'Brenda Cleans Her Plate', order: 'goat:chew', n: 2, hint: 'You know what eats anything? I mean anything? Has horns. Screams.', step: 'Brenda chews. Brenda considers. Brenda goes back for more.', win: 'Brenda eats The Clog. All of it. She burps, and a single tentacle waves goodbye.' }],
  'Great-Great-Grandfather': [
    { id: 'listen', name: 'Good Grandchild', say: 'Ask what it was like in the old days', n: 5, below: .75, hint: 'He doesn’t want to win, child. He wants somebody to LISTEN. Try it. Bring a pillow.', step: '“In MY day,” he begins, and there is no part of the story that is not a detour.', win: '“…and THAT is how we got the second mule,” he says, and yawns, and pats your cheek, and is asleep before his chin hits his chest.' },
    { id: 'photo', name: 'There She Is', item: 'photo', below: .85, hint: 'He built that house for someone. He hasn’t seen her face in a very long while.', win: 'He takes the photo in both hands. “There she is,” he says. He does not look up again. You leave it with him.' }],
  'The Welcome Committee': [
    { id: 'dish', name: 'A Better Casserole', item: 'burrito', below: .85, hint: 'There’s no weapon that can hurt a potluck. Except a better dish.', win: 'Forks go out. Forks go in. There is a terrible quiet. “Is this… from a GAS STATION?” The committee dissolves in shame.' },
    { id: 'badge', name: 'New Management', item: 'pen', below: .85, hint: 'They’ll do anything the name tag says. So write yourself a better name tag. Have you got a pen?', win: 'You write MANAGER on your name tag. They stand up very straight. You tell them they can all go home early.' },
    { id: 'parking', name: 'Out-Chatted', say: 'Talk about the parking', n: 5, below: .7, hint: 'They’ve never lost a conversation. They have also never met anyone willing to go THAT long about parking.', step: '“Oh, don’t get me started,” they say. You get them started.', win: 'Forty minutes on the parking. FORTY. One by one they glance at their wrists, say “well!”, slap their knees, and leave.' }],
  'The Devil You Know': [
    { id: 'loophole', name: 'Clause Nine', item: 'pen', below: .85, hint: 'Never fight him. READ him. He’s only as strong as his paperwork, and paperwork can be changed. Bring a pen.', win: 'You circle one comma. He reads it. He reads it again. “That would mean I work for YOU,” he says, faintly, and you give him the century off.' },
    { id: 'cards', name: 'House Rules', say: 'Challenge him to Go Fish', n: 3, luck: .55, below: .9, hint: 'He can’t say no to a card game. He cheats, of course. But he’s terrible at Go Fish.', step: '“Got any threes?” He does. He is FURIOUS. You win a hand.', lose: '“Go fish,” he purrs. It hurts more than it should.', win: 'You lay down your last pair. The Devil looks at eleven cards and no friends. “Best of nine hundred?” he asks. You are already past him.' },
    { id: 'mom', name: 'I Am Telling Mom', item: 'photo', below: .85, hint: 'He only ever lost once. To a twelve-year-old girl with a laundry basket. Show him her picture and watch his face.', win: 'He sees who is in the photo. He sees your chin. “You’re HERS?” The Devil holds the door for you, and asks you not to mention this.' }],
  'The Sleeper': [
    { id: 'quiet', name: 'Do Not Disturb', quiet: 6, hint: 'You don’t have to beat something that’s asleep. You only have to not wake it. Can you be good for that long?', step: 'Its breathing slows. You put your sword down very, very gently.', win: 'You guard, and you wait, and you do not hurt it, and it rolls over. The stairs were under it the whole time. You tiptoe.' },
    { id: 'lullaby', name: 'Lullaby', item: 'musicbox', below: .9, hint: 'What does your mother hum? Has she got it written down anywhere? In a little box, say?', win: 'The tune winds out, slow and small. The Sleeper sighs so deeply that three stars go out, and it does not stir again.' },
    { id: 'tuck', name: 'Tucked In', say: 'Tuck the blanket back over it', n: 4, below: .75, hint: 'It kicks off its blanket, you know. The whole sky, just bunched up at its feet.', step: 'It mumbles something in a language made of weather.', win: 'You pull the night up to its chin. One enormous hand pats yours. “Five more minutes,” it says, and means a thousand years.' }],
  'The One Who Folds': [
    { id: 'pair', name: 'A Matching Pair', item: 'sock', below: .9, hint: 'It has every lost sock there ever was, in rows, in order. All of them alone. Imagine if you brought it one that matched.', win: 'It lays your sock beside another. They match. After everything, after always, two of them MATCH. It sits down, and holds them, and you walk past.' },
    { id: 'fold', name: 'Fold Thyself', item: 'mirror', below: .9, hint: 'It can’t leave anything unfolded. Anything at all. So what if somebody showed it ITSELF?', win: 'It looks into the mirror and sees one last thing that is not put away. In half. In half again. Smaller. Neater. Gone.' },
    { id: 'hum', name: 'The Tune', say: 'Hum the tune your mom hums', n: 5, below: .75, hint: 'That tune your mom hums? She learned it down here. It’s how she got home.', step: 'A hand stops, mid-fold. It knows this one. It heard it once, from a girl with a basket.', win: 'It hums the last line with you, in a voice like every dryer in the world. Then it unfolds, just slightly, just enough for one child to pass.' }],
};

/* ---------- talking ---------- */
export const TALK = {
  nice: { q: 'Say something nice', good: ['You compliment its posture. {n} was not ready for that.', '“You have kind eyes,” you say. {n} has to look away.', '“You’re doing a great job,” you say. {n} has never heard this before.'], bad: ['{n} thinks you are being sarcastic. {n} is furious.', '“PATRONIZING,” it seems to say, with its teeth.'], meh: ['{n} accepts the compliment and continues trying to kill you.', '“Thanks,” says {n}, probably.'] },
  joke: { q: 'Tell a joke', good: ['“What do you call a sock with no foot?” {n} laughs so hard it forgets its turn.', 'You do the one about the horse. {n} is wheezing.', 'You trip over your own feet. {n} thinks it was a bit. It is a great bit.'], bad: ['{n} has heard that one. {n} hated it then, too.', 'You explain the joke. This makes it worse.'], meh: ['Silence. Somewhere, a cricket is also embarrassed for you.', '{n} breathes slightly harder out of its nose. That is something.'] },
  loud: { q: 'Use your outside voice', good: ['“HEY.” {n} jumps. It did not know you had that in you.', '“I AM TELLING MY MOM.” {n} freezes. Everyone down here has heard about your mom.', 'You make yourself look big. It works on bears, and it works on {n}.'], bad: ['{n} also has an outside voice. It is much worse.', 'You have hurt its feelings. Now it is going to hurt your everything.'], meh: ['{n} turns down its hearing aid.', '“NO, YOU,” replies {n}. It is a draw.'] },
};

/* ---------- people you run into ---------- */
// ask: a question only they get, and their answer. secret: how they describe the hidden room. {d} becomes a direction and room.
// Saves refer to people by number, so new ones go at the end. f: the floor they live on. The ones without a floor could turn up anywhere, and make no sense anywhere.
export const WANDERERS = [
  { name: 'A Lost Pizza Guy', line: 'One large pepperoni for “The Abyss”? No? It has been cold since March.', look: ['cap', 'human', 'coat'], pal: ['#e8443a', '#a62c26', '#fff', '#e9b48c', '#e8443a'], ask: ['How did you end up here?', 'The address said “lower level, rear.” They didn’t say WHICH lower level. I get four stars at best for this.'], secret: 'I knocked on every wall down here. {d}, one of them knocked back.' },
  { name: 'Craig, Also a Hero', line: 'Hey. I’m a hero too. I’ve been on this floor for six years. I’m being careful.', look: ['shades', 'human', 'tie'], pal: ['#6fa86a', '#48744a', '#ffd166', '#dba377', '#8a5a33'], ask: ['What’s your strategy?', 'I wait. Eventually the monsters retire. Two of them have. We send cards.'], secret: 'There’s a cracked wall {d}. I’ve not looked. That’s how they get you: looking.' },
  { f: 1, name: 'The Sock Auditor', line: 'You came in with two socks. I count two socks. I’ll be counting again on your way out.', look: ['tophat', 'glasses', 'suit'], pal: ['#4a5568', '#2d3748', '#fff', '#e9d3c0', '#2d3748'], ask: ['Who do you work for?', 'The Bureau of Pairs. We’ve never closed a case. We are, however, extremely organized about it.'], secret: 'My floor plan is off by nine square feet {d}. A wall is lying to me.' },
  { name: 'Great-Aunt Ruth', line: 'So you DO know how to visit somebody. I was starting to wonder.', look: ['curlers', 'glasses', 'robe'], pal: ['#b08ad0', '#7a5a9a', '#ffe0ea', '#e9c3a6', '#d8d4e0'], ask: ['Do we know you?', 'I’m your grandmother’s sister. I sent you a sweater. You never wrote back. I’m not angry. I came all the way down here so I could be not angry in private.'], secret: 'In my day we hid the good silver behind a loose wall {d}. I’m not saying it’s still there. I’m saying you didn’t write.' },
  { name: 'A Mime', line: '…', look: ['beanie', 'pale', 'mime'], pal: ['#fff', '#cfcfcf', '#1b1420', '#fff', '#1b1420'], ask: ['Are you all right?', '(They mime being trapped in a box. You look closer. They’re trapped in a box.)'], secret: '(They press their hands against an invisible wall, then point very hard. {d}. They wiggle their eyebrows.)' },
  { f: 4, name: 'Coach Brisket', line: 'DRINK WATER. Then PUNCH something. Then MORE WATER. That’s the whole program.', look: ['bald', 'mustache', 'scrubs'], pal: ['#ffb03c', '#c47a1e', '#e8443a', '#c98a62', '#c98a62'], ask: ['Any training tips?', 'Use the same skill till it HATES you. That’s how it gets better. Also, stretch. Also, never look a goose in the eye.'], secret: 'I ran headfirst into every wall on this floor, for DISCIPLINE. The one {d}? HOLLOW. Didn’t even hurt. Much.' },
  { name: 'Two Rats in a Coat', line: 'Hello fellow person. We are, I am, one normal adult.', look: ['tophat', 'possum', 'coat'], pal: ['#8a7a5a', '#5f533c', '#fff', '#a78a7a', '#4a3a30'], ask: ['Are you two rats in a coat?', 'No! …Who told you? I mean, no. That was my stomach talking. My stomach is also not a rat.'], secret: 'As a tall, normal adult who has never been inside a wall, I can tell you there’s a room {d}. It’s very cozy in there. We HEARD.' },
  { f: 7, name: 'A New Hire', line: 'Hi! It’s my first century. Do you know where the break room is?', look: ['bun', 'imp', 'tie'], pal: ['#d5e4f0', '#98b0c4', '#5a4ad0', '#e87a5a', '#5a3522'], ask: ['What do you do here?', 'I refill the lava. I alphabetize the screams. Yesterday I was allowed to hold the big fork.'], secret: 'I’m not supposed to say, but the supply closet {d} is behind a fake wall. Everyone takes naps in there.' },
  { f: 5, name: 'A Knight, Allegedly', line: 'Have at thee! Or don’t. My knee is doing the thing.', look: ['boxhat', 'human', 'boxbody'], pal: ['#c39a63', '#8a6638', '#f4e3b8', '#e9b48c', '#c39a63'], ask: ['Is that armor cardboard?', 'It’s ENCHANTED cardboard. It says so on the side. “This way up.” Powerful words.'], secret: 'Mine quest led me to a cracked wall {d}. Then mine lunch led me here.' },
  { f: 8, name: 'Psychic Denise', line: 'I knew you would say that. …You didn’t say anything? I knew that too.', look: ['veil', 'human', 'dress'], pal: ['#6a4fc0', '#46348a', '#ffd166', '#d9a07a', '#46348a'], ask: ['What’s my future?', 'You’ll press a button. There. See? I also see laundry. So much laundry.'], secret: 'The spirits speak of treasure {d}, behind a wall that’s not a wall. The spirits also say I should charge for this.' },
  { f: 2, name: 'A Very Small Lawyer', line: 'Did you slip? Did ANYONE slip? The floors here are a gold mine.', look: ['bald', 'glasses', 'suit'], pal: ['#7a4a35', '#53301f', '#fff', '#e9c3a6', '#e9c3a6'], ask: ['Can I sue the dungeon?', 'I’ve tried. It countersued. It owns my shoes now.'], secret: 'Legally I can’t tell you about the hidden room. Illegally, it’s {d}.' },
  { f: 5, name: 'Gary, Who Is a Ghost', line: 'Boo. Sorry. Force of habit. How’s your day?', look: ['bald', 'ghost', 'ghostbody'], pal: ['#dfe8f5', '#a5b4cc', '#fff', '#eef3fb', '#eef3fb'], ask: ['How did you die, Gary?', 'I said, “What’s the worst that could happen?” It was listening.'], secret: 'I float through walls, so take it from me: there’s a room {d} with no door. Great feng shui.' },
  ...LOCALS,
];
export const RUMOR = ['Word is you hit {who}. I’m going to stand a little farther away.', 'You’re the one who fought {who}. I’d like you to know I bruise easily.'];

/* ---------- strange rooms ---------- */
// Each option: t is the button. need: gold per floor. out: possible results, picked by weight p (default 1).
// Results: say, gold, hp and mp (share of your maximum), xp (share of a level), item ('odd','use','gear','good' or a key), box, pet, hint, fight, forge, skill.
export const EVENTS = [
  { id: 'court', on: [1, 2], name: 'Sock Court', host: 'The Sock Judge', pic: { look: ['curlers', 'glasses', 'suit'], pal: ['#2b2333', '#1b1420', '#fff', '#e9c3a6', '#f4f0e6'] }, text: 'You walk in and forty socks turn to look at you. A judge bangs a shoe. “You stand accused,” says the judge, “of wearing us.”', opts: [
    { t: 'Plead guilty', out: [{ say: '“An honest criminal!” The jury of socks is moved. One of them comes with you.', item: 'sock' }, { say: 'You’re sentenced to community service. You pair socks for an hour. It’s oddly healing.', hp: .3, xp: .15 }] },
    { t: 'Plead not guilty', out: [{ say: 'You take off your shoes to prove it. The court gasps. You’re wearing the evidence. You’re fined.', gold: -8 }, { say: 'Your defense is so confusing that the judge awards YOU damages.', gold: 25 }] },
    { t: 'Blame your pet', out: [{ say: 'Your pet takes the stand. Your pet is VERY good at this. Case dismissed.', pet: 3, gold: 8 }, { say: 'Your pet turns witness for the prosecution. You’re betrayed, and fined, and a bit impressed.', pet: 5, gold: -10 }] }] },
  { id: 'vending', on: [2, 3, 6], name: 'A Rude Vending Machine', pic: { spr: 'machine', pal: ['#c94f6d', '#8a2f48', '#9ff3e4'] }, text: '“Oh good,” says the vending machine, “a customer with THAT haircut.” Its light flickers. It’s mostly out of everything but opinions.', opts: [
    { t: 'Put in {g} gold', need: 8, out: [{ say: '“Wow. Coins. Are you a pirate?” Something drops with a thud.', item: 'odd', p: 3 }, { say: '“B4? Bold. Wrong, but bold.” Two things fall out by accident.', items: ['use', 'use'], p: 2 }, { say: '“Exact change only,” it says, keeping the change.', p: 1 }] },
    { t: 'Kick it', out: [{ say: '“OW. FINE. HERE.” It throws a drink at you. It’s a good throw.', item: 'soda', hp: -.06 }, { say: 'It kicks you back. You didn’t know it could do that.', hp: -.15 }, { say: 'A little door pops open. It has been holding out on people for years.', gold: 20 }] },
    { t: 'Insult it back', out: [{ say: '“You’re a glorified cupboard,” you say. There’s a long pause. “…I LIKE you,” it says.', item: 'burrito' }, { say: 'You go four rounds. It wins, but you learn a lot about yourself.', xp: .25 }] }] },
  { id: 'basket', on: [1, 3], name: 'Your Laundry Basket', pic: { spr: 'basket' }, text: 'There it is. The laundry. All folded, right in the middle of the room, with a little bow. Well! That was easy.', opts: [
    { t: 'Grab the laundry', out: [{ say: 'The laundry grabs back.', fight: 'mimic' }] },
    { t: 'Poke it with something', out: [{ say: 'It giggles. Laundry doesn’t giggle.', fight: 'mimic', p: 1 }, { say: 'It snaps your stick in half, then looks embarrassed, spits up some gold, and scoots away.', gold: 18, p: 2 }] },
    { t: 'Say “I know what you are”', out: [{ say: '“Aw, man,” says the basket. It hands over what the last person left, because fair is fair.', item: 'good' }] }] },
  { id: 'drain', on: [4], name: 'The Wishing Drain', pic: { spr: 'gooddrain' }, text: 'A single drain in a big empty floor. It’s glittering with coins. Something down there says, “Ooh, a visitor,” and then pretends it didn’t.', opts: [
    { t: 'Toss in {g} gold and wish', need: 6, out: [{ say: '“Granted!” says the drain. “I mean: glug.” You feel wonderful.', hp: 1, mp: 1 }, { say: 'You wish for strength. You get experience, which is what they give you instead.', xp: .5 }, { say: 'You wish for more wishes. The drain sighs and gives you a refund, plus a lecture.', gold: 12 }] },
    { t: 'Reach in for the coins', out: [{ say: 'You get a handful of gold and a firm handshake.', gold: 22, hp: -.08 }, { say: 'Something puts an item in your hand and gently closes your fingers around it.', item: 'odd' }, { say: 'It has your arm. It wants to arm wrestle. You lose.', hp: -.2 }] },
    { t: 'Ask it for gossip', out: [{ say: '“You didn’t hear it from me,” it says, and you hear it, from it.', hint: 1 }] }] },
  { id: 'lost', on: [2, 5, 8], name: 'Lost and Found', host: 'The Lost and Found Lady', pic: { look: ['bun', 'pale', 'apron'], pal: ['#5a8f8a', '#3b625e', '#f4e9d8', '#dfe3d6', '#6a5a70'] }, text: 'A clerk slides open a tiny window. “Lost, or found?” they ask. “If it’s existential, there’s a different window.”', opts: [
    { t: 'Say you lost something', out: [{ say: '“Describe it.” You wave your hands around. They give you something that fits the waving.', item: 'odd', p: 2 }, { say: 'They give you a hat. It’s someone’s hat. It’s your hat now.', item: 'gear' }] },
    { t: 'Say you’re lost', out: [{ say: '“Aren’t we all.” They draw you a map, with a small X on it, and a smaller tear.', hint: 1 }] },
    { t: 'Hand in {g} gold you “found”', need: 5, out: [{ say: 'They’re so shocked by your honesty that they ring a bell nobody has ever rung. You get a box.', box: 'silver' }] }] },
  { id: 'iron', on: [1, 9], name: 'The Ironing Board', pic: { spr: 'ironing' }, text: 'An iron sits on a board, hot, hissing, plugged into nothing. A sign says PRESS ANYTHING.', opts: [
    { t: 'Press your weapon', out: [{ say: 'It comes out crisp. You didn’t know a weapon could have a crease.', forge: 'weapon' }] },
    { t: 'Press your outfit', out: [{ say: 'You forget to take it off first. It hurts, but you look SHARP.', forge: 'armor', hp: -.12 }] },
    { t: 'Press your luck', out: [{ say: 'The iron laughs. It gives you everything in its pockets. Irons have pockets?', box: 'gold' }, { say: 'You have pressed your luck. It’s flat now.', hp: -.25 }, { say: 'Something steps out of the steam, freshly pressed and very annoyed.', fight: 'mirror' }] }] },
  { id: 'door', on: [3, 5, 6], name: 'A Door Marked “Not a Trap”', pic: { spr: 'doorway' }, text: 'It’s a nice door. Fresh paint. Under NOT A TRAP, in smaller letters, someone has added “honest.”', opts: [
    { t: 'Open the door', out: [{ say: 'It’s not a trap. It’s a closet full of gifts for people who believe in people.', box: 'silver', p: 2 }, { say: 'It’s a trap. It’s a very well made one, though. You can tell somebody cared.', hp: -.22, xp: .2, p: 2 }] },
    { t: 'Knock first', out: [{ say: '“Nobody ever knocks,” says a voice, thickly, and slides something under the door.', item: 'good' }, { say: '“Occupied!”' }] },
    { t: 'Add “sure” to the sign', out: [{ say: 'You feel seen by the universe. The universe leaves you a tip.', gold: 14, mp: .5 }] }] },
  { id: 'mirror', on: [5, 8], name: 'The Slow Mirror', pic: { spr: 'mirrorframe' }, text: 'A tall mirror. Your reflection is there, but it arrives a second late, out of breath, buttoning its shirt.', opts: [
    { t: 'Wave', out: [{ say: 'It waves. You both feel better. It passes you something through the glass.', item: 'mirror' }, { say: 'It waves with the wrong hand, realizes, and panics.', fight: 'mirror' }] },
    { t: 'Give it a pep talk', out: [{ say: '“You’re brave,” you tell yourself. Yourself tears up.', hp: .5, xp: .15 }] },
    { t: 'Stick out your tongue', out: [{ say: 'It steps out of the frame. It has been waiting years for someone to start something.', fight: 'mirror' }] }] },
  { id: 'show', on: [6, 7], name: 'WHEEL! OF! CHORES!', host: 'The Game Show Host', pic: { look: ['laurel', 'imp', 'motley'], pal: ['#ffd166', '#e8443a', '#fff', '#e87a5a', '#ffd166'] }, text: '“WELCOME BACK to the only show where YOU take out the trash or the trash takes out YOU! For the grand prize: how many socks go into a dryer?”', opts: [
    { t: '“Two”', out: [{ say: '“And how many come OUT? BZZZT!” The audience boos. The audience is one goose.', hp: -.1, xp: .1 }] },
    { t: '“It doesn’t matter. One comes out.”', out: [{ say: '“DING DING DING! THEY KNOW! SOMEBODY FINALLY KNOWS!” Confetti. A box falls on you.', box: 'gold', hp: -.05 }] },
    { t: '“Spin the wheel”', out: [{ say: 'The wheel lands on A NEW SKILL!', skill: 1 }, { say: 'The wheel lands on CASH!', gold: 40 }, { say: 'The wheel lands on YOU. Physically.', hp: -.2 }, { say: 'The wheel lands on MYSTERY MEAT!', item: 'burrito' }] }] },
  { id: 'nap', on: [3, 7], name: 'Something Asleep on a Pile of Treasure', pic: { spr: 'demon', pal: ['#8a5ac0', '#5a3888', '#ffd166'] }, text: 'It’s the size of a car and it’s snoring. Its blanket has slipped off. There’s gold stuck to its face.', opts: [
    { t: 'Tuck it in', out: [{ say: 'It mumbles “thanks, Mom,” and pushes a pile of gold at you with one paw.', gold: 30, xp: .1 }] },
    { t: 'Tiptoe and take something', out: [{ say: 'You’re silent. You’re a shadow. You’re rich.', gold: 35, item: 'gear' }, { say: 'You step on the one squeaky toy.', fight: 'nap' }] },
    { t: 'Yell “FIRE”', out: [{ say: 'It wakes up. It’s not grateful.', fight: 'nap' }, { say: 'It runs off in its pajamas. You feel bad for almost a full minute, counting all this gold.', gold: 45 }] }] },
  { id: 'duck', on: [4], name: 'A Rubber Duck, Judging You', pic: { spr: 'goose', pal: ['#ffd166', '#c9962c', '#ff8a2c'] }, text: 'A rubber duck the size of a sofa floats by. It has seen everybody who has ever sung in the shower. It has seen YOU.', opts: [
    { t: 'Sing for it', out: [{ say: 'You give it everything. The duck squeaks, once, very slowly. That’s a standing ovation.', xp: .3, mp: 1 }, { say: 'The duck turns around in the water until it’s facing away from you.', hp: -.06, xp: .1 }] },
    { t: 'Squeeze it', out: [{ say: 'SQUEAK. A purse shoots out of the bottom. You both agree never to speak of it.', gold: 26 }, { say: 'SQUEAK. It was full of drain water. All of it. All the drain water.', hp: -.14 }] },
    { t: 'Ask what it has seen', out: [{ say: 'It leans in. It squeaks in your ear. You now know where something is, and also something about your uncle.', hint: 1 }] }] },
  { id: 'seance', on: [5], name: 'A Backwards Séance', host: 'The Dead Aunt', pic: { look: ['veil', 'skull', 'dress'], pal: ['#6a3f74', '#43264b', '#ffd166', '#f3eedd', '#43264b'] }, text: 'Five skeletons hold hands around a table. “Is there anybody… LIVING… in the room?” They all look at you. Somebody screams.', opts: [
    { t: '“Woooo”', out: [{ say: 'Total panic. One of them faints apart. They leave their purses behind.', gold: 34 }, { say: '“It wants something,” they whisper. “Give it something.” They push a gift across the table with a stick.', item: 'good' }] },
    { t: 'Knock once for yes', out: [{ say: '“What’s it like, up there?” You tell them about pizza. Nobody says anything for a while. They hold your hand. You feel stronger.', hp: .5, xp: .2 }] },
    { t: 'Blow out the candle', out: [{ say: 'It’s pitch dark. When the light comes back there’s one more of them than before, and it looks like you.', fight: 'mirror' }, { say: 'It’s pitch dark. Somebody puts a box in your hands and whispers, “Happy birthday.” It’s not your birthday.', box: 'silver' }] }] },
  { id: 'suggest', on: [7], name: 'The Suggestion Box', pic: { spr: 'oddbox', pal: ['#8a1f2c', '#5a1019', '#ffd166'] }, text: 'It says SUGGESTIONS. There’s a slot, a tiny pencil, and a fire at the bottom.', opts: [
    { t: 'Suggest air conditioning', out: [{ say: 'Alarms. Laughter. One vent, far away, coughs out a single cold breath. It’s the best thing that has ever happened here.', hp: .6, mp: .5 }, { say: 'Management thanks you for your feedback, and sends somebody to discuss it.', fight: 'nap' }] },
    { t: 'Suggest a raise for the imps', out: [{ say: 'An imp reads it. It reads it again. It presses its whole paycheck into your hand and salutes.', gold: 48 }] },
    { t: 'Reach in and read the others', out: [{ say: '“Less fire.” “Less fire.” “LESS FIRE.” “More snacks.” Behind the last one is a snack.', item: 'burrito', hp: -.08 }, { say: 'One of them is a map. The suggestion is “stop hiding rooms.”', hint: 1, hp: -.08 }] }] },
  { id: 'cloud', on: [8], name: 'A Cloud Shaped Like You', pic: { spr: 'hero', pal: ['#ffffff', '#cfdcec', '#f4f7fb', '#e8f0fa', '#dfe8f4'] }, text: 'It has your hair. It has your nose. It’s waving, slowly, the way clouds do. It would like to know how it’s doing.', opts: [
    { t: 'Say it looks great', out: [{ say: 'It puffs up with pride. It rains on you a little. It’s the good kind of rain.', hp: 1 }, { say: 'It’s so happy that it floats up through the ceiling. It drops everything in its pockets.', items: ['use', 'good'] }] },
    { t: 'Give it a tip: {g} gold', need: 60, out: [{ say: 'Nobody has ever paid a cloud before. Something wonderful condenses.', box: 'gold' }] },
    { t: 'Blow on it', out: [{ say: 'It comes apart. For one second you both know everything.', xp: .5 }, { say: 'It inhales. It blows BACK.', hp: -.2 }] }] },
  { id: 'constellation', on: [9], name: 'An Unfinished Constellation', pic: { spr: 'star', pal: ['#9ff3e4', '#4fa89a', '#ffffff'] }, text: 'Six stars stand around holding a string. “We’re supposed to be a bear,” says one. “We’re short a star. Can you hold this for a second? For, like, a billion years?”', opts: [
    { t: 'Hold the string', out: [{ say: 'You are, for one moment, the left foot of a bear. Somewhere far away, somebody points up at you.', xp: .5, mp: 1 }, { say: 'Your arm gets tired after a million years. They’re very nice about it. They pay by the hour.', gold: 70 }] },
    { t: 'Suggest being a spoon', out: [{ say: '“A SPOON.” They’re thrilled. It’s so much less work. They give you what the bear was going to wear.', item: 'gear' }] },
    { t: 'Tie it to your pet', out: [{ say: 'Your pet is now, technically, a constellation. It’s going to be unbearable about this.', pet: 14 }] }] },
];
export const ODDFOES = {
  mimic: [['Laundry Mimic', 'basket', ['#d9b98a', '#a9854f', '#fff'], 'stun', { hp: 2, atk: 1.15 }]],
  mirror: [['Your Reflection', 'hero', ['#7f8fb8', '#55628a', '#d9e2f5', '#c9d3ea', '#2b3350'], 'multi', { hp: 1.8, atk: 1.15, spd: 1.3 }]],
  nap: [['Grumpy Treasure Hound', 'demon', ['#8a5ac0', '#5a3888', '#ffd166'], 'burn', { hp: 2.3, atk: 1.15 }]],
};
export const ODDBEASTS = {
  'Laundry Mimic': 'Smells like fresh cotton. Feels like fresh cotton. Eats like a wood chipper. It has been pretending so long that it has started to enjoy being folded.',
  'Your Reflection': 'Knows everything you know, one second later. Has been practicing your face in secret, and does it better than you do.',
  'Grumpy Treasure Hound': 'Guards the hoard. Is the hoard, at this point. It was having the dream with the squirrels again, and you will answer for that.',
};

/* ---------- the phone rings ---------- */
export const CALLS = [
  { text: '“Hi, sweetie! Quick question. Are you wearing a jacket?”', opts: [
    { t: '“Yes, Mom”', out: [{ say: '“Good. I put something in the pocket.” There IS something in the pocket.', item: 'burrito' }] },
    { t: '“It’s really hot down here”', out: [{ say: '“It’s never too hot for a jacket.” You button up out of guilt. It helps.', forge: 'armor' }] }] },
  { text: '“Hi, honey. I can hear growling. Is that you or your stomach?”', opts: [
    { t: '“It’s a monster”', out: [{ say: '“Put it on the phone, please.” You hold out the phone. You do not hear what she says, but the hallway goes quiet for a while.', nap: 1 }] },
    { t: '“It’s my stomach”', out: [{ say: '“There are pretzels by the dryer.” There are ALWAYS pretzels by the dryer.', items: ['snack', 'snack'] }] }] },
  { text: '“Sweetie, a man is at the door. He says he’s from your floor. He’s mostly teeth.”', opts: [
    { t: '“Don’t let him in!”', out: [{ say: '“Oh, he’s already on his second coffee.” She sounds fine. He sounds TERRIFIED. You feel braver.', hp: .4 }] },
    { t: '“Ask him where the treasure is”', out: [{ say: '“He says it’s behind a wall. He says please let him leave now.”', hint: 1 }] }] },
  { text: '“Did you remember to separate the lights and darks?”', opts: [
    { t: '“The Dark is chasing me, actually”', out: [{ say: '“Then you’ve already separated it. Good job.” You learn something, somehow.', xp: .3 }] },
    { t: '“…No”', out: [{ say: 'She does not say anything. It is the loudest thing you have ever heard.', hp: -.08, xp: .4 }] }] },
  { text: '“I found your allowance under the couch. Do you want it now, or should I save it for you?”', opts: [
    { t: '“Now, please”', out: [{ say: 'Coins fall out of the phone. You decide not to think about it.', gold: 20 }] },
    { t: '“Save it”', out: [{ say: '“I’m so proud of you.” A box falls out of the phone instead. It is much harder to not think about that.', box: 'silver' }] }] },
  { text: '“I’m at the store. Do you need anything?”', opts: [
    { t: '“A weapon”', out: [{ say: '“They only had the big one.” Something heavy lands next to you with the price tag still on.', item: 'gear' }] },
    { t: '“Something weird”', out: [{ say: '“How weird?” You say pretty weird. She understands completely.', item: 'odd' }] },
    { t: '“Just you, Mom”', out: [{ say: '“Oh, sweetie.” You are filled with a power older than the dungeon.', hp: 1, mp: 1 }] }] },
  { text: '“Is your pet behaving?”', opts: [
    { t: '“Yes”', out: [{ say: '“Let me talk to them.” There is a long, serious talk. Your pet hangs up a changed animal.', pet: 6 }] },
    { t: '“It ate a man”', out: [{ say: '“A whole one? With THAT tummy?” She sends medicine. It tastes like cherries and thunder.', hp: .5, pet: 2 }] }] },
  { text: '“You sound tired. Are you tired?”', opts: [
    { t: '“No”', out: [{ say: '“Your voice went up at the end.” She is right. She is always right. You sit down for a minute.', hp: .5 }] },
    { t: '“I’ve been fighting for my life”', out: [{ say: '“That’s wonderful, honey. Are you standing up straight?” You are now. You feel taller, and harder to kill.', xp: .25, mp: 1 }] }] },
];
export const MEANCALL = { text: '“I just got off the phone with {who}. Would you like to tell me what happened, or should I tell you?”', opts: [
  { t: '“I’m sorry”', out: [{ say: '“I know you are. Say it to them.” You leave some gold on a ledge. You feel lighter, in both ways.', gold: -15, sorry: 1 }] },
  { t: '“They started it”', out: [{ say: '“Mm-hm.” You have never been so frightened, and you live in a dungeon now.', hp: -.1 }] }] };

/* ---------- a surprise rule for each floor ---------- */
export const TWISTS = {
  wet: ['The Floor Is Wet', 'Everybody slips. You and the monsters both dodge a lot more.'],
  payday: ['Payday', 'Everyone just got paid. Double gold, but they are 10% stronger with pride.'],
  shrink: ['Somebody Used Hot Water', 'Everything shrank. Monsters have 25% less health and a chip on their tiny shoulders: 12% more attack.'],
  pets: ['Bring Your Pet to Work Day', 'Your pet’s meter fills twice as fast.'],
  juice: ['Juice Spill', 'It is everywhere. Skills cost 2 less.'],
  sale: ['Everything Must Go', 'The shop is 40% off. The shopkeeper will not say why.'],
  party: ['Static Cling', 'The air is crackling. All damage is 20% higher, both ways.'],
  restless: ['Too Much Coffee', 'Nobody on this floor is asleep. 40% more XP.'],
  polite: ['Everyone Is Polite Today', 'No ambushes, and anything you say in a fight goes over well.'],
  lost: ['Moving Day', 'People left their things everywhere. Two extra chests.'],
};

/* ---------- the voice in the ceiling ---------- */
export const INTERCOM = {
  zap: ['That’s not allowed. Is that allowed? We’re checking.', 'We’d like everyone to know that we paid for that monster.'],
  slip: ['Clean-up on every aisle.', 'There was a SIGN. There was a sign RIGHT THERE.', 'And that’s why we have the wet floor meeting.'],
  low: ['Our visitor is leaking. Clean-up in the hallway, please.', 'You’re at “technically fine.” Would you like a pamphlet?', 'We have started a small betting pool. Please don’t look at the odds.'],
  big: ['Oh! Oh, that was unnecessary. Do it again.', 'The review board has asked us to describe that hit. We wrote “ow.”'],
  flee: ['And there they go. Lovely running form.', 'Bravely, tactically, and at top speed.'],
  friend: ['You made a friend. We didn’t know that was allowed. We’re checking.', 'Violence was RIGHT THERE.'],
  npc: ['That was a person with a small business.', 'The Better Business Bureau has been notified. It’s just one man. He’s sad now.'],
  room: ['You weren’t supposed to find that. Nobody move. Act normal.', 'That’s a load-bearing secret.'],
  trick: ['That’s NOT how you beat that one. We had a whole fight planned.', 'Somebody read ahead.'],
  wait: ['Still there? We’re also still here. Hum with us.', 'You’re standing in a dungeon, waiting. We respect it.'],
  shrug: ['Bold. Useless, but bold.', 'Have you tried licking it? Don’t lick it.'],
  grow: ['You made it stronger. On purpose? We can’t tell with you.', 'Interesting tactic. We’re calling it “worse.”'],
  curse: ['That item is cursed. It looks great on you.', 'You read the word “cursed” and put it on anyway. This is why we watch.'],
  hard: ['The scary stairs. Nobody takes the scary stairs. We’ve not even dusted.', 'We’d like it noted that you were offered normal stairs.'],
};

/* ---------- the sock drawer: things you keep between runs ---------- */
export const DRAWER = {
  lunch: { name: 'Packed Lunch', cost: 5, desc: 'Start with a burrito from Mom.' },
  coins: { name: 'Jar of Quarters', cost: 8, desc: 'Start with 40 extra gold.' },
  odd: { name: 'Junk Drawer', cost: 10, desc: 'Start with two random odd items.' },
  sheet: { name: 'Costume: Bedsheet Ghost', cost: 12, desc: 'A new class. Hard to hit, and very rude about it.', cls: 'ghost' },
  bot: { name: 'Costume: Cardboard Robot', cost: 18, desc: 'A new class. Sturdy, loud, and running low on tape.', cls: 'robot' },
  vac: { name: 'Pet: Dusty the Vacuum', cost: 24, desc: 'Is it a pet? It follows you, and it bites.', pet: 'vacuum' },
  quilt: { name: 'Sturdier Cots', cost: 28, desc: 'Every cot survives two naps.' },
  note: { name: 'Note From Mom', cost: 35, desc: 'Once per run, survive a hit that should have ended it.' },
};
