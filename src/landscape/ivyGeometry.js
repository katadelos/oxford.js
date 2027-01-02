import * as T from 'three'
import {normalField} from '../core/normalField.js'
import {random} from './v2/random.js'

// A batch can turn a corner. Retain each wall frame, including its
// homogeneous scale, and the original five measurements per patch.
export function addIvy(batch,pose,patches){
  batch.values.push(...pose.elements,patches.length)
  for(const [x,y,z,w,h] of patches){
    batch.values.push(x,y,z,w,h)
    batch.count+=Math.ceil(w/.091)*Math.ceil(h/.115)
  }
}

// Each shoot has nine vertices and eight triangles. Write directly to
// the final columns in the same order in the workshop and the street.
export function ivyGeometry(values,count){
  const vertices=new Float32Array(count*27),colours=new Float32Array(count*27)
  const uv=new Float32Array(count*18),normals=new Float32Array(vertices.length)
  const indices=new (count*9>65535?Uint32Array:Uint16Array)(count*24)
  const pose=new T.Matrix4(),point=new T.Vector3(),tint=new T.Color()
  const tints=[new T.Color(0x668540),new T.Color(0x4e703b)]
  let shoot=0,index=0
  function patch(x,y,z,w,h){
    const side=Math.sign(z)||1,n=Math.ceil(w/.091),rows=Math.ceil(h/.115)
    const rand=random(Math.round(1e4*x+173*y+91*h))
    for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
      const u=2*(i+.5)/n-1,v=2*(j+.5)/rows-1
      // Let a few branch ends out beyond the dense heart of the patch.
      const tip=rows>2&&(j===0||j===rows-1)&&rand()<.37
      const a=(rand()-.5)*1.34+(j===0&&rows>1||rand()<.23?Math.PI:0)
      const dx=Math.cos(a),dy=Math.sin(a)
      const width=Math.min(w,.168+.045*rand()),length=(.356+.093*rand())*(1-.14*Math.abs(u))
      const cx=x+u*w+.09*(rand()-.5)+.044*Math.sin(7*v+3*u)
      const cy=y+v*h*(1-.39*u*u)+.122*(rand()-.5)+(tip?.132*v:0)
      const bow=.037+.049*rand(),lean=.048*(rand()-.5)
      const base=shoot*9
      let pos=base*3,tex=base*2
      tint.copy(tints[+(rand()>=.33)]).multiplyScalar(.83+.14*v+.42*rand())
      for(let t=0;t<=1;t+=.5)for(let s=-1;s<=1;s++){
        const across=s*width,along=(t-.44)*length
        const depth=.007+Math.max(0,bow*(1-.44*s*s)+lean*s)*t*(3.24-2.4*t)
        point.set(cx+dx*across-dy*along,cy+dy*across+dx*along,
          z+side*depth).applyMatrix4(pose).toArray(vertices,pos)
        const shade=.54+.66*t
        colours[pos++]=tint.r*shade
        colours[pos++]=tint.g*shade
        colours[pos++]=tint.b*shade
        uv[tex++]=((shoot&1)+.5*(1+(shoot&4?-s:s)))*.5
        uv[tex++]=((shoot>>1&1)+t)*.5
      }
      for(let q=0;q<4;q++){
        const k=base+q+(q>>1)
        indices[index++]=k;indices[index++]=k+1;indices[index++]=k+4
        indices[index++]=k;indices[index++]=k+4;indices[index++]=k+3
      }
      shoot++
    }
  }
  for(let i=0;i<values.length;){
    pose.fromArray(values,i)
    const n=values[i+16]
    i+=17
    for(let j=0;j<n;j++,i+=5)patch(values[i],values[i+1],values[i+2],values[i+3],values[i+4])
  }
  if(shoot!==count)throw Error('Inconsistent ivy patch')
  normalField(vertices,indices,normals)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(vertices,3))
  geometry.setAttribute('color',new T.BufferAttribute(colours,3))
  geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
  geometry.setAttribute('normal',new T.BufferAttribute(normals,3))
  geometry.setIndex(new T.BufferAttribute(indices,1))
  if(import.meta.worldCompiler)geometry.userData.ivy={values,count}
  return geometry
}
