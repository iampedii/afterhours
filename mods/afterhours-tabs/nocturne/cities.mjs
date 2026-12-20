// Nocturne city plates. Coordinates are physical pixels at 2x.
// The 224 px interval between the stereo channels holds the main landmarks.
import {sheet,save,dot,bar,line,path,poly,oval,glow,lamp,blend,ramp,unit,smooth,texture,seedWith,random,rnd} from "./paint.mjs";
const C=960, W=2*C, ink="0e161f", blue="162737", gold="ffbb6c", pearl="fff4d7", ice="b6d8e3";
const skylinePalettes={
  sydney:["566377","30435c","152638"],
  melbourne:["43586a","253c4c","10232c"],
  tehran:["6d5962","433e52","222534"],
};
function skyline(id) {
  seedWith(140);
  const tehran=id==="tehran",melb=id==="melbourne";
  for(let layer=0;layer<3;layer++){
    const color=skylinePalettes[id][layer];
    const size=layer+1;
    for(let x=0;x<W;){
      const dx=x-C,w=4+random(5)+random(3*size);
      // Keep the negative space inside the bridge and around the central spires.
      const band=unit((Math.abs(dx)-99)/60)*unit((630-Math.abs(dx))/326);
      const h=(tehran?10:7)+random(5)+Math.floor(band*(tehran?8:29)*random(100)/100);
      const top=68+layer*5-h-(melb?random(5):0);
      bar(x,top,w,78-top,color);
      if(random(5))bar(x+1,top-1,w-3,2,color);
      if(random(5)===0){
        line(x+2,top,x+2,top-random(5),color);
        if(random(5)===0)dot(x+2,top-2,"e2856f");
      }
      bar(x+1,top,1,78-top,"edd7ce",.11);
      const win=random(3)?(tehran?"f4b475":"f6cc93"):ice;
      for(let y=top+2;y<77;y+=2+random(2)){
        const a=random(55)/100+.06*layer;
        for(let k=1;k<w-1;k+=2)if(!random(3))bar(x+k,y,1+random(2),1,win,a);
      }
      x+=w+random(3);
    }
    if(layer<2){
      glow(C-24,64,235,25,tehran?"ffad6e":"b8abb0",.42);
      glow(C+170,70,286,28,melb?"8395a7":"ffce98",.23);
    }
  }
  for(let j=0;j<230;j++){
    const x=C+rnd(637);
    lamp(x,70+random(6),random(4)?gold:ice,.29+random(47)/100,3+random(5));
  }
}
function glass(dx,y,w,c,lights,sun=false){
  const x=C+dx;
  bar(x,y,w,76-y,c);
  bar(x+2,y-2,w-6,3,c);
  bar(x+w*.65,y,Math.floor(w*.35),76-y,"101921",.67);
  for(let j=y+2;j<74;j+=3){
    const on=random(5)>1;
    bar(x+1,j,w-2,1,lights,.09);
    for(let i=1;i<w-2;i+=3)if(on&&random(3))bar(x+i,j,2,1,lights,.12+random(58)/100);
  }
  if(sun){
    line(x+1,y,x+1,70,lights,.44);
    line(x,y,x+w-2,y,lights,.81);
  }
}

