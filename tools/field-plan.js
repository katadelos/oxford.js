import {fieldSurvey,fieldBatches,planFields} from '../src/landscape/fields.js'
import {fieldMargins} from '../src/landscape/v2/fieldMasks.js'
import {heightAt} from '../src/landscape/terrain.js'

// A plan contains the decisions made before constructing any crown or
// thorn section. Keep survey doubles and insertion order. The latter
// determines competition on either side of a render cell boundary.
function finish(steps){
  for(;;){
    const {value,done}=steps.next()
    if(done)return value
  }
}
// A Blob accepts separate views. Keep long survey columns in chunks so
// appending a sample never copies the preceding miles of boundary.
function column(size=65536){
  const chunks=[]
  let data=new Float64Array(size),n=0
  function push(value){
    if(n===data.length){
      chunks.push(data)
      data=new Float64Array(size)
      n=0
    }
    data[n++]=value
  }
  return {push,get length(){return chunks.length*size+n},parts:()=>[...chunks,data.subarray(0,n)]}
}
function record(clear,tiles){
  const open=column(),blocked=column(4096),heights=column(),rows=column(),types=new Map()
  function type(value){
    if(!types.has(value))types.set(value,types.size)
    return types.get(value)
  }
  function test(a,b){
    // The column records the answer. Both coordinates stay exact.
    const free=clear(a,b),points=free?open:blocked
    points.push(a);points.push(b)
    return free
  }
  function sample(x,z){
    const y=heightAt(x,z)
    heights.push(x);heights.push(z);heights.push(y)
    return y
  }
  function tree(t){
    rows.push(0)
    rows.push(type(t.species))
    rows.push(t.a);rows.push(t.b);rows.push(t.height);rows.push(t.width);rows.push(t.seed)
    tiles.tree(t)
  }
  const treatments=new Map()
  function boundary(run){
    const {management,species,points}=run
    if(!treatments.has(management))treatments.set(management,{management,species})
    rows.push(points.length)
    rows.push(type(treatments.get(management)))
    rows.push(run.height);rows.push(run.width);rows.push(run.brush);rows.push(run.seed)
    rows.push((run.gateStart?1:0)+(run.gateEnd?2:0))
    for(const [a,b] of points){rows.push(a);rows.push(b)}
    tiles.boundary(run)
  }
  function snapshot(grade){
    const header=new TextEncoder().encode(JSON.stringify({types:[...types.keys()],grade}))
    return new Blob([new Uint32Array([header.length,blocked.length,open.length,heights.length]),header,
      new Uint8Array(-header.length&7),...blocked.parts(),...open.parts(),...heights.parts(),...rows.parts()])
  }
  return {test,sample,tree,boundary,snapshot}
}
function restore(buffer,clear,tiles,grade){
  const [size,blocked,open,heights]=new Uint32Array(buffer,0,4),n=blocked+open
  const data=new Float64Array(buffer,16+((size+7)&~7))
  const {types,grade:saved}=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,16,size)))
  // A grade change may be miles from any field. Revisit only the actual
  // soil queries, including those made for stems that did not survive.
  if(saved!==grade)for(let j=n;j<n+heights;j+=3){
    if(heightAt(data[j],data[j+1])!==data[j+2])return false
  }
  // Empty land matters. A newly built wall can cut a line even if neither
  // end of that line moved. Check every queried point before emitting any
  // placement, including the points rejected by neighbouring properties.
  for(let i=0;i<blocked;i+=2)if(clear(data[i],data[i+1]))return false
  for(let i=blocked;i<n;i+=2)if(!clear(data[i],data[i+1]))return false
  let i=n+heights
  while(i<data.length){
    const count=data[i++],type=types[data[i++]]
    if(count===0){
      tiles.tree({species:type,a:data[i++],b:data[i++],height:data[i++],width:data[i++],seed:data[i++]})
    }else{
      const height=data[i++],width=data[i++],brush=data[i++],seed=data[i++],gates=data[i++]
      const points=new Array(count)
      for(let j=0;j<count;j++)points[j]=[data[i++],data[i++]]
      tiles.boundary({management:type.management,species:type.species,height,width,brush,seed,
        gateStart:!!(gates&1),gateEnd:!!(gates&2),points})
    }
  }
  return true
}

export async function compileFields(scene,western,streets,clear,grade,post,drawFields){
  const sheets=fieldSurvey(western),tiles=fieldBatches(),corridors=fieldMargins(streets)
  const path=western?'/west-fields':'/fields'
  const [response,key]=await Promise.all([post(path,JSON.stringify(corridors)),grade])
  const signature=JSON.stringify(key)
  if(response.status===200&&restore(await response.arrayBuffer(),clear,tiles,signature)){
    console.log('Reused planting plan',path)
  }else{
    const writer=record(clear,tiles)
    finish(planFields(western,corridors,writer.test,sheets,writer,writer.sample))
    await post(path+'/save',writer.snapshot(signature))
  }
  finish(drawFields(scene,tiles,sheets))
}
