/** A little radial piston engine, computed sample by sample: «brrr-putt-putt» plus propeller wash. */
export function renderEngine(rate: number, seconds: number, random: () => number = Math.random): Float32Array {
  const out = new Float32Array(Math.floor(rate * seconds));
  const firing = 23; // bangs per second
  const strength = [1, 0.72, 0.9, 0.6, 0.82]; // five uneven cylinders give the chug
  for (let n = 0; n < seconds * firing; n++) {
    const start = Math.floor(((n + (random() - 0.5) * 0.08) / firing) * rate);
    const power = strength[n % strength.length]!;
    let low = 0;
    for (let i = 0; i < rate * 0.05; i++) {
      const j = start + i;
      if (j < 0 || j >= out.length) continue;
      const t = i / rate;
      low += ((random() * 2 - 1) - low) * 0.22;
      // Partials above 150 Hz so that phone speakers can play them.
      const body = Math.sin(2 * Math.PI * 165 * t) + 0.6 * Math.sin(2 * Math.PI * 262 * t) + 0.3 * Math.sin(2 * Math.PI * 430 * t);
      out[j] = out[j]! + power * Math.exp(-t * 85) * (body * 0.34 + low * 0.9);
    }
  }
  let air = 0, peak = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate;
    air += ((random() * 2 - 1) - air) * 0.12;
    out[i] = Math.tanh(out[i]! * 1.4 + air * (0.16 + 0.12 * Math.sin(2 * Math.PI * 46 * t)));
    peak = Math.max(peak, Math.abs(out[i]!));
  }
  for (let i = 0; i < out.length; i++) out[i] = out[i]! / (peak || 1);
  return out;
}
