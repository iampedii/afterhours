// Eight 4/4 bars to a view. Let recent accents decide which landscape
// comes next, visiting all four before returning to the escarpment.
const scenes = ["sydney", "melbourne", "tehran"];
const voices = ["bass", "mid", "treble"];

export class Tour {
  constructor() {
    this.stop = this.before = "ridge";
    this.unseen = scenes.slice();
    this.votes = [0,0,0];
    this.step = this.arrived = this.departed = 0;
    this.change = -Infinity;
    this.fadeMs = 1200;
  }

  listen(g, now) {
    for (let i = 0; i < 3; i++) {
      const hit = g[voices[i]];
      this.votes[i] *= 0.985;
      if (hit.at === now) this.votes[i] += (0.35 + hit.strength) * [1.22,1.04,0.92][i];
    }
    if (g.confidence < 0.25 && now - Math.max(this.arrived,g.started) > 22500 &&
        (g.bass.at === now || g.mid.at === now)) this.travel(g,now);
  }

  beat(g, now) {
    if (!g.steps || this.step === g.steps) return;
    this.step = g.steps;
    if (g.steps > 1 && (g.steps-1)%32 === 0 && g.confidence >= 0.25 &&
        now - Math.max(this.arrived,g.started) > 9000) this.travel(g,now);
  }

  travel(g, now) {
    this.before = this.stop;
    if (!this.unseen.length) {
      this.stop = "ridge";
      this.unseen = scenes.slice();
    } else {
      const score = name => this.votes[scenes.indexOf(name)];
      this.stop = this.unseen.reduce((a,b) => score(a) >= score(b) ? a : b);
      this.unseen.splice(this.unseen.indexOf(this.stop),1);
    }
    this.votes.fill(0);
    this.departed = this.arrived;
    this.arrived = this.change = now;
    this.fadeMs = Math.max(1150, 3*g.period);
  }

  moving(now) {
    return now-this.change < this.fadeMs+60;
  }
}
