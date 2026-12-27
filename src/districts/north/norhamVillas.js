import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {face,pi,sides,gradedSill,groundLevel,cream,iron,slate,brickHead} from '../../architecture/range.js'

const stone='#dbc7a4',sash='#e6dcc4',blue='#4b5057'

// Two roof families on the St John's plots. A small hip, in particular
// over the short returns, leaves a long ridge for the common stack.
export function villaHost(f,{id,w,d,h,r,col,cover=blue,hip=0,finish='brick',period='1898',source,inferred}){
  const wall=material(finish,col)
  const spec={id,depth:d,eaves:h,wall,roof:{rise:r,cover},period,source,
    inferred:inferred??'Joinery subdivisions, service entrances and garden openings.'}
  f.w=w
  if(!hip)return streetRange({...spec,gableEnds:sides},f)
  const model=building(f,{...spec,width:w,base:-1.24})
  f.block(0,-d/2,w,d)
  f.box(0,(h-1.24)/2,-d/2,w-.32,h+1.24,d-.32,wall)
  f.box(0,h-.118,-d/2,w+.21,.238,d+.214,stone)
  roofPlanes(f,{wings:[{width:w+.31,depth:d+.31,z:-d/2,y:h,rise:r,hip}],
    thickness:.103,colour:cover,flashing:cover})
  const ends={}
  for(const k of sides)ends[k]=model.elevation(k<0?'left':'right',face(f,k*w/2,-d/2,k*pi/2),{width:d,skin:true})
  return {model,front:model.elevation('front',f,{skin:true}),
    rear:model.elevation('rear',face(f,0,-d,pi),{skin:true}),ends}
}

// Individual sash boxes share a projecting sill. Plain returns use a gauged relieving arch.
export function villaLight(f,id,x,y,w=1.06,h=1.78,count=1,head=stone,rows=2){
  const gap=.128,width=(w-(count-1)*gap)/count
  for(let i=0;i<count;i++){
    const u=x+(i-(count-1)/2)*(width+gap)
    f.opening({id:id+'-'+i,kind:'sash',x:u,y,width,height:h,rows,lights:width>1.15?2:1,trim:sash,sill:false})
    if(i)f.box(u-(width+gap)/2,y,.032,gap,h,.154,head||stone)
  }
  f.box(x,y-h/2-.069,.036,w+.291,.129,.283,stone)
  if(head){
    f.box(x,y+h/2+.096,.013,w+.296,.194,.16,head)
    for(const k of sides)f.box(x+k*(w/2+.054),y,.013,.107,h,.137,head)
  }else brickHead(f,x,y+h/2,w)
}

export function villaBay(f,id,x,{w=3.55,d=1.29,front=w*.61,tall=false,y=2.2,h=2.025,
    upper=5.62,lights=2,wall=stone,plinth,roof=false,cellar=false}={}){
  const tiers=[{y,height:h}]
  if(cellar)tiers.unshift({y:.386,height:.85})
  if(tall)tiers.push({y:upper,height:h-.132})
  const base=-.61,top=(tall?upper:y)+h/2+.347
  f.abut(f,{x,width:w,base,top})
  f.bay({id,x,base,top,width:w,frontWidth:front,projection:d,tiers,lights,
    aperture:Math.min(.946,(front-.39)/lights-.114),returnAperture:Math.min(.855,d-.36),
    trim:sash,surround:wall,plinth,courses:tall?[cellar?1.101:.526,y+h/2+.31]:[.526],
    roof:roof?{colour:blue,out:.118,y:top+.093,ridge:[[-front*.297,top+.546,0],[front*.297,top+.546,0]]}:undefined})
  f.footprintPolygon([[x-w/2,0],[x-front/2,d],[x+front/2,d],[x+w/2,0]])
  f.obstacle(x,d*.496,front,d)
  if(front<w)for(const k of sides)f.obstacle(x+k*(w+front)/4,d*.223,(w-front)/2,d*.446)
}

