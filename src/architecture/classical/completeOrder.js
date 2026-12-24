import {bearing as seat,attach} from '../geometry/bearings.js'
import {repeatRelief} from '../nearby.js'
import {column,plinthRadius} from './orders.js'
import {entablature as beam} from './portico.js'

// Each row shares one pattern, including its reduced distant silhouette.
// The level at the foot of the plinth and the underside of the architrave
// are common to the round, square and engaged members of an order.
export function columnRow(f,places,{base,bearing,...section}){
  const spec={...section,y:base,height:bearing-base}
  repeatRelief(f,places,g=>column(g,spec),g=>column(g,{...spec,distant:true}))
}

function pedestalBed(pedestals,{id,x,z,base,height,r,engaged,back=z-r}){
  const front=z+r,depth=front-back
  if(!(depth>0)||(!engaged&&back>z-r+1e-7))throw Error('Short pedestal on '+id)
  pedestals.push({id,kind:'pedestal',x,y:base-height/2,z:(front+back)/2,width:2*r,height,depth})
  // The embedded part of a respond is borne by the host wall.
  const rear=Math.min(back,z-r)
  return seat({id,x,y:base,z:(front+rear)/2,width:2*r,depth:front-rear})
}

// On a podium the stair lands at its front arris. Individual pedestals
// instead run back to the specified wall plane, or stand free if omitted.
// A place with pair (centre spacing) sets out two shafts about one axis.
export function classicalOrder(f,{id,base,bearing,ground=0,rows,podium,pedestal,entablature,
    order='ionic',colour='#cbb896',trim='#ddcaa6',flutes=0,entasis,collision=true}){
  if(!id||!(ground<base&&base<bearing&&rows.length)||!!podium===!!pedestal)
    throw Error('Invalid order bearings on '+id)
  const pedestals=[],columns=[],height=base-ground
  const landing=podium&&seat({id:id+'-podium',width:podium.width,depth:podium.depth,z:podium.depth/2,y:base})
  const patterns=rows.map(({places,radius,...options},index)=>{
    const foot=plinthRadius(radius),r=pedestal?foot+(pedestal.margin??.025):foot
    const axes=[]
    for(const [i,p] of places.entries()){
      const {x,z=0,pair=0}=p,name=p.id??id+'-'+(index+1)+'-'+(i+1)
      if(pair&&pair<2*r-1e-7)throw Error('Intersecting pair on '+name)
      for(const [j,u] of (pair?[x-pair/2,x+pair/2]:[x]).entries()){
        const key=pair?name+'-'+(j+1):name
        const bed=landing??pedestalBed(pedestals,{id:key,x:u,z,base,height,r,
          engaged:options.engaged,back:pedestal.back})
        const support=attach(bed,{id:key+'-column',x:u-bed.x,z:z-bed.z,
          width:2*foot,depth:2*foot,height:bearing-base})
        if(columns.some(q=>Math.max(Math.abs(q.x-u),Math.abs(q.z-z))<(support.width+q.width)/2-1e-7))
          throw Error('Intersecting column feet on '+key)
        axes.push({x:u,z})
        columns.push(support)
      }
    }
    return {axes,spec:{order,colour,trim,flutes,entasis,...options,radius,base,bearing}}
  })
  if(!columns.length)throw Error('Empty order on '+id)
  if(landing){
    const {width,depth,z}=landing
    f.box(0,base-height/2,z,width,height,depth,podium.colour??colour)
    f.footprint(0,z,width,depth)
    if(collision)for(const q of columns){
      const w=podium.obstacle??q.width
      f.obstacle(q.x,q.z,w,w)
    }
  }
  for(const p of pedestals){
    f.part(p.id,p)
    f.box(p.x,p.y,p.z,p.width,height,p.depth,pedestal.colour??colour)
    if(collision)f.obstacle(p.x,p.z,p.width,p.depth)
  }
  for(const {axes,spec} of patterns)columnRow(f,axes,spec)
  let path
  if(entablature){
    const left=Math.min(...columns.map(q=>q.x)),right=Math.max(...columns.map(q=>q.x))
    const z=Math.max(...columns.map(q=>q.z)),back=entablature.back??0
    const plan=entablature.plan??(z===back?[[left,z],[right,z]]:[[left,back],[left,z],[right,z],[right,back]])
    path=plan.map(([x,z])=>[x,bearing,z])
    beam(f,{colour:trim,...entablature,path})
  }
  return {columns,pedestals,landing,path}
}
