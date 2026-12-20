import {masonry} from '../../architecture/materials.js'
import {face,run,sides,pi,pediment,arch,door,opening,trim,lead,slate,iron,pane,oak,gilt} from '../../architecture/range.js'
import {house,shell,hip,sash,boundary,belt,outbuilding,stone,buff,brick,red,green} from '../east/oldHeadingtonFabric.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'

// Kingston Bagpuize, Berkshire, c.1907. OS 25-inch SU4098 (Church Close)
// and SU4097 (park 93–95). EA 1 m DSM less DTM, E440708–440747:
// the church ridge reaches 8 m, the centre of the house 15 m.
// The modern Earth tile has no measurable roof triangles at these sites.
const ashlar='#cdb895',dress='#dbc8a8',dark='#4a443b'

function roundHead(f,x,y,w,h){
  const r=w/2
  f.box(x,y+h/2,.04,w,h,.093,pane)
  for(let j=0;j<9;j++){
    const t=(j+.5)/9
    f.box(x,y+h+r*t,.047,w*Math.sqrt(1-t*t),r/9+.005,.093,pane)
  }
  for(let i=-2;i<=2;i++)f.box(x+i*w/4,y+h/2,.108,i%2?.044:.07,h,.066,trim)
  for(let i=0;i<=5;i++)f.box(x,y+i*h/5,.122,w,.054,.074,trim)
  for(let i=1;i<6;i++)f.beam(x,y+h,.128,x+r*Math.cos(i*pi/6),y+h+r*Math.sin(i*pi/6),.128,.042,trim)
  arch(f,x,y+h,r+.046,r+.046,.111,.13,trim)
  f.box(x,y-.065,.116,w+.32,.132,.307,dress)
}

function coins(f,x,h){
  const n=Math.round(h/.42)
  for(let i=0;i<n;i++)f.box(x,(i+.5)*h/n,.057,i%2?.64:.88,h/n-.02,.16,ashlar)
}

function archedBay(f,x,w){
  const r=w/2
  f.box(x,2.49,.07,w,4.45,.13,'#ae966e')
  for(let j=0;j<10;j++){
    const t=(j+.5)/10
    f.box(x,4.715+r*t,.077,w*Math.sqrt(1-t*t),r/10+.01,.13,'#ae966e')
  }
  for(const k of sides)for(let j=0;j<10;j++)
    f.box(x+k*(r+.18),.54+j*.44,.13,j%2?.52:.38,.421,.28,ashlar)
  arch(f,x,4.73,r+.19,r+.19,.154,.38,ashlar)
  for(let i=1;i<12;i++){
    const a=i*pi/12
    f.box(x+(r+.22)*Math.cos(a),4.73+(r+.22)*Math.sin(a),.16,.28,i===6?.71:.49,.33,dress,0,a-pi/2)
  }
  roundHead(face(f,0,.16),x,2.02,1.39,2.47)
}

