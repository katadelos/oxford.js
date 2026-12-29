// A unit can change the reflected colour of the street across from it.
// Reuse the same ordered solids, raster and lantern rays as the city bake.
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const {devNull}=require('node:os')
const {buffer}=require('node:stream/consumers')
const {pipeline}=require('node:stream/promises')
const {gzipSync,gunzipSync}=require('node:zlib')
const path=require('node:path')
const fs=require('node:fs/promises')
const native=path.resolve(__dirname,'../.cache/oxford/world-compiler')
const roomBytes=1025*16

async function run(args,columns){
  const child=spawn(native,args)
  const [[code],out,error]=await Promise.all([once(child,'close'),
    buffer(child.stdout),buffer(child.stderr),pipeline(columns,child.stdin)])
  if(code!==0)throw Error(args[0]+' unit bake failed: '+error)
  return out
}

async function daylight(walls,changed,read,save){
  const grid=gunzipSync(await read('transport.bin'))
  const ids=Buffer.from(new Uint32Array(changed).buffer)
  const rows=await run(['transport','repaint',String(changed.length)],[grid,ids,walls])
  const strips=new Map()
  // A page can straddle a row within a strip, never two strips. Each
  // 9-texel row carries its address in the original published layout.
  for(let i=0;i<rows.length;i+=44){
    const name='light-'+rows.readUInt32LE(i)+'.bin',at=rows.readUInt32LE(i+4)
    let strip=strips.get(name)
    if(!strip){
      strip={data:gunzipSync(await read(name)),dirty:false}
      strips.set(name,strip)
    }
    const pixels=rows.subarray(i+8,i+44)
    if(!pixels.equals(strip.data.subarray(at,at+36))){
      strip.data.set(pixels,at)
      strip.dirty=true
    }
  }
  for(const [name,{data,dirty}] of strips)if(dirty)await save(name,data)
}

async function lanterns(walls,lamps,records,stage,read,save){
  if(!lamps.length)return
  const positions=Buffer.allocUnsafe(4+lamps.length*16)
  positions.writeFloatLE(lamps.length)
  for(let i=0;i<lamps.length;i++)records.copy(positions,4+i*16,i*64,i*64+16)
  const field=await run(['lanterns',devNull,devNull],[positions,walls])
  const name=(stage==='survey'?'compact':'full')+'/lamps.bin'
  let lights
  for(let i=0;i<lamps.length;i++){
    const row=field.subarray(roomBytes+i*48,roomBytes+(i+1)*48)
    if(row.equals(records.subarray(i*64+16,(i+1)*64)))continue
    // The packed map starts with five header words, followed by the
    // room and lamp records. Keep the window and cell lists untouched.
    lights??=gunzipSync(await read(name))
    lights.set(row,20+roomBytes+lamps[i]*48)
  }
  if(lights)await save(name,lights)
}

exports.update=async function update(temp,saved,changes,stage,read){
  const size=saved.readUInt32LE()
  const {units,lamps}=JSON.parse(saved.toString('utf8',4,4+size))
  const offset=4+Math.ceil(size/4)*4
  const records=saved.subarray(offset,offset+lamps.length*64)
  const original=saved.subarray(offset+records.length)
  const changed=[]
  let walls
  for(const {id,walls:next} of changes){
    const unit=units.find(u=>u.id===id)
    if(!unit||next.length!==unit.count*40)return null
    for(let i=0;i<unit.count;i++){
      const slot=unit.indices?unit.indices[i]:unit.first+i
      if(slot<0)return null
      const start=slot*40
      const source=original.subarray(start,start+40)
      const row=next.subarray(40*i,40*i+40)
      if(source.equals(row))continue
      // Changed orientation, position or size can affect the extent of
      // the halo, or the slot count. Reconstruct those dependencies.
      if(!source.subarray(0,28).equals(row.subarray(0,28)))return null
      walls??=Buffer.from(original)
      walls.set(row,start)
      changed.push(slot)
    }
  }
  const packets={}
  if(!changed.length)return packets
  async function save(name,data){
    const file='repaint-'+stage+'-'+path.basename(name)
    await fs.writeFile(path.join(temp,file),gzipSync(data,{level:6,chunkSize:128*1024}))
    packets[name]={file}
  }
  await Promise.all([stage==='survey'&&daylight(walls,changed,read,save),
    lanterns(walls,lamps,records,stage,read,save)])
  return packets
}
