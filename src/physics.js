// Boat physics for Majhi: a 2D rigid body on the water plane (x, z) with heading psi.
// Forward is (-sin psi, -cos psi). psi grows when the boat turns left.
// No three.js here, so it can be tested in node.

export const TUNE = {
  mass: 380,        // kg, boat + majhi + load
  inertia: 1500,    // kg m^2 about the vertical axis (a 7 m nouka)
  thrust: 2100,     // N, peak of one forward haal stroke (Dec 21: cruise ~5.5 m/s, Shawon wanted the river to pass faster)
  backThrust: 1100, // N, peak of a back-water stroke
  dragF: 21,        // forward quadratic drag (hull is slim along its length)
  linF: 6,          // forward linear drag
  dragL: 900,       // sideways quadratic drag (the keel grips the water)
  linL: 260,        // sideways linear drag
  rudder: 45,       // yaw torque per m/s of water flowing past the haal
  scull: 170,       // yaw torque the haal gives even when the boat is still
  assist: 260,      // extra yaw torque when steering by thumb stick
  yawDrag: 900,     // quadratic yaw damping
  yawLin: 520,      // linear yaw damping
  current: 0.55,    // m/s, peak tidal current mid-channel
  shallow: 3.5      // extra drag multiplier in low-tide shallows
};

export function createBoat(x, z, psi) {
  return { x, z, psi, vx: 0, vz: 0, r: 0, uf: 0, ul: 0, pitch: 0, roll: 0 };
}

// inp: { thrust: N along forward (negative = back), steer: -1..1 (+ = left), stroking: bool, assist: 0..1 (thumb stick: the haal bites harder) }
// water: { vx, vz, shallow: 0..1 }
export function stepBoat(b, inp, water, dt, T = TUNE) {
  const s = Math.sin(b.psi), c = Math.cos(b.psi);
  const fx = -s, fz = -c, lx = c, lz = -s;             // forward and lateral unit vectors
  const ux = b.vx - water.vx, uz = b.vz - water.vz;     // velocity through the water
  const uf = ux * fx + uz * fz, ul = ux * lx + uz * lz;
  const sh = 1 + (water.shallow || 0) * T.shallow;
  const Ff = inp.thrust - (T.dragF * uf * Math.abs(uf) + T.linF * uf) * sh;
  const Fl = -(T.dragL * ul * Math.abs(ul) + T.linL * ul) * sh;
  b.vx += (Ff * fx + Fl * lx) / T.mass * dt;
  b.vz += (Ff * fz + Fl * lz) / T.mass * dt;
  // the haal works as a rudder when water flows past it, and as a sculling oar when slow
  const steer = Math.max(-1, Math.min(1, inp.steer || 0));
  const tau = steer * (T.rudder * Math.abs(uf) + T.scull * (inp.stroking ? 1 : 0.45) + T.assist * (inp.assist || 0)) // |uf|: going backwards, + still swings the bow left; the keys are turned round in helm() (it used to fade out and then flip)
   
    - (T.yawDrag * b.r * Math.abs(b.r) + T.yawLin * b.r) * sh;
  b.r += tau / T.inertia * dt;
  b.psi += b.r * dt;
  b.x += b.vx * dt; b.z += b.vz * dt;
  b.uf = uf; b.ul = ul;
  // visual attitude: bow lifts on a strong stroke, hull leans out of a fast turn
  const pitchT = -0.025 * inp.thrust / T.thrust, rollT = -0.12 * b.r * uf;
  b.pitch += (pitchT - b.pitch) * Math.min(1, dt * 4);
  b.roll += (rollT - b.roll) * Math.min(1, dt * 3);
  return b;
}

// The keys say which way the boat should GO; the haal says which way the bow swings. Going backwards those are opposite, like a car in reverse:
// to go back and to the left the stern must swing left, so the bow swings right (Shawon, Dec 30: "while moving back, if I press left the boat goes right").
// h: { rev, k }, k slides between 1 and -1 and multiplies the steering of the keys. Not for the thumb stick (stickBoat does it itself) nor for helmsmen that steer by heading.
export function helm(h, uf, fwd, back, dt) {
  h.rev = fwd ? false : back ? uf < (h.rev ? 0.6 : 0.2) : h.rev && uf < -0.15; // slowing down with S the bow still leads; gliding on backwards the stern still does
  h.k += ((h.rev ? -1 : 1) - h.k) * Math.min(1, dt * 8);
  return h.k;
}

export const speed = b => Math.hypot(b.vx, b.vz);
