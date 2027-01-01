// People who behave like people (Dec 23, Shawon: "the characters stay stand still and don't interact with each other. Feels robotic").
// One layer over the clips of every cast member, in every mission. It gives each person
//   - somewhere to look: whoever is speaking, the one they are chatting with, the majhi coming in, or the river
//   - a chat: people who stand or sit near each other form a group, take turns talking, nod, laugh and use their hands
//   - small habits: breathing, shifting weight, hands on hips, folded arms, rubbing the chin, a salaam or a wave for the majhi
// Missions still say which clip plays and where a person stands. A mission can add f.userData.life = { role, focus, blind, still, act, body: false } on the figure:
//   role   'guard' salutes, 'mother' tends to `focus`, 'sick' is weak, 'bound' cannot use the hands, 'sleep' dozes, 'help' waves both arms, 'mob' is angry, 'pray' folds the hands
//   focus  () => Vector3 | null, what they mostly look at     blind  true: does not notice the player     act  a gesture to keep (a name from ACTS)
// All sums are done in the model's own space (it faces +z, its left is +x), so no world matrices have to be refreshed.
export function createLife({ THREE, boat, camera, cast }) {
  const V3 = THREE.Vector3, Q4 = THREE.Quaternion, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const _a = new V3(), _b = new V3(), _q = new Q4(), _r = new Q4(), _p = new Q4(), _w = new Q4(), UP = new V3(0, 1, 0), RIGHT = new V3(1, 0, 0), FWD = new V3(0, 0, 1);
  // a bone's rotation in the model's space
  const qOf = (b, g, out) => { out.copy(b.quaternion); for (let p = b.parent; p && p !== g; p = p.parent) out.premultiply(p.quaternion); return out; };
  const spin = (b, g, axis, ang) => { if (!b || Math.abs(ang) < 1e-4) return; qOf(b.parent, g, _p); if (b.parent === g) _p.identity(); _r.setFromAxisAngle(axis, ang); b.quaternion.premultiply(_p).premultiply(_r).premultiply(_p.invert()); };
  // turn a limb so that it points along dir, by weight w
  const FINGERS = new THREE.Vector3(0, 1, 0); // along the fingers of a hand bone
  const aim = (b, child, g, dir, w) => { if (!b || !child) return; qOf(b, g, _w); _a.copy(child.position).normalize().applyQuaternion(_w); _b.set(dir[0], dir[1], dir[2]).normalize(); _r.setFromUnitVectors(_a, _b); _w.premultiply(_r); if (b.parent === g) _p.identity(); else qOf(b.parent, g, _p); _w.premultiply(_p.invert()); b.quaternion.slerp(_w, w); };

  // the hand of a gesture (Dec 24, Shawon on the crab catcher's hand: "little better"): the forearm and wrist roll until the palm looks along dir, the wrist
  // comes in line with the forearm and the fingers open. Which side is the palm: the side the resting fingers curl to, and, for flat hands, the side the thumb tells
  const _f = new V3(), _t = new V3(), _n = new V3(), _c = new V3(), DIGIT = /Hand(Index|Middle|Ring|Pinky)[12]$/;
  const roll = (b, g, axis, ang) => { qOf(b.parent, g, _p); _r.setFromAxisAngle(axis, ang); b.quaternion.premultiply(_p).premultiply(_r).premultiply(_p.invert()); };
  const digits = (H, side) => H.userData.digits || (H.userData.digits = (() => { const o = { mid: null, thumb: null, all: [] }; H.traverse(b => { if (/HandMiddle1$/.test(b.name)) o.mid = b; else if (/HandThumb1$/.test(b.name)) o.thumb = b; if (DIGIT.test(b.name) && b.children[0]) o.all.push(b); }); if (!o.mid || !o.thumb) return o;
    const f = o.mid.position.clone().normalize(), t = o.thumb.position.clone().normalize(), n = new V3(); if (side === 'Right') n.crossVectors(t, f); else n.crossVectors(f, t); n.normalize().multiplyScalar(0.3);
    const q = new Q4(), d = new V3(); for (let b = o.mid; b.children[0]; b = b.children[0]) { q.multiply(b.quaternion); d.copy(b.children[0].position).normalize().applyQuaternion(q); n.add(d.addScaledVector(f, -d.dot(f))); } o.palm = n.normalize(); return o; })());
  const hand = (L, F, H, g, side, dir, w) => { const D = digits(H, side); if (!D.mid || !D.thumb) return; keep(L, H); for (const b of D.all) keep(L, b);
    qOf(F, g, _w); _c.copy(H.position).normalize().applyQuaternion(_w); aim(H, D.mid, g, [_c.x, _c.y, _c.z], w * 0.7); // the wrist in line
    qOf(H, g, _w); _n.copy(D.palm).applyQuaternion(_w); // where the palm looks now
    _t.set(dir[0], dir[1], dir[2]).addScaledVector(_c, -_c.dot(_t)); _n.addScaledVector(_c, -_c.dot(_n)); if (_t.lengthSq() > 0.02 && _n.lengthSq() > 0.02) { _t.normalize(); _n.normalize(); const an = clamp(Math.atan2(_f.crossVectors(_n, _t).dot(_c), _n.dot(_t)), -1.7, 1.7) * w; roll(F, g, _c, an * 0.55); roll(H, g, _c, an * 0.45); }
    for (const b of D.all) { _f.copy(b.children[0].position).normalize().applyQuaternion(b.quaternion); _t.copy(b.position).normalize(); _r.setFromUnitVectors(_f, _t); _q.identity().slerp(_r, 0.45 * w); b.quaternion.premultiply(_q); } };

  // a closed fist (Dec 31): an open hand shaken in the air is a greeting, not a threat
  const shut = (L, H, g, side, w) => { const D = digits(H, side); if (!D.mid || !D.thumb) return; const ax = new V3().crossVectors(_f.copy(D.mid.position).normalize(), D.palm).normalize().applyQuaternion(qOf(H, g, _w)); for (const b of D.all) { keep(L, b); spin(b, g, ax, 1.6 * w); } };

  // ---------- gestures. Each gives the right arm [upper, fore] and the left arm [upper, fore]; x is written for that arm's own side (+ = outward)
  const s = Math.sin;
  const ACTS = {
    hips: { R: () => [[0.72, -0.66, -0.12], [-0.72, -0.55, 0.3]], L: () => [[0.72, -0.66, -0.12], [-0.72, -0.55, 0.3]], hold: [4, 8] },
    hip: { R: () => [[0.72, -0.66, -0.12], [-0.72, -0.55, 0.3]], hold: [3, 7] },
    fold: { R: () => [[0.24, -0.88, 0.36], [-0.88, 0.1, 0.42]], L: () => [[0.24, -0.88, 0.3], [-0.86, 0.26, 0.5]], hold: [4, 8] },
    behind: { R: () => [[0.3, -0.9, -0.34], [-0.62, -0.62, -0.46]], L: () => [[0.3, -0.9, -0.34], [-0.62, -0.62, -0.42]], hold: [4, 8] },
    chin: { R: t => [[0.02, -0.8, 0.6], [-0.66, 0.74, 0.12 + 0.05 * s(t * 5)]], L: () => [[0.2, -0.86, 0.4], [-0.86, 0.12, 0.45]], hold: [3, 6] },
    neck: { R: t => [[0.8, 0.02, 0.3], [-0.8, 0.5 + 0.08 * s(t * 9), -0.5]], hold: [1.6, 2.6] }, // rubs the back of the neck
    brow: { R: () => [[0.74, 0.12, 0.6], [-0.72, 0.6, 0.12]], hold: [2.5, 4.5] }, // shades the eyes and looks out over the water
    chest: { palm: [0.1, -0.3, -1], R: () => [[0.3, -0.84, 0.42], [-0.74, 0.5, 0.42]], hold: [1.4, 2.4] },
    open: { palm: [-0.5, 0.85, 0.15], R: t => [[0.34, -0.8, 0.46], [0.2 + 0.18 * s(t * 3.1), 0.1 + 0.16 * s(t * 4.3), 0.95]], hold: [1.6, 3] },
    both: { palm: [-0.5, 0.85, 0.15], R: t => [[0.34, -0.78, 0.44], [0.16 + 0.2 * s(t * 2.7), 0.14 + 0.16 * s(t * 3.9), 0.92]], L: t => [[0.34, -0.78, 0.44], [0.16 + 0.2 * s(t * 2.7), 0.14 + 0.16 * s(t * 3.9 + 0.5), 0.92]], hold: [1.6, 3] },
    beat: { palm: [-0.95, 0.3, 0], R: t => [[0.28, -0.74, 0.56], [-0.1, 0.42 + 0.36 * s(t * 6.5), 0.86]], hold: [1.4, 2.4] },
    shrug: { palm: [-0.1, 0.95, 0.25], R: () => [[0.42, -0.86, 0.2], [0.5, 0.42, 0.72]], L: () => [[0.42, -0.86, 0.2], [0.5, 0.42, 0.72]], hold: [0.9, 1.4] },
    count: { palm: [-0.35, 0.7, -0.6], R: t => [[0.2, -0.76, 0.58], [-0.5, 0.36, 0.72]], L: t => [[0.2, -0.78, 0.56], [-0.42 + 0.1 * s(t * 5), 0.28 + 0.14 * s(t * 5), 0.8]], hold: [1.6, 2.6] },
    wave: { palm: [0, 0.1, 1], R: t => [[0.62, 0.5, 0.42], [0.1 + 0.45 * s(t * 7), 0.95, 0.12]], hold: [1.8, 2.6] },
    beckon: { palm: [-0.3, -0.9, 0.2], R: t => [[0.3, 0.05, 0.92], [-0.05, 0.5 + 0.5 * s(t * 5.5), 0.72]], hold: [2, 2.8] },
    salaam: { R: () => [[0.5, -0.12, 0.72], [-0.52, 0.84, -0.06]], hold: [1.0, 1.4], nod: 1 },
    salute: { R: () => [[0.86, 0.06, 0.42], [-0.8, 0.6, 0.02]], hold: [1.6, 2.2] },
    pray: { palm: [-1, 0, 0], R: () => [[0.26, -0.8, 0.46], [-0.52, 0.62, 0.56]], L: () => [[0.26, -0.8, 0.46], [-0.52, 0.62, 0.56]], hold: [4, 8] },
    plead: { palm: [-0.35, 0.92, 0], R: t => [[0.26, -0.55, 0.74], [-0.12, 0.3 + 0.12 * s(t * 4), 0.92]], L: t => [[0.26, -0.55, 0.74], [-0.12, 0.3 + 0.12 * s(t * 4), 0.92]], hold: [2, 3.4] },
    calm: { palm: [-0.15, -0.9, 0.4], R: t => [[0.34, -0.5, 0.78], [0.05, 0.12 + 0.3 * s(t * 4), 0.95]], L: t => [[0.34, -0.5, 0.78], [0.05, 0.12 + 0.3 * s(t * 4), 0.95]], hold: [2, 3.4] },
    help: { palm: [0, 0.1, 1], R: t => [[0.5, 0.8, 0.2], [0.05 + 0.5 * s(t * 6), 0.95, 0.1]], L: t => [[0.5, 0.8, 0.2], [0.05 - 0.5 * s(t * 6), 0.95, 0.1]], hold: [3, 5] },
    fist: { shut: 1, R: t => [[0.6, 0.35, 0.55], [-0.05, 0.92, 0.12 + 0.4 * s(t * 8)]], hold: [1.6, 2.8] },
    shock: { R: () => [[0.5, -0.62, 0.55], [-0.4, 0.9, 0.0]], L: () => [[0.5, -0.62, 0.55], [-0.4, 0.9, 0.0]], hold: [1.4, 2.4] },
    tend: { R: t => [[0.16, -0.62, 0.72], [-0.2, -0.34 + 0.1 * s(t * 1.8), 0.9]], hold: [3, 6] },
    hug: { R: () => [[0.18, -0.92, 0.3], [-0.92, 0.12, 0.34]], L: () => [[0.18, -0.92, 0.3], [-0.92, 0.02, 0.38]], hold: [4, 8] },
    give: { palm: [-0.5, 0.85, 0], R: (t, a) => { const k = Math.min(1, a / 1.1); return [[0.16, -0.95 + 0.4 * k, 0.4 + 0.5 * k], [-0.16, -0.5 + 0.55 * k, 0.8]]; }, L: (t, a) => { const k = Math.min(1, a / 1.1); return [[0.16, -0.95 + 0.4 * k, 0.4 + 0.5 * k], [-0.16, -0.5 + 0.55 * k, 0.8]]; }, hold: [1.3, 1.5] }, // hands a pot over
    point: { palm: [-0.85, -0.5, 0], point: 1, hold: [1.6, 2.8] },
    // small things people do while they wait
    wipe: { R: t => [[0.34, -0.42, 0.84], [-0.62, 0.72 + 0.1 * s(t * 6), 0.1 + 0.05 * s(t * 6)]], hold: [1.6, 2.6] }, // sweat off the face
    scratch: { R: t => [[0.86, 0.3, 0.3], [-0.72, 0.62 + 0.05 * s(t * 14), -0.2]], hold: [1.4, 2.4] }, // the head
    stretch: { R: (t, a) => { const k = Math.min(1, a / 1.2); return [[0.45, -0.7 + 1.55 * k, 0.35 - 0.2 * k], [-0.3 * k, 0.95, 0.1]]; }, L: (t, a) => { const k = Math.min(1, a / 1.2); return [[0.45, -0.7 + 1.55 * k, 0.35 - 0.2 * k], [-0.3 * k, 0.95, 0.1]]; }, hold: [2.2, 3], lean: -0.16 },
    rub: { R: t => [[0.2, -0.86, 0.42], [-0.6, 0.12 + 0.1 * s(t * 8), 0.78]], L: t => [[0.2, -0.86, 0.42], [-0.6, 0.12 - 0.1 * s(t * 8), 0.78]], hold: [2, 3.6] }, // the hands
    dust: { R: t => [[0.24, -0.95, 0.2], [-0.1, -0.85, 0.35 + 0.35 * s(t * 9)]], L: t => [[0.24, -0.95, 0.2], [-0.1, -0.85, 0.35 - 0.35 * s(t * 9)]], hold: [1.6, 2.6], lean: 0.3 }, // mud off the lungi
    peer: { R: () => [[0.42, -0.86, 0.28], [-0.2, -0.6, 0.77]], L: () => [[0.42, -0.86, 0.28], [-0.2, -0.6, 0.77]], hold: [2.4, 4], lean: 0.42 }, // bends down to look at something, hands to the knees
    shoulder: { R: t => [[0.12, -0.36, 0.92], [-0.86, 0.45 + 0.06 * s(t * 7), 0.2]], hold: [1.4, 2.4] }, // sets the gamcha right
    // Mission 27 (Jan 1 2027): a baby on the arm, her hand over his mouth, the radio on the lap, the glass at the eyes, the bottle, and the band
    cradle: { side: 1, palm: [-0.2, 0.9, 0.2], R: t => [[0.2, -0.95, 0.24], [-0.6, 0.0 + 0.03 * s(t * 1.7), 0.7]], L: t => [[0.26, -0.94, 0.2], [-0.45, 0.06 + 0.03 * s(t * 1.7), 0.86]], hold: [6, 9] },
    hush: { side: 1, palm: [-0.07, -0.59, -1], R: t => [[-0.17, 0.08, 1.14], [-1.09, 0.1 + 0.012 * s(t * 6), 1.03]], L: t => [[0.26, -0.94, 0.2], [-0.45, 0.06, 0.86]], hold: [6, 9] }, // her palm over the baby's mouth
    holdbox: { palm: [-0.9, 0.3, 0], R: () => [[0.22, -0.95, 0.24], [-0.24, 0.1, 0.96]], L: () => [[0.22, -0.95, 0.24], [-0.24, 0.1, 0.96]], hold: [6, 9] },
    binoc: { palm: [-0.9, 0.2, -0.3], R: () => [[0.62, -0.1, 0.78], [-0.62, 0.72, -0.1]], L: () => [[0.62, -0.1, 0.78], [-0.62, 0.72, -0.1]], hold: [6, 9] },
    bottle: { palm: [-1, 0.05, 0.1], R: t => [[0.34, -0.76, 0.5], [-0.24, 0.4 + 0.03 * s(t * 1.1), 0.86]], hold: [7, 12] }, // a bottle held up before the belly
    drink: { palm: [-0.09, -0.71, 0.51], R: (t, a) => { const k = Math.min(1, a / 0.7), m = (p, q) => p + (q - p) * k; return [[m(0.34, 0.29), m(-0.76, -0.23), m(0.5, 0.79)], [m(-0.24, -0.32), m(0.4, 0.62), m(0.86, -0.04)]]; }, hold: [2.4, 2.8], lean: -0.1 }, // the mouth of the bottle at his lips
    dhol: { palm: [-0.8, -0.5, 0], R: t => [[0.42, -0.84, 0.34], [-0.05 - 0.24 * Math.abs(s(t * 5.96)), -0.18, 0.95]], L: t => [[0.42, -0.84, 0.34], [-0.05 - 0.24 * Math.abs(s(t * 5.96 + 1.2)), -0.18, 0.95]], hold: [6, 9] },
    harmo: { palm: [0, -1, 0.1], R: t => [[0.2, -0.9, 0.4], [-0.1 + 0.16 * s(t * 2.3), -0.26 + 0.04 * s(t * 12), 0.95]], L: t => [[0.3, -0.9, 0.3], [-0.1, -0.3, 0.9 + 0.2 * s(t * 3.1)]], hold: [6, 9] },
    mandira: { palm: [-1, 0, 0], R: t => [[0.26, -0.84, 0.48], [-0.34 - 0.2 * Math.abs(s(t * 5.96)), 0.32, 0.86]], L: t => [[0.26, -0.84, 0.48], [-0.34 - 0.2 * Math.abs(s(t * 5.96)), 0.32, 0.86]], hold: [6, 9] },
    cower: { palm: [-0.5, -0.2, -0.9], R: t => [[0.5, 0.3 + 0.015 * s(t * 21), 0.8], [-0.62, 0.66 + 0.02 * s(t * 23), -0.42]], L: t => [[0.5, 0.3 + 0.015 * s(t * 19), 0.8], [-0.62, 0.66 + 0.02 * s(t * 22), -0.42]], hold: [20, 30] }, // shots overhead: both hands over the head, trembling (Mission 27)
    mg: { shut: true, palm: [-0.55, 0.1, 0.1], R: () => [[0.34, -0.9, -0.12], [-0.34, 0.42, 0.85]], L: () => [[-0.18, -0.55, 0.82], [-0.5, 0.22, 0.84]], hold: [20, 30], lean: 0.1 },
    aim: { palm: [-0.8, 0.3, 0], R: () => [[0.5, -0.72, 0.3], [-0.5, 0.5, 0.75]], L: () => [[0.1, -0.35, 0.92], [-0.3, 0.3, 0.92]], hold: [20, 30], lean: 0.12 },
  };
  const HABIT = ['hips', 'hip', 'fold', 'behind', 'chin', 'neck', 'brow', 'wipe', 'scratch', 'stretch', 'rub', 'dust', 'peer', 'shoulder', 'point'], HABIT_W = ['fold', 'hip', 'chin', 'hug', 'rub', 'wipe', 'dust', 'shoulder', 'point'], HABIT_SIT = ['chin', 'neck', 'brow', 'point', 'wipe', 'scratch', 'rub', 'shoulder'], TALK = ['open', 'both', 'beat', 'count', 'chest', 'shrug', 'open', 'both'], SPEAK = ['open', 'chest', 'both', 'open', 'count'];
  const FOE = ['point', 'fist', 'open', 'hip'], WOMEN = new Set(['hena', 'mom', 'sareew', 'nani', 'bride', 'behula', 'dancer', 'bonbibi', 'purple', 'rabeya', 'maroon', 'kurta', 'yellow', 'didima', 'shawlw', 'burqa', 'scarf', 'spicew']);

  const HUSH_NOT = new Set(['help', 'mother', 'sick', 'mob']);
  const state = R => R.life || (R.life = { yaw: 0, pit: 0, body: 0, want: 0, lookT: 0, tgt: null, sy: 0, sp: 0, act: null, aw: 0, at: 0, ae: 0, next: rnd(1, 6), nod: 0, nk: 0, ph: rnd(0, 20), px: 0, pz: 0, py: 0, still: 0, saved: [], met: 0, laugh: 0, hx: 0, hy: 0, hz: 0, on: false, step: 0, grp: null, mouth: 0 });
  // Dec 31 (Shawon: "The way Sardar nods head is weird"): it was two sharp dips of the head alone in half a second, like a bird. A nod is now one slow small dip, carried by the neck
  // and the head together, down a little quicker than up, no two of the same depth; a shake is a turn to one side and the other that starts and ends in the middle
  const NOD = 1.15, NO = 1.5, bow = L => { const u = 1 - L.nod / NOD, k = u < 0.4 ? u / 0.4 : (1 - u) / 0.6; return k * k * (3 - 2 * k) * L.nk; }, shake = L => { const u = 1 - L.no / NO; return s(u * Math.PI * 3) * s(u * Math.PI) * 0.13; };
  const nod = L => { if (L.nod > 0) return; L.nod = NOD; L.nk = rnd(0.075, 0.115); };
  const start = (R, name, o = {}) => { const L = state(R), A = ACTS[name]; if (!A || L.locked) return; L.auto = false; L.act = A; L.name = name; L.at = 0; L.ae = o.t || rnd(...A.hold); L.dir = o.dir || [rnd(-0.6, 0.6), rnd(0, 0.15), 1]; L.side = o.side || A.side || (Math.random() < 0.82 ? 1 : -1); if (A.L) L.side = 1; if (A.nod) nod(L); };
  const headAt = (R, out) => { const L = R.life; return out.set(L.hx, L.hy, L.hz); };
  const laden = R => R.g.parent.children.some(c => c !== R.g && c.visible && !c.isLight && !c.isSprite);
  const toLocal = (R, x, y, z) => { const e = R.g.matrixWorld.elements, L = R.life, dx = x - L.hx, dy = y - L.hy, dz = z - L.hz, k = 1 / (e[0] * e[0] + e[1] * e[1] + e[2] * e[2] || 1); return _a.set((dx * e[0] + dy * e[1] + dz * e[2]) * k, (dx * e[4] + dy * e[5] + dz * e[6]) * k, (dx * e[8] + dy * e[9] + dz * e[10]) * k); };

  // ---------- the pose, run inside the person's own mixer update: first take off what was added last time, then add it again over the new clip pose
  const undo = R => { const S = R.life && R.life.saved; if (S) while (S.length) { const o = S.pop(); o[0].quaternion.copy(o[1]); } };
  const keep = (L, b) => { if (b) L.saved.push([b, b.quaternion.clone()]); };
  const pose = (R, dt) => { const L = R.life; if (!L || !L.on) return; const b = R.bn, g = R.g, t = L.t;
    for (const n of ['Spine', 'Spine1', 'Spine2', 'Neck', 'Head']) keep(L, b[n]);
    // breathing and the weight going from one leg to the other
    const br = s(t * 1.5 + L.ph) * 0.014, sw = s(t * 0.31 + L.ph) * 0.022 + s(t * 0.83 + L.ph * 2) * 0.008;
    spin(b.Spine, g, FWD, L.quiet ? 0 : sw); spin(b.Spine1, g, RIGHT, br + L.lean); spin(b.Spine2, g, FWD, L.quiet ? 0 : -sw * 0.8);
    // laughing: the shoulders shake and the head goes back a little
    if (L.laugh > 0) { const k = Math.min(1, L.laugh * 2); spin(b.Spine2, g, RIGHT, (s(t * 17) * 0.03 - 0.05) * k); spin(b.Head, g, RIGHT, -0.12 * k); }
    spin(b.Spine2, g, UP, L.yaw * 0.2); spin(b.Neck, g, UP, L.yaw * 0.3); spin(b.Head, g, UP, L.yaw * 0.5);
    if (Math.abs(L.pit) > 1e-3 || L.nod > 0 || L.no > 0) { _b.set(Math.cos(L.yaw), 0, -s(L.yaw)); const ax = _b.clone(), d = L.nod > 0 ? bow(L) : 0; spin(b.Neck, g, ax, -L.pit * 0.4 + d * 0.4); spin(b.Head, g, ax, -L.pit * 0.6 + d * 0.6); if (L.no > 0) { const w = shake(L); spin(b.Neck, g, UP, w * 0.35); spin(b.Head, g, UP, w * 0.65); } }
    spin(b.Head, g, FWD, L.tilt);
    // small steps while the body turns
    if (L.step > 0.05 && !R.sitQ) { const u = s(L.sph) * 0.3 * L.step; for (const [U, D, k] of [[b.LeftUpLeg, b.LeftLeg, Math.max(0, u)], [b.RightUpLeg, b.RightLeg, Math.max(0, -u)]]) { keep(L, U); keep(L, D); spin(U, g, RIGHT, -k); spin(D, g, RIGHT, k * 1.7); } }
    if (L.act && L.aw > 0.002 && (!R.arms || L.one)) { const w = L.aw * L.aw * (3 - 2 * L.aw), A = L.act, arm = (sd, a) => { const x = sd === 'Right' ? -1 : 1, U = b[sd + 'Arm'], F = b[sd + 'ForeArm'], H = b[sd + 'Hand']; if (!U || !F || !H) return; keep(L, U); keep(L, F); aim(U, F, g, [a[0][0] * x, a[0][1], a[0][2]], w); aim(F, H, g, [a[1][0] * x, a[1][1], a[1][2]], w); if (A.palm) hand(L, F, H, g, sd, [A.palm[0] * x, A.palm[1], A.palm[2]], w); if (A.shut) shut(L, H, g, sd, w); };
      if (A.point) { const d = L.dir || [0.3, 0.05, 1], sd = L.one || (d[0] > 0 ? 'Left' : 'Right'), x = sd === 'Right' ? -1 : 1; arm(sd, [[d[0] * x + 0.08, d[1] - 0.1, d[2]], [d[0] * x, d[1] + 0.05 * s(t * 5), d[2]]]); }
      else if (L.one) arm(L.one, A.R(t, L.at)); // the other hand holds something
      else if (L.side > 0) { arm('Right', A.R(t, L.at)); A.L && arm('Left', A.L(t, L.at)); } else arm('Left', A.R(t, L.at)); } };

  // ---------- who is with whom. Looked at again twice a second
  let groups = [], gt = 0, near = [], time = 0; const maj = { maj: true, p: new V3(), on: false, look: null, talk: 0 };
  const together = () => { const F = near.filter(R => R.life.free), seen = new Set(), out = []; for (const R of F) { if (seen.has(R)) continue; const m = [R], q = [R]; seen.add(R); while (q.length && m.length < 5) { const A = q.pop(); for (const B of F) { if (seen.has(B) || m.length >= 5) continue; const d = Math.hypot(A.life.hx - B.life.hx, A.life.hz - B.life.hz); if (d < 2.3 && Math.abs(A.life.hy - B.life.hy) < 1.2 && A.life.blind === B.life.blind) { seen.add(B); m.push(B); q.push(B); } } }
      const L = R.life, aboard = maj.on && m.some(X => X.life.aboard); if (m.length > 1 || aboard) out.push(aboard ? [...m, maj] : m); }
    groups = out.map(m => { const o = groups.find(G => m.some(R => !R.maj && G.m.includes(R))); const G = o && !o.used ? o : { t: rnd(0, 2), who: null }; G.used = true; G.m = m; if (G.who && !m.includes(G.who)) { G.who = null; G.t = rnd(0.3, 1.5); } return G; });
    for (const R of near) R.life.grp = null; for (const G of groups) { G.used = false; for (const R of G.m) if (!R.maj) R.life.grp = G; } };
  const chat = (dt, scene) => { for (const G of groups) { G.t -= dt; if (scene || G.t > 0) continue; const able = G.m.filter(R => R.maj ? maj.free : !R.life.mute); if (!able.length) { G.t = 2; continue; }
      if (G.who) { const w = G.who; G.last = w; G.who = null; G.t = rnd(0.5, able.length > 1 ? 2.6 : 9); if (Math.random() < 0.3) for (const R of G.m) if (!R.maj && Math.random() < 0.7) R.life.laugh = rnd(0.8, 1.6); }
      else { const c = able.filter(R => R !== G.last), l = c.length ? c : able; let n = pick(l); if (n.maj && Math.random() < 0.6) n = pick(l); G.who = n; G.t = n.maj ? rnd(1.6, 3) : rnd(2.4, 6.5); if (!n.maj) n.life.next = 0; } } };

  // ---------- on the ground: feet go exactly on the soil, yard or planks as drawn; and whoever has nothing to do walks a few steps, looks around and comes back
  const _m = new THREE.Matrix4();
  const afloat = (R, f) => { for (let q = f; q; q = q.parent) { if (q === boat) return q; if (q.userData.hull || q.userData.hullOf) return q.userData.hullOf || q; for (const c of q.children) if (c.userData.hull) return c; if (!q.parent || q.parent.isScene) break; } return null; };
  const plant = (R, f, dt) => { const L = R.life, m = f.matrixWorld.elements, w = R.g.matrixWorld.elements; if ((L.ft = (L.ft || 0) - dt) < 0) { L.ft = 1.5; L.fl = afloat(R, f); }
    let t = 0; if (f.userData.stepping) { /* steps.js knows where the feet are */ } else if (!L.fl && !R.sitQ && window.standY) { const y = window.standY(w[12], w[14]), d = y - m[13]; if (d > 0 && d < 1.4 && window.deckY(w[12], w[14]) == null) t = d + 0.02; /* put down from far away, where the ground is drawn lower: nobody stays buried */ else if (d > (L.ox || L.oz ? -1.2 : -0.55) && d < (L.ox || L.oz ? 1.2 : 0.7)) t = d + 0.02; }
    else if (L.fl && L.fl !== boat && !R.sitQ) { const h = L.fl.matrixWorld, y = _a.set(m[12], m[13], m[14]).applyMatrix4(_m.copy(h).invert()).setY(L.fl.userData.floor ?? 0.2).applyMatrix4(h).y, d = y - m[13]; if (Math.abs(d) < 0.45) t = d + 0.02; } // on the boards of another boat (FLOOR_Y in main.js) if (R.sitQ && !L.gy) return; // the soles hang 2 cm under the model's zero
    const g = L.gy === undefined ? t : L.gy + (t - L.gy) * Math.min(1, dt * 10); R.g.position.y += (g - (L.gy || 0)) / (m[5] || 1); L.gy = g; };
  const shift = (R, x, z) => { const L = R.life; R.g.position.x += x - (L.ox || 0); R.g.position.z += z - (L.oz || 0); L.ox = x; L.oz = z; };
  // what stands in the way of a short walk: huts, stalls, benches, fires. Squares of 12 m are read from the scene once, as cells of 25 cm, a millisecond or so a frame
  const CH = 12, CELL = 0.25, CN = CH / CELL, grids = new Map(); let job = null; const va = new V3(), vb = new V3(), vc = new V3(), bs = new THREE.Sphere();
  const grid = (gx, gz) => { const key = gx + ',' + gz, G0 = grids.get(key), now = performance.now() / 1000; if ((!G0 || now - G0.t > 300) && !job) job = { key, x0: gx * CH, z0: gz * CH, a: new Uint8Array(CN * CN), list: null, m: 0, i: 0 }; return G0 ? G0.a : null; };
  const gather = (o, J) => { if (!o.visible || o.userData.real || o.userData.armR || o.isSkinnedMesh || o.isSprite || o.isPoints || o.isLight) return; for (const c of o.children) gather(c, J); if (!o.isMesh || o.isInstancedMesh || !o.geometry.attributes.position || (o.material && o.material.transparent)) return;
    const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); bs.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (Math.abs(bs.center.x - J.x0 - CH / 2) <= bs.radius + CH / 2 && Math.abs(bs.center.z - J.z0 - CH / 2) <= bs.radius + CH / 2) J.list.push(o); };
  const dig = () => { const J = job, end = performance.now() + 1.2; if (!J.list) { J.list = []; let top = boat; while (top.parent) top = top.parent; gather(top, J); return; } const { x0, z0, a } = J;
    const mark = (x, y, z) => { const i = Math.floor((x - x0) / CELL), j = Math.floor((z - z0) / CELL); if (i < 0 || j < 0 || i >= CN || j >= CN || a[j * CN + i]) return; const h = y - window.standY(x, z); if (h > 0.22 && h < 1.7) a[j * CN + i] = 1; };
    while (J.m < J.list.length) { const o = J.list[J.m], P = o.geometry.attributes.position, I = o.geometry.index, n = P ? I ? I.count : P.count : 0;
      for (let c = 0; J.i + 2 < n; J.i += 3) { if (++c % 64 === 0 && performance.now() > end) return; const i = J.i; va.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(o.matrixWorld); if (va.x < x0 - 6 || va.z < z0 - 6 || va.x > x0 + CH + 6 || va.z > z0 + CH + 6) continue; vb.fromBufferAttribute(P, I ? I.getX(i + 1) : i + 1).applyMatrix4(o.matrixWorld); vc.fromBufferAttribute(P, I ? I.getX(i + 2) : i + 2).applyMatrix4(o.matrixWorld);
        const m = Math.min(40, Math.max(1, Math.ceil(Math.max(va.distanceTo(vb), vb.distanceTo(vc), vc.distanceTo(va)) / 0.22))); for (let u = 0; u <= m; u++) for (let v = 0; u + v <= m; v++) { const p = u / m, q = v / m, r = 1 - p - q; mark(va.x * r + vb.x * p + vc.x * q, va.y * r + vb.y * p + vc.y * q, va.z * r + vb.z * p + vc.z * q); } }
      J.i = 0; J.m++; if (performance.now() > end) return; }
    grids.set(J.key, { t: performance.now() / 1000, a }); if (grids.size > 40) grids.delete(grids.keys().next().value); job = null; };
  const solidAt = (x, z) => { if (window._trunk && window._trunk(x, z, 0.3)) return true; if (window._solids && window._solids(x, z, 0.3)) return true; // a hand's breadth of room on every side
    for (const [ex, ez] of [[0, 0], [0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25]]) { const X = x + ex, Z = z + ez, gx = Math.floor(X / CH), gz = Math.floor(Z / CH), a = grid(gx, gz); if (!a || a[Math.floor((Z - gz * CH) / CELL) * CN + Math.floor((X - gx * CH) / CELL)]) return true; } return false; };
  const blocked = (x, z) => { const gx = Math.floor(x / CH), gz = Math.floor(z / CH), a = grid(gx, gz); return !!a && !!a[Math.floor((z - gz * CH) / CELL) * CN + Math.floor((x - gx * CH) / CELL)]; }; // for the bazar's walkers: false while unknown
  const spot = (R, f) => { const m = f.matrixWorld.elements, w = R.g.matrixWorld.elements, y0 = window.standY(w[12], w[14]), deck = window.deckY(w[12], w[14]) != null; if ((y0 < 0.45 && !deck) || Math.abs(w[13] - y0) > 0.15) return null; // not from a raised floor the ground knows nothing of
    for (let k = 0; k < 7; k++) { const a = rnd(0, 6.283), r = rnd(0.7, deck ? 1.1 : 1.9), x = s(a) * r, z = Math.cos(a) * r, wx = m[0] * x + m[8] * z + m[12], wz = m[2] * x + m[10] * z + m[14]; let ok = true;
      for (const u of [0.35, 0.7, 1, 1.25]) { const X = w[12] + (wx - w[12]) * u, Z = w[14] + (wz - w[14]) * u; if (Math.abs(window.standY(X, Z) - y0) > 0.22 || (window.deckY(X, Z) != null) !== deck || solidAt(X, Z)) { ok = false; break; } }
      if (ok) for (const o of near) { if (o === R) continue; const e = o.g.matrixWorld.elements, dx = wx - w[12], dz = wz - w[14], q = clamp(((e[12] - w[12]) * dx + (e[14] - w[14]) * dz) / (dx * dx + dz * dz || 1), 0, 1); if (Math.hypot(w[12] + dx * q - e[12], w[14] + dz * q - e[14]) < 0.75) { ok = false; break; } }
      // nor where someone stands when he comes home, nor where he is walking to: two of them used to end up inside each other
      if (ok) for (const o of near) { const p = o.g.parent; if (o === R || !p) continue; const h = p.matrixWorld.elements, G = o.life && o.life.go; if (Math.hypot(wx - h[12], wz - h[14]) < 0.75 || (G && Math.hypot(wx - (h[0] * G[0] + h[8] * G[1] + h[12]), wz - (h[2] * G[0] + h[10] * G[1] + h[14])) < 0.75)) { ok = false; break; } }
      if (ok) return [x, z]; } return null; };
  const stroll = (R, f, dt, env) => { const L = R.life, U = L.U, home = !L.ox && !L.oz, W = R.A.walking; if (home && !L.go && !L.can) return false;
    if (env.scene || !L.can) { if (!L.go && !home) L.go = [0, 0]; if (L.go) L.go = [0, 0]; }
    if (!L.go) { if ((L.rest = (L.rest ?? rnd(3, 16)) - dt) > 0 || env.scene || (L.grp && L.grp.who === R) || L.act) return false; L.rest = rnd(6, 17); L.go = home ? spot(R, f) : Math.random() < 0.7 ? [0, 0] : spot(R, f); if (!L.go) { L.rest = rnd(3, 8); return false; } }
    const dx = L.go[0] - (L.ox || 0), dz = L.go[1] - (L.oz || 0), d = Math.hypot(dx, dz), want = Math.atan2(dx, dz); if (d > 0.06) { const da = Math.atan2(s(want - L.body), Math.cos(want - L.body)), v = env.scene ? 1.5 : 0.85; L.body += clamp(da * 6, -4.2, 4.2) * dt; if (Math.abs(da) < 0.6) { const st = Math.min(d, v * dt); shift(R, L.ox + dx / d * st || dx / d * st, L.oz + dz / d * st || dz / d * st); }
      if (W && R.cur !== W && (!R.asked || R.asked === 'idle')) { const a = R.asked; R.chat = false; R.play('walking', 0.3); R.asked = a || 'idle'; W.timeScale = v * 0.95; } L.step += (0 - L.step) * Math.min(1, dt * 7); return true; }
    shift(R, L.go[0], L.go[1]); L.go = null; L.body = Math.atan2(s(L.body), Math.cos(L.body)); L.want = 0; if (W && R.cur === W) { W.timeScale = 1; R.redo(); } L.next = rnd(0.2, 1.5); L.sy = rnd(-0.6, 0.6); return false; };

  // ---------- one frame. env = { speaker (a figure, 'majhi' or null), scene (a scene is playing), majhi (Vector3 of the player's head), foot (on foot?), resting (the oar is still), spd }
  function tick(dt, env) { time += dt; const cp = camera.position; near = []; maj.p.copy(env.majhi); maj.on = !env.foot; maj.free = env.resting && !env.foot; maj.look = null;
    const spR = env.speaker && env.speaker !== 'majhi' && env.speaker.userData ? env.speaker.userData.real : null;
    for (const R of cast) { const L = state(R), f = R.g.parent, U = (f && f.userData.life) || {}, e = R.g.matrixWorld.elements, x = e[12], y = e[13], z = e[14], d = Math.hypot(x - cp.x, z - cp.z); L.t = (L.t || 0) + dt;
      { let v = !!f && !R.far && d < 110; for (let q = f; v && q; q = q.parent) if (!q.visible) v = false; if (v && e[5] > 0) plant(R, f, dt); }
      L.on = !R.far && !!f && !!R.bn.Head && !!R.bn.Spine2 && !U.still && d < 62 && e[5] / (Math.hypot(e[4], e[5], e[6]) || 1) > 0.9; if (L.on) for (let q = f; q; q = q.parent) if (!q.visible) { L.on = false; break; }
      if (!L.on) { if (R.chat) { R.chat = false; R.redo(); } if (L.mouth) { L.mouth = 0; window.setMouth && window.setMouth(R.g, 0); } L.body = 0; L.act = null; L.aw = 0; L.yaw = L.pit = 0; L.laugh = L.nod = L.no = L.step = 0; L.lean = L.tilt = 0; L.grp = null; L.go = null; if (L.ox || L.oz) shift(R, 0, 0); if (!U.still) R.g.rotation.y = 0; continue; }
      if (!L.inited) { L.inited = true; for (let q = f; q; q = q.parent) { if (q === boat) L.aboard = true; if (q.userData.blind) L.bl = true; if (q.userData.foe) L.foe = true; } L.lean = L.tilt = 0; }
      L.d = d; { const h = R.bn.Head.matrixWorld.elements; L.hx = h[12]; L.hy = h[13] + 0.1; L.hz = h[14]; } // the eyes, as last drawn
      const mv = Math.hypot(f.position.x - L.px, f.position.z - L.pz) / Math.max(dt, 1e-3); L.px = f.position.x; L.pz = f.position.z; L.still = mv > 0.12 && mv < 30 ? 0 : L.still + dt;
      L.U = U; L.blind = !!(U.blind || L.bl); const idle = !R.asked || R.asked === 'idle'; L.busy = !idle && R.asked !== 'talk'; L.dance = L.busy && !/^(walking|running|carry|sneaky)/.test(R.asked); L.free = idle && L.still > 0.5 && U.role !== 'sleep' && !U.alone && R !== spR; L.mute = U.role === 'sick' || U.role === 'sleep' || U.role === 'mob' || !!U.mute; L.one = U.one || null; L.locked = L.busy || (!!R.arms && !L.one) || !!U.locked || U.role === 'bound' || U.role === 'sleep' || (L.laden = !L.one && laden(R));
      L.can = !!R.A.walking && idle && L.still > 0.5 && (!L.locked || U.stroll) && !R.sitQ && !L.fl && !L.aboard && !U.act && U.body !== false && !U.alone && !['sick', 'mother', 'help', 'mob', 'pray'].includes(U.role) && !(U.focus && U.focus()) && !f.userData.noStroll && R !== spR;
      if (R === spR && (L.ox || L.oz)) { shift(R, 0, 0); L.go = null; L.body = 0; R.redo(); } near.push(R); }
    if (job) dig();
    if ((gt -= dt) < 0) { gt = 0.5; together(); } chat(dt, env.scene);
    const P = env.majhi; let bestMaj = 1e9;
    for (const R of near) { const L = R.life, U = L.U, G = L.grp, role = U.role, dp = Math.hypot(P.x - L.hx, P.z - L.hz), sp = R === spR, inBoat = L.aboard; let T = null, turn = !L.locked && !R.sitQ && L.free && U.body !== false, talking = false;
      const look = (v) => { T = v; }; const off = stroll(R, R.g.parent, dt, env); if (off) turn = false;
      // Jan 1 (Shawon: "too much unnecessary hand moving happens when someone is not talking"): in a scene only the one who has the word moves his hands. The others listen with
      // head and eyes: no rubbing, scratching or pointing to pass the time, no chat of their own. Jobs (U.act), roles with a reason and what a mission starts itself stay
      const hush = !!env.scene && !sp && !HUSH_NOT.has(role);
      if (L.dance || role === 'sleep') { L.yaw *= Math.max(0, 1 - dt * 4); L.pit += ((role === 'sleep' ? -0.42 + s(L.t * 0.9) * 0.05 : 0) - L.pit) * Math.min(1, dt * 2); T = null; }
      else if (sp) { look(P); turn = false; if (L.was !== 1) { L.snap = env.scene; L.nod = L.no = 0; /* his close picture opens with his eyes already up, not with the head jerking up from what he looked at before */ L.body = 0; L.act = null; L.aw = 0; L.next = rnd(0.3, 0.8); } }
      else if (env.scene && env.speaker && (env.speaker === 'majhi' ? dp : spR ? Math.hypot(spR.life.hx - L.hx, spR.life.hz - L.hz) : 99) < 11 && !L.blindS) { // everyone near turns to whoever has the word, with a glance at a neighbour now and then
        if ((L.lookT -= dt) < 0) { L.gl = !L.gl && Math.random() < 0.3; L.lookT = L.gl ? rnd(0.7, 1.3) : rnd(1.8, 4); } const o = L.gl && G && G.m.find(X => X !== R && X !== spR && !X.maj); look(o ? headAt(o, new V3()) : env.speaker === 'majhi' ? P : headAt(spR, new V3()));
        if ((L.nt = (L.nt || rnd(0.6, 2.5)) - dt) < 0) { L.nt = rnd(2.8, 6.5); nod(L); } }
      else { const foc = U.focus && U.focus();
        if (foc && (!G || s(L.t * 0.4 + L.ph) < 0.7)) { look(foc); if ((L.nt = (L.nt || 3) - dt) < 0) L.nt = rnd(3, 7); }
        else if (G && G.who && !L.busy && !off && !hush) { if (G.who === R) { talking = true; if ((L.lookT -= dt) < 0 || !L.to || !G.m.includes(L.to)) { L.lookT = rnd(1.1, 2.6); L.to = pick(G.m.filter(X => X !== R)); } if (L.to) look(L.to.maj ? P : headAt(L.to, new V3())); if (L.to && L.to.maj) maj.look = headAt(R, new V3()); }
          else { look(G.who.maj ? P : headAt(G.who, new V3())); if ((L.nt = (L.nt || rnd(0.6, 2.5)) - dt) < 0) { L.nt = rnd(2.6, 6); if (Math.random() < 0.85) nod(L); else if (!(L.no > 0)) L.no = NO; } } }
        else if (!L.blind && !inBoat && dp < (env.foot ? 6.5 : 26) && (L.away = (L.away || 0) - dt) < 0) { look(P); if ((L.lookT -= dt) < 0) { L.lookT = rnd(2.5, 6); if (L.lk) L.away = rnd(0.8, 2.2); L.lk = !L.lk; } }
        if (!L.blind && !inBoat && dp < (env.foot ? 4.6 : 20) && !L.busy && time - L.met > 45 && !(G && G.greet > time)) { L.met = time; if (G) G.greet = time + 1.1; // one after another, not all at once
          if (!L.locked && !hush) start(R, L.foe ? pick(['point', 'fist']) : U.greet || (role === 'guard' ? 'salute' : env.foot ? pick(['salaam', 'salaam', 'wave']) : pick(['wave', 'beckon', 'wave', 'salaam']))); else nod(L); }
        else if (dp > 40) L.met = Math.min(L.met, time - 30); }
      if (!T && !L.dance && role !== 'sleep') { if ((L.lookT -= dt) < 0) { L.lookT = rnd(1.4, 5); L.sy = Math.random() < 0.35 ? 0 : rnd(-0.85, 0.85); L.sp = rnd(-0.16, 0.1); } } // nobody to look at: the eyes wander over the river
      // the head follows, the body after it when the head alone would strain
      let y = L.sy, p = L.sp; if (T) { const v = toLocal(R, T.x, T.y, T.z); y = Math.atan2(v.x, v.z); p = Math.atan2(v.y, Math.hypot(v.x, v.z)); if (sp && env.wide) { y = clamp(y, -0.95, 0.95); p = clamp(p, -0.35, 0.2); } else if (sp) { const c = toLocal(R, cp.x, cp.y, cp.z), yc = Math.atan2(c.x, c.z); y = clamp(clamp(y, yc - 0.09, yc + 0.09), -0.7, 0.7); p = 0.02; } /* close-up: face level and nearly to the camera */ }
      if (U.front && env.scene && !sp) { const c = toLocal(R, cp.x, cp.y, cp.z), yc = Math.atan2(c.x, c.z); if (Math.hypot(c.x, c.z) < 8 && Math.abs(yc) < 1.6) y = clamp(y, yc - 0.55, yc + 0.55); } // Shawon (Dec 31): no side view of the sardar, so in a scene his face stays on the camera's side
      if (role === 'sick') { p = Math.min(p, 0) - 0.3; L.tilt = 0.2; }
      if (T || !(L.dance || role === 'sleep')) { const full = L.body + y, wr = Math.atan2(Math.sin(full), Math.cos(full)); if (turn && T && Math.abs(y) > 0.55) L.want = clamp(wr - Math.sign(wr) * 0.25, -2.3, 2.3); else if (!turn || (!T && Math.abs(L.body) > 0.01 && L.lookT < 0.1)) L.want = 0;
        if (Math.abs(y) > 2.0 && !turn) y = L.sy; const ym = clamp(y, -1.1, 1.1), k = Math.min(1, dt * (sp ? 6 : 4.2)); L.yaw += clamp((ym - L.yaw) * k, -2.6 * dt, 2.6 * dt); if (L.snap) L.yaw = ym; L.pit += clamp((clamp(p, role === 'sick' ? -0.5 : -0.3, 0.35) /* a small nod down, not the whole neck: the eyes do the rest */ - L.pit) * (L.snap ? 1 : k), L.snap ? -9 : -1.6 * dt, L.snap ? 9 : 1.6 * dt); L.snap = false; }
      if (sp || !turn) L.want = 0; if (off) { L.yaw += (0 - L.yaw) * Math.min(1, dt * 4); L.next = Math.max(L.next, 0.4); } else { const db = L.want - L.body, r = L.busy ? 4 : 1.9, m = clamp(db * 3.5, -r, r) * dt; L.body += m; L.step += ((Math.abs(m) > 0.25 * dt ? 1 : 0) - L.step) * Math.min(1, dt * 7); L.sph = (L.sph || 0) + dt * 9.5; L.yaw = clamp(L.yaw - m, -1.2, 1.2); } R.g.rotation.y = L.body;
      // hands: gestures while talking, habits while listening or waiting
      if (L.act) { L.at += dt; const end = L.at > L.ae || L.auto && typeof U.act === 'string' && L.name !== U.act || hush && L.auto && !U.act || L.locked && L.name !== 'salute' || L.busy || off; L.aw = clamp(L.aw + (end ? -dt / 0.5 : dt / 0.42), 0, 1); if (end && L.aw <= 0) { L.act = null; L.next = talking || sp ? rnd(0.1, 0.9) : rnd(0.8, 4.5); } }
      else if (!L.locked && !(hush && !U.act) && (L.next -= dt) < 0) { L.next = 1; L.auto = true; if (U.act) { const n = typeof U.act === 'function' ? U.act() : U.act; n && start(R, n); } else if (role === 'help') { if (dp < 70) start(R, 'help'); } else if (role === 'mother' && !talking && !sp) start(R, 'tend'); else if (role === 'sick') start(R, 'hug'); else if (sp) start(R, pick(U.speak || (L.foe ? FOE : SPEAK))); else if (talking) { const o = G.m.length && Math.random() < 0.16; start(R, o ? 'point' : pick(TALK), o ? { dir: [rnd(-0.8, 0.8), rnd(0, 0.15), 1] } : {}); }
        else if (Math.random() < 0.8) { const n = pick(role === 'mob' ? ['fist', 'point', 'fist', 'open'] : role === 'guard' ? ['behind', 'hips', 'brow', 'point', 'wipe', 'rub', 'peer'] : R.sitQ ? HABIT_SIT : WOMEN.has(R.n) ? HABIT_W : HABIT); start(R, n, n === 'point' ? { dir: [rnd(-0.9, 0.9), rnd(0.02, 0.2), 1] } : {}); } else L.next = rnd(1, 3); }
      if ((talking || sp) && L.act && L.at < L.ae - 0.4 && HABIT.includes(L.name) && L.name !== 'chin') L.ae = L.at; // a talker lets go of the folded arms
      // the talking clip under it, for people who stand
      const c = !off && talking && !R.sitQ && !L.laden && !R.arms; if (c !== !!R.chat) { R.chat = c; R.redo(); }
      const m = talking && L.d < 9 && !env.scene ? Math.max(0, s(L.t * 15.7) * s(L.t * 6.1 + 1)) * 0.55 : 0; if (m !== L.mouth) { L.mouth = m; window.setMouth && !env.scene && window.setMouth(R.g, m); }
      if (inBoat && talking && L.to && L.to.maj && dp < bestMaj) bestMaj = dp;
      L.nod = Math.max(0, L.nod - dt); L.no = Math.max(0, (L.no || 0) - dt); L.laugh = Math.max(0, L.laugh - dt); L.quiet = L.busy; const ln = role === 'afraid' ? 0.34 + 0.015 * s(L.t * 17) : role === 'mother' && !sp ? 0.16 : sp || talking ? 0.04 + 0.03 * s(L.t * 1.1) : role === 'sick' ? 0.14 : L.act && L.act.lean && !L.one && !R.sitQ ? L.act.lean * L.aw : 0; L.lean += (ln - L.lean) * Math.min(1, dt * 2); if (role !== 'sick') L.tilt += ((G && G.who && G.who !== R ? s(L.ph) * 0.07 : 0) - L.tilt) * Math.min(1, dt * 1.5); L.was = U.sp = sp ? 1 : 0; }
    // the majhi himself: whoever speaks to him, or whoever is nearest on the bank as he comes in
    let mt = null; if (env.scene) { if (spR && spR.life) { mt = headAt(spR, new V3()); api.last = spR; } else if (api.last && near.includes(api.last) && Math.hypot(P.x - api.last.life.hx, P.z - api.last.life.hz) < 11) mt = headAt(api.last, new V3()); /* he answers the one who just spoke */ else { let b = 9; for (const R of near) { const d = Math.hypot(P.x - R.life.hx, P.z - R.life.hz); if (d < b && !R.life.blind) { b = d; mt = headAt(R, new V3()); } } } }
    else if (maj.look) mt = maj.look; else { let b = env.foot ? 4.5 : 11; for (const R of near) { if (R.life.blind || R.life.aboard) continue; const d = Math.hypot(P.x - R.life.hx, P.z - R.life.hz); if (d < b) { b = d; mt = headAt(R, new V3()); } } }
    api.majhiLook = mt; api.majhiTalks = env.scene ? env.speaker === 'majhi' : groups.some(G => G.who === maj); }
  // called for every new person: the pose runs inside mixer updates, and 'idle' becomes 'talk' while they have the word
  function adopt(R, n) { R.n = n; state(R); } // f.userData.noStroll keeps someone on the spot; life.one = 'Left' | 'Right' says which hand is free
  // the majhi on foot: his head turns to whoever is near (his model looks along -z, turning left is the same way round)
  function walker(W, dt) { const T = api.majhiLook; W.bn = W.bn || (() => { const o = {}; W.g.traverse(b => { if (b.isBone) o[b.name.replace(/^mixamorig:?/, '')] = b; }); return o; })(); const L = state(W); let y = 0; if (T) { const a = Math.atan2(-(T.x - W.x), -(T.z - W.z)) - W.yaw; y = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(y) > 2) y = 0; } L.yaw += (clamp(y, -1.05, 1.05) - L.yaw) * Math.min(1, dt * 4); L.t = (L.t || 0) + dt;
    for (const n of ['Spine1', 'Spine2', 'Neck', 'Head']) keep(L, W.bn[n]); const g = W.g; spin(W.bn.Spine2, g, UP, L.yaw * 0.2); spin(W.bn.Neck, g, UP, L.yaw * 0.3); spin(W.bn.Head, g, UP, L.yaw * 0.5);
    // W.pointAt = { x, y, z }: he points there with his right arm (Mission 11, the tracker shows the guard the tiger)
    L.pw = (L.pw || 0) + ((W.pointAt ? 1 : 0) - (L.pw || 0)) * Math.min(1, dt * 7); if (W.pointAt) L.pAt = W.pointAt; if (L.pw > 0.01 && L.pAt && W.bn.RightArm && W.bn.RightHand) { const e = g.matrixWorld.elements, dx = L.pAt.x - W.x, dy = L.pAt.y - (W.g.position.y + 1.35), dz = L.pAt.z - W.z, d = [dx * e[0] + dy * e[1] + dz * e[2], dx * e[4] + dy * e[5] + dz * e[6], dx * e[8] + dy * e[9] + dz * e[10]], l = Math.hypot(...d) || 1, v = d.map(k => k / l); v[1] += 0.1; spin(W.bn.Spine2, g, UP, 0.3 * L.pw); spin(W.bn.Neck, g, UP, -0.26 * L.pw); /* the shoulder goes with the arm */ keep(L, W.bn.RightArm); keep(L, W.bn.RightHand); keep(L, W.bn.RightForeArm); aim(W.bn.RightArm, W.bn.RightForeArm, g, v, L.pw); aim(W.bn.RightForeArm, W.bn.RightHand, g, v, L.pw); aim(W.bn.RightHand, { position: FINGERS }, g, v, L.pw); } }
  const api = { nod: R => nod(state(R)), blocked, tick, adopt, walker, start, pose, undo, ACTS, get groups() { return groups; }, get near() { return near; }, majhiLook: null, majhiTalks: false };
  return api;
}
