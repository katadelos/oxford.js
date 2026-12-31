import {carving} from '../architecture/ornament/relief.js'
import {vaultedStair} from '../architecture/masonry/vaultedStair.js'
import {prism} from '../architecture/geometry/solids.js'
import {masonryAssembly} from '../architecture/geometry/assembly.js'
import {wykeham as at} from '../survey/eastSurvey.js'
import {site} from '../core/site.js'
import {placed} from '../core/placement.js'
import {facingDepth} from '../core/facade.js'
import {bed,oval,lawn,surround,gravel} from '../landscape/cover.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {portals} from '../architecture/portal.js'
import {gothicOrder,blindPanel} from '../architecture/gothic/orders.js'
import {drapedStatue,seatedStatue} from '../architecture/ornament/figureRelief.js'
import {headwear,mitre} from '../architecture/ornament/heraldry.js'
import {shield} from '../architecture/ornament/sculpture.js'
import {face,run,wall,pitch,ash,trim,shadow,stone,lead,slate,cream,pi,sides} from '../architecture/range.js'
import {range} from './collegeGothic.js'
import {pendant} from './newCollegeIron.js'

// Early 1914. OS 25-inch east sheet, 8° Wykeham axes. Keep the lane,
// gate, garden arch and mound on one line. EA DSM heights inherited.
const axis=-23.44,span=range.bind(null,at),base=-1.15
const limestone=material('weatheredAshlar','#c2ac89'),dress=material('ashlar','#d8c6a6')
const paint=material('paint','#a79b82'),cover=material('lead',lead)
const cornell='Cornell A.D. White 1813.001/5t1k, court towards gate and chapel'
const college='New College, Buildings Gallery, Front Quad and Warden’s Lodgings'
const garden='Photochrom 10,095 P.Z., Garden Front'

// The portal carries its own spandrels. Leave the full rectangle clear
// between the piers up to the crown, including the rebate on each side.
function rangeBody(s,id,depth,eaves,rise,source,inferred,{vault,doorWall=false,ends=[],stone=limestone}={}){
  const width=s.w,b=building(s,{id:'new-college/'+id,period:1914,source,inferred,
    width,depth,base,eaves,wall:stone,roof:{rise,cover}})
  const cut=facingDepth,left=-width/2+(ends.includes(-1)?cut:0),right=width/2-(ends.includes(1)?cut:0)
  const front=b.elevation('front',s,{skin:true}),rear=b.elevation('rear',face(s,0,-depth,pi),{skin:true})
  function core(l,r,y,h){
    s.box((l+r)/2,(y+h)/2,-depth/2,r-l,h-y,depth-2*cut,stone)
  }
  if(vault){
    const {x=0,width:w,height}=vault,l=x-w/2,r=x+w/2
    core(left,l,base,height)
    core(r+(doorWall?cut:0),right,base,height)
    core(left,right,height,eaves)
    for(const [a,c] of [[-width/2,l],[r,width/2]])s.block((a+c)/2,-depth/2,c-a,depth)
    portals({stone:ash,trim})(front,{...vault,id:'passage',depth,cut:true,rear})
    pendant(s,x,height,-depth+.54)
    if(vault.gates)pendant(s,x,height,-.48)
  }else{
    core(left,right,base,eaves)
    s.block(0,-depth/2,width,depth)
  }
  if(rise)pitch(s,0,eaves,-depth/2,width,depth,rise,lead,stone)
  else s.box(0,eaves,-depth/2,width,.12,depth,cover)
  const returns=ends.map(k=>b.elevation(k<0?'left':'right',face(s,k*width/2,-depth/2,k*pi/2),
    {width:depth-2*cut,skin:true}))
  return {b,front,rear,returns}
}
function crown(order,f,y,count){
  f.box(0,y-.09,0,f.w,.19,.44,dress)
  if(count)order.battlement(f,{from:[-f.w/2,y],to:[f.w/2,y],count,low:.59,high:1.08,trim})
  else{
    f.box(0,y+.4,-.12,f.w,.8,.34,limestone)
    f.box(0,y+.81,-.11,f.w+.05,.13,.46,dress)
  }
}
function sash(f,id,x,y,width=1.24,height=2.01,cols=3){
  f.opening({id,x,y,width,height,kind:'sash',lights:cols,rows:height>1.8?4:3,trim:paint,sill:dress})
}
function rail(f,y){
  f.course({y,z:.052,height:.146,depth:.246,material:dress})
}

