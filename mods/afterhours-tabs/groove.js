// One clock for the skyline and the band. Time here is in milliseconds, not render frames.
// A new sound can always trigger a gesture. Only a repeating pattern can steer the tempo.
const VOICES = [
  // name, first/last bin, minimum positive flux, refractory period, weight in the tempo vote
  ["bass", 0, 7, 4.5, 155, 1.00],
  ["mid",  8, 19, 3.6, 128, 0.68],
  ["treble", 20, 31, 3, 92, 0.24],
];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const ageInCycle = (t, period) => t - Math.round(t / period) * period;
const MIN = 320, MAX = 840, BIN = 4, WINDOW = 7200;
const lead = 54; // Allow for the FFT window, level file and display, once the pulse is predictable.

// Vote for periods that explain several *different* distances between transients. A snare
// two beats apart supports the same tempo as a four-on-the-floor kick. A single syncopation
// can't reset the grid. Use a wide tolerance for one sample, a tighter one after folding.
function fit(events, now, old, confidence) {
  const bins = new Array((MAX - MIN) / BIN + 1).fill(0);
  const direct = bins.slice();
  for (let i = 1; i < events.length; i++) {
    const a = events[i];
    for (let j = i - 1; j >= 0; j--) {
      const b = events[j], gap = a.t - b.t;
      if (gap > 6 * MAX + 80) break;
      const w = (a.bass * b.bass + a.mid * b.mid + a.treble * b.treble
        + 0.75 * a.power * b.power) * (1 - 0.8 * (now - b.t) / WINDOW);
      for (let k = Math.max(1, Math.ceil((gap - 80) / MAX)); k <= 6 && k * MIN < gap + 80; k++) {
        const bin = (gap / k - MIN) / BIN, radius = (68 / k + 8) / BIN;
        for (let h = Math.max(0, Math.ceil(bin - radius)); h <= Math.min(bins.length - 1, bin + radius); h++) {
          const x = (h - bin) / radius;
          const vote = (1 - x*x) ** 2;
          bins[h] += w * vote / Math.sqrt(k);
          if (k === 1) direct[h] += (a.bass + a.mid) * (b.bass + b.mid) * vote;
        }
      }
    }
  }
  // A fast kick-and-snare alternation also votes for half-time. Look for regular low
  // or mid attacks halfway between those apparent beats before choosing the slower rate.
  let best = 0, period = old;
  for (let i = 0; i < bins.length; i++) {
    const p = MIN + i * BIN;
    // Modest hysteresis resolves half/double-time ties without pinning a new song to the old one.
    const edge = clamp(Math.min((p - 280) / 140, (900 - p) / 230), 0, 1);
    const faster = Math.round((p/2 - MIN) / BIN);
    const penalty = p >= MIN*2 && bins[faster] > bins[i] * 0.78 && direct[faster] > 0.50 * direct[i] ? 0.74 : 1;
    const score = penalty * bins[i] * (0.65 + edge * 0.35) * (1 + confidence * 0.12 * Math.max(0, 1 - Math.abs(p - old) / 50));
    if (score > best) { best = score; period = p; }
  }
  if (!best) return null;
  // Pick the phase with the strongest repeated accents. Subdivisions stay free to drive
  // individual performers without pulling every footstep onto the offbeat.
  let anchor, support = 0;
  for (const e of events) {
    let score = 0;
    for (const a of events) {
      const distance = Math.abs(ageInCycle(a.t - e.t, period));
      score += a.power * Math.max(0, 1 - (distance / 85) ** 2);
    }
    if (score > support) { support = score; anchor = e.t; }
  }
  let offset = 0, mass = 0;
  const beats = new Set();
  for (const e of events) {
    const d = ageInCycle(e.t - anchor, period);
    if (Math.abs(d) >= 80) continue;
    beats.add(Math.round((e.t - anchor) / period));
    offset += d * e.power;
    mass += e.power;
  }
  if (beats.size < 3) return null;
  const cycles = (events[events.length - 1].t - events[0].t) / period;
  const strength = clamp((beats.size - 2) / 4, 0, 1) * Math.min(1, beats.size / (cycles * 0.72));
  return { period, anchor: anchor + offset / mass, strength };
}

