import {Matrix4} from 'three'
import {spatialIndex} from '../src/core/spatial.js'
import {gardenFloor,nearGarden} from '../src/colleges/worcesterLevels.js'
import {heightAt} from '../src/landscape/terrain.js'
import {outlines,streets} from '../src/survey/plan.js'
import {collectFlags} from '../src/survey/streetProfile.js'
import {plates} from '../src/survey/plates.js'
import {grid,angle} from '../src/survey/southRoads.js'
import {complexity} from './complexity.js'
import {buildings,scanCity} from './city.js'
import {sceneIndex,touches,extent,include,surveyBounds} from './oxindex.js'

const params=new URLSearchParams(location.search)
const format=params.get('format')
const agent=params.has('agent')?await import('./oxsurvey.js'):null
export const batch=['city','geometry','complexity','json','server'].includes(format)
const flags=[],radius=.23,minDepth=.12
collectFlags((x,z,yaw,length,width,side,line,raised=false)=>{
  flags.push({x,z,c:Math.cos(yaw),s:Math.sin(yaw),length,width,side,line,raised})
})

// Keep the rendered walls and fittings independent of the collision data
// under test. A floor above a passage or a doorstep isn't a standing wall.
export function solids(scene){
  if(format==='city')return buildings(scene)
  if(format==='complexity')return complexity(scene)
  if(format==='geometry'||format==='server')return
  return clearance(scene)
}

export function clearance(roots,flagsToCheck=flags,sourceMeshes,parts){
  const matrix=new Matrix4()
  // The ground-level height filter can discard entire parapets over
  // water. Keep the full vertical column where a raised walk crosses
  // a solid's plan, then test its height against the sampled feet.
  const raised=new Map()
  for(const f of flagsToCheck)if(f.raised){
    const r=Math.hypot(f.width,f.length)/2+radius
    const box=raised.get(f.line)??[Infinity,Infinity,-Infinity,-Infinity]
    box[0]=Math.min(box[0],f.x-r)
    box[1]=Math.min(box[1],f.z-r)
    box[2]=Math.max(box[2],f.x+r)
    box[3]=Math.max(box[3],f.z+r)
    raised.set(f.line,box)
  }
  const walks=[...raised.values()]
  function overWalk(x,z,m){
    const u=Math.abs(m[0])+Math.abs(m[8]),v=Math.abs(m[2])+Math.abs(m[10])
    for(const box of walks){
      if(x+u>=box[0]&&z+v>=box[1]&&x-u<=box[2]&&z-v<=box[3])return true
    }
    return false
  }
  function visit(mesh,g,count,world,index,scene){
    if(!mesh.isInstancedMesh||!mesh.userData.levels||mesh.userData.plant||mesh.userData.field)return
    const cylinder=g.type==='CylinderGeometry'
    if(!cylinder&&g.type!=='BoxGeometry')return
    for(let i=0;i<count;i++){
      mesh.getMatrixAt(i,matrix)
      const m=matrix.premultiply(world).elements
      if(Math.abs(m[4])+Math.abs(m[6])>.001)continue
      const x=m[12],z=m[14],h=Math.abs(m[5])
      const y=m[13]-(mesh.userData.level?heightAt(x,z):0)
      if((y+h/2<.3||y-h/2>2.1)&&!overWalk(x,z,m)&&!nearGarden(x,z))continue
      const w=Math.hypot(m[0],m[2]),d=Math.hypot(m[8],m[10])
      if(!w||!d||Math.max(w,d)<.045)continue
      const c=m[0]/w,s=-m[2]/w
      const u=cylinder?w:(Math.abs(c*w)+Math.abs(s*d))/2
      const v=cylinder?w:(Math.abs(s*w)+Math.abs(c*d))/2
      const shape={x,z,c,s,w:cylinder?w:w/2,d:d/2,cylinder,base:m[13]-h/2,top:m[13]+h/2,fixed:mesh.userData.level}
      if(sourceMeshes)shape.root=scene
      index.add(shape,x-u-radius,z-v-radius,x+u+radius,z+v+radius)
    }
  }
  let index
  if(sourceMeshes){
    // A warm workshop may have wrapped the pane geometry for night
    // lighting. Use the original instance count and type on every pass.
    index=spatialIndex(5)
    for(const scene of roots)for(const row of sourceMeshes(scene))
      visit(row.mesh,row.g,row.count,row.matrix,index,scene)
  }else{
    index=sceneIndex(roots,parts??new Map(),5,(mesh,batch)=>
      visit(mesh,mesh.geometry,mesh.count,mesh.matrixWorld,batch))
  }
  function distance(x,z,feet,margin,hit){
    const ground=heightAt(x,z)
    let gap=margin
    for(const b of index.at(x,z)??[]){
      const y=b.fixed?feet:feet-ground
      if(b.top<y+.22||b.base>y+1.78)continue
      const dx=x-b.x,dz=z-b.z
      const before=gap
      if(b.cylinder)gap=Math.min(gap,Math.hypot(dx,dz)-b.w)
      else{
        const u=Math.abs(dx*b.c-dz*b.s)-b.w,v=Math.abs(dx*b.s+dz*b.c)-b.d
        if(u>=gap||v>=gap)continue
        gap=Math.min(gap,u>0&&v>0?Math.hypot(u,v):Math.max(u,v))
      }
      if(hit&&gap<before){hit.root=b.root;hit.body=b}
    }
    return gap
  }
  distance.index=index
  return distance
}

