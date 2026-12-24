import {Color} from 'three'
import {run,face,pi,sides,ash,trim,stone,lead,iron} from '../architecture/range.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {profile} from '../architecture/geometry/moulding.js'
import {loft} from '../architecture/geometry/surfaces.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {ivy} from '../landscape/shoots.js'
import {joinedBands,bands,chamber,crest,stair} from './orielGate.js'

// The first court is seen from 620.38,384.28 and the projecting stair
// from 612.84,341.85 (Google, Aug 2015). Merton St at 619.13,410.89
// (June 2022) confirms the barred pairs and string stepping over the heads.
const source='OS XXXIII.15.23 and 25-inch city sheet. Street View First and Second Quad Aug 2015, Merton St June 2022. OHC POX0064458 and POX0065039.'
const wall=material('ashlar',ash),cover=material('lead',lead),eaves=9.88
const spec=(id,width,depth)=>({id:'oriel/'+id,period:1900,source,width,depth,eaves,wall,
  roof:{rise:2.05,cover},inferred:'Flues, lead valleys, staircase returns, passage lining and planting.'})

function lantern(f,x){
  const g=face(f,x,0)
  g.box(0,3.736,.21,.067,.08,.492,{ornament:iron})
  g.beam(0,3.53,0,0,3.736,.419,.043,iron)
  g.cyl(0,3.841,.444,.044,.194,.152,{ornament:iron},4)
  g.cyl(0,3.565,.444,.173,.111,.414,{gas:'#fce2b2'},4)
  g.cyl(0,3.333,.444,.138,.071,.077,{ornament:iron},4)
  for(let i=0;i<4;i++){
    const a=i*pi/2,c=Math.cos(a),s=Math.sin(a)
    g.beam(.111*c,3.354,.444+.111*s,.173*c,3.773,.444+.173*s,.02,iron)
  }
}

// The front and side lights stand on one continuous splayed corbel.
function windowBay(model,f,x){
  const g=face(f,x,0),plan=[[-1.17,0],[-.856,.689],[.856,.689],[1.17,0]]
  const bay=facetedBay(model,g,{id:'stair-light',front:2,plan:[[-1.17,-.16],...plan,[1.17,-.16]],base:3.78,top:6.502,wall})
  const cornice=profile(-.017,-.092).projection(.127).ovolo(.068,.065).fillet(.072).weather(.153,.052).points
  loft(g,new Color(ash),[[3.31,.09],[3.39,.28],[3.61,.73],[3.72,.94],[3.8,1]]
    .map(([y,t])=>plan.map(([u,z])=>[u*(.78+t*.22),y,z*t])),{smooth:false,caps:true})
  for(const y of [3.84,4.04,6.43])bay.band(y,new Color(trim),cornice)
  for(const [i,p] of bay.leaves.slice(1,4).entries()){
    chamber(p,'light',0,1,i===1?1.47:.49,i===1?3:1)
    const n=i===1?3:1
    for(let j=0;j<n;j++){
      const u=p.w*((j+.5)/n-.5)
      p.box(u,6.714,-.074,.291,.441,.228,wall)
      p.box(u,6.93,-.074,.347,.083,.28,trim)
    }
  }
}

function rain(f,x){
  downpipe(f,{path:[[x,9.875,.29],[x,9.39,.29],[x,9.218,.211],[x,1.02,.211],
    [x,.771,.32],[x,.267,.32],[x,.141,.51]]})
}

function staircase(back,x,w){
  const s=face(back,x,1.965),d=1.965
  const b=building(s,spec('staircase',w,d))
  s.box(0,4.44,-d/2-.08,w-.32,10.88,d-.16,wall)
  s.block(0,-d/2,w,d)
  const f=b.elevation('front',s,{skin:true,base:-1})
  for(let i=0;i<4;i++){
    const a=(i-1.5)*w/4
    crest(f,'finial-'+i,a,w/4,true)
    for(let j=0;j<3;j++)chamber(f,'stair-'+i+'-'+j,a,j,1.346)
  }
  joinedBands(f,[],[1,1])
  rain(f,0)
  for(const k of sides){
    const end=b.elevation(k===1?'west':'east',face(s,k*w/2,-d/2,k*pi/2),{skin:true,width:d,base:-1})
    joinedBands(end,[],k===1?[1,0]:[0,1])
    end.gable(0,eaves,-.08,.16,2.05,d,wall,pi/2)
  }
  return {width:w,depth:d*2,y:eaves,rise:2.05}
}

