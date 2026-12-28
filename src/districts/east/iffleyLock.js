import {site} from '../../core/site.js'
import {Mesh} from 'three'
import {iffleyBridges,lockHead,lockTail,quayEdge,quayHeight} from '../../survey/iffley.js'
import {cutPaving,pavingPaint} from '../../survey/flagstones.js'
import {closeStand} from '../west/isisMeadows.js'
import {material,masonry} from '../../architecture/materials.js'
import {face,pitch,stack,run,opening,pi,sides,iron,oak,trim,slate} from '../../architecture/range.js'
import {house,outbuilding,sign,stone,lime,brick} from './oldHeadingtonFabric.js'

// Taunt 1882, Iffley Lock (Oxford City Council Iffley appraisal, p.7).
// The white rails, wooden sluices and two-storey lock house stand on
// the old alignment, before the new cut and roving bridge of 1923–24.
const rail='#d4cfb8',plank='#7c6247',tar='#393430'
function quay(f,w,y,Y){
  const data=[],edge=w/2
  function corner(u,v){
    data.push(u-f.w/2,quayHeight(u,v,y,Y)-f.height,v)
  }
  // Straight coping on the river side. The three beds behind fan
  // gently to take up the difference between the two alignments.
  function joint(u,row){
    return row===0?edge:edge-.37+(quayEdge(u)-edge+.37)*(row-1)/3
  }
  for(let row=0;row<4;row++)for(const [start,end] of [[-3,0],[0,f.w]]){
    const n=Math.round((end-start)/(row?1.04:1.28))
    let u=start
    for(let i=1;i<=n;i++){
      const U=i===n?end:start+(end-start)*(i-.42*(row%2))/n
      corner(U,joint(U,row));corner(u,joint(u,row))
      corner(u,joint(u,row+1));corner(U,joint(U,row+1))
      data.push(row?(row*3+i*5+Math.floor(i/4))%8:8)
      u=U
    }
  }
  const flags=new Mesh(cutPaving(new Float32Array(data)),pavingPaint)
  flags.receiveShadow=true
  f.add(flags)
  const h=(y+Y)/2-f.height,slope=Math.atan2(Y-y,f.w)
  masonry(f,0,h-1,0,f.w,1.78,w-.08,stone,0,'ashlar')
  // Carry the masonry under the skew closing course to meet the wall.
  for(let i=0;i<16;i++){
    const u=f.w*(i+.5)/16,v=quayEdge(u)
    f.box(u-f.w/2,h-1,(v-edge)/2,f.w/16,1.76,-v-edge+.17,stone,0,slope)
  }
  for(let i=0;i<6;i++){
    const v=(i-2.5)*w/6,rise=y-quayHeight(-3,v,y,Y)
    f.box(-f.w/2-1.5,y-rise/2-.46-f.height,v,Math.hypot(3,rise),.72,w/6,stone,0,Math.atan2(rise,3))
  }
}
function crossings(){
  for(const [a,b,A,B,y,w,Y,kind] of iffleyBridges){
    const f=run(a,b,A,B),h=(y+Y)/2-f.height,n=Math.ceil(f.w/2.48),slope=Math.atan2(Y-y,f.w)
    if(kind==='quay'){
      quay(f,w,y,Y)
      continue
    }
    const boards=Math.ceil(f.w/.225),pitch=Math.hypot(f.w,Y-y)/boards
    for(let i=0;i<boards;i++){
      const t=(i+.5)/boards-.5
      f.box(f.w*t,h+(Y-y)*t-.054,0,pitch-.005,.108,w,material('wood',i%5?plank:'#846a50'),0,slope)
    }
    if(kind==='apron'){
      for(const k of sides)f.box(0,h-.21,k*(w/2-.17),Math.hypot(f.w,Y-y),.21,.15,tar,0,slope)
      continue
    }
    f.box(0,h-.19,0,f.w,.176,w-.23,tar,0,slope)
    for(const k of sides){
      const z=k*(w/2-.055)
      f.box(0,h-.26,z,f.w,.33,.17,tar,0,slope)
      // At the lower gates the walk turns off at opposite corners.
      const start=a===1576&&k<0?1.8:0,end=a===1576&&k>0?1.43:0
      const centre=(start-end)/2,length=f.w-start-end
      for(const H of [.48,1.03])f.box(centre,h+H+(Y-y)*centre/f.w,z,length,.09,.098,rail,0,slope)
      for(let i=0;i<=n;i++){
        const x=centre+length*(i/n-.5),deck=h+(Y-y)*x/f.w
        f.box(x,deck+.43,z,.123,1.43,.12,rail)
        if(i%2===1)f.box(f.w*(i/n-.5),h+(Y-y)*(i/n-.5)-1.72,z,.239,3.23,.23,tar)
      }
      f.obstacle(centre,z,length-.48,.11)
    }
  }
}
function chamber(){
  const f=run(1594,2851,1580,2879),h=lockHead-f.height
  for(const k of sides){
    const z=k*4.03
    masonry(f,0,h-.76,z,f.w+3.34,2.63,.74,stone,0,'ashlar')
    f.box(0,h+.54,z,f.w+3.36,.199,.832,trim)
    for(const x of [-12,-6,0,6,12]){
      f.cyl(x,h+.77,z,.078,.123,.34,iron,9)
      f.cyl(x,h+.93,z,.163,.163,.067,iron,9)
    }
    // Paired mitres and balance beams below the public crossing.
    for(const x of [-f.w/2,f.w/2]){
      const gate=face(f,x,k*3.76,k*(pi/2+.263))
      gate.box(1.94,h-.65,0,3.92,2.1,.22,oak)
      for(const y of [-1.49,-.67,.221])gate.box(1.94,h+y,.15,4,.18,.22,tar)
      for(let j=0;j<6;j++)gate.box(j*.771,h-.62,.18,.134,2.16,.19,plank)
      gate.beam(.14,h-1.44,.317,3.77,h+.173,.317,.17,oak)
      gate.box(0,h+.42,0,7.83,.277,.259,tar)
      gate.box(-3.56,h+.42,0,.77,.31,.286,rail)
      gate.box(.34,h+.65,0,.154,.89,.25,iron)
    }
  }
  const weir=run(1542.5,2754,1572.7,2756),y=lockHead-weir.height
  for(let j=0;j<16;j++){
    const x=weir.w*((j+.5)/16-.5)
    weir.box(x,y-.95,0,weir.w/16,2.03,.27,oak)
    weir.box(x-weir.w/32,y-.51,.153,.214,3.47,.254,tar)
    weir.box(x,y+.38,.21,.081,1.06,.128,iron)
    weir.box(x,y+.87,.21,.61,.108,.125,iron)
  }
  weir.box(0,y+.56,0,weir.w,.2,.28,tar)
  weir.obstacle(0,0,weir.w,.28)
  const lodge=house(1589.4,2829.5,1590.4,2822.6,7.58,5.4,2.48,lime,1,'villa')
  sign(lodge,'IFFLEY LOCK',3.97,2.78)
  const side=face(lodge,lodge.w/2,-3.79,pi/2)
  for(const x of [-1.92,1.92])for(const y of [1.48,4.1])opening(side,x,y,1.14,1.26,2)
}

