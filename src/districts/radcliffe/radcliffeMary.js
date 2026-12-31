import {maryStone as tone} from './maryStone.js'
import {maryYard} from './maryYard.js'
import {marySite,porchFloor} from '../../survey/maryDeck.js'
import {buttress,standard,pinnacles,parapet,parapetDepth,footing,leanEnd,portal as door} from './maryFabric.js'
import {maryTower} from './maryTower.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {datums} from '../../architecture/geometry/datums.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {facingDepth} from '../../core/facade.js'
import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {churchGlass} from './maryGlass.js'
import {maryWindow} from './maryWindows.js'
import {southPorch} from './maryPorch.js'

// c.1900, OS 25-inch plan, EA DSM and Oxford History, The High, St Mary the Virgin.
// Modern controls on surviving fabric, Google Street View (survey grid metres)
// High 618.59 253.02 and 639.22 247.71 (Jul 2026), Catte 641.09 234.80
// and 630.58 202.12 (Aug 2024), Radcliffe Sq 592.68 198.82 (Aug 2018).
const west=-27.35,cross=3.2,east=25.12,bay=(cross-west)/6
const levels=datums({base:-.96,aisle:8.04,clerestory:14.48,choir:13.71,
  highSill:['aisle',1.75],chapel:8.66,house:9.13})
const wall=tone.wall,trim=tone.edge,pi=Math.PI,sides=[-1,1]
function range(id,f,width,depth,eaves,tint=wall,roof){
  return building(f,{id:'st-mary/'+id,period:1900,width,depth,eaves,roof,base:levels.base,
    wall:material('weatheredAshlar',tint),source:'OS 25-inch, EA DSM, Oxford History High Street postcard and Street View 2018–26.',
    inferred:'Stone profiles, carving, painted glass, court returns and concealed north bays.'})
}
function porch(s){
  const plane=placed(s,porchFloor.centre,porchFloor.front-.08,0,0)
  southPorch(range('south-porch',plane,5.22,2.67,8.57).elevation('front',plane))
}

