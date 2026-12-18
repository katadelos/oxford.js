import {shadowShader} from './lampShadows.js'
import * as T from 'three'
import {mobile} from '../core/device.js'
import {heightAt} from '../landscape/terrain.js'

// World-space light lists. Each eight-metre square addresses only the
// lanterns and low windows that can reach it, even in a city-wide view.
const cells=512,step=8
export function streetLights(scene,air,staged){
  const lists=new Map(),lamps=[],matrix=new T.Matrix4()
  let size=cells*cells
  function register(x,y,z,range,light){
    const col=v=>Math.floor(v/step)+cells/2
    // A pane only lights surfaces below it. Include the full reach of
    // gas lamps above the lantern as well as below.
    const ceiling=light[0]?y:y+range
    const pane=light[0]>0
    if(pane)light[4]=Math.min(1,2.3/light[4])
    // The fourth lamp component is its one-based index in the shadow
    // selector. All cells referring to this lamp carry the same index.
    const record=pane?[x,y,z,...light]:[x,y,z,lamps.length/3]
    const halfTile=.5*step*(Math.abs(light[1])+Math.abs(light[2]))
    for(let j=col(z-range);j<=col(z+range);j++)for(let i=col(x-range);i<=col(x+range);i++){
      if(i<0||j<0||i>=cells||j>=cells)continue
      const u=(i+.5-cells/2)*step-x,v=(j+.5-cells/2)*step-z
      const dx=Math.max(0,Math.abs(u)-step/2),dz=Math.max(0,Math.abs(v)-step/2)
      if(dx*dx+dz*dz>range*range)continue
      if(pane){
        // Project the whole cell into the window's local frame. A pane
        // cannot illuminate beyond 5.9 m from its nearest edge.
        const across=Math.max(0,Math.abs(u*light[1]+v*light[2])-halfTile-light[3])
        const depth=Math.max(0,Math.abs(v*light[1]-u*light[2])-halfTile)
        if(across*across+depth*depth>5.91*5.91)continue
      }
      const index=j*cells+i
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
  const lit=new T.MeshLambertMaterial()
  lit.defines={FIXTURES:1}
  const litBox=new T.MeshLambertMaterial()
  litBox.defines={FIXTURES:1,BOX:1}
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
    const {source,level}=mesh.userData
    if(!source&&mesh.geometry.type!=='BoxGeometry')return
    let fixtures
    const colors=mesh.instanceColor
    for(let i=0;i<mesh.count;i++){
      // Match the thin blue-grey glazing used by the masonry shader.
      if(!source){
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
        register(x,y,z,11,[0,0,0,0,0])
        power=-1
      }else{
        const w=Math.hypot(m[0],m[2]),d=Math.hypot(m[8],m[10])
        const width=Math.max(w,d)
        if(h<.85||Math.min(w,d)>.2||width<.35||width>14||m[5]<.62||m[5]>4.8)continue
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
    if(fixtures){
      // The base shape is shared across districts. Only the window
      // intensities belong to this batch.
      const shape=mesh.geometry
      mesh.geometry=new T.BufferGeometry()
      mesh.geometry.setIndex(shape.index)
      for(const key in shape.attributes)mesh.geometry.setAttribute(key,shape.attributes[key])
      mesh.geometry.boundingSphere=shape.boundingSphere
      mesh.geometry.setAttribute('fixture',new T.InstancedBufferAttribute(fixtures,1))
      mesh.material=shape.type==='BoxGeometry'?litBox:lit
    }
  }
  function lightMap(){
    // Header and source records share one sampler to leave room for OS plates.
    const rows=Math.ceil(size/1024),data=new Float32Array(rows*1024*4)
    let offset=cells*cells
    // Lamps need one texel each. Keep the two-texel windows together,
    // highest first, so the shader can stop at the first sill below it.
    for(const [key,{lamps,panes,ceiling}] of lists){
      data[key*4]=offset
      for(const light of lamps)data.set(light,offset++*4)
      data[key*4+1]=offset
      data[key*4+2]=ceiling
      panes.sort((a,b)=>b[1]-a[1])
      for(const pane of panes){
        data.set(pane,offset*4)
        offset+=2
      }
      data[key*4+3]=offset
    }
    const texture=new T.DataTexture(data,1024,rows,T.RGBAFormat,T.FloatType)
    texture.needsUpdate=true
    return texture
  }
  scene.updateMatrixWorld(true)
  scene.traverse(collect)
  air.localLights={value:lightMap()}
  if(!staged)lists.clear()
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(lamps,3))
  const glow=new T.Points(geometry,new T.ShaderMaterial({
    uniforms:{dusk:air.dusk,haze:air.haze,pixels:{value:1}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float pixels,haze;
      varying float fade;
      void main(){
        vec4 p=viewMatrix*vec4(position,1.);
        float dist=length(p.xyz);
        p.xyz-=normalize(p.xyz)*.34;
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp((2.4+2.*haze)*pixels/max(.1,-p.z),3.,360.);
        fade=(1.-smoothstep(70.,340.,dist))*smoothstep(.3,1.,dist);
      }`,
    fragmentShader:`
      uniform float dusk,haze;
      varying float fade;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        float glow=(exp(-r*5.)+.48*exp(-r*r*55.))*(1.-smoothstep(.75,1.,r));
        gl_FragColor=vec4(1.,.69,.32,glow*fade*dusk*(.55+.32*haze));
      }`
  }))
  glow.onBeforeRender=(renderer,scene,camera)=>{
    glow.material.uniforms.pixels.value=renderer.domElement.height*camera.projectionMatrix.elements[5]*.5
  }
  scene.add(glow)
  function extend(group){
    group.updateMatrixWorld(true)
    group.traverse(collect)
    const previous=air.localLights.value
    air.localLights.value=lightMap()
    previous.dispose()
    lists.clear()
    glow.geometry.dispose()
    glow.geometry=new T.BufferGeometry()
    glow.geometry.setAttribute('position',new T.Float32BufferAttribute(lamps,3))
  }
  return {lamps,extend}
}

export const lightingShader=`
  ${shadowShader}
  uniform highp sampler2D localLights;
  uniform bool lampShadowsActive;
  vec4 recordAt(int index){
    return texelFetch(localLights,ivec2(index%1024,index/1024),0);
  }
  vec3 streetLight(vec3 p,vec3 n,vec3 albedo){
    ivec2 cell=ivec2(floor(p.xz/8.))+256;
    if(any(lessThan(cell,ivec2(0)))||any(greaterThanEqual(cell,ivec2(512))))return vec3(0.);
    vec4 header=recordAt(cell.y*512+cell.x);
    if(header.w==0.||p.y>=header.z)return vec3(0.);
    ivec3 list=ivec3(header.xyw);
    float light=0.,shine=0.;
    for(int i=list.x;i<list.y;i++){
      vec4 source=recordAt(i);
      vec3 delta=source.xyz-p;
      float rr=dot(delta,delta);
      if(rr>=121.)continue;
      vec3 l=delta*inversesqrt(max(.001,rr));
      float incidence=max(0.,dot(l,n));
      float falloff=(1.-smoothstep(36.,121.,rr))/(2.+rr);
      if(lampShadowsActive)falloff*=visibilityAt(source.w,-delta,incidence);
      float flame=1.+.024*sin(6.*windTime+source.x)*sin(8.3*windTime+source.z);
      light+=flame*falloff*20.*(.14+.86*incidence);
      if(wetness>0. && incidence>0.){
        vec3 halfDir=normalize(normalize(cameraPosition-p)+l);
        shine+=falloff*39.*pow(max(0.,dot(halfDir,n)),38.);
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
    return vec3(1.,.54,.205)*(albedo*light+shine);
  }
`