// St John the Baptist. NHLE 1368533, John Fidel 1799–1800, with Dolby's
// 1882 west entrance. South return, ashlar arches and octagonal lantern
// from Geograph 1356969 (N. Macneill). Grille pattern and vane inferred.
function church(s){
  const f=run(-10282.5,8398.6,-10266.8,8395.8)
  const rear=shell(f,8.44,6.65,1.69,stone,slate,true)
  for(const side of [f,rear]){
    const south=side===f
    side.box(0,.28,.046,f.w,.66,.17,ashlar)
    side.box(0,6.5,.127,f.w+.24,.23,.4,dress)
    for(const k of sides)coins(side,k*(f.w/2-.38),6.5)
    archedBay(side,south?-3.54:3.54,2.54)
    if(!south)archedBay(side,-3.57,2.54)
  }
  const chapel=face(f,3.58,1.68)
  chapel.w=7.09
  shell(chapel,1.68,6.66,.75,stone,slate,true)
  archedBay(chapel,0,2.87)
  for(const k of sides)coins(chapel,3.16*k,6.51)
  const west=face(f,-f.w/2,-4.22,-pi/2),east=face(f,f.w/2,-4.22,pi/2)
  for(const end of [west,east]){
    pediment(end,0,6.56,8.41,1.63,buff)
    for(const k of sides)coins(end,k*3.86,6.5)
  }
  const apse=face(east,0,1.85)
  apse.w=3.28
  shell(apse,1.87,6.29,1.13,stone,slate,true)
  archedBay(apse,0,2.57)
  for(const k of sides){
    const bevel=face(east,2.14*k,.93,k*.51)
    bevel.box(0,2.82,-.43,2.23,6.88,.89,stone)
    bevel.box(0,6.37,-.36,2.46,.18,1.16,dress)
    bevel.obstacle(0,-.43,2.24,.92)
    roundHead(west,k*.73,3.68,1.07,1.4)
    west.cyl(1.29*k,1.64,.39,.174,.214,3.16,ashlar,12)
    for(const y of [.19,3.17])west.cyl(k*1.29,y,.38,.31,.31,.22,dress,12)
  }
  arch(west,0,4.43,1.86,1.83,.156,.32,ashlar)
  door(west,0,1.92,2.81,green)
  west.box(0,3.36,.32,3.47,.27,.86,dress)
  // Exposed timber lantern, louvres and lead ogee cap over the west bay.
  const lantern=face(west,0,-1.73)
  lantern.cyl(0,8.06,0,1.21,1.23,1.89,buff,8)
  lantern.cyl(0,9.76,0,.98,1.01,1.88,dark,8)
  for(let i=0;i<8;i++){
    const a=(i+.5)*pi/4,side=face(lantern,.944*Math.sin(a),.944*Math.cos(a),a)
    side.cyl(-.39,9.78,0,.066,.085,1.86,oak,7)
    for(let j=0;j<8;j++)side.box(0,9.07+j*.19,.023,.73,.102,.17,oak,0,0,.33)
  }
  for(const y of [8.87,10.67])lantern.cyl(0,y,0,1.24,1.22,.19,lead,8)
  lantern.cyl(0,10.96,0,.79,1.19,.49,lead,12)
  lantern.ball(0,11.05,0,.8,.66,.8,lead)
  lantern.cyl(0,12.04,0,.025,.054,1.32,iron,8)
  lantern.ball(0,11.73,0,.132,.15,.132,gilt)
  lantern.box(0,12.31,0,1.17,.047,.053,iron)
  lantern.box(-.31,12.58,0,.58,.181,.052,iron)
  parcel([[-10356,8375],[-10250,8356],[-10244,8414],[-10350,8428]],lawn)
  boundary([[-10252,8355],[-10247,8388]],1.19)
  boundary([[-10246,8394],[-10241,8415],[-10359,8428],[-10369,8377],[-10325,8367],[-10252,8355]],1.02)
  path([[-10227,8394],[-10247,8391],[-10255,8390],[-10268,8380],[-10285,8385],[-10290,8395],[-10286,8403],[-10266,8400],[-10255,8390]],1.68)
  path([[-10290,8395],[-10284,8394]],2)
  for(let j=0;j<7;j++)for(let i=0;i<11;i++){
    if((7*i+j)%6===1)continue
    const a=-10346+i*4.41+j*.52,b=8383+j*5.33-i*.86
    const g=run(a,b,a+.16,b+.76),h=.75+((i+j*3)%4)*.14
    g.box(0,h/2-.22,0,.72,h+.44,.15,buff)
    g.ball(0,h,0,.36,.23,.08,buff)
    g.box(0,.01,-.81,.8,.24,1.91,stone)
    g.obstacle(0,0,.76,.19)
  }
  for(const p of [[-10348,8381,10],[-10312,8419,9.3],[-10289,8373,10.7],[-10261,8411,9.2],[-10252,8374,11.7]])tree(s,...p)
}

