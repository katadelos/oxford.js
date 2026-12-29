import {beginJoints,checkJoints} from './oxjoints.js'
// A unit is the smallest author-controlled function we can replay safely.
// A shop in a row owns its own buffers. Colleges keep their shared ranges.
import * as T from 'three'
import {workshop} from '/src/core/scene.js'
import {withSite} from '/src/core/site.js'
import {world,angle,grid} from '/src/survey/southRoads.js'
import {gradeNorthPlots} from '/src/landscape/terrain.js'
import {architectureSurvey} from './oxarchitecture.js'
import {geometry} from './oxgeometry.js'
import {production} from './oxproduction.js'
import {buildingCost,costDelta} from './oxbuildingcost.js'
import {errors} from './oxowners.js'
import {laidFlags,collectFlags,recordFlag} from '/src/survey/streetProfile.js'
import {plates} from '/src/survey/plates.js'

const traces=['path','construction','reflected','radial']
const diagrams=[...traces,'vertical','section','profile']
const sectionViews=['section','vertical','transverse']
let graded=false
const stages=new Map(),shapes=new Map()
let shapeRevision=0
function build(fn,arg,partial=false){
  const root=new T.Group(),group=new T.Group()
  const rigid=workshop(group,true,{architecture:true,shapes}),lots=workshop(group,false,{shapes})
  const [x,z]=world(0,0)
  group.position.set(x,0,z)
  group.rotation.y=-angle
  root.add(group)
  const ground=arg==='ground'||arg==='world'?workshop(root,arg==='ground',{shapes}):null
  errors.length=0
  beginJoints()
  const marks=[],start=laidFlags.length,previous=recordFlag
  collectFlags((...row)=>marks.push(row))
  try{
    withSite(rigid,()=>fn(ground??arg??lots))
    rigid.finish()
    lots.finish()
    ground?.finish()
  }finally{
    collectFlags(previous)
    laidFlags.length=start
  }
  group.userData.footprints=[...rigid.footprints,...lots.footprints]
  if(ground)root.userData.footprints=ground.footprints
  const free=(x,z,a,b)=>rigid.free(a,b)&&lots.free(a,b)&&(!ground||ground.free(x,z))
  root.updateMatrixWorld(true)
  const issues=[],models=architectureSurvey(root,issues)
  checkJoints(models,issues,partial)
  issues.push(...errors)
  return {root,free,marks,models,issues,blocks:[...rigid.blocks,...lots.blocks],worldBlocks:ground?.blocks??[],
    geometry:geometry(root),reports:new Map()}
}
function report(unit,id,{limit=8,previous}={}){
  if(!unit.reports.has(id))unit.reports.set(id,buildingCost(unit.root,id,{limit:Infinity}))
  const cost={...unit.reports.get(id)}
  cost.delta=costDelta(cost,previous,limit)
  for(const key of ['largest','details'])cost[key]=cost[key].slice(0,limit)
  return cost
}

