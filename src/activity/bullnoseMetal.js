import * as T from 'three'
import {indexedSurface} from '../core/indexedSurface.js'

export const pi=Math.PI,tau=2*pi,both=[-1,1]
export const sky='#abcdd7',enamel='#c1dfe4',lip='#d7ebef',shade='#688491',
  brass='#e5b968',gold='#ffdc92',patina='#a17434',iron='#292827',steel='#a19d91',
  tar='#171718',rubber='#222022',hide='#271f1b',cloth='#201e21',welting='#393431',
  ash='#ba743a',oak='#803d1a',silver='#deded6',glass='#a7ced4'
export const row=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
export const axis={x:[1,0,0],y:[0,1,0],z:[0,0,1]}
export const arc=(n,fn)=>Array.from({length:n},(_,i)=>fn(tau*i/n,i))
const vec=p=>new T.Vector3(...p)
const different=(p,q)=>p[0]!==q[0]||p[1]!==q[1]||p[2]!==q[2]

const finishes=new Map()
function surface(colour){
  // Separate polished brass (20) and coach enamel (21) from the
  // weathered iron, door furniture and painted timber in the street.
  const id=colour===brass||colour===gold?20:colour===patina?5:[iron,steel,silver].includes(colour)?3:
    [sky,enamel,lip,shade].includes(colour)?21:colour===glass?12:0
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

// One indexed shell per finish on each independently moving part.
// Keep the rolled edges continuous, duplicating only at a sharp crease.
// A fourth ordinate darkens the beds of grooves and the insides of folds.
export function coachbuilder(group){
  const batches=new Map(),tint=new T.Color()
  function sheet(colour,rings,closed=false,loop=false){
    const material=surface(colour)
    if(!batches.has(material))batches.set(material,{vertices:[],colours:[],indices:[]})
    const {vertices,colours,indices}=batches.get(material)
    const base=vertices.length/3,n=rings[0].length,m=rings.length
    tint.set(colour)
    for(let i=0;i<m;i++){
      for(let j=0;j<n;j++){
        const [x,y,z,f=1]=rings[i][j]
        vertices.push(x,y,z)
        colours.push(f*tint.r,f*tint.g,f*tint.b)
        if(j===n-1&&!closed||i===m-1&&!loop)continue
        const a=base+i*n+j,b=base+(i+1)%m*n+j,d=j===n-1?1-n:1
        // Turned caps converge at the axis. Keep just the fan there.
        if(different(rings[i][j],rings[i][j+d]))indices.push(a,a+d,b)
        if(different(rings[(i+1)%m][j],rings[(i+1)%m][j+d]))indices.push(b,a+d,b+d)
      }
    }
  }
  function turn(c,dir,colour,section,n=24){
    const w=vec(dir).normalize()
    const u=vec(Math.abs(w.y)>.9?axis.x:axis.y).cross(w).normalize()
    const v=w.clone().cross(u)
    sheet(colour,section.map(([h,r,f])=>arc(n,a=>{
      const x=r*Math.cos(a),y=r*Math.sin(a)
      return [c[0]+u.x*x+v.x*y+w.x*h,c[1]+u.y*x+v.y*y+w.y*h,c[2]+u.z*x+v.z*y+w.z*h,f]
    })),true)
  }
  function bar(c,d,r,colour,n=10){
    const t=vec(d).sub(vec(c)),h=t.length()
    turn(c,t.toArray(),colour,[[0,0],[0,r],[h,r],[h,0]],n)
  }
  function ball(c,r,colour,n=12){
    turn(c,axis.y,colour,row(Math.max(6,n>>1),u=>[-r*Math.cos(pi*u),r*Math.sin(pi*u)]),n)
  }
  function ring(c,normal,r,t,colour,n=32,minor=8){
    turn(c,normal,colour,row(minor,u=>[t*Math.sin(u*tau),r+t*Math.cos(u*tau)]),n)
  }
  function pipe(path,r,colour,n=8,m=path.length*3,loop=false){
    const curve=new T.CatmullRomCurve3(path.map(vec),loop)
    const {normals,binormals}=curve.computeFrenetFrames(m,loop)
    const points=curve.getSpacedPoints(m)
    if(loop)points.pop()
    sheet(colour,points.map((p,i)=>arc(n,a=>p.clone()
      .addScaledVector(normals[i],r*Math.cos(a))
      .addScaledVector(binormals[i],r*Math.sin(a)).toArray())),true,loop)
  }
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
      g.setAttribute('color',new T.Float32BufferAttribute(colours,3))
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
  return {turn,bar,ball,ring,pipe,box,sheet,slab,finish}
}
