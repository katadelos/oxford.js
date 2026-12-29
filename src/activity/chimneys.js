import * as T from 'three'
import {heightAt} from '../landscape/terrain.js'
import {cloudField} from '../lighting/skyFields.js'
import {profile} from '../engine/profile.js'

// Domestic stacks are built as runs of matching tapered pots. Require a
// neighbour at the same height to exclude finials, lamps and drainpipes.
// Keep one flue per stack, at its actual lip in the building's survey frame.
function flues(mesh,industrial=false){
  const pots=[],matrix=new T.Matrix4()
  const {radiusTop,radiusBottom}=mesh.geometry.parameters
  const tagged=mesh.userData.flues
  const count=industrial?tagged.length:mesh.instanceMatrix.count
  for(let index=0;index<count;index++){
    const i=industrial?tagged[index]:index
    mesh.getMatrixAt(i,matrix)
    matrix.premultiply(mesh.matrixWorld)
    const m=matrix.elements,h=m[5],r=Math.hypot(m[0],m[2])
    const outlet=industrial||tagged?.includes(i)
    const lip=radiusTop*r
    if(industrial!==Boolean(outlet&&lip>=.38))continue
    if(!outlet&&(h<.4||h>1.05||Math.abs(m[4])+Math.abs(m[6])>.01||
       r*radiusTop<.07||r*radiusTop>.18||r*radiusBottom>.235))continue
    const x=m[12],z=m[14],ground=heightAt(x,z)
    const y=m[13]+h*.5+(mesh.userData.level?0:ground)
    if(!industrial&&y<ground+4.6)continue
    const hash=Math.sin(x*12.9898+z*78.233)*43758.5453
    pots.push({x,y,z,outlet,lip,seed:hash-Math.floor(hash)})
  }
  return pots.filter(p=>{
    if(p.outlet)return true
    let paired=false
    for(const q of pots){
      if(p===q||Math.abs(p.y-q.y)>.1)continue
      const d=(q.x-p.x)**2+(q.z-p.z)**2
      if(d>1.55**2)continue
      if(q.outlet||q.seed<p.seed)return false
      if(d>.2**2&&d<.88**2)paired=true
    }
    return paired
  })
}

