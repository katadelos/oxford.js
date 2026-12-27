import {Color} from 'three'
import {costs} from '../core/inspection.js'
import {site} from '../core/site.js'
import {face,sides,pitch,pi} from '../architecture/range.js'
import {gableFace} from '../architecture/gable.js'
import {archPath,section} from '../architecture/profiles.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {material} from '../architecture/materials.js'
import {circle,range,pane} from './houseStone.js'

const wall=material('ashlar','#d3b58c'),slate='#535867'
const sand=new Color('#d3b58c'),cream=new Color('#ecd5ad'),shade=new Color('#916f51')
const base=12.31,eaves=13.9,rise=2.54,top=eaves+rise

// Mike Peel, Meadow Building (2007), east wing. Compare POX0101671
// (1967) and POX0101672 (1968) for the gables above the open cornice.
// The two segmental sashes sit well behind pointed blind tympana.
// Over the projecting bay a single outer arch encloses three lancets.
function dormerLights(f,id,triple){
  if(costs)f=costs.part(f,id)
  const quad=mouldings(f,310),{plane,bevel}=stoneTrace(quad)
  const n=triple?3:2,step=triple?.671:.929,b=12.754,s=13.937,h=triple?.37:.537
  const r=step/2-.044,w=step*n+.061,t=s+h+.051
  const plate=[[-w/2,b],[-w/2,t],[w/2,t],[w/2,b]]
  const holes=[]
  for(let i=0;i<n;i++){
    const x=step*(i+.5-n/2)
    const edge=(a,y,H,pointed=true)=>[[x-a,b+.031],...archPath(x,y,a,H,pointed,6),[x+a,b+.031]]
    const mouth=edge(r,s,h),shoulder=edge(r-.055,s,h-.063)
    holes.push(mouth)
    bevel(cream,mouth,0,shoulder,-.074)
    const inner=edge(r-.063,s,h-.068)
    bevel(shade,shoulder,-.074,inner,-.168)
    const back=triple?inner:edge(r-.063,s-.073,.075,false)
    if(!triple)plane(sand,-.168,[...inner.slice(1,-1),...back.slice(1,-1).reverse()])
    bevel(shade,back,-.168,back,-.302)
    const trim={ornament:'#ebe0c4'}
    f.box(x,triple?13.73:13.401,-.273,2*r-.126,.046,.061,trim)
    if(!triple)f.box(x,13.361,-.276,.036,1.15,.053,trim)
  }
  plane(sand,0,plate,holes)
  pane(f,id,0,(b+t)/2,w,t-b,h,n,.301,1)
  f.box(0,b-.063,.028,w+.164,.132,.315,'#e3c598')
  if(triple){
    section([[-1.077,b],...archPath(0,13.829,1.077,1.425,true,9),[1.077,b]],
      [[0,-.006],[0,.117],[.07,.162],[.142,.068],[.164,-.01]],(...p)=>quad(cream,...p))
  }else{
    f.cyl(0,13.368,.004,.062,.078,1.168,'#c4a279',8)
    for(const y of [12.839,13.818,13.938])f.cyl(0,y,.005,.119,.094,.087,{ornament:'#f3dbaf'},8)
    const y=15.016,outer=circle(0,y,.235),inner=circle(0,y,.168)
    f.part('eye',{x:0,y,width:.48,height:.48,kind:'blind'})
    f.cut(0,y,.48,.48)
    plane(sand,0,[[-.24,y-.24],[-.24,y+.24],[.24,y+.24],[.24,y-.24]],[outer])
    bevel(cream,outer,0,inner,-.071)
    bevel(shade,inner,-.071,inner,-.255)
    plane(shade,-.255,inner)
  }
}

export function meadowDormer(f,id,x,triple=false){
  const width=triple?2.98:2.7
  const g=f.elevation(id,face(f,x,0),{width,base,top,wall})
  gableFace(g,{width,base,eaves,rise,wall})
  dormerLights(g,triple?'triple':'pair',triple)

  // Carry the ridge into the main slope, stopping the cheeks at the
  // valley. Keep the structural backing clear of glass and stone returns.
  const depth=(top-base)*5.58/5.92
  g.box(0,(base+eaves)/2,-1.102,width,eaves-base,1.284,wall)
  g.gable(0,eaves,-.564,.208,rise,width,wall,pi/2)
  for(const k of sides){
    g.box(k*(width/2-.079),(base+eaves)/2,-.31,.158,eaves-base,.3,wall)
  }
  const quad=mouldings(g,310),r=width/2+.051
  section([[-r,eaves-.094],[0,top],[r,eaves-.094]],
    [[-.083,-.17],[-.083,.078],[-.054,.113],[.079,.113],[.079,-.206]],
    (...p)=>quad(cream,...p))
  pitch(face(g,0,-depth/2-.082,pi/2),0,eaves,0,depth-.164,width,rise,slate,wall,[])
}

export function dormerWindow(part){
  const s=site(0,0,562.68,598.56,-.104)
  const g=range(s,'meadow/west',5,11.16,base,'Meadow Building, OHC POX0101671 and POX0101672',
    {rise:5.92,roof:slate,wall})
  meadowDormer(g.front,'dormer',0,part==='triple')
  return .46
}
