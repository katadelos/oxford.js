// Run the same survey and CPU texture painter in a checkout or projected worker.
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'

const root=pathToFileURL(process.cwd()+'/')
registerHooks({resolve(id,context,next){
  return next(id==='three'?new URL('lib/three.module.min.js',root).href:id,context)
}})
const {bounds,at,outlines}=JSON.parse(process.argv[2])
const {groundFinishes,channelAt,materials}=await import(new URL('tools/ground-finishes.js',root))
const {installOutlines,outlineCount}=await import(new URL('src/survey/plan.js',root))
if(outlines){
  // The first city-packets frame contains the counted plot corners.
  const bytes=gunzipSync(readFileSync(outlines))
  const start=8+bytes.readUInt32LE()
  const {sizes,vertices}=JSON.parse(bytes.toString('utf8',start,start+bytes.readUInt32LE(4)))
  const view=(Type,[,offset,n])=>new Type(bytes.buffer,bytes.byteOffset+8+offset,n)
  installOutlines(view(Float64Array,vertices),view(Uint32Array,sizes))
}
const result=groundFinishes(bounds)
result.outlines=outlineCount()
if(at){
  const {roadOwner}=await import(new URL('src/landscape/roadPlan.js',root))
  const {grid,world}=await import(new URL('src/survey/southRoads.js',root))
  const {paintLanes}=await import(new URL('src/landscape/v2/lanes.js',root))
  const [x,z]=world(...at),owner=roadOwner(x,z)
  const data=new Uint8Array(512*512*8)
  // Show the centre used by each lattice. At a boundary it can belong
  // to a different face from the precise point between two texels.
  const texture=[.5,2].map(step=>{
    const stride=64*step,u=Math.round(x/stride)*stride,v=Math.round(z/stride)*stride
    paintLanes(data,u,v,step)
    const i=Math.floor((x-u)/step),j=Math.floor((z-v)/step),k=4*((256+j)*512+256+i)
    const centre=grid(u+(i+.5)*step,v+(j+.5)*step)
    const finish=data[k]>(step===2?110:20)?materials[data[k+1]]:null
    return {step,centre,profile:data[k],finish,channel:data[k+1],course:data[k+2]}
  })
  const roadFinish=materials[channelAt(owner,x,z)]??owner?.stone??null
  result.point={at,roadFinish,street:owner?.index,texture}
}
console.log(JSON.stringify(result))