// Kingston House, NHLE 1198912. Three central bays project on both
// sides. Seven-window west front, rusticated entrance and broken height
// of the parapets after Britain Express photograph 3409. Rear door,
// stack profiles and courtyard fenestration are interpreted.
function mansion(){
  const f=run(-10278.2,8573.9,-10280.1,8597.8)
  const d=12.4
  const wing=(f.w-10.17)/2
  for(const k of sides){
    const x=k*(5.085+wing/2)
    masonry(f,x,4.76,-d/2,wing,12.27,d,brick,0,'brick')
    f.block(x,-d/2,wing,d)
  }
  hip(f,f.w,d,10.9,2.47,lead)
  const centre=face(f,0,1.04)
  masonry(centre,0,6.18,-7.21,10.17,14.56,14.42,red,0,'brick')
  centre.block(0,-7.21,10.17,14.42)
  hip(centre,10.17,14.42,13.66,1.75,lead)
  for(const front of [f,face(f,0,-d,pi)]){
    const part=face(front,0,1.04)
    for(const [side,x] of [[front,-8.54],[front,8.54],[part,0]]){
      const w=x?6.91:10.2
      side.box(x,.31,.13,w,2.05,.31,ashlar)
      for(const y of [1.45,5.65,10.39,x?10.87:13.51])side.box(x,y,.081,w+.14,.23,.35,dress)
      for(const k of sides)coins(side,x+k*(w/2-.39),x?10.83:13.39)
    }
    for(let j=-3;j<=3;j++){
      const side=Math.abs(j)<=1?part:front,x=j*3.34
      if(j){
        opening(side,x,.72,1.17,.63,2,0,dress)
        roundHead(side,x,1.96,1.37,2.1)
      }
      sash(side,x,7.82,1.33,2.49,3)
      arch(side,x,9.15,.89,.25,.17,.18,ashlar)
      side.box(x,9.42,.16,.25,.39,.25,dress)
      if(Math.abs(j)<=1)sash(side,x,12.03,1.19,1.17,3)
    }
    pediment(part,0,13.62,10.34,1.93,red)
    part.cyl(0,14.27,.28,.39,.39,.13,pane,16,0,pi/2)
    part.box(0,14.27,.38,.79,.07,.12,dress)
    for(const k of sides){
      part.box(.49*k,2.89,.19,.94,2.98,.24,green)
      for(let j=0;j<3;j++)part.box(k*.49,1.93+j*.91,.71-.37,.71,.69,.06,oak)
      for(let j=0;j<9;j++)part.box(k*1.23,1.59+j*.34,.26,.49,.319,.49,ashlar)
      part.cyl(k*.99,7.86,.22,.116,.145,2.88,ashlar,10)
    }
    part.box(0,5.57,.45,3.97,.33,1.13,dress)
    arch(part,0,4.29,1.15,.95,.32,.39,ashlar)
    part.box(0,4.48,.11,1.92,.58,.13,pane)
    for(let i=0;i<9;i++)part.box(0,1.26-i*.16,.44+i*.304,2.94,.19,.34,ashlar)
    part.obstacle(0,.91,2.93,1.88)
  }
  for(const k of sides){
    const end=face(f,k*f.w/2,-d/2,k*pi/2)
    for(const x of [-3.96,0,3.96]){
      roundHead(end,x,1.96,1.43,2.1)
      sash(end,x,7.82,1.46,2.51,3)
    }
    const pair=face(f,k*5.31,-d/2,k*pi/2)
    for(const x of [-3.03,3.03]){
      pair.box(x,14.1,0,1.5,4.89,.93,red)
      pair.box(x,16.61,0,1.73,.35,1.08,ashlar)
      for(const j of [-.49,0,.49])pair.cyl(x+j,17.09,0,.125,.16,.78,brick,9)
    }
    arch(pair,0,14.42,2.54,1.53,0,.49,red)
  }
}

function gates(a,b,A,B){
  const f=run(a,b,A,B)
  for(const k of sides){
    const x=k*f.w/2
    f.box(x,.89,0,.67,3.61,.67,ashlar)
    f.box(x,2.71,0,.89,.23,.89,dress)
    f.ball(x,3.06,0,.292,.34,.292,dress)
    f.obstacle(x,0,.77,.77)
    const leaf=face(f,x,0,k*pi*.48)
    for(const y of [.24,1.64])leaf.box(-k*1.02,y,0,2.04,.06,.06,iron)
    for(let i=1;i<=12;i++)leaf.box(-k*i*.16,1,0,.037,1.74,.045,iron)
    leaf.obstacle(-k*1.02,0,2.04,.07)
  }
}

