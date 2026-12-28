/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
// Words. Spoilers live here and in docs/STORY-SPOILERS.md. Nobody explains, nobody congratulates.
export const PLACE = { crane: 'The crane', wheel: 'The lantern wheel', line: 'The line', wave: 'The slip', runner: 'The seawall' };
export const OPENING = ['The crossing takes forty minutes.', 'It rains for all of them.'];
export const HELD = {
  pell: ['A man writing in a ledger. The nib is touching the paper. The ink has not decided to be a dot yet.'],
  ansel: ['He is reaching for the wheel. His hand is still a little way off it.'],
  ines: ['Her whole weight is on the rope. She is halfway through a word.'],
  runner: ['Running. Both feet nearly off the ground.', 'You cannot see the face from here.'],
  pair: ['She has just said something. He has just heard it.'], fisher: ['A line going straight down into water like green glass.'],
  dog: ['A dog, listening to something. One ear up. It has not finished turning round.'],
  child: ['Both hands up. There is a raindrop exactly between them.'], late: ['Someone in a hurry. It is not going well.'],
};
export const TALK = {
  crane: [['pell', 'And down she comes. Eleven fifty-one, hook descending, rain moderate.'], ['pell', 'Hm.'], ['pell', "I've written that line already. That's my hand. That's the same ink."], ['pell', 'You came off the ferry just now? Only I have you down here. Arrived. Twice.'], ['pell', "Never mind. The clerk before me couldn't be trusted with a date."]],
  wheel: [['ansel', "There she goes. Nineteen years I've hung that lamp by feel."], ['ansel', "You've got your collar up again."], ['ansel', 'Eat something, at least. No? Suit yourself.'], ['ansel', "If you're going along the wall, the far lamps are lit. I did those first tonight. Couldn't tell you why I did those first."]],
  line: [['ines', 'Got you. Got you, got you, I have got you...'], ['ines', "It's only the boat."], ['ines', "Don't look in it like that. It's a boat. There's nothing in it."], ['ines', 'There was a lamp on that hook when it went out.'], ['ines', 'Ask me something else.']],
  wave: [['', 'The dog looks at the water, and then at you, as if you were late.'], ['', 'There is a tag on the red collar. It says COMMA.']],
  runner: [['', 'Twenty-five point six seconds. There is no quicker way. You could prove it to anyone.'], ['', 'The runner does not move.'], ['', 'There is a notebook under their arm. Red cover. One corner is torn off, low on the right.'], ['', 'You look at yours.']],
};
export const AFTER = {
  pell: [["Clock moves whenever you put something right. I've been timing it. It covers half of what's left, every time.", "That's a very honest way of never getting there."], ['Rain, moderate. Rain, moderate. Then a gap. Then rain, moderate. I do not like the gap.'], ["If you go up the tower, someone keeps a log there. It isn't me."]],
  ansel: [['Wheel does the work. All I ever did was know when to stop turning.'], ["People think it's highest at the end of the turn. It's only sometimes highest at the end of the turn."], ['Mind the wall. It is longer than it looks and shorter than you want.']],
  ines: [["It came in faster than I was pulling. It always does that at the end. Don't know why that should upset me."], ["I'll leave it tied. In case."], ['...']],
  pair: [['"...and I said, if this rain ever stops, I will."', '"Did it stop?"'], ['"It stopped for quite a while, I thought."']],
  fisher: [['Shh.', "Something's about to bite. It has been about to bite for a very long time."]],
  child: [['I had one! It was just sitting there! I had it!', 'Do it again. Make it stop again.']],
  late: [["What time is it? Not midnight? Then I'm not late.", 'I have never once in my life been this not late.']],
  dog: [['The dog leans on your leg. It is a very specific weight.'], ['The dog has opinions about where you should go next.'], ['One ear up. One ear undecided.']],
};
export const WATCHLOG = ['First watch. Nothing moved. I wrote it down anyway.', 'Second watch. You can tell held rain from falling rain by the sound of your own coat.', "Third watch. The hands don't stop. They only take smaller steps. I was relieved, and I did not like being relieved.", 'If you are reading these in order, you will have started to know the handwriting. Put this back where you found it.'];
export const EDGE = { stairs: 'The stairs go up a little way, in chalk, and then they are only the idea of stairs.', causeway: 'Past here the wall is a drawing of a wall.', gate: 'Somebody has marked out a gate and not come back.' };
export const EDGE_NOTE = 'Not drawn yet. This part of Morrow is still being made.';
// Conversations that happen once, in order, when their time comes. After them, a person falls back to AFTER.
// `if` reads S (see app.state in main.js). A line may be [who, text] or { ask: key, opts: [[choice, value, lines]] }.
const done = S => S.end, not = S => !S.end;
export const SCENES = {
  pell: [
    { id: 'p-boat', if: S => not(S) && S.has('line') && S.ropes > 0, say: [['pell', 'I have the boat adrift. Then I have the rope slack. Then I have neither of those, and the boat comes in as it should.'], ['pell', "All in the same minute, and all in ink. I'd be obliged if you'd make up your mind before I write it down."]] },
    { id: 'p-ferry', if: S => not(S) && S.n >= 2, say: [['pell', "Here's a thing. Late ferry, forty-one aboard. Turned back off the point, tied up safe. I have that entered."], ['pell', "It hasn't happened yet. It's on the next line down."], { ask: 'pell', opts: [['What turned it back?', 'asked', [['pell', 'A light. "Small light, low on the water." That is all I put.'], ['pell', 'I am usually more thorough.']]], ['Then they all got home.', 'home', [['pell', 'All forty-one. I counted them down the steps.'], ['pell', 'I seem to have counted twice. As if I thought there ought to be one more.']]]] }] },
    { id: 'p-watch', if: S => S.watches > 0, say: [['pell', "You stood a watch. It's in the book: relieved on time, no assistance."], ['pell', "I don't put how anybody did. Only that they were there. You would be surprised how few names there are."]] },
    { id: 'p-end', if: done, say: [['pell', "I've ruled a line under it. Neat one. First time I've got to the bottom of that page."], ['pell', 'You could put the pen down as well, you know. The book does not mind being closed.']] },
  ],
  ansel: [
    { id: 'a-know', if: S => not(S) && S.has('wheel'), say: [['ansel', "You've a way of standing. As if the ground was going to ask you something."], { ask: 'ansel', opts: [['You talk like you know me.', 'asked', [['ansel', "Know you? You held the ladder for me two winters. You were terrible at it. You kept looking at the lamp."], ['ansel', 'It was the other one who held it steady.']]], ['Say nothing.', 'quiet', [['ansel', "That's all right. You never were the one who talked."]]]] }] },
    { id: 'a-spare', if: S => not(S) && S.n >= 3, say: [['ansel', "I've a lamp over. I count them out and I count them back, and tonight I have carried one spare the whole length of the Quay."], ['ansel', "Can't put it down. Can't think who it's for."]] },
    { id: 'a-end', if: done, say: [['ansel', "A lamp wants looking at again after a day or two. It isn't that you lit it badly. It's only what lamps do."], ['ansel', 'And some nights you should leave them be and go to bed.']] },
    { id: 'a-white', if: S => S.white, say: [['ansel', 'That one has gone white. You came back to it, days after, and it was still in your hands.'], ['ansel', "I don't touch the white ones. They know what they're doing."]] },
  ],
  ines: [
    { id: 'i-fast', if: S => not(S) && S.has('line'), say: [['ines', 'You. You were working something out. About the rope.'], ['ines', 'Was it slow? You can say. I keep thinking I was slow.'], { ask: 'ines', opts: [['It came in faster than you were pulling.', 'faster', [['ines', "It can't have. I was the one pulling."], ['', 'She looks at the rope, and up at the ring, and back along the angle of it.'], ['ines', '...Oh.']]], ['One point three metres a second.', 'number', [['ines', 'I was pulling one point two. I count. I always count.'], ['ines', "That's more than I had to give it."]]]] }] },
    { id: 'i-hook', if: S => not(S) && S.n >= 3, say: [['ines', "She took the lamp because the point was dark and the ferry couldn't see it."], ['ines', "I said wait for the weather. She said the weather wasn't on the ferry."], ['ines', "I don't want to say her name to you. I think you should be the one."]] },
    { id: 'i-end', if: done, say: [['ines', "It's easier to look at with a light in it."], ['ines', 'I coiled the rope. Then I sat down. I had not sat down in a very long time.']] },
  ],
  pair: [{ id: 'r-end', if: done, say: [['pair', '"It\'s stopped."'], ['pair', '"So it has."'], ['pair', '"Then I will."']] }],
  fisher: [{ id: 'f-end', if: done, say: [['fisher', 'Got him. Beautiful thing. Long as my arm.'], ['fisher', "Put him back. He'd waited long enough."]] }],
  child: [{ id: 'c-end', if: done, say: [['child', 'I got one! A real one! It went all over my hand!'], ['child', "It's better when it's moving."]] }],
  late: [{ id: 'l-end', if: done, say: [['late', 'I got there. Nobody had started without me.'], ['late', 'I ran all that way being sure they would.']] }],
  dog: [{ id: 'd-end', if: done, say: [['', 'Wren named him. She said a comma is only where you stop for breath.'], ['', 'He puts his whole head in your hand.']] }],
};
export const HELD_END = { runner: ['You, mid-stride. Not there yet. Still trying.', 'It will keep until you want it.'] };
// The end of the Quay. It answers what the Quay asks. Nothing in it is a cliffhanger: see the story bible.
export const FINALE = S => [
  ['', 'Far out over the water, the thunder finally arrives.'],
  ['ansel', "I've a lamp spare. I've carried it all night."], ['ines', "There's a hook."],
  ['', 'He leans down and hangs it in the empty boat. It takes him a while. Nobody helps, and nobody hurries him.'], { do: 'lamp' },
  ['pell', 'The book wants an entry. I have started it a good many times.'],
  ['ines', "Put that it's Wren's boat. Put that it's in."], ['ines', 'Put that she rowed out to the point with a lamp, and the ferry saw it, and turned.'],
  ['pell', 'Forty-one aboard. All home.'],
  S.chose.ines ? ['ines', S.chose.ines === 'faster' ? "It came in faster than I was pulling. You told me that. The whole way in, it was faster than my hands." : 'One point three, and I was pulling one point two. I have been over it. There was no more rope to pull.'] : ['ines', 'I thought I was slow on the rope. I watched it just now. It came in faster than I was pulling, the whole way.'],
  ['ines', "So it wasn't my hands."],
  ['', 'They are all looking at you. They have been very patient.'],
  { ask: 'finale', opts: [
    ['She was my sister.', 'sister', [['ansel', 'She was. She held my ladder.'], ['ines', "There. That's it said."]]],
    ['I ran for her.', 'ran', [['ines', 'We know. We saw you go.'], ['ansel', 'The whole length of the wall. I never saw anybody run like it.']]],
    ['Say nothing.', 'quiet', [['ansel', "That'll do. That's plenty."]]]] },
  ['', 'Out on the seawall someone in your coat is still running, with your notebook under their arm.'],
  ['', 'You stopped the night there. You could not stand to see the next minute. That is all it ever was.'],
  ['ansel', "Nobody's going to make you. It'll keep. We're here either way."],
  ['ines', 'Sit with us, if you like. The boat is in.'],
  ['pell', "Wren's boat, in. Lamp lit. Rain..."], ['', 'He looks up for some time.'], ['pell', 'Rain, easing.'],
];
export const ENDCARD = 'The Quay, finished';
export const ENDNOTE = "That is this chapter's whole story. Nobody here is left waiting. Come back for practice when it is useful, and not otherwise.";
export const NAMES = { pell: 'Pell', ansel: 'Ansel', ines: 'Ines', pair: 'Two people', fisher: 'Fisher', child: 'A child', late: 'Someone late' };
export const LOOK = { pell: 'the man writing', ansel: 'the lamplighter', ines: 'the woman on the rope', runner: 'the runner', pair: 'the two under the umbrella', fisher: 'the fisher', child: 'the child', late: 'someone in a hurry', dog: 'the dog' };