export function radcliffeMary(){
  const s=site(0,0,marySite.a,marySite.b,marySite.bearing),stained=churchGlass()
  const face=(x,z,a=0)=>placed(s,x,z,a,0)
  function body(id,l,r,n,b,h,rise,tint=wall,slope=0,westReturn=false){
    const x=(l+r)/2,z=(n+b)/2,width=r-l,depth=b-n,t=facingDepth
    const front=face(x,b),model=range(id,front,width,depth,h,tint,{kind:slope?'lean-to':'pitched',rise})
    s.block(x,z,width,depth)
    s.box(x,(h+levels.base)/2,z,width-2*t,h-levels.base,depth-2*t,material('weatheredAshlar',tint))
    const street=model.elevation('street',front,{skin:true})
    const north=model.elevation('north',face(x,n,pi),{skin:true})
    const ends=sides.map(k=>model.elevation(k>0?'east':'west',face(k>0?r:l,z,k*pi/2),{width:depth-2*t,skin:true}))
    const high=h+rise,start=slope===-1?high:h,end=slope===1?high:h
    // Earth L22, heading 77.5° from the west (583.1,239.1). The roof
    // abuts the back of the level parapet, clear of its blind recesses.
    const inset=westReturn?parapetDepth:0,span=width-inset,left=-width/2+inset
    const plane=slope?{faces:[[[left,start,0],[width/2,start,0],[width/2,end,-depth],[left,end,-depth]]]}:
      {wings:[{x:inset/2,z:-depth/2,y:h,width:span,depth,rise}]}
    roofPlanes(street,{...plane,thickness:.1,colour:'#777e80'})
    const runs=Math.ceil(span/.81)
    for(let i=1;i<runs;i++){
      const u=left+span*i/runs
      if(slope)street.beam(u,start+.009,0,u,end+.009,-depth,.038,'#888b88')
      else for(const z of [0,-depth])street.beam(u,h+.009,z,u,high+.009,-depth/2,.038,'#888b88')
    }
    street.part('lead',{kind:'roof',x:inset/2,y:h+rise/2,z:-depth/2,width:span,height:rise,depth})
    for(const k of sides){
      const setback=k<0?inset:0
      if(slope)leanEnd(ends[k>0?1:0],k*slope,h,rise,depth,setback)
      else if(!setback)s.gable(k>0?r-.1:l+.1,h,z,.2,rise,depth,tint)
    }
    return {street,north,west:ends[0],east:ends[1]}
  }
  function light(f,x,y,width,height,lights,rise,{id,panel,style=panel,bar,triplet}={}){
    maryWindow(f,stained,{id,x,y,width,height,lights,rise,panel,style,bar,triplet})
  }
  const nave=body('nave',west,cross,8.55,17.45,levels.clerestory,.54,wall,0,true)
  const chancel=body('chancel',cross,east,8.64,17.55,levels.choir,1.13,tone.choir)
  for(const k of sides){
    const z=k===1?22.21:3.6,inner=13+k*4.45
    const name=k>0?'street':'north',top=nave[name]
    const side=body(k>0?'south-aisle':'north-aisle',west,cross,Math.min(z,inner),Math.max(z,inner),levels.aisle,.94,wall,k,true)
    const aisle=side[name]
    parapet(side.west,levels.aisle,4,true)
    light(side.west,0,2,3.21,5.43,4,1.38,{id:'west',panel:'aisle'})
    for(let i=0;i<6;i++){
      const m=k*(i-2.5)*bay,id='bay-'+i
      if(k>0||i<5)light(top,m,levels.highSill,3.38,4.02,4,1.26,{id,panel:'clerestory'})
      if(k>0&&i===1)aisleDoor(aisle,m,i)
      else if(k>0&&i===5){
        aisleWindow(aisle,stained,m,i)
        aisleDoor(aisle,m,i)
      }else if(k>0||i===0)aisleWindow(aisle,stained,m,i)
    }
    const xs=Array.from({length:7},(_,i)=>k*(i-3)*bay)
    const piers=k>0?xs:xs.slice(0,2)
    parapet(top,levels.clerestory,30,false,xs)
    parapet(aisle,levels.aisle,24,true,piers)
    // Transfer the west return bearing into the clerestory frame.
    const corner=buttress(nave.west,k*4.45,levels.clerestory,.9)
    const seats=xs.map((x,i)=>i===0?{x:x-k*corner.z,y:corner.y,z:0}:
      standard(top,x,levels.aisle+.91,levels.clerestory))
    pinnacles(top,seats,3.06)
    pinnacles(aisle,piers.map(x=>buttress(aisle,x,levels.aisle+.14)),2.84)
    footing(aisle)
    const choir=chancel[name],step=(east-cross)/5
    const posts=Array.from({length:6},(_,i)=>(i-2.5)*step)
    // The two exposed north piers continue down through the open court.
    const caps=posts.map(x=>{
      const u=(east+cross)/2-x
      const base=k>0||u>23.68||(u>9.03&&u<16.99)?-.69:u>16.99?8.3:8.36
      return buttress(choir,x,14.25,k>0?1.09:.6,base)
    })
    parapet(choir,levels.choir,0)
    pinnacles(choir,caps,2.86)
    for(let i=0;i<5;i++)light(choir,(i-2)*step,k>0?3.38:6.63,2.79,k>0?9.02:5.77,3,1.53,
      {id:'bay-'+i,panel:'choir',bar:true,triplet:i===1?0:i===3?4:undefined})
  }
  light(nave.west,0,4.65,6.05,9.13,7,3.08,{id:'great-west',panel:'west'})
  door(nave.west,'west-door',0,.24,2.65,3.94)
  light(chancel.east,0,4.92,6.21,8.44,7,3.16,{id:'great-east',panel:'east',bar:true})

  parapet(nave.west,levels.clerestory,8)
  footing(nave.west)
  // Share the weathering, projecting bead and drip at the Catte
  // Street arris. Both beds die against the corner buttresses.
  const base=perimeter([chancel.street,chancel.east],{closed:false})
  for(const [y,profile] of [
    [-.12,[[-.021,0],[.195,0],[.195,.914],[.18,.94],[-.021,.94]]],
    [.8,[[-.021,0],[.285,0],[.295,.012],[.295,.098],[.126,.16],[-.021,.16]]],
    [.96,[[-.021,0],[.095,0],[.095,.223],[-.021,.223]]],
    [1.175,[[-.021,0],[.175,0],[.175,.052],[.088,.084],[-.021,.084]]],
    [1.737,[[-.021,0],[.124,0],[.145,.021],[.145,.069],[.075,.106],[-.021,.106]]]
  ])base.moulding({y,profile,colour:y<0?tone.foot:tone.bed})
  for(const k of sides){
    buttress(chancel.east,k*4.13,14.32,.86)
    chancel.east.beam(0,14.88,.04,k*4.46,13.75,.04,.26,trim)
  }

  const chapel=body('adam-de-brome',-18.16,-4.1,-3.3,3.6,levels.chapel,.52,tone.chapel,0,true)
  for(const [i,x] of [-3.36,2.15].entries())light(chapel.north,x,2.08,3.69,5.4,4,1.87,{id:'bay-'+i,panel:'clerestory',style:'chapel'})
  door(chapel.north,'chapel-door',5.53,.27,1.64,3.44)
  light(chapel.west,0,2.08,4.38,5.4,5,2.22,{id:'west',style:'chapel'})
  const piers=[-5.99,-.51,4.44]
  pinnacles(chapel.north,piers.map(x=>buttress(chapel.north,x,levels.chapel)),2.76)
  parapet(chapel.north,levels.chapel,13,false,piers)
  parapet(chapel.west,levels.chapel,7)
  footing(chapel.north)
  const house=body('congregation-house',4.1,22.7,-3.62,4.08,levels.house,.95,tone.house)
  body('court-west',4.1,9.03,4.08,8.64,8.42,.65)
  const vestry=body('vestry',16.99,23.68,4.08,8.64,8.35,.58)
  for(let i=0;i<3;i++){
    const x=-6.87+4.72*i
    light(house.north,x,3.04,3.33,4.98,4,1.67,{id:'bay-'+i,style:'house'})
    house.north.opening({id:'croft-'+i,x,y:1.873,width:1.93,height:1.28,lights:2,kind:'square'})
  }
  light(house.east,0,3.08,3.73,5.53,4,1.94,{id:'catte',style:'house'})
  door(house.east,'catte-door',0,.07,1.48,2.66)
  light(vestry.east,0,2.16,2.7,5.17,3,1.4,{id:'catte',style:'house'})
  for(const x of [-9.1,-4.38,.34,4.99])buttress(house.north,x,8.79,.74)
  for(const k of sides)buttress(house.east,k*3.31,8.9)
  house.north.cyl(6.91,6.62,.09,.67,.67,.16,trim,8,0,pi/2)
  house.north.box(6.91,6.62,.193,.73,.73,.08,'#85755e',0,pi/4)
  house.street.box(-.49,10.1,-3.86,1.31,2.53,.81,material('weatheredAshlar',tone.bed))
  house.street.box(-.49,11.41,-3.86,1.58,.23,1.12,trim)
  maryTower(s)
  porch(s)
  s.add(stained.mesh())
  maryYard()
}

