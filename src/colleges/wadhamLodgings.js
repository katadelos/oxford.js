import {face,pi,sides,stack} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {streetRange,stoneLight} from '../architecture/stoneRange.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {dormer} from '../architecture/roofs/assembly.js'
import {downpipe,gutter} from '../architecture/roofs/rainwater.js'
import {building} from '../architecture/building.js'
import {ironwork} from '../architecture/railings.js'
import {bed,surround,parcel,lawn} from '../landscape/cover.js'

const ash=material('ashlar','#bfab8b'),rubble=material('rubble','#b6a080')
const dress='#ddc69e',slate='#726c62'
function range(f,id,width,depth,eaves,rise,source,wall=ash,roof){
  f.w=width
  return streetRange({id:'wadham/'+id,period:1904,depth,eaves,wall,roof:{rise,cover:slate},
    source:'NLS north 25-inch, '+source,gableEnds:[-1,1],
    inferred:'Roof pitches, rear lights and door levels.'},f,roof)
}

// POX0411109 (1987–89), five sash axes, five small dormers and two
// bands. RCHME plan, detached staircase block of 1693–94. The later
// work at the south end is excluded. Holywell owns the range beyond.
function staircase(m){
  const f=face(m,-28.8,36.05,pi/2)
  const axes=[-5.57,-2.79,0,2.79,5.57]
  const {front,rear,ends}=range(f,'stair-9',15.5,7.72,10.16,3.58,'RCHME Wadham, POX0411109',ash,
    (g,{width,depth,eaves:y,rise})=>{
      const pitch=2*rise/depth,openings=[]
      for(const x of axes){
        openings.push(dormer(g,{x,z:-.72,y:y+.72*pitch,pitch,opening:1.33,lift:1.31,rise:.22,headRise:0}))
      }
      roofPlanes(g,{wings:[{width,depth,y,rise,z:-depth/2}],openings,colour:slate,thickness:.085})
      for(const k of sides)stack(g,k*6.92,y+rise-.33,-depth/2,3)
    })
  for(const a of [front,rear]){
    for(const [i,x] of axes.entries()){
      for(const [j,y] of [1.92,5.15,8.34].entries()){
        if(!j&&!x){
          a.door({id:'stair',x,width:1.35,height:2.41,paint:'#40352f',trim:dress})
          if(a===front){
            for(const k of sides)a.box(k*.85,1.31,.056,.16,2.61,.23,ash)
            a.box(0,2.65,.059,1.86,.21,.23,ash)
            a.box(0,2.84,.085,2.11,.155,.37,dress)
          }
        }else a.opening({id:'sash-'+j+'-'+i,x,y,kind:'sash',lights:3,rows:4,width:1.24,height:j===2?1.56:1.91})
      }
    }
    if(a===front)for(const y of [3.46,6.73,9.79])a.box(0,y,.053,a.w,.172,.205,dress)
    gutter(a,{path:[[-7.75,10.12,.06],[7.75,10.12,.06]]})
    for(const k of sides)downpipe(a,{head:false,path:[[k*7.17,10.08,.14],[k*7.17,9.94,.22],[k*7.17,.32,.22],[k*7.17,.18,.33]]})
  }
  for(const k of sides)stoneLight(ends[k],'loft',0,11.39,.8,.99,2,0)
}

// The link to the cottage dates from Jackson's 1871 alterations.
// OS distinguishes two masses and a narrow unhatched yard. The passage
// is taken along its street edge. Window disposition here is conjectural.
function lodgings(m){
  const source='RCHME Oxford, Wadham, Warden’s Lodgings and 1871 passage'
  const {front,rear,ends}=range(face(m,-33.5,-25.5),'lodgings',15.8,6.68,6.34,2.78,source)
  for(const a of [front,rear]){
    for(const [i,x] of [-6.1,-3.02,.11,3.05,6.04].entries()){
      if(a===front&&i===4)continue
      if(a===rear&&i===2)a.door({id:'yard',x,width:1.3,height:2.24,kind:'boarded'})
      else stoneLight(a,'lower-'+i,x,1.84,1.59,1.61,3)
      stoneLight(a,'upper-'+i,x,4.69,1.59,1.58,3)
    }
    a.box(0,3.19,.053,a.w,.159,.21,dress)
  }
  for(const y of [1.84,4.69,7.14])stoneLight(ends[-1],'west-'+y,0,y,1.32,1.37,2)
  stack(front,2.3,8.62,-3.35,3)
  const house=range(face(m,-34.98,-43.86,pi/2),'warden-cottage',12.6,6.35,5.63,2.68,source,rubble)
  for(const a of [house.front,house.rear]){
    for(const [i,x] of [-4.61,-1.56,1.56,4.61].entries()){
      if(a===house.front&&i===1)a.door({id:'garden',x,width:1.09,height:2.2,kind:'boarded'})
      else stoneLight(a,'lower-'+i,x,1.56,1.24,1.31,2,0)
      stoneLight(a,'upper-'+i,x,4.26,1.24,1.31,2,0)
    }
  }
  stack(house.front,-2.85,7.85,-3.1,2)
  const link=range(face(m,-39.13,-34.87,pi/2),'lodging-link',5.38,2.2,2.91,.88,source,rubble)
  for(const x of [-1.25,1.25])stoneLight(link.front,'link-'+x,x,1.7,1.42,1.25,2,0)
}

