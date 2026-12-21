// Production materials and street lighting, limited to the survey around
// the selected frontage. This module is never loaded for building costs.
import * as T from 'three'
import {OrbitControls} from '/lib/OrbitControls.js'
import {disposeInstanceShape} from '/src/core/scene.js'
import {world} from '/src/survey/southRoads.js'
import {heightAt} from '/src/landscape/terrain.js'
import {environment} from '/src/lighting/environment.js'
import {daylight} from '/src/lighting/daylight.js'
import {cameraKey} from './oxgeometry.js'
import {lightPlan,attachFixtures} from '/src/lighting/night.js'

const $=id=>document.getElementById(id)
export const presets=['elevation','street','left','right','entrance','roof','night','context']
async function ground([a,b]){
  const {plotscape}=await import('/src/survey/plotscape.js')
  const root=new T.Group(),[x,z]=world(a,b)
  root.userData.near=(u,v,U,V)=>Math.max(u,U)>a-110&&Math.min(u,U)<a+110&&Math.max(v,V)>b-110&&Math.min(v,V)<b+110
  root.userData.pavement=plotscape(root).pavement
  const geometry=new T.PlaneGeometry(320,320,240,240).rotateX(-Math.PI/2).translate(x,0,z)
  const positions=geometry.attributes.position
  for(let i=0;i<positions.count;i++)positions.setY(i,heightAt(positions.getX(i),positions.getZ(i)))
  geometry.computeVertexNormals()
  const material=new T.MeshLambertMaterial()
  material.name='Oxford ground'
  const land=new T.Mesh(geometry,material)
  land.userData.level=true
  land.receiveShadow=true
  root.add(land)
  return root
}
// A narrow lane can have no kerbs at all. Stop short of the first wall
// between the chosen detail and the camera, including on oblique views.
function clearFraction(units,model,x,z,dx,dz){
  const length=Math.hypot(dx,dz)
  let fraction=1
  for(const unit of units)for(const other of unit.models){
    if(other===model||!other.outline?.length)continue
    let [a,b]=other.outline.at(-1)
    for(const [u,v] of other.outline){
      const ex=u-a,ez=v-b,det=dx*ez-dz*ex
      if(Math.abs(det)>1e-8){
        const t=((a-x)*ez-(b-z)*ex)/det
        const along=((a-x)*dz-(b-z)*dx)/det
        if(t*length>.5&&along>=0&&along<=1)fraction=Math.min(fraction,Math.max(.5/length,t-.8/length))
      }
      a=u;b=v
    }
  }
  return fraction
}
function frame(model,face,name,aspect,part,pavement,units,saved){
  const {origin:[a,b],datum,width,yaw}=face,c=Math.cos(yaw),s=Math.sin(yaw)
  function point(x,y,z){
    const [X,Z]=world(a+c*x+s*z,b-s*x+c*z)
    return new T.Vector3(X,y+datum,Z)
  }
  // The same aperture frame can be checked in its isolated host and in the
  // assembled range. Eye height is relative to the part, even on upper floors.
  if(['front','oblique','below','detail'].includes(name)||part&&typeof part==='object'){
    const item=part&&typeof part==='object'?part:[...face.parts,...face.openings,...model.parts].find(p=>p.id===part)
    if(!item)throw Error('Select a valid --part on '+face.id+' for '+name)
    const {x=0,y,width:w,height:h}=item
    if(!(w>0&&h>0&&Number.isFinite(x+y)))throw Error('No measured bounds for '+part)
    const span=saved?.span??item.span??1.34*Math.max(w,aspect*h)
    const target=saved?new T.Vector3(...saved.target):point(x,y,0)
    const d=span/aspect*1.38
    const offset=name==='oblique'?d*.76:0,drop=name==='below'?d*.74:0
    const position=saved?new T.Vector3(...saved.position):point(x+offset,y-drop,Math.sqrt(d*d-offset*offset-drop*drop))
    const fov=saved?.fov??42
    const camera=name==='front'?new T.OrthographicCamera(-span/2,span/2,span/aspect/2,-span/aspect/2,.01,100):
      new T.PerspectiveCamera(fov,aspect,.01,100)
    camera.position.copy(position)
    camera.lookAt(target)
    camera.updateMatrixWorld()
    return {camera,target,above:y,span,pose:{position:position.toArray(),target:target.toArray(),span,fov,above:y}}
  }
  const height=Math.max(face.top,model.eaves+(model.roof?.rise||0))
  const crown=model.roof?.rise?height+.8:height+Math.max(.75,height*.2)
  let above=crown/2,span=Math.max(width,crown*aspect)*1.1
  let x=0,offset=0,distance=11,eye=1.68,near=.07
  const top=name==='roof',flat=name==='elevation'
  if(flat){
    eye=above
    distance=7
  }else if(top){
    distance=Math.max(2,Math.max(width,model.depth)*.57)
    eye=height+distance*1.6
    offset=-distance*.42
  }else if(name==='entrance'){
    const detail=part?[...face.parts,...face.openings,...model.parts].find(p=>p.id===part):
      face.parts.find(p=>p.kind==='entrance')??face.parts[0]??face.openings[0]
    if(part&&!detail)throw Error('No part '+part+' in '+face.id)
    x=detail?.x??0
    above=detail?.y??1.75
    distance=Math.max(3,(detail?.height||3)*1.28,(detail?.width||2)*1.28/aspect)
    eye=Math.max(1.68,above-.4)
  }else{
    // Trace the normal from the façade across the carriageway, then step
    // just inside the opposite kerb. Narrow courts may have no second flag.
    for(let d=5;d<24;d+=.2){
      const p=point(0,0,d),far=point(0,0,d+.6)
      if(pavement(p.x,p.z,0)&&pavement(far.x,far.z,0)){distance=d+.6;break}
    }
    if(width<5&&height<6)distance=Math.min(distance,6)
    above=Math.min(height*.43,7.8)
    if(name==='context'){offset=-16;distance=9;above=3}
    else if(name==='left'||name==='right')offset=(name==='left'?-1:1)*Math.min(17,Math.max(7,width*.74))
  }
  const full=name==='street'||name==='night'
  let angle=0
  if(!top&&!saved){
    const clearance=u=>clearFraction(units,model,a+c*u,b-s*u,c*offset+s*distance,c*distance-s*offset)
    // An orthographic elevation has parallel sightlines. The centre can
    // face an open passage while a return obscures half the frontage.
    const fraction=flat?Math.min(clearance(0),clearance(-width*.47),clearance(width*.47)):clearance(x)
    distance*=fraction
    offset*=fraction
    if(full&&fraction<1){
      // Centre the angular extent of the façade. Aiming halfway up a
      // tall wall from a few metres away cuts the shopfront off.
      const low=Math.atan2(-eye,distance),high=Math.atan2(crown-eye,distance)
      above=eye+distance*Math.tan((high+low)/2)
      angle=(high-low)*180/Math.PI+2
    }
  }
  const target=point(x,above,top?-model.depth*.45:0),position=point(x+offset,eye,distance)
  if(!flat&&!top)position.y=heightAt(position.x,position.z)+eye
  if(saved){
    target.fromArray(saved.target)
    position.fromArray(saved.position)
    span=saved.span
    above=saved.above
  }
  const fov=saved?saved.fov:full?Math.max(Math.min(100,angle),
    T.MathUtils.clamp(2*Math.atan(span/(2*aspect*distance))*180/Math.PI,48,90)):58
  const camera=flat?new T.OrthographicCamera(-span/2,span/2,span/aspect/2,-span/aspect/2,near,400):
    new T.PerspectiveCamera(fov,aspect,near,400)
  camera.position.copy(position)
  camera.lookAt(target)
  camera.updateMatrixWorld()
  const pose={position:position.toArray(),target:target.toArray(),fov,span,above}
  return {camera,target,above,span,pose}
}

