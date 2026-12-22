import {thunderstorm} from './storm.js'
import * as T from 'three'
import {mobile} from '../core/device.js'
import {angle} from '../survey/southRoads.js'
import {addSky} from './sky.js'
import {auroraPanorama} from './aurora.js'
import {snowfall,movingShelter,nearTrain,exposure} from './snow.js'

// Illustrative summer light. Bearings run clockwise from grid north.
const times={
  Morning:   {bearing:98, altitude:22, tint:0xffdea5, power:3.55,sky:0xaecfff, bounce:0xd7b9a6, fill:1.68, top:0x497fc0, rim:0xffecd3},
  Midday:    {bearing:180,altitude:61, tint:0xfff8eb, power:3.65,sky:0xb5d4ff, bounce:0xd8c2ad, fill:1.72, top:0x2766ae, rim:0xd2e5f1},
  Afternoon: {bearing:232,altitude:45, tint:0xffefd6, power:3.65,sky:0xb3d2ff, bounce:0xdbc2ac, fill:1.66, top:0x2768b2, rim:0xe1e9ee},
  Sunset:    {bearing:296,altitude:7,  tint:0xffac63, power:3.35,sky:0xb6c8fc, bounce:0xe9a380, fill:1.16, top:0x475e94, rim:0xffbf90},
  Twilight:  {bearing:306,altitude:-5, tint:0xff9670, power:0,   sky:0x91b4fc, bounce:0xb29297, fill:.81, top:0x203761, rim:0x96849b},
  Night:     {bearing:142,altitude:34, tint:0xadcaff, power:.31, sky:0x849fdc, bounce:0x615775, fill:.32, top:0x060e22, rim:0x29354b}
}
const skies={
  Clear:    {cloud:.04,haze:.07,density:.00021,beam:1,  grey:0,  fill:1},
  Scattered:{cloud:.46,haze:.14,density:.00032,beam:.94,grey:.10,fill:1.14},
  Overcast: {cloud:.99,haze:.44,density:.00078,beam:.17,grey:.84,fill:1.52},
  Mist:     {cloud:.68,haze:.93,density:.0041, beam:.24,grey:.72,fill:1.42},
  Rain:     {cloud:1,  haze:.72,density:.0021, beam:.06,grey:.97,fill:1.18},
  Thunderstorm:{cloud:1,haze:.75,density:.00185,beam:.025,grey:1,fill:.58},
  Snow:     {cloud:1,  haze:.81,density:.0032, beam:.07,grey:.94,fill:1.42}
}

