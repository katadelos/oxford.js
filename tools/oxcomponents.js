// The catalogue selects a real call on a real elevation. All measurements
// and material choices stay with the production builders.
import {facade,facingDepth} from '/src/core/facade.js'
import {site as hostSite} from '/src/core/site.js'
import {placed} from '/src/core/placement.js'
import {buildingCost} from './oxbuildingcost.js'
import {capture,measure,diagram} from './oxprofiles.js'
export {diagram}

const catalogue=await (await fetch('/tools/oxcomponents.json')).json()
const specimens=new Map()

function resolve({component,variant,elevation,part,specimen}){
  if(specimen)return {id:component,variant,elevation,part,building:specimen.id,module:'architecture/building',specimen}
  const target=catalogue.find(t=>t.id===component)
  if(!target)throw Error('Unknown component '+component)
  for(const v of target.variants){
    if(variant&&v.id!==variant)continue
    for(const site of [v,...v.also??[]]){
      if((part&&part!==site.part)||(elevation&&elevation!==site.elevation))continue
      return {...target,sample:v.sample,variant:v.id,elevation:site.elevation,part:site.part}
    }
  }
  throw Error('No matching variant or aperture on '+component)
}

// A slice of the core and the real cut leaf. Keep the full frame, including
// the survey pivot of an off-centre aperture, but omit the other elevations.
function wall({frame,spec},building,base){
  const width=frame.w,top=spec.eaves,depth=spec.frontDepth??facingDepth
  const model=building(frame,{...spec,width,base})
  frame.box(0,(base+top)/2,-depth-.25,width,top-base,.5,spec.wall)
  frame.cut=facade(frame,width,top,base,spec.wall,depth)
  return {f:model.elevation('front',frame,{base}),backing:depth}
}

function construct(target,source,{building},{face,run},{gableFace}){
  const {recipe,part,elevation}=target
  if(target.specimen){
    const {opening,origin,yaw,datum,width,base,top,wall:material,id,period,source}=target.specimen
    const pivot=hostSite(0,0,...origin,-yaw)
    const frame=placed(pivot,0,0,0,datum-pivot.datum)
    frame.w=width
    const model=building(frame,{id,period,source,width,wall:material,base,eaves:top,depth:opening.leaf+.5})
    frame.box(0,(base+top)/2,-opening.leaf-.25,width,top-base,.5,material)
    frame.cut=facade(frame,width,top,base,material,opening.leaf)
    model.elevation(elevation,frame).opening(opening)
    return opening.leaf
  }
  if(target.sample){
    // Catalogue dimensions exercise the production emitter in isolation.
    // Construction specimens carry no historical plot or city footprint.
    const {width,height,depth,base=0,args}=target.sample
    const frame=hostSite(0,0,0,0)
    if(recipe==='flatArch'){
      const wall={role:'brick',tint:args.field}
      const model=building(frame,{id:target.building,width,depth,base,eaves:height,wall,
        source:'Construction specimen',period:1900})
      const f=model.elevation(elevation,frame,{skin:true})
      f.part(part,{x:0,y:height/2,width,height,kind:recipe})
      f.opening({id:'sash',kind:'sash',x:0,y:1.084,width:args.width,height:1.672,lights:1,rows:2})
      source.flatArch(f,{...args,positions:[{x:0,y:1.92}]})
      for(const k of [-1,1])source.brickPanel(f,{width:.342,rows:22,pattern:['Aa','Ab'],
        palette:{a:args.brick,b:args.field},mirror:k<0,positions:[{x:k*(args.width+.342)/2,y:.248}]})
      source.brickPanel(f,{width,rows:3,pattern:['A','AB','A'],palette:{a:args.brick,b:args.field},
        positions:[{x:0,y:2.27}]})
      return facingDepth
    }
    const model=building(frame,{id:target.building,width,depth,base,eaves:base+height,
      source:'Construction specimen',period:1900,wall:'#bba886'})
    const f=model.elevation(elevation,frame)
    f.part(part,{x:0,y:base+height/2,width,height,kind:recipe})
    source[recipe](f,args)
    return
  }
  if(target.building.startsWith('covered-market/'))return source[recipe](part)
  if(recipe==='randolphDetail'){
    const entrance=part==='entrance',frame=hostSite(0,0,0,0)
    const [width,base,eaves]=entrance?[4.96,-.77,6.42]:part==='stair'?[2.8,6.37,14.53]:part==='rose'?[2.26,19.9,21.96]:
      part==='dining-left'?[3.42,.825,6.37]:[2.41,6.37,10.56]
    const backing=entrance?2.82:facingDepth,wall={role:'brick',tint:'#c4a783'}
    const model=building(frame,{id:target.building,width,base,eaves,depth:backing+.36,wall,period:1908,
      source:'Taunt POX0146869, POX0146872 and POX0146874. Profiles from Street View, June 2022 and July 2026.'})
    frame.box(0,(base+eaves)/2,-backing-.18,width,eaves-base,.36,wall)
    if(entrance)for(const k of [-1,1])frame.box(k*(width-facingDepth)/2,(base+eaves)/2,
      -(backing+facingDepth)/2,facingDepth,eaves-base,backing-facingDepth,wall)
    source.randolphDetail(model.elevation(elevation,frame,{skin:true}),part,0)
    return backing
  }
  if(recipe==='sixteenEntrance'){
    const spec=source.sixteenSite(),frame=run(...spec.from,...spec.to)
    const {f,backing}=wall({frame,spec},building,-1.3)
    source.sixteenEntrance(f)
    return backing
  }
  if(recipe==='meadowOriel'||recipe==='northOriel')return source[recipe]()
  if(recipe==='palaceDetail')return source.palaceDetail(target.building,elevation,part)
  if(recipe==='maryDetail')return source.maryDetail(target.building,part)
  if(['balliolFlower','danbyDetail','schoolsDetail','ruskinDetail','libraryDetail','chapelWindow','highWindow','tomWindow','hallWindow','towerLight','cathedralWindow','meadowWindow','dormerWindow','returnWindow','gateCrown','projectionWindow'].includes(recipe))return source[recipe](part)
  const site=source.westWall()
  if(recipe==='westLight'){
    const {f,backing}=wall(site,building,-1.42)
    const [kind,bay,floor]=part.split('-')
    source.westLight(f,+bay,kind==='room'?+floor:kind)
    return backing
  }
  const {frame,spec}=site
  const model=building(frame,{...spec,width:frame.w})
  const f=model.elevation('front',frame)
  if(recipe==='westDormer'){
    source.westDormer(f,+part.split('-')[1])
  }else if(recipe==='atticLight'){
    const i=+elevation.split('-').at(-1),site=source.dormerSite(i)
    const {x,z,width,base,eaves,rise}=site
    const cut=gableFace(face(f,x,z),site)
    source.atticLight(f.elevation('attic-'+i,cut,{width,base,top:eaves+rise}))
  }else throw Error('Missing component builder '+recipe)
}

