import * as T from 'three'
import {bark as wood} from './treeMaterials.js'
import {random} from './wood.js'
import {boundaryRun} from './parcelsPlan.js'
import {grades} from './boundaryRuns.js'
import {thornSection} from './thornSections.js'
import {foliage,kinds} from './hedgeLeaves.js'
import {fieldWall} from './fieldWalls.js'
import {recordMargins,soilNoise} from './groundRegion.js'

const bark=wood.clone()
bark.vertexColors=true
bark.side=T.DoubleSide
const stone=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const earth=stone.clone()
earth.defines={EARTH_BANK:1}
const thorn={hawthorn:.73,blackthorn:.16,hazel:.06,maple:.05}
const forms=new Map(),workshops=new WeakMap()

// All three views of a section occupy the same planting frame. Keep a
// single set of instance transforms and bound the union, including the
// occasional high shoot and the wider foot of the coarse winter wood.
function profiles(near,middle,horizon){
  const bounds=new T.Box3()
  for(const g of [near,middle,horizon]){
    if(!g.boundingBox)g.computeBoundingBox()
    bounds.union(g.boundingBox)
  }
  return {near,middle,horizon,bounds}
}
function section(type,variant,woody,short){
  const key=type+variant+(short?'s':'')
  let form=forms.get(key)
  if(!form){
    if(woody){
      const make=detail=>thornSection(type,variant,detail,short?2:6)
      const a=make('near'),b=make('middle'),c=make('horizon')
      form={body:profiles(a.wood,b.wood,c.wood),leaves:profiles(a.leaves,b.leaves,c.leaves),
        ivy:profiles(a.ivy,b.ivy,c.ivy)}
    }else{
      const basic=variant&&(type==='wall'||type==='mortared')&&section(type,0,false,false).body
      form={earth:type==='bank'||type==='ditch',body:profiles(fieldWall(type,variant,'near'),
        basic?basic.middle:fieldWall(type,variant,'middle'),basic?basic.horizon:fieldWall(type,variant,'horizon'))}
    }
    forms.set(key,form)
  }
  return form
}

function draw(scene,groups){
  const matrix=new T.Matrix4(),box=new T.Box3(),colour=new T.Color()
  for(const {form,species,values} of groups.values()){
    const count=values.length/18
    const body=new T.InstancedMesh(form.body.middle,species?bark:form.earth?earth:stone,count)
    // Reuse each section's planting frame. Only the deciduous sprays
    // drop out in snow or after autumn leaf fall.
    function canopy(shapes,name){
      const leaves=new T.InstancedMesh(shapes.middle,foliage(name),0)
      leaves.instanceMatrix=body.instanceMatrix
      leaves.count=count
      leaves.userData.species=name
      return leaves
    }
    const leaves=species&&canopy(form.leaves,species)
    const ivy=species&&!kinds[species]?.evergreen&&canopy(form.ivy,'ivy')
    const bounds=new T.Box3().copy(form.body.bounds)
    if(leaves)bounds.union(form.leaves.bounds)
    if(ivy)bounds.union(form.ivy.bounds)
    const extent=new T.Box3()
    for(let i=0,j=0;i<count;i++,j+=18){
      matrix.fromArray(values,j)
      body.setMatrixAt(i,matrix)
      extent.union(box.copy(bounds).applyMatrix4(matrix))
      const tone=values[j+16]
      body.setColorAt(i,colour.setHex(species?0x645646:0xffffff).multiplyScalar(.5+.5*tone))
      if(leaves)leaves.setColorAt(i,colour.setHex(values[j+17]).multiplyScalar(tone))
      if(ivy)ivy.setColorAt(i,colour.setHex(kinds.ivy.tint).multiplyScalar(tone))
    }
    function add(mesh,{near,horizon}){
      mesh.userData={...mesh.userData,level:true,field:true,nearShape:near,nearRange:105,
        horizonShape:horizon,levels:[{range:1850,count}]}
      mesh.boundingSphere=extent.getBoundingSphere(new T.Sphere())
      mesh.boundingSphere.radius+=.02
      mesh.castShadow=!form.earth
      mesh.receiveShadow=true
      scene.add(mesh)
    }
    add(body,form.body)
    if(leaves)add(leaves,form.leaves)
    if(ivy)add(ivy,form.ivy)
  }
}