export function environment(scene,renderer){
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
  sun.shadow.bias=-.00008
  scene.add(dome,sun,sun.target,wide,wide.target)
  function quality({street,town,shadow,range}){
    uniforms.fast.value=range<1
    uniforms.detail.value=Number(town>0)
    wide.visible=!!town&&sun.castShadow
    const size=Math.min(shadow,renderer.capabilities.maxTextureSize)
    if(sun.shadow.mapSize.x!==size){
      sun.shadow.map?.dispose()
      sun.shadow.map=null
      sun.shadow.mapSize.set(size,size)
    }
    if(!town){
      wide.shadow.map?.dispose()
      wide.shadow.map=null
    }
    sun.shadow.normalBias=town?.027:.045
    streetRadius=street
    townRadius=town
    dirty=true
  }
  function project(light,radius,x,y,z){
    const camera=light.shadow.camera
    const depth=radius+100
    Object.assign(camera,{left:-radius,right:radius,bottom:-radius,top:radius,near:1,far:2*depth})
    camera.updateProjectionMatrix()
    light.target.position.set(x,y,z)
    light.target.updateMatrixWorld()
    light.position.copy(light.target.position).addScaledVector(dir,depth)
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
  function addCasters(root){
    if(dirty||!sun.castShadow||renderer.shadowMap.needsUpdate)return
    for(const {visible,shadow} of projections){
      if(!visible||!shadow.map||shadow.needsUpdate)continue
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
  function removeCasters(nodes){
    // Depth can only be added incrementally. An eviction inside a cached
    // projection must reveal the surfaces behind the retiring district.
    for(const {visible,shadow} of projections){
      if(!visible||!shadow.map||shadow.needsUpdate)continue
      const volume=shadow.getFrustum()
      for(const mesh of nodes)if(mesh.isMesh&&mesh.castShadow&&
          (!mesh.frustumCulled||volume.intersectsObject(mesh))){
        shadow.needsUpdate=true
        break
      }
    }
  }
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  scene.fog=new T.FogExp2()
  const dir=new T.Vector3(),top=new T.Color(),rim=scene.fog.color
  const uniforms={
    daypart:{value:'Midday'},storm:{value:0},flash:{value:new T.Vector4(0,0,0,0)},
    cabFrame:{value:new T.Vector4()},
    trainFrames:{value:Array.from({length:5},()=>new T.Matrix4())},
    skyDirection:{value:new T.Vector3()},sunDir:{value:dir},sunColor:{value:sun.color},zenith:{value:top},horizon:{value:rim},
    cloud:{value:0},haze:{value:0},wetness:{value:0},snow:{value:0,deciduous:new Set()},dusk:{value:0},windTime:{value:0},
    fast:{value:false},detail:{value:0},night:{value:0},aurora:{value:0},curtains:{value:null},sunlight:{value:0},skyLight:{value:new T.Color()}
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
  const time=control('time',times,'Night'),weather=control('weather',skies,'Snow')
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
  renderer.domElement.addEventListener('webglcontextrestored',()=>{dirty=true})
  function change(){
    const light=times[time.value],sky=skies[weather.value]
    const {grey,beam}=sky
    const electric=weather.value==='Thunderstorm'
    const wet=electric||weather.value==='Rain',snow=weather.value==='Snow'
    const late=time.value==='Twilight',night=time.value==='Night'
    if(!night)lights.checked=false
    uniforms.daypart.value=time.value
    uniforms.storm.value=Number(electric)
    rain.geometry.instanceCount=electric?14500:9000
    storm?.reset()
    const aurora=lights.checked&&!electric
    density=sky.density*(night?1.55:1)
    dir.setFromSphericalCoords(1,T.MathUtils.degToRad(90-light.altitude),T.MathUtils.degToRad(180-light.bearing)-angle)
    sun.color.setHex(light.tint).lerp(new T.Color(0xe7f0ff),grey)
    sun.intensity=light.power*beam
    sun.shadow.radius=1.65+grey*2.6
    dome.color.setHex(light.sky).lerp(new T.Color(0xe4eefb),grey)
    dome.groundColor.setHex(light.bounce).lerp(new T.Color(0xa6a098),grey)
    dome.intensity=light.fill*sky.fill*(late?1-grey*.52:1)
    top.setHex(light.top).lerp(new T.Color(wet?0x586574:0x8193a5),grey)
    rim.setHex(light.rim).lerp(new T.Color(wet?0xa5b2bb:0xd4dce0),grey)
    if(weather.value==='Mist')top.lerp(rim,.64)
    if(late){top.multiplyScalar(1-grey*.88);rim.multiplyScalar(1-grey*.77)}
    if(night){
      // The same directional source casts the moon shadows.
      // Snow already reflects the lamps. Keep the unlit sky and fog dark.
      top.setHex(light.top).lerp(new T.Color(0x192031),snow?0:grey)
      rim.setHex(light.rim).lerp(new T.Color(0x37394a),snow?0:grey)
      dome.color.setHex(light.sky)
      dome.groundColor.setHex(light.bounce)
      dome.intensity=light.fill*(snow?.74:1+grey*.23)
    }
    if(electric){
      top.multiplyScalar(.29)
      rim.multiplyScalar(.43)
      dome.color.lerp(new T.Color(0xa2b5d6),.46)
      if(night)dome.intensity*=.7
    }
    // The overhead precipitation map must not move the sun in the sky.
    uniforms.skyDirection.value.copy(dir)
    if(wet||snow){
      dir.set(0,1,0)
      if(snow&&!night)dome.groundColor.copy(dome.color).lerp(new T.Color(0xe0eaff),.32)
    }
    // Break up a closed deck without changing precipitation or the
    // overhead depth map used for snow shelter. Keep mist near the ground.
    if(aurora){
      if(snow)density=.0012
      rim.setHex(0x203547)
      dome.color.lerp(new T.Color(0x59f4bd),.32)
      dome.groundColor.lerp(new T.Color(0x699caa),snow?.45:.15)
      dome.intensity*=snow?1.28:1.1
    }
    uniforms.aurora.value=Number(aurora)
    uniforms.snow.value=Number(snow)
    for(const material of uniforms.snow.deciduous)material.visible=!snow
    uniforms.night.value=Number(night)
    uniforms.skyLight.value.copy(rim).lerp(top,.46)
    fill=dome.intensity
    restingRim.copy(rim)
    restingSky.copy(uniforms.skyLight.value)
    uniforms.sunlight.value=sun.intensity/3
    uniforms.cloud.value=aurora?Math.min(sky.cloud,snow?.32:.51):sky.cloud
    uniforms.haze.value=aurora?sky.haze*(snow?.35:.63):sky.haze
    uniforms.wetness.value=Number(wet)
    uniforms.dusk.value=late||night ? 1 : time.value==='Sunset' ? .28 : 0
    dirty=true
  }
  change()
  function update(dt,x,height,z,distance,camera,street){
    const fast=uniforms.fast.value
    uniforms.windTime.value+=Math.min(.05,dt)
    if(uniforms.storm.value){
      storm??=thunderstorm(scene,uniforms.flash)
      if(!sun.castShadow)storm.reset()
      const pulse=sun.castShadow?storm.update(dt,camera,street):0
      dome.intensity=fill+1.65*pulse
      rim.copy(restingRim).lerp(glow,.24*pulse)
      uniforms.skyLight.value.copy(restingSky).lerp(glow,.61*pulse)
    }
    if(uniforms.aurora.value&&sun.castShadow){
      panorama??=auroraPanorama(renderer,uniforms)
      panorama()
    }
    scene.fog.density=Math.min(density,.72/Math.max(1,distance))
    rain.visible=!!uniforms.wetness.value&&sun.castShadow
    // The lamp positions are available after the town has been assembled.
    if(uniforms.snow.value&&!flakes){
      flakes=snowfall(sun,uniforms)
      scene.add(flakes)
    }
    if(flakes){
      flakes.visible=!!uniforms.snow.value&&sun.castShadow
      flakes.geometry.setDrawRange(0,fast?(mobile?5000:10000):Infinity)
    }
    wide.visible=!!uniforms.detail.value&&sun.castShadow
    // Increase coverage in steps during an ascent, keeping both cached
    // projections stable during small movements and orbit gestures.
    const radius=wide.visible?Math.min(1800,Math.max(townRadius,2**Math.ceil(Math.log2(distance)))):0
    if(sun.castShadow){
      const reset=dirty||renderer.shadowMap.needsUpdate
      const moveSun=reset||Math.hypot(x-sun.target.position.x,z-sun.target.position.z)>(fast?30:44)
      // The wider projection has its own centre. Keep the street map
      // inside its unfaded core even at the limit of both travel margins.
      const moveWide=wide.visible&&(reset||radius!==wide.shadow.camera.right||
        Math.hypot(x-wide.target.position.x,z-wide.target.position.z)>radius*.32)
      if(moveSun)project(sun,streetRadius,x,height,z)
      if(moveWide)project(wide,radius,x,height,z)
      renderer.shadowMap.needsUpdate=sun.shadow.needsUpdate||wide.visible&&wide.shadow.needsUpdate
      dirty=false
    }
    // In fast mode, finish the view in haze before submitting distant
    // districts. Lift the horizon with the camera for flight and maps.
    if(fast){
      const horizon=mobile?400+distance*3.3:620+distance*4
      scene.fog.density=Math.max(scene.fog.density,2.3/horizon)
      return Math.min(28000,2.3/scene.fog.density)
    }
    return 28000
  }
  function shadowVolume(){
    return (wide.visible&&wide.shadow.needsUpdate?wide:sun).shadow.getFrustum()
  }
  return {sun,uniforms,update,quality,shadowVolume,addCasters,removeCasters}
}

// Wrap world-space streaks around the eye. Depth testing keeps drops behind
// walls and roofs out of view, including when looking down from a tower.
function rainfall(sun,{windTime,storm,skyLight,trainFrames,cabFrame}){
  const trainNearby={value:false}
  // A WebGL line is one backing pixel wide. Give each streak a
  // tapered ribbon whose width survives dynamic resolution changes.
  const count=14500,origins=new Float32Array(count*3)
  for(let i=0;i<origins.length;i++)origins[i]=Math.random()*32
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
        gl_FragColor=vec4(skyLight*1.95+vec3(.085,.1,.13),opacity*alpha);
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
