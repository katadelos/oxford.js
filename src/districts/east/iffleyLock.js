import {site} from '../../core/site.js'
import {retain} from '../../core/placement.js'
import {iffleyBridges,ferryStages,lockHead,lockTail,quayEdge,quayHeight} from '../../survey/iffley.js'
import {layPaving} from '../../survey/flagstones.js'
import {closeStand} from '../west/isisMeadows.js'
import {material,masonry} from '../../architecture/materials.js'
import {boarding} from '../../water/plankWalk.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {face,pitch,stack,run,opening,pi,sides,iron,oak,trim,slate} from '../../architecture/range.js'
import {house,outbuilding,sign,stone,lime,brick} from './oldHeadingtonFabric.js'

// Taunt 1882, Iffley Lock (Oxford City Council Iffley appraisal, p.7).
// The white rails, wooden sluices and two-storey lock house stand on
// the old alignment, before the new cut and roving bridge of 1923–24.
const rail='#d4cfb8',plank='#7c6247',tar='#393430'
const lowerWalk=iffleyBridges.find(span=>span[0]===1576)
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
  layPaving(f,data)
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
// Cut the short southern apron against the actual edge of the lower
// bridge. A square nose would cover the ends of four cross boards.
function apronCut(f){
  const [a,b,A,B,,w]=lowerWalk,d=Math.hypot(A-a,B-b)
  function edge(x,z){
    const [u,v]=f.survey(x-f.w/2,z)
    return ((v-b)*(A-a)-(u-a)*(B-b))/d-w/2
  }
  const x=edge(0,0),slope=edge(1,0)-x
  return {setback:-x/slope,start:(x-edge(0,1))/slope}
}
function crossings(){
  for(const span of iffleyBridges){
    const [a,b,A,B,y,w,Y,kind]=span
    const f=run(a,b,A,B),h=(y+Y)/2-f.height,n=Math.ceil(f.w/2.48),slope=Math.atan2(Y-y,f.w)
    if(kind==='quay'){
      quay(f,w,y,Y)
      continue
    }
    const apron=kind==='apron'
    boarding(f,w,h,Y-y,w/2-(apron?.17:.14),apron&&a>1588?apronCut(f):undefined)
    if(kind==='apron'){
      for(const k of sides)f.box(0,h-.21,k*(w/2-.17),Math.hypot(f.w,Y-y),.21,.15,tar,0,slope)
      for(const k of sides){
        const u=k*(f.w/2-.116),seat=h+(Y-y)*u/f.w-.31
        f.box(u,seat-.129,0,.36,.262,w-.048,material('wood',tar))
        for(const j of sides)f.box(u,seat-.74,j*(w/2-.17),.16,1.11,.18,tar)
      }
      continue
    }
    const spanLength=Math.hypot(f.w,Y-y)
    for(const z of [-.18*w,.18*w])f.box(0,h-.267,z,spanLength,.322,.151,tar,0,slope)
    for(const k of sides){
      const z=k*(w/2-.055)
      f.box(0,h-.267,k*(w/2-.092),spanLength,.322,.184,tar,0,slope)
      // At the lower gates the walk turns off at opposite corners.
      const start=span===lowerWalk&&k<0?1.8:0,end=span===lowerWalk&&k>0?1.43:0
      const centre=(start-end)/2,length=f.w-start-end
      for(const H of [.48,1.03])f.box(centre,h+H+(Y-y)*centre/f.w,z,length,.09,.098,rail,0,slope)
      for(let i=0;i<=n;i++){
        const x=centre+length*(i/n-.5),deck=h+(Y-y)*x/f.w
        f.box(x,deck+.43,z,.123,1.43,.12,rail)
        if(i%2===1&&span!==lowerWalk){
          const u=f.w*(i/n-.5),base=h+(Y-y)*u/f.w-.428
          f.box(u,base-1.724,z,.239,3.08,.23,tar)
          if(k>0)f.box(u,base-.094,0,.246,.19,w+.096,tar)
        }
      }
      f.obstacle(centre,z,length-.48,.11)
    }
  }
}

// The plank walk crosses the old chamber slightly out of square. Cut
// both coping runs at their own station. The inferred sill under the
// stringers takes the load at each cheek, leaving the pound open below.
function bridgeSeat(f,z,h){
  const [a,b,A,B,y,w,Y]=lowerWalk,length=Math.hypot(A-a,B-b)
  const c=(A-a)/length,s=(B-b)/length
  function across(x){
    const [u,v]=f.survey(x,z)
    return (v-b)*c-(u-a)*s
  }
  const slope=across(1)-across(0)
  const x=-across(0)/slope,half=(w/2+.038)/Math.abs(slope)
  const [u,v]=f.survey(x,z),t=((u-a)*c+(v-b)*s)/length
  const seat=y+(Y-y)*t-f.height-.428
  const end=f.w/2+1.67
  for(const [l,r] of [[-end,x-half],[x+half,end]]){
    masonry(f,(l+r)/2,h-.76,z,r-l,2.63,.74,stone,0,'ashlar')
    const n=Math.ceil((r-l)/1.38),pitch=(r-l)/n
    for(let i=0;i<n;i++)f.box(l+(i+.5)*pitch,h+.54,z,pitch-.009,.199,.832,trim)
  }
  const depth=seat-.148-(h-2.075)
  masonry(f,x,h-2.075+depth/2,z,2*half,depth,.74,stone,0,'ashlar')
  f.box(x,seat-.072,z,2*half-.017,.151,.79,material('wood',tar))
  return x-half-.54
}

