import * as T from 'three'
import {profiles} from './inspection.js'
import {normalField} from './normalField.js'

// Animated skins keep their topology. Reuse their tightly packed xyz
// accumulator and leave culling to the existing bounds of the rig.
export function indexedNormals(g){
  const p=g.attributes.position.array
  let normal=g.attributes.normal
  if(normal)normal.array.fill(0)
  else{
    normal=new T.BufferAttribute(new Float32Array(p.length),3)
    g.setAttribute('normal',normal)
  }
  normalField(p,g.index.array,normal.array)
  normal.needsUpdate=true
}

// Give the indexed mesh its shading normals and partition bounds.
export function indexedSurface(g,{smooth=false}={}){
  const finish=smooth?smoothSurface:finishSurface
  if(profiles)return profiles.surface(g,finish)
  finish(g)
}
function smoothSurface(g){
  finishSurface(g,true)
}
function finishSurface(g,smooth=false){
  const p=g.attributes.position.array,n=new Float32Array(p.length)
  normalField(p,g.index.array,n,smooth)
  // Match the box centre used by computeBoundingSphere.
  let left=Infinity,low=Infinity,back=Infinity,right=-Infinity,high=-Infinity,front=-Infinity
  for(let i=0;i<n.length;i+=3){
    left=Math.min(left,p[i]);right=Math.max(right,p[i])
    low=Math.min(low,p[i+1]);high=Math.max(high,p[i+1])
    back=Math.min(back,p[i+2]);front=Math.max(front,p[i+2])
  }
  const normal=new T.BufferAttribute(n,3)
  normal.needsUpdate=true
  g.setAttribute('normal',normal)
  const sphere=g.boundingSphere=new T.Sphere()
  if(!p.length){sphere.radius=0;return}
  if(import.meta.worldCompiler){
    const box=g.boundingBox=new T.Box3()
    box.min.set(left,low,back)
    box.max.set(right,high,front)
  }
  sphere.center.set((left+right)*.5,(low+high)*.5,(back+front)*.5)
  const {x,y,z}=sphere.center
  let radius2=0
  for(let i=0;i<p.length;i+=3){
    const dx=x-p[i],dy=y-p[i+1],dz=z-p[i+2]
    radius2=Math.max(radius2,dx*dx+dy*dy+dz*dz)
  }
  sphere.radius=Math.sqrt(radius2)
}
