// The landscape, reflections and instrumental lighting are separate exposures.
import {sheet,save,dot,get,bar,line,path,poly,oval,glow,lamp,blend,ramp,unit,smooth,texture,seedWith,random,rnd} from "./paint.mjs";
import * as cities from "./cities.mjs";
const C=960,W=C*2,water=78;
const ground="0d1318",black="0c1014",bronze="f09b56",milk="ffefd2";
const worlds={
  ridge:["1f2a35","654342","c16a47","ffc67a","f7bd78","9a624b"],
  sydney:["101c30","304e70","b07166","efab71","ffd797","78bcc6"],
  melbourne:["0c1923","153647","406071","c2af98","efb77d","74a7af"],
  tehran:["222034","78546c","db8773","f6b27c","ffc67a","ae88a0"],
  lake:["0c141d","1b303e","355063","879aa0","91afb7","7d98a6"],
};

// Fractal noise with independent horizons at different distances.
function noise(x,y) {
  let k=Math.imul(x,1779839)^Math.imul(y,2788991);
  k=Math.imul(k^(k>>>16),0x45d9f3b);
  return ((k^(k>>>14))>>>0)/4294967296;
}
function field(x,y){
  const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);
  return (1-v)*((1-u)*noise(i,j)+u*noise(i+1,j))+v*((1-u)*noise(i,j+1)+u*noise(i+1,j+1));
}
function cloud(x,y){
  return .5*field(x/83,y/12)+.29*field(x/41,y/6)+.14*field(x/19,y/3)+.07*field(x/7,y);
}
function atmosphere(id,p) {
  const sky=ramp(...p.slice(0,4)),dusk=id==="ridge",city=id==="melbourne";
  const x0=id==="sydney"?38:id==="tehran"?-50:51;
  for(let x=0;x<W;x++){
    const dx=x-C-x0;
    const core=Math.exp(-((dx/287)**2));
    for(let y=0;y<water;y++){
      const t=y/(dusk?62:72);
      const n=cloud(x+232,y+83);
      const storm=unit((n-0.47)*4.5)*(city?0.6:0.34);
      const k=t*(0.7+0.3*core)+0.075*core+0.08*(n-.5);
      let color=blend(sky(k),p[0],storm*unit((68-y)/23));
      if(!city&&dusk)color=blend(color,"ffbb71",Math.pow(1-Math.abs(n-.51),24)*core*unit(t)*.22);
      dot(x,y,color);
    }
  }
  if(dusk){
    const x=C+51,y=43;
    glow(x,y,202,62,"ff9149",.88);glow(x,y,72,37,"ffbd65",1);
    glow(x,y,31,30,"ffe5a2",1);
    oval(x,y,15,15,"ffdda0");oval(x,y,14,14,"fff1c0");
    for(let j=0;j<34;j++){
      const i=C-243+random(442),k=26+random(34);
      bar(i,k,14+random(103),1,k>47?"602f26":"ffd28a",.1+random(25)/100);
    }
    for(const [u,v,w] of [[-19,3,45],[-26,5,31],[2,9,33]])bar(x+u,y+v,w,1,"d47736",.39);
  }else if(!city){
    for(let i=0;i<210;i++){
      const x=45+random(1816),y=6+random(39);
      dot(x,y,"e0eced",random(62)/100*unit((44-y)/27));
    }
    if(id==="lake"){
      const x=C-62,y=25,r=9;
      glow(x,y,57,45,"d2e6e6",.34);
      for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
        if(Math.hypot(i,j)>r)continue;
        dot(x+i,y+j,"cfdbd7",.76+random(21)/100);
      }
    }
  }
}

