// One audio analysis for the waterfront and the workstation. The helper writes
// 32 logarithmic bins per channel and one overall loudness value, all from 0 to 100.
import { exec, readTextFile, appHome, checking, window } from "herdr";
import { Groove } from "./groove.js";
import { Tour } from "./tour.js";

const MINUTE = 1200;
export const BASE = 11;

const unit = (v) => Math.min(1, Math.max(0, v));
// A value that remembers the lowest and highest it has been over about the last minute, and says
// where it stands between them. `span` is the least range it will stretch over, so a value that
// barely moves reads as the middle, not as swinging from 0 to 1.
class Ranged {
  constructor(span) { this.span = span; this.v = null; }
  at(x, ease) {
    if (this.v === null) { this.v = this.lo = this.hi = x; }
    this.v += (x - this.v) * ease;
    const drift = Math.max(this.span, this.hi - this.lo) / MINUTE;
    this.lo = Math.min(this.v, this.lo + drift);
    this.hi = Math.max(this.v, this.hi - drift);
    const room = Math.max(this.span, this.hi - this.lo), mid = (this.hi + this.lo) / 2;
    return unit(0.5 + (this.v - mid) / room);
  }
}

export class Equaliser {
  constructor() {
    this.bands = new Array(64).fill(0);    // left channel's 32 bands, then the right's
    this.loud = 0;           // overall loudness over the last couple of seconds, 0..100
    this.loudest = 0;        // the loudest it has been lately (falls slowly): a chorus sets it, a verse sits under it
    this.gain = 1;           // how tall this section stands, 0.65..1
    this.text = "";
    this.live = false;       // any sound right now
    this.busy = false;
    this.groove = new Groove();
    this.tour = new Tour();
    this.pulse = 0;
    this.rest = "sleep";
    this.pitch = new Ranged(3);
    this.brightness = 4;
    this.lastSlew = -Infinity;
    this.keystrokes = 0;
    this.typedAt = -Infinity;
  }

  start(cx) {
    if (checking()) return;
    const eqHome = `${appHome()}/tools/afterhours-eq`;
    // Herdr creates the window after init. Look up the platform again on each retry.
    const platformOf = () => window()?.platform;
    const levelsOf = () => (platformOf() === "windows" ? `${eqHome}/afterhours-eq.levels` : "/tmp/afterhours-eq.levels");
    const shQuote = (s) => `'${s.replace(/'/g, "'\\''")}'`;
    const psQuote = (s) => `'${s.replace(/'/g, "''")}'`;
    const launch = () => {
      const platform = platformOf(), levels = levelsOf();
      if (platform === "macos") {
        const helper = `${eqHome}/afterhours-eq`;
        exec("sh", ["-c", `pgrep -x afterhours-eq >/dev/null || (nohup ${shQuote(helper)} --levels ${shQuote(levels)} >/dev/null 2>&1 &)`]).catch(() => {});
      } else if (platform === "windows") {
        const helper = `${eqHome}/afterhours-eq.exe`;
        const levelsArg = psQuote(`"${levels}"`);
        const command = `if (-not (Get-Process -Name 'afterhours-eq' -ErrorAction SilentlyContinue)) { Start-Process -FilePath ${psQuote(helper)} -ArgumentList @('--levels', ${levelsArg}) -WindowStyle Hidden }`;
        exec("powershell", ["-NoProfile", "-Command", command]).catch(() => {});
      }
    };
    launch();
    cx.timer.after(800, launch);
    cx.timer.after(2500, launch);
    cx.timer.every(30000, launch);
    let pollAt = 0;
    cx.timer.every(30, (cx) => {
      if (!window()?.visible) return;
      const now = Date.now();
      if (this.clock(now)) cx.notify();
      if (this.busy || now < pollAt) return;
      pollAt = now + (this.live || now - this.groove.lastSound < 2000 ? 0 : 85);
      this.busy = true;
      cx.spawn(async cx => {
        const primary = levelsOf();
        const fallback = primary === "/tmp/afterhours-eq.levels" ? `${eqHome}/afterhours-eq.levels` : "/tmp/afterhours-eq.levels";
        const read = path => readTextFile(path).catch(() => null);
        const text = (await read(primary)) || (await read(fallback));
        this.busy = false;
        if (text && this.accept(text, Date.now())) cx.notify();
      });
    });
  }