function footprints(){
  const index=spatialIndex(8)
  for(const poly of outlines){
    const xs=poly.map(p=>p[0]),zs=poly.map(p=>p[1])
    index.add(poly,Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs))
  }
  return (x,z)=>index.at(x,z)?.some(poly=>{
    let inside=false
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const [a,b]=poly[i],[u,v]=poly[j]
      if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))inside=!inside
    }
    return inside
  })
}

const round=x=>Math.round(x*100)/100
const point=p=>grid(p.x,p.z).map(round)
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)

// Sample across each clipped stone. Measure from the frontage side towards
// the kerb. For independent strips with no kerb use the nearer edge.
function checkFlags(gap,inside,elevation,flagsToCheck=flags,dirty){
  const nearby=spatialIndex(4)
  for(const f of flagsToCheck){
    const {x,z,c,s,width,length,side}=f
    const r=Math.hypot(width,length)/2+1
    nearby.add(f,x-r,z-r,x+r,z+r)
    f.walk=undefined
    if(dirty&&!touches(dirty,x-r,z-r,x+r,z+r))continue
    f.hit=undefined
    f.depth=f.core=f.coverage=0
    const n=Math.ceil(length/.16),m=Math.ceil(width/.08)
    for(let i=0;i<n;i++){
      let occupied=false
      const along=length*((i+.5)/n-.5)
      for(let j=0;j<m;j++){
        const across=width*((j+.5)/m-.5)
        const a=x+along*c+across*s,b=z-along*s+across*c
        const depth=width/2-(side?side*across:Math.abs(across))
        if(occupied&&depth<=f.core)continue
        const feet=f.raised?elevation(a,b):heightAt(a,b)+.09
        if(gap(a,b,feet,0)>=0)continue
        if(depth>=minDepth)occupied=true
        if(inside(a,b))f.core=Math.max(f.core,depth)
        if(depth>f.depth){
          f.depth=depth
          f.hit={x:a,z:b}
        }
      }
      if(occupied)f.coverage+=length/n
    }
  }
  return nearby
}

