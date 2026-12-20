// Build-time rasterizer. Work at native physical resolution (2 px / point).
// Run 'node draw.mjs' here to regenerate the PNGs. No dependencies in Herdr.
import { writeFileSync } from "node:fs";
import { deflateSync, crc32 } from "node:zlib";
const unit = n => Math.max(0, Math.min(1, n));
const rgb = hex => [...Buffer.from(hex, "hex")];
const mix = (a,b,f) => a.map((x,i) => Math.round(x+(b[i]-x)*unit(f)));
function ramp(...colors) {
  const stops = colors.map(rgb);
  return t => {
    const p = unit(t)*(stops.length-1), i = Math.min(stops.length-2, Math.floor(p));
    return mix(stops[i], stops[i+1], p-i);
  };
}
let seed;
const random = n => Math.floor(n*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296));

function seedWith(n) { seed = n; }
export { mix, ramp, unit, rgb, seedWith, random };

const colors=new Map();
export const col=c=>{
  if(typeof c!=="string")return c;
  if(!colors.has(c))colors.set(c,rgb(c));
  return colors.get(c);
};
export const blend=(a,b,t)=>mix(col(a),col(b),t);
export const rnd=n=>random(n*2+1)-n;
export const smooth=t=>unit(t)**2*(3-2*unit(t));
const byte=v=>Math.max(0,Math.min(255,Math.round(v)));
let W,H,buf;
export function sheet(w,h) {
  W=w;H=h;buf=Buffer.alloc((4*w+1)*h);
}
const pos=(x,y)=>y*(4*W+1)+x*4+1;
export function get(x,y) {
  const k=pos(x,y);
  return [buf[k],buf[k+1],buf[k+2]];
}
export function dot(x,y,c,a=1) {
  x=Math.round(x);y=Math.round(y);
  if(x<0||y<0||x>=W||y>=H||a<=0)return;
  const k=pos(x,y),v=col(c);
  a=unit(a);
  const opacity=a+buf[k+3]/255*(1-a),t=a/opacity;
  for(let j=0;j<3;j++)buf[k+j]=byte(buf[k+j]*(1-t)+v[j]*t);
  buf[k+3]=byte(opacity*255);
}
export function bar(x,y,w,h,c,a) {
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)dot(x+i,y+j,c,a);
}
export function line(x,y,X,Y,c,a=1){
  const n=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))));
  for(let i=0;i<=n;i++)dot(x+i/n*(X-x),y+i/n*(Y-y),c,a);
}
export function path(pts,c,a=1){
  for(let i=1;i<pts.length;i++)line(...pts[i-1],...pts[i],c,a);
}
export function poly(pts,c,a=1){
  const ys=pts.map(p=>p[1]);
  for(let y=Math.floor(Math.min(...ys));y<=Math.max(...ys);y++){
    const cuts=[];
    for(let i=0,j=pts.length-1;i<pts.length;j=i++){
      const [x0,y0]=pts[j],[x1,y1]=pts[i];
      if((y0<=y)===(y1<=y))continue;
      cuts.push(x0+(y-y0)/(y1-y0)*(x1-x0));
    }
    cuts.sort((x,y)=>x-y);
    for(let i=0;i<cuts.length;i+=2)for(let x=Math.ceil(cuts[i]);x<cuts[i+1];x++)dot(x,y,c,a);
  }
}
export function oval(x,y,rx,ry,c,a=1) {
  for(let v=-ry;v<=ry;v++)for(let u=-rx;u<=rx;u++)
    if((u/(rx+.2))**2+(v/(ry+.2))**2<=1)dot(x+u,y+v,c,a);
}
export function glow(x,y,rx,ry,c,opacity=1) {
  for(let v=-ry;v<=ry;v++)for(let u=-rx;u<=rx;u++){
    const r=Math.hypot(u/rx,v/ry);
    if(r<1)dot(x+u,y+v,c,opacity*(1-r)**2);
  }
}
export function lamp(x,y,c,a=1,r=7) {
  glow(x,y,r*2,r,c,a*.51);glow(x,y,3,3,c,a*.86);dot(x,y,"fff4cf",a);
}
export function texture(n=3,mask=()=>1) {
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const k=pos(x,y);
    if(!buf[k+3])continue;
    const f=rnd(n);
    for(let j=0;j<3;j++)buf[k+j]=byte(buf[k+j]+f);
    buf[k+3]=byte(buf[k+3]*unit(mask(x,y)));
  }
}
const int=v=>{const b=Buffer.alloc(4);b.writeUInt32BE(v);return b};
const chunk=(name,bytes)=>{
  const data=Buffer.concat([Buffer.from(name),bytes]);
  return Buffer.concat([int(bytes.length),data,int(crc32(data))]);
};
export function save(name){
  const ihdr=Buffer.concat([int(W),int(H),Buffer.from([8,6,0,0,0])]);
  writeFileSync(new URL(name+".png",import.meta.url),Buffer.concat([
    Buffer.from("89504e470d0a1a0a","hex"),chunk("IHDR",ihdr),
    chunk("IDAT",deflateSync(buf,{level:8})),chunk("IEND",Buffer.alloc(0)),
  ]));
}