// Check the surveyed jambs, not corners of axis-aligned bounds. Each pair
// runs left to right from the street. Changes in bearing are expected on
// Broad Street, unlike the single baseline up Turl along Walker's return.
function checkJoins(units,issues){
  const models=new Map(units.flatMap(u=>u.models.map(b=>[b.id,b]))),joins=[]
  function join(a,b,straight=false,step=0,axis=false){
    const [first,sideA]=a.split(':'),[second,sideB]=b.split(':')
    if(!models.has(first)||!models.has(second))return
    const f=elevation(models.get(first),sideA||'front'),g=elevation(models.get(second),sideB||'front')
    const c=Math.cos(f.yaw),s=Math.sin(f.yaw)
    const x=g.origin[0]-g.width*Math.cos(g.yaw)/2-f.origin[0]-f.width*c/2
    const z=g.origin[1]+g.width*Math.sin(g.yaw)/2-f.origin[1]+f.width*s/2
    // Ranges of differing depth sometimes share a setting-out line through the core.
    const dx=axis?x+(s*models.get(first).depth-Math.sin(g.yaw)*models.get(second).depth)/2:x
    const dz=axis?z+(c*models.get(first).depth-Math.cos(g.yaw)*models.get(second).depth)/2:z
    const gap=c*dx-s*dz,offset=s*dx+c*dz
    const turn=g.yaw-f.yaw,angle=Math.atan2(Math.sin(turn),Math.cos(turn))
    const aligned=Math.hypot(gap,offset-step)<=.001&&(!straight||Math.abs(angle)<.0001)
    joins.push({from:a,to:b,axis,gap_m:+gap.toFixed(5),offset_m:+offset.toFixed(5),
      turn_deg:+(angle*180/Math.PI).toFixed(4),straight,expectedOffset_m:step,aligned})
    if(!aligned)issues.push({kind:'join',building:first,part:second,
      reason:'Check shared frontage endpoints'+(straight?' and bearing':'')})
  }
  join('broad-street/24-25','broad-street/23',true)
  join('broad-street/23','broad-street/22')
  join('broad-street/22','broad-street/21')
  join('turl-street/16','turl-street/17-19',true)
  join('turl-street/17-19','broad-street/24-25:left',true)
  join('broad-street/27','broad-street/26')
  join('exeter/broad/west','broad-street/27')
  // The gateway projects 23 cm in front of both wings.
  join('exeter/broad/east','exeter/broad/gate',true,.23)
  join('exeter/broad/gate','exeter/broad/west',true,-.23)
  join('broad-street/52','broad-street/50-51')
  join('broad-street/50-51','broad-street/48-49')
  for(const model of models.values()){
    for(const {to,straight,step,axis} of model.joins??[]){
      if(!models.has(to))issues.push({kind:'join',building:model.id,part:to,reason:'Missing neighbour for declared join'})
      else join(model.id,to,straight,step,axis)
    }
  }
  return joins
}

// A garden wall or a lodge can carry collision without a registered
// elevation, or lie far beyond its builder’s principal model. Measure each
// obstacle and footprint in survey metres, never the whole district box.
function siteBounds(unit){
  const bounds=[]
  function rectangles(items,convert){
    for(const [x,z,w,d,c=1,s=0] of items){
      const points=[]
      for(const a of [-w,w])for(const b of [-d,d]){
        const u=x+c*a+s*b,v=z-s*a+c*b
        points.push(convert?grid(u,v):[u,v])
      }
      add(points)
    }
  }
  function add(points){
    let west=Infinity,east=-Infinity,north=Infinity,south=-Infinity
    for(const [x,z] of points){
      west=Math.min(x,west);east=Math.max(x,east)
      north=Math.min(z,north);south=Math.max(z,south)
    }
    if(Number.isFinite(west+east+north+south))bounds.push([west,north,east,south])
  }
  rectangles(unit.blocks,false)
  rectangles(unit.worldBlocks,true)
  unit.root.traverse(o=>{
    for(const points of o.userData.footprints??[]){
      if(!Array.isArray(points[0]))continue
      const m=o.matrixWorld.elements
      add(points.map(([x,z])=>grid(m[0]*x+m[8]*z+m[12],m[2]*x+m[10]*z+m[14])))
    }
  })
  return bounds
}

let infill
async function localInfill(centres,updates){
  const signature=JSON.stringify(centres)
  if(infill?.signature===signature)return infill
  const {buildPlots}=await import('/src/survey/plotscape.js')
  const {plotIndex}=await import('/src/survey/plotIndex.js')
  const {index,inPlot}=plotIndex(),accepted=new Set(centres.map(c=>c.join(',')))
  const unit=build(s=>{
    const plots=buildPlots(s,null,accepted)
    let step
    do step=plots.next();while(!step.done)
    index.cells=step.value
  },'world')
  if(accepted.size)throw Error('Plot centres changed. Refresh the city survey before inspecting this area.')
  const key='centralPlots'
  updates.push(key)
  infill={...unit,key,signature,file:'src/survey/plotscape.js',free:(x,z,a,b)=>!inPlot(a,b)}
  return infill
}

