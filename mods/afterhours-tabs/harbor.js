// Nocturne. The two stereo channels share a waterline across every exposure.
import { div, image, PathBuilder, Background } from "gpui-kit";
import { BASE } from "./eq.js";

const ART = "mods/afterhours-tabs/nocturne/";
const HEIGHT = 50, QUAY = HEIGHT - BASE, CELL = 5, SLOTS = 64;
const SHORE = 56, MIN_SCENE = 2 * (SHORE + 4 * CELL + 3);
const unit = x => Math.max(0,Math.min(1,x));
const sprite = (name,x,y,w,h) => image(ART+name+".png").absolute().left(x).top(y).w(w).h(h);
const box = (x,y,w,h) => div().absolute().left(x).top(y).w(w).h(h).overflow_hidden();

export function deskRoom(room, minimum) {
  return Math.max(Math.min(room, minimum), room-MIN_SCENE);
}

// Feather cropped panoramas into the active theme without covering the music.
function edges(out,mid,canvas) {
  const rect = PathBuilder.fill().move_to("0%", "0%").line_to("100%", "0%")
    .line_to("100%", "100%").line_to("0%", "100%").close().build();
  const width = Math.min(80,mid-36);
  for (const left of [true,false]) {
    const fill = Background.linear_gradient(left?270:90,canvas.slice(0,7)+"00",canvas);
    out.push(globalThis.window.paint_path(rect,fill).absolute().top(0)
      .left(left?0:2*mid-width).w(width).h(HEIGHT));
  }
}

// Crossing times are independent of the beat. The shoreline lights
// respond to the recording. Both shores keep their own
// clock during a dissolve so a ferry never jumps back to its starting point.
function vista(eq,mid,id,now) {
  const {groove:g,tour}=eq;
  const out=[sprite(id,mid-480,0,960,50)];
  if (!eq.live) return out;
  const t=now-g.started, high=unit(1-(now-g.treble.at)/430);
  const strength=id==="ridge" ? 0.14+0.63*high+0.19*eq.pulse :
    0.12+0.46*high+0.18*eq.pulse+0.03*eq.brightness;
  out.push(sprite(id+"-lamps",mid-75,0,150,50).id("shore-"+id)
    .opacity(strength).transition("opacity",155));
  const elapsed=now-Math.max(g.started,id===tour.stop?tour.arrived:tour.departed);
  const cross=(name,y,w,h,ms,dir,offset=0)=>{
    const u=((elapsed+offset)%ms)/ms;
    const x=mid-w/2+Math.round(dir*(u-.5)*133);
    out.push(sprite(name,x,y,w,h).id("passage-"+name)
      .opacity(unit(Math.min(u,1-u)*6)).transition("left",80));
  };
  if (id==="sydney") {
    cross("ferry",33,34,13,14500,1);
  } else if (id==="melbourne") {
    const drop=Math.floor(t/115)%5;
    out.push(box(mid-75,0,150,38).child(sprite("rainfall",-drop*150,0,750,38)));
    cross("tram",28,26,9,9700,-1);
  } else if (id==="tehran") {
    cross("head",42,54,5,5100,1);
    cross("tail",38,54,5,6450,-1,2900);
  } else if (id==="ridge") {
    out.push(sprite("mist",mid-40,20,60,20).id("vapor-"+id)
      .opacity(0.32)
      .loop("left",{from:mid-50,to:mid-16,period:10600,easing:"ease-in-out"}));
  }
  return out;
}

