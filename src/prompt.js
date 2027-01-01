// The instruction on the screen: what to press, how, and why, at the moment it is needed (Dec 23, Shawon: "there should be hints that what to
// press and how to press"; the only instruction used to be the tiny text at the top left).
// Missions do not draw anything. They set, on every frame it applies:
//   window._handsWant = label  a hold on E (its own button on a phone)      -> HOLD
//   window._shoutP / _watch    a shout, or a ring by the map with a label   -> ASK, by that label
//   window._ask = id           anything else: 'ashore', 'lampon', 'slow'... -> ASK
// A new action only needs a line here.
import { RING } from './touch.js?v=353';

// label: [why, always?]  always = the mission cannot go on without it, so the instruction stays until it is done
const HOLD = {
  // Mission 11: the wounded tiger
  'Show it': ['to point at the tiger, so the guard can aim. Let go when it looks up', 1],
  // Mission 23
  'Cut free': ['to cut the rope and go back for Dukhe', 1],
  'Throw honey': ['to throw a honey jar overboard. A light boat is faster'],
  Firewood: ['to pick up the firewood Dukhe dropped', 1],
  Brand: ['to wave the burning brand at the tiger'],
  Sound: ['to lower the pole and feel what lies on the bottom', 1], 'Hold him': ['to hold back his staff. The snake must not be struck', 1], Lotus: ['to lift the lotus from the water', 1], // Mission 25
  Load: ['to load the golpata onto the boat', 1],
  Pull: ['to pull the rope and free the deer', 1],
  Torch: ['to shine the torch, so the guard can read their number'],
  'Lie low': ['to lie low, so they don’t see you'],
  Call: ['to call Kashem’s name and hear where he is'],
  Rope: ['to throw Kashem the rope and pull him in', 1],
  Lamp: ['to light a clay lamp for Bonbibi'],
  Untie: ['to untie Jamal', 1],
  Cut: ['to cut the jeles loose', 1],
  Haul: ['to pull the crab trap up', 1],
  Cloth: ['to cool her fever with the wet cloth'],
  Dart: ['to help the guard load the dart'],
  Gamcha: ['to lay the wet gamcha over the tiger’s eyes'],
  Basket: ['to lift the basket onto your head', 1],
  Net: ['to pull the net in with them', 1],
  Point: ['to point at the red flags on the beach', 1],
  Throw: ['to throw them the tow rope', 1],
  Aboard: ['to help them into the boat', 1],
  'Give rope': ['to hand them the rope of their own boat', 1],
  Pull: ['to pull with both hands', 1],
  Things: ['to lift their things into the boat too, if the crack leaves you time'],
  'Pull up': ['to pull them out of the river', 1],
  Goat: ['to lift the goat onto your shoulders', 1],
  Help: ['to help the grandfather up', 1],
  'Haul in': ['to pull him out of the oil', 1],
  'Take aboard': ['to take the sareng into the boat', 1],
  'Tie net': ['to tie the net to the bamboo post', 1],
  'Tie off': ['to tie the net fast to this post', 1],
  'Pull in': ['to pull the empty boat alongside', 1],
  Tie: ['to tie a strip of gamcha to the tree', 1],
  'Beat it off': ['to beat the hands off the boat', 1],
  'Take his hand': ['to take this man home'],
  Duck: ['to duck under the branch'],
  Fold: ['to fold the map away. It is wrong tonight'],
  Fare: ['to ask him for the fare'],
  Rice: ['to throw the puffed rice on the river, and see where the tide takes it'],
  Steady: ['to hold the boat steady while the old tiger rests', 1],
  Loosen: ['to loosen the wire. Let go when the tiger pulls', 1],
  Hang: ['to hang the scroll at the thaan', 1],
  Light: ['to light the lamp at the thaan', 1],
  // Mission 30: the salt boat
  Fan: ['to fan the fire. Let go when a lantern comes near'],
  'Load salt': ['to carry the salt baskets aboard', 1],
  Cover: ['to lay golpata over the salt', 1],
  Scoop: ['to scoop the water out before it melts the salt'],
  'Under leaves': ['to lie under the leaves, so they look past you'],
  Rinse: ['to wash the salt taste out of the boat', 1],
  Overboard: ['to throw a basket away and go faster'],
  Share: ['to fill their bowls with salt', 1],
  'Cut rope': ['to cut Goda’s rope', 1],
  Light: ['to light the lamp'],
  Drum: ['to beat the drum, so that they hear it', 1],
  Leaves: ['to pull the leaves shut. Let go when the light has gone: your arms tire'],
  'Cut cane': ['to cut the cane from the captives’ hands', 1],
  Clear: ['to cut the dry brush away', 1],
  'Close now': ['to close the gap now. The deer are still inside!'],
  Fill: ['to fill the kolshi with river water', 1],
  Pour: ['to pour the water on the fire', 1],
  Douse: ['to throw water on the burning boat', 1],
  Tune: ['to turn the dial. Let go, and it turns back', 1],
  Hide: ['to lay a mine in the boat and cover it with fish', 1],
  'Pull him in': ['to pull him over the side', 1],
  // Mission 29: the temple in the forest
  Knock: ['to knock on the ground with your oar. Brick rings, mud is dull', 1],
  Rap: ['to knock on the wall and hear if it is hollow', 1],
  'Pull bricks': ['to pull the bricks out. Let go the moment she growls', 1],
  Wick: ['to light the wick of the clay lamp', 1],
  Bail: ['to scoop the rainwater out of the boat']
};
// id: { k: key(s), how, t: how on a phone, why, hi: urgent (red, always shown), on: always shown }
const ASK = {
  // Mission 11: the wounded tiger
  stalk11: { k: 'W', how: 'Walk: hold W', t: 'Push the stick halfway', why: 'to get closer while its head is down' },
  freeze11: { k: '✋', how: 'Let go of W', t: 'Hands off the stick', why: 'and stand still until its head is down again', hi: 1 },
  letgo11: { k: 'E', how: 'Let go of E', t: 'Let go', why: 'until its head is down again', hi: 1 },
  'Face it!': { k: 'A D', how: 'Turn to it with A or D', t: 'Turn to face it', why: 'never show a tiger your back', hi: 1 },
  warn11: { k: 'H', how: 'Press H', t: 'Tap Shout', why: 'and the guard orders them to stop. It slows them for a while', hi: 1 },
  poach11: { k: 'Shift', how: 'Hold Shift', t: 'Hold Engine', why: 'to get away from the poachers', hi: 1 },
  brand23: { k: 'E', how: 'Hold E', t: 'Hold Brand', why: 'to wave the fire at him before he jumps', hi: 1 },
  left23: { k: 'A', how: 'Turn left: hold A', t: 'Push the stick left', why: 'to face the tiger', hi: 1 },
  right23: { k: 'D', how: 'Turn right: hold D', t: 'Push the stick right', why: 'to face the tiger', hi: 1 },
  'Call Bonbibi': { k: 'H', how: 'Press H, three times', t: 'Tap Shout, three times', why: 'to call Bonbibi', on: 1 },
  log23A: { k: 'A', how: 'Steer left: hold A', t: 'Push the stick left', why: 'to swing past the floating trunk', hi: 1 },
  log23D: { k: 'D', how: 'Steer right: hold D', t: 'Push the stick right', why: 'to swing past the floating trunk', hi: 1 },
  // Mission 25: the merchant's ships
  bell25: { k: '✋', how: 'Let go of the oar', t: 'Hands off the stick', why: 'and listen. The ship’s bell still rings under the water', on: 1 },
  'Snake crossing': { k: '✋', how: 'Stand still', t: 'Hands off the stick', why: 'and let the snake cross. It strikes only at moving feet', hi: 1 },
  tide25: { k: 'Shift', how: 'Hold W and Shift', t: 'Push the stick all the way', why: 'to run to the boat before the tide covers the sand', hi: 1 },
  'Shout!': { k: 'H', how: 'Press H', t: 'Tap Shout', why: 'to scare the tiger off', hi: 1 },
  Speak: { k: 'H', how: 'Face the men, press H', t: 'Face the men, tap Shout', why: 'to send them back behind the line', hi: 1 },
  Warn: { k: 'H', how: 'Press H', t: 'Tap Shout', why: 'to shout the storm warning to them', hi: 1 },
  row27: { k: 'W', how: 'Row: press W', t: 'Row: push the stick', why: 'to get away from the gunboat', hi: 1 },
  // Mission 17: the calls in the night
  signs17: { k: '1–5', how: 'Press 1 to 5 to test them', t: 'Tap a sign to test them', why: 'She can copy one sign, never all of them', on: 1 },
  signs17b: { k: 'E', how: 'Walk to the man you trust', t: 'Walk to the man you trust', why: 'and take his hand. Or test them once more' },
  heat: { k: 'S', how: 'Too hot! Step back: S', t: 'Too hot! Step back', why: 'the fire is right in front of you', hi: 1 },
  standback: { k: 'S', how: 'Walk back from the path', t: 'Walk back from the path', why: 'the deer will not come out while you stand there', hi: 1 },
  'Don’t follow it': { k: 'S', how: 'Let go of W', t: 'Let go of the stick', why: 'to let the light pass. It leads boats aground', hi: 1 },
  'Let it pass': { k: '✋', how: 'Hold still', t: 'Hands off the stick', why: 'to let the light pass you by' },
  'Hold still': { k: '✋', how: 'Let go of every key', t: 'Hands off the screen', why: 'to stand still until it is gone', hi: 1 },
  'Sit still': { k: '✋', how: 'Don’t touch the oars', t: 'Hands off the stick', why: 'to stay unseen until it rows on', on: 1 },
  'Let the boat drift': { k: 'S', how: 'Let go of W', t: 'Let go of the stick', why: 'to sit still in the dark', on: 1 },
  run17: { k: 'Shift', how: 'Hold W and Shift', t: 'Push the stick all the way', why: 'to run to the boat. She is right behind you', hi: 1 },
  ahead17: { k: 'W', how: 'Look ahead and run', t: 'Look ahead and run', why: 'she is faster while you look at her', hi: 1 },
  twin: { k: 'L', how: 'Press L', t: 'Tap Lantern', why: 'to put the lantern out, then sit still', on: 1 },
  'Rope too tight': { k: 'S', how: 'Let go of W', t: 'Let go of the stick', why: 'to ease the rope before it snaps', hi: 1 },
  'Strike the water!': { k: 'W', how: 'Row hard: press W', t: 'Row hard: push the stick', why: 'to strike the water and scare the crocodile', hi: 1 },
  'Lantern out!': { k: 'L', how: 'Press L', t: 'Tap Lantern', why: 'to put the lantern out before they see you', hi: 1 },
  'Too close': { k: 'S', how: 'Hold S', t: 'Pull the stick back', why: 'to drop back, or the boat will see you', hi: 1 },
  'Falling behind': { k: 'W', how: 'Hold W', t: 'Push the stick', why: 'to row closer before you lose the boat', hi: 1 },
  'Get closer': { k: 'Shift', how: 'Hold Shift', t: 'Hold Engine', why: 'to catch up with their boat on the engine', hi: 1 },
  'Don’t run!': { k: 'W', how: 'Let go of Shift, hold only W', t: 'Push the stick only halfway', why: 'to walk: running makes the tiger charge', hi: 1 },
  'Keep walking!': { k: 'W', how: 'Hold W', t: 'Push the stick halfway', why: 'to keep walking to the boat', hi: 1 },
  'Tiger behind you': { k: 'W', how: 'Hold W, without Shift', t: 'Push the stick halfway', why: 'to walk calmly to the boat' },
  'Step back!': { k: 'S', how: 'Hold S', t: 'Pull the stick down', why: 'to step back slowly from the tiger', hi: 1 },
  'Go closer': { k: 'W', how: 'Hold W', t: 'Push the stick up', why: 'to bring the light closer to the tiger', hi: 1 },
  'Light on the tiger': { k: 'A D', how: 'Press A or D', t: 'Push the stick left or right', why: 'to turn the light onto the tiger', hi: 1 },
  Pugmarks: { k: 'W', how: 'Hold W, turn with A and D', t: 'Push the stick', why: 'to walk along the footprints' },
  'Run to the boat': { k: 'Shift', how: 'Hold W and Shift', t: 'Push the stick all the way', why: 'to run to the boat. They catch you only if you slow down', hi: 1 },
  rowaway: { k: 'W', how: 'Hold W', t: 'Push the stick', why: 'to row away. They can’t catch you while the boat keeps moving', hi: 1 },
  // Mission 20: the black river
  hail: { k: 'H', how: 'Press H', t: 'Tap Shout', why: 'to call out to the crew, then row toward the voice', on: 1 },
  sneak: { k: 'S', how: 'Row slowly: let go of W', t: 'Push the stick only a little', why: 'to slip past them. Noise frightens them', on: 1 },
  drive: { k: 'W', how: 'Row slowly behind them', t: 'Push the stick gently', why: 'They swim away from the boat, but not into the oil' },
  ashore: { k: 'F', how: 'Press F', t: 'Tap Ashore', why: 'to step out of the boat', on: 1 },
  board: { k: 'F', how: 'Press F', t: 'Tap Get in', why: 'to get into the boat', on: 1 },
  lampon: { k: 'L', how: 'Press L', t: 'Tap Lantern', why: 'to light the lantern again', on: 1 },
  lampchoice: { k: 'L', how: 'Press L', t: 'Tap Lantern', why: 'to sneak in dark and free Jamal, or row on and pay' },
  // Mission 12: the storm turns the boat, holds it back, or drops a tree across the way
  windA: { k: 'A', how: 'Hold A', t: 'Push the stick left', why: 'to steer against the whirlwind', hi: 1 },
  windD: { k: 'D', how: 'Hold D', t: 'Push the stick right', why: 'to steer against the whirlwind', hi: 1 },
  windW: { k: 'W', how: 'Keep rowing: hold W', t: 'Keep the stick pushed', why: 'to hold the boat against the wind', hi: 1 },
  treeA: { k: 'A', how: 'Steer left: hold A', t: 'Push the stick left', why: 'to go round the fallen tree', hi: 1 },
  treeD: { k: 'D', how: 'Steer right: hold D', t: 'Push the stick right', why: 'to go round the fallen tree', hi: 1 },
  // Mission 19: meet the great wave with the bow; call the boy
  bowA: { k: 'A', how: 'Turn left: hold A', t: 'Push the stick left', why: 'to meet the big wave with the bow', hi: 1 },
  bowD: { k: 'D', how: 'Turn right: hold D', t: 'Push the stick right', why: 'to meet the big wave with the bow', hi: 1 },
  bowW: { k: 'W', how: 'Straight at it: hold W', t: 'Keep the stick pushed up', why: 'to ride over the wave', hi: 1 },
  Ratna: { k: 'H', how: 'Press H', t: 'Tap Shout', why: 'to call Ratna, then look where she answers', on: 1 },
  beat: { k: 'Space', how: 'Press Space on the drum beat', t: 'Tap Row! on the drum beat', why: 'when a red mark reaches the circle', on: 1 },
  // Mission 26: Gazi's tigers
  'Let them cross': { k: 'S', how: 'Hold S and wait', t: 'Pull the stick back and wait', why: 'to let the tigers swim past. Don’t touch them' },
  'Engine off!': { k: 'Shift', how: 'Let go of Shift', t: 'Let go of Engine', why: 'to stop the engine. The noise frightens the tigers', hi: 1 },
  'It comes from behind': { k: 'A D', how: 'Turn round with A or D', t: 'Push the stick left or right', why: 'to look the tiger in the eyes. Then it stops', hi: 1 },
  'Eye to eye': { k: '✋', how: 'Keep looking at it', t: 'Hands off the stick', why: 'until it gives ground. Then walk on' },
  'Let go!': { k: 'E', how: 'Let go of E', t: 'Take your finger off', why: 'until the tiger lies still again', hi: 1 },
  stop18: { k: '✋', how: 'Let go of the oar', t: 'Hands off the stick', why: 'and wait. Still water shows the true stars', on: 1 },
  fire30: { k: '✋', how: 'Let go of E', t: 'Lift your thumb', why: 'to let the fire sink before the guards see its glow', hi: 1 },
  // Mission 24: Behula's raft
  snake24: { k: 'W', how: 'Row between the snake and the raft', t: 'Row between the snake and the raft', why: 'your lantern turns it away' },
  rope24: { k: 'W', how: 'Row up to the rope', t: 'Row up to the rope', why: 'to cut it before they haul the raft in' },
  croc24: { k: 'W', how: 'Row between the crocodile and the raft', t: 'Row between the crocodile and the raft', why: 'to take the bite yourself' },
  windR24: { k: '→', how: 'Go to the right side of the raft', t: 'Go to the right side of the raft', why: 'and push it back from the bank' },
  windL24: { k: '←', how: 'Go to the left side of the raft', t: 'Go to the left side of the raft', why: 'and push it back from the bank' },
  // Mission 21: the falling bank
  'Row clear!': { k: 'W', how: 'Row away: hold W', t: 'Row away: push the stick', why: 'before the bank falls on the boat', hi: 1 },
  'Back off!': { k: 'S', how: 'Back off: hold S', t: 'Back off: pull the stick down', why: 'before the bank falls on the boat', hi: 1 },
  'Run!': { k: 'Shift', how: 'Hold W and Shift', t: 'Push the stick all the way', why: 'to run. The bank is falling behind you', hi: 1 },
  // Mission 28: the raiders' ship
  harmad: { k: 'W', how: 'Row: hold W', t: 'Push the stick', why: 'to get away. They are right behind you', hi: 1 },
  leaves: { k: 'E', how: 'Hold E', t: 'Hold Leaves', why: 'to keep the leaves shut while the light is on you', hi: 1 },
  rest28: { k: '✋', how: 'Let go of E', t: 'Let go', why: 'to rest your arms while it is dark', on: 1 },
  wait28: { k: '✋', how: 'Keep still', t: 'Keep still', why: 'and rest your arms. The light will come back' },
  dodge28: { k: 'A D', how: 'Turn: press A or D', t: 'Push the stick left or right', why: 'to get out of the red ring before the ball falls', hi: 1 },
  slow28: { k: 'S', how: 'Let go of W', t: 'Let go of the stick', why: 'to let them come closer, or they turn back', hi: 1 },
  // Mission 29: the tigress of the temple
  'Turn round!': { k: 'A D', how: 'Turn round: hold A or D', t: 'Push the stick towards her', why: 'to look at her. She only comes when your back is turned', hi: 1 },
  'Eyes on her': { k: '✋', how: 'Keep looking at her', t: 'Keep looking at her', why: 'until she goes. Don’t run', on: 1 },
  'Let go now!': { k: 'E', how: 'Let go of E', t: 'Let go of Pull bricks', why: 'and make no sound until she settles', hi: 1 },
  'She is listening': { k: '✋', how: 'Wait', t: 'Wait', why: 'until she settles. Then pull on', on: 1 },
  'Walk softly': { k: 'Shift', how: 'Let go of Shift', t: 'Push the stick only halfway', why: 'to walk softly. She hears you run', hi: 1 },
  'Too near her': { k: 'S', how: 'Hold S', t: 'Pull the stick back', why: 'to step back from her', hi: 1 },
  'Step back slowly': { k: 'S', how: 'Hold S', t: 'Pull the stick down', why: 'to back out of the west door, facing her', on: 1 },
  'Stand still!': { k: '✋', how: 'Let go of every key', t: 'Hands off the stick', why: 'she is growling. Don’t move until she stops', hi: 1 },
  'Face her!': { k: 'A D', how: 'Turn to her with A or D', t: 'Turn to face her', why: 'never show her your back', hi: 1 },
  slow: { k: 'S', how: 'Hold S', t: 'Pull the stick back', why: 'to slow the boat down', on: 1 }
};

