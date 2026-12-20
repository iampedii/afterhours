// The desk is a 344 x 100 physical pixel plate. Crop the lamp and chair on
// short rails, retaining the full profile, keyboard and screen on a fixed grid.
import { div, image } from "gpui-kit";

const ART = "mods/afterhours-tabs/nocturne/";
const clip = (x,y,w,h) => div().absolute().left(x).top(y).w(w).h(h).overflow_hidden();
const art = (name,x,y,w,h) => image(ART+name+".png").absolute().left(x).top(y).w(w).h(h);
export const LAPTOP = 118;

export function deskWidth(room,height) {
  if (height<48 || room<LAPTOP) return 0;
  return room>=172 ? 172 : LAPTOP;
}

export function hyena(eq,right,width,height,now=Date.now()) {
  if (!width) return [];
  const compact = width===LAPTOP, x = compact ? -29 : 0;
  const studio = clip(right-width,height-50,width,50);
  const key = eq.keystrokes;
  const row = Math.floor(key/10)%24, typed = 2+(key%10)*2;
  // Two rows of clipping let the editor advance a line at a time. These
  // are painted strokes in a texture, independent of the actual terminal.
  const lines = (y,offset,w,h) => clip(x+38,y,w,h).child(art("lines",0,-offset,24,64));
  const onset = eq.live ? Math.max(0,1-(now-eq.typedAt)/230) : 0;
  const frame = key%6;
  const out = [
    art(compact?"compact":"studio",x,0,172,50),
    lines(13,row*2,24,14),
    lines(27,row*2+14,typed,1),
    div().absolute().left(x+38+typed).top(27).w(1).h(2).bg("#bacccc")
      .id("nocturne-caret").loop("opacity",{from:0.1,to:0.8,period:1300}),
    art(compact?"shoulder":"profile",x,0,172,50),
    clip(x+63,31,64,11).child(art("typing",-frame*64,0,384,11)),
    art("spill",x+39,0,77,43).id("nocturne-screen")
      .opacity(0.27+0.24*onset+0.12*eq.pulse).transition("opacity",160),
  ];
  if (eq.live && (now-eq.groove.started)%6350 < 135)
    out.push(div().absolute().left(x+101).top(18).w(2).h(2).bg("#2f2a21"));
  return [studio.children(out)];
}