const relief=(x,k)=>.48*field(x/114,k)+.27*field(x/41,k)+.13*field(x/14,k)+.08*field(x/5,k)+.04*field(x/2,k);
function ridge(y,h,key,base,edge,options={}) {
  let prev=100;
  for(let x=0;x<W;x++){
    let a=relief(x,key);
    if(options.mesa)a=.72*a+.28*Math.floor(a*4)/4+.07*field(x/15,key);
    const top=Math.round(y-h*(a-.5)+(options.profile?.(x-C)||0));
    const blade=unit(.26+2*(relief(x+7,key)-a));
    for(let j=top;j<water;j++){
      const c=blend(base,edge,(.18+blade*.46)*unit((water-j)/34));
      dot(x,j,c);
    }
    if(options.snow){
      const depth=Math.max(0,(46-top)*1.1+7*field(x/5,key)-5);
      for(let j=0;j<depth;j++)
        if(field((x+j*.6)/3,key+j/8)>.23+j/depth*.72)dot(x,top+j,"b0c3cf",.18+blade*.62);
    }
    if(options.mesa && top<prev){
      const s=field(x/8,key);
      bar(x,top,1,prev-top+random(7),edge,s*.57);
    }
    prev=top;
  }
}
function pine(x,y,h,c){
  line(x,y,x,y-h,c);
  for(let i=1;i<h;i++){
    const k=i/h;
    const w=Math.floor(k*h*(.07+random(18)/100));
    for(let s of [-1,1])line(x,y-h+i,x+w*s,y-h+i+Math.floor(w*.57),c);
  }
}
function forest(y,h,k,c) {
  for(let x=0;x<W;x++){
    const base=y-Math.floor(h*relief(x,k));
    bar(x,base,1,water-base,c);
    if(random(4)===1)pine(x,base,3+random(5)+random(7),c);
  }
}
function acacia(x,y,h){
  const c="18161a";
  for(let i=0;i<4;i++)path([[x+i,y],[x+i-5,y-12],[x+i-3,y-23],[x+i-10,y-h+6]],c);
  for(let i=0;i<20;i++){
    const dx=rnd(h),dy=y-h+Math.round(9*(dx/h)**2)+rnd(3);
    const mid=x+dx*.43;
    for(let j=0;j<2;j++)path([[x-3,y-14-j],[mid,dy+12-j],[x+dx*.81,dy+9-j],[x+dx,dy]],c);
    for(let a=0;a<14;a++){
      const u=rnd(10),v=dy+random(5);
      oval(x+dx+u,v,random(6)+1,1+random(3),c);
      dot(x+dx+u,v-4,c,.68);
    }
  }
  for(let j=0;j<45;j++) {
    const i=x+rnd(34);
    line(i,y+1,i+rnd(2),y-random(6),c);
  }
}

function reflect(id,p) {
  for(let y=water;y<100;y++){
    const d=y-water;
    for(let x=0;x<W;x++){
      const s=x+Math.floor((field(x/6,y*93)-.5)*(6+d*.72));
      const src=get(Math.max(0,Math.min(W-1,s)),water-2-Math.floor(d*(1.6+random(3)/4)));
      const light=blend(p[0],src,.8);
      dot(x,y,blend(ground,light,.92*unit((23-d)/21)));
    }
    for(let i=0;i<114;i++){
      const x=random(W);
      bar(x,y,random(19),1,random(3)?black:p[5],random(30)/100);
    }
    if(id==="ridge"||id==="lake"){
      const dx=id==="lake"?-62:51;
      for(let i=0;i<4;i++)bar(C+dx+rnd(13)-9,y,4+random(16),1,p[4],random(65)/100*(1-d/23));
    }
  }
}
for(const [id,p] of Object.entries(worlds)) {
  sheet(W,100);seedWith(327);
  atmosphere(id,p);
  if(id==="ridge"){
    ridge(50,48,434,"9d5640","ffbe77",{mesa:true});
    ridge(58,39,38,"5c3830","da7347",{mesa:true,profile:d=>10*Math.exp(-((d/93)**2))});
    glow(C+51,54,137,41,"ffb649",.77);
    ridge(74,21,9,"312529","bb6953");
    poly([[C-190,78],[C-111,72],[C-81,66],[C-44,65],[C-20,68],[C+11,78]],"17171a");
    acacia(C-37,68,35);acacia(C-93,73,14);
    for(let i=0;i<130;i++){
      const x=C+rnd(185),y=75;
      line(x,y+3,x+rnd(2),y-random(5),"14151a");
    }
  }else if(id==="sydney"){
    cities.sydney();
  }else if(id==="melbourne"){
    cities.melbourne();
  }else if(id==="tehran"){
    cities.tehran({ridge,field});
  }else{
    const peaks=[[-320,21,183],[273,22,142],[591,13,84]];
    const profile=d=>-peaks.reduce((s,[x,h,r])=>s+h*unit(1-Math.abs(d-x)/r),0);
    ridge(51,54,871,"233748","b5c5cb",{snow:true,profile});
    ridge(61,30,712,"243544","627984");
    glow(C,58,192,33,"8299a8",.42);
    forest(84,17,823,"15252f");
    forest(89,24,496,ground);
    for(let i=0;i<15;i++)pine(C+91+rnd(25),77,15+random(30),black);
    bar(C+3,59,58,18,black);poly([[C-4,59],[C+22,51],[C+64,56],[C+64,62],[C-4,62]],ground);
    bar(C+6,63,26,10,"c38859");bar(C+8,64,22,8,"f2c287");
    for(let k=0;k<4;k++)bar(C+11+k*6,62,1,12,black);
    bar(C+44,65,13,3,"b77f4f");
    glow(C+24,68,58,24,"ff9e43",.44);
  }
  bar(0,76,W,2,black);
  if(id==="tehran")cities.boulevard();
  else reflect(id,p);
  texture(4,(x,y)=>smooth((y+2)/16)*smooth((100-y)/14)*smooth((C-Math.abs(x-C))/224)*(.18+.82*smooth((815-Math.abs(x-C))/540)));
  save(id);
}

