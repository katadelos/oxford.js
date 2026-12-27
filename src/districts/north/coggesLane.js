import {Color} from 'three'
import {run,gradedSill,slate,sides,stack} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {dormer} from '../../architecture/roofs/assembly.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {parcel,path,gravel,lawn,pasture} from '../../landscape/cover.js'
import {fieldStand} from './coggesFlora.js'
import {dryWall} from './duckWalls.js'
import {boundary,rail} from './coggesWalls.js'

const rubble=material('rubble','#beaf92'),stone=material('ashlar','#d0be9e')
const roof='#797162',tile='#946b51',oak='#5e4935',green='#3d5346',iron='#42403b'
const survey={period:1913,source:'OS 25-inch SP3609/167–170, 161, 163 and SP3709/140, 150, 152',
  inferred:'Party divisions under continuous hatch, storeys, individual windows, doors and roof finish.'}

function light(f,id,x,y,w,h,sash,lights=2){
  f.opening({id,x,y,width:w,height:h,kind:sash?'sash':'casement',lights,rows:sash?4:3})
  f.box(x,y+h/2+.096,.026,w+.34,.173,.154,oak)
}

// Relative widths ordered from the street. Negative = door on left.
// Keep the rear door on the passage axis through each plot.
export function cottages(id,ends,depth,h,r,plots,{cover=roof,sash=false,gable=0,gardens=0,wall=rubble,last=true,wing=false}={}){
  const f=run(...ends),width=plots.reduce((a,b)=>a+Math.abs(b),0)
  const {front,rear,ends:endsOf}=streetRange({...survey,id:'cogges/'+id,depth,eaves:h,wall,
    roof:{rise:r,cover},gableEnds:gable?[gable]:undefined},f)
  let left=-f.w/2
  for(const [i,bay] of plots.entries()){
    const w=Math.abs(bay)*f.w/width,x=left+w/2,side=Math.sign(bay)
    const dx=Math.min(1.86,w*.254),u=x+side*dx,v=x-side*dx*.89
    const sill=gradedSill(front,u,.96),tall=sash?1.49:1.19
    front.door({id:'door-'+i,x:u,width:.96,height:2.056,sill,kind:sash?'panelled':'boarded',paint:sash?green:oak})
    front.box(u,sill+2.16,.052,1.32,.175,.21,sash?stone:oak)
    light(front,'room-'+i,v,1.42+sill,Math.min(w*.37,1.59),tall,sash,w>5.64?3:2)
    light(front,'chamber-'+i,v,h-1.14,1.22,tall-.13,sash)
    if(w>6.18)light(front,'small-'+i,u,h-1.14,.95,1.06,sash)
    if(!wing||i)rear.door({id:'yard-'+i,x:-u,width:.91,height:1.97,sill:gradedSill(rear,-u,.91),kind:'boarded',paint:oak})
    light(rear,'back-'+i,-v,h-1.18,1.05,.98,false)
    if(i===0||i%2===1){
      const flue=i?left:left+.69
      stack(f,flue,h+r-.02,-depth/2,i?3:2,cover===slate?'#925b44':rubble)
      f.cyl(flue,h/2,.139,.049,.049,h,iron,7)
    }
    if(gardens){
      const end=-depth-gardens,p=f.survey
      parcel([p(left,-depth),p(left,end),p(left+w,end),p(left+w,-depth)],lawn)
      path([p(u,-depth),p(u,end+.63)],.87,gravel)
      rail([p(left,-depth),p(left,end),p(left+w,end)],.94)
      if(last&&i===plots.length-1)rail([p(left+w,end),p(left+w,-depth)],.94)
      for(let j=0;j<3;j++){
        const t=v+side*(j-1)*.75
        path([p(t,-depth-1.1),p(t,end+1.14)],.63,
          {colour:['#846547','#6e843e','#8e974d'][(j+i)%3],height:j?.23:.017,priority:6})
      }
    }
    left+=w
  }
  for(const g of [front,rear]){
    g.course({y:.068,height:.342,depth:.12,material:rubble})
    g.box(0,h-.081,.148,g.w+.09,.094,.127,iron)
  }
  if(gable)light(endsOf[gable],'loft',0,h+.47,.817,.87,false)
  return f
}

export function store(id,ends,d,h=2.67,r=1.46,cover=tile){
  const f=run(...ends),{front}=streetRange({...survey,id:'cogges/'+id,depth:d,eaves:h,
    wall:rubble,roof:{rise:r,cover}},f)
  // The rear of 169 is over the incised bank of the brook.
  if(id==='brook-shed'||id==='yard-stable')f.box(0,-1.81,-d/2,f.w,1.03,d,rubble)
  const n=Math.max(1,Math.floor(f.w/4.17))
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5),w=Math.min(f.w/n-.64,h>3?2.77:1.64)
    const sill=gradedSill(front,x,w,.036)
    front.door({id:'leaf-'+i,x,width:w,sill,height:h-.31-sill,paired:true,kind:'boarded',paint:oak})
    front.box(x,h-.21,.04,w+.42,.218,.198,oak)
  }
}

