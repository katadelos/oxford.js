import {material} from './materials.js'
import {indexedSurface} from '../core/indexedSurface.js'
import * as T from 'three'
import {nearby} from './nearby.js'
import {caseMoulding} from './shopJoinery.js'
import {face} from './range.js'
import {arcSteps} from './geometry/curves.js'

// Only the reflected light belongs to this sheet. The painted lining,
// fittings, shelves and goods behind it are lit in the opaque pass.
const glass=new T.MeshLambertMaterial({color:'#acbdb9',opacity:.18,transparent:true,depthWrite:false})
glass.defines={SHOP_PLATE:1}
glass.userData.transmit=true
function plates({vertices,indices}){
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  shape.setIndex(indices)
  indexedSurface(shape)
  const mesh=new T.Mesh(shape,glass)
  mesh.userData.maxRange=95
  return mesh
}

// Turn the glass into each adjoining entrance. A case between two
// doors has two returns but only one unbroken plate across its face.
export function plateGlass(f,x,w,spec,left,right){
  const r=spec.return==='square'?0:Math.min(w*.18,spec.return==='bow'?.27:.18)
  const l=x-w/2+(left?r:0),u=x+w/2-(right?r:0)
  const {tint}=spec,z=.609
  const {vertices,indices,pose}=nearby(face(f,x,0),'shop glass',plates)
  const point=new T.Vector3()
  function sheet(a,b,u,v){
    const i=vertices.length/3
    for(const [X,y,Z] of [[a,.64,b],[u,.64,v],[u,2.88,v],[a,2.88,b]])
      point.set(X-x,y,Z).applyMatrix4(pose).toArray(vertices,vertices.length)
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  sheet(l+(left&&r?0:.032),z,u-(right&&r?0:.032),z)
  function flank(k,edge){
    if(!r){
      f.box(edge-k*.036,1.467,.362,.072,2.873,.508,material('paint',tint))
      return
    }
    const path=[[edge,z]]
    let a=edge,b=z
    function turn(u,v,foot=true){
      if(k>0)sheet(a,b,u,v)
      else sheet(u,v,a,b)
      path.push([u,v])
      // A plain base still closes the plinth outside the joinery range.
      const x=(a+u)/2,z=(b+v)/2,w=Math.hypot(u-a,v-b)+.009,yaw=Math.atan2(k*(b-v),k*(u-a))
      f.box(x,.298,z,w,.606,.052,{ornament:tint},yaw)
      if(foot)f.obstacle(x,z,w,.052,yaw)
      a=u;b=v
    }
    if(spec.return==='bow'){
      const steps=arcSteps(r,Math.PI/2,.0008)
      // Keep the existing five walking contacts on the same envelope.
      const arc=t=>[edge+k*r*Math.sin(t),z-r*(1-Math.cos(t))]
      for(let j=0;j<5;j++){
        const [x,b]=arc(j*Math.PI/10),[u,v]=arc((j+1)*Math.PI/10)
        f.obstacle((x+u)/2,(b+v)/2,Math.hypot(u-x,v-b)+.009,.052,Math.atan2(k*(b-v),k*(u-x)))
      }
      for(let j=1;j<=steps;j++){
        turn(...arc(j*Math.PI/(2*steps)),false)
      }
    }
    turn(edge+k*r,.153)
    if(k<0)path.reverse()
    const mould=caseMoulding(f)
    mould(tint,path,[[.01,.047],[.129,.047],[.143,.028]])
    mould(tint,path,[[.5,.024],[.53,.078],[.546,.085],[.566,.097],[.588,.097],[.599,.086],
      [.642,.021],[.66,.021],[.666,0]])
    mould('#b79451',path,[[.571,.098],[.583,.098]])
    mould(tint,path,[[2.526,-.034],[2.526,.044],[2.602,.044],[2.602,-.034]])
    mould(tint,path,[[2.504,0],[2.515,.041],[2.533,.065],[2.554,.071],[2.581,.071],[2.611,.035],[2.619,0]])
    mould(tint,path,[[2.811,-.03],[2.823,.044],[2.903,.044]])
    f.box(a,1.486,b,.068,2.87,.081,tint)
  }
  if(left)flank(-1,l)
  if(right)flank(1,u)
  return {centre:(l+u)/2,span:u-l}
}

// A recessed iron light shows the interior between the glazing bars.
// Use the same thin reflection as a shop plate, facing the daylight.
export function clearPane(f,x,y,w,h,tilt=0){
  const {vertices,indices,pose}=nearby(face(f,x,0),'shop glass',plates)
  const p=new T.Vector3(),i=vertices.length/3
  const dy=h*Math.cos(tilt)/2,dz=h*Math.sin(tilt)/2
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]])
    p.set(u*w/2,y+v*dy,-.13+v*dz).applyMatrix4(pose).toArray(vertices,vertices.length)
  indices.push(i,i+1,i+2,i,i+2,i+3)
}

// A bottle wall glints independently of the dark liquor within it.
// Share the existing transmitting batch and wind the rings outwards.
export function bottleGlass(f,x,y,z,profile,steps,{faceted=false}={}){
  const {vertices,indices,pose}=nearby(f,'shop glass',plates)
  const p=new T.Vector3()
  // Cut glass reflects light in planes. Do not share vertices
  // across a longitudinal arris or a horizontal change of bevel.
  if(faceted){
    for(let i=0;i<steps;i++)for(let j=1;j<profile.length;j++){
      const a=vertices.length/3
      for(const [k,l] of [[i,j-1],[i+1,j-1],[i+1,j],[i,j]]){
        const [h,r]=profile[l],angle=k*2*Math.PI/steps
        p.set(x+r*Math.sin(angle),y+h,z+r*Math.cos(angle)).applyMatrix4(pose).toArray(vertices,vertices.length)
      }
      indices.push(a,a+1,a+2,a,a+2,a+3)
    }
    return
  }
  for(const [j,[h,r]] of profile.entries()){
    const start=vertices.length/3
    for(let i=0;i<steps;i++){
      const angle=i*2*Math.PI/steps
      p.set(x+r*Math.sin(angle),y+h,z+r*Math.cos(angle)).applyMatrix4(pose).toArray(vertices,vertices.length)
      if(!j)continue
      const a=start+i,b=start+(i+1)%steps
      indices.push(a-steps,b-steps,a,a,b-steps,b)
    }
  }
}

// A spherical watch crystal seated in the inside rebate. The shallow
// crown has moving reflections and the dial remains behind the glass.
export function crystal(f,{x=0,y,z,radius,sag}){
  const R=(radius**2+sag**2)/(2*sag),a=Math.asin(radius/R)
  const n=arcSteps(radius,2*Math.PI,.0003),rings=arcSteps(R,a,.00025)
  const {vertices,indices,pose}=nearby(f,'shop glass',plates)
  const p=new T.Vector3(),origin=vertices.length/3
  p.set(x,y,z+sag).applyMatrix4(pose).toArray(vertices,vertices.length)
  for(let j=1;j<=rings;j++){
    const angle=j*a/rings,r=R*Math.sin(angle),depth=z+sag-R*(1-Math.cos(angle)),row=vertices.length/3
    for(let i=0;i<n;i++){
      const t=i*2*Math.PI/n,u=row+i,v=row+(i+1)%n
      p.set(x+r*Math.cos(t),y+r*Math.sin(t),depth).applyMatrix4(pose).toArray(vertices,vertices.length)
      if(j===1)indices.push(origin,u,v)
      else indices.push(u-n,u,v,v,v-n,u-n)
    }
  }
}