// Sample the continuous corridor spine. The swept envelope of individual
// passing decisions is measured in the moving street simulation.
function checkWalkers(routes,nearby,gap,elevation,cache,dirty){
  const offStreet=[],hit={}
  for(const [routeIndex,route] of [...routes].entries()){
    // Each route contributes separately. Removing the worst contact
    // must reveal the runner-up on a different, untouched route.
    const saved=cache?.get(route)
    if(saved&&dirty&&Number.isFinite(route.left+route.right+route.top+route.bottom)&&
       !touches(dirty,route.left,route.top,route.right,route.bottom,1)){
      for(const [flag,walk] of saved.hits)if(walk.gap<(flag.walk?.gap??radius))flag.walk=walk
      offStreet.push(...saved.other)
      continue
    }
    const hits=new Map(),start=offStreet.length
    let last
    const n=Math.ceil(route.length/.15)
    for(let i=0;i<=n;i++){
      const p=route.at(route.length*i/n)
      p.distance=route.length*i/n
      const y=elevation(p.x,p.z)
      const clearance=gap(p.x,p.z,y,radius,hit)
      if(clearance>=radius)continue
      let nearest,dist=radius
      for(const f of nearby.at(p.x,p.z)??[]){
        const dx=p.x-f.x,dz=p.z-f.z
        const u=Math.abs(dx*f.c-dz*f.s)-f.length/2,v=Math.abs(dx*f.s+dz*f.c)-f.width/2
        const d=Math.max(u,v)
        if(d<dist){nearest=f;dist=d}
      }
      if(!nearest){
        if(!last||distance(last,p)>1.3){
          last={x:p.x,z:p.z,c:Math.sin(p.heading),s:-Math.cos(p.heading),length:0,width:0,depth:0,core:0,side:0,line:route}
          offStreet.push(last)
        }
        nearest=last
      }
      if(clearance<(hits.get(nearest)?.gap??radius)){
        const b=hit.body,level=b.fixed?y:y-heightAt(p.x,p.z)
        const obstacle={at:point(b),width:round(2*b.w),depth:round(2*b.d),round:b.cylinder,
          base:round(b.base-level),top:round(b.top-level)}
        const walk={x:p.x,z:p.z,gap:clearance,routeIndex,along:round(p.distance),obstacle}
        hits.set(nearest,walk)
        if(clearance<(nearest.walk?.gap??radius))nearest.walk=walk
      }
    }
    cache?.set(route,{hits,other:offStreet.slice(start)})
  }
  return offStreet
}

function assess(f){
  if(f.core>=minDepth){
    if(f.depth>=f.width-2*radius||f.depth-f.core>.25)return ['Both','Check the frontage and kerb for a pinch point or projection']
    return ['Pavement','Check the flag width against the solid building footprint']
  }
  if(f.depth>=minDepth)return ['Building','Check projecting fittings or an untraced obstacle']
  return ['Route','Check the walking line and collision boundary']
}

// Keep centre strikes ahead of shoulder brushes and both ahead of geometry
// alone. Cap the contribution of a single deep sample at one body radius.
function priority(run,walker){
  const centre=walker==='Centre',contact=!!run.walk
  const depth=contact?(centre?-run.walk.gap:radius-run.walk.gap):0
  const points={
    contact:centre?70:contact?40:0,
    penetration:Math.round((centre?15:14)*Math.min(1,depth/radius)),
    width:Math.round((contact?10:25)*run.fraction),
    length:Math.round((contact?5:14)*Math.min(1,run.coverage/6))
  }
  const score=points.contact+points.penetration+points.width+points.length
  return {score,points,widthFraction:round(run.fraction),affectedLength:round(run.coverage)}
}

function findings(samples,places){
  const streetIds=new Map(streets.map(([line],i)=>[line,i]))
  const runs=[]
  const last=new Map()
  for(const f of samples){
    // A lone lamp or post is expected. Keep narrow contacts when a walker
    // actually hits one, or masonry also occupies the traced footprint.
    if(!f.walk&&(f.depth<minDepth||f.core<minDepth&&f.coverage<.32))continue
    const [review,reason]=assess(f)
    let run=last.get(f.line)?.get(f.side)
    if(!run||run.review!==review||distance(f,run.end)>1+(f.length+run.end.length)/2||distance(run.start,f)>12){
      run={review,reason,start:f,worst:f,deepest:f,depth:0,core:0,fraction:0,coverage:0}
      runs.push(run)
      if(!last.has(f.line))last.set(f.line,new Map())
      last.get(f.line).set(f.side,run)
    }
    run.end=f
    if(f.width){
      run.fraction=Math.max(run.fraction,f.depth/f.width)
      run.coverage+=f.coverage
    }
    if(f.depth>run.depth)run.deepest=f
    if(f.walk&&f.walk.gap<(run.walk?.gap??radius)){
      run.walk=f.walk
      run.worst=f
    }else if(!run.walk&&f.depth>run.depth)run.worst=f
    run.depth=Math.max(run.depth,f.depth)
    run.core=Math.max(run.core,f.core)
  }
  return runs.map(r=>{
    const f=r.worst,p=r.walk??f.hit
    let near,best=Infinity
    for(const [name,x,z] of places){
      const d=Math.hypot(p.x-x,p.z-z)
      if(d<best){near=name;best=d}
    }
    const walker=r.walk?r.walk.gap<0?'Centre':'Shoulder':'None'
    const issue={...priority(r,walker),review:r.review,reason:r.reason,walker,near,at:point(p),from:point(r.start),to:point(r.end),
      streetIndex:streetIds.get(f.line)??null,routeIndex:r.walk?.routeIndex??null,along:r.walk?.along??null,
      width:f.width?round(r.deepest.width):null,depth:round(r.depth),footprintDepth:round(r.core),
      walkerGap:r.walk?round(r.walk.gap):null,obstacle:r.walk?.obstacle,side:f.side<0?'left':f.side>0?'right':null}
    return {issue,f,p}
  }).sort(({issue:a},{issue:b})=>b.score-a.score||(a.walkerGap??1)-(b.walkerGap??1)||b.depth-a.depth)
}

