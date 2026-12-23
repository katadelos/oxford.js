import {BufferGeometry,Float32BufferAttribute,Mesh,MeshLambertMaterial,Color,DoubleSide} from 'three'
import {heightAt} from '../landscape/terrain.js'
import {world} from './southRoads.js'

const mix=([x,z],[a,b],t)=>[x+(a-x)*t,z+(b-z)*t]
const distance=([x,z],[a,b])=>Math.hypot(x-a,z-b)

// A ruled surface between the surveyed edges. Keep the bed joints
// continuous through a change of width and stagger the cross joints.
export function paveFrontage(paving,run,palette,index){
  const vertices=[],colours=[],indices=[]
  function face(points,colour){
    const start=vertices.length/3
    for(const p of points){
      vertices.push(...p)
      colours.push(colour.r,colour.g,colour.b)
    }
    indices.push(start,start+1,start+2,start,start+2,start+3)
  }
  function stone(a,b,c,d,h,tint){
    const colour=new Color(tint),outline=[a,b,c,d]
    const top=outline.map(([x,z])=>[x,heightAt(x,z)+h,z])
    if((b[0]-a[0])*(d[1]-a[1])>(b[1]-a[1])*(d[0]-a[0]))top.reverse()
    face(top,colour)
    const bottom=top.map(([x,y,z])=>[x,y-h-.016,z])
    colour.multiplyScalar(.78)
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      face([top[j],top[i],bottom[i],bottom[j]],colour)
    }
  }
  const sections=run.points.map(([wall,edge])=>{
    const a=world(...wall),b=world(...edge)
    return {wall:a,edge:b,back:mix(b,a,.19/distance(a,b))}
  })
  const walk=[]
  for(const [i,{wall:a,back:b,edge:e}] of sections.entries()){
    walk.push(mix(a,b,.52))
    if(!i)continue
    const {wall:c,back:d,edge:g}=sections[i-1]
    const span=distance(d,b),depth=(distance(c,d)+distance(a,b))/2
    const rows=Math.max(1,Math.round(depth/.87))
    // A recessed bed keeps the setts out of the narrow open joints.
    const bed=[d,b,a,c].map(([x,z])=>[x,heightAt(x,z)+.062,z])
    face(bed,new Color('#928975'))
    function row(p,q,r,s,n,offset,y,tint){
      const at=t=>[mix(p,q,t),mix(r,s,t)]
      const gap=.006/Math.max(distance(p,q),distance(r,s))
      for(let j=0;j<n+offset;j++){
        const lo=Math.max(0,(j-offset)/n),hi=Math.min(1,(j+1-offset)/n)
        const [l,u]=at(lo+gap),[v,w]=at(hi-gap)
        stone(l,v,w,u,y,tint(j))
      }
    }
    row(g,e,d,b,Math.max(1,Math.round(span/1.01)),0,.12,()=>'#c6bba4')
    for(let j=0;j<rows;j++){
      const t=j/rows,u=(j+1)/rows
      const p=mix(d,c,t),q=mix(b,a,t),r=mix(d,c,u),s=mix(b,a,u)
      const count=Math.max(1,Math.round((distance(p,q)+distance(r,s))/2.25))
      row(p,q,r,s,count,j%2*.5,.09,k=>palette[(i*7+j*3+k)%palette.length])
    }
    // The walking and archive indexes store rectangles. Slice each
    // trapezium parallel to its kerb. Include the full extent of the
    // mitre at both ends of a slice so the next run has no step down.
    const dx=(b[0]-d[0])/span,dz=(b[1]-d[1])/span
    const polygon=[d,b,a,c].map(([x,z])=>[(x-d[0])*dx+(z-d[1])*dz,(z-d[1])*dx-(x-d[0])*dz])
    const stops=[...new Set(polygon.map(p=>p[0]))].sort((x,y)=>x-y)
    for(let j=1;j<stops.length;j++){
      const length=stops[j]-stops[j-1],n=Math.ceil(length/.19)
      if(length<.001)continue
      for(let k=0;k<n;k++){
        const x=stops[j-1]+length*(k+.5)/n
        let lo=Infinity,hi=-Infinity
        for(let m=0;m<4;m++){
          const [u,v]=polygon[m],[r,s]=polygon[(m+1)%4]
          if((u>x)===(r>x))continue
          const slope=(s-v)/(r-u),z=v+(x-u)*slope
          const reach=Math.abs(slope)*length/(2*n)
          lo=Math.min(lo,z-reach)
          hi=Math.max(hi,z+reach)
        }
        const z=(lo+hi)/2
        if(hi-lo>.01)index(d[0]+x*dx-z*dz,d[1]+x*dz+z*dx,dx,-dz,length/n,hi-lo)
      }
    }
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(vertices,3))
  geometry.setAttribute('color',new Float32BufferAttribute(colours,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const mesh=new Mesh(geometry,new MeshLambertMaterial({vertexColors:true,side:DoubleSide}))
  mesh.receiveShadow=true
  paving.add(mesh)
  const distances=[0]
  for(let i=1;i<walk.length;i++)distances.push(distances[i-1]+distance(walk[i-1],walk[i]))
  return fraction=>{
    const at=fraction*distances.at(-1)
    let i=1
    while(i<walk.length-1&&distances[i]<at)i++
    return mix(walk[i-1],walk[i],(at-distances[i-1])/(distances[i]-distances[i-1]))
  }
}
