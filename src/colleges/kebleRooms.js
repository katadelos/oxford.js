import {window} from './kebleTracery.js'
import {portals} from '../architecture/portal.js'
import {heads,head} from './kebleBond.js'
import {streetRange} from '../architecture/stoneRange.js'
import {crossGable} from '../architecture/gable.js'
import {material} from '../architecture/materials.js'
import {face,red,stone,buff,blue,slate} from './kebleDetail.js'

export const brick=material('brick',red)
const limestone=material('ashlar',stone),R=Math.PI/2

export function house(p,id,x,z,a,width,depth,rise,eaves=9.98){
  const plane=face(p,x,z,a)
  plane.w=width
  return streetRange({id:'keble/'+id,depth,eaves,wall:brick,roof:{rise,cover:slate},
    gableEnds:[-1,1],period:1908,source:id==='south-house'?'OS north inset, Museum Road (March 2026) and Parks Road (July 2026)':
      'OS north inset, Victorian Web Butterfield 3 and 4',
    inferred:'Room divisions, rear openings and stack centres'},plane)
}

// Two pale headers in a dark band. The recessed edge runs into the
// reveal, with the wider drip confined to the floors and plinth.
export function bond(f,top=9.98,mitres=[0,0],base=-1.42){
  for(const y of [.51,3.48,6.63,9.78,12.93]){
    if(y>top)break
    if(y<base)continue
    f.moulding({y,mitres,colour:blue,profile:[[-.12,-.115],[.042,-.115],[.042,.115],[-.12,.115]]})
    f.moulding({y,mitres,colour:stone,profile:[[.04,-.062],[.107,-.062],[.107,.014],[.04,.062]]})
    for(const h of [y+.54,y+1.12,y+2.19]){
      if(h<top)f.moulding({y:h,mitres,colour:buff,profile:[[-.12,-.041],[.012,-.041],[.012,.041],[-.12,.041]]})
    }
  }
}

export function light(order,f,id,x,y,lights,h=1.81,kind='square',bars=0,w=.67*lights+.12){
  if(kind==='segmental')return f.opening({id,x,y,lights,kind,width:w,height:h,bars,rows:Math.round(h/.34),trim:limestone,sill:limestone})
  const rise=kind==='tracery'?w*.56:kind==='pointed'?w*.52:.14
  window(order,f,{id,x,sill:y-h/2,width:w,height:h,lights,rise,bars})
}

export function rooms(order,f,stations){
  heads(f,stations)
  for(const [i,[x,n,door=false]] of stations.entries()){
    if(door)f.door({id:'door-'+i,x,width:1.29,height:2.39,kind:'boarded',trim:stone})
    else light(order,f,'ground-'+i,x,1.87,n)
    for(const [j,y] of [5,8.22].entries()){
      light(order,f,'room-'+i+'-'+j,x,y,n,1.89,n===1?'pointed':'square')
    }
  }
}

export function stair(f,id,x,{width=3.98,projection=.87,base=-1.42,eaves=9.98,rise=2.05,depth=3.35,dress}={}){
  const g=crossGable(f,id,{x,width,eaves,rise,depth,z:projection,base,wall:brick,cover:slate,coping:blue})
  g.box(0,(eaves+base)/2,-(projection+.16)/2,width-.32,eaves-base,projection-.16,brick)
  if(base<0)g.block(0,-projection/2,width,projection)
  g.gable(0,eaves,-(projection+.16)/2,projection-.16,rise,width,brick,R)
  const cheeks=[-1,1].map(k=>g.elevation(k<0?'left':'right',face(g,k*width/2,-projection/2,k*R),
    {width:projection,base,top:eaves,skin:true}))
  if(dress)dress([cheeks[0],g,cheeks[1]],eaves,rise)
  else{
    bond(cheeks[0],eaves,[0,1],base)
    bond(cheeks[1],eaves,[1,0],base)
    bond(g,eaves,[1,1],base)
    head(g,0,width,eaves,rise)
  }
  return g
}

// A continuous order frames the boarded leaves. The same cut stops
// the floor bands short of the jamb and releases the head in the leaf.
export function entrance(f,id,x,width,spring,height){
  const portal=portals({stone,trim:buff})
  const depth=f.cut(x,(height-.2)/2,width,height+.2)
  f.part(id,{kind:'entrance',leaf:'boarded',leafHeight:height,sill:0,paired:true,x,y:height/2,width,height,spring,depth})
  portal(f,{x,width,spring,height})
}

export function landing(order,f,id,x){
  const g=stair(f,id,x)
  entrance(g,'entry',0,1.74,2.38,2.95)
  light(order,g,'middle',0,5.02,3,1.97)
  light(order,g,'upper',0,8.58,3,2.69,'tracery')
}
