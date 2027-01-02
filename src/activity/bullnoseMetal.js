import * as T from 'three'
import {coachTools} from './coachMetal.js'
import {indexedSurface} from '../core/indexedSurface.js'
import {vehicleColours} from '../core/paletteAttribute.js'

export const pi=Math.PI,tau=2*pi,both=[-1,1]
export const sky='#abcdd7',enamel='#c1dfe4',lip='#d7ebef',shade='#688491',
  brass='#e5b968',gold='#ffdc92',patina='#a17434',iron='#292827',steel='#a19d91',
  tar='#171718',rubber='#222022',hide='#271f1b',cloth='#201e21',welting='#393431',
  ash='#ba743a',oak='#803d1a',silver='#deded6',glass='#a7ced4'
export {row,axis,arc} from './coachMetal.js'

const finishes=new Map(),paints=new Set([sky,enamel,lip,shade])
export function paint(...colours){
  for(const colour of colours)paints.add(colour)
}
function surface(colour){
  // Separate polished brass (20) and coach enamel (21) from the
  // weathered iron, door furniture and painted timber in the street.
  const id=colour===brass||colour===gold?20:colour===patina?5:[iron,steel,silver].includes(colour)?3:
    paints.has(colour)?21:colour===glass?12:0
  if(finishes.has(id))return finishes.get(id)
  const [specular,shininess]=({21:['#7f8589',83],3:['#75716b',48],5:['#c8aa74',45],20:['#ffedbf',102],
    12:['#ffffff',93],0:['#262324',23]})[id]
  const m=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular,shininess})
  if(id===12){
    m.transparent=true
    m.opacity=.137
    m.depthWrite=false
    m.userData.transmit=true
    m.defines={SHOP_PLATE:1}
  }else if(id)m.defines={FINISH:id}
  finishes.set(id,m)
  return m
}

export const coachGlass=()=>surface(glass)

export function coachbuilder(group){
  const batches=new Map()
  const tools=coachTools(colour=>{
    const material=surface(colour)
    if(!batches.has(material))batches.set(material,{vertices:[],colours:[],indices:[]})
    return batches.get(material)
  })
  const {sheet}=tools,vec=p=>new T.Vector3(...p)
  // The ends of these formed sections are flat, even on the sloping
  // dashboard. Normalise the face edges independently of the corner roll.
  function slab(colour,outline,offset){
    const far=outline.map(([x,y,z])=>[x+offset[0],y+offset[1],z+offset[2]])
    const n=outline.length
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      sheet(colour,[[outline[i],outline[j]],[far[i],far[j]]])
    }
    for(const end of [outline,far]){
      const c=end.reduce((a,p)=>a.add(vec(p)),new T.Vector3()).multiplyScalar(1/n).toArray()
      sheet(colour,[end,end.map(()=>c)],true)
    }
  }
  function box(x,y,z,w,h,d,colour){
    slab(colour,[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,y+j*h/2,z-d/2]),[0,0,d])
  }
  function finish(){
    for(const [material,{vertices,colours,indices}] of batches){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
      g.setAttribute('color',vehicleColours(colours))
      g.setIndex(indices)
      indexedSurface(g)
      const mesh=new T.Mesh(g,material)
      mesh.receiveShadow=mesh.castShadow=!material.transparent
      mesh.userData.level=true
      mesh.userData.motor=mesh.castShadow
      group.add(mesh)
    }
    batches.clear()
  }
  return {...tools,box,slab,finish}
}
