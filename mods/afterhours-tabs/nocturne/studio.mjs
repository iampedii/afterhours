// Interior in profile. Source text, paws and spill light are separate plates.
import {sheet,save,dot,get,bar,line,path,poly,oval,glow,blend,ramp,unit,smooth,texture,seedWith,random,rnd} from "./paint.mjs";
const ink="0a0d10",shadow="15181b",iron="303337",steel="61676c",warm="e7a46b",
  pale="ffe2a1",ice="a6d5df",light="78afc0",fur="876447";
const W=344;
seedWith(4927);
sheet(W,100);
// Barely visible workshop. A warm pool at the left balances the cool screen.
glow(126,52,159,62,"304555",.62);
glow(236,51,119,65,"835940",.48);
for(let j=0;j<14;j++){
  const y=12+j*5;
  bar(76,y,218,2,"718897",.064);
}
for(let x of [142,150,263,269])bar(x,4,3,81,ink,.54);
poly([[269,81],[279,28],[282,24],[308,24],[313,27],[307,65],[302,85]],ink);
path([[278,34],[281,26],[285,24],[307,24],[312,27],[309,52]],"554337");
bar(284,26,21,2,iron);line(310,30,305,61,"302b28");
// Adjustable spun metal task lamp, hinge, spine, felt pad.
glow(44,54,51,52,"d57c35",.75);
for(let y=36;y<84;y++)for(let x=11;x<77;x++){
  const t=(y-36)/48,fx=1-Math.abs((x-45-t*6)/(9+t*21));
  dot(x,y,pale,unit(fx*3)*(.31-.15*t));
}
bar(13,79,28,3,ink);line(16,78,34,78,steel);
for(const d of [0,3]){
  line(24+d,78,11+d,45,ink);
  line(11+d,45,37+d,21,ink);
}
line(11,43,36,20,steel);line(39,22,43,28,shadow);
oval(13,45,3,3,ink);dot(13,45,warm);
poly([[35,32],[37,27],[45,24],[51,26],[57,33],[57,35],[34,38]],ink);
path([[34,34],[37,27],[42,25],[48,25],[53,29]],"756251");
line(34,37,56,34,"c28247");line(35,38,56,35,"fff4ce");
glow(46,39,22,10,"ffbe68",.82);line(38,38,53,36,"fff3ca");
// Weighted mug with a narrow lit rim, resting on closed notebooks.
bar(30,74,34,8,ink);bar(32,75,30,2,"644733");bar(34,78,33,2,"302725");
line(31,74,60,74,warm);oval(39,65,5,6,ink);oval(39,65,3,4,"71523a");
poly([[40,57],[54,57],[53,73],[42,73]],"1d1919");
bar(42,58,2,12,"744834");bar(44,58,1,9,"a56538");bar(49,58,4,15,ink);
line(40,57,54,57,pale);dot(52,58,warm);
glow(121,42,83,47,"5790a6",.48);
// Monitor turned towards the seat, with a substantial central stand.
bar(96,61,7,20,ink);bar(100,65,2,15,"555450");bar(82,80,39,2,iron);
poly([[59,19],[138,13],[141,15],[141,66],[62,68],[58,66]],ink);
path([[59,20],[61,18],[138,12],[140,14]],"535e62");line(59,21,59,65,"584536");
line(61,19,91,17,"ad7c52");line(141,16,141,63,"4c6873");
for(let x=63;x<138;x++){
  const t=(x-63)/75,top=Math.round(22-5*t);
  for(let y=top;y<64;y++)dot(x,y,blend("152431","27444f",.24+.57*t+.11*Math.sin(y/24)));
  dot(x,top,light,.44);
}
bar(65,23,9,40,"142029",.88);
for(let i=0;i<9;i++)bar(66,25+4*i,2+random(6),1,"86a5aa",.56);
for(let i=0;i<4;i++)bar(77+i*12,22,8+random(3),1,i?"607983":"9bbac2");
bar(75,25,1,36,"45606c");bar(125,20,1,42,"172931");
for(let i=0;i<30;i++)bar(128,23+i,random(8),1,"799aa3",.42);
bar(64,62,73,2,"496b77");bar(79,62,18,1,"8ebeca",.74);
dot(135,65,"94dbce");line(65,67,138,65,"35454a");
// Walnut desk and keyboard vanish into the room at both ends.
bar(0,82,341,5,ink);bar(9,87,317,3,"171619");
for(let x=0;x<342;x++){
  const t=unit(1-Math.abs(x-49)/136);
  dot(x,82,blend("35434b","bd8654",t),.91);
  dot(x,83,blend("2c3741","714628",t),.9);
}
bar(11,84,313,1,"5b4838",.56);bar(22,87,7,13,ink);
bar(117,80,84,2,iron);bar(124,78,74,2,ink);
for(let k=0;k<18;k++)bar(124+k*4,78,3,1,blend("81969e",light,random(100)/100),.69);
texture(2,(x,y)=>smooth(x/22)*smooth((344-x)/69)*smooth(y/11)*smooth((100-y)/14));
save("studio");
texture(0,(x,y)=>smooth((x-52)/9)*smooth((294-x)/21));
save("compact");

