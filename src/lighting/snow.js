import * as T from 'three'
import {preview} from '../core/inspection.js'
import {random} from '../landscape/v2/random.js'

// All visible precipitation starts within 16 metres of the camera. Test
// that volume once against the train before transforming individual drops.
const localEye=new T.Vector3()
export function nearTrain(camera,frames){
  for(const frame of frames){
    localEye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(frame)
    if(Math.abs(localEye.x)<18&&Math.abs(localEye.z)<25&&localEye.y<21)return true
  }
  return false
}

// The static roof map cannot follow rolling stock. Transform drops and
// flakes to each vehicle's frame, including its pitch on gradients.
export const movingShelter=`
  uniform vec4 cabFrame;
  uniform bool trainNearby;
  uniform mat4 trainFrames[5];
  float outsideVehicle(vec3 world){
    vec3 d=world-cabFrame.xyz;
    if(d.y>0. && d.y<2.31){
      float s=sin(cabFrame.w), c=cos(cabFrame.w);
      if(abs(s*d.x+c*d.z-.13)<.72 && abs(c*d.x-s*d.z)<.69)return 0.;
    }
    if(!trainNearby)return 1.;
    for(int i=0;i<5;i++){
      vec3 p=(trainFrames[i]*vec4(world,1.)).xyz;
      if(i<3){
        if(abs(p.x)<1.36 && abs(p.z)<8.49 && p.y<3.74)return 0.;
      }else if(abs(p.x)<1.36 && abs(p.z+2.72)<1.54 && p.y<3.94)return 0.;
    }
    return 1.;
  }
`

// In diffuse snow or rain the directional shadow map looks straight down.
// Use that same depth for shelter, both in the air and on the ground.
export const exposure=`
  float exposed(sampler2D roofs,vec3 p){
    if(any(lessThan(p.xy,vec2(0.)))||any(greaterThan(p.xy,vec2(1.))))return 1.;
    float depth=unpackRGBAToDepth(texture2D(roofs,p.xy));
    return 1.-smoothstep(.0002,.0008,p.z-depth);
  }
`

// Tint the material before lighting so gas lamps, shadows and the survey
// overlay still act on the snow. Leave worn tracks through the carriageway.
export function snowCover(shader,snow,canopy=false){
  shader.uniforms.snow=snow
  if(canopy){
    // Preserve the gaps and shading in each spray of leaves.
    shader.fragmentShader='uniform float snow;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      if(snow>0.){
        float up=inverseTransformDirection(normalize(vNormal),viewMatrix).y;
        float dusting=smoothstep(.05,.96,up)*smoothstep(.24,.86,diffuseColor.a);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.59,.69,.8)*sampledDiffuseColor.rgb,dusting*snow);
      }`)
    return
  }
  shader.fragmentShader=shader.fragmentShader
    .replace('#include <packing>',`#include <packing>
      uniform float snow;
      ${exposure}
    `)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      #ifdef RESOLVE
        bool settled=colour.a>0.;
      #else
        bool settled=true;
      #endif
      if(snow>0. && settled){
        float slope=inverseTransformDirection(normal,viewMatrix).y;
        if(slope>.35){
          float drift=.65*mottled(site.xz*.64)+.35*mottled(site.xz*5.);
          float cover=smoothstep(.4,.78,slope+.28*(drift-.5));
          #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
            cover*=exposed(directionalShadowMap[0],vDirectionalShadowCoord[0].xyz);
          #endif
          #ifdef GROUND
            cover*=1.-street*(.24+.45*rut+.25*smoothstep(.45,.8,drift));
          #endif
          vec3 powder=vec3(.79,.86,.94)*(.86+.14*drift);
          diffuseColor.rgb=mix(diffuseColor.rgb,powder,.94*cover*snow);
        }
      }
    `)
}

// Keep the workshop sequence independent of rain and its particle count.
const snowSequence=preview&&random(1729)

// Wrap independent flakes around the camera in world space. The envelope
// fades to zero before a flake crosses a boundary of the moving volume.
export function snowfall(sun,{windTime,night,lampRows,trainFrames,cabFrame}){
  const seeds=new Float32Array(24000*3)
  const sample=snowSequence||Math.random
  for(let i=0;i<seeds.length;i++)seeds[i]=sample()
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(seeds,3))
  const pixels={value:1},roofs={value:null},trainNearby={value:false}
  const clipLimit={value:new T.Vector2()}
  const material=new T.ShaderMaterial({
    uniforms:{windTime,night,lampRows,pixels,roofs,trainFrames,trainNearby,cabFrame,clipLimit,overhead:{value:sun.shadow.matrix}},
    transparent:true,depthWrite:false,
    vertexShader:`
      #include <common>
      #include <packing>
      ${exposure}
      ${movingShelter}
      uniform float windTime,night,pixels;
      uniform vec2 clipLimit;
      uniform vec4 lampRows[${lampRows.value.length}];
      uniform mat4 overhead;
      uniform sampler2D roofs;
      varying vec4 flake;
      void main(){
        float size=fract(dot(position,vec3(17.7,8.3,5.2)));
        float phase=position.z*74.+windTime*(1.1+position.x);
        vec3 drift=vec3(.55+.22*position.y,-.62-.78*size,.23)*windTime;
        drift+=vec3(.38*sin(phase),.09*cos(phase),.24*cos(phase*.83));
        vec3 p=mod(position*32.+drift-cameraPosition+16.,32.)-16.;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*p,1.);
        float dist=length(p);
        // Leave room for the largest flake to cross a viewport edge.
        if(dist>=16.||dist<=.45||any(greaterThan(abs(gl_Position.xy),gl_Position.ww*clipLimit))){
          gl_Position=vec4(0.,0.,2.,1.);
          gl_PointSize=1.;
          flake=vec4(0.);
          return;
        }
        vec3 world=cameraPosition+p;
        float fade=smoothstep(.45,1.55,dist)*(1.-smoothstep(8.,16.,dist));
        fade*=outsideVehicle(world)*exposed(roofs,(overhead*vec4(world,1.)).xyz);
        float glow=0.;
        for(int i=0;i<${lampRows.value.length};i++){
          vec3 delta=world-lampRows[i].xyz;
          glow+=lampRows[i].w/(1.+dot(delta,delta));
        }
        vec3 tint=mix(vec3(1.),vec3(.19,.25,.36),night);
        tint+=vec3(2.,1.,.3)*glow;
        flake=vec4(tint,fade*(.58+.36*size)*(.9+.1*sin(phase*2.)));
        gl_PointSize=clamp(pixels*(.016+.031*size)/max(1.,dist),1.7,12.);
      }`,
    fragmentShader:`
      varying vec4 flake;
      void main(){
        float radius=length(gl_PointCoord-.5);
        gl_FragColor=vec4(flake.rgb,flake.a*(1.-smoothstep(.09,.5,radius)));
        #include <colorspace_fragment>
      }`
  })
  const flakes=new T.Points(geometry,material)
  flakes.frustumCulled=false
  flakes.onBeforeRender=(renderer,scene,camera)=>{
    const {width,height}=renderer.domElement
    clipLimit.value.set(1+14/width,1+14/height)
    trainNearby.value=nearTrain(camera,trainFrames.value)
    roofs.value=sun.shadow.map.texture
    pixels.value=height*camera.projectionMatrix.elements[5]*.5
  }
  return flakes
}
