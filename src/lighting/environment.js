import {environment as landscapeWeather} from '../landscape/v2/environment.js'
import {random} from '../landscape/v2/random.js'
import {preview} from '../core/inspection.js'
import {illuminance,luminance} from './photometry.js'
import {developerTools} from './developer.js'
import {thunderstorm} from './storm.js'
import * as T from 'three'
import {profile} from '../engine/profile.js'
import {angle} from '../survey/southRoads.js'
import {addSky} from './sky.js'
import {auroraPanorama} from './aurora.js'
import {snowfall,movingShelter,nearTrain,exposure} from './snow.js'

// Representative local hours and clear-sky chromaticities. Bearings run clockwise from grid north.
const times={
  Morning:   {hour:7,bearing:98, altitude:22, tint:0xffdea5,sky:0xaecfff, bounce:0xd7b9a6,top:0x497fc0, rim:0xffecd3},
  Midday:    {hour:12,bearing:180,altitude:61, tint:0xfff8eb,sky:0xb5d4ff, bounce:0xd8c2ad,top:0x2766ae, rim:0xd2e5f1},
  Afternoon: {hour:15,bearing:232,altitude:45, tint:0xffefd6,sky:0xb3d2ff, bounce:0xdbc2ac,top:0x2768b2, rim:0xe1e9ee},
  Sunset:    {hour:19,bearing:296,altitude:7,  tint:0xffac63,sky:0xb6c8fc, bounce:0xe9a380,top:0x475e94, rim:0xffbf90},
  Twilight:  {hour:20,bearing:306,altitude:-5, tint:0xff9670,   sky:0x91b4fc, bounce:0xb29297,top:0x203761, rim:0x96849b},
  Night:     {hour:21,bearing:142,altitude:34, tint:0xadcaff, sky:0x849fdc, bounce:0x615775,top:0x060e22, rim:0x29354b}
}
for(const light of Object.values(times)){
  for(const key of ['tint','sky','bounce','top','rim'])light[key]=new T.Color(light[key])
}
const skies={
  Clear:    {cloud:.04,haze:.07,density:.00021,beam:1,  grey:0,  fill:1},
  Scattered:{cloud:.46,haze:.14,density:.00032,beam:.94,grey:.10,fill:1.14},
  Overcast: {cloud:.99,haze:.44,density:.00078,beam:.025,grey:.84,fill:.58},
  Mist:     {cloud:.68,haze:.93,density:.0041, beam:.12,grey:.72,fill:.82},
  Rain:     {cloud:1,  haze:.72,density:.0021, beam:.012,grey:.97,fill:.34},
  Thunderstorm:{cloud:1,haze:.75,density:.00185,beam:.004,grey:1,fill:.12},
  Snow:     {cloud:1,  haze:.81,density:.0032, beam:.018,grey:.94,fill:.51}
}

