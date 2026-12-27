import {pageReader,pageQueue} from './pageReader.js'
import {coverStack,overviewBands} from './coverGrid.js'
import {groundRuns} from './groundRuns.js'

// Keep exact colour, clipping and height data together. A transfer in
// progress belongs to this directory even during a Windrush upgrade.
export function coverPages(sheet,view,regional,dress,atlas){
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
  const overview=atlas?sheet.overview.map((bounds,i)=>({bounds,key:'overview-'+i})):[]
  let revision=0,last,lastRadius
  const transfers=pageQueue(async group=>{
    const {cover,view}=await pageReader((regional?'west-cover-':'cover-')+group.key)
    const count=group.bounds?coverStack/overviewBands:group.ids.length
    if(cover.length!==count*area)throw Error('Wrong cover extent')
    group.data=unpack(cover,group.bounds?atlas(view,cover):view)
    if(!group.bounds)resident.add(group)
    revision++
  },wanted=>{
    for(const group of resident){
      if(resident.size<=24)break
      if(wanted(group))continue
      group.data=null
      resident.delete(group)
    }
  })
  function request(a,b,reserve,reach){
    // WebGL wraps a 5x5 window of four-page blocks. Native uses its
    // inner six pages. Start the next transfer one block in advance.
    const x=Math.floor(a/4),z=Math.floor(b/4),token=x+65536*z
    const radius=Math.ceil(reach/4)*4
    if(!reserve&&last===token&&lastRadius===radius&&!transfers.retry)return
    if(!reserve){last=token;lastRadius=radius}
    const needed=new Set()
    for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
      if(reserve&&(Math.abs(i)>1||Math.abs(j)>1))continue
      const key=Math.floor((x+i)/2)+65536*Math.floor((z+j)/2)
      const group=groups.get(key)
      if(group)needed.add(group)
    }
    // Check from the whole 512 m block, so crossing a page edge never
    // waits for the next camera movement to reveal a distant field.
    for(const group of overview){
      if(group.data)continue
      const [l,t,r,d]=group.bounds
      const dx=Math.max(0,l-(x+1)*4,x*4-r),dz=Math.max(0,t-(z+1)*4,z*4-d)
      if(dx*dx+dz*dz<=radius*radius)needed.add(group)
    }
    return transfers.select(needed,reserve)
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