function atlasPlan(places){
  return {plates,
    places:places.map(([name,x,z])=>[name,...grid(x,z)]),
    outlines:outlines.map(poly=>poly.map(p=>grid(...p)))}
}

function geometry(places){
  return {...atlasPlan(places),streets,
    flags:flags.map(f=>[...grid(f.x,f.z),Math.atan2(f.s,f.c)+angle,f.length,f.width,f.side])
  }
}

function pavements(gap,routes,places,elevation,visit,cache,dirty){
  const nearby=checkFlags(gap,footprints(),elevation,flags,dirty)
  const other=checkWalkers(routes,nearby,gap,elevation,cache,dirty)
  const rows=findings([...flags,...other],places)
  const report={flags:flags.length,routes:routes.size,radius,minDepth,issues:rows.map(r=>r.issue)}
  if(visit)panel(rows,report,visit)
  return report
}

// Workshop and city use identical samples, shoulder margin and contact grouping.
export function probe(points,world,free,elevation,distance,onContact){
  const hits=[]
  let length=0,previous,step=0,stepAt,samples=0,run,minimum=radius
  for(let j=1;j<points.length;j++){
    const [a,b]=points[j-1],[A,B]=points[j]
    const span=Math.hypot(A-a,B-b),n=Math.max(1,Math.ceil(span/.1))
    for(let i=j===1?0:1;i<=n;i++){
      const u=a+(A-a)*i/n,v=b+(B-b)*i/n,at=[round(u),round(v)]
      const [x,z]=world(u,v)
      const floor=gardenFloor(x,z,previous),feet=floor??elevation(x,z)
      if(!Number.isFinite(feet))throw Error('Invalid elevation at '+at)
      const dy=Math.abs(feet-previous)
      if(dy>step){step=dy;stepAt=at}
      previous=feet
      samples++
      const clearance=distance(x,z,feet,radius)
      minimum=Math.min(minimum,clearance)
      const blocked=floor===null||floor===undefined&&!free(x,z)
      const kind=blocked?'blocked':clearance<=0?'centre':clearance<radius?'shoulder':null
      if(!kind){run=null;continue}
      if(!run||run.kind!==kind){
        run={kind,from:at,at,gap:clearance}
        hits.push(run)
        onContact?.(run,u,v,feet)
      }else if(clearance<run.gap){
        run.at=at
        run.gap=clearance
        onContact?.(run,u,v,feet)
      }
      run.to=at
    }
    length+=span
  }
  for(const hit of hits)hit.gap=hit.gap<radius?round(hit.gap):null
  return {length_m:round(length),samples,min_gap_m:round(minimum),max_step_m:round(step),step_at:stepAt,contacts:hits}
}

export function localFlags(samples,gap,elevation){
  checkFlags(gap,footprints(),elevation,samples)
  return findings(samples,[]).map(row=>row.issue)
}