export function environment(scene,renderer,city,initialWeather='Snow'){
  const dome=new T.HemisphereLight(),sun=new T.DirectionalLight()
  sun.castShadow=true
  // A second, unlit directional source supplies a wide shadow projection.
  // The material blends it with the street projection before lighting once.
  const wide=new T.DirectionalLight(0xffffff,0)
  wide.castShadow=true
  wide.shadow.autoUpdate=sun.shadow.autoUpdate=false
  wide.shadow.mapSize.set(2048,2048)
  wide.shadow.radius=1.1
  wide.shadow.normalBias=.18
  wide.shadow.bias=-.00021
  // The sampled street follows the eye continuously. Cache an extra
  // eighth around it, keeping the original texels per metre. A redraw
  // can then replace the cache without moving the falloff over a wall.
  const apron=1/8,streetWindow=new T.Vector4(0,0,0,1+apron)
  const centrePoint=new T.Vector3(),axis=new T.Vector3()
  sun.shadow.bias=-.000035/(1+apron)
  scene.add(dome,sun,sun.target,wide,wide.target)
  function quality({street,town,shadow,range}){
    uniforms.fast.value=range<1
    uniforms.detail.value=Number(town>0)
    wide.visible=!!town&&sun.castShadow
    const samples=city?(profile.compact?Math.min(profile.shadowNear,shadow):profile.shadowNear):shadow
    const size=Math.min(samples*(1+apron),renderer.capabilities.maxTextureSize)
    if(sun.shadow.mapSize.x!==size){
      sun.shadow.map?.dispose()
      sun.shadow.map=null
      sun.shadow.mapSize.set(size,size)
    }
    forgetTown()
    if(!town){
      wide.shadow.map?.dispose()
      wide.shadow.map=null
    }
    sun.shadow.normalBias=town?.012:.03
    streetRadius=street
    townRadius=town
    dirty=true
  }
  function project(light,radius,x,y,z){
    const camera=light.shadow.camera
    const scale=light===sun?1+apron:1
    const half=radius*scale,depth=1+(radius+99.5)*scale
    Object.assign(camera,{left:-half,right:half,bottom:-half,top:half,near:1,far:2*depth-1})
    camera.updateProjectionMatrix()
    light.target.position.set(x,y,z)
    light.target.updateMatrixWorld()
    light.position.copy(light.target.position).addScaledVector(dir,depth)
    light.updateMatrixWorld()
    light.shadow.updateMatrices(light)
    // Both static cascades share a world-anchored texel grid across
    // translations. Keep the light direction identical when snapping.
    const pitch=2*half/light.shadow.mapSize.x
    for(let i=0;i<2;i++){
      axis.setFromMatrixColumn(camera.matrixWorld,i)
      const p=axis.dot(light.target.position),shift=Math.round(p/pitch)*pitch-p
      light.target.position.addScaledVector(axis,shift)
      light.position.addScaledVector(axis,shift)
    }
    light.target.updateMatrixWorld()
    light.updateMatrixWorld()
    light.shadow.updateMatrices(light)
    light.shadow.needsUpdate=true
  }
  // The two projections retain their depth buffers between moves. Add a
  // new district with the normal depth test, leaving nearer casters intact.
  // A move or lighting change still rebuilds the entire projection.
  const projections=[sun,wide],patch=new T.Scene(),originals=[],empty=[]
  patch.matrixWorldAutoUpdate=false
  const opposite=[T.BackSide,T.FrontSide,T.DoubleSide],variants=new WeakMap()
  function depthFor({customDepthMaterial:base,material}){
    // Three changes the side of a shared depth material before each shadow
    // draw. A regular render pass needs a stable variant for each side.
    const face=material.shadowSide??opposite[material.side]
    let sides=variants.get(base)
    if(!sides)variants.set(base,sides=[])
    if(!sides[face]){
      const depth=base.clone()
      depth.side=face
      depth.defines=base.defines
      depth.onBeforeCompile=base.onBeforeCompile
      depth.alphaTest=material.alphaTest
      depth.map=material.alphaTest?material.map:null
      base.addEventListener('dispose',()=>depth.dispose())
      sides[face]=depth
    }
    return sides[face]
  }
  // Retain just the detailed town projection while zoomed out. Wider
  // levels share one scratch target. Keep the retained projection in
  // the caster list so arrivals patch it and evictions invalidate it.
  let retained,deferredTown=false
  function forgetTown(){
    if(!retained)return
    projections.pop()
    retained.shadow.map?.dispose()
    retained=null
  }
  function projectTown(radius,x,y,z,reset){
    if(!city&&!reset&&radius!==wide.shadow.camera.right){
      if(retained&&radius===townRadius){
        const {shadow,centre,position}=retained
        if(!shadow.needsUpdate&&Math.hypot(x-centre.x,z-centre.z)<=radius*.32){
          projections.pop()
          retained=null
          wide.shadow.map?.dispose()
          wide.shadow=shadow
          wide.target.position.copy(centre)
          wide.position.copy(position)
          wide.target.updateMatrixWorld()
          wide.updateMatrixWorld()
          return
        }
        forgetTown()
      }else if(wide.shadow.camera.right===townRadius&&wide.shadow.map&&!wide.shadow.needsUpdate){
        retained={visible:true,shadow:wide.shadow,centre:wide.target.position.clone(),position:wide.position.clone()}
        projections.push(retained)
        wide.shadow=wide.shadow.clone()
        wide.shadow.autoUpdate=false
      }
    }
    project(wide,radius,x,y,z)
  }
  // Installation can complete several districts between two colour
  // frames. Keep only the caster choices made by detail.extend, which
  // restores the ordinary instance counts and geometry before returning.
  // The meshes own their GPU bindings, so replay them by identity.
  const arrivals=city&&new Map()
  function queueCasters(root){
    const entries=[]
    function collect(mesh){
      if(mesh.isMesh&&mesh.castShadow&&mesh.material.visible)
        entries.push({mesh,geometry:mesh.geometry,count:mesh.count})
    }
    for(const child of root.children)child.traverseVisible(collect)
    arrivals.set(root,entries)
  }
  const patches=city&&projections.map(light=>({light,scene:new T.Scene()}))
  function flushCasters(){
    let active=false
    for(const pass of patches){
      const {visible,shadow}=pass.light
      if(!arrivals.size)continue
      pass.volume=visible&&!shadow.needsUpdate&&city.hasDepth(shadow)&&shadow.getFrustum()
      if(pass.volume)active=true
    }
    if(!arrivals.size)return
    try{
      for(const [root,entries] of arrivals){
        if(!root.visible)continue
        arrivals.delete(root)
        if(!active)continue
        for(const entry of entries){
          const {mesh,geometry,count}=entry
          entry.geometry=mesh.geometry
          entry.children=mesh.children
          entry.count=mesh.count
          entry.visible=mesh.visible
          originals.push(entry)
          mesh.geometry=geometry
          if(mesh.isInstancedMesh)mesh.count=count
          mesh.visible=true
          mesh.children=empty
          for(const {volume,scene} of patches){
            // The proxy can be local to an ungraded plot. Use the same
            // world bounds as a full shadow draw, including terrain.
            if(!volume)continue
            if(mesh.casterBounds?!volume.intersectsSphere(mesh.casterBounds):
              mesh.frustumCulled&&!volume.intersectsObject(mesh))continue
            scene.children.push(mesh)
          }
        }
      }
      for(const {scene,light} of patches)if(scene.children.length)city.extendDepth(scene,light.shadow)
    }finally{
      for(const {mesh,geometry,children,count,visible} of originals){
        mesh.geometry=geometry
        mesh.children=children
        if(mesh.isInstancedMesh)mesh.count=count
        mesh.visible=visible
      }
      originals.length=0
      for(const pass of patches)pass.scene.children.length=0
    }
  }
  function addCasters(root){
    if(import.meta.webgpu)return queueCasters(root)
    if(dirty||!sun.castShadow||renderer.shadowMap.needsUpdate)return
    for(const {visible,shadow} of projections){
      if(!visible||shadow.needsUpdate||!shadow.map)continue
      const volume=shadow.getFrustum()
      function collect(mesh){
        if(!mesh.isMesh||!mesh.castShadow||!mesh.material.visible)return
        if(mesh.frustumCulled&&!volume.intersectsObject(mesh))return
        patch.children.push(mesh)
      }
      for(const child of root.children)child.traverseVisible(collect)
      if(!patch.children.length)continue
      const clear=renderer.autoClear,sort=renderer.sortObjects,target=renderer.getRenderTarget()
      try{
        // Use the actual instance buffers so district disposal owns the
        // upload. Bypass colour hooks such as lettering and box face cuts.
        for(const mesh of patch.children){
          const {material,children,onBeforeRender,onAfterRender}=mesh
          originals.push({mesh,material,children,onBeforeRender,onAfterRender})
          mesh.material=depthFor(mesh)
          mesh.children=empty
          mesh.onBeforeRender=T.Mesh.prototype.onBeforeRender
          mesh.onAfterRender=T.Mesh.prototype.onAfterRender
        }
        renderer.autoClear=false
        renderer.sortObjects=false
        renderer.setRenderTarget(shadow.map)
        renderer.render(patch,shadow.camera)
      }finally{
        renderer.setRenderTarget(target)
        renderer.autoClear=clear
        renderer.sortObjects=sort
        for(const {mesh,material,children,onBeforeRender,onAfterRender} of originals){
          mesh.material=material
          mesh.children=children
          mesh.onBeforeRender=onBeforeRender
          mesh.onAfterRender=onAfterRender
        }
        originals.length=patch.children.length=0
      }
    }
  }
  function removeCasters(nodes,root){
    // An arrival can leave again before its first frame. It has never
    // written depth and must not force a redraw or retain freed buffers.
    if(city&&arrivals.delete(root))return
    // Depth can only be added incrementally. An eviction inside a cached
    // projection must reveal the surfaces behind the retiring district.
    for(let i=0;i<projections.length;i++){
      const {visible,shadow}=projections[i]
      if(!visible||shadow.needsUpdate)continue
      if(city){
        city.retireDepth(shadow,root)
        continue
      }
      if(!shadow.map)continue
      const volume=shadow.getFrustum()
      for(const mesh of nodes)if(mesh.isMesh&&mesh.castShadow&&
          (!mesh.frustumCulled||volume.intersectsObject(mesh))){
        shadow.needsUpdate=true
        break
      }
    }
  }
  if(!import.meta.webgpu){
    renderer.shadowMap.enabled=true
    renderer.shadowMap.type=T.PCFShadowMap
    renderer.shadowMap.autoUpdate=false
  }
  scene.fog=new T.FogExp2()
  const dir=new T.Vector3(),top=new T.Color(),rim=scene.fog.color
  const lux={}
  const uniforms={
    photometric:{value:0},hour:{value:0},airDensity:{value:0},streetWindow:{value:streetWindow},
    cycling:{value:false},daypart:{value:'Midday'},storm:{value:0},flash:{value:new T.Vector4(0,0,0,0)},
    cabFrame:{value:new T.Vector4()},
    trainFrames:{value:Array.from({length:5},()=>new T.Matrix4())},
    skyDirection:{value:new T.Vector3()},sunDir:{value:dir},sunColor:{value:sun.color},zenith:{value:top},horizon:{value:rim},
    cloud:{value:0},haze:{value:0},wetness:{value:0},surfaceWater:{value:0},snow:{value:0,deciduous:new Set()},dusk:{value:0},windTime:{value:0},
    fast:{value:false},detail:{value:0},night:{value:0},darkAdaptation:{value:0},aurora:{value:0},curtains:{value:null},sunlight:{value:0},skyLight:{value:new T.Color()}
  }
  addSky(scene,uniforms)
  const rain=rainfall(sun,uniforms)
  scene.add(rain)
  function control(id,choices,initial){
    const select=document.getElementById(id)
    for(const name in choices)select.add(new Option(name))
    select.value=initial
    select.onchange=change
    return select
  }
  const time=control('time',times,'Morning'),weather=control('weather',skies,initialWeather)
  const lights=document.getElementById('aurora')
  lights.onchange=()=>{
    if(lights.checked)time.value='Night'
    change()
  }
  const restingRim=new T.Color(),restingSky=new T.Color(),glow=new T.Color(0xadc5ff)
  let storm,fill
  let density,dirty,flakes,panorama,streetRadius,townRadius
  // The camera may still be inside the cached shadow projection after
  // a restore, but the depth used by sunlight and snow shelter is gone.
  if(!import.meta.webgpu)renderer.domElement.addEventListener('webglcontextrestored',()=>{dirty=true})
  const clouds=new T.Color(0xe7f0ff),diffuse=new T.Color(0xe4eefb),stone=new T.Color(0xa6a098)
  const cloudsTop=new T.Color(0x586574),cloudsRim=new T.Color(0xa5b2bb),powder=new T.Color(0xe0eaff)
  const shade=new T.Color(),overhead=new T.Vector3(0,1,0),projected=new T.Vector3()
  // Do not re-submit the entire city for every tick of an accelerated day.
  // Track the sky continuously and coalesce shadow moves during playback.
  let sinceShadow=0,waiting
  const developer=developerTools(times,skies,[time,weather,lights],change)
  function change(){
    const electric=weather.value==='Thunderstorm'
    const night=time.value==='Night',late=time.value==='Twilight'
    if(!night)lights.checked=false
    apply({
      light:times[time.value],sky:skies[weather.value],period:time.value,
      storm:Number(electric),wet:Number(electric||weather.value==='Rain'),snow:Number(weather.value==='Snow'),
      late:Number(late),night:Number(night),dusk:late||night?1:time.value==='Sunset'?.28:0,
      mist:Number(weather.value==='Mist'),aurora:lights.checked&&!electric
    })
    dirty=true
  }
  function apply(state){
    const {light,sky,period,storm:electric,wet,snow,night,late,dusk,mist,aurora=false,playing=false}=state
    // Change the sky and its street illumination together. A second
    // choice while the list loads supersedes the first, including day.
    if(dusk>0&&uniforms.localLights&&!uniforms.localLights.value){
      waiting=state
      uniforms.localLights.prepare()
      return
    }
    waiting=null
    const {grey}=sky
    const solar=light.solar??(night?-light.altitude:light.altitude)
    illuminance(lux,solar,sky,night)
    // The sky and local sources share one pre-exposure. The eye meters
    // their combined radiance, including window and pavement returns.
    uniforms.darkAdaptation.value=T.MathUtils.smoothstep(Math.log2(lux.gain),-9,-1)
    uniforms.photometric.value=lux.gain
    uniforms.hour.value=light.hour
    uniforms.cycling.value=playing
    uniforms.daypart.value=period
    if(!!uniforms.storm.value!==!!electric)storm?.reset()
    uniforms.storm.value=electric
    rain.geometry.instanceCount=Math.round(wet*9000+electric*5500)
    density=sky.density
    dir.setFromSphericalCoords(1,T.MathUtils.degToRad(90-light.altitude),T.MathUtils.degToRad(180-light.bearing)-angle)
    sun.color.copy(light.tint).lerp(clouds,grey)
    // Both renderers apply the Lambertian 1/pi factor after this step.
    // Normalize each tint so colour changes preserve the calibrated lux.
    sun.intensity=lux.direct*lux.gain/luminance(sun.color)
    sun.shadow.radius=1.65+grey*2.6
    dome.color.copy(light.sky).lerp(diffuse,grey*(1-night))
    dome.groundColor.copy(light.bounce).lerp(stone,grey*(1-night))
    top.copy(light.top).lerp(shade.setHex(0x8193a5).lerp(cloudsTop,wet),grey)
    rim.copy(light.rim).lerp(shade.setHex(0xd4dce0).lerp(cloudsRim,wet),grey)
    if(mist)top.lerp(rim,mist*.64)
    top.multiplyScalar(1-late*grey*.88)
    rim.multiplyScalar(1-late*grey*.77)
    if(night){
      const veil=grey*(1-snow)
      top.lerp(shade.setHex(0x192031).lerp(light.top,1-veil),night)
      rim.lerp(shade.setHex(0x37394a).lerp(light.rim,1-veil),night)
    }
    if(electric){
      top.multiplyScalar(1-.71*electric)
      rim.multiplyScalar(1-.57*electric)
      dome.color.lerp(shade.setHex(0xa2b5d6),.46*electric)
    }
    // The overhead precipitation map must not move the sun in the sky.
    uniforms.skyDirection.value.copy(dir)
    if(wet||snow){
      sun.intensity*=Math.max(0,dir.y)
      dir.copy(overhead)
      if(snow)dome.groundColor.lerp(shade.copy(dome.color).lerp(powder,.32),snow*(1-night))
    }
    // Break up a closed deck without changing precipitation or the
    // overhead depth map used for snow shelter. Keep mist near the ground.
    if(aurora){
      if(snow)density=.0012
      rim.setHex(0x203547)
      dome.color.lerp(shade.setHex(0x59f4bd),.32)
      dome.groundColor.lerp(shade.setHex(0x699caa),snow?.45:.15)
      lux.diffuse+=.002
    }
    const irradiance=lux.diffuse*lux.gain
    dome.intensity=irradiance/luminance(dome.color)
    // Match the sky gradient to the diffuse hemisphere. Fog, water and
    // glazing sample the same values, even under a closed cloud deck.
    const mean=.74*luminance(top)+.26*luminance(rim)
    const radiance=irradiance/(Math.PI*mean)
    top.multiplyScalar(radiance)
    rim.multiplyScalar(radiance)
    uniforms.aurora.value=Number(aurora)
    if(!!uniforms.snow.value!==!!snow){
      for(const material of uniforms.snow.deciduous)material.visible=!snow
      dirty=true
    }
    uniforms.snow.value=snow
    uniforms.night.value=night
    uniforms.skyLight.value.copy(rim).lerp(top,.46)
    fill=dome.intensity
    restingRim.copy(rim)
    restingSky.copy(uniforms.skyLight.value)
    uniforms.sunlight.value=sun.intensity/3
    uniforms.cloud.value=aurora?Math.min(sky.cloud,snow?.32:.51):sky.cloud
    uniforms.haze.value=aurora?sky.haze*(snow?.35:.63):sky.haze
    uniforms.wetness.value=wet
    uniforms.dusk.value=dusk
  }
  change()
  function update(dt,x,height,z,distance,camera,street,landing){
    const next=developer?.(dt)??waiting
    sinceShadow+=dt
    if(next){
      const shelter=!!(uniforms.wetness.value||uniforms.snow.value)
      apply(next)
      if(!waiting){
        const delta=projected.distanceToSquared(dir)
        if(shelter!==!!(next.wet||next.snow)||(!next.playing?delta>0:sinceShadow>=.16&&delta>1e-6))dirty=true
      }
    }
    // Rain and its overhead depth pass stop immediately. Water already
    // on the surface drains more slowly, particularly in shade at night.
    const rainRate=uniforms.wetness.value,film=uniforms.surfaceWater
    const sunHeat=uniforms.sunlight.value*Math.max(0,dir.y)
    const drying=(.024+.085*sunHeat)*(uniforms.cycling.value?4:1)
    film.value=uniforms.snow.value?0:Math.max(rainRate,film.value-dt*drying)
    const fast=uniforms.fast.value
    uniforms.windTime.value+=Math.min(.05,dt)
    landscapeWeather.wetness=film.value
    landscapeWeather.snow=uniforms.snow.value
    landscapeWeather.storm=uniforms.storm.value
    if(uniforms.storm.value){
      storm??=thunderstorm(scene,uniforms.flash)
      if(!sun.castShadow)storm.reset()
      const pulse=sun.castShadow?storm.update(dt,camera,street):0
      dome.intensity=fill+1.65*pulse
      rim.copy(restingRim).lerp(glow,.24*pulse)
      uniforms.skyLight.value.copy(restingSky).lerp(glow,.61*pulse)
    }
    if(!import.meta.webgpu&&uniforms.aurora.value&&sun.castShadow){
      panorama??=auroraPanorama(renderer,uniforms)
      panorama()
    }
    // Keep the actual weather for nearby surfaces even when Performance
    // (fast) shortens the scene's visibility and clipping range below.
    uniforms.airDensity.value=Math.min(density,.72/Math.max(1,distance))
    scene.fog.density=uniforms.airDensity.value
    rain.visible=!!uniforms.wetness.value&&sun.castShadow
    // The lamp positions are available after the town has been assembled.
    if(uniforms.snow.value&&!flakes){
      flakes=snowfall(sun,uniforms)
      scene.add(flakes)
    }
    if(flakes){
      flakes.visible=!!uniforms.snow.value&&sun.castShadow
      const count=fast?(profile.compact?5000:10000):flakes.geometry.attributes.position.count
      flakes.geometry.setDrawRange(0,Math.round(uniforms.snow.value*count))
    }
    wide.visible=!!uniforms.detail.value&&sun.castShadow
    // Increase coverage in steps during an ascent, keeping both cached
    // projections stable during small movements and orbit gestures.
    const radius=wide.visible?Math.min(1800,Math.max(townRadius,2**Math.ceil(Math.log2(distance)))):0
    if(sun.castShadow){
      const reset=dirty||renderer.shadowMap.needsUpdate
      if(reset){
        projected.copy(dir)
        sinceShadow=0
      }
      if(reset||retained&&Math.hypot(x-retained.centre.x,z-retained.centre.z)>townRadius*.32)forgetTown()
      // The wider projection has its own centre. Keep the street map
      // inside its unfaded core even at the limit of both travel margins.
      // A descending orbit shifts from pivot to eye just before the
      // wide projection often halves in size. Keep the larger map while
      // it fully covers the new street, avoiding a second city-wide cast.
      const margin=city&&landing&&radius>townRadius?
        Math.max(radius*.32,radius*.76-streetRadius-60):radius*.32
      const centre=wide.target.position
      const shift=Math.hypot(x-centre.x,z-centre.z)
      const resize=radius!==wide.shadow.camera.right
      const moveWide=wide.visible&&(reset||resize||shift>margin)
      // The supplied ground point stays on the street during a descent.
      // The landing marker is an absolute eye, not a height above grade.
      centrePoint.set(x,height,z)
      const moveSun=reset||centrePoint.distanceToSquared(sun.target.position)>(streetRadius*apron)**2
      if(moveSun)project(sun,streetRadius,x,height,z)
      const lightCamera=sun.shadow.camera
      streetWindow.set(x,height,z,1).applyMatrix4(lightCamera.matrixWorldInverse).applyMatrix4(lightCamera.projectionMatrix)
      streetWindow.w=1+apron
      // Stagger simultaneous translations by one frame only while the
      // cached district still covers the street. Never delay an eviction,
      // a resized projection, a light change or a jump outside that core.
      deferredTown=city&&moveWide&&moveSun&&!deferredTown&&!reset&&!resize&&
        !wide.shadow.needsUpdate&&shift+streetRadius+60<radius*.76
      if(moveWide&&!deferredTown)projectTown(radius,x,height,z,reset)
      if(city)flushCasters()
      renderer.shadowMap.needsUpdate=needsDepth(sun)||wide.visible&&needsDepth(wide)
      dirty=false
    }
    // In fast mode, finish the view in haze before submitting distant
    // districts. Lift the horizon with the camera for flight and maps.
    if(fast){
      const horizon=profile.compact?400+distance*3.3:620+distance*4
      scene.fog.density=Math.max(scene.fog.density,2.3/horizon)
      return Math.min(28000,2.3/scene.fog.density)
    }
    return 28000
  }
  function needsDepth({shadow}){
    return shadow.needsUpdate||!!city?.repairVolume(shadow)
  }
  function shadowVolume(){
    // Both maps share one caster list. A lone repair needs only the
    // retired district's texels, even with both projections visible.
    const town=wide.visible&&needsDepth(wide)
    const {shadow}=town?wide:sun
    if(city&&!shadow.needsUpdate&&(!town||!needsDepth(sun)))
      return city.repairVolume(shadow)
    return shadow.getFrustum()
  }
  // Still captures cannot defer an evening change to the next frame.
  async function settle(){
    while(waiting){
      const state=waiting
      await uniforms.localLights.prepare()
      if(state!==waiting)continue
      if(!uniforms.localLights.value)throw Error('Evening lighting unavailable for capture')
      apply(state)
      dirty=true
    }
  }
  return {sun,uniforms,update,quality,shadowVolume,addCasters,removeCasters,settle}
}

