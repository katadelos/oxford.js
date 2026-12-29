import {fieldSurvey,fieldBatches,planFields} from '../src/landscape/fields.js'
import {fieldMargins} from '../src/landscape/v2/fieldMasks.js'
import {heightAt} from '../src/landscape/terrain.js'
import {clearSites,freeYards,siteBlocks,yardBlocks,southBlocks} from '../src/world/obstacles.js'
import {osneyWalk,eastStreet} from '../src/districts/west/osneyStreets.js'
import {clearSouth} from '../src/survey/southGround.js'
import {cherwellDecks} from '../src/districts/east/magdalenLevels.js'
import {plainCrossings} from '../src/districts/east/plainWestLevels.js'
import {rectangles} from './survey-columns.js'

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
    // A reader with the identical survey can stop after the placements.
    // Keep the original queries available for a later change of site.
    const header=new TextEncoder().encode(JSON.stringify({types:[...types.keys()],grade,
      blocked:blocked.length,open:open.length,heights:heights.length}))
    const pad=-header.length&7,end=8+header.length+pad+rows.length*8
    return new Blob([new Uint32Array([end,header.length]),header,new Uint8Array(pad),
      ...rows.parts(),...blocked.parts(),...open.parts(),...heights.parts()])
  }
  return {test,sample,tree,boundary,snapshot}
}
function matches(data,{blocked,open,heights,grade:saved},clear,grade){
  const n=blocked+open
  if(data.length!==n+heights)throw Error('Incomplete field queries')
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
  return true
}
function place(buffer,tiles){
  const [end,size]=new Uint32Array(buffer,0,2),start=8+((size+7)&~7)
  const header=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,8,size)))
  const {types}=header,data=new Float64Array(buffer,start,(end-start)/8)
  let i=0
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
}

// These are the changing inputs of clear() below. Keep them separate
// from the corridors and planting rules: when only a wall moves we can
// still check its effect against the exact surveyed query points.
async function siteInputs(plots,grade){
  const columns=[siteBlocks,yardBlocks,southBlocks].map(rectangles)
  if(plots.index.cells)columns.push(plots.index.cells)
  const state=JSON.stringify([grade,eastStreet[0],cherwellDecks,plainCrossings])
  const parts=await Promise.all(columns.map(c=>crypto.subtle.digest('SHA-256',c)))
  return new Blob([...parts,state])
}
async function resolveFields(path,western,streets,plots,grade,post,sheets,tiles){
  const clear=(a,b)=>freeYards(a,b)&&!plots.inPlot(a,b)&&!osneyWalk(a,b)&&clearSites(a,b)&&clearSouth(a,b)
  const corridors=fieldMargins(streets)
  const signature=JSON.stringify(await grade)
  const site=await siteInputs(plots,signature)
  const response=await post(path,new Blob([new Uint32Array([site.size]),site,JSON.stringify(corridors)]))
  if(response.status===200){
    const buffer=await response.arrayBuffer()
    const [end,size]=new Uint32Array(buffer,0,2)
    // An unchanged site already has a published placement prefix. A
    // changed site must pass every query before the drawing stage sees it.
    if(buffer.byteLength===end)return place(buffer,tiles)
    const header=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,8,size)))
    if(matches(new Float64Array(buffer,end),header,clear,signature)){
      await post(path+'/accept')
      return place(buffer,tiles)
    }
  }
  const writer=record(clear,tiles)
  finish(planFields(western,corridors,writer.test,sheets,writer,writer.sample))
  await post(path+'/save',writer.snapshot(signature))
}
export async function compileFields(scene,western,streets,plots,grade,post,drawFields,readPlan){
  const sheets=fieldSurvey(western),tiles=fieldBatches()
  const path=western?'/west-fields':'/fields'
  if(readPlan)place(await readPlan(path),tiles)
  else await resolveFields(path,western,streets,plots,grade,post,sheets,tiles)
  finish(drawFields(scene,tiles,sheets))
}
