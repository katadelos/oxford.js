import {run,gradedSill,sides,face,pi,pitch} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {gableFace} from '../../architecture/gable.js'
import {facingDepth} from '../../core/facade.js'
import {material,masonry} from '../../architecture/materials.js'
import {segmentedCoping} from '../../architecture/masonry/jointedStone.js'

export const stone=material('rubble','#c1b297'),dress=material('ashlar','#d4c4a5')
export const slab='#797469',oak='#594330',iron='#3b352f',slate='#55585d'
const putty=material('paint','#e0d7ba')

// SP3111–3211. The street datum belongs to each straight run. Side
// ranges can use a measured frame on the same datum as their parent.
export function range(id,line,depth,eaves,rise,source,options={}){
  const {cover=slab,wall=stone,ends=[],buildRoof,frame=run(...line),
    inferred='Levels, joinery and unseen service faces inferred from neighbouring plots'}=options
  const width=frame.w,base=-2.1
  const model=building(frame,{id:'minster-lovell/'+id,period:1905,source,inferred,wall,
    width,depth,eaves,base,roof:{rise,cover},joins:options.joins})
  // The school transoms cross the eaves line. Keep both verge and
  // gutter off the gable face and carry the cut through the triangle.
  const w=width-2*facingDepth
  frame.box(0,(base+eaves)/2,-depth/2,w,eaves-base,depth-2*facingDepth,wall)
  frame.block(0,-depth/2,width,depth)
  const front=model.elevation('front',frame,{skin:true})
  const rear=model.elevation('rear',face(frame,0,-depth,pi),{skin:true})
  const gables={}
  for(const k of sides){
    const g=face(frame,k*width/2,-depth/2,k*pi/2)
    if(ends.includes(k)){
      gableFace(g,{width:depth,base,eaves,rise,wall})
      gables[k]=model.elevation(k<0?'left-gable':'right-gable',g,{width:depth,top:eaves+rise})
    }else{
      g.box(0,(base+eaves)/2,-facingDepth/2,depth,eaves-base,facingDepth,wall)
      if(k!==options.hip)g.gable(0,eaves,-facingDepth/2,facingDepth,rise,depth,wall,pi/2)
    }
  }
  if(buildRoof)buildRoof(frame,{width,depth,eaves,rise,cover,model,front,rear})
  else pitch(frame,0,eaves,-depth/2,width,depth,rise,cover,wall,[])
  return {front,rear,model,ends:gables}
}

export function light(f,id,x,y,width,height,lights=2,kind='casement',rows=3,trim=putty){
  f.opening({id,kind,x,y,width,height,lights,rows,trim})
  if(kind==='casement')f.box(x,y+height/2+.087,.014,width+.34,.163,.136,oak)
}

export function entry(f,id,x,width=1,height=2,kind='boarded',paint=oak,fanHeight=0){
  const sill=gradedSill(f,x,width,.105)
  f.door({id,x,width,height,kind,sill,paint,trim:kind==='boarded'?oak:'#d9cfb5',
    paired:width>1.36,fanHeight,fanlight:fanHeight?'square':null})
  f.box(x,sill-.165,.13,width+.22,.33,.44,dress)
  f.box(x,sill+height+fanHeight+.104,.016,width+.42,.196,.178,kind==='boarded'?oak:dress)
}

// Oversailing cap on two projecting courses, the tops of the
// individual flues visible inside the clay pots.
export function chimney(f,x,ridge,z,n=2,pots=true){
  const w=.37*n+.25
  masonry(f,x,ridge-.29,z,w,3.36,.77,stone.tint)
  for(const [dy,out] of [[1.04,.085],[1.32,.14]])f.box(x,ridge+dy,z,w+out,.153,.77+out,dress)
  for(let i=0;i<n;i++){
    const u=x+.37*(i-(n-1)/2)
    if(pots){
      f.cyl(u,ridge+1.67,z,.116,.143,.57,'#906047',9)
      f.cyl(u,ridge+1.937,z,.14,.14,.09,'#995f43',9)
    }
    f.cyl(u,ridge+(pots?1.987:1.402),z,.095,.095,.012,'#322922',9)
  }
  f.flue(x,ridge+(pots?2:1.42),z)
}

// Rubble sheds on the 25-inch hatching. Door widths and ventilation
// slits are estimates.
export function yard(id,line,d,h,r,use='store',cover=slab){
  const f=run(...line),w=f.w,source='OS 25-inch Minster Lovell, service buildings, SP3111–3211'
  const {front,rear,ends}=range(id,line,d,h,r,source,{frame:f,cover,ends:use==='loft'?[1]:[]})
  const cart=use==='cart'||use==='loft',door=Math.min(w*.57,cart?2.86:use==='stable'?1.34:1.03)
  const x=w>6?-w*.2:0
  entry(front,'yard',x,door,Math.min(h-.46,cart?2.87:2.04))
  if(use==='loft'){
    entry(ends[1],'loading',0,1.58,2.48)
    light(ends[1],'hay',0,h+.43,1.23,1.42,2,'fixed',2)
    ends[1].beam(0,h+1.4,-.04,0,h+1.4,.98,.155,oak)
  }
  if(w>6){
    if(use==='stable'||use==='store')light(front,'high',w*.25,h-.89,1.14,.82,2,'fixed',2)
    else if(w>10)entry(front,'second',w*.245,2.43,Math.min(2.71,h-.51))
    else light(front,'vent',w*.26,h-.86,.35,.72,1,'fixed',1)
  }
  if(w>9)for(const k of sides)light(rear,'slit'+k,k*w*.32,h-1.02,.19,.78,1,'fixed',1)
  return front
}

export function fieldWall(points,h=.98,caps=false){
  for(let i=1;i<points.length;i++){
    const line=run(...points[i-1],...points[i])
    const n=Math.ceil(line.w/4.5),w=line.w/n
    const levels=Array.from({length:n+1},(_,j)=>gradedSill(line,j*w-line.w/2,0,h,0))
    const top=[]
    for(let j=0;j<n;j++){
      const a=levels[j],b=levels[j+1],x=(j+.5)*w-line.w/2
      const slope=Math.atan2(b-a,w),length=Math.hypot(b-a,w)
      line.box(x,(a+b)/2-h/2-.48,0,length+.045,h+.96,.412,stone,0,slope)
      if(!caps)line.box(x,(a+b)/2,.001,length+.027,.138,.448,dress,0,slope)
      top.push([x-w/2,a-.032,0])
    }
    line.obstacle(0,0,line.w,.42)
    if(caps)segmentedCoping(line,{path:[...top,[line.w/2,levels[n]-.032,0]],span:.33,
      section:[[-.225,0],[.225,0],[.208,.112],[0,.197],[-.208,.112]]})
  }
}
