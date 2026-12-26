import {run,face,pi,sides,gradedSill,groundLevel,oak,iron} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {gableFace} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {facade,panels} from '../../core/facade.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {path,gravel} from '../../landscape/cover.js'

export const stone=material('rubble','#bcad91'),dress=material('ashlar','#d5c5a7')
export const pale=material('paint','#ded6bc'),slab='#847968',slate='#56595b',board='#634b36'
export const apron={...gravel,colour:'#a89776',priority:22}
const brick=material('brick','#8d5039'),plinth=material('rubble','#aa9a7d')

export function light(f,id,x,y,width,height,lights=2,rows=3,kind='casement',lintel=oak){
  f.opening({id,x,y,width,height,lights,rows,kind,trim:pale,sill:dress})
  if(lintel)f.box(x,y+height/2+.083,.002,width+.31,.158,.153,lintel)
}

export function entry(f,id,x,width,height,paint=board,kind='boarded',sill=gradedSill(f,x,width),walkThrough=false){
  f.door({id,x,width,height,sill,kind,paint,trim:kind==='boarded'?oak:pale,paired:width>1.42,walkThrough})
  f.box(x,sill+height+.123,.004,width+.505,.205,.182,kind==='boarded'?oak:dress)
  if(walkThrough)f.box(x,sill-.098,-.21,width+.086,.19,.53,dress)
  const fall=sill-groundLevel(f,x,.55)
  if(fall>.18&&fall<1)f.box(x,sill-fall/2-.16,.215,width+.24,.32,.46,dress)
  return sill
}

export function chimney(f,x,z,ridge,stoneStack=false,width=.8,depth=.73){
  const top=ridge+(stoneStack?1.21:1.45)
  f.box(x,top-1.47,z,width,2.8,depth,stoneStack?dress:brick)
  for(const y of [top-.226,top-.045])f.box(x,y,z,width+.116,.09,depth+.106,stoneStack?dress:'#7e422e')
  const pots=width>1?2:1
  for(let i=0;i<pots;i++){
    const u=x+(i-(pots-1)/2)*.44
    f.cyl(u,top+.243,z,.116,.146,.486,'#a56642',9)
    f.cyl(u,top+.461,z,.139,.136,.076,'#b4784d',9)
    f.cyl(u,top+.499,z,.1,.1,.009,iron,9)
  }
  f.flue(x+(pots-1)*.22,top+.496,z)
  return {plan:roofFootprint({x,z,width,depth})}
}

// A room on the ground, with either an occupied floor above or open
// trusses. Thick linings stop at every cut, obstacles at door jambs only.
// The stable, porch and barn floors can thus retain the lane's fall.
export function openRange(s,id,depth,eaves,rise,source,inferred,buildRoof,ceiling=0,cover=slab){
  const width=s.w,base=-1.22
  const model=building(s,{id,width,depth,eaves,wall:stone,period:1910,source,inferred,roof:{rise,cover}})
  s.footprint(0,-depth/2,width,depth)
  const sidesAt=[]
  function elevation(name,q,w,end=false){
    if(end)gableFace(q,{width:w,base,eaves,rise,wall:stone})
    else q.cut=facade(q,w,eaves,base,stone,.41)
    const f=model.elevation(name,q,{width:w,base,top:end?eaves+rise:eaves})
    const cut=f.cut,holes=[],doors=[]
    f.cut=(x,y,W,H)=>{
      const bottom=Math.max(base,y-H/2),head=Math.min(eaves,y+H/2)
      if(end&&head>bottom)holes.push({left:x-W/2,right:x+W/2,bottom,head})
      if(bottom<.55&&head>1.82)doors.push([x-W/2,x+W/2])
      return cut(x,y,W,H)
    }
    if(end)f.beforeBatch(()=>{
      panels(w,base,eaves,holes,(x,y,W,H)=>{
        const l=Math.max(x-W/2,-w/2+.41),r=Math.min(x+W/2,w/2-.41)
        if(r-l>.002)f.box((l+r)/2,y,-.285,r-l,H,.25,ceiling?'#c3b8a0':plinth)
      })
    })
    sidesAt.push(()=>{
      let edge=-w/2
      for(const [l,r] of doors.sort((a,b)=>a[0]-b[0])){
        if(l>edge)f.obstacle((l+edge)/2,-.205,l-edge,.41)
        edge=r
      }
      if(edge<w/2)f.obstacle((w/2+edge)/2,-.205,w/2-edge,.41)
    })
    return f
  }
  const front=elevation('front',s,width),rear=elevation('rear',face(s,0,-depth,pi),width)
  const ends={}
  for(const k of sides)ends[k]=elevation(k<0?'left-gable':'right-gable',face(s,k*width/2,-depth/2,k*pi/2),depth,true)
  if(ceiling)s.box(0,ceiling+.081,-depth/2,width-.82,.162,depth-.82,'#967e5c')
  buildRoof(s,{width,depth,eaves,rise})
  return {front,rear,ends,finish:()=>sidesAt.forEach(close=>close())}
}

