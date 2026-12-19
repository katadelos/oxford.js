import {surfacePass} from './surfaces.js'
import {mobile} from '../core/device.js'
import {cellarCut} from '../university/sheldonianPlan.js'
import {cloudField} from './sky.js'
import {sunShadows} from './sun.js'
import {snowCover} from './snow.js'
import {lampShadows} from './lampShadows.js'
import {streetLights,lightingShader} from './night.js'
import {surveyShader,mapOpacity} from '../viewer/map.js'
import {groundPlan,planting,coverShader} from '../landscape/cover.js'
import {windShader} from '../landscape/wind.js'
import {groundAtlas,groundShader,atlasUV} from '../landscape/ground.js'
import * as T from 'three'

import {terrain,terrainShader} from '../landscape/terrain.js'
export function daylight(scene,air,renderer,staged,initial){
  const lights=streetLights(scene,air,staged,initial)
  const {atlas,stone,cover,refresh}=groundAtlas(renderer)
  const edges=`
    #if NUM_DIR_LIGHT_SHADOWS == 2 && (defined(BOX) || defined(MASONRY))
      varying vec4 panel;
      varying vec4 along;
    #endif
  `
  const location=`
    varying vec3 site;
    #ifndef LEVEL
      varying float clearance;
    #endif
  `
  const vertex=`
    ${location}
    ${windShader}
    #ifdef FIXTURES
      attribute float fixture;
      varying float vFixture;
    #endif
    #ifndef LEVEL
      ${terrainShader}
    #endif
  `
  const project=`
    vec4 localPoint=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      // Visible workshop streams supply only xyz per affine column.
      // Keep the original point's w instead of the attribute defaults.
      localPoint.xyz=(instanceMatrix*localPoint).xyz;
    #endif
    site=(modelMatrix*localPoint).xyz;
    #ifdef GROWTH
      bendStems(site,transformed.y,instanceMatrix[1].y);
    #endif
    #ifndef LEVEL
      clearance=site.y;
      site.y+=heightAt(site.xz);
    #endif
    #ifdef TREE
      // Sample the terrain before bending. Cached shadow maps describe
      // the resting pose, so retain that position for shadow lookups.
      vec3 restingSite=site;
      site+=treeMotion(site);
    #endif
    #ifdef FIXTURES
      vFixture=fixture;
    #endif
    vec4 mvPosition=viewMatrix*vec4(site,1.);
    gl_Position=projectionMatrix*mvPosition;
  `
  // Rigid ranges only use terrain for shading. Sample it at the visible
  // surface instead of fetching three heights per submitted vertex.
  const survey=`
    #include <clipping_planes_fragment>
    vec3 survey=site;
    #ifdef GROUND
      survey.y=0.;
    #elif defined(LEVEL)
      survey.y-=heightAt(site.xz);
    #else
      survey.y=clearance;
    #endif
  `
  const surface=`
    #ifndef RESOLVE
      ${location}
    #endif
    #if defined(LEVEL) && !defined(GROUND)
      ${terrainShader}
    #endif
    ${atlasUV}
    uniform sampler2D roadMap;
    uniform vec3 skyLight,sunDir,sunColor;
    ${edges}
    uniform float wetness,dusk,sunlight,cloud,windTime,night;
    #if defined(FIXTURES) && !defined(RESOLVE)
      varying float vFixture;
    #endif
    ${cloudField}
    float sunlightThroughCloud(vec3 p){
      if(cloud<=.2||cloud>=.55||sunlight<=.4)return 1.;
      return 1.-.68*smoothstep(.43,.64,bank(cloudBase(p,sunDir,windTime)));
    }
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
  const relief=`
    #include <normal_fragment_maps>
    #if defined(RESOLVE)
      bool indoors=colour.a<0.;
      bool actor=colour.a==0.;
    #else
      #ifdef AUDITORIUM
        const bool indoors=true;
      #else
        const bool indoors=false;
      #endif
      #ifdef ACTOR
        const bool actor=true;
      #else
        const bool actor=false;
      #endif
    #endif
    // Coat and clothing colours can fall inside the masonry palette.
    bool exterior=!indoors&&!actor;
    #ifndef RESOLVE
    // Differentiate in camera space to keep sash reflections stable hundreds
    // of metres from the origin. Use the nominal wall axis for masonry UVs.
    vec3 outward=inverseTransformDirection(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),viewMatrix);
    vec3 axis=inverseTransformDirection(normal,viewMatrix);
    #endif
    vec3 face=abs(outward);
    // Absolute elevation keeps the courses level across sloping pavements.
    vec2 uvM=face.y>.74?survey.xz:vec2(dot(survey.xz,normalize(vec2(axis.z,-axis.x)+vec2(.000001))),site.y);
    float distanceFade=1.-smoothstep(15.,75.,length(vViewPosition));
    float fleck=mottled(uvM*11.)-.5;
    float weather=.97+.19*(mottled(uvM*2.)-.5)+.11*fleck;
    #ifdef RESOLVE
      vec2 texel=span.xy;
    #else
      vec2 texel=fwidth(uvM);
    #endif
    float fine=1.-smoothstep(.004,.018,length(texel));
    if(fine>0.)weather+=fine*.11*(mottled(uvM*95.)-.5);
    float relief=.005*fleck;
    #ifdef GROUND
      relief+=mix(.008*grit,.026*setts.g,street*lanes.g)+.009*thatch;
    #elif defined(MASONRY)
      relief-=.006*joints.a;
    #endif
    #ifdef GROUND
      if(all(greaterThan(roadUV,vec2(0)))&&all(lessThan(roadUV,vec2(1))))weather*=mix(paving.a,1.,treatment.a);
    #else
    if(survey.y<.14){
      vec2 loc=atlasUV(survey.xz);
      if(all(greaterThan(loc,vec2(0)))&&all(lessThan(loc,vec2(1))))weather*=texture2D(roadMap,loc).a;
    }
    #endif
    #if defined(USE_COLOR) && !defined(MASONRY) && !defined(GROWTH) && !defined(AUDITORIUM)
      vec3 c=vColor.rgb;
      // In performance modes only the weather multiplier uses the
      // tile and mortar patterns. Beyond its fade the multiplier is 1.
      #if NUM_DIR_LIGHT_SHADOWS == 2
        bool courses=exterior;
      #else
        bool courses=exterior&&distanceFade>0.;
      #endif
      if(courses && face.y>.67 && survey.y>4. && c.r<.18 && c.g<.14){
        vec2 tile=vec2(uvM.x/.28,uvM.y/.21);
        tile.x+=.5*mod(floor(tile.y),2.);
        float lip=smoothstep(.84,.98,fract(tile.y));
        weather*=1.+distanceFade*(.14*(grain(floor(tile))-.5)-.24*lip);
        relief+=.008*(fract(tile.y)-lip);
      }
      if(courses && face.y<.25 && survey.y>.3 && c.r>.215 && c.b<c.r*.78 && c.g>c.b && c.g<c.r*.93){
        bool brick=c.g<c.r*.52;
        vec2 grid=uvM/(brick?vec2(.227,.078):vec2(.54,.25));
        vec2 pixelSize=texel/(brick?vec2(.227,.078):vec2(.54,.25));
        grid.x+=.5*mod(floor(grid.y),2.);
        vec2 f=abs(fract(grid)-.5);
        vec2 joint=brick?vec2(.05,.11):vec2(.025,.055);
        vec2 filterWidth=max(joint,.95*pixelSize);
        vec2 groove=smoothstep(.5-filterWidth,vec2(.5),f)*joint/filterWidth;
        float mortar=max(groove.x,groove.y);
        relief-=mortar*(brick?.003:.004)*(1.-smoothstep(.04,.17,pixelSize.y));
        float joints=1.+(grain(floor(grid))-.5)*.21+mortar*(brick?.38:-.24);
        weather*=mix(1.,joints,distanceFade*smoothstep(.24,1.,survey.y)*(1.-smoothstep(.28,.78,pixelSize.y)));
      }
    #endif
    if(actor){
      weather=1.;
      relief=0.;
    }
    #if NUM_DIR_LIGHT_SHADOWS == 2
      // Surface gradient in view space. Relief is in metres, so the same
      // joints and chipped setts respond to the sun on any street bearing.
      vec3 dx=-dFdx(vViewPosition),dy=-dFdy(vViewPosition);
      vec3 u=cross(dy,normal),v=cross(normal,dx);
      vec3 slope=(u*dFdx(relief)+v*dFdy(relief))/max(.00000001,dot(dx,u));
      slope*=distanceFade*min(1.,.42/max(.001,length(slope)));
      #if defined(BOX) || defined(MASONRY)
        // Roll the normal towards each adjacent face across a narrow
        // arris. Limit the fillet on thin bars and filter subpixel edges.
        vec2 inset=panel.zw-abs(panel.xy);
        vec2 width=max(fwidth(panel.xy),vec2(.0001));
        vec2 radius=max(vec2(along.w),width*.55);
        vec2 roll=sign(panel.xy)*(1.-smoothstep(vec2(0.),radius,inset))*min(vec2(1.),along.w*2./width);
        slope-=along.xyz*roll.x+cross(normal,along.xyz)*roll.y;
      #endif
      normal=normalize(normal-slope);
    #endif
  `
  const finish=`
    #if defined(USE_COLOR) && !defined(MASONRY) && !defined(GROWTH) && !defined(AUDITORIUM)
      if(exterior && face.y<.15 && c.b>c.r*1.09 && c.g>=c.r && c.r<.09 && survey.y>1.){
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
      if(exterior && face.y>.97 && c.g>c.r*1.4 && c.b>c.r*1.3 && survey.y<.1){
        vec3 gaze=normalize(cameraPosition-site);
        float ripples=.08*sin(survey.z*21.+survey.x*4.)+.04*sin(survey.x*14.-survey.z*11.);
        float fresnel=pow(clamp(1.-gaze.y+ripples,0.,1.),3.);
        outgoingLight=mix(vec3(.043,.092,.078),skyLight,fresnel)*(.74+.32*mottled(survey.xz*vec2(.47,4.)));
      }
    #endif
    outgoingLight*=weather;
    #ifdef CLEAR_QUARRY
      // Light scattered by individual leaded panes in the Divinity School.
      float quarry=grain(floor(uvM*vec2(3.,2.7)));
      vec3 through=(.68+.35*quarry)*vec3(1.45,1.28,1.05)*(.42+skyLight);
      outgoingLight=mix(through,vec3(.24,.14,.073),night);
    #endif
    #ifdef LEADED_GLASS
      // Exterior reflections dominate by day. At dusk the light inside
      // passes through the painted glass, falling off at grazing angles.
      float facing=abs(dot(outward,normalize(cameraPosition-site)));
      vec3 reflected=outgoingLight*.14+skyLight*(.045+.24*pow(1.-facing,4.));
      vec3 enamel=diffuseColor.rgb;
      #ifdef GRISAILLE
        enamel=vec3(1.,.83,.58)*dot(enamel,vec3(.28,.56,.16));
      #endif
      vec3 transmitted=enamel*vec3(1.84,1.31,.93)*(.48+.52*facing);
      outgoingLight=mix(reflected,transmitted,dusk);
    #endif
    if(indoors){
      // Warm reflected light under the galleries and in the stair wells.
      // Plain boards stay dry under cover, even during a snowstorm.
      vec3 pigment=diffuseColor.rgb;
      if(pigment.r>1.58*pigment.g && pigment.g>1.25*pigment.b){
        vec2 wood=face.y>.7?uvM:uvM.yx;
        float waviness=mottled(wood*vec2(2.,.68));
        float grain=mottled(wood*vec2(49.,1.27)+waviness*3.1);
        outgoingLight*=.84+.27*grain+.09*waviness;
      }
      float bounce=.26+.12*max(0.,outward.y);
      outgoingLight+=pigment*mix(vec3(.18,.145,.11),vec3(1.,.65,.36)*bounce,night);
    }else if(exterior && wetness>0.){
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
      if(survey.y<13.){
        vec3 spill=streetLight(site,inverseTransformDirection(normal,viewMatrix),diffuseColor.rgb);
        if(indoors)spill=spill/(1.+2.4*spill.r);
        outgoingLight+=dusk*spill*weather;
      }
      #ifdef FIXTURES
        if(vFixture<0. && vFixture>=-1.5){
          outgoingLight+=vec3(2.,1.31,.57)*dusk;
        }else if(vFixture>0. && face.y<.15){
          float folds=.78+.12*sin(uvM.x*13.)+.1*mottled(uvM*2.);
          outgoingLight+=vec3(1.,.49,.14)*vFixture*dusk*folds;
        }
      #endif
    }
    #ifdef FIXTURES
      if(vFixture< -1.5)outgoingLight+=(.36+.62*dusk)*shimmer(windTime);
    #endif
    // Compress bright stone and snow before the colour buffer clips.
    float peak=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
    if(peak>.67 && dusk<1.){
      outgoingLight*=(1.-.33*exp((.67-peak)/.33))/peak;
    }
    #include <opaque_fragment>
  `
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
  function bind(shader){
    shader.uniforms.terrain=terrain
    shader.vertexShader=vertex+shader.vertexShader.replace('#include <project_vertex>',project)
      .replace('#include <worldpos_vertex>', `
        #ifdef TREE
          vec4 worldPosition=vec4(restingSite,1.);
        #else
          vec4 worldPosition=vec4(site,1.);
        #endif
      `)
  }
  depth.onBeforeCompile=bind
  const levelDepth=depth.clone()
  levelDepth.defines={LEVEL:1}
  levelDepth.onBeforeCompile=bind
  const cutouts=new WeakMap(),fixed=new WeakMap()
  // Rigid workshop boxes have a single quad per face. Limit their colour
  // draw to three quads and restore the shared index for shadow passes.
  function boxFaces(){
    if(!air.detail.value)this.geometry.drawRange.count=18
  }
  function allFaces(){
    this.geometry.drawRange.count=Infinity
  }
  function shade(o){
    if(!o.isMesh||o.name==='Sky'||o.name==='Rain')return
    if(o.material.userData.transmit)o.castShadow=false
    if(o.userData.level){
      const original=o.material
      if(!fixed.has(original)){
        const material=original.clone()
        material.defines={...original.defines,LEVEL:1}
        // The mesh already carries every terrain sample. Leave the extra
        // texture unit free for the OS plates on 16-sampler devices.
        if(original.name==='Oxford ground')material.defines.GROUND=1
        fixed.set(original,material)
        original.addEventListener('dispose',()=>material.dispose())
      }
      o.material=fixed.get(original)
    }
    if(o.material.name==='Oxford ground')o.material.customProgramCacheKey=()=>'street atlas'
    if(o.userData.walkers)o.material.defines.ACTOR=1
    if(o.material.alphaTest && o.material.map){
      if(!cutouts.has(o.material)){
        const leafDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:o.material.map,alphaTest:o.material.alphaTest,side:T.DoubleSide})
        if(o.userData.level)leafDepth.defines={LEVEL:1}
        leafDepth.onBeforeCompile=bind
        cutouts.set(o.material,leafDepth)
        o.material.addEventListener('dispose',()=>leafDepth.dispose())
      }
      o.customDepthMaterial=cutouts.get(o.material)
    }else o.customDepthMaterial=o.userData.level?levelDepth:depth
    if(o.material.defines?.BOX&&o.userData.level&&o.userData.levels){
      o.onBeforeRender=boxFaces
      o.onAfterRender=allFaces
    }
    // Shared shader callbacks must not retain an entire district through
    // the last mesh that happened to use a material.
    const material=o.material
    material.onBeforeCompile=shader=>{
      bind(shader)
      if(material.isMeshBasicMaterial){
        // Painted signs use unlit canvas textures. Keep actual lamp globes luminous.
        if(material.map){
          shader.uniforms.skyLight=air.skyLight
          shader.uniforms.night=air.night
          shader.fragmentShader='uniform vec3 skyLight;uniform float night;\n'+shader.fragmentShader.replace(
            '#include <opaque_fragment>', 'outgoingLight*=.15-.11*night+.95*skyLight;\n#include <opaque_fragment>')
        }
        return
      }
      sunShadows(shader)
      if(material.defines?.CANOPY){
        shader.uniforms.windTime=air.windTime
        shader.uniforms.wetness=air.wetness
        shader.uniforms.storm=air.storm
        snowCover(shader,air.snow,true)
        shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''))
        return
      }
      // Thin stalks transmit sunlight. Shade both faces as a stand of
      // grain so changing the viewing direction cannot flip a whole row.
      if(material.defines?.GROWTH){
        shader.uniforms.mapOpacity=mapOpacity
        shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
          #include <normal_fragment_begin>
          normal=normalize(normal*.27+mat3(viewMatrix)*vec3(0.,1.,0.));
        `)
      }
      if(material.defines?.BOX||material.defines?.MASONRY){
        // On a box each normal selects one column of the instance matrix.
        // Normalising it removes that scale without dividing all three axes.
        shader.vertexShader=edges+shader.vertexShader
          .replace('#include <defaultnormal_vertex>',`
            vec3 transformedNormal=normalMatrix*(mat3(instanceMatrix)*objectNormal);
            #ifdef FLIP_SIDED
              transformedNormal=-transformedNormal;
            #endif
          `)
          .replace('#include <beginnormal_vertex>',`
          #include <beginnormal_vertex>
          #if (NUM_DIR_LIGHT_SHADOWS == 1 || defined(CAPTURE)) && defined(BOX) && defined(LEVEL)
            // Cross the two tangents so this also works for sheared paving.
            mat3 basis=mat3(instanceMatrix);
            vec3 axis=mat3(modelViewMatrix)*cross(basis*normal.zxy,basis*normal.yzx);
            bool opposite=dot(axis,(modelViewMatrix*instanceMatrix[3]).xyz)>0.;
            if(opposite)objectNormal=-objectNormal;
          #endif
        `).replace('#include <begin_vertex>',`
          #include <begin_vertex>
          #if (NUM_DIR_LIGHT_SHADOWS == 1 || defined(CAPTURE)) && defined(BOX) && defined(LEVEL)
            // Rotate 180 degrees to preserve winding and the face diagonal.
            if(opposite)transformed*=normal.y>.5?vec3(1.,-1.,-1.):vec3(-1.,1.,-1.);
          #elif NUM_DIR_LIGHT_SHADOWS == 2
            vec3 u=abs(normal.x)>.5?vec3(0.,0.,1.):vec3(1.,0.,0.);
            vec3 v=cross(normal,u);
            mat3 basis=mat3(instanceMatrix);
            vec2 span=vec2(length(basis*u),length(basis*v));
            panel=vec4(vec2(dot(position,u),dot(position,v))*span,.5*span);
            float thickness=min(min(span.x,span.y),length(basis*normal));
            along=vec4(normalize(mat3(modelViewMatrix)*basis*u),min(.032,.21*thickness));
          #endif
        `)
      }
      if(material.defines?.MASONRY){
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
      shader.uniforms.roadBounds={value:atlas.userData.bounds}
      if(material.name==='Oxford ground'){
        if(mobile)shader.vertexShader='attribute vec2 groundXZ;\n'+shader.vertexShader
          .replace('#include <begin_vertex>','vec3 transformed=vec3(groundXZ.x,position.x,groundXZ.y);')
        shader.uniforms.landCover=cover
        shader.uniforms.groundPlan=groundPlan
        shader.uniforms.planting=planting
        shader.uniforms.roadStone={value:stone}
        shader.fragmentShader=coverShader+'uniform sampler2D roadStone,landCover;\n'+shader.fragmentShader.replace('#include <color_fragment>',cellarCut+groundShader)
      }
      // Broken cloud attenuates the direct beam, leaving the diffuse
      // skylight in shade and the reflections in glass intact.
      shader.fragmentShader=surface+shader.fragmentShader
        .replace('#include <clipping_planes_fragment>',survey)
        .replace('#include <lights_fragment_end>',`
          #include <lights_fragment_end>
          reflectedLight.directDiffuse*=sunlightThroughCloud(site);
        `)
        .replace('#include <normal_fragment_maps>',relief)
        .replace('#include <opaque_fragment>',finish)
      if(!material.defines?.ACTOR&&!material.defines?.AUDITORIUM)snowCover(shader,air.snow)
      if(material.name==='Oxford ground')surveyShader(shader)
    }
  }
  scene.traverse(shade)
  const shadows=lampShadows(scene,air,lights.lamps,renderer)
  const surfaces=mobile&&renderer.extensions.has('EXT_color_buffer_float')
    ?surfacePass(renderer,scene,air,{surface,relief,finish,terrainShader,atlas}):null
  function* extend(group,camera,lighting){
    // The same district list feeds fixture discovery, shading, shader
    // compilation and the visibility index before regrouping meshes.
    group.updateMatrixWorld(true)
    const pending=[]
    group.traverse(mesh=>pending.push(mesh))
    if(lighting!==null)yield* lights.extend(pending,lighting)
    yield
    // Upload painted surfaces while the district is still off screen.
    // Leave lazy sign textures alone until their lettering exists.
    const maps=new Set()
    for(let i=0;i<pending.length;i++){
      if(i%256===255)yield
      const mesh=pending[i]
      shade(mesh)
      const map=mesh.material?.map
      if(map?.isTexture&&map.image?.width)maps.add(map)
    }
    yield
    if(surfaces)yield* surfaces.prepareDistrict(camera,pending)
    yield
    // Group small shop and college textures into the same upload.
    // Keep large canvases separate and let the CPU budget cut a batch short.
    let pixels=0
    for(const map of maps){
      const area=map.image.width*map.image.height
      if(pixels&&pixels+area>512*512){yield true;pixels=0}
      renderer.initTexture(map)
      pixels+=area
      yield
    }
    shadows.extend(group)
    return pending
  }
  return {shadows,surfaces,extend,refreshGround:refresh}
}