// Sydney Harbour, looking west. The two chords of the arch have different
// radii. Cross-braces inside them remain distinct from the vertical hangers.
function harbourBridge(){
  const cx=C+44,r=57,steel="101a29",edge="8a9096";
  const height=(x,upper)=>Math.round((upper?16:24)+(upper?39:42)*(x/r)**2);
  const deck=53;
  for(let n=-r;n<=r;n++){
    const x=cx+n,y=height(n,true),v=height(n,false);
    bar(x,y,1,2,steel);dot(x,y-1,"ded6bf",.63);
    bar(x,v,1,2,steel);
    if(n%5===0){
      line(x,y,x,v,steel);
      if(v<deck)line(x,v,x,deck,"1c2631",.88);
    }
    if(n%6===0 && Math.abs(n)<51)dot(x,y-1,"ffd898",.92);
  }
  for(let n=-55;n<=50;n+=5){
    const i=(n+55)/5;
    line(cx+n,height(n,i%2===0),cx+n+5,height(n+5,i%2!==0),steel);
  }
  for(const sign of [-1,1]){
    const x=cx+sign*58;
    bar(x-6,63,13,13,steel);
    poly([[x-6,66],[x-4,35],[x+4,35],[x+6,66]],"3b3e49");
    bar(x-3,38,4,23,"866c5e");
    bar(x-3,42,2,12,"d0a779");
    bar(x-5,34,10,3,steel);
    line(x-4,35,x+3,35,"be9975");
    bar(x-4,41,8,1,"9a8b7f");
    for(let j=0;j<3;j++)bar(x-3+j*2,38,1,2,blue);
    bar(x-6,63,13,2,"957353");
    lamp(x-1,64,gold,.84,6);
    for(let i=0;i<6;i++){
      const u=x+sign*(8+i*15);
      bar(u,deck+3,3,20,blue);bar(u-1,deck+4,5,2,steel);
    }
  }
  bar(cx-r-90,deck,2*r+180,4,steel);
  line(cx-r-89,deck+2,cx+r+89,deck+2,edge,.79);
  for(let j=-131;j<132;j+=7){
    dot(cx+j,deck-1,"ffd295");dot(cx+j+1,deck-1,pearl,.84);
  }
  lamp(cx,15,"ec6a54",.84,5);
}
function operaHouse() {
  // Interleaved ridges of the two halls. Each roof has a concave mouth,
  // a bright tile face, narrow ribs and a shaded lower edge above the glass.
  const x=C-61;
  glow(x,57,94,45,"fff1cd",.36);
  bar(x-51,69,105,7,"20222a");
  poly([[x-48,69],[x-41,58],[x+36,57],[x+49,69]],"273141");
  for(let i=-43;i<42;i+=3)bar(x+i,60,2,8,"e6ad67",.32+random(56)/100);
  function shell(u,v,end,h,back=false){
    // u is the lip, end the heel; the cantilevered tip projects beyond the glass.
    const dir=Math.sign(end-u),width=Math.abs(end-u);
    for(let k=0;k<=width;k++){
      const t=k/width,xx=x+u+dir*k;
      const y0=Math.round(v+h*(1-Math.sqrt(1-t*t)));
      const y1=Math.round(v+h*Math.min(1,1.65*t+.27*Math.sqrt(t)));
      const c=blend(back?"b3bfcb":"fff1d4",back?"465c74":"697d92",t**1.3);
      for(let y=y0;y<=y1;y++){
        const light=unit((y-y0)/Math.max(1,y1-y0));
        dot(xx,y,blend(c,light<.52?"fff7dc":"4d637c",light<.52?.12:.4*light));
      }
      dot(xx,y0,back?"c2cdd6":"fff9df");
      if(t>.04&&t<.6)dot(xx,y1,"6d7c8b");
    }
    for(const t of [.31,.57,.78,.92]){
      const k=width*t;
      line(x+u+dir*k,v+h*(1-Math.sqrt(1-t*t)),x+end-2*dir,v+h,back?"627790":"ccd0cf",.4);
    }
  }
  shell(-29,36,1,27,true);shell(-12,24,24,40,true);
  shell(39,39,11,25,true);shell(47,48,30,16);
  shell(23,36,-5,28);shell(-13,29,13,35);shell(-36,39,-12,25);
  shell(-49,50,-29,14);shell(-24,46,-5,18);shell(4,50,24,15);
  for(let j=-45;j<46;j+=3){
    bar(x+j,65,2,3,"2b3440");dot(x+j,66,"fac679",.93);
  }
  bar(x-49,68,99,2,"88664b");bar(x-51,70,104,2,"e8b174");
  bar(x-53,72,108,2,"332d2c");bar(x-55,74,112,2,"bd865b");
  for(let i=-48;i<53;i+=13)lamp(x+i,72,gold,.85,6);
}
export function sydney(){
  skyline("sydney");
  for(const a of [[-213,38,19],[-197,19,16],[-179,34,18],[-154,32,16],[-139,42,18],[137,41,16],[159,24,19],[203,37,20],[251,39,13]])
    glass(...a,"213244",a[1]<30?gold:ice,true);
  glow(C+29,47,142,33,"f2a46c",.41);
  harbourBridge();
  operaHouse();
}

