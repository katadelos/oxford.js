// Frame the gzip stream so WebKit can bind a street while later streets
// are in flight. Charge the tile budget for the decoded GPU buffers.
const encoder=new TextEncoder()
export const packets=[]
const padding=Array.from({length:8},(_,n)=>new Uint8Array(n))
let parts=[]
export let bytes=0,decoded=0
export function charge(length){decoded+=length}
export function resetPacket(){packets.length=decoded=0}
export function store(array){
  const offset=bytes
  parts.push(array)
  const pad=(-array.byteLength)&7
  if(pad)parts.push(padding[pad])
  bytes+=array.byteLength+pad
  return [array.constructor.name,offset,array.length]
}
export function emit(record,unbudgeted=0,commands,columns){
  const json=encoder.encode(JSON.stringify(record))
  decoded+=8+(record.packed?.size??bytes)+json.length-unbudgeted
  if(commands?.length||columns){
    const header=new Uint32Array([bytes|0x80000000,json.length,commands.length/3,
      columns?.length??0,record.packed?.offset??bytes,...commands])
    packets.push(header,...parts)
    if(columns)packets.push(columns)
    packets.push(json)
    commands.length=0
  }else packets.push(new Uint32Array([bytes,json.length]),...parts,json)
  parts=[]
  bytes=0
}
// Compress archives on the host while the next districts are assembled.
// Bound outstanding uploads so a slow disk cannot retain the entire city.
export function post(path,body){
  return globalThis.cityRequest(path,body)
}
// Carry many small door, planting and collision pages in one request.
// Each file keeps its own identity and compression stream on the host.
const pending=new Set(),files=[]
let queued=0
async function sendFiles(){
  if(!files.length)return
  const task=post('/city/packets',files.splice(0))
  queued=0
  pending.add(task)
  task.then(()=>pending.delete(task),()=>{})
  if(pending.size>=(globalThis.reliefWorkers>3?6:4))await Promise.race(pending)
}
export async function write(name,info){
  // Snapshot mutable columns once. Each complete file owns its buffer,
  // which can move to the host without copying or retaining a whole batch.
  const data=new Uint8Array(packets.reduce((n,part)=>n+part.byteLength,0))
  let offset=0
  for(const part of packets){
    data.set(new Uint8Array(part.buffer,part.byteOffset,part.byteLength),offset)
    offset+=part.byteLength
  }
  resetPacket()
  files.push([String(name),data,info])
  queued+=data.length
  if(files.length>=64||queued>=4*1024*1024)await sendFiles()
}

export async function finishWrites(){
  await sendFiles()
  await Promise.all(pending)
}