// John Goodall, Country Life, New College (2019), Annunciation and
// kneeling founder, repeated on the high hall porch. The return of the
// cope over Wykeham's calves, gestures and individual feathers are inferred.
function images(order,f,y,outer){
  const step=outer?2.57:Math.min(2.34,f.w/2-.59)
  f.part('annunciation',{kind:'sculpture',x:0,y:y+1.75,width:2*step+1.1,height:3.5})
  for(const k of [-1,0,1]){
    const x=step*k,h=k?1.96:3.65,w=k?1.02:1.26
    const niche=placed(f,x,0,0,y)
    blindPanel(niche,{width:w,height:h,rise:k?.41:.71,depth:.17,stone:ash,recess:'#75644d'})
    niche.box(0,.02,.28,w+.11,.16,.82,dress)
    niche.box(0,-.16,.21,.52,.2,.57,limestone)
    const foot=k?.1:.92
    if(!k){
      niche.box(0,.505,.36,.425,.83,.425,limestone)
      niche.cyl(0,.46,.33,.51,.19,.84,stone,6)
      niche.cyl(0,.86,.33,.55,.51,.12,trim,6)
      niche.cyl(0,3.45,.33,.14,.64,.86,stone,6)
      // The little shafts carry the spires even at touch detail.
      const canopy={...niche,box:(x,y,z,w,h,d,c)=>niche.box(x,y,z,w,h,d,{ornament:c})}
      for(const side of sides)order.pinnacle(canopy,{x:side*.51,y:2.73,z:.52,width:.17,shaft:.41,height:.78,panel:false})
      order.pinnacle(canopy,{y:3.78,z:.34,width:.24,shaft:.23,height:.66,panel:false})
    }
    if(k===1){
      const founder=seatedStatue(niche,{x:0,y:foot+.27,z:.34,height:1.36,yaw:-.61,bow:.23,
        hands:[[-.04,1.22,.31],[.04,1.22,.31]],colour:cream,
        legs:[{thigh:-1.19,shin:-1.51},{thigh:-1.24,shin:-1.49}]})
      headwear(niche,founder,mitre,{colour:trim})
    }else{
      drapedStatue(niche,{x:0,y:foot,z:.392,height:k?1.39:1.78,colour:cream,lady:!k,
        bend:.082,twist:k?.46:-.24,step:k?.1:-.07,shift:k?.026:-.028,cope:k?.82:1.18,
        hands:k?[[-.14,1.13,.26],[.29,1.41,.21]]:[[-.073,1.08,.24],[.124,1.21,.22]]})
      if(k){
        // Sweep the four vanes from one shoulder, pitching successive
        // edges out of the shadow behind Gabriel's arm.
        const wings=carving(niche,{colour:trim})
        for(const side of sides)for(let j=0;j<4;j++){
          const x=side*(.29+.055*j),y=1.53-.119*j
          wings.tube([[side*.11,.86,.301],[side*.22,.99,.29],
            [x,y-.08,.244],[x,y,.216]],.067,{steps:5,scale:t=>1-.89*t*t})
        }
      }
    }
    if(outer)for(const side of sides)niche.box(side*w/2,h/2,.23,.11,h,.31,dress)
  }
  shield(f,{x:0,y:y-.6,z:.18,size:.88,colour:stone})
}