// Melbourne. Southbank through rain with the copper dome of Flinders Street,
// the gold crown of Eureka Tower and the fine lattice of the Arts Centre.
function artsSpire(x){
  const rim="ffd99a",steel="855943";
  glow(x,45,32,36,"ff9348",.34);
  for(const s of [-1,1]){
    for(let j=0;j<5;j++){
      const u=(6+j*4)*s;
      path([[x,14],[x+s,26],[x+u*.31,50],[x+u,68]],j%2?steel:rim,.93);
    }
    for(let j=0;j<11;j++){
      const y=21+j*4,r=.5+((y-16)/10)**1.55;
      line(x-s*r,y+4,x+s*r*.79,y,steel,.87);
      line(x,y,x+s*r,y,rim,.84);
    }
  }
  line(x,12,x,31,"fff5cd");
  for(let i=-18;i<=18;i++){
    const y=67-Math.round(9*Math.sqrt(1-(i/18)**2));
    bar(x+i,y,1,76-y,"283039");dot(x+i,y,rim);
  }
  lamp(x,12,"ff813f",.85,5);
}

function station(){
  const ochre="c88843",lampstone="ffd38b",rust="8d4727",brick="573326",green="295958";
  const x=C-41;
  glow(x,53,96,35,"ff9240",.34);
  // Long yellow facade with pilasters and arched windows.
  bar(x-68,50,119,25,rust);
  bar(x-68,47,104,4,ink);
  for(let j=-65;j<46;j+=7) {
    const u=x+j;
    bar(u,49,6,24,ochre);
    bar(u,49,1,24,lampstone);
    for(const y of [53,62]){
      oval(u+3,y,2,2,brick);bar(u+1,y,5,5,brick);
      bar(u+2,y,3,4,random(3)?lampstone:gold,.69);
      line(u+3,y,u+3,y+4,brick);
    }
    bar(u,49,6,1,lampstone);
  }
  for(let j=0;j<2;j++)bar(x-66,59+j*8,113,1,lampstone);
  // Station clock tower, including its recessed shaft and narrow green cap.
  const b=x-50;
  bar(b-5,32,11,36,"a56539");bar(b-4,34,7,33,"e1a450");
  for(let i=-3;i<=3;i+=3)bar(b+i,41,1,22,brick);
  bar(b-7,30,15,3,rust);bar(b-6,29,12,1,lampstone);
  poly([[b-5,29],[b-3,23],[b,16],[b+4,24],[b+6,29]],green);
  line(b-5,29,b,17,"9cb39c");line(b,15,b,22,lampstone);line(b,16,b+4,29,"659783");
  oval(b,36,4,4,brick);oval(b,36,3,3,pearl);
  line(b,34,b,36,ink);line(b,36,b+2,37,ink);
  // Barrel roofs behind the main entrance.
  for(let n of [-1,1]) {
    const u=x+25*n;
    oval(u,47,10,6,"184449");line(u-7,43,u+7,43,"427373");
    bar(u-11,48,22,2,gold);
  }
  // Weathered copper with individually lit vertical ribs.
  bar(x-14,35,29,13,ochre);bar(x-15,36,31,2,lampstone);
  for(let j=-12;j<=12;j+=4)bar(x+j,38,2,6,brick);
  for(let i=-15;i<=15;i++){
    const r=i/15;
    const top=36-13*Math.sqrt(1-r*r);
    const c=blend("5a9884","0e343c",unit(.38+r*.67));
    bar(x+i,Math.round(top),1,37-Math.round(top),c);
    dot(x+i,top,"93ae8f");dot(x+i,36,green);
  }
  for(let i=-2;i<=2;i++){
    path([[x+i,23],[x+4*i,28],[x+6*i,36]],i<1?"a1b685":"4f7665",.89);
  }
  bar(x-3,17,7,7,green);bar(x-2,18,4,4,ochre);
  bar(x,17,1,6,ink);oval(x,16,3,2,"497769");line(x,10,x,14,pearl);
  for(const sign of [-1,1]){
    const u=x+sign*15;
    bar(u-3,36,7,35,ochre);bar(u-1,37,3,31,brick);
    bar(u-3,41,7,2,lampstone);
    oval(u,36,3,4,green);line(u,29,u,33,gold);
  }
  poly([[x-18,49],[x,39],[x+19,49],[x+18,70],[x-18,70]],"e3a353");
  path([[x-18,49],[x,39],[x+18,49]],lampstone);
  oval(x,58,12,11,brick);oval(x,58,10,9,"23353d");
  bar(x-12,58,25,12,brick);
  for(let i=-4;i<=4;i++){
    const a=i*Math.PI/8;
    line(x,58,x+Math.sin(a)*10,58-9*Math.cos(a),"d7985b");
  }
  line(x-12,58,x+12,58,lampstone);
  oval(x,45,4,4,brick);oval(x,45,3,3,pearl);
  line(x,43,x,45,ink);dot(x+1,46,ink);
  for(let i=-10;i<=10;i+=4)oval(x+i,61,1,1,pearl);
  for(let i=-10;i<=10;i+=5)bar(x+i,64,3,6,"ffc37b");
  for(const i of [-26,-15,15,26])lamp(x+i,56,gold,.61,9);
}