export function viewer(){
  const scene=new T.Scene(),canvas=$('view'),time=$('time'),weather=$('weather')
  const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
  const air=environment(scene,renderer)
  air.quality({street:46,town:135,shadow:1024,range:1})
  time.value='Midday'
  weather.value='Clear'
  time.onchange()
  let lights,street,focus,current=[],controls,active,sources,subject
  const shaded=new WeakSet(),originals=new WeakMap()
  function lighting(roots){
    const plan=lightPlan((mesh,fixtures)=>{
      if(!shaded.has(mesh))attachFixtures(mesh,fixtures)
    })
    for(const root of roots)root.traverse(mesh=>{
      if(!mesh.isMesh)return
      const {geometry,material}=mesh
      if(!originals.has(mesh))originals.set(mesh,{geometry,material})
      else Object.assign(mesh,originals.get(mesh))
      plan.collect(mesh)
      if(shaded.has(mesh))Object.assign(mesh,{geometry,material})
      shaded.add(mesh)
    })
    return {lamps:new Float32Array(plan.lamps),prismatic:new Uint8Array(plan.prismatic),atlas:plan.lightMap()}
  }
  function retire(root){
    root.traverse(mesh=>{
      if(!mesh.isMesh)return
      if(mesh.isInstancedMesh)mesh.dispose()
      if(mesh.geometry.attributes.fixture)disposeInstanceShape(mesh.geometry)
      if(!mesh.isInstancedMesh)mesh.geometry.dispose()
      if(mesh.userData.sign||mesh.material.name==='Oxford ground'){
        mesh.material.map?.dispose()
        mesh.material.dispose()
      }
    })
  }
  async function replace(units,model,detail){
    subject=detail
    const [a,b]=model.origin
    if(!detail&&(!focus||Math.hypot(a-focus[0],b-focus[1])>34)){
      if(street){scene.remove(street);retire(street)}
      street=await ground(model.origin)
      focus=model.origin
    }
    for(const u of sources??[])if(units.some(v=>v.key===u.key&&v.root!==u.root))retire(u.root)
    sources=units
    const next=units.map(u=>u.root)
    if(!detail)next.unshift(street)
    if(next.length===current.length&&next.every((u,i)=>u===current[i]))return
    for(const root of current)if(!next.includes(root))scene.remove(root)
    for(const root of next)if(root.parent!==scene)scene.add(root)
    scene.updateMatrixWorld(true)
    const fixtures=lighting(next)
    if(!lights)lights=daylight(scene,air.uniforms,renderer,true,fixtures)
    else{
      const pending=new T.Group()
      for(const root of next)if(!shaded.has(root))pending.add(root)
      for(const _ of lights.extend(pending,fixtures)){}
      if(pending.children.length)scene.add(...pending.children)
    }
    next.forEach(root=>shaded.add(root))
    current=next
    lights.deposits.invalidate(new T.Sphere(new T.Vector3(),Infinity))
    renderer.shadowMap.needsUpdate=true
  }
  function draw({camera,target}){
    const {x,y,z}=target
    camera.updateMatrixWorld()
    air.update(0,x,y,z,target.distanceTo(camera.position),camera,null)
    lights.deposits.update(camera.position,(_x,_z,_radius,visit)=>{
      for(const root of current)root.traverse(o=>{if(o.isMesh)visit(o)})
    })
    lights.shadows.render(camera,lights.shadows.select(camera),[])
    renderer.render(scene,camera)
  }
  function show(model,face,name,saved,onChange){
    controls?.dispose()
    const {clientWidth:w,clientHeight:h}=canvas.parentElement
    renderer.setSize(w,h,false)
    active=frame(model,face,name,w/h,subject,street?.userData.pavement,sources)
    const {camera,target}=active
    if(saved){
      camera.position.fromArray(saved.position)
      target.fromArray(saved.target)
      camera.zoom=saved.zoom
      camera.updateProjectionMatrix()
    }
    controls=new OrbitControls(camera,canvas)
    controls.target.copy(target)
    controls.update()
    controls.addEventListener('change',()=>{
      draw(active)
      onChange({position:camera.position.toArray(),target:target.toArray(),zoom:camera.zoom})
    })
    draw(active)
  }
  async function sheet(model,face,req){
    const [w,h]=req.size
    renderer.setSize(w,h,false)
    const result=[]
    for(const name of req.views){
      const view=frame(model,face,name,w/h,req.detail?{...req.detail,span:req.commonSpan}:req.part,street?.userData.pavement,sources,req.cameras?.[name])
      time.value=name==='night'?'Night':'Midday'
      time.onchange()
      const key=cameraKey(sources,view,req,name,air.uniforms.sunDir.value)
      const tile={name,span:view.span,above:view.above,key,camera:view.pose}
      result.push(tile)
      if(!req.raw&&await (await fetch('/cached?key='+key)).json())continue
      draw(view)
      tile.png=canvas.toDataURL().split(',')[1]
    }
    return result
  }
  return {replace,show,sheet,redraw:()=>draw(active)}
}