function range(id,ends,depth,eaves,rise,cover,stacks=[]){
  const s=run(...ends)
  const r=streetRange({id:'curbridge/'+id,depth,eaves,period:1910,wall:stone,gableEnds:sides,
    source:'OS 25-inch Curbridge and Tower Hill insets SP3207–3409',
    inferred:'Uses, heights, roof materials and door and window positions',
    roof:{rise,cover}},s,stacks.length?f=>{
      const openings=stacks.map(x=>chimney(f,x,-depth/2,eaves+rise))
      roofPlanes(f,{wings:[{width:s.w+.18,depth:depth+.29,y:eaves,z:-depth/2,rise}],openings,colour:cover,thickness:.091})
    }:undefined)
  for(const f of [r.front,r.rear]){
    f.course({y:.084,height:.32,depth:.076,material:plinth})
    f.box(0,eaves-.149,.117,s.w+.079,.095,.116,cover)
  }
  return r
}

// Stations in metres rather than a count of equal bays. Back doors
// take their station from the occupied room served by the front door.
export function cottage(id,ends,d,h,r,stacks,ground,upper,back,cover=slab){
  const {front:f,rear,ends:g}=range(id,ends,d,h,r,cover,stacks)
  for(const [i,[x,n]] of ground.entries()){
    if(n)light(f,'lower-'+i,x,1.425,.53*n+.14,1.12,n)
    else entry(f,'door-'+i,x,1,2.01,'#3e5140')
  }
  for(const [i,x] of upper.entries())light(f,'chamber-'+i,x,h-.884,1.073,.973)
  for(const [i,x] of back.entries()){
    entry(rear,'yard-'+i,-x,.932,1.934)
    light(rear,'back-'+i,-x,h-.928,.856,.876)
  }
  return {f,rear,g}
}

export function store(id,ends,d,h,r,doors,vents=[],cover=slab){
  const {front:f,rear,ends:g}=range(id,ends,d,h,r,cover)
  for(const [i,[x,w]] of doors.entries()){
    const sill=gradedSill(f,x,w),height=Math.min(h-.434-sill,w>2?3.49:2.084)
    entry(f,'leaf-'+i,x,w,height,board,'boarded',sill)
    if(w>1.42)for(const k of sides){
      for(const t of [.162,.811])f.box(x+k*w*.302,sill+height*t,.009,w*.394,.07,.032,iron)
      f.box(x+k*(w/2-.113),sill+height*.162,.034,.065,.123,.038,iron)
    }
    path([f.survey(x,.05),f.survey(x,.93)],w+.42,apron)
  }
  for(const [i,x] of vents.entries())light(f,'air-'+i,x,h-.829,.881,.59,2,2,'fixed')
  return {f,rear,g}
}

export function well(x,z,yaw){
  const f=run(x-Math.cos(yaw),z-Math.sin(yaw),x+Math.cos(yaw),z+Math.sin(yaw))
  f.cyl(0,.285,0,.68,.73,.943,stone,12)
  f.cyl(0,.799,0,.745,.745,.111,dress,12)
  f.cyl(0,.857,0,.537,.537,.01,'#322c25',12)
  for(const k of sides)f.box(k*.613,1.269,0,.119,1.236,.144,board)
  f.cyl(0,1.636,0,.096,.096,1.636,oak,10,pi/2)
  f.box(.828,1.468,0,.043,.378,.045,iron)
  f.box(.944,1.301,0,.268,.051,.052,board)
  f.cyl(.09,1.259,.075,.022,.022,.78,'#887150',6)
  f.obstacle(0,0,1.446,1.446)
}