// NHLE 1288999. Four unequal bays, three dormers, left tripartite
// sashes and bracketed open pediment. The second C20 doorway has
// no secure pre-war date. No legible painted sign found.
export function coggesLane(s){
  const f=run(-14554,-3442,-14568,-3452),d=6.38,h=5.66,r=3.24
  const {front,rear,ends}=streetRange({...survey,id:'cogges/griffin',depth:d,eaves:h,wall:rubble,
    roof:{rise:r,cover:roof},gableEnds:sides,source:'OS SP3609 Griffin Inn, NHLE 1288999',
    inferred:'Attic section, yard elevation and position of early entrance'},f,()=>{
    const pitch=2*r/d
    const openings=[-5.17,0,5.17].map(x=>dormer(f,{x,z:-.56,y:h+.56*pitch,pitch,
      opening:1.59,lift:1.31,rise:.704,headRise:0,colour:new Color('#bdaf91')}))
    roofPlanes(f,{wings:[{width:f.w+.12,depth:d,y:h,rise:r,z:-d/2}],openings,colour:roof,thickness:.105})
  })
  const door=-1.73,sill=gradedSill(front,door,1.19)
  front.door({id:'entry',x:door,width:1.19,height:2.19,sill,paint:green})
  for(const k of sides){
    front.box(door+k*.692,2.338,.182,.173,.314,.336,stone)
    front.beam(door+k*.977,2.476,.219,door,2.847,.219,.147,stone)
    front.box(door+k*.731,2.46,.216,.492,.097,.361,stone)
  }
  front.box(0,2.983,.051,f.w,.166,.187,stone)
  for(const y of [1.482,4.37]){
    for(const [i,x] of [-6.18,door,2.32,6.34].entries()){
      if(y<2&&x===door)continue
      if(i===0){
        for(const k of [-1,0,1])front.opening({id:'triple-'+k+'-'+y,x:x+k*.924,y,width:k?.636:1.16,
          height:1.556,kind:'sash',lights:k?1:2,rows:2})
        front.box(x,y+.889,.069,2.934,.209,.213,oak)
      }else{
        front.opening({id:'sash-'+i+'-'+y,x,y,width:1.28,height:1.492,kind:'sash',lights:i===3?3:2,rows:2})
        front.box(x,y+.872,.026,1.66,.231,.178,stone)
        front.box(x,y+.88,.113,.249,.307,.101,stone)
      }
    }
    for(const x of [-5.95,-1.77,2.49,6.36])if(y>2||x!==2.49)light(rear,'rear-'+x+y,x,y,1.21,1.42,true)
    light(ends[-1],'return-'+y,.67,y,1.28,1.42,true)
  }
  rear.door({id:'service',x:2.49,width:1.12,height:2.18,kind:'boarded',paint:green})
  stack(f,-f.w/2+.69,8.94,-d/2,3,rubble)
  stack(f,f.w/2-.68,8.47,-d/2,2,'#95563e')
  frontage(s)
  eastEnd()
}
function frontage(s){
  cottages('brook-end',[-14628,-3337,-14616,-3348],6.31,4.85,2.72,[7.3,-8.8],{cover:slate,gable:-1})
  cottages('brook-pair',[-14610.1,-3354,-14599,-3363.6],6.78,4.88,2.62,[7.8,-6.9],{cover:roof})
  cottages('lower-cottages',[-14598,-3364.34,-14584,-3376.55],5.67,4.58,2.7,[5.7,-6.1,6.7],{cover:roof})
  cottages('upper-cottages',[-14582.71,-3375.59,-14566.45,-3390.63],5.93,4.77,2.55,[5.1,5.15,-5.76,6.1],{cover:slate})
  cottages('lane-house',[-14563.85,-3391.35,-14553.63,-3400.64],7.29,5.17,3.06,[7.23,-6.6],{cover:roof,sash:true})
  const row=cottages('yard-row',[-14635.13,-3363.21,-14624.01,-3350.87],6.15,4.6,2.23,[5,5.3,-6.23],{cover:slate})
  // Low plinth at the rear of the cottages above the brook.
  row.box(0,-2.08,-4.31,row.w,1.13,3.72,rubble)
  store('brook-shed',[-14653.11,-3350.38,-14646.54,-3356.63],3.63)
  store('lane-shed',[-14552,-3404,-14546,-3409],5.14)
  cottages('north-turn',[-14546.6,-3413.9,-14535.3,-3424.5],6.19,4.81,2.79,[8,-8],{cover:roof,sash:true})
  cottages('guidepost',[-14522,-3423,-14530,-3407],5.65,5.25,2.84,[5,-7,6],{cover:roof,gable:-1})
  cottages('smithy',[-14579,-3456,-14592,-3468],6.85,5.39,2.72,[-8,9],{cover:roof,sash:true})
  store('inn-stable',[-14576,-3445,-14584,-3435],5.03)
  store('fork-shed',[-14557,-3456,-14549,-3465],5.63)
  cottages('road-west',[-14547,-3461,-14529,-3446],7.11,5.17,2.66,[7.1,-5.33,5.1,-5.8],{cover:slate})
  cottages('road-east',[-14528,-3445,-14509,-3430],6.49,5.26,2.98,[7.8,7.1,-9.3],{cover:roof,gable:1})
  // The Smithy outshut behind the row is in coggesGardens.
  path([[-14581,-3450],[-14588,-3443],[-14595,-3431]],2.4)
  parcel([[-14650,-3361],[-14607,-3382],[-14578,-3405],[-14635,-3340]],lawn)
  boundary([[-14635,-3334],[-14658,-3359],[-14641,-3366]],1.02)
  boundary([[-14640,-3369],[-14619,-3379],[-14590,-3395]])
  boundary([[-14594,-3430],[-14565,-3413]])
  dryWall([[-14678,-3296],[-14639,-3332]],1.03)
  dryWall([[-14726,-3235],[-14689,-3270]],.93)
  parcel([[-14734,-3245],[-14771,-3282],[-14686,-3343],[-14654,-3319]],pasture)
  // Keep the bank standards outside the wall and beyond the foot of
  // the cottage gardens. Individual species are inferred for 1913.
  fieldStand(s,[['alder',-14735,-3249,7],['ash',-14698,-3278,9],
    ['elm',-14685,-3296,8],['maple',-14648,-3343,7],
    ['alder',-14619,-3384,7],['willow',-14586,-3401,8],
    ['ash',-14585,-3420,7],['maple',-14548,-3473,6]])
}