function aisleDoor(f,x,i){
  if(i===1)door(f,'porch-door',x,porchFloor.height,2.05,3.86)
  else door(f,'east-door',x,.15,1.66,3.31)
}

function aisleWindow(f,stained,x,i){
  const short=i===5
  maryWindow(f,stained,{id:short?'east':'bay-'+i,x,y:short?4.42:2.06,width:3.14,
    height:short?3.08:5.31,lights:4,rise:1.3,panel:i===4?'south':'aisle',style:'aisle'})
}

export function maryDetail(id,part){
  const s=site(0,0,marySite.a,marySite.b,marySite.bearing)
  if(id==='st-mary/south-porch')return porch(s)
  if(id==='st-mary/tower')return maryTower(s)
  if(part==='parapet'){
    const lower=id==='st-mary/south-aisle',y=lower?levels.aisle:levels.clerestory
    const plane=placed(s,west+bay*3.5,lower?22.21:17.45,0,0)
    const f=range(id.slice(8),plane,bay,.7,y).elevation('street',plane)
    f.box(0,y-.4,-.26,bay,.8,.52,material('weatheredAshlar',wall))
    parapet(f,y,lower?4:5,lower)
    return
  }
  const i=part.startsWith('east')?5:part==='porch-door'?1:4,plane=placed(s,west+bay*(i+.5),22.21,0,0)
  const f=range('south-aisle',plane,bay,.7,levels.aisle).elevation('street',plane,{skin:true})
  f.box(0,levels.aisle/2,-facingDepth-.25,bay,levels.aisle,.5,material('weatheredAshlar',wall))
  if(part.endsWith('-door')){
    aisleDoor(f,0,i)
    footing(f)
    return
  }
  const stained=churchGlass()
  aisleWindow(f,stained,0,i)
  s.add(stained.mesh())
  return facingDepth
}
