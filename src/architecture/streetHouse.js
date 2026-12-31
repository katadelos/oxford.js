import {streetRange,splayedShop} from './stoneRange.js'
import {material} from './materials.js'
import {eavesGutter,fallPipe,pipeSocket,pipeShoe} from './roofs/eavesIron.js'
import {streetDormer} from './roofs/streetDormer.js'
import {stockSection} from './geometry/stock.js'
import {retain} from '../core/placement.js'
import {run,face,groundLevel,stack,pediment,arch,sides,pi,cream,trim,oak,stone,slate} from './range.js'

export const sash={kind:'sash',lights:3,rows:4}
export const pedimented={...sash,pediment:true}
export const slateRoof={kind:'pitched',cover:material('slate',slate),parapet:true,stacks:[1],chimney:stone}
const pipe='#605e54'

function lodgingDoor(f,x){
  f.door({id:'door',x,z:-.045,width:1.123,height:2.4,sill:.1,
    kind:'panelled',paint:oak,trim,fanlight:'round',fanHeight:.67})
}

const head=stockSection('street/sash-head',[[-.5,-.5],[.24,-.5],[.318,-.429],
  [.347,-.303],[.347,.221],[.393,.307],[.423,.324],[.464,.372],[.5,.5],[-.5,.5]
])(material('ashlar','#ded4bd'))
const weather=stockSection('street/sash-weather',[[-.5,-.5],[.281,-.5],[.307,-.241],
  [.359,-.241],[.386,-.5],[.5,-.5],[.5,.132],[.445,.228],[-.381,.5],[-.5,.5]
])(material('ashlar','#c8bca9'))

function sashTrim(f,x,y,w,h){
  // The box, sash leaves and cill belong to the common joinery.
  f.box(x,y+h/2+.063,.012,w+.207,.106,.134,head)
  f.box(x,y+h/2+.125,.033,w+.249,.032,.153,weather)
}

// A two-way fall, with a drip clear of each face. Compare the
// parapets on either side of No.22 High. Profile and hidden slope of
// the fire wall behind a party stack are estimates.
const cope=stockSection('house-coping',[[-.5,-.5],[-.45,-.5],[-.42,-.345],
  [-.39,-.5],[.39,-.5],[.42,-.345],[.45,-.5],[.5,-.5],[.5,.19],
  [.45,.29],[0,.5],[-.45,.29],[-.5,.19]])
const bedMould=stockSection('shop-cornice',[[-.5,-.5],[.19,-.5],[.19,-.372],[.255,-.321],
  [.304,-.304],[.304,-.22],[.218,-.22],[.218,-.184],[.385,-.184],[.385,.032],
  [.348,.032],[.356,.103],[.387,.174],[.465,.244],[.5,.265],[.5,.397],
  [.085,.5],[-.5,.5]])(cream)
const coping=cope(material('ashlar','#b8ab94'))

function partyWall(f,k,h,d,rise,wall,offset){
  const side=face(f,k*(f.w/2-.15)+offset,-d/2,pi/2-Math.atan2(offset,d/2))
  d=Math.hypot(d,2*offset)
  const mid=d/2,fall=rise/mid,rake=Math.atan(fall)
  // Finish each slope in the chimney breast. At the street end the
  // horizontal coping runs back until the pitch catches up with it.
  const run=Math.min(mid-.44,.345/fall)
  const brick=wall.role==='render'?material('brick','#975f49'):wall
  side.box(-mid+run/2,h+.32,0,run,.66,.218,brick)
  side.box(-mid+(run+.18)/2,h+.705,0,run-.18,.121,.29,coping)
  for(const sign of sides){
    const end=mid-(sign<0?run:0),x=(end+.329)/2
    const length=(end-.329)/Math.cos(rake),top=h+rise-x*fall+.305
    side.box(sign*x,top-.202,0,length,.413,.218,brick,0,-sign*rake)
    // Turn the lead into the party wall and run its lower edge
    // down the slates. Stop beneath the breast at the ridge.
    side.box(sign*x,top-.179,0,length+.054,.121,.248,material('lead','#767572'),0,-sign*rake)
    side.box(sign*x,top-.202,0,length+.061,.037,.423,material('lead','#676b6a'),0,-sign*rake)
    side.box(sign*x,top+.043,0,length+.054,.12,.291,coping,0,-sign*rake)
  }
}

function rainwater(f,h,u){
  const iron=retain(f,'rainwater'),top=h-.321
  const foot=groundLevel(f,u)+.212
  iron.cyl(u,(top+foot)/2,.176,.052,.052,top-foot,pipe,20)
  pipeShoe(iron,u,foot,.176,.052,pipe)
  for(let y=foot;y<top-.15;y+=1.77)pipeSocket(iron,u,y,.176,.052,pipe)
  iron.cyl(u,top,.176,.127,.06,.255,pipe,16)
}

function cornice(f,h,dentils){
  const w=f.w
  rainwater(f,h,w/2-.149)
  f.box(0,h-.146,.101,w,.422,.43,bedMould)
  if(dentils){
    const n=Math.floor(w/.38)
    for(let i=0;i<n;i++)f.box(w*((i+.5)/n-.5),h-.381,.128,.167,.159,.202,trim)
  }
}