export function melbourne(){
  skyline("melbourne");
  for(const [u,v,w] of [[-161,23,20],[-132,31,19],[-82,34,19],[-16,41,17],[7,30,13],[48,39,11],[111,29,17],[140,20,18],[185,34,21]])
    glass(u,v,w,"203747",ice,true);
  const x=C+25;
  glass(25,13,19,"142b3a","7caec0");
  bar(x+1,10,13,10,"b78c4e");bar(x+14,10,4,12,"795136");
  bar(x+1,11,1,47,"d15536");line(x+4,11,x+4,19,"ebcd8e");
  for(let j=12;j<20;j+=3)bar(x+3,j,15,1,"f8d690",.77);
  bar(x+14,22,4,25,"305b71");
  for(let j=22;j<56;j+=5)bar(x+2,j,16,1,"93b6b8",.56);
  lamp(x+12,10,"ff693f",.74,4);
  artsSpire(C+79);
  station();
  for(let i=0;i<390;i++){
    const x=C+rnd(569),y=random(66);
    line(x,y,x-2,y+6,"a8c0cc",.04+random(9)/100);
  }
  // Bridge and tram wire. Leave the gold-lit station visible above it.
  bar(C-166,73,332,4,ink);
  bar(C-163,74,326,1,"a48b6d");
  line(C-121,58,C+122,58,"2a2a2b",.6);
  for(let dx=-121;dx<125;dx+=34){
    const u=C+dx;
    bar(u-3,72,7,5,"172529");
    line(u,72,u,54,ink);line(u,54,u+4,54,ink);
    lamp(u+4,55,"ffc265",.85,5);
  }
}


