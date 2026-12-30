import {retain} from '../core/placement.js'
import {face,sides,slate} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {loft,sweep} from '../architecture/geometry/surfaces.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {roofFootprint,roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {ridgeCap} from '../architecture/roofs/cover.js'
import {gutter,downpipe} from '../architecture/roofs/rainwater.js'
import {rosette} from '../architecture/ornament/relief.js'
import {repeatRelief} from '../architecture/nearby.js'

const ash=material('ashlar','#c9b693'),stone=reliefColour(ash)
const dress=reliefColour('#d8c6a4','ashlar'),lead=reliefColour('#686966','lead')
const mould=profile(-.021,-.033,.0007).projection(.076).ovolo(.024,.024)
  .fillet(.013).projection(.011).fillet(.007).scotia(.037,.076)
  .ovolo(.035,.02).fillet(.009).projection(.017).drip(.019,.007)
  .projection(.019).fillet(.029).weather(.18,.043).points
const cap=[[-.196,-.003],[-.228,.018],[-.228,.066],[0,.101],[.227,.066],
  [.227,.017],[.212,.017],[.207,.024],[.199,.024],[.195,.017],[.185,-.003]]

// POX0064486. The narrow coping over each notch turns up a short
// distance against the next stone. The merlons have individual caps.
// The little stops in the cornice are visible in GCafqEUlpSSAxH1_KqNtVg.
export function turlParapet(f,h,count,{from=-f.w/2,to=f.w/2,flowers=false}={}){
  const step=(to-from)/(count-.5),width=step/2,low=h+.685,high=h+1.317
  const base=h-.076,edge=retain(f,'parapet',800)
  edge.box((from+to)/2,(low+base)/2,-.065,to-from,low-base,.376,ash)
  course(f,dress,[[from,h-.218,.117],[to,h-.218,.117]],mould)
  const buds=[]
  for(let i=0;i<count;i++){
    const x=from+width/2+i*step
    edge.box(x,(low+high)/2,-.065,width,high-low,.376,ash)
    course(f,dress,[[x-width/2-.026,high,-.065],[x+width/2+.026,high,-.065]],cap)
    if(i<count-1){
      const a=x+width/2,b=a+width
      course(f,stone,[[a,low,-.065],[b,low,-.065]],cap)
      for(const u of [a,b])edge.box(u,low+.128,-.065,.019,.128,.431,dress)
    }
    if(flowers&&i%2===0)buds.push({x,y:h-.121,z:.222})
  }
  repeatRelief(f,buds,g=>rosette(g,{size:.174,colour:stone,petals:5,range:125}))
}

// The shoulders of the tall stacks rise just behind the Turl parapet.
// Keep the narrow square throat and the projecting double cap in the
// 1900–10 plates. Lead detail, flue sizes and offsets are deductions.
function chimney(f,x,h,i,z=-1.031){
  const y=h+5.19+i%2*.576,g=face(f,x,z)
  const ring=(level,w,d)=>roofFootprint({width:w,depth:d}).map(([u,v])=>[u,level,v])
  g.box(0,(h+y-.16)/2,0,.759,y-h+.2,.884,ash)
  const coping=[[-.812,.76],[-.775,.827],[-.765,.827],[-.765,.811],[-.758,.811],
    [-.753,.861],[-.683,.861],[-.647,.76]]
  const crown=[[-.367,.759],[-.323,.894],[-.292,.914],[-.278,.914],[-.267,.888],
    [-.191,1.014],[-.173,1.014],[-.159,.989],[-.128,.989],[-.126,1.069],
    [-.032,1.069],[.046,.607],[.052,.579],[.064,.524]]
  for(const list of [coping,crown])loft(g,dress,list.map(([dy,w])=>ring(y+dy,w,w+.125)),
    {smooth:false,caps:true,range:1300})
  loft(g,stone,[[.05,.51],[.109,.515],[.146,.486],[.472,.486],[.48,.533],[.527,.533],
    [.527,.358],[.251,.358]].map(([dy,w])=>ring(y+dy,w,w+.093)),{smooth:false})
  g.box(0,y+.252,0,.367,.01,.457,'#473b31')
  g.flue(0,y+.529,0)
  return {plan:roofFootprint({x,z,width:.759,depth:.884}),apron:.126,upstand:.144}
}

