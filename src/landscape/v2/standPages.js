import {grid} from '../../survey/southRoads.js'
import {streamHabitat} from './habitat.js'
import {pageReader} from '../pageReader.js'
import {restoreRows} from '../pageColumns.js'
import {restoreHabitat,standSpan as size} from './groundRegion.js'

let active,landing

export function streamStands(x,z,reserve=false){
  const at=grid(x,z)
  if(reserve)landing=at
  const soil=streamHabitat(...at,reserve),stands=active?.(...at,reserve)
  return soil&&stands?Promise.all([soil,stands]):soil??stands
}

export async function standPages(keys,regional){
  const directory=new Map(Array.from(keys,key=>[key,{key}]))
  const groups=new Map()
  let lastX,lastZ,pinned=new Set(),visible=new Set()
  function evict(){
    for(const [key] of groups){
      if(groups.size<=16)break
      if(pinned.has(key)||visible.has(key))continue
      groups.delete(key)
    }
  }
  async function load(item){
    try{
      const {cover,view}=await pageReader((regional?'west-stand-':'stand-')+item.key)
      const refs=restoreRows(view(cover.refs),1),keys=restoreRows(view(cover.ids),2)
      const ids=new Map(),pages=new Map()
      for(let i=0;i<keys.length;i+=2)ids.set(keys[i],keys[i+1])
      for(let i=0;i<refs.length;i+=refs[i+1]+2)pages.set(refs[i]|0,i+1)
      groups.set(item.key,{refs,ids,pages,stems:restoreRows(view(cover.stems),5),
        specimens:restoreRows(view(cover.specimens),9),edges:restoreRows(view(cover.edges),5)})
      evict()
      if(active===request)restoreHabitat(groups,false)
    }catch(error){
      item.retry=performance.now()+2500
      lastX=undefined
      throw error
    }finally{
      item.pending=null
    }
  }
  function request(a,b,reserve){
    if(!reserve){
      if(Math.abs(a-lastX)<96&&Math.abs(b-lastZ)<96)return
      lastX=a;lastZ=b
    }
    const keep=new Set(),pending=[]
    if(reserve)pinned=keep
    else visible=keep
    const reach=reserve?260:620
    for(let j=Math.floor((b-reach)/size);j<=Math.floor((b+reach)/size);j++){
      for(let i=Math.floor((a-reach)/size);i<=Math.floor((a+reach)/size);i++){
        const key=i+65536*j,item=directory.get(key)
        if(!item)continue
        keep.add(key)
        if(groups.has(key))continue
        if(!reserve&&item.retry>performance.now()){lastX=undefined;continue}
        pending.push(item.pending??=load(item))
      }
    }
    evict()
    if(!pending.length)return
    const ready=Promise.all(pending)
    if(reserve)return ready
    ready.catch(error=>console.warn('Planting unavailable',error))
  }
  if(landing)await request(...landing,true)
  active=request
  restoreHabitat(groups,true)
}
