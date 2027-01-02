// Production materials and street lighting, limited to the survey around
// the selected frontage. This module is never loaded for building costs.
import * as T from 'three'
import {OrbitControls} from '/lib/OrbitControls.js'
import {disposeInstanceShape} from '/src/core/instanceGeometry.js'
import {world} from '/src/survey/southRoads.js'
import {aim} from './oxcamera.js'
import {trimSurvey} from '/src/landscape/earthworks.js'
import {carriagewayHeight} from '/src/landscape/terrain.js'
import {laneWindow} from '/src/landscape/v2/fieldMap.js'
import {environment} from '/src/lighting/environment.js'
import {adaptation,vision} from '/src/lighting/vision.js'
import {studyTransport} from '/src/lighting/transport.js'
import {contactShade} from '/src/lighting/contact.js'
import {daylight} from '/src/lighting/daylight.js'
import {cameraKey,drawTree} from './oxgeometry.js'
import {closeStudy} from './oxclose.js'
import {lightPlan,attachFixtures} from '/src/lighting/night.js'

const $=id=>document.getElementById(id)
export const presets=['elevation','street','left','right','entrance','roof','night','context','distant']
async function ground([a,b],plan){
  const {plotscape}=await import('/src/survey/plotscape.js')
  const root=new T.Group(),[x,z]=world(a,b)
  const [w,n,e,s]=plan?.bounds??[a-80,b-80,a+80,b+80]
  root.userData.near=(u,v,U,V)=>Math.max(u,U)>w-30&&Math.min(u,U)<e+30&&Math.max(v,V)>n-30&&Math.min(v,V)<s+30
  if(plan)(await import('./oxstreet.js')).pave(root,plotscape,plan)
  else root.userData.pavement=plotscape(root).pavement
  const span=Math.max(320,Math.ceil(Math.hypot(e-w,s-n)+100))
  const geometry=new T.PlaneGeometry(span,span,span,span).rotateX(-Math.PI/2).translate(Math.round(x)+.5*(span%2),0,Math.round(z)+.5*(span%2))
  geometry.deleteAttribute('uv')
  const positions=geometry.attributes.position
  for(let i=0;i<positions.count;i++)positions.setY(i,carriagewayHeight(positions.getX(i),positions.getZ(i)))
  trimSurvey(geometry,carriagewayHeight)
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
function clearFraction(units,model,x,z,dx,dz,margin=.8){
  const length=Math.hypot(dx,dz)
  let fraction=1
  for(const unit of units)for(const other of unit.models){
    // Railings and open gates frame the approach. Stopping at their
    // plan edge can put the camera inside the projecting order behind.
    if(other===model||other.kind==='boundary'||!other.outline?.length)continue
    let [a,b]=other.outline.at(-1)
    for(const [u,v] of other.outline){
      const ex=u-a,ez=v-b,det=dx*ez-dz*ex
      if(Math.abs(det)>1e-8){
        const t=((a-x)*ez-(b-z)*ex)/det
        const along=((a-x)*dz-(b-z)*dx)/det
        if(t*length>.5&&along>=0&&along<=1)fraction=Math.min(fraction,Math.max(.5/length,t-margin/length))
      }
      a=u;b=v
    }
  }
  return fraction
}
function frame(model,face,name,aspect,part,pavement,units,saved,cutY,plane,shot){
  if(shot)face=shot.face
  const {origin:[a,b],datum,width,yaw}=face,c=Math.cos(yaw),s=Math.sin(yaw)
  function point(x,y,z){
    const [X,Z]=world(a+c*x+s*z,b-s*x+c*z)
    return new T.Vector3(X,y+datum,Z)
  }
  if(shot){
    const {x,y,z,offset,distance,drop}=shot
    const target=saved?new T.Vector3(...saved.target):point(x,y,z)
    const reach=saved?1:clearFraction(units,model,a+c*x+s*z,b-s*x+c*z,
      c*offset+s*distance,c*distance-s*offset,.21)
    const position=saved?new T.Vector3(...saved.position):
      point(x+offset*reach,y-drop*reach,z+distance*reach)
    if(!saved&&name==='approach')position.y=carriagewayHeight(position.x,position.z)+1.65
    // Open the lens when a wall opposite a side door limits the step back.
    const fov=saved?.fov??(name==='assembly'&&reach<1?
      Math.min(100,Math.atan(Math.tan(shot.fov*Math.PI/360)/reach)*360/Math.PI):shot.fov)
    const above=saved?.above??y
    const span=2*aspect*target.distanceTo(position)*Math.tan(fov*Math.PI/360)
    const camera=new T.PerspectiveCamera(fov,aspect,.01,200)
    camera.position.copy(position)
    camera.lookAt(target)
    camera.updateMatrixWorld()
    const targetPart=saved?.targetPart??shot.target
    const pose={position:position.toArray(),target:target.toArray(),span,fov,above,targetPart}
    const caption=[targetPart.label,name==='joint'?Math.round(span*100)+' cm across':null,
      targetPart.part&&targetPart.elevation+'/'+targetPart.part].filter(Boolean).join(' · ')
    return {camera,target,name,above,span,pose,caption}
  }
  // The same aperture frame can be checked in its isolated host and in the
  // assembled range. Eye height is relative to the part, even on upper floors.
  if(['front','oblique','below','detail'].includes(name)||part&&typeof part==='object'){
    const item=part&&typeof part==='object'?part:[...face.parts,...face.openings,...model.parts].find(p=>p.id===part)
    if(!item)throw Error('Select a valid --part on '+face.id+' for '+name)
    const {x=0,y,width:w,height:h}=item
    if(!(w>0&&h>0&&Number.isFinite(x+y)))throw Error('No measured bounds for '+part)
    const plan=name==='plan'||name==='soffit'||name==='soffit-raking'
    const {frontMm=0,rearMm=0}=item.depth??{}
    const projected=name==='oblique'||name==='below'||name==='rear'
    const z=item.z??(plan||projected?(frontMm-rearMm)/2000:0)
    const span=saved?.span??(plan?1.18*Math.max(w,aspect*(frontMm+rearMm)/1000):item.span??1.34*Math.max(w,aspect*h))
    const target=saved?new T.Vector3(...saved.target):point(x,y,z)
    let d=span/aspect*1.38
    if(projected)d+=Math.max(0,(frontMm+rearMm)/1000-Math.min(w,h)*.3)*.64
    if(plan)for(const unit of units)for(const {bounds} of unit.geometry.meshes)
      d=Math.max(d,bounds.max.y-target.y+1,target.y-bounds.min.y+1)
    const offset=name==='oblique'?d*.76:0,drop=name==='below'?d*.74:0
    const position=saved?new T.Vector3(...saved.position):plan?point(x,y+(name==='plan'?d:-d),z):
      point(x+offset,y-drop,z+(name==='rear'?-1:1)*Math.sqrt(d*d-offset*offset-drop*drop))
    const fov=saved?.fov??42
    const camera=plan||['front','rear','distant','neutral','raking','silhouette'].includes(name)?new T.OrthographicCamera(-span/2,span/2,span/aspect/2,-span/aspect/2,.01,Math.max(100,2*d)):
      new T.PerspectiveCamera(fov,aspect,.01,100)
    if(plan&&cutY!=null){
      const distance=d+(name==='plan'?1:-1)*(y-cutY)
      if(distance<=0||distance>=camera.far)throw Error('Cut outside plan camera range')
      camera.near=distance
      camera.updateProjectionMatrix()
    }
    camera.position.copy(position)
    if(plan)camera.up.copy(point(x,0,name==='plan'?-1:1).sub(point(x,0,0)))
    camera.lookAt(target)
    camera.updateMatrixWorld()
    return {camera,target,name,above:y,span,pose:{position:position.toArray(),target:target.toArray(),span,fov,above:y}}
  }
  const height=Math.max(face.top,model.eaves+(model.roof?.rise||0))
  const crown=model.roof?.rise?height+.8:height+Math.max(.75,height*.2)
  let above=crown/2,span=Math.max(width,crown*aspect)*1.1
  let x=0,offset=0,distance=11,eye=1.68,near=.07
  const top=name==='roof',flat=name==='elevation'||name==='distant'
  if(flat){
    if(plane){x=plane.offset??0;above=plane.above;span=plane.span}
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
  if(!flat&&!top)position.y=carriagewayHeight(position.x,position.z)+eye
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
  return {camera,target,name,above,span,pose}
}

// Workshop frames and cuts have no temporal history. Resolve contact
// shade once from their own depth, keeping the exact inspection camera.
function inspectionPass(renderer,air){
  const eye=adaptation(air,false)
  const pass=air.studyPass={value:0}
  const metered={value:true}
  const target=new T.WebGLRenderTarget(1,1,{samples:4,colorSpace:T.SRGBColorSpace,
    depthTexture:new T.DepthTexture(1,1)})
  const pixel=new T.Vector2(),inverse=new T.Matrix4()
  const material=new T.ShaderMaterial({
    uniforms:{pupil:eye.pupil,night:air.darkAdaptation,pass,metered,image:{value:target.texture},depth:{value:target.depthTexture},inverseLens:{value:inverse},pixel:{value:pixel}},
    depthTest:false,depthWrite:false,
    vertexShader:`
      varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader:`
      varying vec2 coord;
      ${vision}
      uniform int pass;
      uniform bool metered;
      uniform highp sampler2D image,depth;
      uniform mat4 inverseLens;
      uniform vec2 pixel;
      const float phase=0.;
      vec3 point(vec2 uv){
        vec4 v=inverseLens*vec4(2.*uv-1.,texture2D(depth,uv).r*2.-1.,1.);
        return v.xyz/v.w;
      }
      float metresPerPixel(vec3 p){
        return 2.*pixel.y*inverseLens[1][1]*(inverseLens[3][3]==1.?1.:-p.z);
      }
      ${contactShade(24)}
      void main(){
        gl_FragColor=texture2D(image,coord);
        if((pass==0||pass==6)&&texture2D(depth,coord).r<1.){
          vec4 local=contactLight(point(coord),gl_FragColor.rgb);
          gl_FragColor.rgb=pass==6?vec3(1.-local.a):local.rgb*(1.-local.a);
        }else if(pass==6)gl_FragColor.rgb=vec3(1.);
        if(metered&&pass==0)gl_FragColor.rgb=eyeResponse(gl_FragColor.rgb);
        #include <colorspace_fragment>
      }
    `
  })
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),material),screen=new T.OrthographicCamera()
  quad.frustumCulled=false
  return (scene,camera,adapt)=>{
    const {width,height}=renderer.domElement
    pixel.set(1/width,1/height)
    inverse.copy(camera.projectionMatrixInverse)
    target.setSize(width,height)
    renderer.setRenderTarget(target)
    try{renderer.render(scene,camera)}finally{renderer.setRenderTarget(null)}
    const {calls,triangles}=renderer.info.render
    metered.value=adapt
    eye.draw(renderer,target.texture,target.depthTexture,true)
    renderer.setRenderTarget(null)
    renderer.render(quad,screen)
    return {calls,triangles}
  }
}

export function viewer(){
  const scene=new T.Scene(),canvas=$('view'),time=$('time'),weather=$('weather')
  const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
  const air=environment(scene,renderer)
  const inspect=inspectionPass(renderer,air.uniforms)
  let automatic=true
  studyTransport(air.uniforms,renderer)
  air.quality({street:46,town:135,shadow:1024,range:1})
  time.value='Midday'
  weather.value='Clear'
  time.onchange()
  let lights,street,focus,current=[],controls,active,sources,subject
  const shaded=new WeakSet(),originals=new WeakMap(),trees=new WeakMap()
  // The production selector owns its own mutable cells and pooled draws.
  // Keep them out of isolated sheets, diagrams and source measurements.
  const display=new T.Group(),districts=new T.Group(),shadowView=new T.ArrayCamera()
  districts.userData.districts=true
  display.add(districts)
  display.fog=scene.fog
  let select,lastEye
  function renderTree(source){
    if(!trees.has(source)){
      const root=drawTree(source)
      root.userData.assets=true // retain local buffers, no archive paging
      trees.set(source,root)
    }
    return trees.get(source)
  }
  async function lighting(roots){
    const textures=new Set()
    const plan=lightPlan((mesh,fixtures)=>{
      if(!shaded.has(mesh))attachFixtures(mesh,fixtures)
    })
    for(const root of roots)root.traverse(mesh=>{
      if(!mesh.isMesh)return
      const {geometry,material,count}=mesh
      if(!originals.has(mesh))originals.set(mesh,{geometry,material,count})
      else Object.assign(mesh,originals.get(mesh))
      if(mesh.material.map?.ready)textures.add(mesh.material.map.ready)
      plan.collect(mesh)
      if(shaded.has(mesh))Object.assign(mesh,{geometry,material,count})
      shaded.add(mesh)
    })
    // A single-frame exposure cannot wait for the next draw to pick up
    // a sheet of printed matter decoded during scene construction.
    if(textures.size)await Promise.all(textures)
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
  let groundKey
  async function prepare(origin,plan){
    const [a,b]=origin
    if(!focus||plan?.key!==groundKey||Math.hypot(a-focus[0],b-focus[1])>34){
      const next=await ground(origin,plan)
      street=next
      focus=origin
      groundKey=plan?.key
    }
    return street
  }
  async function replace(units,model,detail,plan){
    subject=detail
    if(!detail)await prepare(model.origin,plan)
    const previous=sources??[]
    sources=units
    const parent=plan?districts:scene
    // Re-entering a sheet after a street must start with complete batches.
    for(const u of units)if(trees.has(u.root)&&trees.get(u.root).parent!==parent)trees.delete(u.root)
    const next=units.map(u=>renderTree(u.root))
    if(!detail)next.unshift(renderTree(street))
    if(next.length===current.length&&next.every((u,i)=>u===current[i]&&u.parent===parent))return
    for(const root of current)if(!next.includes(root)||root.parent!==parent){
      if(select&&root.parent===districts){
        const nodes=new Set()
        root.traverse(node=>nodes.add(node))
        select.remove(root,nodes)
      }
      root.removeFromParent()
      retire(root)
      if(root===trees.get(street))trees.delete(street)
      for(const u of previous)if(trees.get(u.root)===root)trees.delete(u.root)
    }
    if(plan){if(!display.parent)scene.add(display)}
    else display.removeFromParent()
    const fresh=next.filter(root=>root.parent!==parent)
    for(const root of fresh)parent.add(root)
    scene.updateMatrixWorld(true)
    const fixtures=await lighting(next)
    if(!lights)lights=await daylight(scene,air.uniforms,renderer,true,fixtures)
    else{
      const pending=new T.Group()
      for(const root of next)if(!shaded.has(root))pending.add(root)
      for(const _ of lights.extend(pending,fixtures)){}
      if(pending.children.length)parent.add(...pending.children)
      // Newly loaded builders register parcels and tracks as well as
      // meshes. Repaint those pages just as the staged city does.
      if(plan)for(const _ of lights.refreshGround()){}
    }
    if(plan){
      // A street exposure is a single frame. Wait for the survey colour.
      await lights.coverReady
      if(!select){
        const {sceneDetail}=await import('/src/core/detail.js')
        select=sceneDetail(display,null,lights.deposits,air)
      }else for(const root of fresh){
        // The streamed-district path registers newly arrived trees as
        // well as architecture. Initial stands were indexed at creation.
        const nodes=[]
        root.traverse(node=>nodes.push(node))
        for(const _ of select.extend(root,nodes,null,lastEye)){}
      }
    }
    // Isolated sheets have no spatial cells. Include removed meshes too,
    // so a cut or a new opening clears the previous shadow and reflection.
    const bounds=new T.Sphere(new T.Vector3(),Infinity),items=[]
    for(const root of [...current.filter(root=>!next.includes(root)),...fresh]){
      root.traverse(mesh=>{if(mesh.isMesh)items.push({mesh,sphere:bounds})})
    }
    lights.deposits.invalidate({bounds,items})
    next.forEach(root=>shaded.add(root))
    current=next
    renderer.shadowMap.needsUpdate=true
  }
  // An untextured pass on the same camera. Hide the sky and workshop
  // lighting while retaining the production meshes and instance transforms.
  const incident={value:new T.Vector4()}
  let rake=2.94,cut,measure,anchor
  function junctionTools(){
    const panel=document.createElement('details')
    panel.innerHTML=`<summary>Inspect junction</summary>
      <p>Double-click a surface to centre it. Shift-click two points to measure.</p>
      <output></output>
      <label style="display:block">Cut through focus <input aria-label="Cut through focus" type="range" min="0" max="150" value="0"></label>
      <label style="display:block">Raking light <input aria-label="Raking light" type="range" min="-180" max="180" value="168"></label>`
    for(const [label,key,max] of [['Weathering','surfaceWear',180],['Glass reflection','glassStrength',180],['Nearby walls','localBounce',100]]){
      const row=document.createElement('label'),input=document.createElement('input')
      row.style.display='block'
      input.type='range';input.max=max;input.value=100
      input.oninput=()=>{air.uniforms[key].value=input.value/100;draw(active)}
      row.append(label,input)
      panel.append(row)
    }
    const output=document.createElement('select')
    output.setAttribute('aria-label','Lighting pass')
    for(const name of ['Lit','Albedo','Normals','Roughness','Direct sun','Indirect light','Contact','Local lights'])
      output.add(new Option(name))
    output.onchange=()=>{air.uniforms.studyPass.value=output.selectedIndex;draw(active)}
    const exposure=document.createElement('input'),label=document.createElement('label')
    exposure.type='checkbox';exposure.checked=automatic
    exposure.onchange=()=>{automatic=exposure.checked;draw(active)}
    label.append(exposure,'Adapt exposure')
    panel.append(output,label)
    let ends
    const section=document.createElement('button'),reverse=document.createElement('button')
    section.textContent='Section along measurement'
    reverse.textContent='Reverse section'
    section.disabled=reverse.disabled=true
    function lookAcross(sign){
      const [a,b]=ends,along=b.clone().sub(a).setY(0)
      const centre=a.clone().lerp(b,.5)
      const {camera}=active
      const distance=Math.max(.5,camera.position.distanceTo(controls.target))
      const normal=new T.Vector3(-along.z,0,along.x).setLength(distance*sign)
      camera.position.copy(centre).add(normal)
      controls.target.copy(centre)
      cut.value=100
      controls.update()
      controls.dispatchEvent({type:'change'})
    }
    section.onclick=()=>lookAcross(1)
    reverse.onclick=()=>lookAcross(-1)
    panel.append(section,reverse)
    document.querySelector('aside').append(panel)
    measure=panel.querySelector('output')
    const [slice,angle]=panel.querySelectorAll('input')
    cut=slice
    slice.oninput=()=>draw(active)
    angle.oninput=()=>{
      rake=angle.value*Math.PI/180
      if(!['raking','soffit-raking'].includes(active.name)){
        $('preset').value='raking'
        $('preset').onchange()
      }else draw(active)
    }
    function hit(event){
      const rect=canvas.getBoundingClientRect(),ray=new T.Raycaster()
      const {camera}=active
      ray.setFromCamera({x:2*(event.clientX-rect.left)/rect.width-1,y:1-2*(event.clientY-rect.top)/rect.height},camera)
      ray.near=camera.near/Math.max(.001,ray.ray.direction.dot(camera.getWorldDirection(new T.Vector3())))
      return ray.intersectObjects(current,true).find(h=>h.object.visible)?.point
    }
    canvas.ondblclick=e=>{
      if(e.shiftKey)return
      const point=hit(e)
      if(!point)return
      const {camera,target}=active
      camera.position.sub(target).multiplyScalar(camera.isOrthographicCamera?1:.56).add(point)
      if(camera.isOrthographicCamera)camera.zoom*=1.8
      camera.updateProjectionMatrix()
      controls.target.copy(point)
      controls.update()
      controls.dispatchEvent({type:'change'})
    }
    canvas.addEventListener('click',e=>{
      if(!e.shiftKey)return
      const point=hit(e)
      if(!point)return
      panel.open=true
      if(!anchor){anchor=point;measure.textContent='Select second point';return}
      const delta=point.clone().sub(anchor)
      ends=[anchor,point]
      section.disabled=reverse.disabled=Math.hypot(delta.x,delta.z)<.001
      measure.textContent=Math.round(delta.length()*1000)+' mm · rise '+Math.round(delta.y*1000)+' mm · plan '+Math.round(Math.hypot(delta.x,delta.z)*1000)+' mm'
      anchor=null
    })
  }
  const clay=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{incident},
    vertexShader:`
      attribute vec2 sectionOffset;
      varying vec3 faceNormal;
      void main(){
        #include <beginnormal_vertex>
        #include <defaultnormal_vertex>
        faceNormal=normalize(transformedNormal);
        #include <begin_vertex>
        #ifdef USE_INSTANCING
          vec2 span=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
          transformed.xy+=sectionOffset*(1./span-1./vec2(1.2,1.8));
          // Touch instances supply just xyz per column. Ignore the packed w.
          transformed=(instanceMatrix*vec4(transformed,1.)).xyz;
        #endif
        gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
      }`,
    fragmentShader:`
      uniform vec4 incident;
      varying vec3 faceNormal;
      void main(){
        vec3 n=normalize(faceNormal)*(gl_FrontFacing?1.0:-1.0);
        gl_FragColor=vec4(vec3(incident.w+.71*max(dot(n,incident.xyz),0.0)),1.0);
      }`
  })
  clay.defaultAttributeValues.sectionOffset=[0,0]
  // Read true roof heights from above. A thin roof plane seen edge-on in
  // a section can disappear altogether, even when its geometry is correct.
  const surface=clay.clone()
  surface.defaultAttributeValues.sectionOffset=[0,0]
  surface.fragmentShader=`
    void main(){
      float z=floor(gl_FragCoord.z*65535.+.5);
      gl_FragColor=vec4(floor(z/256.)/255.,mod(z,256.)/255.,1.,1.);
    }`
  // Hold the framing steady to isolate range changes. This is a
  // geometry comparison at unit detail scale, not a city frame-time test.
  function draw(view){
    if(cut){
      const {camera,target}=view
      camera.near=Math.max(.01,camera.position.distanceTo(target)*cut.value/100)
      camera.updateProjectionMatrix()
    }
    if(view.name!=='distant')return renderView(view)
    const restore=[]
    try{
      for(const root of current)root.traverse(mesh=>{
        if(!mesh.isMesh)return
        const {levels,maxRange,horizonShape}=mesh.userData
        const {count,visible,geometry}=mesh
        restore.push(()=>{mesh.visible=visible;mesh.geometry=geometry;if(levels)mesh.count=count})
        if(maxRange&&maxRange<800)mesh.visible=false
        if(horizonShape)mesh.geometry=horizonShape
        if(levels)mesh.count=levels.findLast(level=>level.range>=800)?.count??0
      })
      renderView(view)
    }finally{
      for(const restoreMesh of restore)restoreMesh()
    }
  }
  function renderView({camera,target,name,ground,above}){
    if(['neutral','raking','soffit-raking','silhouette','surface'].includes(name)){
      if(name==='neutral')incident.value.set(-.42,.62,.66,.25)
      if(name==='raking'||name==='soffit-raking')incident.value.set(Math.cos(rake)*.99,Math.sin(rake)*.99,.13,.22)
      if(name==='silhouette')incident.value.set(0,0,0,.08)
      const hidden=scene.children.filter(o=>o.visible&&!current.includes(o))
      const background=scene.background
      try{
        for(const o of hidden)o.visible=false
        scene.background=new T.Color(name==='surface'?0:'#e2e6e7')
        scene.overrideMaterial=name==='surface'?surface:clay
        renderer.render(scene,camera)
      }finally{
        scene.overrideMaterial=null
        scene.background=background
        for(const o of hidden)o.visible=true
      }
      return
    }
    const {x,y,z}=target
    camera.updateMatrixWorld()
    if(display.parent)air.update(0,camera.position.x,ground,camera.position.z,above,camera,null)
    else air.update(0,x,y,z,target.distanceTo(camera.position),camera,null)
    if(display.parent){
      laneWindow(camera.position)
      lastEye=camera
      const pixels=canvas.height
      if(renderer.shadowMap.needsUpdate){
        select(camera,true,pixels,1,air.shadowVolume())
        renderer.render(scene,shadowView.copy(camera,false))
      }
      // Settle the motion predictor at the exact eye. Earlier tile hits
      // must not change which runs survive in this particular view.
      select(camera,true,pixels,1,null)
      select(camera,true,pixels,1,null)
      lights.deposits.update(camera.position,select.nearby,null)
    }else lights.deposits.update(camera.position,(_x,_z,_radius,visit)=>{
      for(const root of current)root.traverse(o=>{if(o.isMesh)visit(o)})
    })
    lights.shadows.render(camera,lights.shadows.select(camera),[])
    return inspect(scene,camera,automatic&&!!display.parent)
  }
  function show(model,face,name,saved,onChange){
    controls?.dispose()
    if(!cut)junctionTools()
    if(cut){cut.value=0;anchor=null;measure.textContent=''}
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
      target.copy(controls.target)
      draw(active)
      onChange({position:camera.position.toArray(),target:target.toArray(),zoom:camera.zoom})
    })
    draw(active)
  }
  function illuminate({time:hour,weather:sky}){
    time.value=hour
    weather.value=sky
    time.onchange()
    // A single still has no elapsed drying time after a rainy view.
    air.uniforms.surfaceWater.value=air.uniforms.wetness.value
  }
  async function capture(frames,raw=false){
    const tiles=frames.map(f=>f.tile),ready=performance.now()
    const hits=raw?[]:await (await fetch('/tiles?'+tiles.map(t=>'key='+t.key).join('&'))).json()
    const checked=performance.now()
    for(const [i,{tile,view,w,h,light}] of frames.entries()){
      if(hits[i])continue
      const begin=performance.now()
      illuminate(light)
      await air.settle()
      if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false)
      if(view.ground!=null){
        const {camera}=view
        camera.updateMatrixWorld()
        select(camera,true,h,1,null)
        await lights.deposits.settleAt(camera.position,select.nearby)
      }
      const colour=draw(view)
      const rendered=performance.now()
      tile.png=canvas.toDataURL().split(',')[1]
      if(view.ground!=null){
        tile.colour=colour
        tile.drawMs=Math.round(rendered-begin)
        tile.pngMs=Math.round(performance.now()-rendered)
      }
    }
    return {tiles,lookupMs:Math.round(checked-ready)}
  }
  async function streetViews(req,plan){
    const {streetLevel}=await import('./oxstreet.js')
    const frames=[]
    const start=performance.now()
    for(const [i,pose] of req.poses.entries()){
      const {at,above,fov=68}=pose
      const [x,z]=world(...at),w=req.size[0],h=pose.frameHeight??req.size[1]
      const camera=new T.PerspectiveCamera(fov,w/h,.07,28000)
      const ground=streetLevel(x,z,street.userData.pavement)
      aim(camera,x,z,ground,pose)
      camera.updateMatrixWorld()
      const target=camera.getWorldDirection(new T.Vector3()).multiplyScalar(9).add(camera.position)
      const name=pose.time==='Night'?'night':'street'
      illuminate(pose)
      await air.settle()
      const view={camera,target,name,dusk:!!air.uniforms.dusk.value,ground,above}
      const style=[req.style,plan.key,pose.time,pose.weather,w,h,ground,above]
      const key=cameraKey(sources,view,{...req,style},name,air.uniforms.sunDir.value)
      const tile={name:'camera-'+(i+1),key,camera:pose,eyeY:camera.position.y}
      frames.push({tile,view,w,h,light:pose})
    }
    const keyMs=Math.round(performance.now()-start)
    return {...await capture(frames),keyMs}
  }
  async function sheet(model,face,req){
    const [w,h]=req.size
    const frames=[]
    const study=!req.detail&&req.views.some(v=>['approach','assembly','reveal','underside','joint'].includes(v))
      ?closeStudy(model,face,req):null
    for(const name of req.views){
      const view=frame(model,face,name,w/h,req.detail?{...req.detail,span:req.commonSpan}:req.part,
        street?.userData.pavement,sources,req.cameras?.[name],req.cutY,req.plane,study?.shots[name])
      const light={time:name==='night'?'Night':'Midday',weather:'Clear'}
      illuminate(light)
      await air.settle()
      const key=cameraKey(sources,view,req,name,air.uniforms.sunDir.value)
      const tile={name,span:view.span,above:view.above,key,camera:view.pose}
      if(view.caption)tile.caption=view.caption
      frames.push({tile,view,w,h,light})
    }
    const {tiles}=await capture(frames,req.raw)
    return {tiles,scope:study?.scope(tiles)}
  }
  // Survey views share face coordinates. Positive depth runs into the building.
  function survey(face,mode,[x,y,w,h],cut,W,H,depth){
    const {origin:[a,b],yaw,datum}=face,c=Math.cos(yaw),s=Math.sin(yaw)
    function point(u,v,d){
      const [X,Z]=world(a+c*u-s*d,b-s*u-c*d)
      return new T.Vector3(X,datum+v,Z)
    }
    const camera=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,800)
    if(mode==='plan'){
      camera.position.copy(point(x,400,y))
      camera.up.copy(point(0,0,1).sub(point(0,0,0)))
      camera.lookAt(point(x,0,y))
    }else if(mode==='section'){
      camera.position.copy(point(cut+400,y,x))
      camera.lookAt(point(cut,y,x))
      camera.near=399.4
      camera.far=400.6
      camera.updateProjectionMatrix()
    }else{
      camera.position.copy(point(x,y,-400))
      camera.lookAt(point(x,y,0))
      camera.near=394
      camera.far=401+depth
      camera.updateProjectionMatrix()
    }
    const size=renderer.getSize(new T.Vector2()),copy=document.createElement('canvas'),visible=renderTree(street).visible
    copy.width=W
    copy.height=H
    try{
      renderTree(street).visible=false
      renderer.setSize(W,H,false)
      renderView({camera,name:mode==='section'?'silhouette':'neutral'})
      copy.getContext('2d').drawImage(canvas,0,0)
      if(mode==='section'){
        const rows=Math.min(2048,Math.ceil(depth*40)),columns=25
        const top=new T.OrthographicCamera(-.6,.6,depth/2,-depth/2,0,448)
        top.position.copy(point(cut,400,depth/2))
        top.up.copy(point(0,0,1).sub(point(0,0,0)))
        top.lookAt(point(cut,0,depth/2))
        const target=new T.WebGLRenderTarget(columns,rows)
        const pixels=new Uint8Array(rows*columns*4)
        try{
          renderer.setRenderTarget(target)
          renderView({camera:top,name:'surface'})
          renderer.readRenderTargetPixels(target,0,0,columns,rows,pixels)
        }finally{
          renderer.setRenderTarget(null)
          target.dispose()
        }
        copy.profile=Array.from({length:rows},(_,i)=>{
          const values=Array.from({length:columns},(_,j)=>{
            const p=4*(i*columns+j)
            return pixels[p+2]?400-(256*pixels[p]+pixels[p+1])*448/65535:null
          })
          return {d:(i+.5)*depth/rows,values}
        })
      }
    }finally{
      renderTree(street).visible=visible
      renderer.setSize(size.x,size.y,false)
    }
    return copy
  }
  return {prepare,replace,show,sheet,streetViews,survey,redraw:()=>draw(active)}
}