// One narrow strip cut from the atlas per frequency. Slits are spaced ten
// physical pixels apart. Their side lights and broken reflections soften the grid.
for(const [id,p] of Object.entries(worlds)){
  if(id==="lake")continue;
  const n=64,step=10,shades=ramp(p[4],id==="melbourne"?"e2d0b6":"ced1c0",p[5]);
  seedWith(231);
  sheet(n*step,60);
  for(let i=0;i<n;i++){
    const x=i*step,c=shades(smooth(i/61));
    for(let y=0;y<60;y++){
      const a=.9-.47*smooth(y/46);
      bar(x+1,y,8,1,ground,.29);
      bar(x+2,y,5,1,c,a*.29);
      bar(x+3,y,3,1,c,a*(id==="melbourne"&&y%4===3?.26:1));
      if(i%3!==0)dot(x+4,y,c,.49);
    }
    bar(x+3,0,3,1,blend(c,milk,.54));
    bar(x+3,1,3,1,c);
  }
  save(id+"-lights");
  sheet(n*step,22);
  for(let i=0;i<n;i++){
    const x=i*step,c=shades(smooth(i/61));
    for(let j=0;j<22;j++){
      const a=(1-j/22)**1.16*(.5+random(51)/100);
      if(random(8)===1)continue;
      const s=rnd(2);
      bar(x+2+s,j,4+random(3),1,c,a*.68);
      bar(x+3+s,j,2+random(2),1,c,a*.95);
    }
  }
  save(id+"-water");
}

const beacons={
  ridge:[[-39,78,bronze],[51,78,"ffba4d"],[114,74,bronze]],
  sydney:[[44,15,"ff7d56"],[-70,71,"ffce8a"],[101,51,"ffd29a"]],
  melbourne:[[-91,30,"ffc876"],[-41,58,"ffc781"],[79,12,"ff995c"]],
  tehran:[[-42,55,"ffba6e"],[51,8,"ff6748"],[50,29,"f8946c"]],
};
for(const [id,points] of Object.entries(beacons)){
  sheet(300,100);
  for(const [x,y,c] of points){
    const d=150+x;
    if(id==="ridge")glow(d,y,40,14,c,.4);
    else lamp(d,y,c,.94,10);
    for(let j=0;j<12;j++)bar(d-3+rnd(4),79+random(15),2+random(11),1,c,.34);
  }
  save(id+"-lamps");
}
sheet(300*5,76);
seedWith(7811);
for(let i=0;i<80;i++){
  const x=random(292)+4,y=random(76);
  for(let j=0;j<5;j++){
    const top=(y+j*15)%76;
    const u=j*300+x-((j*5)%15)+4;
    if(u<j*300+4||u>=j*300+299)continue;
    line(u,top,u-3,top+8,"b6cdd2",.06+(i%8)/100);
  }
}
save("rainfall");
sheet(120,40);seedWith(1993);
for(let y=0;y<40;y++)for(let x=0;x<120;x++){
  const n=cloud(x*1.9,y+3);
  dot(x,y,"ffe0b1",unit((n-.18)*1.5)*unit(1-Math.abs(60-x)/60)*unit(1-Math.abs(y-21)/20));
}
save("mist");

cities.vehicles();