// A static city can serve several queries. Never scan the live rendering
// buffers: the renderer replaces and culls instances on its first frame.
export function survey(scene,routes,places,elevation){
  const terrainCache={},walks=new Map()
  let city,report,plan,gap,model,measurements
  const cityDirty=[],pavingDirty=[]
  const parts=()=>agent?window.ox.parts.roots():new Map()
  const solids=()=>gap??=clearance(scene,flags,undefined,parts())
  function data(kind){
    switch(kind){
      case 'city':
        city??=scanCity(model??=buildings(scene,parts()),flags,routes,places,elevation,terrainCache,cityDirty)
        cityDirty.length=0
        return city
      case 'json':
        report??=pavements(solids(),routes,places,elevation,undefined,walks,walks.size?pavingDirty:undefined)
        pavingDirty.length=0
        return report
      case 'geometry':return plan??=geometry(places)
      case 'complexity':return {...data('geometry'),...complexity(scene)}
      case 'atlas':return {...atlasPlan(places),...complexity(scene,true)}
      case 'survey':return measurements??={plates,streets,outlines:outlines.map(poly=>poly.map(p=>grid(...p))),...agent.agentSurvey(scene,elevation,terrainCache),
        places:places.map(([name,x,z,h,y=1.7,t=0])=>[name,...grid(x,z),h-angle*180/Math.PI,y,t]),
        city:data('city'),pavements:data('json')}
      default:throw Error('Unknown lint '+kind)
    }
  }
  // Survey geometry only. The player collision mask includes the body
  // allowance. Check visible fittings independently of that mask.
  data.probe=(points,world,free)=>probe(points,world,free,elevation,solids())
  data.window=bounds=>{
    const snapshot=data('survey'),extents={}
    for(const [path,root] of parts()){
      const box=extent(root)
      include(box,...model.solids.parts.get(path).bounds)
      include(box,...gap.index.parts.get(path).bounds)
      extents[path]=surveyBounds(box)
    }
    return agent.auditWindow(snapshot,bounds,extents)
  }
  data.replace=async paths=>{
    const {changes,rebuild}=await window.ox.parts.replace(paths)
    if(rebuild)return {rebuild}
    for(const change of changes){
      change.beforeBox=extent(change.before)
      change.afterBox=extent(change.after)
    }
    model?.replace(changes)
    gap?.index.replace(changes)
    // A plan or probe can consume several edits before the next survey.
    // Retain every retired area until both physical passes have caught up.
    for(const {beforeBox,afterBox} of changes){
      if(model)cityDirty.push(beforeBox,afterBox)
      if(walks.size)pavingDirty.push(beforeBox,afterBox)
    }
    city=report=plan=measurements=undefined
    return {changes:changes.map(({path,beforeBox,afterBox})=>({
      path,before:surveyBounds(beforeBox),after:surveyBounds(afterBox)
    }))}
  }
  return data
}

export function inspect(gap,routes,places,elevation,visit){
  let result
  if(format==='city')result=scanCity(gap,flags,routes,places,elevation)
  else if(format==='geometry'||format==='complexity')result={...geometry(places),...gap}
  else result=pavements(gap,routes,places,elevation,batch?null:visit)
  flags.length=0
  if(batch){
    const output=document.createElement('pre')
    output.textContent=JSON.stringify(result)
    document.body.replaceChildren(output)
  }
}

