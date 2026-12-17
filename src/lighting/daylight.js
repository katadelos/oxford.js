import {snowCover} from './snow.js'
import {lampShadows} from './lampShadows.js'
import {streetLights,lightingShader} from './night.js'
import {surveyShader} from '../viewer/map.js'
import {streetAtlas,pavingShader} from '../landscape/roads.js'
import * as T from 'three'

import {terrain,terrainShader,atlasUV} from '../landscape/terrain.js'
export function daylight(scene,air,renderer){
  const lamps=streetLights(scene,air)
  const {atlas,stone,cover}=streetAtlas()
  const vertex=`
    varying vec3 survey,site;
    #ifdef FIXTURES
      attribute float fixture;
      varying float vFixture;
    #endif
    ${terrainShader}
    vec3 alignStreet(vec3 p){
      #ifndef LEVEL
        p.y+=heightAt(p.xz);
      #endif
      return p;
    }
  `
  const project=`
    #include <project_vertex>
    vec4 localPoint=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      localPoint=instanceMatrix*localPoint;
    #endif
    survey=(modelMatrix*localPoint).xyz;
    vec3 aligned=alignStreet(survey);
    survey.xz=aligned.xz;
    #ifdef GROUND
      survey.y=0.;
    #elif defined(LEVEL)
      survey.y-=heightAt(survey.xz);
    #endif
    #ifdef FIXTURES
      vFixture=fixture;
    #endif
    site=aligned;
    mvPosition=viewMatrix*vec4(aligned,1.);
    gl_Position=projectionMatrix*mvPosition;
  `
  const surface=`
    varying vec3 survey,site;
    ${atlasUV}
    uniform sampler2D roadMap;
    uniform vec3 skyLight,sunDir,sunColor;
    uniform float wetness,dusk,sunlight,cloud,windTime,night;
    #ifdef FIXTURES
      varying float vFixture;
    #endif
    ${lightingShader}
    float grain(vec2 p){
      vec3 h=fract(p.xyx*vec3(.1031,.103,.0973));
      h+=dot(h,h.yzx+33.33);
      return fract((h.x+h.y)*h.z);
    }
    float mottled(vec2 p){
      vec2 a=floor(p),b=smoothstep(vec2(0),vec2(1),fract(p));
      return mix(mix(grain(a),grain(a+vec2(1,0)),b.x),mix(grain(a+vec2(0,1)),grain(a+1.),b.x),b.y);
    }
  `
  const finish=`
    // Differentiate in camera space to keep sash reflections stable hundreds
    // of metres from the origin. Use the nominal wall axis for masonry UVs.
    vec3 outward=inverseTransformDirection(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),viewMatrix);
    vec3 axis=inverseTransformDirection(normal,viewMatrix);
    vec3 face=abs(outward);
    // Absolute elevation keeps the courses level across sloping pavements.
    vec2 uvM=face.y>.74?survey.xz:vec2(dot(survey.xz,normalize(vec2(axis.z,-axis.x)+vec2(.000001))),site.y);
    float distanceFade=1.-smoothstep(15.,75.,length(vViewPosition));
    float weather=.78+.28*mottled(uvM*2.)+.12*mottled(uvM*11.);
    weather+=distanceFade*.15*(mottled(uvM*95.)-.5);
    if(survey.y<.14){
      vec2 loc=atlasUV(survey.xz);
      if(all(greaterThan(loc,vec2(0)))&&all(lessThan(loc,vec2(1))))weather*=texture2D(roadMap,loc).a;
    }
    #if defined(USE_COLOR) && !defined(MASONRY) && !defined(CEREAL)
      vec3 c=vColor.rgb;
      if(face.y<.15 && c.b>c.r*1.09 && c.g>=c.r && c.r<.09 && survey.y>1.){
        vec3 eye=normalize(cameraPosition-site);
        float angle=abs(dot(eye,outward));
        vec3 ray=reflect(-eye,outward);
        // The opposite eaves break the skyline. A second, recessed plane
        // gives the room behind the sash a different parallax from the sky.
        float bearing=atan(ray.x,ray.z)*3.;
        float skyline=.24+.18*grain(vec2(floor(bearing*2.),0.))+.09*step(.92,fract(bearing*4.));
        float sky=smoothstep(skyline-.025,skyline+.025,ray.y);
        vec3 reflected=mix(vec3(.13,.093,.065)*(.45+.8*grain(vec2(floor(bearing*2.),1.))),skyLight,sky);
        reflected+=sunColor*sunlight*pow(max(dot(ray,sunDir),0.),180.);
        vec2 room=uvM+vec2(dot(eye.xz,vec2(outward.z,-outward.x)),eye.y)*1.6/max(.32,angle);
        float strip=step(.93,fract(room.x*.63));
        float blind=smoothstep(.41,.47,fract(room.y*.31));
        float lamp=grain(floor(room*vec2(.31,.31)));
        vec3 inside=mix(vec3(.013,.018,.019),vec3(.14,.089,.043),lamp*blind)*(1.-strip*.82);
        inside*=1.-.92*night;
        reflected*=1.-.89*night*(1.-sky);
        outgoingLight=mix(inside,reflected,.14+.44*pow(1.-angle,2.))+.27*outgoingLight;
      }
      if(face.y>.97 && c.g>c.r*1.4 && c.b>c.r*1.3 && survey.y<.1){
        vec3 gaze=normalize(cameraPosition-site);
        float ripples=.08*sin(survey.z*21.+survey.x*4.)+.04*sin(survey.x*14.-survey.z*11.);
        float fresnel=pow(clamp(1.-gaze.y+ripples,0.,1.),3.);
        outgoingLight=mix(vec3(.043,.092,.078),skyLight,fresnel)*(.74+.32*mottled(survey.xz*vec2(.47,4.)));
      }
      if(face.y>.67 && survey.y>4. && c.r<.18 && c.g<.14){
        vec2 tile=vec2(uvM.x/.28,uvM.y/.21);
        tile.x+=.5*mod(floor(tile.y),2.);
        weather*=1.+distanceFade*(.18*(grain(floor(tile))-.5)-.3*step(.92,fract(tile.y)));
      }
      if(face.y<.25 && survey.y>.3 && c.r>.215 && c.b<c.r*.78 && c.g>c.b && c.g<c.r*.93){
        bool brick=c.g<c.r*.52;
        vec2 grid=uvM/(brick?vec2(.227,.078):vec2(.54,.25));
        grid.x+=.5*mod(floor(grid.y),2.);
        vec2 f=abs(fract(grid)-.5);
        float mortar=smoothstep(.44,.49,max(f.x,f.y));
        float joints=1.+(grain(floor(grid))-.5)*.21+mortar*(brick?.38:-.24);
        weather*=mix(1.,joints,distanceFade*smoothstep(.24,1.,survey.y)*(1.-smoothstep(.35,1.25,fwidth(grid.y))));
      }
    #endif
    // Broad, moving pools of shade follow the wind across the whole town.
    if(cloud>.2 && sunlight>.4){
      vec2 projected=site.xz+sunDir.xz*(450.-site.y)/max(.1,sunDir.y);
      float shade=smoothstep(.39,.72,mottled(projected*.004-windTime*vec2(.009,.003)));
      weather*=1.-shade*.23*sunlight;
    }
    outgoingLight*=weather;
    if(wetness>0.){
      outgoingLight*=.82;
      float wet=smoothstep(.6,.98,outward.y);
      #ifdef GROUND
        wet*=shoulder;
      #endif
      float sheet=smoothstep(.23,.74,mottled(site.xz*.82)+.17*mottled(site.xz*12.));
      float grazing=pow(1.-clamp(dot(normalize(cameraPosition-site),outward),0.,1.),4.);
      outgoingLight=mix(outgoingLight*.84,skyLight,wet*sheet*(.07+.55*grazing));
    }
    if(dusk>0.){
      if(survey.y<13.)outgoingLight+=dusk*streetLight(site,outward,diffuseColor.rgb)*weather;
      #ifdef FIXTURES
        if(vFixture<0.){
          outgoingLight+=vec3(2.,1.31,.57)*dusk;
        }else if(vFixture>0. && face.y<.15){
          float folds=.78+.12*sin(uvM.x*13.)+.1*mottled(uvM*2.);
          outgoingLight+=vec3(1.,.49,.14)*vFixture*dusk*folds;
        }
      #endif
    }
    #include <opaque_fragment>
  `
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
  function bind(shader){
    shader.uniforms.terrain={value:terrain}
    shader.vertexShader=vertex+shader.vertexShader.replace('#include <project_vertex>',project)
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n#ifdef USE_SHADOWMAP\n worldPosition.xyz=aligned;\n#endif')
  }
  depth.onBeforeCompile=bind
  const levelDepth=depth.clone()
  levelDepth.defines={LEVEL:1}
  levelDepth.onBeforeCompile=bind
  const cutouts=new Map(),fixed=new Map()
  scene.traverse(o=>{
    if(!o.isMesh||o.name==='Sky')return
    if(o.userData.level){
      const original=o.material
      if(!fixed.has(original)){
        const material=original.clone()
        material.defines={...original.defines,LEVEL:1}
        // The mesh already carries every terrain sample. Leave the extra
        // texture unit free for the OS plates on 16-sampler devices.
        if(original.name==='Oxford ground')material.defines.GROUND=1
        fixed.set(original,material)
      }
      o.material=fixed.get(original)
    }
    if(o.material.name==='Oxford ground')o.material.customProgramCacheKey=()=>'street atlas'
    if(o.userData.walkers)o.material.customProgramCacheKey=()=>'walkers'
    if(o.material.alphaTest && o.material.map){
      if(!cutouts.has(o.material)){
        const leafDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:o.material.map,alphaTest:o.material.alphaTest,side:T.DoubleSide})
        if(o.userData.level)leafDepth.defines={LEVEL:1}
        leafDepth.onBeforeCompile=bind
        cutouts.set(o.material,leafDepth)
      }
      o.customDepthMaterial=cutouts.get(o.material)
    }else o.customDepthMaterial=o.userData.level?levelDepth:depth
    o.material.onBeforeCompile=shader=>{
      bind(shader)
      if(o.material.isMeshBasicMaterial){
        // Painted signs use unlit canvas textures. Keep actual lamp globes luminous.
        if(o.material.map){
          shader.uniforms.skyLight=air.skyLight
          shader.uniforms.night=air.night
          shader.fragmentShader='uniform vec3 skyLight;uniform float night;\n'+shader.fragmentShader.replace(
            '#include <opaque_fragment>', 'outgoingLight*=.15-.11*night+.95*skyLight;\n#include <opaque_fragment>')
        }
        return
      }
      if(o.material.userData.canopy){
        snowCover(shader,air.snow,true)
        shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''))
        return
      }
      // Thin stalks transmit sunlight. Shade both faces as a stand of
      // grain so changing the viewing direction cannot flip a whole row.
      if(o.material.defines?.CEREAL){
        shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
          #include <normal_fragment_begin>
          normal=normalize(normal*.27+mat3(viewMatrix)*vec3(0.,1.,0.));
        `)
      }
      if(o.material.defines?.MASONRY){
        // Preserve a four-metre texture repeat on every scaled wall and
        // blend the common mortar layer over its individual stone colour.
        shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
          #include <uv_vertex>
          vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
          vMapUv*=vec2(abs(normal.x)>.5?size.z:size.x,abs(normal.y)>.5?size.z:size.y)*.25;
        `)
        shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','')
          .replace('#include <color_fragment>',`
            #include <color_fragment>
            vec4 joints=texture2D(map,vMapUv);
            diffuseColor.rgb=mix(diffuseColor.rgb,joints.rgb,joints.a);
          `)
      }
      Object.assign(shader.uniforms,air)
      shader.uniforms.roadMap={value:atlas}
      if(o.material.name==='Oxford ground'){
        shader.uniforms.landCover={value:cover}
        shader.uniforms.roadStone={value:stone}
        shader.fragmentShader='uniform sampler2D roadStone,landCover;\n'+shader.fragmentShader.replace('#include <color_fragment>',pavingShader)
      }
      shader.fragmentShader=surface+shader.fragmentShader.replace('#include <opaque_fragment>',finish)
      if(!o.userData.walkers)snowCover(shader,air.snow)
      if(o.material.name==='Oxford ground')surveyShader(shader)
    }
  })
  return lampShadows(scene,air,lamps,renderer)
}
