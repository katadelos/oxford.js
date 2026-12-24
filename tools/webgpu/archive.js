// The city decoder and the chunk cache both expose one aligned span of
// affine matrices and RGB triples. Keep those bytes unchanged on the GPU.
// Each batch owns a small descriptor. Draw prefixes change firstInstance
// and instanceCount without materialising a new array of transforms.
const words=24
export function archivePages(device,layout,pages){
  const dirty=new Set()
  // A decoded span is owned by one district or fitting chunk. Its
  // instances retire together, so just one disposal listener is needed.
  function release({target}){
    pages.drop(target.archivePoses)
    target.removeEventListener('dispose',release)
  }
  const usage=GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST
  function upload(bytes,mesh){
    mesh.addEventListener('dispose',release)
    // Room and lantern powers follow the unmodified pose span. They
    // share the same binding and lifetime, including after eviction.
    const size=bytes.byteLength+4*(bytes.fixtureCount??0)
    const poses=device.createBuffer({label:'District poses',size,usage})
    device.queue.writeBuffer(poses,0,bytes)
    const data=new Float32Array(words*bytes.batches)
    const batches=device.createBuffer({label:'District batches',size:data.byteLength,usage})
    const group=device.createBindGroup({layout,entries:[
      {binding:2,resource:{buffer:poses}},{binding:3,resource:{buffer:batches}}]})
    const page={buffer:poses,batches,group,data,bits:new Uint32Array(data.buffer),
      slots:new WeakMap(),count:0,start:data.length,end:0,tail:bytes.byteLength/4}
    pages.set(bytes,page)
    return page
  }
  function bind(mesh,kind,flags,coverage){
    const {archivePoses:bytes,instanceMatrix:m,instanceColor:c,matrixWorld:world,material}=mesh
    const page=pages.get(bytes)??upload(bytes,mesh)
    let slot=page.slots.get(mesh)
    if(!slot){
      const fixture=mesh.geometry.attributes.fixture?.array
      slot={index:page.count++,group:page.group,world:world.clone(),fixture:fixture?page.tail:0}
      if(fixture){
        device.queue.writeBuffer(page.buffer,page.tail*4,fixture)
        page.tail+=fixture.length
      }
      page.slots.set(mesh,slot)
    }
    const {data,bits}=page
    const k=slot.index*words
    const tint=material.color,alpha=material.transparent?material.opacity:coverage
    const type=(flags|(m.itemSize===16?32:0)|(c?c.normalized?64:128:0)|(slot.fixture<<8))>>>0
    if(!slot.ready||bits[k+21]!==type||data[k+20]!==Math.fround(kind)||!slot.world.equals(world)||
      data[k+16]!==Math.fround(tint.r)||data[k+17]!==Math.fround(tint.g)||
      data[k+18]!==Math.fround(tint.b)||data[k+19]!==Math.fround(alpha)){
      slot.ready=true
      slot.world.copy(world)
      world.toArray(data,k)
      tint.toArray(data,k+16)
      data[k+19]=alpha
      data[k+20]=kind
      bits[k+21]=type
      bits[k+22]=(m.array.byteOffset-bytes.byteOffset)/4
      bits[k+23]=c?(c.array.byteOffset-bytes.byteOffset)/4:0
      page.start=Math.min(page.start,k)
      page.end=Math.max(page.end,k+words)
      dirty.add(page)
    }
    return slot
  }
  function flush(){
    for(const page of dirty){
      device.queue.writeBuffer(page.batches,page.start*4,page.data,page.start,page.end-page.start)
      page.start=page.data.length
      page.end=0
    }
    dirty.clear()
  }
  return {bind,flush}
}