const voice = () => ({ at: -Infinity, count: 0, strength: 0, mean: 0, dev: 0 });
export class Groove {
  constructor() {
    this.bass = voice(); this.mid = voice(); this.treble = voice();
    this.previous = null;
    this.events = [];
    this.period = 500;
    this.confidence = 0;
    this.lastFit = this.lastSound = this.lastEvent = this.lastBeat = this.drop = -Infinity;
    this.nextBeat = Infinity;
    this.steps = 0;
    this.level = 0;
    this.started = 0;
    this.stopped = -Infinity;
  }

  listen(v, now) {
    if (!v.some(n => n > 0)) {
      if (this.previous) this.stopped = now;
      this.previous = null;
      return;
    }
    if (now - this.lastSound > 1600) {
      Object.assign(this, new Groove());
      this.started = now;
    }
    this.lastSound = now;
    const before = this.previous;
    this.previous = v;
    // The first packet after a long rest is a baseline. Short rests can be a gated kick.
    const silentGap = !before && this.started !== now;
    const event = { t: now, bass: 0, mid: 0, treble: 0, power: 0 };
    const total = v.reduce((s, x) => s + x, 0) / v.length;
    let attacks = 0;
    for (const [key, lo, hi, floor, hold, weight] of VOICES) {
      const state = this[key];
      let flux = 0;
      for (let i = lo; i <= hi; i++) flux += Math.max(0, v[i] - (before ? before[i] : silentGap ? 0 : v[i]));
      flux /= hi - lo + 1;
      const delta = flux - state.mean, threshold = Math.max(floor, state.mean + 1.28 * state.dev);
      state.mean += delta * 0.075;
      state.dev += (Math.abs(delta) - state.dev) * 0.075;
      if (flux < threshold || now - state.at < hold) continue;
      state.at = now;
      state.count++;
      state.strength = clamp((flux - threshold * 0.65) / (threshold + 8), 0.16, 1);
      event[key] = (0.3 + 0.7 * state.strength) * weight;
      event.power += event[key];
      attacks++;
    }
    const previousLevel = this.level;
    this.level += (total - this.level) * 0.1;
    if (!attacks) return;
    this.lastEvent = now;
    // Reserve a group jump for a real return of energy, with at least two bars between encores.
    if (attacks >= 2 && event.bass > 0.55 && total > Math.max(19, previousLevel * 1.4)
        && now - this.started > 1800 && now - this.drop > this.period * 8) this.drop = now;
    this.events.push(event);
    while (this.events[0].t < now - WINDOW) this.events.shift();
    if (this.events.length >= 3 && now - this.lastFit >= 420) {
      this.lastFit = now;
      const match = fit(this.events, now, this.period, this.confidence);
      if (match) {
        const changed = Math.abs(match.period - this.period) > this.period * 0.10;
        const ease = changed || this.confidence < 0.3 ? 1 : 0.38;
        this.period += (match.period - this.period) * ease;
        this.confidence = match.strength;
        // Calculate from the measured phase each time, never by counting polling ticks.
        const origin = match.anchor - lead * this.confidence;
        const near = now - ageInCycle(now - origin, match.period);
        const target = near > Math.max(now - 90, this.lastBeat + 0.62 * this.period) ? near : near + match.period;
        if (!changed && Number.isFinite(this.nextBeat) && Math.abs(target - this.nextBeat) < this.period * 0.3)
          this.nextBeat += (target - this.nextBeat) * 0.52;
        else this.nextBeat = target;
      } else this.confidence *= 0.65;
    }
    // Cold start or an unmetered passage. Wait for real attacks instead of inventing a pulse.
    if (this.confidence < 0.25 && (event.bass || (event.mid && !this.bass.count))
        && now - this.lastBeat >= MIN - 25) this.nextBeat = now;
  }

  advance(now) {
    if (now - this.lastEvent > this.period * 3) {
      this.nextBeat = Infinity;
      this.confidence = 0;
      this.events.length = 0;
    }
    if (!this.previous || now < this.nextBeat) return false;
    const at = this.nextBeat + Math.floor((now - this.nextBeat) / this.period) * this.period;
    this.nextBeat = this.confidence >= 0.25 ? at + this.period : Infinity;
    if (at - this.lastBeat < this.period * 0.55) return false;
    this.steps++;
    this.lastBeat = at;
    return true;
  }
}