function gate(order){
  const w=7.34,d=12.53,e=14.52
  const s=span(-4.53,axis,w,-pi/2)
  const {front,rear}=rangeBody(s,'gate',d,e,0,cornell+'; Country Life, Will Pryce, lane view',
    'Outer niche depths, sash bars and leaf ironwork',{vault:{width:3.72,height:4.02,spring:2.96,gates:true}})
  // Cornell: two broad sashes either side of the shield, two narrow ones
  // between the three figures. One slit to the right, one low side light.
  for(const f of [front,rear]){
    const outer=f===front
    crown(order,f,e)
    rail(f,4.69)
    rail(f,9.76)
    images(order,f,9.85,outer)
    for(const k of sides){
      if(outer)f.opening({id:'chamber-'+k,x:k*1.43,y:6.93,width:1.34,height:2.52,kind:'square',lights:2})
      else sash(f,'chamber-'+k,k*1.03,6.93,1.21,2.24)
      sash(f,'upper-'+k,k*1.19,10.94,.69,1.81,2)
    }
  }
  sash(rear,'porter',3.04,1.65,.51,1.49,2)
  sash(rear,'stair-slit',3.03,7.31,.26,1.12,1)
  for(const k of sides){
    const side=face(s,k*w/2,-d/2,k*pi/2)
    side.w=d
    crown(order,side,e)
  }
  // The octagonal stair rises on the north side, behind the inner face.
  const stair=span(5.41,-27.84,3)
  stair.cyl(0,14.44,0,1.37,1.37,3.41,stone,8)
  stair.cyl(0,15.97,0,1.54,1.37,.26,trim,8)
  stair.cyl(0,18.17,0,.08,1.55,4.29,slate,8)
  for(let j=0;j<8;j++)stair.beam(1.55*Math.sin(j*pi/4),16.04,1.55*Math.cos(j*pi/4),0,20.31,0,.084,lead)
}
function chimney(f,x,y,z,width=1.42){
  f.box(x,y+.76,z,width,3.42,.68,limestone)
  f.box(x,y+2.19,z,width+.12,.13,.8,dress)
  f.box(x,y+2.46,z,width+.22,.16,.88,stone)
  for(const k of sides)f.cyl(x+k*.28,y+2.69,z,.12,.15,.32,'#775b4b',8)
  f.flue(x,y+2.87,z)
}
function chambers(order,f,stations,doors,h,count){
  crown(order,f,h,count)
  for(const y of [.57,4.69])rail(f,y)
  stations.forEach((x,i)=>{
    if(doors.includes(i)){
      f.door({id:'stair-'+i,x,width:1.29,height:2.42,kind:'boarded'})
      order.label(f,{x,spring:2.17,width:1.68,rise:.73,drop:.26})
    }else sash(f,'ground-'+i,x,2.14,1.28,1.94)
    sash(f,'principal-'+i,x,6.91,1.36,2.25)
    sash(f,'garret-'+i,x,10.27,1.16,1.91)
  })
}

