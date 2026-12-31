import * as T from 'three'
import {body,vertices,joints,frames,distant,near} from './catData.js'

// Both cuts come from the same Grab3D skin. A shared prefix retains
// the very same colours, fur normals and four joint influences across cuts.
async function decode(){
  const bytes=await fetch('data:application/gzip;base64,'+body)
  const buffer=await new Response(bytes.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  let at=0
  function take(Type,n){
    const data=new Type(buffer,at,n)
    at+=data.byteLength
    return data
  }
  const stride=joints*12
  const keys=Float32Array.from(take(Int16Array,(frames[0]+frames[1])*stride),v=>v/16000)
  const rest=Float32Array.from(take(Int16Array,vertices*3),v=>v/30000)
  const rgb=take(Uint8Array,vertices*3)
  const normals=Float32Array.from(take(Int8Array,vertices*3),v=>v/127)
  const bone=take(Uint8Array,vertices*4)
  const weight=take(Uint8Array,vertices*4)
  const faces=new Uint16Array(buffer,at)
  function cut(count,index){
    for(let i=1;i<index.length;i++)index[i]+=index[i-1]
    return {count,index:new T.BufferAttribute(index,1)}
  }
  return {stride,keys,rest,normals,bone,weight,rgb,
    close:cut(vertices,faces.subarray(0,near)),far:cut(distant,faces.subarray(near))}
}

const skin=await decode()
const {stride,keys,rest,normals,bone,weight,rgb}=skin

export function coatMaterial(){
  const m=new T.MeshLambertMaterial({vertexColors:true})
  m.defines={ACTOR:1,SADDLERY:1}
  return m
}
export function catBody(close){
  const {count,index}=close?skin.close:skin.far
  const g=new T.BufferGeometry()
  const binding=new Uint8Array(count*4)
  for(let i=0;i<count;i++)binding[i*4+3]=33
  g.setAttribute('binding',new T.BufferAttribute(binding,4))
  g.setIndex(index)
  g.boundingSphere=new T.Sphere(new T.Vector3(0,.2,0),.59)
  function field(key){
    const data=new T.BufferAttribute(new Float32Array(3*count),3).setUsage(T.DynamicDrawUsage)
    g.setAttribute(key,data)
    return data
  }
  const position=field('position'),normal=field('normal'),colour=field('color')
  let current
  function paint(coat){
    if(coat===current)return
    current=coat
    // Bake the disconnected source UV islands into the vertices before
    // reducing the coat. Preserve white bib and socks across all tints.
    const c=new T.Color()
    for(let i=0;i<count*3;i+=3){
      c.setRGB(rgb[i]/255,rgb[i+1]/255,rgb[i+2]/255,T.SRGBColorSpace)
      const pale=T.MathUtils.smoothstep(Math.min(rgb[i],rgb[i+1],rgb[i+2]),139,214)
      c.toArray(colour.array,i)
      for(let k=0;k<3;k++)colour.array[i+k]*=T.MathUtils.lerp(coat[k],1,pale)
    }
    colour.needsUpdate=true
  }

  const matrices=new Float32Array(stride)
  function pose(walking,phase){
    const countKeys=frames[+walking],start=walking?frames[0]:0
    const row=(phase-Math.floor(phase))*countKeys,frame=Math.floor(row)
    const a=(start+frame)*stride,b=(start+(frame+1)%countKeys)*stride,t=row-frame
    for(let j=0;j<stride;j++)matrices[j]=keys[a+j]+t*(keys[b+j]-keys[a+j])
    const p=position.array,n=normal.array
    for(let i=0,j=0,k=0;i<count;i++,j+=3,k+=4){
      const x=rest[j],y=rest[j+1],z=rest[j+2]
      const u=normals[j],v=normals[j+1],w=normals[j+2]
      const total=weight[k]+weight[k+1]+weight[k+2]+weight[k+3]
      for(let r=0;r<3;r++){
        let dx=0,dy=0,dz=0,offset=0
        for(let h=k;h<k+4;h++){
          if(!weight[h])continue
          const q=weight[h]/total,o=bone[h]*12+4*r
          dx+=q*matrices[o];dy+=q*matrices[o+1];dz+=q*matrices[o+2];offset+=q*matrices[o+3]
        }
        p[j+r]=.58*(x*dx+y*dy+z*dz+offset-(r===2?.14:0))
        n[j+r]=u*dx+v*dy+w*dz
      }
    }
    position.needsUpdate=normal.needsUpdate=true
  }
  return {geometry:g,pose,paint}
}