// Use the same surveyed opening IDs on flat and projecting storeys.
// A projection with a bespoke elevation is fitted by the owning site.
export function storeyLight(f,level,bay,window,hoods=false){
  const id='floor-'+(level+1)+'-bay-'+(bay+1)
  if(window.kind==='projection')return
  if(window.kind==='bay')return f.bay({...window,id})
  const {x,y,width,height}=window
  f.opening({...window,id})
  if(hoods)sashTrim(f,x,y,width,height)
  if(window.pediment==='alternating'&&bay%2){
    const spring=y+height/2+.199
    arch(f,x,spring,.832,.374,.224,.151)
    f.box(x,spring,.123,1.905,.148,.42,trim)
  }else if(window.pediment)pediment(f,x,y+height/2+.199,1.567,.308)
}

// Bay centres are measured on the local frontage. The street and the
// rear share floor levels, including when a projecting room occupies
// the full front of a floor and carries its own elevation.
function upperFloors(front,rear,centres,{eaves:h,bays,storeys,rearWindows=true,hoods}){
  const count=storeys.reduce((n,window)=>n+(window.tiers?.length??1),0)
  const w=front.w,pitch=(h-3.61)/count
  let level=0
  for(const window of storeys){
    // A continuous bay is one projection. Its tiers occupy ordinary
    // floor levels so the rear sashes still align with the front.
    const first=level
    const tiers=(window.tiers??[window]).map(light=>{
      const y=3.61+(level+.5)*pitch,top=level===count-1
      const height=Math.min(pitch*.696,2.341)*(top?.844:1)
      for(const [i,x] of centres.entries()){
        if(rearWindows)storeyLight(rear,level,i,{...sash,x,y,width:1.135,height:height*.871,lights:2})
      }
      level++
      return {y,height,...light}
    })
    const opening=window.tiers?{...window,tiers}:tiers[0]
    const width=window.width??Math.min(1.314,w/bays*.608)
    for(const [i,x] of centres.entries())storeyLight(front,first,i,{...opening,x,width},hoods)
  }
}

export function residence(f,{bays,entrance,x:centre=0,width=f.w,surgery,lightId}){
  for(let i=0;i<bays;i++){
    const x=centre+width*((i+.5)/bays-.5)
    if(i===entrance)lodgingDoor(f,x)
    else if(i===surgery)f.door({id:'surgery',x,width:1.321,height:2.15,sill:.1,fanlight:'square',fanHeight:.373})
    else f.opening({...sash,id:lightId??'ground-'+(i+1),x,y:1.945,width:Math.min(1.39,width/bays*.636),height:2.034})
  }
  f.box(centre,3.534,.108,width,.17,.336,trim)
}

// A single case is centred by default. A row of cases runs from the
// left jamb, with a final unmeasured case filling the remaining width.
function shopFloor(f,{shop,shops}){
  if(shop)f.shop(shop)
  if(!shops)return
  let edge=-f.w/2
  for(const spec of shops){
    const width=spec.width??f.w/2-edge
    f.shop({...spec,x:spec.x??edge+width/2,width})
    edge+=width
  }
}

function cornerReturn(f,side){
  const {bays,spacing,levels,width,height,pediments}=side
  shopFloor(f,side)
  for(const [j,y] of levels.entries())for(let i=0;i<bays;i++){
    const x=(i-(bays-1)/2)*spacing
    storeyLight(f,j,i,{...sash,x,y,width,height})
    if(pediments&&j===0)pediment(f,x,pediments,1.564,.31)
  }
}

// Storeys run from the first floor up. The ground floor can contain
// both a shop and lodgings.
export function streetHouse(site){
  const {depth,eaves:h,wall,roof,bays,side}=site
  const s=run(...site.from,...site.to),w=s.w
  const centres=Array.from({length:bays},(_,i)=>w*((i+.5)/bays-.5))
  const axes=roof.dormers==='per-bay'?centres:roof.dormers??[]
  const dormers=axes.map(x=>streetDormer(x,site))
  const plan={...site}
  if(dormers.length)plan.roof={...roof,crossings:dormers.map(d=>d.wing)}
  if(side){
    plan.gableEnds=[...new Set([...(site.gableEnds??[]),side.end])]
    plan.endIds={...site.endIds,[side.end]:side.id}
  }
  const {model,front,rear,ends,ridgeEnd}=site.party?splayedShop(plan,s,site.party):streetRange(plan,s)
  if(roof.parapet){
    front.box(0,h+.284,0,w,.768,.384,wall)
    front.box(0,h+.715,0,w+.064,.128,.514,coping)
    if(roof.kind==='pitched'&&depth>3&&roof.rise>1&&roof.rise<depth/2)
      for(const k of roof.stacks)if(Math.abs(k)===1&&site.side?.end!==k&&!site.gableEnds?.includes(k))
        partyWall(front,k,h,depth,roof.rise,wall,site.party?.end===k?ridgeEnd(k)-k*w/2:0)
  }
  if(site.cornice)cornice(front,h,site.dentils)
  upperFloors(front,rear,centres,site)
  dormers.forEach((d,i)=>d.build(model,front,i))
  if(roof.kind==='pitched'&&site.eavesTrim!==false){
    eavesGutter(rear,rear.w,h-.043)
    const u=rear.w/2-.157
    rear.beforeBatch(()=>{
      for(const o of rear.courseStops(0,h))if(Math.abs(o.x-u)<o.width/2+.122)return
      fallPipe(rear,u,h-.043,groundLevel(rear,u))
    })
  }
  if(site.pilasters)for(const k of sides)front.box(k*(w/2-.166),h/2,.139,.344,h,.316,trim)
  for(const k of roof.stacks)stack(front,(ridgeEnd?ridgeEnd(k):k*w/2)-k*.521,h+roof.rise-.278,-depth/2,3,roof.chimney)
  shopFloor(front,site)
  if(site.rooms)residence(front,site.rooms)
  if(side)cornerReturn(ends[side.end],side)
  return {model,front,rear}
}
