// A unit is the smallest author-controlled function we can replay safely.
// A shop in a row owns its own buffers. Colleges keep their shared ranges.
import * as T from 'three'
import {workshop} from '/src/core/scene.js'
import {withSite} from '/src/core/site.js'
import {world,angle} from '/src/survey/southRoads.js'
import {architectureSurvey} from './oxarchitecture.js'
import {geometry} from './oxgeometry.js'
import {marketFloor} from '/src/districts/central/hall.js'
import {buildingCost,costDelta} from './oxbuildingcost.js'
import {errors} from './oxowners.js'
import {plates} from '/src/viewer/map.js'

marketFloor()
const broad=[
  ['colleges/balliol','balliol'],
  ['districts/broad/balliolCabStand','balliolCabStand']
]
const jericho=[['districts/west/jerichoCourts','jerichoCourts']]
const high=[
  ['districts/central/highBrasenose','highBrasenose','highBrasenoseIds'],
  ['districts/central/high','high','highIds'],
  ['districts/central/highNorthFronts','northShops','northShopIds'],
  ['districts/central/highNorthFronts','wardensLodgings'],
  ...['kingEdward','westShops','cooper','eastShops'].map(name=>['districts/central/highSouth',name]),
  ['colleges/lincoln','lincoln'],
  ['colleges/radcliffeColleges','radcliffeColleges','ground'],
  ['districts/radcliffe/radcliffeMary','radcliffeMary'],
  ['colleges/highSouthUniversity','universityCollege','ground'],
  ['university/highSouthSchools','examinationSchools','ground'],
  ['colleges/queensCollege','queensCollege'],
  ['colleges/magdalenStreet','magdalenStreet','ground']
]
const cornmarket=[
  ...['michael','traders','northEnd'].map(name=>['districts/central/northgate',name]),
  ['districts/central/cornmarketHead','cornmarketHead','headIds'],
  ['districts/central/marketYards','goldenEntrance'],
  ...['ploughRow','banks','crownRow','eastCorner'].map(name=>['districts/central/cornmarketWest',name]),
  ['colleges/frewinGate','frewinGate'],
  ['districts/central/cornmarketEast','cornmarketEast','cornmarketEastIds'],
  ['districts/central/high','high','highIds']
]
const green=[
  ['districts/central/greenFront','greenFront'],
  ['districts/central/greenRanges','greenRanges'],
  ['districts/north/friarsEntry','friarsEntry'],
  ['districts/north/redLionFront','redLionFront'],
  ['districts/north/redLionYards','redLionYards'],
  ['districts/north/redLionSouth','redLionSouth'],
  ['districts/george/georgeNorth','marketShops'],
  ['districts/george/georgeNorth','brigade'],
  ['districts/george/georgeNorth','chapels'],
  ['districts/george/georgeNorth','theatreHouses'],
  ['districts/george/georgeNorth','theatre'],
  ['districts/west/worcester','dispensary']
]
const wallingford=['wallingfordHigh','wallingfordCrowmarsh','wallingfordUnion','wallingfordCastle','wallingfordStation','wallingfordWest','wallingfordMarket','wallingfordRiver','wallingfordSouth']
  .map(name=>['districts/south/'+name,name])
const hensington=[['districts/north/blenheimPark','hensingtonGate']]
const woodstockStation=[['rail/northStations','woodstockStation']]
const woodstock=['woodstockHigh','woodstockMarket','woodstockSouth','woodstockGas','woodstockNorth','woodstockSchool','woodstockCentre']
  .map(name=>['districts/north/'+name,name])
const witneyNorth=['witneyMills','witneyWestEnd','westEndYards','woodGreen','witneyNewland']
  .map(name=>['districts/north/'+name,name])