// The bearing face ends exactly at the bridge spring wall in
// newCollegeLane. The skew runs to the high garden wall, not the gate.
function bridge(order){
  const s=span(-8.815,-20,7.09,pi),e=9.43
  const {b,front}=rangeBody(s,'bridge-room',3.02,e,1.38,'OS east sheet, Queen’s Lane turn; '+college,
    'Oriel mullion dimensions and weatherings')
  crown(order,front,e)
  for(const x of [-2.26,1.86]){
    sash(front,'ground-'+x,x,1.91,1.21,1.72)
    sash(front,'attic-'+x,x,8.19,1.19,1.41)
  }
  // The six lights project from the wall on the lane only. Return
  // glass stands in two cuts between the outer frame and wall face.
  const x=-1.04,w=3.98,d=.81
  front.cut(x,5.37,w,3.14)
  const outer=face(s,x,d)
  outer.box(0,5.37,-(d+2*facingDepth)/2,w-2*facingDepth,3.14,d,dress)
  for(const k of [0,-1,1]){
    const a=k?face(outer,k*w/2,-d/2,k*pi/2):outer
    const bay=b.elevation(k?'cheek-'+k:'oriel',a,{width:k?d:w,base:3.8,top:6.94,skin:true})
    bay.opening({id:'light',x:0,y:5.38,width:k?.48:3.65,height:2.63,lights:k?1:6,kind:'square'})
  }
  for(const y of [3.77,6.98])s.box(x,y,d/2,w+.27,.19,d+.27,dress)
  for(const a of [-1.61,0,1.61])s.beam(x+a,3.69,.71,x+a,2.83,0,.221,stone)

  const plan=[[-12.36,-16.98],[-8.18,-5.62],[-5.27,-5.62],[-5.27,-16.98]]
  const f=run(...at(...plan[0]),...at(...plan[1]))
  const side=building(f,{id:'new-college/queens-lane-return',period:1914,width:f.w,depth:7.09,eaves:e,
    outline:plan.map(p=>at(...p)),wall:limestone,source:'OS east sheet; POX0119222 from All Souls, 1890–1900',
    inferred:'Rear gable, sash stations and internal angle of roof'})
  const flat=face(f,0,0,Math.atan2(11.36,4.18))
  const local=plan.map(([x,z])=>[x+10.27,z+11.30])
  const inside=local.map(([x,z],i)=>[x+(i<2?.171:0),z])
  masonryAssembly(flat).add('splay',flat,prism(inside,base,e),limestone)
    .add('cap',flat,prism(local,e,e+.09),cover).finish()
  flat.footprintPolygon(local)
  // Follow the splayed wall right out of the arch. A staircase of
  // square obstacles clipped a shoulder at every change of width.
  flat.obstacle(3.545,0,2.91,11.36)
  flat.obstacle(1.455,-5.58,7.09,.2)
  f.obstacle(0,-.118,f.w,.236)
  const flank=side.elevation('lane',f,{skin:true,base})
  crown(order,flank,e)
  for(const [i,x] of [-3.79,-.48,2.83].entries()){
    sash(flank,'ground-'+i,x,1.99,1.04,1.61)
    sash(flank,'piano-'+i,x,5.54,1.35,2.09)
    sash(flank,'loft-'+i,x,8.23,1.14,1.28)
  }
  const end=face(flat,3.545,5.68)
  pitch(end,0,e,-5.68,2.91,11.36,1.93,lead,limestone)
  chimney(flat,3.93,10.23,-2.7)
}
function lodgings(order){
  bridge(order)
  const h=12.51
  const s=span(8,-10.39,18.76,pi/2)
  const {front,rear,returns:[gardenEnd,shoulder]}=rangeBody(s,'wardens',13.27,h,1.14,
    college+'; POX0119222','Garden and service openings, chimney sections',{ends:sides})
  // Last set behind the return of the south range. At the private
  // stair two small lights on half landings displace the tall sash.
  crown(order,front,h,12)
  for(const y of [.57,4.69])rail(front,y)
  for(const [i,x] of [-4.53,-1.41,1.71,4.83,7.64].entries()){
    if(i===3){
      front.door({id:'wardens-door',x,width:1.56,height:2.64,paired:true})
      for(const k of sides)sash(front,'landing-'+k,x+k*.46,5.91+k*.65,.52,1.22,2)
    }else{
      sash(front,'ground-'+i,x,2.14)
      sash(front,'chamber-'+i,x,6.93,1.39,2.23)
    }
    sash(front,'top-'+i,x,10.39,1.23,1.98)
  }
  crown(order,rear,h)
  for(const [i,x] of [-6.68,-3.2,.28,3.76,7.24].entries()){
    sash(rear,'upper-'+i,x,11.13,1.12,1.78)
    if(i===4)for(const y of [2.2,5.6,8.41])sash(rear,'return-'+y,x,y,1.16,1.8)
  }
  crown(order,gardenEnd,h)
  for(const [i,x] of [-4.52,-1.47,1.57,4.61].entries()){
    sash(gardenEnd,'attic-'+i,x,10.38,1.27,1.93)
    sash(gardenEnd,'first-'+i,x,6.45,1.38,2.14)
    if(i===2)gardenEnd.door({id:'garden',x,width:1.18,height:2.28})
    else sash(gardenEnd,'garden-'+i,x,2.12)
  }
  chimney(s,-1.14,h,-6.4,2.14)
  chimney(s,7.23,h,-6.4)
  crown(order,shoulder,h)

  // Three upper windows and three below on Cornell, the last pair
  // directly above the pointed opening to the cloister.
  const north=span(8,-30.19,6.16,pi/2)
  const wing=rangeBody(north,'porters',12.58,h,1.11,cornell,'Cloister side openings',{ends:[1]})
  for(const f of [wing.front,wing.rear]){
    crown(order,f,h,f===wing.front?5:0)
    rail(f,4.69)
    for(const k of sides){
      sash(f,'first-'+k,1.42*k,6.94,1.24,2.22)
      sash(f,'attic-'+k,1.42*k,10.41,1.23,2.02)
    }
    sash(f,'room',-1.46,2.06,1.19,1.92)
    sash(f,'small',1.42,1.92,.53,1.31,2)
  }
  for(const x of [-5.04,-2.13,.84,3.91])sash(wing.returns[0],'loft-'+x,x,10.62,1.26,1.95)
  const link=span(8,-34.77,3,pi/2)
  const arch=rangeBody(link,'cloister-door',8.2,h,1.11,cornell,'Depth of vault and western light',
    {doorWall:true,vault:{width:1.93,height:3.29,spring:2.19}})
  // Alden’s Oxford Guide p.48, chapel door in the passage.
  const entry=arch.b.elevation('north-jamb',face(link,.965,-4.1,-pi/2),{width:8.2-2*facingDepth,base,top:3.29,skin:true})
  entry.door({id:'chapel',x:-1.7,width:1.31,height:2.15,kind:'boarded'})
  order.label(entry,{x:-1.7,width:1.51,spring:1.92,rise:.7})
  for(const f of [arch.front,arch.rear]){
    crown(order,f,h,2)
    rail(f,4.69)
    sash(f,'stair',0,6.41,1.22,2.05)
    sash(f,'upper',0,10.41,.73,1.92,2)
  }
}
// Country Life, 650-year story of New College (2019): sash refit of
// 1718–21. Avoid the twentieth-century remodelling of the east lights.
// P.Z. 10,095 gives nine upper sashes behind the courts, three above
// the garden arch and two small shields in the spandrels between them.
function east(order){
  const s=span(61.34,-20.32,32.02,-pi/2),x=axis+20.32,h=12.16
  const {front,rear}=rangeBody(s,'east-arch',8.25,h,.91,college+'; '+garden,
    'Stair centres and courtyard sash spacing',
    {vault:{x,width:3.63,height:3.97,spring:3.15}})
  for(const f of [front,rear]){
    crown(order,f,h,22)
    rail(f,4.69)
  }
  for(let j=-4;j<=4;j++){
    const a=2.99*j
    sash(rear,'garden-'+j,-x+a,10.27,1.31,2.12)
    if(Math.abs(j)<2)sash(rear,'arch-'+j,-x+a,6.74,1.21,2.14)
    sash(front,'chamber-'+j,x+a,10.19,1.28,2.08)
    if(j===-3||j===3){
      front.door({id:'stair-'+j,x:x+a,width:1.37,height:2.46,kind:'boarded'})
      order.label(front,{x:x+a,width:1.62,spring:2.15,rise:.8})
    }else if(j)sash(front,'room-'+j,x+a,2.05,1.26,1.98)
    sash(front,'first-'+j,x+a,6.81,1.39,2.26)
  }
  for(const k of sides)shield(rear,{x:-x+k*1.54,y:8.49,z:.053,size:.63,colour:stone})
  chimney(s,8.72,h,-4.1)
}
function south(order){
  const s=span(38.795,-4.31,61.59,pi)
  const {front,rear,returns:[end]}=rangeBody(s,'south',7.62,12.16,1.06,college+'; POX0119222',
    'Fifteen court stations and three stairs fitted to extant walls. Service openings inferred.',{ends:[-1]})
  chambers(order,front,[-20.28,-16.86,-13.29,-9.77,-6.24,-2.66,.83,4.32,7.83,11.32,14.93,18.37,21.93,25.41,28.95],[2,7,12],12.16,42)
  chambers(order,rear,[-28.73,-25.26,-21.72,-18.14,-14.46,-10.87,-7.25,-3.67,0,3.58,7.19,10.8,14.42,18.01,21.58,25.22,28.75],[5,11],12.16)
  crown(order,end,12.16)
  for(const k of sides)sash(end,'return-'+k,k*1.47,10.31,1.23,1.98)
  for(const x of [-18.76,-8.01,2.65,13.24,23.81])chimney(s,x,12.44,-3.81,1.74)
}
function court(){
  wall(...at(-8.18,-5.62),...at(-2.63,6.15),4.03)
  wall(...at(-2.63,6.15),...at(43.61,6.48),3.71)
  wall(...at(43.61,6.48),...at(81.04,3.68),3.2)
  const [centreX,centreZ]=at(34.52,axis)
  const plan=site(34.52,axis,centreX,centreZ,at.bearing)
  bed(plan,34.52,axis,55.21,39.16,surround)
  oval(centreX,centreZ,19.95,13.99,at.bearing,lawn)
  for(const x of [8.52,60.82])bed(plan,x,axis,1.21,37.29,gravel)
}

