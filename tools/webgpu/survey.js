import {extent,horizon} from '../../src/data/heights.js'
import {bounds} from '../../src/data/wallingfordTerrain.js'
import {surveyGrid,terrainRevision,townTerrain,townReady} from '../../src/landscape/terrain.js'

// Mirror the compiler's packed survey. The address table occupies layer
// zero, followed by the permanent horizon, reusable tiles and detached town.
export function survey(device){
  const {field,size}=surveyGrid()
  const [west,north,step,width,height]=extent
  const [left,top,interval,across,down]=horizon
  const [x,z,spacing,side]=bounds
  const columns=Math.ceil(width/size)
  const slots=new Uint8Array(columns*Math.ceil(height/size))
  const table=new Uint32Array(field.buffer,field.byteOffset,slots.length)
  const town=townTerrain.value.image.data
  const buffer=device.createBuffer({label:'Survey heights',size:field.byteLength+Math.ceil(town.byteLength/4)*4,
    usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST})
  const constants=`
    const origin=vec2f(${west}.,${north}.);
    const surveyStep=${step}.;
    const lastCell=vec2i(${width-1},${height-1});
    const columns=${columns}u;
    const valleyOrigin=vec2f(${left}.,${top}.);
    const interval=${interval}.;
    const valleySize=vec2u(${across},${down});
    const townOrigin=vec2f(${x}.,${z}.);
    const spacing=${spacing}.;
    const townSize=${side}u;
    const townBase=${field.length}u;
  `
  let revision=-1,townUploaded=false
  function update(){
    if(revision===terrainRevision)return
    const queue=device.queue
    if(townReady&&!townUploaded){
      const padded=new Uint8Array(buffer.size-field.byteLength)
      padded.set(town)
      queue.writeBuffer(buffer,field.byteLength,padded)
      townUploaded=true
    }
    if(revision<0)queue.writeBuffer(buffer,0,field)
    for(let i=0;i<slots.length;i++){
      const slot=table[i]&255
      if(revision>=0&&slot&&slots[i]!==slot){
        const offset=slot*size*size
        queue.writeBuffer(buffer,offset*2,field,offset,size*size)
      }
      slots[i]=slot
    }
    if(revision>=0)queue.writeBuffer(buffer,0,table)
    revision=terrainRevision
  }
  return {constants,buffer,update}
}
