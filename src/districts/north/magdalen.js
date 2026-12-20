import {stoneWindow} from '../../core/sash.js'
import {parcel,lawn,path} from '../../landscape/cover.js'
import {placed} from '../../core/placement.js'
import {masonry} from '../../architecture/materials.js'
import {tree} from '../../landscape/trees.js'

const stone='#c9b794',trim='#e0cca6',shade='#927f64',slate='#595750',pane='#354046',oak='#523929'
const pi=Math.PI,both=[-1,1]
function pinnacle(p,x,y,z,r,h){
  p.cyl(x,y+h*.16,z,r,r,h*.32,stone,4,0,0,pi/4)
  p.cyl(x,y+h*.34,z,r*1.13,r*1.13,h*.08,trim,4,0,0,pi/4)
  p.cyl(x,y+h*.67,z,.02,r,h*.63,trim,4,0,0,pi/4)
  p.ball(x,y+h,z,r*.24,r*.38,r*.24,stone)
}
export function light(p,x,y,w,h,n,louvres=false){
  if(!louvres){
    const height=h+w*.56
    return stoneWindow(p,x,y+height/2,w,height,n,trim,pane,{kind:'tracery',rows:Math.round(height/.4),bars:0})
  }
  const {box,beam}=p,r=w*.62
  box(x,y+h/2,.04,w+.28,h+.35,.23,trim)
  box(x,y+h/2,.18,w,h,.11,oak)
  for(let i=0;i<=n;i++)box(x-w/2+i*w/n,y+h/2,.27,.095,h+.14,.15,trim)
  for(let i=0;i<11;i++)box(x,y+.12+i*h/11,.23,w,.085,.14,slate,0,0,.42)
  for(let i=0;i<16;i++){
    const t=(i+.5)/16
    box(x,y+h+r*t,.16,w*(1-t*t),r/16+.009,.12,pane)
  }
  for(const k of both){
    const X=t=>x+k*w*.5*(1-t*t)
    for(let j=0;j<8;j++)beam(X(j/8),y+h+r*j/8,.26,X((j+1)/8),y+h+r*(j+1)/8,.26,.17,trim)
    beam(x+k*w*.23,y+h,.26,x,y+h+r*.58,.26,.079,trim)
  }
  for(let j=0;j<n;j++){
    const a=x+w*((j+.5)/n-.5)
    for(const k of both)beam(a+k*w/n*.5,y+h-.32,.28,a,y+h+.28,.28,.082,trim)
  }
  box(x,y-.13,.18,w+.53,.19,.47,trim)
}
// St Mary Magdalen, 1914. HE 1047218 (Moore's 1912–13 repairs), Bidwells,
// 1–12 Magdalen Street (2025), fig.40. The Church Explorer, 5 July 2025,
// exterior and churchyard sequence. Street View June 2022, P-1Uh1stW-Dv2fBrx6KUSg
// (west), sPklYG7NlytA_tPbhz172w (porch), KKbBtC1NMQjfZoVkSR391A (east).
// Mouldings, shield bosses and the tracery patterns are simplified.
const limestone='#d3c6ac',rubble='#b4a58a',lead='#747576',glass='#39373c'
function ring(f,x,y,z,r,w,col,n=12){
  const pt=i=>[x+r*Math.sin(i*2*pi/n),y+r*Math.cos(i*2*pi/n),z]
  for(let i=0;i<n;i++)f.beam(...pt(i),...pt(i+1),w,col)
}
function arch(f,x,y,z,w,h,thick,col){
  for(const k of both){
    const pt=t=>[x+k*w/2*(1-t*t),y+h*t,z]
    for(let i=0;i<7;i++)f.beam(...pt(i/7),...pt((i+1)/7),thick,col)
  }
}
function opening(f,x,y,w,h,r,col){
  f.box(x,y+h/2,.04,w,h,.1,col)
  for(let j=0;j<16;j++){
    const t=(j+.5)/16
    f.box(x,y+h+r*t,.04,w*(1-t*t),r/16+.005,.1,col)
  }
  for(const k of both)f.box(x+k*w/2,y+h/2,.1,.14,h,.22,limestone)
  arch(f,x,y+h,.12,w,r,.16,limestone)
}
function windowBay(f,x,y,w,h,pattern){
  const top=y+h,r=w*.69
  opening(f,x,y,w,h,r,glass)
  f.box(x,y-.1,.12,w+.55,.18,.39,shade)
  for(const k of both){
    f.box(x+k*(w/2+.13),y+h/2,.065,.13,h,.19,shade)
    f.ball(x+k*(w/2+.21),top,.25,.13,.14,.15,shade)
    f.box(x+k*w/6,y+h/2,.16,.097,h,.15,stone)
  }
  arch(f,x,top,.12,w+.26,r+.17,.12,shade)
  arch(f,x,top,.21,w+.4,r+.25,.095,trim)
  for(let i=-1;i<=1;i++){
    const a=x+i*w/3
    arch(f,a,top,.16,w/3,w*.15,.088,stone)
    for(let j=1;j<h/.42;j++)f.box(a,y+j*.42,.1,w/3,.024,.028,'#585451')
    for(const k of both){
      f.box(a+k*w/18,y+h/2,.1,.02,h,.026,'#595451')
      arch(f,a+k*w/13,top-.07,.18,w*.15,w*.073,.049,stone)
    }
  }
  if(pattern==='reticulated'){
    for(const k of both){
      ring(f,x+k*w*.188,top+w*.23,.16,w*.134,.074,stone)
      f.beam(x+k*w*.31,top+w*.26,.16,x+k*w*.225,top+w*.465,.16,.085,stone)
      f.beam(x+k*w*.15,top+w*.35,.16,x,top+w*.49,.16,.09,stone)
      f.beam(x+k*w*.185,top+w*.48,.16,x,top+w*.38,.16,.074,stone)
    }
  }else if(pattern==='roundels'){
    for(const k of both)ring(f,x+k*w*.17,top+w*.225,.16,w*.16,.081,stone)
    ring(f,x,top+w*.47,.16,w*.134,.079,stone)
  }else{
    const cy=top+w*.33
    ring(f,x,cy,.17,w*.216,.09,stone,18)
    // Cusps between the lobes of the cinquefoil or sexfoil.
    const cusp=t=>{
      const a=2*pi*t/pattern,r=w*(.104+.083*Math.sin(pi*(t%1)))
      return [x+r*Math.sin(a),cy+r*Math.cos(a),.17]
    }
    for(let i=0;i<pattern*6;i++)f.beam(...cusp(i/6),...cusp((i+1)/6),.061,stone)
    for(const k of both)f.beam(x+k*w/6,top,.16,x+k*w*.12,cy-w*.18,.16,.09,stone)
  }
}
function buttress(f,x,h,spire=false){
  for(const [a,b,d] of [[-.4,2,.93],[2,h*.65,.74],[h*.65,h,.55]]){
    f.box(x,(a+b)/2,d/2,.71,b-a,d,limestone)
    f.box(x,b,d/2,.82,.15,d+.16,shade,0,0,.17)
  }
  if(spire){
    pinnacle(f,x,h,.31,.43,1.55)
    arch(f,x,h-.65,.61,.55,.53,.096,trim)
  }
}
function clock(f){
  const gold='#dcc187',y=11.7
  f.cyl(0,y,.14,1.08,1.08,.17,'#38455c',32,0,pi/2)
  ring(f,0,y,.25,1.08,.09,gold,28)
  for(let i=0;i<12;i++){
    const a=i*pi/6
    f.box(.86*Math.sin(a),y+.86*Math.cos(a),.26,.068,.22,.05,gold,0,-a)
  }
  f.beam(0,y,.29,-.49,y+.29,.29,.082,gold)
  f.beam(0,y,.29,.63,y+.44,.29,.059,gold)
  f.ball(0,y,.31,.11,.11,.08,gold)
}
function westTower(p){
  p.block(0,0,6.96,7.42)
  masonry(p,0,8.8,0,6.96,18.8,7.42,limestone,0,'ashlar')
  for(const y of [1.08,2.05,6.42,10.24,13.03,17.21,18.16]){
    p.box(0,y,0,7.27,.15,7.72,shade)
    p.box(0,y+.11,0,7.34,.1,7.79,limestone)
  }
  for(let i=0;i<4;i++){
    const a=i*pi/2,d=i%2?3.48:3.71,w=i%2?7.42:6.96
    const f=placed(p,d*Math.sin(a),d*Math.cos(a),a,0)
    opening(f,0,13.37,1.45,1.71,1.02,'#26231e')
    arch(f,0,15.08,.15,1.84,1.22,.12,shade)
    f.box(0,14.36,.15,.11,1.98,.17,stone)
    for(const k of both){
      arch(f,k*.36,15.08,.16,.7,.41,.095,stone)
      for(let j=0;j<9;j++)f.box(k*.36,13.48+.19*j,.11,.6,.065,.12,slate,0,0,.4)
    }
    for(const k of both)f.ball(k*(w/2-.21),17.27,.23,.17,.2,.28,shade)
    if(i%2===0)clock(f)
    if(i===3){
      windowBay(f,0,2.62,2.96,3.54,'reticulated')
      for(const k of both)opening(f,k*.68,10.48,.37,1.18,.25,glass)
      opening(f,0,10.48,.43,1.19,.26,shade)
      f.ball(0,11.44,.18,.14,.16,.13,stone)
      f.cyl(0,10.99,.18,.12,.2,.69,stone,7)
      for(let j=-4;j<=4;j++){
        const x=j*.77
        f.box(x,1.64,.08,.59,.66,.16,shade)
        ring(f,x,1.64,.18,.25,.07,stone,8)
        f.ball(x,1.67,.18,.16,.2,.08,limestone)
        f.box(x,.72,.05,.71,.48,.12,rubble)
      }
    }
    for(let j=-2;j<=2;j++){
      f.box(j*w/5,18.58,-.19,w*.11,.77,.47,limestone)
      f.box(j*w/5,18.98,-.19,w*.12,.11,.54,stone)
    }
    f.box(w/2-.18,18.65,-.18,.57,.89,.59,stone)
    f.box(w/2-.18,19.14,-.18,.69,.16,.68,trim)
  }
  // The stair rises just above the battlements at the north-west angle.
  for(const [y,h,r] of [[.82,3.1,1.02],[6.35,8,.9],[14.98,9.3,.77]]){
    p.cyl(-3.2,y,-3.43,r,r,h,limestone,8)
    p.cyl(-3.2,y+h/2,-3.43,r+.1,r+.1,.18,shade,8)
    p.box(-3.2-r,y+.2,-3.43,.04,.58,.15,glass)
    p.box(-3.2,y+.2,-3.43-r,.15,.58,.04,glass)
  }
  for(let j=0;j<4;j++)p.box(-3.2+.52*Math.sin(j*pi/2),20,-3.43+.52*Math.cos(j*pi/2),.4,.75,.4,stone)
}
function church(s){
  // Earth L20 plan, EA 1 m DSM minus DTM, SP 51248 06473. The central
  // lead roof sits below the tiled flanks. The chapel has a shallower pitch.
  const p=placed(s.level(248.45,26.7),248.45,26.7,.102,0)
  function range(start,end,z,d,h,r,col,roof){
    const x=(start+end)/2,w=end-start
    p.block(x,z,w,d)
    masonry(p,x,(h-.8)/2,z,w,h+.8,d,col)
    p.gable(x,h,z,w,r,d,col)
    const east=placed(p,end,z,pi/2,0)
    for(const k of both){
      p.box(x,h-.1,z+k*d/2,w,.21,.24,shade)
      p.box(x,h+.08,z+k*d/2,w,.15,.3,stone)
      p.box(x,1.84,z+k*d/2,w,.16,.23,shade)
      p.box(x,h+r/2,z+k*d/4,w+.16,.15,Math.hypot(d/2,r)+.12,roof,0,0,k*Math.atan2(2*r,d))
      east.beam(k*d/2,h,.03,0,h+r,.03,.22,limestone)
    }
    p.box(x,h+r,z,w+.1,.15,.18,roof)
    east.box(0,1.84,.09,d,.17,.24,shade)
    return east
  }
  const north=range(-2.25,18,-6.88,6.44,7.92,3.16,limestone,'#615653')
  const nave=range(3.48,18.65,0,7.42,8.03,2.25,limestone,lead)
  const south=range(-1.56,18.76,6.4,5.48,8,2.89,rubble,'#66584e')
  const chapel=range(5.12,18.86,11.64,5.12,7.35,1.19,rubble,lead)
  for(const [f,w,h,pattern,ridge] of [
    [north,3.14,3.97,6,11.08],[nave,3.74,4.14,'roundels',10.28],
    [south,3.01,4.02,5,10.89],[chapel,3.05,3.22,6,8.54]
  ]){
    windowBay(f,0,2,w,h,pattern)
    if(f!==chapel){
      opening(f,0,8.92,.33,.56,.29,shade)
      f.box(0,ridge+.35,0,.13,.79,.14,trim)
      f.box(0,ridge+.48,0,.54,.14,.14,trim)
    }
  }
  for(const x of [-3.05,3.05])buttress(north,x,7.91,true)
  buttress(nave,3.4,8.11,true)
  for(const y of [0,1.89,8.65])p.cyl(18.91,y,9.18,.97,.97,.24,stone,8)
  p.cyl(18.91,4.12,9.18,.85,.85,8.92,rubble,8)
  p.box(19.77,4.2,9.18,.04,1.1,.16,glass)
  // Gabled south aisle contrasts with the pierced parapet at the NW.
  for(const k of both)p.beam(-1.57,8,6.4+k*2.74,-1.57,10.89,6.4,.19,stone)
  const nw=placed(p,-2.25,-6.88,-pi/2,0)
  windowBay(nw,0,1.98,2.77,3.36,'reticulated')
  buttress(nw,-2.94,7.91,true)
  nw.box(0,7.63,.07,6.4,.5,.16,shade)
  nw.box(0,7.97,.12,6.45,.16,.32,trim)
  for(let j=-5;j<=5;j++)ring(nw,j*.53,7.62,.19,.195,.073,stone,8)
  windowBay(placed(p,-1.56,6.4,-pi/2,0),0,2.55,2.81,3.37,'reticulated')
  const aisle=placed(p,7.87,-10.1,pi,0)
  for(let i=-2;i<=2;i++){
    buttress(aisle,i*4.94,7.46)
    if(i<2)windowBay(aisle,(i+.5)*4.94,2,2.83,3.64,6)
  }
  const side=placed(p,12,14.2,0,0)
  for(const x of [-4.46,0,4.46])windowBay(side,x,1.97,2.71,3.12,'roundels')
  for(const x of [-6.56,-2.2,2.2,6.56]){
    buttress(side,x,7.24,true)
    const niche=placed(side,x,.75,0,0)
    opening(niche,0,3.03,.51,1.55,.39,shade)
    niche.ball(0,4.29,.18,.16,.19,.17,trim)
    niche.cyl(0,3.68,.19,.17,.26,.97,limestone,8)
    niche.box(0,3.1,.16,.66,.19,.5,stone)
    arch(niche,0,4.67,.21,.72,.63,.12,trim)
  }
  windowBay(placed(p,5.12,11.64,-pi/2,0),0,2.13,2.81,3.02,'roundels')
  // Low porch tucked into the re-entrant angle, with a west stair light.
  p.block(3.56,10.85,3.16,3.5)
  masonry(p,3.56,2.17,10.85,3.16,5.49,3.5,rubble)
  p.box(3.56,4.99,10.85,3.44,.19,3.8,lead)
  const door=placed(p,3.56,12.6,0,0)
  opening(door,0,0,1.84,2.42,.71,oak)
  arch(door,0,2.42,.19,2.19,.91,.13,stone)
  for(let i=-4;i<=4;i++)door.box(i*.19,1.21,.11,.023,2.42,.04,'#31231f')
  for(const y of [.57,2.13])door.box(0,y,.14,1.76,.079,.08,slate)
  door.box(0,4.25,.03,.34,.86,.12,glass)
  const porch=placed(p,1.98,10.85,-pi/2,0)
  for(const x of [-.26,.26])opening(porch,x,1.04,.38,1.41,.23,glass)
  porch.box(0,2.81,.12,1.38,.13,.33,stone)
  porch.box(0,.92,.12,1.38,.13,.33,stone)
  porch.box(.15,4.13,.04,.34,.74,.13,glass)
  for(const x of [-1.34,1.34])door.box(x,2.33,.06,.32,5.02,.24,stone)
  westTower(p)
}