function panel(rows,report,visit){
  const panel=document.createElement('section')
  panel.id='pavement-review'
  panel.innerHTML=`
    <style>
      #pavement-review{position:fixed;z-index:6;left:12px;bottom:48px;width:min(355px,92vw);padding:14px;background:#132521f5;color:#fff;border-radius:12px;font:14px/1.45 system-ui;box-shadow:0 2px 12px #0004}
      #pavement-review b{font-size:17px;color:#ffe2a5}
      #pavement-review input{box-sizing:border-box;width:100%;padding:7px 8px;font:inherit;color:#fff;background:#091713;border:1px solid #fff3;border-radius:6px;user-select:text}
      #pavement-review div{display:flex;gap:6px;align-items:center;justify-content:space-between}
      #pavement-review p{margin:8px 0}
      #pavement-review button,#pavement-review select,#pavement-review a{font:inherit;border:0;background:#344b45;color:white;padding:5px 8px;border-radius:6px;cursor:pointer}
      #pavement-review button:disabled{opacity:.4}
      #pavement-review a{color:#ffe2a5;text-decoration:none}
    </style>
    <div><b>Pavement review</b><a download="pavements.json">Save JSON</a><button aria-label="Minimise">−</button></div>
    <article>
      <div><p></p><select aria-label="Minimum score"><option value="0">All scores</option><option value="100">100</option><option value="95">95+</option><option value="90">90+</option><option value="80">80+</option><option value="70">70+</option><option value="40">40+</option><option value="20">20+</option></select></div>
      <div><select aria-label="Review target"><option value="">All targets</option><option>Building</option><option>Pavement</option><option>Both</option><option>Route</option></select>
      <select aria-label="Pedestrian contact"><option value="">All contacts</option><option>Centre</option><option>Shoulder</option><option>None</option></select></div>
      <p><input type="search" aria-label="Find nearby place or coordinates" placeholder="Nearby place or survey metres, e.g. 443, 198"></p>
      <div><b></b><output></output></div>
      <p></p><p></p>
      <div><button>Previous</button><button>Show site</button><button>Next</button></div>
    </article>`
  document.body.append(panel)
  const [collapse,prev,show,next]=panel.querySelectorAll('button')
  const [minimum,target,contact]=panel.querySelectorAll('select')
  const article=panel.querySelector('article')
  const score=article.querySelector('b')
  const [count,,breakdown,description]=panel.querySelectorAll('p')
  const title=panel.querySelector('output'),search=panel.querySelector('input')
  search.onkeydown=e=>e.stopPropagation()
  panel.querySelector('a').href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
  let list,index
  function select(i){
    index=i
    count.textContent=list.length?(i+1)+' of '+list.length+' sites':'No matching sites'
    prev.disabled=!i
    next.disabled=i+1>=list.length
    show.disabled=!list.length
    const q=list[i]?.issue
    score.textContent=q?q.score+'/100':''
    breakdown.textContent=q?Object.entries(q.points).filter(([,n])=>n).map(([key,n])=>n+' '+key).join(' + '):''
    title.textContent=q?'Near '+q.near+' · '+q.at.join(', ')+' m':''
    description.textContent=q?q.review+' — '+q.reason+'. '+(q.width?'Up to '+q.depth+' m into '+q.width+' m of paving. ':'')+
      (q.walkerGap==null?'No sampled walker contact.':q.walker+' contact, gap '+q.walkerGap+' m.'):''
  }
  function filter(){
    list=rows.filter(({issue:q})=>q.score>=Number(minimum.value)&&(!target.value||q.review===target.value)&&(!contact.value||q.walker===contact.value))
    const text=search.value.trim().toLowerCase()
    const coords=text.split(/[, ]+/).map(Number)
    if(coords.length===2&&coords.every(Number.isFinite)){
      const d=({issue:{at}})=>Math.hypot(at[0]-coords[0],at[1]-coords[1])
      list=list.filter(r=>d(r)<=50).sort((a,b)=>d(a)-d(b))
    }else if(text)list=list.filter(r=>r.issue.near.toLowerCase().includes(text))
    select(0)
  }
  search.oninput=minimum.onchange=target.onchange=contact.onchange=filter
  collapse.onclick=()=>{article.hidden=!article.hidden;collapse.textContent=article.hidden?'+':'−'}
  prev.onclick=()=>select(index-1)
  next.onclick=()=>select(index+1)
  show.onclick=()=>{
    const {f,p,issue}=list[index]
    const side=f.side||1
    const x=p.x-6*f.c-4*side*f.s,z=p.z+6*f.s-4*side*f.c
    document.querySelector('#time').value='Midday'
    document.querySelector('#weather').value='Clear'
    document.querySelector('#time').onchange()
    visit(x,z,Math.atan2(p.x-x,z-p.z),p,issue.near)
  }
  const threshold=params.get('min')
  if([...minimum.options].some(o=>o.value===threshold))minimum.value=threshold
  search.value=params.get('at')??''
  filter()
  if(search.value&&list.length)show.click()
}