// The dormer cheeks die into the slate behind the two boxes, with no
// stripe of the parent roof through the bottom sash.
export function villaDormer(f,id,x,h,pitch,cover=slate){
  const z=-.604,y=h+(.61+.15)*pitch,lift=1.668,width=2.009
  const dormer=crossGable(f,id,{x,z,width,eaves:y+lift,base:y,rise:.814,
    depth:(lift+.814)/pitch,wall:material('paint',cream),cover,coping:cream})
  villaLight(dormer,'attic',0,y+.88,1.389,1.171,2,cream)
  for(const k of sides){
    const cheek=face(dormer,k*(width/2-.049),0,k*pi/2)
    cheek.box(k*lift/(2*pitch),y+lift/2,0,lift/pitch,lift,.097,cover)
  }
}
export function villaPeak(f,id,x,width,h,r,depth,col,cover,n=1,coping=cream){
  const g=crossGable(f,id,{x,width,z:.18,eaves:h,rise:r,depth,wall:material('brick',col),cover,coping})
  if(!n){
    for(const k of [-1,0,1])g.box(k*.146,h+r*.535,.032,.068,.548,.054,'#5f4337')
    return
  }
  const w=Math.min(n*.904,width*.405)
  const height=Math.min(1.396,(1-w/width)*r-.454)
  villaLight(g,'attic',0,h+.275+height/2,w,height,n,stone)
}

export function villaDoor(f,id,x,{sill=.49,paint='#344238',width=1.145,fan='square',hood='gable',stonework=stone}={}){
  const ground=gradedSill(f,x,1.58,.025,1.73)
  const n=Math.max(1,Math.round((sill-ground)/.166))
  const top=Math.max(ground+.143,sill),step=(top-ground)/n,going=Math.min(.291,1.31/n)
  const fanHeight=fan==='round'?.596:.438,height=2.23
  const lintel=top+height+fanHeight
  f.door({id,x,sill:top,width,height,fanlight:fan,fanHeight,paint,trim:sash})
  for(let i=0;i<n;i++){
    const t=top-i*step,d=1.87-(n-1-i)*going,run=i===0?d:going
    f.box(x,(t-.27)/2,d-run/2,1.97,t+.247,run,stonework)
    f.box(x,t-.039,d-run/2+.018,2.016,.079,run+.038,stonework)
  }
  for(const k of sides)f.box(x+k*(width/2+.141),(lintel+top)/2,.064,.17,lintel-top,.258,stonework)
  f.box(x,lintel+.117,.062,width+.51,.215,.26,stonework)
  if(!hood)return
  const h=lintel+.273
  for(const k of sides){
    const u=x+k*.937
    f.box(u,(h+top)/2-.056,1.106,.169,h-top+.19,.198,stonework)
    for(const y of [top+.13,h-.154])f.box(u,y,1.106,.244,.162,.269,stonework)
  }
  f.box(x,h,.596,2.243,.172,1.576,stonework)
  if(hood==='gable'){
    f.gable(x,h+.084,1.22,.16,.912,2.176,stonework,pi/2)
    for(const k of sides){
      f.box(x+k*.559,h+.518,.658,1.601,.114,1.706,slate,0,-k*.69)
      f.beam(x+k*1.163,h+.048,1.48,x,h+1.018,1.48,.119,cream)
    }
  }else f.box(x,h+.123,.613,2.316,.092,1.661,blue)
}

export function rain(f,h,x=-f.w/2+.189){
  const base=groundLevel(f,x,.24)
  f.box(0,h-.048,.163,f.w+.14,.12,.17,iron)
  f.box(x,h-.193,.147,.224,.211,.214,iron)
  f.cyl(x,(h+base)/2-.055,.158,.051,.053,h-base-.269,iron,8)
  f.beam(x,base+.176,.158,x,base+.066,.348,.102,iron)
  for(let y=base+.512;y<h-.4;y+=2.81)f.cyl(x,y,.158,.075,.075,.087,iron,8)
}