// 1876 town-plan index XXXIII.15.17, boundaries traced on the OS 25-inch
// north inset. Tree positions and individual burials inferred from the
// modern churchyard views. Taunt CC49/00381 records the south yard.
function churchyards(s){
  const north=[[244.8,17.3],[243.3,13.4],[241.5,-1],[240,-13.2],[252,-16.1],
    [257.1,-4.5],[262.5,9.1],[265.1,15.1]]
  const south=[[249.9,41.1],[247.7,41.4],[250.5,54],[253.7,68.7],[254.6,72],
    [255.7,73.6],[257.3,74.1],[268.6,72.8],[270.8,71.9],[272.4,69.8],
    [273.1,66.3],[272,55],[269.1,40.6],[268.6,38.8]]
  function fence([a,b],[A,B]){
    const length=Math.hypot(A-a,B-b),n=Math.ceil(length/4)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,x=a+(A-a)*t,z=b+(B-b)*t,w=length/n
      const f=placed(s.level(x,z),x,z,Math.atan2(b-B,A-a),0)
      const iron='#3b3c34',bars=Math.ceil(w/.19)
      f.obstacle(0,0,w,.16)
      f.box(0,-.09,0,w+.03,.38,.24,rubble)
      for(const y of [.29,1.06])f.box(0,y,0,w,.048,.056,iron)
      for(let j=0;j<bars;j++){
        const u=w*(j/bars-.5)
        f.box(u,.57,0,j?.032:.073,1.26,.04,iron)
        f.cyl(u,1.25,0,.008,.05,.14,iron,4)
      }
    }
  }
  for(const yard of [north,south]){
    parcel(yard,{...lawn,priority:23})
    for(let i=1;i<yard.length;i++)fence(yard[i-1],yard[i])
  }
  // Leave the approach to the porch outside the rails.
  fence([249.9,41.1],[254.7,40.6])
  fence([254.7,40.6],[254.6,38.9])
  path([[246.7,39],[251.7,39.6],[253.2,38.4]],1.72)
  function grave(x,z,i){
    const h=.63+(i*7%13)*.047,w=.56+(i*11%7)*.052
    const col=[rubble,'#aaa494','#958e7c','#c5bba5'][i%4]
    const f=placed(s.level(x,z),x,z,pi/2+.04*(i%6),0)
    f.obstacle(0,0,w,.17)
    f.box(0,.04,0,w+.16,.22,.39,shade)
    f.box(0,h/2,0,w,h,.165,col,0,(i%5-2)*.035)
    if(i%3)f.cyl(0,h,0,w*.36,w*.36,.17,col,14,0,pi/2)
    else f.box(0,h,0,w+.06,.12,.22,col)
    for(let j=0;j<3;j++)f.box(0,h-.12-j*.084,.088,w*(j===1?.55:.38),.023,.012,shade)
  }
  let i=0
  for(const [a,b,count] of [[243,-9,4],[244,-3,5],[245,3,6],[246,10,6],
    [251,44,6],[253,49,6],[254,55,5],[256,61,5],[257,67,5]]){
    for(let j=0;j<count;j++){
      i++
      grave(a+j*2.96+.45*Math.sin(i*4),b-.23*j+1.04*Math.cos(i*5),i)
    }
  }
  for(const [x,z] of [[250,6],[254,13],[261,45],[264,58]]){
    const tomb=placed(s.level(x,z),x,z,.11,0)
    tomb.obstacle(0,0,2,1)
    tomb.box(0,.34,0,1.84,.84,.85,rubble)
    tomb.box(0,.8,0,2.09,.14,1.04,stone)
  }
  for(const [x,z,h] of [[245,-8,12],[252,-4,10],[246,7,13],[260,10,11],
    [258,51,9],[267,47,13],[269,63,11],[258,68,12]])tree(s,x,z,h)
}
function memorial(s){
  const p=placed(s.level(243.62,-23.45),243.62,-23.45,-.11,0)
  const {cyl}=p
  p.block(0,0,8.33,8.33)
  for(let j=0;j<9;j++)cyl(0,.093+j*.186,0,6.35-j*.39,6.35-j*.39,.192,stone,8,0,0,pi/8)
  for(const [y,r,R,h] of [[1.67,2.72,2.62,4.12],[5.79,2.21,2.18,5.08],[10.87,1.62,1.54,4.42],[15.29,1.09,.19,5.52]]){
    cyl(0,y+h/2,0,R,r,h,stone,6,0,0,pi/6)
    for(const v of [0,.22])cyl(0,y+v,0,r+.22,r+.28,.19,trim,6,0,0,pi/6)
    for(let i=0;i<6;i++){
      const a=i*pi/3,f=placed(p,0,0,a,0)
      const z=r*.868
      if(y>15){
        for(let k=0;k<8;k++)f.ball(0,y+.59*k,z*(1-.096*k),.123,.163,.13,trim)
        continue
      }
      const w=r*.73
      f.box(0,y+h*.44,z,w,h*.57,.17,shade)
      for(const k of both){
        f.box(k*w/2,y+h*.42,z+.1,.137,h*.67,.23,trim)
        f.beam(k*w*.58,y+h*.73,z+.12,0,y+h*1.02,z+.12,.152,trim)
      }
      pinnacle(f,r*.5,y+h*.57,z,.29,h*.61)
      if(y===5.79&&i%2===1){
        f.cyl(0,y+1.89,z+.26,.3,.59,2.52,trim,9)
        f.ball(0,y+3.39,z+.26,.278,.354,.28,trim)
        f.box(0,y+.59,z+.27,1.27,.24,.9,trim)
        for(const k of both)f.beam(k*.39,y+2.96,z+.32,k*.18,y+2.29,z+.74,.28,trim)
      }
    }
  }
  p.box(0,21.19,0,.23,1.51,.22,trim)
  p.box(0,21.47,0,1.08,.21,.22,trim)
}
export function magdalen(s){
  church(s)
  memorial(s)
  railings(s)
  churchyards(s)
}