// Dec 24 (Shawon: "The way instructions come now, disturbs the view"): the whole sentence is read once, READ seconds, then only the key and a word or two stay;
// the same moment later in the mission starts short. While he holds the key only the ring and its number are left (on a phone the button shows both by itself).
const READ = 6;
const SHOW = 9, REST = 18; // an instruction that can wait shows for 9 s, then rests 18 s, until the player has done it once
export function createPrompt({ touch }) {
  const el = document.createElement('div'); el.id = 'prompt'; el.setAttribute('role', 'status');
  el.innerHTML = '<div class="k">' + RING + '<b></b></div><p><strong></strong><span></span></p>'; document.body.appendChild(el);
  const kk = el.querySelector('.k'), key = el.querySelector('b'), how = el.querySelector('strong'), why = el.querySelector('span'), put = (e, s) => { if (e.textContent !== s) e.textContent = s; };
  let done = new Set(), cur = '', t = 0, rd = 0, used = 0, gone = 9, was = '';
  const read = new Set(); // instructions already read once in this mission
  try { done = new Set(JSON.parse(sessionStorage.getItem('majhi-knows') || '[]')); } catch (e) {} // the map reloads in the middle of a mission
  const learnt = id => { if (done.has(id)) return; done.add(id); try { sessionStorage.setItem('majhi-knows', JSON.stringify([...done])); } catch (e) {} };
  // s: { quest, want, held, ring: { v, txt, hi, full } | null, ask, first: the ask beats any hold, count, off }
  return function tick(dt, s) { if (s.want === 'Row!') s.want = ''; /* tapped on the beat, never held */ const T = touch(), A0 = ASK[s.ask], ask1 = A0 && (!s.want || s.first || (!s.held && !(s.ring && (s.ring.hi || s.ring.full)) && (A0.hi || A0.on))), id = s.off ? '' : ask1 ? s.ask : s.want ? 'h:' + s.want : '' /* an ask the mission needs beats a hold that can wait */, kn = (s.quest || '') + '/' + id;
    if (!id) { gone += dt; if (gone > 0.3) { el.classList.remove('on'); if (gone > 1.5) cur = ''; } return; }
    gone = 0; if (id !== cur) { cur = id; t = 0; used = 0; rd = read.has(kn) || done.has(kn) ? READ : 0; } t += dt;
    const H = !ask1 ? HOLD[s.want] || ['', 1] : null, A = H ? null : ASK[id]; if (!H && !A) { el.classList.remove('on'); return; }
    const r = s.ring, hi = !!(r && r.hi) || !!(A && A.hi);
    if (H && s.held) { used += dt; if (used > 1) learnt(kn); }
    const wait = t % (SHOW + REST) < SHOW; let on = H ? H[1] || hi || s.held || (r && r.full) || (!done.has(kn) && wait) : hi || A.on || t < SHOW;
    const full = !!(r && r.full), hold = !!(H && s.held && !full), low = hold && /^(Lie low|Under leaves)$/.test(s.want);
    if (T && H && (s.held || full || (rd > READ && !hi))) on = false; // on a phone the lit button already says it
    el.classList.toggle('on', !!on); if (!on) return;
    if ((rd += dt) > READ) read.add(kn); const short = rd > READ; el.classList.toggle('hi', hi && !full); el.classList.toggle('full', full); el.classList.toggle('press', !s.held && !full);
    const cap = H ? 'E' : A.k, num = !T && r && (s.held || full) && r.txt; kk.classList.toggle('rg', !!r && !T); kk.classList.toggle('wide', cap.length > 1 && !num);
    kk.hidden = T; el.style.setProperty('--p', r ? Math.max(0, Math.min(1, r.v)).toFixed(3) : 0); put(key, num || cap);
    put(how, H ? (full ? 'Done' : hold ? (low ? 'Lying flat' : r ? '' : 'Keep holding') : T ? 'Hold ' + s.want : 'Hold E' + (short ? ' · ' + s.want : '')) : T ? A.t : A.how);
    put(why, low ? 'let go to get up' : full || (hold && r) ? '' : short ? s.count || '' : (H ? H[0] : A.why) + (s.count ? ' · ' + s.count : '')); };
}