export async function component(req,build){
  const start=performance.now(),target=resolve(req)
  const {id,variant,building,elevation,part,assembly}=target
  const key=[building,id,variant,elevation,part].join('/')
  const files=[target.module,'architecture/building','architecture/range','architecture/gable']
    .map(path=>'src/'+path+'.js')
  const versions=files.map(file=>req.versions[file]||0)
  if(target.sample&&req.arguments){
    target.sample={...target.sample,args:req.arguments}
    versions.push(JSON.stringify(req.arguments))
  }
  if(req.specimen)versions.push(JSON.stringify(req.specimen))
  let unit=specimens.get(key)
  const updates=[]
  if(!unit||unit.version!==versions.join('/')){
    const modules=await Promise.all(files.map((file,i)=>import('/'+file+(versions[i]?'?v='+versions[i]:''))))
    let backing
    unit=capture(()=>build(()=>{backing=construct(target,...modules)},undefined,true))
    unit.key=key
    unit.version=versions.join('/')
    const [model]=unit.models
    if(unit.models.length!==1||model.id!==building)throw Error('Expected only '+building+' for '+key)
    const face=model.elevations.find(f=>f.id===elevation)
    const child=assembly&&model.elevations.find(f=>f.id===elevation+'-'+part)
    const aperture=child?{x:modules[0].dormerSite(+part.split('-')[1]).x,y:(child.top+child.base)/2,
      width:child.width,height:child.top-child.base}:[...face.openings,...face.parts].find(p=>p.id===part)
    if(!aperture)throw Error('Builder did not emit '+key)
    const {x,y,width,height}=aperture
    unit.detail={id,variant,elevation,part,x,y,width,height,z:aperture.z,assembly:!!assembly}
    const cost=buildingCost(unit.root,model.id,{limit:Infinity,feature:assembly?null:unit.detail})
    if(!cost.triangles)throw Error('No geometry attributed to '+key)
    unit.reports.set(model.id,cost)
    measure(unit,face,aperture,backing)
    specimens.set(key,unit)
    updates.push(key)
  }
  return {unit,model:unit.models[0],neighbours:[unit],updates,detail:unit.detail,
    buildMs:Math.round(performance.now()-start)}
}