// OS north sheet, “Lav.” The footprint is the entrance to the 1895
// underground conveniences, not a house. Oxford History, Gentlemen's
// public conveniences: Jackson's Oxford Journal, 12 Oct 1895, the
// 1920s street view and Lucy's ironwork detail. The cab shelter was
// still at the north end in 1897. Model only the part above ground.
function railings(s){
  const f=placed(s.level(227.33,-67.83),227.33,-67.83,.195,0)
  const iron='#303632'
  f.block(0,0,3.79,7.62)
  f.box(0,-.19,0,4.27,.57,8.41,stone)
  f.box(0,.106,0,3.47,.057,7.44,'#383530')
  for(const k of both){
    const side=placed(f,k*1.86,0,k*pi/2,0)
    const end=placed(f,0,k*3.77,k>0?0:pi,0)
    for(const [g,w,n] of [[side,7.54,38],[end,3.72,19]]){
      g.box(0,.13,0,w,.26,.34,stone)
      for(const y of [.47,1.17])g.box(0,y,0,w,.054,.07,iron)
      for(let i=0;i<n;i++){
        const x=w*(i/n-.5),r=i===0||i===19?.084:.034
        g.box(x,.86,0,1.7*r,1.26,1.7*r,iron)
        for(const y of [.47,.78,1.17,1.39])g.box(x,y,0,2*r+.05,.087,2*r+.05,iron,pi/4)
        g.cyl(x,1.52,0,.006,r+.045,.19,iron,4)
      }
    }
  }
}