export function turlRoof(f,rear,h,depth,rise,stacks,cuts,chapel){
  const w=f.w,a=w/2
  for(const [i,x] of stacks.entries())cuts.push(chimney(f,x,h,i))
  roofPlanes(f,{wings:[{width:w,depth,z:-depth/2,y:h,rise}],openings:cuts,colour:slate,
    thickness:.092,seams:j=>j.kind!=='ridge'})
  ridgeCap(f,0,h+rise,-depth/2,w,2*rise/depth,slate)
  gutter(f,{path:[[-a,h+.256,-.579],[a,h+.256,-.579]],parapet:true})
  if(!chapel)return
  const from=-a+7.7
  // POX0423118. Exposed gutter and two hoppers on the court,
  // unlike the battlemented return on Front Quad.
  course(rear,dress,[[from,h-.23,0],[a,h-.23,0]],mould)
  gutter(rear,{path:[[from,h,.021],[a,h,.021]]})
  for(const x of [-2.682,10.494])downpipe(retain(rear,'west-pipes'),{path:[
    [x,h-.37,.174],[x,h-.48,.174],[x,h-.613,.128],[x,3.67,.128],
    [x,3.505,.237],[x,3.29,.237],[x,3.16,.128],[x,.597,.128],[x,.46,.24],[x,.175,.24],[x,.089,.354]]})
}

export function towerLead(f,h,depth){
  const a=f.w/2-.241,z=-depth+.246
  f.box(0,h-.017,-depth/2,2*a,.119,depth-.49,material('lead','#787973'))
  // The hollow cover rolls meet upstands along both parapets.
  const roll=[[-.064,0],[-.043,.004],[-.036,.038],[-.021,.052],[.014,.052],[.033,.041],
    [.039,.015],[.036,.004],[.067,0]]
  for(let i=-3;i<=3;i++)sweep(f,lead,[[i*.684,h+.043,z],[i*.684,h+.043,-.246]],roll)
  sweep(f,lead,[[-a,h+.044,z],[a,h+.044,z],[a,h+.044,-.246],[-a,h+.044,-.246]],
    [[.11,0],[.023,.004],[.008,.028],[.008,.152],[.003,.16],[-.017,.16]],{loop:true})
}

// POX0070126. Two alternating high and low lengths on each slope,
// with a narrow chimney at the crest. Carry the weathering up the
// risers instead of balancing level stones on the rake.
export function gardenCoping(f,h,rise){
  const half=f.w/2
  const side=k=>{
    const line=[]
    for(const [u,v] of [[1,1.326],[.815,1.326],[.815,.603],[.533,.603],[.533,1.308],
      [.369,1.308],[.369,.582],[.086,.582],[.086,1.132]]){
      line.push([u*k*half,h+rise*(1-u)+v])
    }
    return line
  }
  const rim=[...side(-1),[0,h+rise+1.132],...side(1).reverse()]
  const path=[[-half,h-.041],...rim,[half,h-.041],[0,h+rise-.113]]
  loft(f,stone,[.017,-.359].map(z=>path.map(([x,y])=>[x,y,z])),{smooth:false,caps:true,range:1500})
  sweep(f,dress,rim.map(([x,y])=>[x,y,-.17]),cap,{closed:true,caps:true})
  // Raise the short central stump clear of the stepped coping.
  const g=face(f,0,-.181),y=h+rise+1.095
  g.box(0,y+.479,0,.635,1.04,.671,ash)
  for(const k of sides)g.box(0,y+.922+k*.121,0,.761,.104,.798,dress)
  g.box(0,y+1.077,0,.515,.011,.545,'#393a34')
  g.flue(0,y+1.088,0)
}