function backdrop(eq,mid,night,canvas,now) {
  const out=[], {tour}=eq;
  const progress=unit((now-tour.change)/tour.fadeMs);
  if (progress<1) {
    const f=progress*progress*(3-2*progress);
    out.push(box(0,0,mid*2,HEIGHT).opacity(1-f*f).children(vista(eq,mid,tour.before,now)));
    out.push(box(0,0,mid*2,HEIGHT).opacity(f).children(vista(eq,mid,tour.stop,now)));
  } else out.push(...vista(eq,mid,tour.stop,now));
  // Let the shell ease the scenery into silence. No idle animation timer.
  const live=box(0,0,2*mid,HEIGHT).id("nocturne-land").opacity(night?0:1)
    .transition("opacity",950).children(out);
  const lake=sprite("lake",mid-480,0,960,50).id("nocturne-lake")
    .opacity(night?1:0).transition("opacity",950);
  const layers=[live,lake];
  edges(layers,mid,canvas);
  return layers;
}

// Pool all the bins when the window narrows. At larger widths interpolate the
// extra columns. Keep a little of each local peak in the reduced spectrum.
function spectrum(bands, side, j, count) {
  const offset = side < 0 ? 0 : 32;
  if (count < 32) {
    const start = Math.round(j*32/count), end = Math.round((j+1)*32/count);
    let peak = 0, sum = 0;
    for (let i=start; i<end; i++) {
      const v = bands[offset+i];
      peak = Math.max(peak, v);
      sum += v;
    }
    return (0.58*peak + 0.42*sum/(end-start)) / 100;
  }
  const p = (j + 0.5)*32/count - 0.5;
  const lo = Math.max(0, Math.floor(p)), hi = Math.min(31, lo+1);
  return (bands[offset+lo] + (bands[offset+hi] - bands[offset+lo]) * unit(p-lo)) / 100;
}

function waterfront(eq,mid,inlet,now) {
  const out=[],count=Math.min(84,Math.floor((mid-inlet)/CELL));
  const spread=unit((now-eq.groove.started)/640);
  const bass=eq.groove.bass;
  const hit=unit(1-(now-bass.at)/420)*(0.46+0.54*bass.strength);
  const tour=eq.tour, progress=unit((now-tour.change)/tour.fadeMs);
  const spring={response:190,damping:0.96};
  for (const side of [-1,1]) for (let i=0;i<count;i++) {
    const k=i/Math.max(1,count-1),slot=Math.round(k*(SLOTS-1));
    const x=mid+side*(inlet+i*CELL)-(side<0?CELL:0);
    const id="slit-"+side+"-"+i;
    const level=spectrum(eq.bands,side,i,count);
    const opening=unit((spread-k*0.55)/0.45);
    const gain=eq.gain*(1+0.10*eq.pulse*(1-k));
    const value=unit(level**1.65*gain*opening);
    const edge=unit((count-i-0.3)/Math.min(9,count/3));
    const rise=eq.live ? 1+Math.round(value*25) : 0;
    const depth=eq.live ? 1+Math.round(value*(6+4*hit)) : 0;
    const stop=progress>=k?tour.stop:tour.before;
    const slit=sprite(stop+"-lights",-slot*CELL,QUAY-rise,CELL*SLOTS,30)
      .id(id).spring("top",spring).opacity(edge*(0.69+0.31*value));
    const reflection=sprite(stop+"-water",-slot*CELL,0,CELL*SLOTS,BASE)
      .opacity(edge*(0.36+0.42*value+0.21*hit)).id(id+"-light").transition("opacity",130);
    out.push(box(x,0,CELL,QUAY).child(slit),
      box(x,QUAY,CELL,depth).id(id+"-depth").spring("height",spring).child(reflection));
  }
  return out;
}

export function harbor(eq,left,right,barH,dark,canvas,now=Date.now()) {
  const mid=Math.min(480,Math.floor((right-left)/2));
  if (mid<24 || barH<44) return [];
  const root=box(Math.floor((left+right)/2)-mid,barH-HEIGHT,mid*2,HEIGHT);
  const night=eq.rest==="tea" || eq.rest==="sleep";
  const full=mid*2>=MIN_SCENE;
  if (full) root.children(backdrop(eq,mid,night,canvas,now));
  if (!night) root.children(waterfront(eq,mid,full?SHORE:1,now));
  return [root];
}
