import {shadowShader} from './lampShadows.js'
import * as T from 'three'
import {mobile} from '../core/device.js'
import {maxGlazingDepth} from '../core/facade.js'
import {heightAt} from '../landscape/terrain.js'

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
const cells=512,step=8
// A second header region covers Wallingford without allocating the
// unmodelled countryside between the two terrain grids.
const townCells=256,townX=5056,townZ=18720
const headers=cells*cells+townCells*townCells
const lit=new T.MeshLambertMaterial()
lit.defines={FIXTURES:1}
const litBox=new T.MeshLambertMaterial()
litBox.defines={FIXTURES:1,BOX:1}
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
  mesh.material=shape.type==='BoxGeometry'?litBox:shape.type==='WindowGlass'?litPane:lit
}

export function lightPlan(assign=attachFixtures){
  const lists=new Map(),lamps=[],prismatic=[],matrix=new T.Matrix4()
  let size=headers
  function register(x,y,z,range,light,shimmer=false){
    const detached=z>16000
    const width=detached?townCells:cells
    const localX=detached?x-townX:x,localZ=detached?z-townZ:z
    const col=v=>Math.floor(v/step)+width/2
    // A pane only lights surfaces below it. Include the full reach of
    // gas lamps above the lantern as well as below.
    const ceiling=light[0]?y:y+range
    const pane=light[0]>0
    if(pane)light[4]=Math.min(1,2.3/light[4])
    // The fourth lamp component is its one-based index in the shadow
    // selector. Its sign distinguishes a shimmering lantern.
    const record=pane?[x,y,z,...light]:[x,y,z,(shimmer?-1:1)*lamps.length/3]
    const halfTile=.5*step*(Math.abs(light[1])+Math.abs(light[2]))
    for(let j=col(localZ-range);j<=col(localZ+range);j++)for(let i=col(localX-range);i<=col(localX+range);i++){
      if(i<0||j<0||i>=width||j>=width)continue
      const u=(i+.5-width/2)*step-localX,v=(j+.5-width/2)*step-localZ
      const dx=Math.max(0,Math.abs(u)-step/2),dz=Math.max(0,Math.abs(v)-step/2)
      if(dx*dx+dz*dz>range*range)continue
      if(pane){
        // Project the whole cell into the window's local frame. A pane
        // cannot illuminate beyond 5.9 m from its nearest edge.
        const across=Math.max(0,Math.abs(u*light[1]+v*light[2])-halfTile-light[3])
        const depth=Math.max(0,Math.abs(v*light[1]-u*light[2])-halfTile)
        if(across*across+depth*depth>5.91*5.91)continue
      }
      const index=(detached?cells*cells:0)+j*width+i
      let cell=lists.get(index)
      if(!cell){
        cell={lamps:[],panes:[],ceiling}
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
      register(x,y,z,6+w*.55,[power*2.1,axis.x,axis.z,w*.5,sill])
      if(h>5)register(x,y+h*.4,z,6+w*.55,[power*1.2,axis.x,axis.z,w*.5,sill])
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
        prismatic.push(shimmer?1:0)
        register(x,y,z,11,[0,0,0,0,0],shimmer)
        power=shimmer?-2:-1
      }else{
        const w=Math.hypot(m[0],m[2]),d=Math.hypot(m[8],m[10])
        const width=Math.max(w,d)
        if(!pane&&!source&&Math.min(w,d)>maxGlazingDepth)continue
        if(h<.85||width<.35||width>14||m[5]<.62||m[5]>4.8)continue
        // Group adjacent panes by room, independent of the viewer's position.
        const seed=Math.sin(Math.floor(x/3)*73.7+Math.floor(z/3)*19.1+Math.floor(h/3)*43.3)*1463.51
        const roll=seed-Math.floor(seed)
        const shop=source==='display'||(width>2.3&&h<3)
        if(roll<(shop ? .21 : h<3 ? .51 : .67))continue
        power=(.48+.52*roll)*(shop ? .82 : 1)
        if(h<5.8&&(!mobile||shop||width>=1.2)){
          const u=w>d?0:8
          register(x,y,z,6+width*.55,[power,m[u]/width,m[u+2]/width,width*.5,h])
        }
      }
      fixtures??=new Float32Array(mesh.count)
      fixtures[i]=power
    }
    if(fixtures)assign(mesh,fixtures)
  }
  function lightMap(){
    // Crowded streets pay for a second lookup only where it eliminates
    // enough per-fragment light tests. Four child lists share the original
    // order and cutoffs, including at the town boundary.
    let total=size
    const children=new Map()
    for(const [key,cell] of lists){
      const {lamps,panes}=cell
      panes.sort((a,b)=>b[1]-a[1])
      const cost=lamps.length+2*panes.length
      if(mobile||cost<18)continue
      const town=key>=cells*cells,width=town?townCells:cells
      const i=town?key-cells*cells:key
      const x=(i%width-width/2)*step+(town?townX:0)
      const z=(Math.floor(i/width)-width/2)*step+(town?townZ:0)
      const parts=[]
      let words=0
      for(let k=0;k<4;k++){
        const half=step/4,cx=x+half*(1+2*(k%2)),cz=z+half*(1+2*(k>>1))
        let ceiling=-Infinity
        const lights=lamps.filter(([x,y,z])=>{
          const dx=Math.max(0,Math.abs(cx-x)-half),dz=Math.max(0,Math.abs(cz-z)-half)
          if(dx*dx+dz*dz>11.01**2)return false
          ceiling=Math.max(ceiling,y+11)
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
    let offset=headers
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
    for(const [key,cell] of lists){
      const parts=children.get(key)
      if(!parts){write(key,cell);continue}
      const start=offset
      data[key*4+2]=cell.ceiling
      data[key*4+3]=-start
      offset+=4
      for(let i=0;i<4;i++)write(start+i,parts[i])
    }
    return data
  }
  return {collect,lightMap,lamps,prismatic,lists}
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
  air.localLights={value:lightTexture(initial?.atlas??lightMap())}
  if(!staged)lists.clear()
  // Add effects after traversal, including lamps in later district loads.
  let processed=0
  function halos(){
    for(;processed<prismatic.length;processed++){
      if(!prismatic[processed])continue
      const i=processed*3
      scene.add(lanternSparks(air,lamps[i],lamps[i+1],lamps[i+2]))
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(lamps,3))
    geometry.setAttribute('prismatic',new T.Float32BufferAttribute(prismatic,1))
    return geometry
  }
  const glow=new T.Points(halos(),new T.ShaderMaterial({
    uniforms:{windTime:air.windTime,dusk:air.dusk,haze:air.haze,pixels:{value:1}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float pixels,haze;
      attribute float prismatic;
      varying float fade,magic;
      void main(){
        vec4 p=viewMatrix*vec4(position,1.);
        float dist=length(p.xyz);
        p.xyz-=normalize(p.xyz)*.34;
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp((2.4+2.*haze)*pixels/max(.1,-p.z),3.,360.);
        magic=prismatic;
        fade=(1.-smoothstep(70.,340.,dist))*smoothstep(.3,1.,dist);
      }`,
    fragmentShader:`
      uniform float dusk,haze,windTime;
      ${shimmerShader}
      varying float fade,magic;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        float glow=(exp(-r*5.)+.48*exp(-r*r*55.))*(1.-smoothstep(.75,1.,r));
        vec3 tint=vec3(1.,.69,.32);
        float intensity=dusk*(.55+.32*haze);
        if(magic>.5){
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
    const previous=air.localLights.value
    air.localLights.value=lightTexture(lighting?lighting.atlas:lightMap())
    previous.dispose()
    lists.clear()
    glow.geometry.dispose()
    glow.geometry=halos()
  }
  return {lamps,extend}
}

export const lightingShader=`
  ${shadowShader}
  ${shimmerShader}
  uniform highp sampler2D localLights;
  uniform bool lampShadowsActive;
  vec4 recordAt(int index){
    return texelFetch(localLights,ivec2(index%1024,index/1024),0);
  }
  vec3 streetLight(vec3 p,vec3 n,vec3 albedo){
    bool detached=p.z>16000.;
    int width=detached?${townCells}:${cells};
    vec2 local=detached?p.xz-vec2(${townX}.,${townZ}.):p.xz;
    ivec2 cell=ivec2(floor(local/${step}.))+width/2;
    if(any(lessThan(cell,ivec2(0)))||any(greaterThanEqual(cell,ivec2(width))))return vec3(0.);
    vec4 header=recordAt((detached?${cells*cells}:0)+cell.y*width+cell.x);
    if(header.w==0.||p.y>=header.z)return vec3(0.);
    ${mobile?'':`
    if(header.w<0.){
      ivec2 child=min(ivec2(fract(local/${step}.)*2.),ivec2(1));
      header=recordAt(int(-header.w)+child.y*2+child.x);
      if(header.w==0.||p.y>=header.z)return vec3(0.);
    }`}
    ivec3 list=ivec3(header.xyw);
    float light=0.,shine=0.;
    vec3 colour=vec3(0.);
    for(int i=list.x;i<list.y;i++){
      vec4 source=recordAt(i);
      vec3 delta=source.xyz-p;
      float rr=dot(delta,delta);
      if(rr>=121.)continue;
      vec3 l=delta*inversesqrt(max(.001,rr));
      float incidence=max(0.,dot(l,n));
      float falloff=(1.-smoothstep(36.,121.,rr))/(2.+rr);
      if(lampShadowsActive)falloff*=visibilityAt(abs(source.w),-delta,incidence);
      float flame=1.+.024*sin(6.*windTime+source.x)*sin(8.3*windTime+source.z);
      float diffuse=flame*falloff*20.*(.14+.86*incidence),specular=0.;
      if(wetness>0. && incidence>0.){
        vec3 halfDir=normalize(normalize(cameraPosition-p)+l);
        specular=falloff*39.*pow(max(0.,dot(halfDir,n)),38.);
      }
      if(source.w<0.){
        colour+=shimmer(windTime-.18*sqrt(rr))*(albedo*diffuse+specular);
      }else{
        light+=diffuse;
        shine+=specular;
      }
    }
    for(int i=list.y;i<list.z;i+=2){
      vec4 source=recordAt(i);
      vec3 delta=source.xyz-p;
      if(delta.y<=0.)break;
      vec4 pane=recordAt(i+1);
      float across=abs(dot(delta.xz,pane.xy));
      float depth=abs(dot(delta.xz,vec2(-pane.y,pane.x)));
      vec2 outside=vec2(max(across-pane.z,0.),depth);
      float radius2=dot(outside,outside);
      if(radius2>=5.9*5.9)continue;
      // Integrate a broad source over the width of the opening. The
      // angular width tapers continuously into the sides of the pool.
      float blur=.32+.29*delta.y+.48*depth;
      vec2 edges=vec2(across+pane.z,across-pane.z);
      vec2 angles=edges*inversesqrt(edges*edges+blur*blur);
      float aperture=.5*(angles.x-angles.y);
      float reach=1.15+.42*delta.y;
      float spread=depth/reach;
      float spill=source.w*aperture/(1.+spread*spread);
      spill*=smoothstep(0.,.65,delta.y)*pane.w;
      spill*=1.-smoothstep(3.,5.9,sqrt(radius2));
      vec3 l=delta*inversesqrt(max(.001,dot(delta,delta)));
      float incidence=max(0.,dot(l,n));
      light+=spill*(.12+.78*incidence);
      shine+=wetness*spill*.17*max(n.y,0.)*smoothstep(0.,.2,incidence);
    }
    return colour+vec3(1.,.54,.205)*(albedo*light+shine);
  }
`
