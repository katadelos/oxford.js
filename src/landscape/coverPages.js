import {pageReader} from './pageReader.js'
import {groundRuns} from './groundRuns.js'

// Keep exact colour, clipping and height data together. A transfer in
// progress belongs to this directory even during a Windrush upgrade.
export function coverPages(sheet,view,regional,dress,overview){
  const {side,stack}=sheet,area=side*side
  function unpack(record,read){
    const pixels=read(record.pixels).slice()
    const heights=dress(pixels,read(record.growth))
    return groundRuns(record,ref=>ref===record.pixels?pixels:ref===record.growth?heights:read(ref))
  }
  const header=unpack(sheet.data,view)
  const pages=[],groups=new Map(),resident=new Set()
  for(const [key,ids] of sheet.directory){
    const group={key,ids}
    groups.set(key,group)
    ids.forEach((id,i)=>{pages[id]={group,start:i*area}})
  }
  let revision=0,last,visible=new Set(),pinned=new Set()
  const queue=[]
  let busy=0
  function evict(){
    for(const group of resident){
      if(resident.size<=24)break
      if(visible.has(group)||pinned.has(group))continue
      group.data=null
      resident.delete(group)
    }
  }
  async function load(group){
    try{
      const {cover,view}=await pageReader((regional?'west-cover-':'cover-')+group.key)
      if(cover.length!==group.ids.length*area)throw Error('Wrong cover extent')
      group.data=unpack(cover,view)
      resident.add(group)
      revision++
      group.pending.resolve()
    }catch(error){
      group.pending.reject(error)
      group.retry=performance.now()+2000
      last=undefined
    }finally{
      group.pending=null
      busy--
      evict()
      pump()
    }
  }
  function pump(){
    while(busy<4&&queue.length){
      const group=queue.shift()
      if(!visible.has(group)&&!pinned.has(group)){
        group.pending.resolve()
        group.pending=null
        continue
      }
      busy++
      load(group)
    }
  }
  function request(a,b,reserve=false){
    // WebGL wraps a 5x5 window of four-page blocks. Native uses its
    // inner six pages. Start the next transfer one block in advance.
    const x=Math.floor(a/4),z=Math.floor(b/4),token=x+65536*z
    if(!reserve&&last===token)return
    if(!reserve)last=token
    const needed=new Set(),waits=[]
    if(reserve)pinned=needed
    else visible=needed
    let retry=false
    for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
      if(reserve&&(Math.abs(i)>1||Math.abs(j)>1))continue
      const key=Math.floor((x+i)/2)+65536*Math.floor((z+j)/2)
      const group=groups.get(key)
      if(!group||needed.has(group))continue
      needed.add(group)
      if(group.data)continue
      if(!reserve&&group.retry>performance.now()){retry=true;continue}
      if(!group.pending){
        group.pending=Promise.withResolvers()
        group.pending.promise.catch(e=>console.warn('Ground page unavailable',e))
        queue.push(group)
      }
      if(reserve)waits.push(group.pending.promise)
    }
    if(retry)last=undefined
    queue.sort((a,b)=>Number(pinned.has(b))-Number(pinned.has(a)))
    evict()
    pump()
    if(waits.length)return Promise.all(waits)
  }
  return {request,overview,get revision(){return revision},
    ready:id=>!!pages[id]?.group.data,
    height(offset){
      const page=pages[Math.floor(offset/area)]
      return page?.group.data?.height(page.start+offset%area)??255
    },
    copy(pixels,target,from,count,heights){
      if(from<stack*area)return header.copy(pixels,target,from,count,heights)
      const page=pages[Math.floor(from/area)]
      if(page?.group.data)return page.group.data.copy(pixels,target,page.start+from%area,count,heights)
      pixels.fill(0,target,target+count)
      heights?.fill(255,target,target+count)
    }
  }
}
