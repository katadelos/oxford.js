import * as T from 'three'
import {angle} from '../survey/southRoads.js'
import {addSky} from './sky.js'
import {snowfall} from './snow.js'

// Illustrative summer light. Bearings run clockwise from grid north.
const times={
  Morning:   {bearing:98, altitude:22, tint:0xffdfa8, power:2.8, sky:0xbad7fb, bounce:0xe1bf9f, fill:1.54, top:0x6295c4, rim:0xffebce},
  Midday:    {bearing:180,altitude:61, tint:0xfff5df, power:2.9, sky:0xd0e4ff, bounce:0xe4c5a3, fill:1.63, top:0x3779b7, rim:0xdbe7ed},
  Afternoon: {bearing:232,altitude:45, tint:0xffedcf, power:2.95,sky:0xd4e6ff, bounce:0xe3bc96, fill:1.56, top:0x3979b6, rim:0xeee7da},
  Sunset:    {bearing:296,altitude:7,  tint:0xffac63, power:3.35,sky:0xb6c8fc, bounce:0xe9a380, fill:1.16, top:0x475e94, rim:0xffbf90},
  Twilight:  {bearing:306,altitude:-5, tint:0xff9670, power:0,   sky:0x91b4fc, bounce:0xb29297, fill:.81, top:0x203761, rim:0x96849b},
  Night:     {bearing:142,altitude:34, tint:0xadcaff, power:.31, sky:0x849fdc, bounce:0x615775, fill:.32, top:0x060e22, rim:0x29354b}
}
const skies={
  Clear:    {cloud:.07,haze:.08,density:.00032,beam:1, grey:0},
  Scattered:{cloud:.45,haze:.17,density:.00047,beam:.92,grey:.04},
  Overcast: {cloud:.99,haze:.44,density:.0011, beam:.09,grey:.86},
  Mist:     {cloud:.68,haze:.93,density:.006,  beam:.32,grey:.64},
  Rain:     {cloud:1,  haze:.72,density:.0033, beam:.04,grey:.97},
  Snow:     {cloud:1,  haze:.81,density:.0042, beam:.07,grey:.94}
}

export function environment(scene,renderer){
  const dome=new T.HemisphereLight(),sun=new T.DirectionalLight()
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-95,right:95,bottom:-95,top:95,near:1,far:330})
  sun.shadow.normalBias=.045
  sun.shadow.bias=-.00008
  scene.add(dome,sun,sun.target)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  scene.fog=new T.FogExp2()
  const dir=new T.Vector3(),top=new T.Color(),rim=scene.fog.color
  const uniforms={
    sunDir:{value:dir},sunColor:{value:sun.color},zenith:{value:top},horizon:{value:rim},
    cloud:{value:0},haze:{value:0},wetness:{value:0},snow:{value:0},dusk:{value:0},windTime:{value:0},
    night:{value:0},sunlight:{value:0},skyLight:{value:new T.Color()}
  }
  addSky(scene,uniforms)
  const rain=rainfall(uniforms)
  scene.add(rain)
  function control(id,choices,initial){
    const select=document.getElementById(id)
    for(const name in choices)select.add(new Option(name))
    select.value=initial
    select.onchange=change
    return select
  }
  const time=control('time',times,'Night'),weather=control('weather',skies,'Snow')
  let density,dirty,flakes
  function change(){
    const light=times[time.value],sky=skies[weather.value]
    const {cloud,haze,grey,beam}=sky
    const wet=weather.value==='Rain',snow=weather.value==='Snow'
    const late=time.value==='Twilight',night=time.value==='Night'
    density=sky.density*(night?1.55:1)
    dir.setFromSphericalCoords(1,T.MathUtils.degToRad(90-light.altitude),T.MathUtils.degToRad(180-light.bearing)-angle)
    sun.color.setHex(light.tint).lerp(new T.Color(0xe7f0ff),grey)
    sun.intensity=light.power*beam
    sun.shadow.radius=1.45+grey*3
    dome.color.setHex(light.sky).lerp(new T.Color(0xdce8f4),grey)
    dome.groundColor.setHex(light.bounce).lerp(new T.Color(0xb3aba0),grey)
    dome.intensity=light.fill*(1+grey*.51)*(wet ? .68 : 1)*(late?1-grey*.52:1)
    top.setHex(light.top).lerp(new T.Color(wet?0x586574:0x8193a5),grey)
    rim.setHex(light.rim).lerp(new T.Color(wet?0xa5b2bb:0xd4dce0),grey)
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
    if(snow){
      dir.set(0,1,0)
      if(!night)dome.groundColor.copy(dome.color).lerp(new T.Color(0xe0eaff),.32)
    }
    uniforms.snow.value=Number(snow)
    uniforms.night.value=Number(night)
    uniforms.skyLight.value.copy(rim).lerp(top,.46)
    uniforms.sunlight.value=sun.intensity/3
    uniforms.cloud.value=cloud
    uniforms.haze.value=haze
    uniforms.wetness.value=Number(wet)
    uniforms.dusk.value=late||night ? 1 : time.value==='Sunset' ? .28 : 0
    dirty=true
  }
  change()
  function update(dt,x,height,z,distance){
    uniforms.windTime.value+=dt
    scene.fog.density=Math.min(density,.72/Math.max(1,distance))
    rain.visible=!!uniforms.wetness.value&&sun.castShadow
    // The lamp positions are available after the town has been assembled.
    if(uniforms.snow.value&&!flakes){
      flakes=snowfall(sun,uniforms)
      scene.add(flakes)
    }
    if(flakes)flakes.visible=!!uniforms.snow.value&&sun.castShadow
    if(dirty||Math.hypot(x-sun.target.position.x,z-sun.target.position.z)>44){
      sun.target.position.set(x,height,z)
      sun.position.copy(sun.target.position).addScaledVector(dir,165)
      sun.target.updateMatrixWorld()
      sun.updateMatrixWorld()
      renderer.shadowMap.needsUpdate=true
      dirty=false
    }
  }
  return {sun,uniforms,update}
}

// Wrap world-space streaks around the eye. Depth testing keeps drops behind
// walls and roofs out of view, including when looking down from a tower.
function rainfall({windTime,skyLight}){
  const vertices=new Float32Array(9000*6)
  for(let i=0;i<vertices.length;i+=6){
    for(let j=0;j<3;j++)vertices[i+j]=vertices[i+j+3]=Math.random()*32
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(vertices,3))
  const material=new T.ShaderMaterial({
    uniforms:{windTime,skyLight},transparent:true,depthWrite:false,
    vertexShader:`
      uniform float windTime;
      varying float opacity;
      void main(){
        vec3 velocity=vec3(1.65,-8.-position.x*.06,.64);
        vec3 p=mod(position+velocity*windTime-cameraPosition+16.,32.)-16.;
        opacity=.28*smoothstep(.6,2.,length(p))*(1.-smoothstep(6.,16.,length(p)));
        p+=float(gl_VertexID%2)*velocity*.017;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*p,1.);
      }`,
    fragmentShader:`
      uniform vec3 skyLight;
      varying float opacity;
      void main(){
        gl_FragColor=vec4(skyLight*1.8,opacity);
        #include <colorspace_fragment>
      }`
  })
  const drops=new T.LineSegments(geometry,material)
  drops.frustumCulled=false
  drops.visible=false
  return drops
}