function chamber(){
  const f=run(1594,2851,1580,2879),h=lockHead-f.height
  for(const k of sides){
    const z=k*4.03
    const last=bridgeSeat(f,z,h)
    for(const x of [-12,-6,0,6,last]){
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
// Inferred shallow open punt. The bottom turns up towards both ends,
// leaving a level run for the footboards between the two thwarts.
function ferryPunt(f,h,half){
  const boat=retain(face(f,0,-half-.79),'ferry-punt')
  const timber=material('wood',plank),rub=material('wood','#997755')
  const frames=[[-2.61,.51,.108],[-2.37,.55,.031],[-2.03,.594,-.051],
    [-1.57,.626,-.097],[-1,.632,-.113],[0,.632,-.121],[1,.632,-.113],
    [1.57,.626,-.097],[2.03,.594,-.051],[2.37,.55,.031],[2.61,.51,.108]]
  const through=(paint,section)=>loft(boat,paint,frames.map(([x,w,y])=>
    section(w,y,.344+.042*(x/2.61)**4).map(([z,r])=>[x,h+r,z])),{smooth:false,caps:true})
  through(material('wood',tar),(w,y)=>[[-w,y],[-w,y+.036],[w,y+.036],[w,y]])
  for(const k of sides){
    function strake(paint,section){
      through(paint,(w,y,r)=>{
        const edge=section(w,y,r)
        return k>0?edge:edge.map(([z,t])=>[-z,t]).reverse()
      })
    }
    strake(timber,(w,y,r)=>[[w-.034,y+.032],[w+.017,r],[w+.05,r],[w,y]])
    strake(rub,(w,y,r)=>[[w-.015,r-.01],[w-.015,r+.018],[w+.077,r+.018],[w+.077,r-.01]])
    boat.box(k*2.585,h+.261,0,.048,.277,1.062,timber)
    boat.box(k*2.59,h+.404,0,.097,.032,1.17,rub)
    for(const x of [-1.83,-1.27,-.65,0,.65,1.27,1.83]){
      const z=(Math.abs(x)>1.8?.561:.584)*k
      boat.beam(x,h-.032,z,x,h+.331,z+.042*k,.047,rub)
    }
    boat.box(k*1.27,h+.297,0,.296,.046,1.245,rub)
    boat.box(k*1.27,h+.252,0,.065,.054,1.235,timber)
    // Short painters fall from the pile heads into the two end rings.
    const post=k*(f.w/2-.151)
    f.beam(post,h+.633,-half+.151,k*2.78,h+.408,-half-.28,.024,oak)
    f.beam(k*2.78,h+.408,-half-.28,k*2.59,h+.428,-half-.52,.024,oak)
    boat.cyl(k*2.59,h+.43,.27,.029,.029,.052,iron,8)
  }
  for(let i=-4;i<=4;i++)boat.box(0,h+.062,i*.126,3.87,.027,.119,i%3?timber:rub)
  for(const x of [-1.83,-1.27,-.65,0,.65,1.27,1.83])boat.box(x,h+.004,0,.063,.09,1.158,tar)
}
function landing({a,b,A,B,reach,land,deck,half,walk,moored}){
  const f=retain(run(a,b,A,B),'ferry-stage')
  const top=deck-f.height,rise=land-deck,span=reach-half
  const length=Math.hypot(span,rise),pitch=Math.atan2(rise,span)
  // Common joist heads carry the wet ends of the gangway. The short
  // stage boards stop inside the two outer rubbing piles at each end.
  const boards=Math.ceil(f.w/.211),going=f.w/boards
  const timber=[plank,'#776047','#806851','#846b51'].map(tint=>material('wood',tint))
  for(let i=0;i<boards;i++){
    const x=going*(i+.5)-f.w/2
    const w=Math.abs(x)>f.w/2-.31?half-.249:half
    f.box(x,top-.04,0,going-.005,.08,2*w,timber[i%4])
  }
  for(const z of [-half+.151,0,half-.151])f.box(0,top-.191,z,f.w,.222,.16,tar)
  for(const k of sides){
    const x=k*(f.w/2-.151)
    f.box(x,top-.337,0,.19,.15,half*2+.034,tar)
    for(const j of sides){
      const z=j*(half-.151)
      f.cyl(x,top-.735,z,.109,.132,2.18,tar,12)
      f.cyl(x,top+.298,z,.12,.12,.052,iron,12)
      f.cyl(x,top+.36,z,.092,.109,.026,oak,12)
      f.obstacle(x,z,.236,.236)
      f.beam(x,top-.79,z,x-k*.73,top-.28,z,.103,plank)
    }
  }
  const planks=Math.ceil(length/.206)
  for(let i=0;i<planks;i++){
    const t=(i+.5)/planks
    f.box(0,top+rise*t-.039,half+span*t,walk*2,.078,length/planks-.005,timber[(i+1)%4],0,0,-pitch)
  }
  for(const x of [0,walk-.125,.125-walk]){
    f.box(x,top+rise/2-.18,half+span/2,.159,.205,length+.09,tar,0,0,-pitch)
    if(span>4)f.cyl(x,top+rise/2-.82,half+span/2,.087,.106,1.11,tar,10)
  }
  f.box(0,land-f.height-.21,reach,2*walk+.12,.27,.206,oak)
  // One boat per crossing. Leave the lock-side receiving stage clear.
  if(moored)ferryPunt(f,lockHead-f.height,half)
}
export function iffleyLock(g){
  crossings()
  chamber()
  mill()
  // The ferry symbol is distinct from the two footbridges. Kelly's
  // Oxfordshire, Iffley, p.119, dates the public ferry to 1894.
  for(const stage of ferryStages)landing(stage)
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
    [1608,2963,13,'willow'],[1616,2985,16,'elm'],[1618.5,2890,13,'alder'],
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