// College, Front Quad crenellated shadow: three two-light hall bays,
// not a continuation of the five four-light choir bays. The sill is a
// metre above the long string and there is a low, narrow door below
// the first bay. The doorway in the third is right against the porch.
// Goodall, Country Life: raised hall and vaulted stair. The level of
// the landing is deduced from the undercroft string, stair rake chosen.
function hall(order){
  const w=27.62,d=13.4,e=17.85
  const s=span(59.82,-41.7,w)
  const b=building(s,{id:'new-college/hall',period:1914,width:w,depth:d,eaves:e,wall:limestone,
    source:college+'; Goodall, Country Life, New College (2019)',
    inferred:'Undercroft depth, north windows and service end. Choir ridge continued.',roof:{rise:2.98,cover}})
  s.block(0,-d/2,w,d)
  pitch(s,0,e,-d/2,w,d,2.98,lead,limestone)
  s.box(0,e-.12,-d/2,w,.24,d,limestone)
  s.box(0,4.14,-d/2,w,.4,d,limestone)
  for(const k of sides){
    s.box(k*(w/2-.19),8.37,-d/2,.38,18.96,d-2*facingDepth,limestone)
    const f=b.elevation(k===1?'court':'kitchen',k===1?s:face(s,0,-d,pi),{base,skin:true})
    const bay=5.11
    for(let j=0;j<3;j++){
      const x=k*(-w/2+(j+.5)*bay)
      const light={tiers:[{head:3.07,rise:.48,cusps:3},{head:5.96,arch:.68,rise:.61,cusps:3},{}]}
      order.window(f,{id:'hall-'+j,x,sill:5.36,width:2.51,height:7.57,rise:1.39,
        design:{lights:[light,light],mullion:.16},glass:'#3c4142',pitch:.33})
      order.label(f,{x,spring:11.54,width:2.65,rise:1.47})
      f.box(x,5.28,.07,2.84,.17,.33,dress)
      if(j!==1&&k>0){
        const u=x+(j?1.12:0)
        f.door({id:'cellar-'+j,x:u,width:.86,height:1.99,kind:'boarded'})
        order.label(f,{x:u,spring:1.84,width:1.12,rise:.64,drop:.37})
      }
      if(k<0||j===0)for(const t of sides)
        f.opening({id:'undercroft-'+j+'-'+t,kind:'square',lights:1,bars:0,x:x+t*1.58,y:2.27,width:.34,height:1.53})
    }
    order.buttresses(f,{axes:[1,2].map(i=>k*(i*bay-w/2)),base,
      pinnacle:{z:.37,width:.77,shaft:2.42,height:2.3,crockets:6},
      stages:[{top:.51,width:1.31,depth:1.81},{top:4.39,width:1.15,depth:1.64,weather:.42},
        {top:8.64,width:1.04,depth:1.34,weather:.62},{top:12.98,width:.95,depth:1.12,weather:.46},
        {top:17.94,width:.89,depth:.91,weather:.27}]})
    if(k>0)f.door({id:'hall-door',x:8.79,width:1.59,height:2.76,sill:4.34,paired:true})
    else for(const x of [-10.88,-7.42,-3.92])sash(f,'service-'+x,x,10.83,.94,2.39,2)
    f.box(0,4.27,.114,w,.193,.38,trim)
    f.box(0,e-.2,.07,w,.22,.44,shadow)
    f.box(0,e-.04,.11,w,.15,.58,trim)
    f.box(0,e+.55,0,w,1.08,.4,limestone)
    f.box(0,e+1.12,.01,w+.035,.14,.52,trim)
    for(let i=.8;i<w;i+=1.61)f.box(i-w/2,e-.36,.13,.19,.28,.39,shadow)
  }
}
// Leave the south face plain. British Sundial Society Bulletin 12(i),
// New College sundial, figs 3–4: earlier dial last seen c.1850, the
// white dial in the college gallery was installed in September 1999.
function muniments(order){
  const w=5.37,d=8.25,e=20.31,gateHeight=4.52,r=1.61
  const s=span(61.34,-39.015,w,-pi/2)
  const b=building(s,{id:'new-college/muniment',width:w,depth:d,eaves:e,period:1914,wall:limestone,
    roof:{rise:0,cover},source:college+'; '+garden,
    inferred:'Stair count, vault section, position of upper slits and statuary detail'})
  // Keep a hollow stair behind the short portal. The stair reaches a
  // level landing turning north under the entry to the screens passage.
  s.block(0,-d/2,w,d)
  const a=b.elevation('porch',s,{base,skin:true})
  const mouth=portals({stone:ash,trim})(a,{id:'stair-arch',width:2*r,height:gateHeight,
    spring:3.06,depth:.57,cut:true,continued:true})
  const end=d-facingDepth
  vaultedStair(a,mouth,{id:'stair-vault',count:23,going:.27,landing:4.34,end,turn:-1,side:w/2-r,
    spring:6.54,ceiling:8.06,wall:limestone,tread:dress,web:ash,rib:trim,ribs:[1.66,3.43,5.2,6.21]})
  s.box(0,(8.36+gateHeight)/2,-(mouth.depth+facingDepth)/2,2*r,8.36-gateHeight,mouth.depth-facingDepth,limestone)
  s.box(0,8.21,-(end+mouth.depth)/2,w,.3,end-mouth.depth,stone)
  s.box(0,(8.36+e)/2,-d/2,w,e-8.36,d-2*facingDepth,limestone)
  s.box(0,e,-d/2,w,.13,d,cover)
  const rear=b.elevation('garden',face(s,0,-d,pi),{base,skin:true})
  for(const f of [a,rear]){
    crown(order,f,e)
    for(const y of [9.78,15.72])rail(f,y)
    for(const k of sides)sash(f,'strongroom-'+k,k*1.08,17.48,.51,1.41,2)
    if(f===a){
      order.window(f,{id:'porch-light',x:0,sill:5.45,width:1.86,height:3.46,rise:.96,
        design:{lights:[{rise:.43,cusps:3},{rise:.43,cusps:3}]},pitch:.21})
      images(order,f,9.87,false)
    }else for(const k of sides)sash(rear,'upper-'+k,k*1.1,12.97,.53,1.78,2)
    for(const k of sides)order.pinnacle(f,{x:k*(w/2-.39),y:e,z:-.36,width:.69,shaft:1.52,height:2.47})
  }
  for(const k of sides){
    const side=face(s,k*w/2,-d/2,k*pi/2)
    side.w=d
    crown(order,side,e)
  }
  const turret=face(s,w/2-.42,-d+.64)
  turret.cyl(0,17.68,0,1.11,1.11,10.44,ash,8)
  turret.cyl(0,22.88,0,1.21,1.11,.22,trim,8)
  turret.cyl(0,25.13,0,.06,1.22,4.32,stone,8)
}

export function buildWest(g){
  const order=gothicOrder(span(8,axis,1),{stone:ash,trim,edge:shadow})
  gate(order)
  lodgings(order)
  east(order)
  south(order)
  court()
  hall(order)
  muniments(order)
  order.finish()
}