function range(north){
  const s=north?run(602.51,371.61,635.48,371.44):run(601.82,409.82,637.04,407.96)
  const w=s.w,d=north?7.62:7.76,n=north?13:14,p=w/n
  const b=building(s,spec(north?'north':'south',w,d))
  const front=b.elevation(north?'first-quad':'merton-street',s,{skin:true,base:-1})
  const rear=b.elevation(north?'second-quad':'first-quad',face(s,0,-d,pi),{skin:true,base:-1})
  const axis=i=>(i+.5-n/2)*p,walk=axis(9)
  function mass(l,r){
    s.box((l+r)/2,4.44,-d/2,r-l,10.88,d-.32,wall)
    s.block((l+r)/2,-d/2,r-l,d)
  }
  const wings=[{width:w,depth:d,z:-d/2,y:eaves,rise:2.05}]
  if(north){
    mass(-w/2,walk-.665)
    mass(walk+.665,w/2)
    s.box(walk,6.13,-d/2,1.33,7.5,d-.32,wall)
    for(const [f,x] of [[front,walk],[rear,-walk]]){
      f.cut(x,.69,1.33,3.38)
      f.part('walk',{kind:'passage',x,y:.69,width:1.33,height:3.38,depth:d})
    }
    stair(front,'walk-hood',walk,true)
    for(const k of sides){
      rear.box(-walk+k*.757,1.16,.038,.184,2.51,.245,trim)
      s.box(walk+k*.648,1.089,-d/2,.036,2.548,d-.32,stone)
    }
    rear.box(-walk,2.48,.04,1.756,.207,.236,trim)
    for(let i=0;i<8;i++)s.box(walk,2.313,-(i+.5)*d/8,1.33,.134,.121,'#604933')
    lantern(rear,-walk)
    lantern(front,axis(5.5))
    ivy(front,[[walk-1.09,1.67,.144,.15,1.37],[walk-1.43,2.71,.18,.31,.25],
      [walk+1.186,1.112,.147,.169,1.14]])
    const x=-axis(5.5)
    wings.push({...staircase(rear,x,p*4),x:-x,z:-d})
    windowBay(b,rear,-axis(1))
  }else{
    // June 2022, 648.70,405.31. A single attic pair and crowned
    // return stand proud of the antechapel, beside its low garden.
    s.box(-.08,4.44,-d/2,w-.16,10.88,d-.32,wall)
    s.block(0,-d/2,w,d)
    const end=b.elevation('chapel-return',face(s,w/2,-d/2,pi/2),{skin:true,width:d,base:-1})
    chamber(end,'attic',-1.71,2,1.63)
    crest(end,'crest',-1.71,3.28,true)
    joinedBands(end,[],[1,0])
    rain(end,.32)
  }
  for(const [j,f] of [front,rear].entries()){
    const court=north?!j:j
    for(let i=0;i<n;i++){
      if(north&&j&&i>=4&&i<=7)continue
      const a=j?-axis(i):axis(i)
      crest(f,'crest-'+i,a,p,i%2===0)
      for(let floor=0;floor<3;floor++){
        if(north&&(!floor&&i===9||j&&floor===1&&i===1))continue
        if(!floor&&court&&(north?i===2:i===3||i===11))stair(f,'door-'+i,a)
        else chamber(f,'pair-'+floor+'-'+i,a,floor)
      }
    }
    if(north)joinedBands(f,[{x:j?-walk:walk,y:1.14,width:1.76,height:3.09}],[0,0])
    else if(j)bands(f,w)
    else joinedBands(f,[],[0,1])
    for(const i of north?[2.5,8.5]:[2.5,10.5])rain(f,j?-axis(i):axis(i))
    if(court)ivy(f,[[axis(4.5),1.513,.163,.19,1.22],[axis(5.5),3.47,.16,2.12,.18],
      [axis(7.5),1.41,.167,.22,1.45],[axis(7),.95,.189,1.69,.16]])
  }
  const openings=(north?[1.5,4.5,7.5,10.5]:[1.5,5.5,8.5,12.5]).map(i=>
    roofStack(s,{x:axis(i),z:-d/2,width:1.54,depth:.89,flues:3,base:9.68,shoulder:11.58,
      sill:12.31,top:13.32,pots:false,arcaded:false}))
  roofPlanes(s,{wings,openings,colour:cover,thickness:.106})
  for(const k of sides)s.gable(k*(w/2-.091),eaves,-d/2,.18,2.05,d,wall)
}

export function orielCourts(){
  range(true)
  range(false)
}