// OS corn mill, plot 20. Pennells, The Stream of Pleasure (1891),
// and the account transcribed at thames.me.uk/s01610.htm describe
// whitewash, timber casing and a brown roof. Retain the working mill
// before the September 1908 fire. Openings, hoist and wheel inferred.
function mill(){
  const f=site(0,0,1592.4,2953.8,.286),head=lockHead-f.height
  const s=face(f,0,0),w=15.92,d=8.52,h=head+7.52
  for(const x of [-7,-.98,6.99])masonry(s,x,head+.27,0,1.82,4.95,d,stone)
  masonry(s,0,head+3,0,w,3.07,d,lime)
  s.box(0,h-1.54,0,w,3.08,d,lime)
  s.block(0,0,w,d)
  pitch(s,0,h,0,w,d,3.62,'#785342',lime)
  stack(s,5.93,h+3.15,0,2,brick)
  for(const k of sides){
    const g=face(s,0,k*d/2,k===1?0:pi)
    for(let i=0;i<13;i++)g.box(0,h-2.99+i*.229,.027,w,.028,.079,'#c0ac90')
    for(const x of [-6.21,-3.3,2.99,6.11]){
      opening(g,x,h-1.32,.96,1.25,2,1,plank)
      opening(g,x,h-4.22,.9,1.17,2,1,oak)
    }
    g.box(0,h-3.01,.1,1.96,5.14,.201,plank)
    g.box(0,h-2.85,.191,2.38,.215,.48,oak)
    for(const x of [-.87,.87])g.box(x,h-2.89,.219,.162,5.06,.18,oak)
    const end=face(s,k*w/2,0,k*pi/2)
    opening(end,0,h+1.31,1.11,1.21,2,1,oak)
    for(const x of [-2,2])for(const y of [h-1.52,h-4.29])opening(end,x,y,1.21,1.21,2,1,plank)
  }
  // Projecting lucam and partly enclosed wheel on the tail side.
  s.box(0,h+.28,4.82,2.38,2.23,2.93,lime)
  pitch(face(s,0,4.83,pi/2),0,h+1.4,0,3.14,2.38,.96,'#785342',lime)
  s.box(0,h+.24,6.31,1.57,1.69,.11,oak)
  for(const k of sides)s.beam(k*.86,h-2.07,4.38,k*.86,h-.74,6.19,.21,plank)
  const wheel=face(s,-4,4.18)
  for(let i=0;i<16;i++){
    const t=i*pi/8,T=t+pi/8,z=1.64*Math.cos(t),y=head+.57+1.64*Math.sin(t)
    wheel.box(0,y,z,2.43,.139,.49,plank,0,0,-t)
    for(const k of sides){
      wheel.beam(k*1.02,y,z,k*1.02,head+.57+1.64*Math.sin(T),1.64*Math.cos(T),.163,tar)
      if(i%2===0)wheel.beam(k*1.02,head+.57,0,k*1.02,y,z,.134,tar)
    }
  }
}
function landing(a,b,A,B){
  const f=run(a,b,A,B),h=lockHead-f.height
  f.box(0,h+.19,0,f.w,.28,1.68,plank)
  for(const k of sides)for(const j of sides)f.cyl(k*(f.w/2-.15),h-.41,j*.698,.112,.131,2.31,tar,9)
  const boat=face(f,.63,-1.84)
  boat.box(0,h+.014,0,5.22,.21,1.34,tar)
  for(const k of sides){
    boat.box(0,h+.21,k*.62,5.23,.35,.101,plank)
    boat.box(k*2.61,h+.22,0,.123,.38,1.31,oak)
    boat.box(k*1.28,h+.29,0,.34,.14,1.28,plank)
  }
}
export function iffleyLock(g){
  crossings()
  chamber()
  mill()
  // The ferry symbol is distinct from the two footbridges. Kelly's
  // Oxfordshire, Iffley, p.119, dates the public ferry to 1894.
  landing(1627,2858,1627,2851)
  landing(1597.5,2840,1596,2846)
  landing(1412,1975,1414,1969)
  const inn=house(1484,2657,1488,2674,10.33,6.34,3.1,lime,1,'villa')
  sign(inn,'ISIS HOTEL',6.84,3.17)
  for(const k of sides){
    const x=k*6.2
    inn.box(x,2.91,1.06,.16,6.24,.16,trim)
    inn.box(x,3.02,.71,3.96,.17,1.5,slate)
  }
  outbuilding(1476,2685,1481,2695,5,3.21)
  outbuilding(1503,2202,1549,2188,14.3,4.94)
  outbuilding(1684,2683,1683,2689,8.2,3.7)
  outbuilding(1601,2917,1615,2910,6,3.68)
  // OS SP5203, before the 1923 rebuilding. Tall trees at the inn
  // and mill give way to lower pollards beside the towpath. Species
  // inferred. Keep both ferry sightlines and the split at the weir.
  closeStand(g,[
    [1484,2632,17,'elm'],[1479,2647,14,'elm'],[1496,2681,13,'willow'],
    [1535,2718,16,'willow'],[1582,2793,11,'alder'],[1583,2811,13,'willow'],
    [1585,2838,8,'pollard'],[1542,2865,14,'willow'],[1562,2933,12,'alder'],
    [1608,2963,13,'willow'],[1616,2985,16,'elm'],[1611,2890,13,'alder'],
    [1638,2868,10,'alder'],[1632,2848,14,'willow'],[1644,2837,18,'elm'],
    [1665,2785,14,'elm'],[1515,2911,13,'willow'],[1509,2960,15,'willow'],
    [1517,3017,13,'alder'],[1502,2671,6.4,'pollard'],[1513,2688,7.6,'pollard'],
    [1511,2944,5.4,'pollard'],[1517,2974,6.7,'pollard'],[1523,3035,7.8,'pollard']
  ])
  closeStand(g,[
    [1417,2225,12,'alder'],[1441,2304,11,'willow'],[1451,2412,10,'pollard'],
    [1471,2477,13,'willow'],[1476,2583,9,'pollard'],[1430,1911,12,'willow'],
    [1404,1879,11,'alder'],[1386,1926,10,'alder'],[1496,2183,12,'willow'],
    [1492,2328,10,'pollard'],[1537,2564,11,'alder']
  ])
}
