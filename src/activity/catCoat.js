import * as T from 'three'
import {body,vertices,joints,frames,distant,near} from './catData.js'
import {Kind,Unit} from '../engine/simulation/protocol.js'

// Both cuts come from the same Grab3D skin. A shared prefix retains
// the very same colours, fur normals and four joint influences across cuts.
function channels(buffer,at,count,prefix){
  function take(Type,width,head,divisor){
    const data=new Type(buffer,at,count*width)
    at+=data.byteLength
    if(!head&&!divisor)return data
    const start=head?.length??0
    const values=divisor?new Float32Array(start+data.length):new Uint8Array(start+data.length)
    if(head)values.set(head)
    if(divisor)for(let i=0;i<data.length;i++)values[start+i]=data[i]/divisor
    else values.set(data,start)
    return values
  }
  const rest=take(Int16Array,3,prefix?.rest,30000)
  const rgb=take(Uint8Array,3,prefix?.rgb)
  const normals=take(Int8Array,3,prefix?.normals,127)
  const bone=take(Uint8Array,4,prefix?.bone)
  const weight=take(Uint8Array,4,prefix?.weight)
  return {rest,rgb,normals,bone,weight,faces:new Uint16Array(buffer,at)}
}
function cut(count,channels,index){
  for(let i=1;i<index.length;i++)index[i]+=index[i-1]
  return {count,...channels,index:new T.BufferAttribute(index,1)}
}
const stride=joints*12
async function decode(){
  const bytes=await fetch('data:application/gzip;base64,'+body)
  const buffer=await new Response(bytes.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const poses=new Int16Array(buffer,0,(frames[0]+frames[1])*stride)
  const keys=Float32Array.from(poses,v=>v/16000)
  const data=channels(buffer,poses.byteLength,import.meta.hosted?distant:vertices)
  const {faces}=data
  return {keys,close:import.meta.hosted?null:cut(vertices,data,faces.subarray(0,near)),
    far:cut(distant,data,import.meta.hosted?faces:faces.subarray(near))}
}

const skin=await decode()
const {keys}=skin
let preparing
function acquire(){
  return preparing??=document.getElementById('terrain').payload('cat-close.bin').then(bytes=>{
    const data=channels(bytes.buffer,bytes.byteOffset,vertices-distant,skin.far)
    if(data.faces.length!==near)throw Error('Incomplete cat coat')
    skin.close=cut(vertices,data,data.faces)
  })
}
// Direct arrivals can bypass the normal approach. Include enough of the
// cat's short patrol to cover movement before the first picture.
const landing=16*Unit.MM
export function prepareCats(frame,x,z){
  if(skin.close||!frame)return
  const {signed,offset,count,stride}=frame
  for(let i=0;i<count*stride;i+=stride){
    if(signed[i+offset.kind]!==Kind.CAT)continue
    const dx=signed[i+offset.x]-x*Unit.MM,dz=signed[i+offset.z]-z*Unit.MM
    if(dx*dx+dz*dz<landing*landing)return acquire()
  }
}
export function prepareCatVisit(simulation,x,z){
  if(skin.close)return
  return simulation.sample({x:Math.round(x*Unit.MM),z:Math.round(z*Unit.MM),radius:landing})
    .then(frame=>prepareCats(frame,x,z))
}
export function catDetail(distanceSquared){
  if(!skin.close&&!preparing&&distanceSquared<32*32)acquire().catch(document.getElementById('loading').failed)
  return !!skin.close&&distanceSquared<64
}

export function coatMaterial(){
  const m=new T.MeshLambertMaterial({vertexColors:true})
  m.defines={ACTOR:1,SADDLERY:1}
  return m
}
export function catBody(close){
  const {count,index,rest,normals,bone,weight,rgb}=close?skin.close:skin.far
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
