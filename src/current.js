// Tidal current along the creek. Flood (rising tide) runs inland toward -z, ebb runs out to sea.
// Strongest mid-channel and mid-tide; slack at high and low water, like a real tidal creek.
export function makeCurrent(cx, dcx, hw, bankD) {
  return function flow(x, z, tidePhase, t, peak) {
    const ty = Math.cos(tidePhase);                    // +1 flooding hardest, -1 ebbing hardest, 0 slack
    const d = x - cx(z), w = hw(z);
    const prof = Math.max(0, 1 - (d / w) * (d / w));
    const eddy = 0.12 * Math.sin(z * 0.11 + t * 0.3) * Math.sin(x * 0.4 + t * 0.21);
    const m = peak * ty * (prof * 0.92 + 0.08) * (1 + eddy);
    const tx = -dcx(z), tz = -1, n = Math.hypot(tx, tz);
    const tide = Math.sin(tidePhase);                  // -1 low water .. +1 high water
    const bd = bankD(x, z);
    const near = Math.min(1, Math.max(0, (bd + 4.5) / 3.5));     // 0 mid-channel .. 1 at the bank
    const low = Math.min(1, Math.max(0, (-tide - 0.15) / 0.6));  // only when the tide is low
    return { vx: m * tx / n, vz: m * tz / n, shallow: near * near * low, state: Math.abs(ty) < 0.2 ? 'slack' : ty > 0 ? 'flood' : 'ebb', speed: Math.abs(m) };
  };
}