async function load({id,versions,action,selection}){
  const before=performance.now(),updates=[]
  if(!selection?.units?.length&&!selection?.infill?.length)throw Error('No workshop unit selected for '+id)
  const modules=await Promise.all(selection.units.map(async ([path,fn,kind])=>{
    const file='src/'+path+'.js',version=versions[file]||0
    const module=await import('/'+file+(version?'?v='+version:''))
    if(typeof module[fn]!=='function')throw Error(file+' does not export builder '+fn+'. Check this scene’s registry and synced modules.')
    const call=selection.calls?.[file+'#'+fn]
    const items=kind&&kind!=='ground'&&kind!=='world'?[...module[kind]]:[kind]
    if(!call&&fn==='high'){
      if(!selection.context&&selection.units.length===1&&!items.includes(id))items.length=0
      items.push('other')
    }
    return {fn,file,version,module,items,call}
  }))
  const single=!selection.context&&modules.some(m=>m.items.includes(id))
  const units=[],registration=[],sites=[]
  for(const {fn,file,version,module,items,call} of modules){
    const start=units.length
    const filter=action.startsWith('street')&&items.some(arg=>selection.ids.includes(arg))
    for(const arg of items){
      if(filter&&arg!=='other'&&!selection.ids.includes(arg))continue
      if(single&&arg!==id)continue
      const key=arg&&arg!=='ground'&&arg!=='world'&&arg!=='other'?arg:fn
      const name=JSON.stringify([file,fn,arg,call])
      let unit=stages.get(name)
      if(!unit||unit.version!==version){
        // Equal pixels can still have different part attribution. Refresh
        // the source report and leave image reuse to the camera cache.
        if(fn==='oldSchools'){
          const {librarySteps}=await import('/src/university/libraryPlan.js')
          librarySteps.length=0
        }
        const spec=call??(fn==='radcliffeCamera'?{frame:'world',placement:'radcliffeSurvey'}:null)
        const builder=spec?production(module[fn],spec):module[fn]
        unit={...build(builder,arg),version,key,file,call}
        stages.set(name,unit)
        updates.push(key)
      }
      units.push(unit)
    }
    if(action==='register'){
      const group=units.slice(start)
      registration.push(group.flatMap(u=>u.models))
      sites.push(group.flatMap(siteBounds))
    }
  }
  if(action==='register')return {registration,sites}
  if(selection.infill?.length)units.push(await localInfill(selection.infill,updates))
  const hits=units.flatMap(unit=>unit.models.filter(b=>b.id===id).map(model=>({unit,model})))
  // An explicit call has no registry IDs. The live children still own
  // junctions and warnings, including those beyond the requested window.
  if(action.startsWith('street')){
    const issues=units.flatMap(u=>u.issues.map(issue=>({
      owner:{source:u.file,function:u.key},...issue
    })))
    const joins=checkJoins(units,issues)
    if(hits.length>1)throw Error('Duplicate building ID '+id)
    if(!hits.length&&!selection.calls&&selection.ids.length)throw Error('No workshop building found for '+id)
    return {unit:{issues},model:hits[0]?.model,neighbours:units,updates,joins,
      built:units.map(u=>u.key),buildMs:Math.round(performance.now()-before)}
  }
  if(hits.length!==1)throw Error(hits.length?'Duplicate building ID '+id:'No workshop building found for '+id)
  const {unit,model}=hits[0]
  const [a,b]=model.origin
  const neighbours=units.filter(u=>u===unit||u===infill||
    selection.spatial?.includes(u.file.slice(4,-3))||u.models.some(m=>
    Math.hypot(m.origin[0]-a,m.origin[1]-b)<65+(m.width+model.width)/2))
  // Reuse the source report across all sheets for these builders.
  if(action!=='cost')for(const u of neighbours)for(const b of u.models)report(u,b.id)
  const issues=neighbours.flatMap(u=>u.issues)
  const joins=selection.context?checkJoins(neighbours,issues):undefined
  return {unit:{...unit,issues},model,neighbours,updates,joins,built:units.map(u=>u.key),
    buildMs:Math.round(performance.now()-before)}
}
function elevation(model,id,part){
  if(!id&&!model.elevations.length)return {...model,top:model.eaves,base:model.base??0,openings:[]}
  const face=model.elevations.find(f=>f.id===(id||'front'))??(!id&&model.elevations[0])
  if(!face)throw Error('Choose an elevation from '+model.elevations.map(f=>f.id).join(', '))
  if(part&&!id&&!model.parts.some(p=>p.id===part)){
    const hits=model.elevations.filter(f=>[...f.parts,...f.openings].some(p=>p.id===part))
    if(hits.length===1)return hits[0]
    if(hits.length>1&&!hits.includes(face))throw Error('Choose --elevation for '+part+' from '+hits.map(f=>f.id).join(', '))
  }
  return face
}
let viewer
async function loadViewer(){
  return viewer??=await (await import('./oxviews.js')).viewer()
}
async function construct(req){
  // A hot import can change a loft without changing its stock name.
  // Reuse stock across builders in this revision. Cached units still
  // own their old buffers, so do not dispose them when updating the map.
  const revision=Math.max(0,...Object.values(req.versions))
  if(revision!==shapeRevision){
    for(const key of shapes.keys())if(key.startsWith('stock/'))shapes.delete(key)
    shapeRevision=revision
  }
  if(req.component){
    const {component}=await import('./oxcomponents.js')
    return component(req,build)
  }
  if(!graded){
    const {marketFloor}=await import('/src/districts/central/hall.js')
    gradeNorthPlots()
    marketFloor()
    graded=true
  }
  return load(req)
}