  accept(text, now) {
    if (text === this.text) return false;
    const all = text.trim().split(/\s+/).map(Number);
    if (all.length < 32 || all.some(x => !Number.isFinite(x) || x < 0 || x > 100)) return false;
    this.text = text;
    const v = all.length >= 64 ? all.slice(0, 64) : [...all.slice(0, 32), ...all.slice(0, 32)];
    const mono = Array.from({ length: 32 }, (_, i) => (v[i] + v[32 + i]) / 2);
    if (now - this.groove.lastSound > 1600) {
      this.pitch = new Ranged(3);
      this.brightness = 4;
      this.lastSlew = -Infinity;
      this.tour = new Tour();
    }
    this.groove.listen(mono, now);
    this.live = Boolean(this.groove.previous);
    this.rest = this.live ? "live" : "pause";
    if (all.length >= 65) {
      // Quiet and loud sections: loudness is averaged over a couple of seconds, so a gap
      // between beats doesn't count. The skyline stands at full height at the loudest the song
      // has been lately and eases down to about two thirds for a section 8 dB quieter.
      this.loud += (all[64] - this.loud) * 0.04;
      this.loudest = Math.max(this.loud, this.loudest - 0.02);          // falls ~1 point every 3 s
      const want = Math.min(1, Math.max(0.65, 1 - (this.loudest - this.loud) / 48));
      this.gain += (want - this.gain) * 0.05;
    }
    // The helper already applies a release envelope. Avoid re-analysing old packets.
    // Native springs finish each change, even when the helper goes silent.
    const eased = v.map((x, i) => !this.live ? 0 : x > this.bands[i] ? x : 0.40 * this.bands[i] + 0.60 * x);
    const near = (i, d) => Math.floor((i + d) / 32) === Math.floor(i / 32) ? eased[i + d] : eased[i];
    this.bands = eased.map((x, i) => 0.2 * near(i, -1) + 0.6 * x + 0.2 * near(i, 1));
    if (!this.live) {
      this.pulse = 0;
    } else {
      this.track(mono,now);
      const g = this.groove;
      this.tour.listen(g,now);
      // A snare or hi-hat presses the next key. Coalesce simultaneous hits.
      if (now-this.typedAt>=85 && (g.mid.at===now || g.treble.at===now || g.bass.at===now)) {
        this.typedAt=now;
        this.keystrokes++;
      }
      if (g.advance(now)) {
        this.pulse = 0.78;
        this.tour.beat(g,now);
      }
      if (g.bass.at === now) this.pulse = 0.68 + 0.32 * g.bass.strength;
    }
    return true;
  }

  // Let the city lights follow the centre of the spectrum. Hold each
  // exposure long enough that bright passages never produce flicker.
  track(v, now) {
    const sum = v.reduce((a,b) => a+b,0);
    if (!sum) return;
    const centre = v.reduce((t,b,i) => t+b*i,0)/sum;
    const target = this.pitch.at(centre,0.06)*8;
    if (now-this.lastSlew<380 || Math.abs(target-this.brightness)<0.85) return;
    this.brightness += Math.sign(target-this.brightness);
    this.lastSlew = now;
  }

  // The same visible-window clock handles a slower typing cadence in gaps.
  // At night, short typing bursts alternate with longer reading breaks.
  clock(now) {
    const working = this.rest!=="sleep" || now%10500<3600;
    const type = working && now-this.typedAt>(this.live?250:320);
    if (type) { this.keystrokes++; this.typedAt=now; }
    if (!this.live) {
      const quiet = now - this.groove.stopped;
      const state = quiet < 1800 ? "pause" : quiet < 28000 ? "tea" : "sleep";
      if (state === this.rest) return type;
      this.rest = state;
      return true;
    }
    if (this.groove.advance(now)) {
      this.pulse = Math.max(0.78, this.pulse);
      this.tour.beat(this.groove,now);
    } else this.pulse = this.pulse > 0.025 ? this.pulse * 0.74 : 0;
    return type || this.pulse > 0 || this.tour.moving(now);
  }
}