export function precinct(m,g){
  lodgings(m)
  staircase(m)
  // POX0078986 (1905–15) and Minn POX0065790 show ironwork, removed
  // in the later forecourt. Keep the break centred on the tower.
  for(const [a,b] of [[-25.5,-.93],[3.21,28.3]]){
    // The road and range diverge. Hold the fence just inside the
    // pavement and let the grass narrow towards Staircase 9.
    const edge=z=>-39.12+.067*z
    const z=b<0?b:a,w=-28.8-edge(z)
    parcel([[edge(a),a],[edge(b),b],[-28.8,b],[-28.8,a]].map(p=>g.point(...p)),lawn)
    g.box(-28.8-w/2,.01,z,w,.14,.21,dress)
    const length=Math.hypot(b-a,edge(b)-edge(a))
    const rail=face(m,edge(b),b,Math.atan2(b-a,edge(a)-edge(b)))
    rail.box(length/2,-.24,0,length,.86,.34,ash)
    rail.box(length/2,.19,0,length,.13,.39,dress)
    ironwork(rail,{width:length,height:1.37,spacing:.155,rails:[.34,1.16]})
    for(let j=0;j<=10;j++)rail.box(length*j/10,.82,0,.079,1.27,.079,'#383431')
  }
  bed(g,-30.6,1.14,21.39,4.14,surround)
}

// The 1828 brewhouse still stood in 1904 (Wadham Col Buildings, Aston Rowant,
// converted to baths 1916–17). Tentatively associate it with the
// square service plot SE of Hall on the 25-inch sheet. The long
// residential range on this side of Back Quad belongs to a later date.
function serviceYard(s){
  const f=face(s.level(606,-70),601.89,-69.39,-Math.atan2(7.94,1.58))
  const {front,ends}=range(f,'service-yard',Math.hypot(7.94,1.58),9.8,5.26,2.54,
    'Wadham College history, 1828 brewhouse. Location, use and elevations inferred.',rubble)
  front.door({id:'yard',x:-1.88,width:1.88,height:2.5,kind:'boarded',paired:true})
  for(const x of [-2,0,2])front.opening({id:'loft-'+x,x,y:4.08,kind:'fixed',width:1.04,height:1.2,lights:2,rows:3})
  stoneLight(front,'workroom',1.68,1.95,1.58,1.32,3,0)
  for(const k of sides){
    stoneLight(ends[k],'loft',0,6.24,.83,.86,2,0)
    for(const x of [-2.98,2.98])stoneLight(ends[k],'yard-'+x,x,2.45,1.33,1.4,2,0)
  }
  stack(front,2.54,7.5,-5.01,2)
}

export function gardenBuildings(s){
  serviceYard(s)
  // The cottage row diverges from the street, leaving a wedge of
  // ground by the pump. The greenhouses belong to parksEnvirons.
  const row=face(s.level(484,-214),481.41,-213.57,-1.438)
  const {front,rear}=range(row,'cottages',20.91,5.42,5.41,2.59,'HE 1001293, paired gardeners’ houses',rubble)
  for(const a of [front,rear]){
    for(const [i,x] of [-8.52,-5.05,-1.37,1.37,5.05,8.52].entries()){
      stoneLight(a,'upper-'+i,x,4.1,1.21,1.32,2,0)
      if(Math.abs(x)===1.37)a.door({id:'entry-'+i,x,width:1.02,height:2.13,kind:'boarded'})
      else if(a!==rear||i!==0)stoneLight(a,'lower-'+i,x,1.68,1.27,1.38,2,0)
    }
  }
  stack(front,0,7.49,-2.71,4)
  const stores=range(face(s.level(485.9,-228.2),486.1,-227,-.24),'garden-store',5.65,2.65,2.37,.91,
    'North service yard, use and openings inferred',rubble)
  stores.front.door({id:'boards',x:-1.26,width:1.57,height:2.05,kind:'boarded',paired:true})
  stoneLight(stores.front,'yard',1.41,1.52,1.08,.93,2,0)
  const lean=face(row,8.99,-10.08,pi)
  const shed=range(lean,'cottage-store',2.93,4.66,2.44,1.04,'South return of paired cottages',rubble)
  shed.front.door({id:'garden',x:0,width:1.17,height:2.04,kind:'boarded'})
  // HE 1001293. Open west door, a square room let into the bank.
  const byre=face(s.level(579.22,-256.19),579.22,-256.19,.374-pi/2)
  const f=face(byre,0,2)
  const b=building(f,{id:'wadham/cow-house',period:1904,width:4,depth:4,eaves:2.61,wall:rubble,
    roof:{rise:2.03,cover:slate},source:'HE 1001293, Love Lane terrace',inferred:'Wall thickness and roof pitch.'})
  const frontWall=b.elevation('front',f,{base:-1.2,skin:true})
  frontWall.cut(0,.49,1.48,3.38)
  frontWall.part('door',{kind:'passage',x:0,y:1.09,width:1.48,height:2.18})
  f.box(0,2.28,.04,1.93,.19,.36,'#624831')
  for(const k of sides){
    byre.box(k*1.84,.705,0,.32,3.81,3.68,rubble)
    byre.block(k*1.84,0,.32,3.68)
    byre.block(k*1.37,1.92,1.26,.16)
  }
  byre.box(0,.705,-1.92,4,3.81,.16,rubble)
  byre.block(0,-1.92,4,.16)
  roofPlanes(byre,{wings:[{width:4.42,depth:4.42,hip:2.21,y:2.52,rise:2.12}],colour:slate,thickness:.112})
}
