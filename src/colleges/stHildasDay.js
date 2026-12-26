import {Color} from 'three'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,gradedSill,pi} from '../architecture/range.js'
import {bayRange} from '../architecture/masonry/bayRange.js'
import {loft,revolve} from '../architecture/geometry/surfaces.js'
import {course} from '../architecture/geometry/moulding.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {facingDepth} from '../core/facade.js'

const wall=material('brick','#99785d'),stone=material('ashlar','#c5b59c')
const trim=material('paint','#ddd6c6'),slate=material('slate','#565758')
const width=18.10-10.771,depth=10.575-.461,base=-1.35,eaves=12.45,rise=3.24
const half=width/2
const bayX=-half+1.86,projection=1.16
const plan=[[-1.74,0],[-.716,projection],[.716,projection],[1.74,0]]

// St Hilda's, A Concise History p.9 fig.6, 1923. At the first gable,
// three single sashes round each tier of the cant and one beside it.
// Below those, a garden door, narrow side light and low sash. The gable
// peak is blind. The Hall strings pass between, not along, these sills.
const tiers=[['lower',3.36,2.28],['middle',7.24,2.33],['upper',10.85,1.87]]
function sash(f,id,x,y,height,width){
  f.opening({id,kind:'sash',x,y,width,height,lights:1,rows:2,trim,sill:stone})
  f.box(x,y+height/2+.071,-.041,width+.21,.142,.131,stone)
}

function riverBay(model,f){
  const g=face(f,bayX,0),top=12.27
  const {back,leaves}=bayRange(model,g,plan,top,(s,i)=>{
    if(i===1){
      const sill=gradedSill(s,0,.91)
      s.door({id:'garden',width:.91,height:1.91,sill,trim,paint:'#463b31'})
      s.box(0,sill-.135,.133,1.16,.25,.35,stone)
    }else if(i===2)sash(s,'side-light',0,1.13,1.34,.63)
    for(const [id,y,h] of tiers)sash(s,id,0,y,h,i===1?.97:.81)
  },{id:'cant',previous:[-2,0],next:[2,0]})
  loft(g,new Color(wall.tint),[base,top].map(y=>back.map(([x,z])=>[x,y,z])),{caps:true,smooth:false})
  const dress=new Color(stone.tint)
  for(const y of [5.03,8.95,12.11])course(g,dress,plan.map(([x,z])=>[x,y,z]),
    [[0,-.071],[.046,-.071],[.046,-.033],[.084,-.033],[.084,.037],[0,.079]])
  // Low open crest above the top sash. Carry the cap through both
  // mitres, leaving daylight between the short, waisted balusters.
  for(const s of leaves){
    for(const y of [top+.043,top+.437])s.box(0,y,-.062,s.w+.064,.099,.226,stone)
    for(let j=0;j<5;j++){
      const x=s.w*(j/5-.5)
      revolve(s,dress,[[top+.083,.078],[top+.175,.071],[top+.279,.042],[top+.394,.072]],
        {x,z:-.062,steps:8,range:540})
    }
  }
  g.obstacle(0,projection/2,1.432,projection)
  for(const k of [-1,1])g.obstacle(k*1.03,.29,.63,.58)
}

export function dayWing(f){
  const s=face(f,10.771+half,-.461)
  const outline=[[-half,0],...plan.map(([x,z])=>[x+bayX,z]),[half,0],[half,-depth],[-half,-depth]]
  const model=building(s,{id:'st-hildas/day',width,depth,base,eaves,wall,
    period:'1900',source:'Oxford Archaeology OXHILD16 §6.7.1 figs 11–12, NHLE 1369685, St Hilda’s A Concise History fig. 6.',
    inferred:'First river gable taken as the south limit before Mills (1909) from OS length. Cant depth, parapet detail, stack flues, drive and exposed south lights conjectural.',
    outline:outline.map(p=>s.survey(...p)),roof:{rise,axis:'east-west',cover:slate}})
  s.footprintPolygon(outline)
  s.block(0,-depth/2,width,depth,false)
  s.box(-facingDepth/2,(eaves+base)/2,-depth/2,width-facingDepth,eaves-base,depth-2*facingDepth,wall)
  const river=model.elevation('river',s,{skin:true})
  const drive=model.elevation('drive',face(s,0,-depth,pi),{skin:true})
  const end=model.elevation('south',face(s,half,-depth/2,pi/2),{width:depth-2*facingDepth,skin:true})
  riverBay(model,river)
  sash(river,'basement',1.87,1.24,1.55,1.12)
  for(const [id,y,h] of tiers){
    sash(river,id,1.87,y,h,1.12)
    for(const x of [-1.6,1.6])sash(drive,id+(x<0?'-south':'-north'),x,y,h,1.12)
    for(const [i,x] of [-3.17,0,3.17].entries())sash(end,id+'-'+i,x,y,h,1.07)
  }
  const d=depth/2
  s.gable(0,eaves,-d,depth,rise,width,wall,pi/2)
  // The stack presents its short end to the river. Fig. 6 shows very
  // little above the cap, so keep the flue mouths close to the bed.
  const crown=14.79,breast=face(s,-half+.59,-2.1,pi/2)
  const stack=roofStack(s,{x:-half+.59,z:-2.1,yaw:pi/2,width:1.38,depth:.71,flues:3,
    base:12.12,shoulder:13.66,sill:14.1,top:crown,colour:new Color(wall.tint),pots:false})
  for(const x of [-.46,0,.46]){
    revolve(breast,new Color('#8e5941'),[[crown+.28,.179],[crown+.398,.16],[crown+.433,.164],
      [crown+.433,.119],[crown+.3,.119]],{x,steps:12,creases:[1,2,3]})
    revolve(breast,new Color('#312d27'),[[crown+.299,.121],[crown+.334,.121]],{x,steps:12,caps:true})
  }
  roofPlanes(s,{wings:[{z:-d,y:eaves+.057,width:depth+.16,depth:width,rise,yaw:pi/2}],
    colour:slate,thickness:.091,openings:[{plan:stack.plan,apron:.13,upstand:.16}]})
  // The Hall hip finishes 300 mm short of the new north pitch.
  const lead=material('lead','#716f68')
  s.box(-half-.17,12.295,-d,.38,.067,depth-.49,lead)
  s.box(-half-.012,12.392,-d,.077,.216,depth-.49,lead)
  s.box(half,eaves-.067,-d,.174,.181,depth+.13,'#49433f')
}