// Tehran. A foreshortened view over a boulevard, backed by the Alborz.
function milad(x) {
  const bronze="ab785a",light="ffda9d",dark="2e2c39";
  poly([[x-5,73],[x-2,35],[x+2,35],[x+5,73]],"826860");
  line(x-2,71,x-1,35,light);line(x+2,71,x+1,35,"553f40");
  bar(x-1,18,3,8,dark);
  line(x,9,x,24,"f0d5bb");
  bar(x-1,15,3,2,"e9965d");bar(x-2,19,5,2,dark);
  lamp(x,8,"fa6740",.92,6);
  poly([[x-4,22],[x+5,22],[x+8,27],[x+11,30],[x+8,34],[x+4,38],[x-4,38],[x-8,34],[x-10,30],[x-7,27]],dark);
  for(let j=0;j<3;j++){
    const w=4+j*2;
    bar(x-w,23+j*2,2*w+1,1,j===1?bronze:light);
  }
  bar(x-10,30,21,1,"ffe7b1");bar(x-8,32,17,1,"ebb36f");
  for(let j=-8;j<=8;j+=3)line(x+j,30,x+j*.47,37,bronze);
  bar(x-4,37,9,2,"583c37");
  bar(x-4,38,8,1,light);
  glow(x,30,28,15,"e79253",.4);
  for(let i=0;i<5;i++)bar(x-8+i,70-i,16-i*2,2,dark);
}
function azadi(x){
  // Tapered limestone piers. Evaluate the two arch profiles at each pixel
  // so even a very small render preserves the negative space under the vault.
  const stone="ead3af",cream="ffebc4",side="917b73",tile="427b85";
  const crown=24,base=75;
  glow(x,65,82,44,"f5be78",.36);
  for(let s of [-1,1]){
    for(let y=crown;y<=base;y++){
      const t=(y-crown)/(base-crown);
      const u=unit((y-48)/27);
      const outer=16+4*t+19*t**3;
      const inner=y<=47?0:1+13*(1-(1-u)**2)+2*u;
      const lip=inner+2+u*5;
      for(let a=Math.ceil(inner);a<outer;a++){
        const t0=unit((a-lip)/(outer-lip));
        let c=blend(stone,cream,.4-t0*.29);
        if(a>outer-(3+7*t*t))c=blend("695f63","bd9a72",1-t);
        else if(y>47 && a<lip)c=blend("244955",tile,(a-inner)/(lip-inner));
        else if(y>32 && Math.abs(a-(3+22*t*t))<1)c=side;
        else if((y+Math.round(a/9))%5===0)c=blend(c,side,.25);
        dot(x+s*a,y,c);
      }
      if(y>47)dot(x+s*Math.round(lip),y,cream);
      dot(x+s*Math.floor(outer),y,side);
    }
    for(let j=0;j<3;j++){
      const track=[];
      for(let y=33;y<=74;y++){
        const t=(y-33)/42;
        track.push([x+s*(8+j*2+(.3+j*.12)*t+(20+j)*t*t),y]);
      }
      path(track,"827365",.55);
    }
    line(x+s*15,27,x+s*15,35,cream);
    line(x+s*13,35,x+s*3,40,"a68b74",.69);
    line(x+s*36,75,x+s*20,75,cream);
    lamp(x+s*28,73,"ffb25b",.96,7);
  }
  bar(x-16,crown,33,2,cream);bar(x-13,crown+3,27,5,"66585a");
  for(let a=-12;a<=12;a+=3){
    bar(x+a,crown+3,2,5,"bf9a71");bar(x+a,crown+4,1,3,"262935");
  }
  bar(x-13,crown+8,27,1,cream);
  // Vault at the apex with a thin band of turquoise tiles.
  for(const s of [-1,1])path([[x+9*s,54],[x+5*s,49],[x,46]],"63959d");
  dot(x,35,"a88e70");
}
export function tehran({ridge,field}) {
  // The distant snow stays pale even after the southern ridges fall into shade.
  const peaks=[[-426,25,143],[-236,22,128],[-144,27,98],[-61,13,81],[5,30,93],[99,16,67],[174,25,81],[352,20,122],[550,29,167]];
  const profile=d=>-peaks.reduce((v,[x,h,r])=>v+h*unit(1-Math.abs(x-d)/r),0);
  ridge(48,35,518,"675466","edd1c1",{snow:true,profile});
  for(let u=0;u<W;u++){
    const y=41-9*field(u/48,308);
    for(let j=0;j<17;j++)dot(u,y+j,"d6948a",.17*unit(j/6));
  }
  ridge(47,32,714,"473e51","a68189");
  ridge(56,18,991,"303045","796175");
  glow(C+12,50,266,33,"f5986d",.47);
  skyline("tehran");
  for(const [u,v,w] of [[-241,47,9],[-149,49,11],[-123,39,8],[-98,44,9],[-86,51,11],[8,46,8],[20,42,7],[30,51,14],[81,47,12],[113,43,13],[143,39,7],[201,45,13]]){
    glass(u,v,w,"2c2b3c","ffc675");
  }
  for(let j=0;j<150;j++){
    const x=C+rnd(340),y=65+random(10);
    if(j%6===0)lamp(x,y,gold,.73,5);
    else bar(x,y,random(3)+1,1,gold,.6);
  }
  milad(C+51);
  for(let i=0;i<65;i++){
    const x=C+rnd(167);
    oval(x,73,random(5)+2,random(4)+3,"181c29");
  }
  azadi(C-42);
  for(const i of [-116,-92,5,17,74,100]){
    const u=C+i;
    line(u,61,u,76,ink);line(u-3,61,u+3,61,ink);
    for(let s of [-1,1])lamp(u+s*4,62,"ffaf63",.84,6);
  }
}
export function boulevard(){
  bar(0,77,W,23,"151522");
  for(let i=0;i<340;i++){
    const x=random(W),y=78+random(18);
    bar(x,y,random(32)+4,1,y<84?gold:"e38354",.03+random(13)/100);
  }
  for(let y of [78,84,91])bar(0,y,W,1,"0b1019");
  for(let x=C-324;x<C+325;x+=22)bar(x,86,10,1,"be9f93",.28);
  for(let i=0;i<110;i++){
    const x=C+rnd(568),y=79+random(12),color=y<86?"f8964e":"ffcf9d";
    if(Math.abs(x-C)<90)continue;
    bar(x,y,3+random(26),1,color,.31);
    lamp(x,y,color,.49,4);
  }
}