export async function query(req){
  if(req.action==='register')return construct(req)
  const {unit,model,neighbours,updates,buildMs,detail,built,joins}=await construct(req)
  if(req.action==='streetInventory')return {inventory:(await import('./oxphysical.js')).inventory(neighbours,null,null,req.bounds)}
  if(req.action==='street'){
    if(!req.poses.length){
      const face=elevation(model)
      const [a,b]=face.origin,yaw=face.yaw
      const distance=Math.min(10,Math.max(4,face.width*.7))
      req.poses=[{at:[a+distance*Math.sin(yaw),b+distance*Math.cos(yaw)],
        heading:-yaw*180/Math.PI,above:1.65,pitch:9,fov:68,time:req.time??'Midday',weather:req.weather??'Clear'}]
    }
    const studio=await loadViewer()
    const {streetReview}=await import('./oxstreet.js')
    const ids=new Set(req.selection.ids)
    for(const u of neighbours)if(u.call||!req.selection.ids.length)for(const m of u.models)ids.add(m.id)
    const result=await streetReview(studio,neighbours,req)
    if(req.detailLoss)result.inventory=(await import('./oxphysical.js')).inventory(neighbours,null,null,req.bounds)
    return {...result,buildMs,built,joins,update:result.changedOwners.length?result.changedOwners:'cached',
      issues:[...unit.issues.filter(i=>!i.building||ids.has(i.building)||i.kind==='junction'&&
        (req.selection.calls?.[i.owner?.source+'#'+i.owner?.function]||!req.selection.ids.length)),...result.issues],
      models:neighbours.flatMap(u=>u.models).filter(m=>ids.has(m.id))}
  }
  const cost=report(unit,model.id,req)
  const result={model,cost,coverage:req.selection?.coverage,issues:unit.issues,buildMs,update:updates.length?updates:'cached',detail,built,joins}
  if(result.coverage&&(result.coverage.survey!=='current'||Object.keys(result.coverage.unresolved).length)){
    const {survey,unresolved}=result.coverage
    result.issues.push({kind:'context',reason:'Incomplete street coverage',survey,unresolved})
  }
  if(req.physical||req.detailLoss){
    const {physical,inventory}=await import('./oxphysical.js')
    if(req.physical)result.physical=physical(neighbours,req.street?null:model.id,detail)
    if(req.detailLoss)result.inventory=inventory(unit,req.street?null:model.id,detail)
  }
  if(req.action==='cost'){
    result.plates=plates
    result.neighbours=Object.fromEntries(neighbours.flatMap(u=>u.models.map(m=>[m.id,m.outline])))
  }
  if(req.action==='sheet'){
    const sectionOnly=!detail&&req.views.every(n=>sectionViews.includes(n))
    const face=sectionOnly&&!model.elevations.length&&!req.elevation?model:elevation(model,detail?.elevation??req.elevation,req.part)
    result.elevation=face.id
    const start=performance.now()
    const tiles=[]
    if(req.family&&!req.commonSpan){
      // A fixed scale makes height differences visible between storeys.
      const [w,h]=req.size
      let span=0
      for(const variant of req.family){
        const {detail:d}=await construct({...req,...variant})
        span=Math.max(span,1.34*Math.max(d.width,d.height*w/h))
      }
      req.commonSpan=span
    }
    if(detail&&!req.commonSpan)
      req.commonSpan=1.34*Math.max(detail.width,req.size[0]/req.size[1]*detail.height)
    const drawings=detail?diagrams:sectionViews
    const views=req.views.filter(name=>!drawings.includes(name))
    if(views.length){
      const studio=await loadViewer()
      await studio.replace(neighbours,model,detail)
      const sheet=await studio.sheet(model,face,{...req,views,detail})
      tiles.push(...sheet.tiles)
      if(sheet.scope)result.scope=sheet.scope
    }
    if(!detail&&views.length!==req.views.length){
      const {sections}=await import('./oxsection.js')
      tiles.push(...await sections(neighbours,model,face,req,req.views.filter(name=>drawings.includes(name))))
    }else if(views.length!==req.views.length){
      const {diagram}=await import('./oxcomponents.js')
      const {diagramKey}=await import('./oxgeometry.js')
      for(const name of req.views)if(!views.includes(name)){
        const key=diagramKey(unit,detail,req,name),tile={name,key}
        const cached=await (await fetch('/cached?key='+key+(traces.includes(name)?'&trace=1':''))).json()
        if(traces.includes(name)){
          const [w,h]=req.size
          tile.span=req.commonSpan
          tile.above=detail.y
          tile.derived=name==='path'&&!unit.drawing.paths.length
          if(!cached){
            const {traceDrawing}=await import('./oxprofiles.js')
            const {png,derived,...data}=traceDrawing(unit,w,h,tile.span,name)
            tile.span=data.span
            tile.png=png
            tile.trace=data
            tile.derived=derived
          }
        }else if(!cached)tile.png=diagram(unit,name,...req.size,req)
        tiles.push(tile)
      }
    }
    result.tiles=req.views.map(name=>tiles.find(tile=>tile.name===name))
    result.viewMs=Math.round(performance.now()-start)
  }
  return result
}