function palette(mix){
  const list=Object.entries(typeof mix==='string'?{[mix]:1}:mix)
  if(!list.length||list.some(([name,w])=>!kinds[name]||!(w>0)))throw Error('Invalid hedge species')
  const total=list.reduce((sum,[,w])=>sum+w,0)
  return sample=>{
    let r=sample*total
    for(const [name,weight] of list)if((r-=weight)<=0)return name
  }
}

function plant(groups,run,local){
  const {points,management:type,brush,height,width}=run
  const woody=type==='laid'||type==='overgrown'||type==='trimmed'
  const [a,b]=points[0]
  const rand=random(run.seed??(Math.imul(Math.round(a*40),73856093)^Math.imul(Math.round(b*40),19349663)))
  const pick=woody&&palette(run.species??thorn)
  const dir=woody||type==='bank'?brush:1
  let name='',remaining=0
  grades(run,local,(x,y,z,c,s,length,rise,cross,cheek)=>{
    let variant=cheek,stature=height
    if(woody){
      // Blackthorn suckers and laid lengths of quickset run in company.
      // Change age and species independently. A missing stool is local
      // to a section and does not break the whole line at a splice.
      if(remaining<=0){
        name=pick(rand())
        remaining=9+rand()*29
      }
      remaining-=length
      const age=rand()
      const failure=type==='overgrown'?.24:kinds[name].evergreen?0:.09
      // Rotate the location of an old head within a length, including
      // on county lines where many species share a single leaf map.
      variant=age<failure?2:age<.43?1:type==='trimmed'||age<.68?0:age<.84?3:4
      // A stretch left between cuts rises as a group. Keep the woven
      // binder at the same height right through the next splice.
      if(type!=='laid')stature*=1+(type==='overgrown'?.16:.046)*soilNoise(x*.047,z*.047)
    }
    const short=woody&&length<5.9
    // A county cell contains many short contours and small colonies of
    // thorn. Keep their actual tints on the instances, but draw them as
    // one mixed spray. The district surveys retain individual leaf cuts.
    if(type==='bank'&&dir<0)variant=(variant&1)*2+(variant>>1)
    const form=section(type,variant,woody,short)
    const key=local?[Math.floor(x/320),Math.floor(z/320),form.body.near.id,name].join():form
    let group=groups.get(key)
    if(!group){
      group={form,species:woody&&!local?'mixed':name,values:[]}
      groups.set(key,group)
    }
    const scale=dir/(short?3.6:10.8),along=length*scale,across=width*dir
    group.values.push(c*along,rise*scale,s*along,0,0,stature,0,0,-s*across,cross*dir,c*across,0,
      x,y+(run.lift??0),z,1,woody?.88+.23*rand():.96+.08*rand(),woody?kinds[name].tint:0)
  })
}

// Field cells arrive in survey metres, already clipped by the field
// network. District workshops carry the survey transform themselves.
// Collect their many individual calls once, before the workshop closes.
export function fieldHedges(scene,runs,margins=true){
  if(!runs.length)return
  const local=!!scene.obstacle
  let groups=workshops.get(scene)
  if(!groups){
    groups=new Map()
    if(local){
      workshops.set(scene,groups)
      scene.beforeBatch(()=>{
        workshops.delete(scene)
        draw(scene,groups)
      })
    }
  }
  const cuts=[]
  for(const line of runs){
    const run=boundaryRun(line)
    if(!run)continue
    const {management,points,width,obstacle=true}=run
    if(local&&obstacle&&management!=='ditch'&&management!=='bank'){
      for(let i=1;i<points.length;i++){
        const [a,b]=points[i-1],[x,z]=points[i]
        scene.obstacle((a+x)/2,(b+z)/2,Math.hypot(x-a,z-b),width,-Math.atan2(z-b,x-a))
      }
    }
    plant(groups,run,local)
    if(margins)cuts.push(run)
  }
  if(cuts.length)recordMargins(cuts)
  if(!local)draw(scene,groups)
}