export function southmoorPark(s){
  church(s)
  mansion()
  // Terrace and gazebo, NHLE 1048380. Former cockpit lies
  // below the terrace. Bollards and urns are a silhouette reconstruction.
  parcel([[-10289,8517],[-10199,8520],[-10206,8622],[-10290,8615]],lawn)
  const pavilion=run(-10259,8517,-10202,8519)
  shell(pavilion,4.62,3.42,.16,red,lead)
  for(const x of [-25.5,0,25.5]){
    door(pavilion,x,1.27,2.46,green)
    for(const k of sides)sash(pavilion,x+k*1.8,1.82,.94,1.21)
  }
  boundary([[-10258,8516],[-10260,8569]],1.38)
  boundary([[-10201,8519],[-10203,8572]],1.55)
  boundary([[-10204,8580],[-10206,8625],[-10255,8622]],1.3)
  path([[-10291,8584],[-10283,8585],[-10278,8586]],4.71)
  path([[-10278,8568],[-10258,8569],[-10203,8573]],2.4)
  path([[-10266,8585],[-10240,8586],[-10240,8570],[-10239,8612],[-10204,8615]],2.03)
  gates(-10211,8379,-10210,8388)
  house(-10206,8399,-10206,8391,6.05,4.03,3.17,buff)
  // Stables along three sides of the paved court.
  outbuilding(-10262,8638,-10223,8649,7.25,4.91,3,brick)
  outbuilding(-10263,8663,-10257,8640,7.32,4.29,2.99,brick)
  outbuilding(-10237,8657,-10244,8667,5.32,3.64)
  outbuilding(-10234,8667,-10188,8685,4.43)
  outbuilding(-10266,8676,-10248,8674,5.74)
  parcel([[-10260,8633],[-10225,8645],[-10242,8671],[-10275,8662]],gravel)
  house(-10131,8709,-10141,8701,5.7,4.31,2.46,buff)
  // Rectory and Race Farm. The short rear ranges are estimated.
  house(-10203,8864,-10219,8859,10.29,6.44,3.51,buff,1,'villa')
  outbuilding(-10165,8847,-10177,8842,5.5)
  outbuilding(-10347,8828,-10324,8831,5.5)
  outbuilding(-10339,8859,-10336,8840,6.11)
  house(-10378,8997,-10373,8976,7.04,5.38,2.59,stone,2)
  outbuilding(-10394,8999,-10386,8961,5.16)
  outbuilding(-10404,8972,-10395.8,8974.5,4.37)
  outbuilding(-10399,9008,-10381,9014,6.71)
  belt(s,[[-10233,8396],[-10247,8424],[-10279,8435],[-10338,8433],[-10444,8462]],13.2,10)
  belt(s,[[-10218,8419],[-10227,8439],[-10266,8459],[-10269,8507]],12.1,9)
  belt(s,[[-10298,8403],[-10337,8419],[-10432,8411],[-10549,8471]],10.4,11)
  belt(s,[[-10556,8484],[-10594,8622],[-10658,9021]],12.5,11)
  belt(s,[[-10589,8483],[-10633,8625],[-10693,9011]],11.8,9)
  belt(s,[[-10216,8411],[-10182,8438],[-10143,8477],[-10080,8514],[-9940,8573]],11.9,14)
  belt(s,[[-10299,8522],[-10310,8555],[-10311,8609],[-10304,8650]],8.5,10)
  belt(s,[[-10115,8714],[-10146,8869],[-10273,9017]],9,14)
  for(let j=0;j<8;j++)for(let i=0;i<10;i++){
    const x=-10560+i*72+24*Math.sin(i+79*j),z=8470+j*37+18*Math.sin(i*27+j)
    if((x< -10317&&z<8755||x> -10104&&z>8530&&(x+10100)*.43<z-8512&&z<8759)&&(i*31+j)%3)
      tree(s,x,z,8.7+3*Math.cos(x*3+z*.13))
  }
}