sheet(48,128);seedWith(55);
for(let y=0;y<128;y+=4){
  const start=2+Math.floor((y/20)%3)*4;
  if(random(8)===0)continue;
  for(let x=start;x<42;){
    const w=Math.min(3+random(11),45-x);
    const c=["8bb8c0","d9b690","abc6c3","6d9eae"][random(4)];
    bar(x,y,w,1,c,.94);bar(x,y+1,w-random(3),1,c,.49);
    x+=w+1+random(4);
    if(random(5)===0)break;
  }
}
save("lines");

sheet(154,86);
glow(45,40,79,48,"89d4f0",.32);glow(80,49,74,34,"84c3db",.2);
save("spill");

// Spotted hyena. A long blunt muzzle, a powerful neck, high withers,
// rounded dark ears and an irregular pattern of spots in the short coat.
sheet(W,100);
seedWith(5343);
function patch(x,y,w,h,c){
  oval(x,y,w,h,c);
  for(let j=0;j<9;j++)oval(x+rnd(w),y+rnd(h),1,random(2),c,.81);
}
const flank=ramp("ad8058","806044","513e30","292526","151518");
const shoulder=[[216,29],[244,17],[257,20],[272,32],[282,38],[287,46],[295,51],[303,66],[310,83],[213,83],[207,77],[214,61],[225,51]];
poly(shoulder,"372921");
for(let y=17;y<83;y++)for(let x=205;x<312;x++){
  if(get(x,y)[0]===0)continue;
  const distance=Math.hypot((x-223)*.9,y-42);
  const t=unit(distance/74+.15*Math.cos((x-191)/21)+rnd(5)/100);
  dot(x,y,flank(t));
}
for(let j=0;j<71;j++){
  const x=226+random(77),y=33+random(48);
  if(get(x,y)[0]&&random(2))patch(x,y,2+random(3),1+random(3),"221e1c");
}
// Bristled crest and the backlit edge of the neck.
for(let k=0;k<59;k++){
  const x=244+k,y=20+Math.floor(.62*k+.004*k*k)+rnd(2);
  line(x,y+6,x+4+rnd(3),y-random(7),k<34?"211c1b":"14151a");
  if(random(4)===0)line(x+1,y+2,x+6,y-2,fur,.61);
}
poly([[228,51],[235,51],[258,64],[282,82],[212,82],[217,69]],"2c2927",.77);
poly([[220,58],[233,54],[245,62],[228,77],[211,83],[201,73]],"15191c",.79);
for(const [x,y,w] of [[247,43,3],[253,52,3],[241,55,2],[267,58,4],[261,68,2],[279,64,3],[279,76,4],[253,64,3],[247,73,2],[264,47,3]])patch(x,y,w,w-1,"1c1a18");
// Far ear.
poly([[215,32],[206,21],[205,14],[208,10],[213,10],[224,18],[227,30]],"352e26");
path([[215,31],[207,21],[205,14],[208,10],[213,10],[223,17]],light,.9);
poly([[215,26],[208,17],[209,13],[214,15],[220,22]],ink);
const skull=[[169,48],[173,46],[188,43],[195,38],[200,31],[204,28],[210,22],[217,20],[225,19],[239,23],[245,35],[240,51],[226,60],[207,64],[195,63],[181,62],[174,59],[171,55]];
poly(skull,fur);
for(let y=18;y<66;y++)for(let x=165;x<245;x++){
  if(get(x,y)[0]!==135)continue;
  const t=.15+Math.hypot((x-207)*.78,y-30)/47;
  dot(x,y,flank(unit(t+rnd(6)/100)));
}
poly([[201,32],[209,25],[226,20],[217,29],[213,36],[206,37]],"bea173",.72);
poly([[210,40],[219,32],[226,33],[235,42],[229,51],[215,58],[205,54],[199,47]],"96734c",.71);
poly([[205,52],[218,54],[232,47],[225,58],[216,64],[201,65],[185,62]],"343333");
for(let j=0;j<35;j++){
  const x=205+random(25),y=46+random(12);
  line(x,y,x+5,y+3,random(3)?"ae936c":"292622",.36);
}
for(const [x,y,r] of [[216,31,1],[220,39,1],[223,45,2],[213,46,1],[217,49,1],[209,42,1],[208,26,1],[228,53,2],[237,42,2],[233,49,2]])oval(x,y,r,r,"322920",.93);
// The near ear opens towards the monitor.
poly([[225,35],[225,23],[228,14],[235,7],[241,6],[246,9],[248,17],[246,25],[241,30],[234,35]],"674e36");
poly([[228,31],[228,21],[232,14],[237,10],[243,10],[245,17],[242,24],[235,30]],"211a17");
poly([[232,30],[232,20],[237,15],[243,14],[242,19],[237,21]],"413022");
path([[225,28],[226,18],[230,12],[236,7],[242,7],[245,9]],"a99676");
path([[226,21],[230,12],[235,8],[240,6]],ice,.91);
for(let i=0;i<14;i++){
  const x=229+random(7),y=24+random(7);
  line(x,y,x+rnd(2),y-6,random(3)?"8c7655":"ab9368",.58);
}
// Long black mask with the light falling off along the underside.
poly([[169,48],[190,42],[200,38],[207,42],[201,49],[203,57],[217,61],[211,65],[183,64],[174,60]],"262628");
poly([[172,52],[185,46],[197,43],[204,42],[197,48],[186,52]],"3d4141");
poly([[169,48],[179,47],[182,49],[179,54],[173,56],[169,53]],ink);
poly([[177,58],[185,59],[200,55],[201,58],[191,62],[182,62]],"141619");
path([[178,59],[186,59],[201,55],[207,56]],"0a0e12");
path([[179,60],[186,62],[194,61]],"839290",.67);
path([[174,47],[188,43],[194,39],[201,30],[206,27],[212,22],[217,21]],ice,.94);
line(170,48,176,48,"dae8df");line(170,50,169,51,"8197a0");dot(176,51,steel);
for(let i=0;i<22;i++){
  const x=179+random(13);
  dot(x,53+random(4),random(3)?"555b55":"889390",.58);
}
for(let i=0;i<5;i++)line(184+i*2,55+i%2,174+i*2,60+i%3,"8c9794",.34);
// Recessed eye under the brow, one small corneal reflection.
poly([[195,39],[203,34],[213,34],[207,40],[199,42]],"262321");
line(198,36,208,32,"cab683");line(201,35,209,33,ice,.77);
line(200,38,207,36,"101213");line(202,39,207,38,"8c713c");
bar(202,37,3,2,"daac55");dot(203,37,"ffe9bd");dot(204,38,"1f1a11");
for(let i=0;i<64;i++){
  const x=206+random(26),y=58+random(9);
  line(x,y,x+2,y+4,random(5)?"211f1e":"494841",.53);
}
texture(5,(x,y)=>smooth((319-x)/38)*smooth((85-y)/4));
save("profile");
texture(0,(x,y)=>smooth((294-x)/23));
save("shoulder");