// SP3609, 163: opposed rows converge towards the fork. 161 has
// eleven small divisions. The brick and slate are an interpretation.
function terrace(id,ends,d,h,r,groups,options){
  // Keep each party division on the continuous building line. The
  // east end of 161 rises almost 3 m: step roofs and thresholds
  // together in short groups of houses, preserving full garden depth.
  const f=run(...ends),sum=bays=>bays.reduce((n,t)=>n+Math.abs(t),0)
  const scale=f.w/sum(groups.flat())
  let x=-f.w/2
  for(const [i,bays] of groups.entries()){
    const end=x+scale*sum(bays)
    cottages(id+(i?'-'+i:''),[...f.point(x,0),...f.point(end,0)],d,h,r,bays,
      {...options,last:i===groups.length-1})
    x=end
  }
  return f
}
function eastEnd(){
  const brick=material('brick','#ab7257')
  terrace('road-163',[-14431.7,-3381.1,-14493.4,-3409.4],7.03,5.31,2.74,
    [[4.2,-4.5,5.6,6.1,-4.3],[4.2,4.5,-5.6,5.3,5.1],[-4.8,4.9,4.1,-4.6]],{cover:slate,gardens:12.41})
  cottages('road-pair',[-14405.5,-3369.8,-14422.1,-3377.5],6.16,4.78,2.45,[-9,7.2])
  cottages('hill-row',[-14512,-3374.7,-14470,-3343.1],6.49,5.02,2.46,
    [5.93,-4.71,4.6,-5.13,5.1,-4.9,5.4,-5,5.4,-6.34],{gardens:9.2,cover:slate})
  cottages('hill-end',[-14454.3,-3334.2,-14431.1,-3318.2],6.73,4.83,2.52,[6.2,-5,6.47,-5.2],{gable:1})
  store('hill-cart',[-14430,-3317,-14418,-3308],4.32,2.96,1.63,slate)
  store('back-row',[-14432,-3346,-14415,-3338],2.84,2.39,1.32)
  store('west-washhouse',[-14512,-3390,-14505,-3387],2.78,2.24,1.14)
  boundary([[-14468,-3344],[-14460,-3353],[-14454,-3350]])
  boundary([[-14412,-3301],[-14393,-3331],[-14385,-3364]])
  path([[-14461,-3323],[-14453,-3341],[-14438,-3354],[-14429,-3378]],1.81)
  // The registered road diverges from the inset here. Transfer the
  // north plots by setback from its fixed centre and keep the gap.
  const row=terrace('road-161',[-14319,-3378.6,-14271,-3366.5],7.81,5.39,2.52,
    [[3.9,-4.1,4.2,-4.3],[4.3,-4.2,4.3],[-4.4,4.8,-4.2,5.3]],{cover:slate,gardens:19.3,wall:brick})
  for(let i=0;i<12;i++)rail([row.point(row.w*(i/11-.5),0),row.point(row.w*(i/11-.5),4.51)],.72)
  cottages('road-158',[-14265,-3364.8,-14237,-3357.6],7.11,5.15,2.11,
    [4.3,-4.7,4,-4,4.5,-4.3,4.1],{gardens:12.2,wall:brick,cover:slate})
  store('close-161',[-14319,-3412,-14305,-3408],5.47,3.54,2.28,roof)
  store('close-159',[-14280,-3455,-14266,-3448],4.75)
  cottages('close-pair',[-14308,-3406,-14299,-3416],6.23,4.72,2.16,[7,-6])
  path([[-14342,-3368],[-14335,-3390],[-14299,-3433],[-14266,-3451],[-14239,-3513]],2.47)
}