const $=id=>document.getElementById(id)
function delta(value){
  return value?' ('+(value>0?'+':'')+value.toLocaleString()+')':''
}
function describe(model,cost,unit){
  const site=model.declaration??model.owner
  $('metrics').textContent=cost.triangles.toLocaleString()+' triangles'+delta(cost.delta?.triangles)+'\n'+
    cost.calls+' exclusive draws'+delta(cost.delta?.calls)+' · '+cost.sharedCalls+' shared'+delta(cost.delta?.sharedCalls)
  $('error').textContent=unit.issues.map(i=>[i.building,i.part,i.reason||'Invalid geometry'].filter(Boolean).join(' · ')).join('\n')
  $('details').textContent=[
    model.period+' · '+model.source,model.inferred,site&&site.source+':'+site.line,
    model.width.toFixed(2)+' m wide · '+model.eaves.toFixed(2)+' m eaves',
    ...cost.components.slice(0,6).map(c=>c.kind+' · '+c.triangles.toLocaleString()+' triangles'),
    cost.scope
  ].filter(Boolean).join('\n')
}
export async function start(){
  const params=new URLSearchParams(location.search),id=params.get('id')
  const component=params.get('component'),variant=params.get('variant'),part=params.get('part')
  const selection=JSON.parse(params.get('selection')),specimen=JSON.parse(params.get('specimen'))
  const store='camera/'+location.search
  const settings=JSON.parse(sessionStorage.getItem(store)||'{}')
  const preset=$('preset'),face=$('face'),compare=$('compare'),old=$('previous')
  const time=$('time'),weather=$('weather')
  const {presets}=await import('./oxviews.js')
  const underlay=JSON.parse(params.get('underlay'))
  document.body.classList.toggle('component',!!component)
  const choices=component?['front',...diagrams,'oblique','below','night','rear','plan','soffit','soffit-raking','neutral','raking','silhouette','distant']:presets
  let editor
  const trace=$('trace'),paper=$('drawing'),photo=$('photo')
  if(component){
    const catalog=await (await fetch('/tools/oxcomponents.json')).json()
    const entry=catalog.find(t=>t.id===component)
    const variants=entry?.variants??[]
    const sample=variants.find(v=>v.id===variant)?.sample
    if(sample)editor=(await import('./oxparameters.js')).parameters(sample,store)
    $('title').textContent=entry?.title??component
    if(variants.length>1&&!underlay){
      const select=$('variant')
      select.hidden=false
      for(const v of variants)select.add(new Option(v.id,v.id))
      select.value=variant
      select.onchange=()=>{
        const v=variants.find(v=>v.id===select.value)
        for(const key of ['elevation','part'])params.set(key,v[key])
        params.set('variant',v.id)
        location.search=params
      }
    }
    if(underlay){
      photo.src='/underlay?key='+underlay.key
      $('credit').textContent=underlay.attribution
      $('opacity').oninput=()=>{paper.style.opacity=$('opacity').value}
    }
  }
  for(const p of choices)preset.add(new Option(p[0].toUpperCase()+p.slice(1),p))
  preset.value=settings.preset??(underlay?'path':component?'front':'street')
  if(!component)$('title').textContent=id
  document.title=id+' · Oxford'
  let current,previous,studio,last,restart,drawing,subject
  let board
  const surveyButton=$('survey'),surveyKey=params.get('survey')
  surveyButton.onclick=async()=>{
    try{
      const {surveyBoard}=await import('./oxsurveyBoard.js')
      board??=await surveyBoard(studio,id,surveyKey)
      board.open(current,elevation(current,face.value))
    }catch(error){$('error').textContent=error.message}
  }
  function save(pose){
    Object.assign(settings,{pose,preset:preset.value,face:face.value,time:time.value,weather:weather.value})
    sessionStorage.setItem(store,JSON.stringify(settings))
  }
  function toggle(show){
    old.hidden=!show
    paper.style.visibility=show?'hidden':'visible'
    old.style.opacity=paper.hidden?1:paper.style.opacity
    compare.setAttribute('aria-pressed',show)
    compare.textContent=show?'Current':'Previous'
  }
  function forget(){
    toggle(false)
    old.removeAttribute('src')
    compare.disabled=true
  }
  let svgURL,scale=1,dx=0,dy=0,traceSpan
  const stage=$('view').parentElement
  const position=$('position')
  function coordinates(e){
    if(!traces.includes(preset.value)||!traceSpan)return
    // Both the registered photograph and the drawing use object-fit: contain.
    // Read the transformed rectangle so the origin follows zoom and pan.
    const r=paper.getBoundingClientRect(),aspect=paper.naturalWidth/paper.naturalHeight
    const width=Math.min(r.width,r.height*aspect)
    const x=e.clientX-r.left-r.width/2,y=r.top+r.height/2-e.clientY
    position.hidden=!(Math.abs(x)<=width/2&&Math.abs(y)<=width/aspect/2)
    if(!position.hidden){
      const mm=1000*traceSpan/width
      position.textContent='X '+Math.round(x*mm)+(preset.value==='reflected'?'  Z ':'  Y ')+Math.round(y*mm)+' mm'
    }
  }
  function pan(){
    for(const layer of [photo,paper,old])layer.style.transform='translate('+dx+'px,'+dy+'px) scale('+scale+')'
    paper.style.cursor=scale>1?'grab':'zoom-in'
  }
  paper.onwheel=e=>{
    e.preventDefault()
    const rect=stage.getBoundingClientRect()
    const next=Math.min(8,Math.max(1,scale*Math.exp(-e.deltaY*.002)))
    dx=next===1?0:dx+(e.clientX-rect.left-rect.width/2-dx)*(1-next/scale)
    dy=next===1?0:dy+(e.clientY-rect.top-rect.height/2-dy)*(1-next/scale)
    scale=next
    pan()
    coordinates(e)
  }
  paper.onpointerleave=()=>{position.hidden=true}
  paper.onpointerdown=e=>{paper.setPointerCapture(e.pointerId);coordinates(e);e.preventDefault()}
  paper.onpointermove=e=>{
    if(paper.hasPointerCapture(e.pointerId)&&scale!==1){
      dx+=e.movementX
      dy+=e.movementY
      pan()
    }
    coordinates(e)
  }
  let showPhoto=!!underlay
  $('paper').onclick=()=>{
    showPhoto=!showPhoto
    $('paper').textContent=showPhoto?'Hide photo':'Show photo'
    forget()
    drawDiagram()
  }
  const cut=$('cut')
  cut.oninput=()=>{forget();drawDiagram()}
  function drawDiagram(){
    const path=preset.value==='path'
    trace.hidden=!traces.includes(preset.value)
    $('paper').hidden=!(path&&underlay)
    const aligned=path&&underlay&&showPhoto
    photo.hidden=$('blend-control').hidden=$('credit').hidden=!aligned
    paper.style.opacity=aligned?$('opacity').value:1
    if(traces.includes(preset.value)){
      const w=underlay?1000:stage.clientWidth,h=underlay?1000:stage.clientHeight
      const {width,height,x,y}=subject.detail
      if(aligned&&(x!==underlay.x||y!==underlay.y))throw Error('Aperture moved. Reopen the registered view.')
      const result=drawing.traceDrawing(subject,w,h,underlay?.span??1.34*Math.max(width,height*w/h),preset.value)
      traceSpan=result.span
      paper.src='data:image/png;base64,'+(aligned?result.overlay:result.png)
      if(svgURL)URL.revokeObjectURL(svgURL)
      svgURL=URL.createObjectURL(new Blob([result.svg],{type:'image/svg+xml'}))
      trace.href=svgURL
      trace.download=subject.detail.part+'.svg'
      trace.textContent=result.derived?'Save silhouette':path?'Save front paths':'Save curves'
    }else paper.src='data:image/png;base64,'+drawing.diagram(subject,preset.value,stage.clientWidth,stage.clientHeight,
      cut.hidden?{}:preset.value==='vertical'?{cutX:+cut.value}:{cutY:+cut.value})
  }
  function show(pose){
    if(!current)return
    forget()
    scale=1;dx=0;dy=0
    pan()
    position.hidden=$('paper').hidden=true
    const diagram=diagrams.includes(preset.value)
    trace.hidden=$('blend-control').hidden=photo.hidden=$('credit').hidden=true
    cut.hidden=!['vertical','section'].includes(preset.value)
    if(!cut.hidden){
      const vertical=preset.value==='vertical'
      const centre=vertical?0:subject.detail.y
      const span=(vertical?subject.detail.width:subject.detail.height)/2
      cut.min=centre-span
      cut.max=centre+span
      cut.value=centre+(vertical?0:subject.drawing.cut)
    }
    $('view').hidden=diagram
    time.hidden=weather.hidden=diagram
    $('drawing').hidden=!diagram
    if(diagram){
      drawDiagram()
      save(null)
      return
    }
    studio.show(current,elevation(current,face.value),preset.value,pose,p=>{forget();save(p)})
    save(pose)
  }
  compare.onclick=()=>toggle(old.hidden)
  $('reset').onclick=face.onchange=()=>show()
  preset.onchange=()=>{
    time.value=preset.value==='night'?'Night':'Midday'
    time.onchange()
    show()
  }
  for(const control of [time,weather])control.addEventListener('change',()=>{
    if(!studio)return
    forget()
    studio.redraw()
    save(settings.pose)
  })
  window.addEventListener('resize',()=>show(settings.pose))
  async function update(state){
    const begin=performance.now()
    const {unit,model,neighbours,updates,buildMs,detail}=await construct({
      id,selection,component,variant,part,specimen,arguments:editor?.args,elevation:params.get('elevation'),...state})
    if(component){
      drawing=await import('./oxprofiles.js')
      face.hidden=true
      subject=unit
    }
    const cost=report(unit,model.id,{previous})
    const f=elevation(model,detail?.elevation||face.value||(surveyKey?params.get('elevation'):settings.face)||params.get('elevation'))
    face.replaceChildren(...model.elevations.map(x=>new Option(x.id,x.id)))
    face.value=f.id
    if(!studio){
      studio=await loadViewer()
      if(settings.time)time.value=settings.time
      if(settings.weather)weather.value=settings.weather
      time.onchange()
    }
    const edited=current&&neighbours.some(u=>updates.includes(u.key))
    if(edited){
      old.src=$('drawing').hidden?$('view').toDataURL():$('drawing').src
      toggle(false)
      compare.disabled=false
    }
    await studio.replace(neighbours,model,detail)
    if(!current){current=model;show(settings.pose)}
    else if(!$('drawing').hidden)drawDiagram()
    else studio.redraw()
    describe(model,cost,unit)
    if(detail){
      const {width,height,depth}=detail
      $('metrics').textContent+=String.fromCharCode(10)+width.toFixed(3)+' × '+height.toFixed(3)+' m'
      if(depth.glassMm.length)$('metrics').textContent+=' · glass '+depth.glassMm.join(' / ')+' mm'
    }
    const changes=component?part:updates.length===1?updates[0]:updates.length+' groups'
    const label=current?changes+' · '+buildMs+' ms geometry':params.has('touch')?'Touch':'Desktop'
    $('status').textContent=label+' · '+Math.round(performance.now()-begin)+' ms total'+(unit.issues.length?'':' · Checks clear')
    current=model
    if(!component){
      if(board)board.refresh(model,f)
      else if(surveyButton.hidden&&surveyKey)await surveyButton.onclick()
      surveyButton.hidden=false
    }
    previous=cost
  }
  async function poll(){
    try{
      const state=await (await fetch('/changes')).json()
      if(restart!==undefined&&restart!==state.restart){location.reload();return}
      restart=state.restart
      const key=JSON.stringify([state.versions,editor?.revision])
      if(last!==key){last=key;await update(state)}
    }catch(error){
      $('status').textContent='Update failed · showing last successful view'
      $('error').textContent=error.message
    }finally{
      setTimeout(poll,document.hidden?1500:250)
    }
  }
  await poll()
}
