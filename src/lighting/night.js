import * as T from 'three'
import {cells,townCells,pageSide,unpackLights} from './lightArchive.js'
import {mobile} from '../core/device.js'
import {maxGlazingDepth} from '../core/facade.js'
import {heightAt} from '../landscape/terrain.js'
import {roomStation,chamberKey} from './roomPlans.js'
import {world} from '../survey/southRoads.js'

// Shared by the glass, its halo and the coloured pool on nearby surfaces.
const shimmerShader=`
  vec3 shimmer(float t){
    float phase=.5+.5*sin(.67*t+.32*sin(1.61*t));
    vec3 hue=mix(vec3(.06,.94,.88),vec3(.72,.24,1.),phase);
    return hue*(1.+.1*sin(3.7*t)*sin(2.4*t));
  }
`

// Each point stores a starting phase, orbit angle and drift seed. Fade
// through the ends of the spiral so that recycling a spark is invisible.
function lanternSparks(air,x,y,z){
  const geometry=new T.BufferGeometry(),seeds=[]
  const count=mobile?48:72
  for(let i=0;i<count;i++)seeds.push(i/count,i*2.39996,i*.754878%1)
  geometry.setAttribute('position',new T.Float32BufferAttribute(seeds,3))
  geometry.boundingSphere=new T.Sphere(new T.Vector3(),2.25)
  const sparks=new T.Points(geometry,new T.ShaderMaterial({
    uniforms:{windTime:air.windTime,dusk:air.dusk,pixels:{value:1}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float windTime,dusk,pixels;
      ${shimmerShader}
      varying vec3 tint;
      varying float fade,glint;
      void main(){
        float t=windTime,seed=position.z;
        float age=fract(position.x+t*(.095+.095*seed));
        float angle=position.y+t*(.32+.46*seed)+.38*sin(4.*age+position.y);
        float radius=.41+(.16+.61*seed)*age+.055*sin(2.*t+position.y);
        float h=mix(-1.13,1.55,age)+.19*sin(angle*2.);
        vec3 offset=vec3(radius*cos(angle),h,radius*sin(angle));
        vec4 p=modelViewMatrix*vec4(offset,1.);
        gl_Position=projectionMatrix*p;
        float pulse=.5+.5*sin(t*(2.4+seed*2.)+position.y);
        glint=pow(pulse,6.);
        float size=(.08+.06*seed+.105*glint)*pixels/max(.1,-p.z);
        gl_PointSize=clamp(size,5.,56.);
        fade=smoothstep(0.,.18,age)*(1.-smoothstep(.68,1.,age))
            *(1.-smoothstep(22.,42.,length(p.xyz)))*(.36+.6*pulse+.26*dusk);
        tint=shimmer(t-2.6*age+seed);
      }`,
    fragmentShader:`
      varying vec3 tint;
      varying float fade,glint;
      void main(){
        vec2 uv=abs(2.*gl_PointCoord-1.);
        float r=length(uv);
        float core=exp(-32.*r*r);
        float rays=glint*exp(-20.*min(uv.x,uv.y)-3.*r);
        float halo=.35*exp(-5.*r*r);
        gl_FragColor=vec4(tint+.64*core,fade*(halo+core+rays)*(1.-smoothstep(.8,1.,r)));
      }`
  }))
  sparks.position.set(x,y,z)
  sparks.onBeforeRender=scalePoints
  return sparks
}

function scalePoints(renderer,scene,camera){
  this.material.uniforms.pixels.value=renderer.domElement.height*camera.projectionMatrix.elements[5]*.5
}

// World-space light lists. Each eight-metre square addresses only the
// lanterns and low windows that can reach it, even in a city-wide view.
const step=8
const headers=cells*cells+townCells*townCells
const lampsBase=headers+1025
// The download constructs districts in walking order. Match the compiler's
// lamps by position rather than assuming the same instance numbering.
const lampKey=(x,y,z)=>[x,y,z].map(v=>Math.round(Math.fround(v)*1000)).join(',')
let lanterns
export async function prepareLanterns(){
  const bytes=await document.getElementById('terrain').payload('desktop/lamps.bin')
  lanterns=new Map()
  unpackLights(new Uint32Array(bytes.buffer),(x,y,z,row)=>lanterns.set(lampKey(x,y,z),row))
}
// Order is shared with the street-light shaders. Bound the outer fringe
// of the 35, 60, 1200 and 15 candlepower pools at compile time.
export const lampReach=[11,14,30,9]
const lampFixture=[-1.125,-1,-1.25,-1.375]
// Positive fixture values carry sqrt(cd/m² / 36). Quantise before
// writing either the glass or the list so both paths agree on dim rooms.
const paneCode=L=>Math.round(1024*Math.sqrt(Math.min(36,L)/36))/1024

function draw(seed){
  let n=Math.imul(seed^(seed>>>16),0x7feb352d)
  n=Math.imul(n^(n>>>15),0x846ca68b)
  return ((n^(n>>>16))>>>0)/4294967296
}

// Room light is reflected from the interior, filtered by glazing and
// curtains. E*rho/pi gives diffuse exit luminance for illumination E.
// Ranges are reconstruction estimates, not measurements of individual rooms.
function roomCode(x,z,h,shop){
  const station=roomStation(x,z,h)
  if(station)[x,z,h]=station
  const seed=Math.imul(Math.floor(x/3),73856093)^Math.imul(Math.floor(z/3),19349663)^Math.imul(Math.floor(h/3),83492791)
  const upstairs=h>=3
  if(draw(seed^0x41d3ef61)>(shop?.78:upstairs?.29:.48))return 0
  const fuel=draw(seed^0x2754ad0d),level=draw(seed^0x0939f951)
  const illuminance=shop?(fuel<.09?100+170*level:30+70*level):
    fuel<(upstairs?.37:.14)?.5+2.5*level: // candle
    fuel<(upstairs?.76:.51)?2+6*level: // oil
    fuel<.94?5+15*level:15+25*level // gas or multiple burners
  const reflectance=.26+.31*draw(seed^0x397a46bd)
  const cover=draw(seed^0x233f98c3)
  const transmission=shop?.82:cover<.18?.09:cover<.53?.42:.77
  return paneCode(illuminance*reflectance*transmission/Math.PI)
}

const lit=new T.MeshLambertMaterial()
lit.defines={FIXTURES:1}
const litBox=new T.MeshLambertMaterial()
litBox.defines={FIXTURES:1,BOX:1}
// An explicitly glazed batch keeps its glass finish in daylight even
// when one of the rooms in it has been assigned a light after dusk.
const litGlassBox=new T.MeshLambertMaterial()
litGlassBox.defines={FIXTURES:1,BOX:1,BOND:-.25}
const litPane=new T.MeshLambertMaterial()
litPane.defines={FIXTURES:1,PANE:1}
export function attachFixtures(mesh,fixtures){
  // The base shape is shared across districts. Only the window
  // intensities belong to this batch.
  const shape=mesh.geometry
  mesh.geometry=new T.BufferGeometry()
  if(shape.type==='WindowGlass'){
    mesh.geometry.type=shape.type
    mesh.geometry.userData.joinery=shape.userData.joinery
  }
  mesh.geometry.setIndex(shape.index)
  for(const key in shape.attributes)mesh.geometry.setAttribute(key,shape.attributes[key])
  mesh.geometry.boundingSphere=shape.boundingSphere
  mesh.geometry.setAttribute('fixture',new T.InstancedBufferAttribute(fixtures,1))
  if(shape.type==='BoxGeometry')mesh.material=mesh.material.defines?.BOND===-.25?litGlassBox:litBox
  else mesh.material=shape.type==='WindowGlass'?litPane:lit
}

export function lightPlan(assign=attachFixtures){
  const lists=new Map(),lamps=[],prismatic=[],kinds=[],matrix=new T.Matrix4()
  const pages=new Map()
  let size=headers
  function address(i,j){
    const x=i+cells/2,z=j+cells/2
    if(x>=0&&z>=0&&x<cells&&z<cells)return z*cells+x
    const a=Math.floor(i/pageSide)+townCells/2,b=Math.floor(j/pageSide)+townCells/2
    if(a<0||b<0||a>=townCells||b>=townCells)return -1
    const page=cells*cells+b*townCells+a
    const u=i&(pageSide-1),v=j&(pageSide-1)
    let box=pages.get(page)
    if(!box)pages.set(page,box={x:u,z:v,right:u,bottom:v})
    box.x=Math.min(box.x,u)
    box.z=Math.min(box.z,v)
    box.right=Math.max(box.right,u)
    box.bottom=Math.max(box.bottom,v)
    return page*pageSide*pageSide+v*pageSide+u
  }
  function register(x,y,z,range,light,shimmer=false){
    const col=v=>Math.floor(v/step)
    // A pane only lights surfaces below it. Include the full reach of
    // gas lamps above the lantern as well as below.
    const ceiling=light[0]?y:y+range
    const pane=light[0]!==0
    // Two low bits carry the burner class. The high bits index the
    // one-based shadow selector and the sign marks a shimmering lantern.
    const record=pane?[x,y,z,...light]:[x,y,z,(shimmer?-1:1)*(4*kinds.length+kinds[kinds.length-1])]
    const halfTile=.5*step*(Math.abs(light[1])+Math.abs(light[2]))
    for(let j=col(z-range);j<=col(z+range);j++)for(let i=col(x-range);i<=col(x+range);i++){
      const u=(i+.5)*step-x,v=(j+.5)*step-z
      const dx=Math.max(0,Math.abs(u)-step/2),dz=Math.max(0,Math.abs(v)-step/2)
      if(dx*dx+dz*dz>range*range)continue
      if(pane){
        // Project the whole cell into the window's local frame. A pane
        // cannot illuminate beyond 5.9 m from its nearest edge.
        const across=Math.max(0,Math.abs(u*light[1]+v*light[2])-halfTile-light[3])
        const depth=Math.max(0,Math.abs(v*light[1]-u*light[2])-halfTile)
        if(across*across+depth*depth>5.91*5.91)continue
      }
      const index=address(i,j)
      if(index<0)continue
      let cell=lists.get(index)
      if(!cell){
        cell={lamps:[],panes:[],ceiling,x:i*step,z:j*step}
        lists.set(index,cell)
      }
      cell.ceiling=Math.max(cell.ceiling,ceiling)
      if(pane)cell.panes.push(record)
      else cell.lamps.push(record)
      size+=record.length/4
    }
  }
  function collect(mesh){
    if(mesh.userData.openings)for(const {centre,along,w,h,power} of mesh.userData.openings){
      const {x,y,z}=centre.clone().applyMatrix4(mesh.matrixWorld)
      const axis=along.clone().transformDirection(mesh.matrixWorld)
      // A transomed opening also casts light from the upper register.
      const sill=y-heightAt(x,z)-h*.42
      // Negative projected aperture height marks the chapel schedule.
      const aperture=-Math.min(3,h)*Math.min(1,2.3/Math.max(.1,sill))
      register(x,y,z,6+w*.55,[paneCode(power*.52),axis.x,axis.z,w*.5,aperture])
      if(h>5)register(x,y+h*.4,z,6+w*.55,[paneCode(power*.30),axis.x,axis.z,w*.5,aperture])
    }
    if(!mesh.isInstancedMesh||!mesh.instanceColor||mesh.material.defines?.MASONRY)return
    const {source,level,shimmer}=mesh.userData
    // Workshop glass emits on every floor. Its light is evaluated along
    // the shaft line, so it needs no street lantern or cube shadow.
    if(source==='pendant'){
      assign(mesh,new Float32Array(mesh.count).fill(-3))
      return
    }
    const pane=mesh.geometry.type==='WindowGlass'||mesh.material.defines?.BOND===-.25
    if(!source&&!pane&&mesh.geometry.type!=='BoxGeometry')return
    let fixtures
    const colors=mesh.instanceColor
    for(let i=0;i<mesh.count;i++){
      // Match the thin blue-grey glazing used by the masonry shader.
      if(!source&&!pane){
        const r=colors.getX(i),g=colors.getY(i),b=colors.getZ(i)
        if(r>.09||g<r||b<=1.09*r)continue
      }
      mesh.getMatrixAt(i,matrix)
      matrix.premultiply(mesh.matrixWorld)
      const m=matrix.elements,x=m[12],z=m[14],ground=heightAt(x,z)
      const y=level?m[13]:m[13]+ground,h=y-ground
      let power
      if(source==='gas'){
        lamps.push(x,y,z)
        // Absent an identified fitting, infer burner size from the
        // glass envelope. Tiny decorative jets stay dim even in groups.
        const height=Math.abs(m[5])*(mesh.geometry.type==='SphereGeometry'?2:1)
        const kind=mesh.userData.burner??(height<.25?3:height<.48?0:1)
        kinds.push(kind)
        prismatic.push((kind<<1)|(shimmer?1:0))
        register(x,y,z,lampReach[kind],[0,0,0,0,0],shimmer)
        power=shimmer?-2:lampFixture[kind]
      }else{
        const w=Math.hypot(m[0],m[2]),d=Math.hypot(m[8],m[10])
        const width=Math.max(w,d)
        if(!pane&&!source&&Math.min(w,d)>maxGlazingDepth)continue
        const chamber=mesh.chambers?.[i]
        let X=x,Z=z,H=h
        if(chamber){
          // WindowGlass alone: keep power in [0,1] and put the shared
          // room above it. Both stay exact in the same float, even on
          // the dimmest step of 1/1024. Dark rooms still carry a plan.
          const station=world(...chamber.station)
          X=station[0];Z=station[1]
          if(level)H=y-heightAt(X,Z)
          fixtures??=new Float32Array(mesh.count)
          fixtures[i]=2*chamberKey(chamber,H)
        }
        if(h<.85||(!chamber&&width<.35)||width>14||m[5]<.62||m[5]>4.8)continue
        // Group adjacent panes by room, independent of the viewer's position.
        const shop=source==='display'||(!chamber&&width>2.3&&h<3)
        power=roomCode(X,Z,H,shop)
        if(!power)continue
        if(h<5.8&&(!mobile||shop||width>=1.2)){
          const u=w>d?0:8
          const aperture=m[5]*Math.min(1,2.3/h)
          register(x,y,z,6+width*.55,[power,m[u]/width,m[u+2]/width,width*.5,aperture])
        }
      }
      fixtures??=new Float32Array(mesh.count)
      fixtures[i]+=power
    }
    if(fixtures)assign(mesh,fixtures)
  }
  function lightMap(){
    // Crowded streets pay for a second lookup only where it eliminates
    // enough per-fragment light tests. Four child lists share the original
    // order and cutoffs, including at the town boundary.
    // Three vec4s per lamp precede the lists. The offline compiler
    // fills these with local visibility and indirect light.
    // Outside the city most pages cover a short row of houses, sometimes
    // one light. Crop in both axes without another indirection per pixel.
    let pageWords=0
    for(const box of pages.values()){
      box.start=lampsBase+lamps.length+pageWords
      box.width=box.right-box.x+1
      const height=box.bottom-box.z+1
      box.packed=box.x|(box.z<<5)|((box.width-1)<<10)|((height-1)<<15)
      pageWords+=box.width*height
    }
    let total=size+1025+lamps.length+pageWords
    const children=new Map()
    for(const [key,cell] of lists){
      const {lamps,panes}=cell
      panes.sort((a,b)=>b[1]-a[1])
      const cost=lamps.length+2*panes.length
      if(mobile||cost<18)continue
      const {x,z}=cell
      const parts=[]
      let words=0
      for(let k=0;k<4;k++){
        const half=step/4,cx=x+half*(1+2*(k%2)),cz=z+half*(1+2*(k>>1))
        let ceiling=-Infinity
        const lights=lamps.filter(([x,y,z,code])=>{
          const reach=lampReach[Math.abs(code)&3]
          const dx=Math.max(0,Math.abs(cx-x)-half),dz=Math.max(0,Math.abs(cz-z)-half)
          if(dx*dx+dz*dz>(reach+.01)**2)return false
          ceiling=Math.max(ceiling,y+reach)
          return true
        })
        const windows=panes.filter(([x,y,z,,u,v,w])=>{
          const dx=cx-x,dz=cz-z,extent=half*(Math.abs(u)+Math.abs(v))
          const across=Math.max(0,Math.abs(dx*u+dz*v)-extent-w)
          const depth=Math.max(0,Math.abs(dz*u-dx*v)-extent)
          if(across*across+depth*depth>5.91**2)return false
          ceiling=Math.max(ceiling,y)
          return true
        })
        words+=lights.length+2*windows.length
        parts.push({lamps:lights,panes:windows,ceiling})
      }
      if(words>cost*2.8)continue
      children.set(key,parts)
      total+=4+words-cost
    }
    const data=new Float32Array(Math.ceil(total/1024)*4096)
    if(!import.meta.worldCompiler){
      // Workshops have no local caster bake. Supply the same photometry
      // and fully open azimuth masks in the reserved compiler records.
      for(let q=0;q<=1024;q++){
        const cd=q*q*(36/1048576),seed=q*.618034%1
        const close=seed>.97&&cd<2?32:20.5+3.5*seed-T.MathUtils.smoothstep(cd,2,5)
        const t=T.MathUtils.smoothstep(cd,.1,1.8),g=.32+.27*t,b=.068+.192*t
        const scale=cd/(.2126+.7152*g+.0722*b)
        data.set([scale,g*scale,b*scale,close],4*(headers+q))
      }
      for(let i=0;i<kinds.length;i++){
        const p=lampsBase*4+i*12
        const row=lanterns?.get(lampKey(lamps[i*3],lamps[i*3+1],lamps[i*3+2]))
        if(row)data.set(row,p)
        else data.fill(16777215,p+4,p+12)
      }
    }
    let offset=lampsBase+lamps.length
    for(const [page,box] of pages){
      data[page*4+2]=box.packed
      data[page*4+3]=-box.start
    }
    offset+=pageWords
    function write(key,{lamps,panes,ceiling}){
      if(!lamps.length&&!panes.length)return
      data[key*4]=offset
      for(const light of lamps)data.set(light,offset++*4)
      data[key*4+1]=offset
      data[key*4+2]=ceiling
      for(const pane of panes){
        data.set(pane,offset*4)
        offset+=2
      }
      data[key*4+3]=offset
    }
    for(const [id,cell] of lists){
      let key=id
      if(id>=headers){
        const box=pages.get(Math.floor(id/(pageSide*pageSide)))
        const x=id%pageSide,z=Math.floor(id/pageSide)%pageSide
        key=box.start+(z-box.z)*box.width+x-box.x
      }
      const parts=children.get(id)
      if(!parts){write(key,cell);continue}
      const start=offset
      data[key*4+2]=cell.ceiling
      data[key*4+3]=-start
      offset+=4
      for(let i=0;i<4;i++)write(start+i,parts[i])
    }
    return data
  }
  return {collect,lightMap,lamps,prismatic,kinds,lists}
}

function lightTexture(data){
  const texture=new T.DataTexture(data,1024,data.length/4096,T.RGBAFormat,T.FloatType)
  texture.needsUpdate=true
  return texture
}

export function streetLights(scene,air,staged,initial){
  const {collect,lightMap,lamps,prismatic,lists}=lightPlan()
  scene.updateMatrixWorld(true)
  if(initial){
    lamps.push(...initial.lamps)
    prismatic.push(...initial.prismatic)
  }else scene.traverse(collect)
  // Keep the uniform itself stable through a Windrush expansion. A late
  // response from the valley belongs to the previous lighting survey.
  let read=initial?.evening,pending,retry=0
  function texture(survey){
    if(!survey)return lightTexture(lightMap())
    return survey.atlas?lightTexture(survey.atlas):null
  }
  const local=air.localLights={
    value:texture(initial),
    prepare(){
      if(local.value||pending||performance.now()<retry)return
      const request=read
      pending=request().then(map=>{
        if(read===request)local.value=lightTexture(map)
      }).catch(error=>{
        if(read!==request)return
        console.warn('Evening lighting unavailable',error)
        retry=performance.now()+2500
      }).finally(()=>{if(read===request)pending=null})
    }
  }
  if(!staged)lists.clear()
  // Add effects after traversal, including lamps in later district loads.
  let processed=0
  function halos(){
    for(;processed<prismatic.length;processed++){
      if(!(prismatic[processed]&1))continue
      const i=processed*3
      scene.add(lanternSparks(air,lamps[i],lamps[i+1],lamps[i+2]))
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(lamps,3))
    geometry.setAttribute('prismatic',new T.Float32BufferAttribute(prismatic,1))
    return geometry
  }
  const glow=new T.Points(halos(),new T.ShaderMaterial({
    uniforms:{windTime:air.windTime,dusk:air.dusk,photometric:air.photometric,haze:air.haze,pixels:{value:1}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float pixels,haze;
      attribute float prismatic;
      varying float fade,kind;
      void main(){
        vec4 p=viewMatrix*vec4(position,1.);
        float dist=length(p.xyz);
        p.xyz-=normalize(p.xyz)*.34;
        gl_Position=projectionMatrix*p;
        kind=prismatic;
        float size=kind==4.?4.1:kind==6.?1.15:kind==0.?1.65:2.1;
        gl_PointSize=clamp(size*(1.+.8*haze)*pixels/max(.1,-p.z),3.,360.);
        fade=(1.-smoothstep(70.,340.,dist))*smoothstep(.3,1.,dist);
      }`,
    fragmentShader:`
      uniform float dusk,haze,windTime,photometric;
      ${shimmerShader}
      varying float fade,kind;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        float glow=(exp(-r*5.)+.48*exp(-r*r*55.))*(1.-smoothstep(.75,1.,r));
        vec3 tint=kind==4.?vec3(1.,.91,.76):kind==6.?vec3(1.,.36,.08):
          kind==0.?vec3(1.,.61,.28):vec3(1.,.66,.34);
        float energy=kind==4.?1.3:kind==6.?.12:kind==0.?.24:.36;
        float intensity=dusk*photometric*energy*(1.+.82*haze);
        if(mod(kind,2.)==1.){
          tint=shimmer(windTime-1.6*r);
          intensity=.32+.72*dusk;
          vec2 uv=gl_PointCoord-.5;
          glow+=.34*exp(-abs(uv.x*uv.y)*650.-5.*r);
        }
        gl_FragColor=vec4(tint,glow*fade*intensity);
      }`
  }))
  glow.onBeforeRender=scalePoints
  scene.add(glow)
  function* extend(pending,lighting){
    if(lighting){
      // The atlas addresses lamps by their index in the complete survey,
      // starting with the Windrush lamps already used by the shadow pass.
      lamps.push(...lighting.lamps.subarray(lamps.length))
      prismatic.push(...lighting.prismatic.subarray(prismatic.length))
    }else{
      let count=0
      for(const mesh of pending){
        collect(mesh)
        count+=1+(mesh.isInstancedMesh?mesh.count/32:0)
        if(count>=256){count=0;yield}
      }
    }
    // At night keep the previous survey lit until its replacement is
    // ready. In daylight the larger lists can wait for the next sunset.
    if(lighting&&!lighting.atlas&&air.dusk.value>0)
      yield lighting.evening().then(map=>{lighting.atlas=map})
    read=lighting?.evening
    pending=null
    retry=0
    local.value?.dispose()
    local.value=texture(lighting)
    lists.clear()
    glow.geometry.dispose()
    glow.geometry=halos()
  }
  return {lamps,prismatic,extend}
}

export {cells,step,townCells,pageSide,shimmerShader}