// Workshop captures on both devices start with the same streaks.
const rainSequence=preview&&random(1729)

// Wrap world-space streaks around the eye. Depth testing keeps drops behind
// walls and roofs out of view, including when looking down from a tower.
function rainfall(sun,{windTime,storm,skyLight,trainFrames,cabFrame}){
  const trainNearby={value:false}
  // A WebGL line is one backing pixel wide. Give each streak a
  // tapered ribbon whose width survives dynamic resolution changes.
  const count=14500,origins=new Float32Array(count*3)
  const sample=rainSequence||Math.random
  for(let i=0;i<origins.length;i++)origins[i]=sample()*32
  const geometry=new T.InstancedBufferGeometry()
  geometry.instanceCount=count
  geometry.setAttribute('origin',new T.InstancedBufferAttribute(origins,3))
  geometry.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3))
  geometry.setIndex([0,1,2,2,1,3])
  const pixel={value:0},roofs={value:null},overhead={value:sun.shadow.matrix}
  const material=new T.ShaderMaterial({
    uniforms:{windTime,storm,skyLight,trainFrames,trainNearby,cabFrame,pixel,roofs,overhead},
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      #include <common>
      #include <packing>
      ${exposure}
      ${movingShelter}
      uniform mat4 overhead;
      uniform sampler2D roofs;
      attribute vec3 origin;
      uniform float windTime,pixel,storm;
      varying float opacity;
      varying vec2 edge;
      void main(){
        float size=fract(origin.y*17.13);
        float gust=sin(windTime*1.4+origin.z*.19);
        vec3 velocity=vec3(1.65,-6.4-4.*size,.64)+storm*vec3(3.5,-2.6,1.6);
        vec3 p=mod(origin+velocity*windTime-cameraPosition+16.,32.)-16.;
        p.x+=gust*(.28+.67*storm);
        velocity.x+=cos(windTime*1.4+origin.z*.19)*(.28+.67*storm)*1.4;
        float dist=length(p);
        opacity=(.15+.32*size)*smoothstep(.65,2.3,dist)*(1.-smoothstep(6.,16.,dist));
        if(opacity>0.){
          vec3 world=cameraPosition+p;
          opacity*=outsideVehicle(world)*exposed(roofs,(overhead*vec4(world,1.)).xyz);
        }
        vec3 eye=mat3(viewMatrix)*p;
        vec3 speed=mat3(viewMatrix)*velocity;
        vec2 axis=speed.xy*eye.z-eye.xy*speed.z;
        vec2 side=vec2(axis.y,-axis.x)/max(length(axis),.001);
        edge=position.xy;
        eye+=speed*edge.y*(.014+.013*size);
        float radius=mix(1.45,.68,smoothstep(2.,12.,dist))*(.72+.38*size);
        eye.xy+=side*edge.x*radius*pixel*abs(eye.z)/projectionMatrix[1][1];
        gl_Position=projectionMatrix*vec4(eye,1.);
      }`,
    fragmentShader:`
      uniform vec3 skyLight;
      varying float opacity;
      varying vec2 edge;
      void main(){
        float alpha=(1.-edge.x*edge.x)*smoothstep(0.,.7,edge.y)*(1.-smoothstep(.88,1.,edge.y));
        gl_FragColor=vec4(skyLight*vec3(2.21,2.25,2.34),opacity*alpha);
        #include <colorspace_fragment>
      }`
  })
  const drops=new T.Mesh(geometry,material)
  drops.name='Rain'
  drops.onBeforeRender=(renderer,scene,camera)=>{
    roofs.value=sun.shadow.map.texture
    pixel.value=2./Math.min(renderer.domElement.height,innerHeight)
    trainNearby.value=nearTrain(camera,trainFrames.value)
  }
  drops.frustumCulled=false
  drops.visible=false
  return drops
}