// Hands change only at the keys. The elbows remain planted on the desk.
sheet(128*6,22);
for(let i=0;i<6;i++){
  seedWith(723);
  for(const near of [false,true]){
    const x=i*128+(near?33:6),y=(near?12:10)+[0,1,4,2,0,0][(i+(near?3:0))%6];
    const dark=near?"292622":"1c2225",key=near?"987351":"59727a";
    poly([[x,y],[x+4,y-3],[x+12,y-6],[x+19,y-6],[x+26,y-3],[x+40,8],[x+66,3],[x+82,9],[x+90,15],[x+82,20],[x+45,20],[x+21,16],[x+14,14],[x+3,y+3]],dark);
    poly([[x+7,y-3],[x+17,y-5],[x+30,y-1],[x+51,8],[x+64,5],[x+75,11],[x+60,16],[x+24,14]],key,.66);
    for(let j=0;j<9;j++)patch(x+29+random(42),9+random(6),1+random(2),1,"191918");
    for(let j=0;j<3;j++){
      const xx=x+6*j;
      line(xx,y+1,xx+5,y-3,"71644f");
      line(xx,y+2,xx+4,y-1,ink);
      line(xx+1,y-1,xx+5,y-4,near?"9eb3ac":light);
    }
    path([[x+2,y-2],[x+13,y-6],[x+19,y-6],[x+26,y-3],[x+34,8]],near?"9cbcc1":"718992");
  }
}
texture(3);
save("typing");