// Keep the groups stable for the workshop cache. Bridge Street's
// numbered plots are split between the approaches and Staple Hall.
const witneyGroups=[
  [/^witney\/(bridge-|staple-hall)/,[
    ['districts/north/witneyBridge','witneyBridge'],
    ['districts/north/witneyApproaches','witneyApproaches'],
    ['districts/north/witneyStaple','millNeighbours'],
    ['districts/north/witneyStaple','stapleHall']
  ]],
  [/^witney\/(butter-cross|town-hall|st-mary\/|holloways|church-green-|market-square-)/,[['districts/north/witneyGreen','witneyGreen']]],
  [/^witney\/(old-rectory|rectory-|mount-)/,[['districts/north/witneyPalace','witneyPalace']]],
  [/^witney\/(blanket-hall|millins-yard-)/,[
    ['districts/north/witneyHall','blanketHall'],
    ['districts/north/witneyHall','engineHouse']
  ]],
  [/^(witney-goods\/|witney\/(passenger-station|signal-box|down-shelter))/,[['districts/north/witneyStation','witneyStation']]],
  [/^(witney(-mills)?|mill-street)\//,witneyNorth]
]
const stages=new Map()
function build(fn,arg){
  const root=new T.Group(),group=new T.Group()
  const rigid=workshop(group,true,{architecture:true}),lots=workshop(group)
  const [x,z]=world(0,0)
  group.position.set(x,0,z)
  group.rotation.y=-angle
  root.add(group)
  const ground=arg==='ground'?workshop(root,true):null
  errors.length=0
  withSite(rigid,()=>fn(ground??arg??lots))
  rigid.finish()
  lots.finish()
  ground?.finish()
  root.updateMatrixWorld(true)
  const issues=[],models=architectureSurvey(root,issues)
  issues.push(...errors)
  return {root,models,issues,geometry:geometry(root),reports:new Map()}
}
function report(unit,id,{limit=8,previous}={}){
  if(!unit.reports.has(id))unit.reports.set(id,buildingCost(unit.root,id,{limit:Infinity}))
  const cost={...unit.reports.get(id)}
  cost.delta=costDelta(cost,previous,limit)
  for(const key of ['largest','details','opportunities'])cost[key]=cost[key].slice(0,limit)
  return cost
}

async function load({id,versions,action}){
  const before=performance.now()
  const witney=witneyGroups.find(([pattern])=>pattern.test(id))
  const district=id.startsWith('wallingford/')?wallingford:
    id.startsWith('woodstock/hensington-')?hensington:
    id.startsWith('woodstock/station-')?woodstockStation:
    id.startsWith('woodstock/')?woodstock:witney?witney[1]:
    /^(gloucester-green\/|friars-entry\/|red-lion\/|george\/|george-corn-exchange$|worcester-)/.test(id)?green:
    id.startsWith('cornmarket/')?cornmarket:id.startsWith('jericho/')?jericho:/^(broad-street|balliol)\//.test(id)?broad:high
  const stage=stages.get(district)??new Map()
  const next=new Map(),updates=[]
  const modules=await Promise.all(district.map(async ([path,fn,kind])=>{
    const file='src/'+path+'.js',version=versions[file]||0
    const module=await import('/'+file+(version?'?v='+version:''))
    const items=kind&&kind!=='ground'?[...module[kind]]:[kind]
    if(fn==='high')items.push('other')
    return {fn,file,version,module,items}
  }))
  // For costs, a known single plot never needs the surrounding street.
  const single=action==='cost'&&modules.some(m=>m.items.includes(id))
  for(const {fn,file,version,module,items} of modules){
    for(const arg of items){
      const key=arg&&arg!=='ground'&&arg!=='other'?arg:fn
      if(single&&key!==id)continue
      const cached=stage.get(key)
      if(cached&&cached.version===version&&cached.file===file){next.set(key,cached);continue}
      const unit=build(module[fn],arg)
      if(cached?.geometry.key===unit.geometry.key){
        next.set(key,{...cached,version,models:unit.models,issues:unit.issues})
      }else{
        next.set(key,{...unit,version,file,key})
        updates.push(key)
      }
    }
  }
  const units=[...next.values()]
  const hits=units.flatMap(unit=>unit.models.filter(b=>b.id===id).map(model=>({unit,model})))
  if(hits.length!==1)throw Error(hits.length?'Duplicate building ID '+id:'No workshop building found for '+id)
  const {unit,model}=hits[0]
  if(single)stage.set(id,unit)
  stages.set(district,single?stage:next)
  const [a,b]=model.origin
  const neighbours=units.filter(u=>u===unit||u.models.some(m=>
    Math.hypot(m.origin[0]-a,m.origin[1]-b)<65+(m.width+model.width)/2))
  // Lighting changes material and geometry wrappers. Capture source counts first.
  if(action!=='cost')for(const u of neighbours)for(const b of u.models)report(u,b.id)
  return {unit,model,neighbours,updates,buildMs:Math.round(performance.now()-before)}
}
function elevation(model,id){
  const face=model.elevations.find(f=>f.id===(id||'front'))??(!id&&model.elevations[0])
  if(!face)throw Error('Choose an elevation from '+model.elevations.map(f=>f.id).join(', '))
  return face
}
let viewer
async function loadViewer(){
  return viewer??=await (await import('./oxviews.js')).viewer()
}
export async function query(req){
  const {unit,model,neighbours,updates,buildMs}=await load(req)
  const cost=report(unit,model.id,req)
  const result={model,cost,issues:unit.issues,buildMs,update:updates.length?updates:'cached'}
  if(req.action==='cost'){
    result.plates=plates
    result.neighbours=Object.fromEntries(neighbours.flatMap(u=>u.models.map(m=>[m.id,m.outline])))
  }
  if(req.action==='sheet'){
    const face=elevation(model,req.elevation),studio=await loadViewer()
    studio.replace(neighbours,model)
    result.elevation=face.id
    result.tiles=await studio.sheet(model,face,req)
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
    ...cost.opportunities.map(o=>o.reason),cost.scope
  ].filter(Boolean).join('\n')
}
export async function start(){
  const params=new URLSearchParams(location.search),id=params.get('id')
  const store='camera/'+location.search
  const settings=JSON.parse(sessionStorage.getItem(store)||'{}')
  const preset=$('preset'),face=$('face'),compare=$('compare'),old=$('previous')
  const time=$('time'),weather=$('weather')
  const {presets}=await import('./oxviews.js')
  for(const p of presets)preset.add(new Option(p[0].toUpperCase()+p.slice(1),p))
  preset.value=settings.preset??'street'
  $('title').textContent=id
  document.title=id+' · Oxford'
  let current,previous,studio,last,restart
  function save(pose){
    Object.assign(settings,{pose,preset:preset.value,face:face.value,time:time.value,weather:weather.value})
    sessionStorage.setItem(store,JSON.stringify(settings))
  }
  function toggle(show){
    old.hidden=!show
    compare.setAttribute('aria-pressed',show)
    compare.textContent=show?'Current':'Previous'
  }
  function forget(){
    toggle(false)
    old.removeAttribute('src')
    compare.disabled=true
  }
  function show(pose){
    if(!current)return
    forget()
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
    const {unit,model,neighbours,updates,buildMs}=await load({id,...state})
    const cost=report(unit,id,{previous})
    const f=elevation(model,face.value||settings.face||params.get('elevation'))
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
      old.src=$('view').toDataURL()
      toggle(false)
      compare.disabled=false
    }
    studio.replace(neighbours,model)
    if(!current)studio.show(model,f,preset.value,settings.pose,p=>{forget();save(p)})
    else studio.redraw()
    describe(model,cost,unit)
    const changes=updates.length===1?updates[0]:updates.length+' groups'
    const label=current?changes+' · '+buildMs+' ms geometry':params.has('touch')?'Touch':'Desktop'
    $('status').textContent=label+' · '+Math.round(performance.now()-begin)+' ms total'+(unit.issues.length?'':' · Checks clear')
    current=model
    previous=cost
  }
  async function poll(){
    try{
      const state=await (await fetch('/changes')).json()
      if(restart!==undefined&&restart!==state.restart){location.reload();return}
      restart=state.restart
      const key=JSON.stringify(state.versions)
      if(last!==key){last=key;await update(state)}
    }catch(error){
      $('error').textContent=error.message
    }finally{
      setTimeout(poll,document.hidden?1500:250)
    }
  }
  await poll()
}