// Small foreground plates. Waterline and rail align with the static shore.
export function vehicles(){
  seedWith(6621);
  sheet(68,26);
  for(let i=0;i<20;i++)bar(random(45),17+random(6),3+random(13),1,ice,.16+random(28)/100);
  for(let i=0;i<16;i++)bar(23+random(32),18+random(8),2+random(5),1,gold,.12+random(41)/100);
  poly([[17,13],[63,13],[58,18],[22,18]],"0b2d2f");
  line(19,14,60,14,"60a39a");
  bar(22,9,35,5,"ebcb81");bar(21,8,38,2,"d9ac63");
  for(let i=0;i<8;i++)bar(24+i*4,10,3,3,"22373c");
  bar(31,4,21,4,"b3934c");bar(29,4,25,1,"f7dfba");
  for(let j=0;j<5;j++)bar(32+j*4,5,2,2,"202b31");
  bar(36,1,4,3,ink);line(45,0,45,4,"dfbe92");
  lamp(59,12,"cbe9ec",.98,5);lamp(22,11,"f17649",.71,4);
  for(let i=0;i<6;i++)dot(28+i*4,10,pearl,.75);
  save("ferry");

  sheet(52,18);
  for(let u of [9,35])bar(u,15,7,3,ink);
  path([[23,6],[17,3],[24,0],[31,3],[23,6]],ink);
  bar(19,0,10,1,ink);bar(14,5,22,1,"dfc891");
  bar(3,8,46,8,"153d35");bar(6,6,40,10,"266351");
  bar(5,7,42,5,"edd396");bar(6,6,40,1,"385450");
  for(let i=0;i<10;i++){
    const x=6+i*4;
    bar(x,8,3,3,"433a32");
    bar(x,8,2,2,i%3?"ffd988":"b09362");
  }
  bar(3,13,46,1,"d9bb6e");bar(20,7,5,9,"184232");
  bar(21,8,3,5,"eabe73");
  lamp(4,13,"fff4d4",1,5);lamp(48,14,"fc6939",.86,3);
  save("tram");

  for(const warm of [true,false]){
    sheet(108,10);
    for(const u of [24,69,90]){
      const c=warm?"ff4932":"ffd299",w=12+random(11);
      for(let k=0;k<w;k++)bar(warm?u+k:u-k,4,1,1,c,.82*(1-k/w)**2);
      lamp(u,4,c,1,5);dot(warm?u+3:u-3,4,pearl,.91);
      bar(warm?u:u-6,6,7,1,c,.39);
    }
    save(warm?"tail":"head");
  }
}