export function chimneys(scene,air,nearby){
  const capacity=profile.compact?72:144,layers=24
  // Two consecutive groups per mill give half-step spacing at the lip
  // without spending any of the domestic draw budget.
  const mills=profile.compact?8:16,millReach=720
  const quad=new T.PlaneGeometry(2,2),geometry=new T.InstancedBufferGeometry()
  geometry.setIndex(quad.index)
  geometry.setAttribute('position',quad.attributes.position)
  const source=new T.InstancedBufferAttribute(new Float32Array((capacity+2*mills)*4),4,false,layers)
  geometry.setAttribute('flue',source.setUsage(T.DynamicDrawUsage))
  const {windTime,skyLight,storm,wetness,snow,haze,dusk}=air
  const reach={value:0}
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{windTime,skyLight,storm,wetness,snow,haze,reach},
    vertexShader:`
      attribute vec4 flue;
      uniform float windTime,storm,wetness,snow,haze,reach;
      varying vec2 edge,grain;
      varying float opacity,coal;
      void main(){
        // A negative fourth component stores the industrial lip radius
        // in metres. Ordinary fires still carry their original seed.
        coal=0.;
        if(flue.w<0.){
          float lip=-flue.w;
          float seed=mod(dot(flue.xyz,vec3(.71,.31,.43)),61.);
          float t=windTime*(.074+.006*sin(seed));
          float age=fract(float(gl_InstanceID%${2*layers})/${2*layers}.+t+seed);
          float roll=seed+windTime*1.23-age*13.8;
          float gust=sin(.57*windTime+seed-6.7*age);
          float wind=29.+16.*wetness+28.*storm-15.*haze+6.*snow;
          float lift=age*(42.+3.*sin(seed)+2.*snow-12.*storm-6.*age);
          float drift=age*age*(wind+3.*gust);
          vec3 centre=flue.xyz+vec3(drift,lift,drift*.37);
          centre+=age*vec3(1.52*sin(roll),1.12*cos(roll*.88),2.69*sin(.79*roll+seed)+2.1*gust);
          float radius=lip*1.24+age*(7.1+2.*wetness+1.07*sin(roll)+.8*cos(roll*2.3));
          vec4 eye=viewMatrix*vec4(centre,1.);
          // Stretch along the rising jet until the expanding puffs overlap
          // naturally. Spread the same optical depth over the longer axis.
          float stretch=1.+1.16*(1.-smoothstep(.015,.27,age));
          eye.xy+=position.xy*radius*vec2(1.,stretch);
          gl_Position=projectionMatrix*eye;
          edge=position.xy;
          grain=edge*(1.13+age)+vec2(seed+.12*roll,seed*.49-age*5.9);
          float fade=1.-smoothstep(520.,${millReach}.,distance(cameraPosition,flue.xyz));
          opacity=fade*(.58+.09*sin(roll)+.065*cos(2.6*roll))*(1.-age)*(1.-age)/stretch;
          coal=1.-.77*age;
          return;
        }
        float seed=flue.w*71.9;
        float age=fract(float(gl_InstanceID%${layers})/${layers}.+seed+windTime*(.185+.025*sin(seed)));
        float pulse=seed+windTime*1.54-age*7.6;
        float lift=age*(4.55+1.27*sin(seed)+snow-1.45*storm);
        // Warm air rises out of the pot before taking the same crosswind
        // as the cloud deck and precipitation. Gusts travel up the plume.
        float wind=3.8+3.*wetness+7.*storm-2.6*haze+.85*snow;
        float drift=age*age*(wind+.58*sin(windTime*.79+seed-3.*age));
        vec3 centre=flue.xyz+vec3(drift,lift,drift*.37);
        centre+=age*vec3(.34*sin(pulse),.24*cos(pulse),.55*sin(1.24*pulse+seed));
        vec4 eye=viewMatrix*vec4(centre,1.);
        float radius=.19+age*(1.56+.26*cos(pulse)+.4*wetness);
        eye.xy+=position.xy*radius;
        gl_Position=projectionMatrix*eye;
        edge=position.xy;
        grain=edge*1.5+vec2(seed+pulse*.16,seed*.49-age*4.);
        float fade=1.-smoothstep(.64*reach,reach,distance(cameraPosition,flue.xyz));
        opacity=fade*(.27+.07*sin(pulse)+.04*sin(2.3*pulse)+.07*snow+.08*wetness)*(1.-age)*(1.-age);
      }`,
    fragmentShader:`
      uniform vec3 skyLight;
      varying vec2 edge,grain;
      varying float opacity,coal;
      ${cloudField}
      void main(){
        float cloud=bank(grain);
        float density=1.-smoothstep(.0,.64+.36*cloud,dot(edge,edge));
        vec3 tint=vec3(.032,.028,.024)+skyLight*vec3(.25,.225,.19);
        if(coal>0.){
          // Dense hot soot at the throat lightens as air mixes in.
          tint=mix(tint,vec3(.013,.012,.011)+skyLight*.044,coal);
          density*=.66+.81*cloud;
        }
        gl_FragColor=vec4(tint,opacity*density*(.12+1.36*cloud));
        #include <colorspace_fragment>
      }`
  })
  const smoke=new T.Mesh(geometry,material)
  smoke.name='Chimney smoke'
  smoke.frustumCulled=false
  smoke.visible=false
  scene.add(smoke)

  const cached=new WeakMap(),local=[],active=[],last=new T.Vector3(Infinity,0,0)
  const millCache=new WeakMap(),stacks=[],visibleStacks=[]
  const view=new T.Frustum(),projection=new T.Matrix4(),bounds=new T.Sphere()
  const origin=new T.Vector3(),facing=new T.Quaternion()
  let previous=-1,refresh=0,range=0
  return (camera,enabled)=>{
    const eye=camera.position
    const domestic=air.fast.value?74:profile.compact?100:146
    const radius=enabled&&eye.y<=domestic+80?domestic:0
    // The scene has no temperature reading. Use the weather and light
    // presets to infer demand, leaving a few cooking fires on clear days.
    const demand=.095+.38*snow.value+.09*wetness.value+.21*haze.value+.12*dusk.value
    if(previous!==demand||range!==radius||last.distanceToSquared(eye)>14**2||windTime.value>=refresh){
      previous=demand
      range=radius
      last.copy(eye)
      refresh=windTime.value+2
      local.length=0
      stacks.length=0
      nearby.outlets(mesh=>{
        if(!mesh.instanceMatrix?.array.length)return
        let list=millCache.get(mesh)
        if(!list)millCache.set(mesh,list=flues(mesh,true))
        for(const pot of list)if(eye.distanceToSquared(pot)<(millReach+16)**2)stacks.push(pot)
      })
      if(radius)nearby(eye.x,eye.z,radius+16,mesh=>{
        if(mesh.geometry.type!=='CylinderGeometry'||!mesh.userData.levels||!mesh.instanceMatrix?.array.length)return
        const {radiusTop:a,radiusBottom:b}=mesh.geometry.parameters
        if(!mesh.userData.flues&&(a>=b||a<.48*b))return
        let list=cached.get(mesh)
        if(!list)cached.set(mesh,list=flues(mesh))
        for(const pot of list){
          // Decouple the household's demand from the choice of pot.
          if(pot.seed*173%1>demand)continue
          if(eye.distanceToSquared(pot)<(radius+16)**2)local.push(pot)
        }
      })
    }else if(origin.distanceToSquared(eye)<4&&Math.abs(facing.dot(camera.quaternion))>.9995)return
    // In a dense terrace the closest fires can all be behind or directly
    // below the viewer. Reserve the draw budget for the visible roofline.
    origin.copy(eye)
    facing.copy(camera.quaternion)
    view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    // Include the lifted, wind-blown tail even when the shaft is offscreen.
    visibleStacks.length=0
    bounds.radius=42+24*storm.value
    for(const pot of stacks){
      bounds.center.set(pot.x+19,pot.y+18,pot.z+7)
      if(!view.intersectsSphere(bounds))continue
      pot.distance=eye.distanceToSquared(pot)
      visibleStacks.push(pot)
    }
    visibleStacks.sort((a,b)=>a.distance-b.distance)
    let offset=0
    for(let i=0;i<Math.min(mills,visibleStacks.length);i++){
      const p=visibleStacks[i]
      source.setXYZW(offset++,p.x,p.y,p.z,-p.lip)
      source.setXYZW(offset++,p.x,p.y,p.z,-p.lip)
    }
    bounds.radius=12+6*storm.value
    active.length=0
    for(const pot of local){
      bounds.center.copy(pot)
      if(!view.intersectsSphere(bounds))continue
      pot.distance=eye.distanceToSquared(pot)
      active.push(pot)
    }
    active.sort((a,b)=>a.distance-b.distance)
    const count=Math.min(capacity,active.length)
    reach.value=count===capacity?Math.min(radius,Math.sqrt(active[count-1].distance)):radius
    for(let i=0;i<count;i++){
      const p=active[i]
      source.setXYZW(offset++,p.x,p.y,p.z,p.seed)
    }
    geometry.instanceCount=offset*layers
    source.needsUpdate=true
    smoke.visible=offset>0
  }
}
