import {streetCourse} from './roadCurves.js'
import {panelEnd,pavementPlan,pavementProjection,pavementSections} from './pavementPlan.js'

// A road can share its line with another road. The cutter excludes the
// current line and certain continuations by identity. Likewise a traced
// frontage crossing several stations is cut only once per continuous run.
function streets(roads,paved,special){
  const ids=new Map(),traces=new Map()
  function id(item){
    if(!ids.has(item))ids.set(item,ids.size)
    return ids.get(item)
  }
  function trace(run){
    if(!run)return null
    if(!traces.has(run))traces.set(run,traces.size)
    return traces.get(run)
  }
  const order=[roads.map(id),Array.from(paved,id),special.map(id)]
  const profiles=Array.from(new Set([...roads,...paved,...special]),road=>{
    const [line,width,,sections]=streetCourse(road)
    return [
      id(road[0]),line,width,sections?.map(p=>[p.width,p.left,p.right,p.boundary?.left,p.boundary?.right,
        trace(p.pavements?.left),trace(p.pavements?.right)])
    ]
  })
  const runs=Array.from(traces.keys(),r=>[r.points,r.crossings?.map(id)])
  return new TextEncoder().encode(JSON.stringify([order,profiles,runs]))
}

function boundaries(outlines,blocks,districts){
  let size=1
  for(const line of outlines)size+=1+2*line.length
  const groups=[blocks,...districts]
  for(const rows of groups)size+=1+6*rows.length
  const values=new Float64Array(size)
  let i=0
  values[i++]=outlines.length
  for(const line of outlines){
    values[i++]=line.length
    for(const [x,z] of line){values[i++]=x;values[i++]=z}
  }
  // World and survey coordinates use different transforms. Keep the
  // group boundaries even if an entire row of buildings is screened out.
  for(const rows of groups){
    const start=i++
    for(const [x,z,u,v,c=1,s=0] of rows){
      if(!pavementProjection(u-.23,v-.23))continue
      values[i++]=x;values[i++]=z;values[i++]=u;values[i++]=v;values[i++]=c;values[i++]=s
    }
    values[start]=(i-start-1)/6
  }
  return values.subarray(0,i)
}

// Each call records two independent lists. A projecting sill can trim
// the walking space without changing the course beneath it.
function replay(paved,data,drawingOnly=false){
  let i=0
  function panels(from,to,skip=false){
    const count=data[i++]
    if(!Number.isInteger(count)||count<0||i+5*count>data.length)throw Error('Invalid pavement panels')
    if(skip){
      i+=5*count
      return
    }
    const rows=new Array(count)
    for(let j=0;j<count;j++){
      const start=data[i++],end=data[i++],drop=!!data[i++]
      const left=panelEnd(from,to,start,data[i++]),right=panelEnd(from,to,end,data[i++])
      rows[j]={left,right,start,end,drop}
    }
    return rows
  }
  function between(line,from,to){return {bed:panels(from,to),walk:panels(from,to,drawingOnly)}}
  return {
    section:pavementSections(paved),
    between,
    at(offset,from,to){i=offset;return between(null,from,to)},
    finish(){if(i!==data.length)throw Error('Unused pavement panels')}
  }
}

export async function pavementArchive(path,readPlan,outlines,roads,paved,blocks,districts,special){
  if(readPlan)return replay(paved,new Float64Array(await readPlan(path)),true)
  // Hash the original seven-column fitting buffer separately. No copy
  // into a second city-sized array and no rounding of tilted footprints.
  const inputs=[streets(roads,paved,special),boundaries(outlines,blocks,districts),blocks.fittings]
  const body=new Blob(await Promise.all(inputs.map(data=>crypto.subtle.digest('SHA-256',data))))
  const response=await globalThis.cityRequest(path,body)
  if(response.status===200)return replay(paved,new Float64Array(await response.arrayBuffer()))

  // Only consult the station index after a whole-plan miss. Reuse the
  // existing five-word panels, including independent walking clearances.
  const old=await globalThis.cityRequest(path+'/sections')
  let saved,offsets,reused=0
  if(old.status===200){
    const buffer=await old.arrayBuffer(),length=new DataView(buffer).getUint32(0,true)
    offsets=new Map(JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,length))))
    saved=replay(paved,new Float64Array(buffer.slice(4+length)))
  }
  const data=[],index=[]
  function previous(from,to,trim,search,near){
    const inputs=[...from.edge,...from.front,...to.edge,...to.front,from.span,to.span,trim,search]
    for(const f of near){
      inputs.push(f.winding,+f.boundary,+f.narrow,+!!f.post,+!!f.raised,f.edges.length)
      for(const edge of f.edges)inputs.push(edge.x,edge.z,edge.width??0,+!!edge.road)
    }
    const key=globalThis.packetDigest().update(new Float64Array(inputs)).digest('hex')
    index.push([key,data.length])
    const offset=offsets?.get(key)
    if(offset===undefined)return
    reused++
    return saved.at(offset,from,to)
  }
  const {section,between}=pavementPlan(outlines,roads,paved,blocks,districts,previous)
  function record(panels){
    data.push(panels.length)
    for(const {start,end,left,right,drop} of panels)data.push(start,end,+drop,left.width,right.width)
  }
  return {
    section,
    between(...args){
      const plan=between(...args)
      record(plan.bed)
      record(plan.walk)
      return plan
    },
    async finish(){
      console.log(path,'sections',reused,'reused of',index.length)
      await globalThis.cityRequest(path+'/index',JSON.stringify(index))
      await globalThis.cityRequest(path+'/save',new Float64Array(data))
    }
  }
}
