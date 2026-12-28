import {churchBase,cryptCut} from '../colleges/stPeterPlan.js'
import {reflections,reflectionField} from './reflections.js'
import {transportShader} from './transport.js'
import {surfacePass} from './surfaces.js'
import {wallDeposits,wallVertex,wallSurface,wallFinish} from './masonry.js'
import {surfaceGrain} from './grain.js'
import {grainShader,exposedFinish} from './surfaceDetail.js'
import {nativeBuildings} from '../core/staticInstances.js'
import {mobile} from '../core/device.js'
import {preview} from '../core/inspection.js'
import {world} from '../survey/southRoads.js'
import {centre as theatreCentre,cellarCut} from '../university/sheldonianPlan.js'
import {cloudField,aerialField} from './skyFields.js'
import {filmShader} from './vision.js'
import {sunShadows} from './sun.js'
import {snowCover} from './snow.js'
import {lampShadows} from './lampShadows.js'
import {streetLights} from './night.js'
import {lightingShader} from './lampShader.js'
import {pendants,pendantShader} from './pendants.js'
import {surveyShader,mapOpacity} from './surveyShader.js'
import {groundPlan,planting,coverShader} from '../landscape/cover.js'
import {windShader} from '../landscape/wind.js'
import {groundAtlas,groundShader,atlasUV} from '../landscape/ground.js'
import * as T from 'three'

import {terrain,townTerrain,terrainShader,gridShader,surfaceHeight} from '../landscape/terrain.js'
export function daylight(scene,air,renderer,staged,initial){
  air.pendants=pendants
  // Workshop comparisons adjust these multipliers on the production pass.
  air.surfaceWear={value:1}
  air.glassStrength={value:1}
  air.localBounce={value:1}
  air.mineral={value:surfaceGrain()}
  if(import.meta.prebuilt&&!mobile){
    const table=new T.DataTexture(initial.courses,256,272,T.RGBAFormat,T.FloatType)
    table.needsUpdate=true
    air.courses={value:table}
  }
  const lights=streetLights(scene,air,staged,initial)
  const walls=wallDeposits(air,renderer),glass=reflections(air)
  const deposits={
    update(eye,nearby){walls.update(eye,nearby);glass.update(eye,nearby)},
    invalidate(bounds){walls.invalidate(bounds);glass.invalidate(bounds)}
  }
  const {atlas,stone,cover,refresh}=groundAtlas(renderer)
  if(import.meta.webgpu)air.roads=atlas
  const edges=`
    #ifdef BOX
      varying float vWall;
    #endif
    #if defined(BOX) || (NUM_DIR_LIGHT_SHADOWS == 2 && defined(MASONRY))
      varying vec4 panel;
    #endif
    #if NUM_DIR_LIGHT_SHADOWS == 2 && (defined(BOX) || defined(MASONRY))
      varying vec4 along;
    #endif
  `
  const location=`
    varying vec3 site;
    #if defined(PAVING) || defined(QUARRY_FLOOR)
      varying vec2 vPaving;
    #endif
    #ifdef DOOR
      varying float doorGlass;
    #endif
    #ifdef PANE
      varying vec3 vPane;
    #endif
    #ifndef LEVEL
      varying float clearance;
    #endif
  `
  const vertex=`
    #if defined(BOX) && defined(LEVEL)
      invariant gl_Position;
    #endif
    ${location}
    ${windShader}
    #ifdef PANE_GRID
      attribute vec2 paneGrid;
    #endif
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
    #ifdef GROUND
      site.y-=uv.x*smoothstep(78.,128.,distance(site.xz,cameraPosition.xz));
    #endif
    #if defined(PAVING) || defined(QUARRY_FLOOR)
      vPaving=uv;
    #endif
    #ifdef PANE
      vPane=vec3(uv,fract(dot(instanceMatrix[3].xyz,vec3(.173,.137,.341))));
      #ifdef PANE_GRID
        vPane.x=uv.x<0.?(uv.x+1.)*paneGrid.x-1.:uv.x*paneGrid.x;
        vPane.y*=paneGrid.y;
      #endif
    #endif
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
    #if defined(LEVEL) && defined(USE_INSTANCING) && (defined(BOX) || defined(PANE) || defined(PAVING))
      // Translate each opening to the eye before adding its local detail.
      // Keep the same expression in the depth, capture and colour passes.
      vec3 relative=(modelMatrix[3].xyz-cameraPosition)+mat3(modelMatrix)*instanceMatrix[3].xyz;
      relative+=mat3(modelMatrix)*(mat3(instanceMatrix)*transformed);
      vec4 mvPosition=vec4(mat3(viewMatrix)*relative,1.);
    #else
      vec4 mvPosition=viewMatrix*vec4(site,1.);
    #endif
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
      #ifdef CACHED_TERRAIN
        survey.y-=surfaceHeight(site.xz);
      #else
        survey.y-=heightAt(site.xz);
      #endif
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
    uniform vec3 skyLight,sunDir,zenith;
    ${aerialField}
    ${filmShader}
    ${edges}
    uniform float surfaceWear,glassStrength,localBounce;
    uniform float surfaceWater,dusk,windTime;
    #if defined(ACTOR) || defined(AUDITORIUM)
      uniform float snow;
    #endif
    #if defined(FIXTURES) && !defined(RESOLVE)
      varying float vFixture;
    #endif
    #ifdef STATIC_RECORDS
      flat in int surfaceCode;
    #endif
    ${transportShader}
    ${cloudField}
    ${grainShader}
    ${reflectionField}
    ${wallSurface}
    ${import.meta.prebuilt&&!mobile?`
      uniform highp sampler2D courses;
      #if defined(LEVEL) && !defined(GROUND) && !defined(USE_MAP) && !defined(ACTOR)
        #define CACHED_TERRAIN
        ${surfaceHeight}
      #endif
    `:''}
    // Diffuse light through the open sky above a street. The brightest
    // patch follows the sky bearing, even when the precipitation shadow
    // camera points straight down. Keep the horizontal ground exposure.
    float skyExposure(vec3 viewNormal){
      vec3 n=viewNormal*mat3(viewMatrix);
      float side=dot(n.xz,skyDirection.xz)*(.34-.29*cloud);
      float vault=.80+.20*n.y-.33*max(-n.y,0.)+side;
      return mix(clamp(vault,.19,1.24),1.,dusk);
    }
    float sunlightThroughCloud(vec3 p){
      float broken=smoothstep(.14,.34,cloud)*(1.-smoothstep(.5,.68,cloud))*smoothstep(.08,.42,sunlight);
      if(broken<=0.)return 1.;
      return 1.-.68*broken*smoothstep(.43,.64,cloudBank(cloudBase(p,sunDir,windTime)).x);
    }
    ${lightingShader}
    ${pendantShader}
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
    vec2 uvM=surfaceUV(site,axis,face,survey.y);
    #ifdef RESOLVE
      if(colour.a>1.)uvM.x=facet.x+facet.z;
    #endif
    float distanceFade=1.-smoothstep(15.,75.,length(vViewPosition));
    float weather=1.,relief=0.;
    #ifdef RESOLVE
      vec2 texel=span.xy;
    #else
      vec2 texel=fwidth(uvM);
    #endif
    #if defined(GROUND) || defined(TREE) || defined(GROWTH) || defined(USE_MAP)
      float fleck=mottled(uvM*11.)-.5;
      weather=.97+.19*(mottled(uvM*2.)-.5)+.11*fleck;
      float fine=1.-smoothstep(.004,.018,length(texel));
      if(fine>0.)weather+=fine*.11*(mottled(uvM*95.)-.5);
      relief=.005*fleck;
    #endif
    #ifdef BOX
      vec2 panelWidth=fwidth(panel.xy);
      if(axis.y>.92&&survey.y<.42)weather*=flagShade(panel,panelWidth);
    #endif
    #ifdef GROUND
      relief+=roadHeight+.009*thatch;
    #elif defined(MASONRY) && !defined(BOND)
      relief-=.006*joints.a;
    #endif
    #ifdef RESOLVE
      int encodedSurface=axes.w==4096.?8<<8:axes.w>1.?int(axes.w)-1:0;
    #elif defined(PAVING)
      const int encodedSurface=8<<8;
    #elif defined(STATIC_RECORDS)
      int encodedSurface=surfaceCode;
    #else
      const int encodedSurface=0;
    #endif
    int localBake=encodedSurface&255;
    int materialTag=encodedSurface>>8;
    ${wallFinish}
    vec3 skylineUV=vec3(0.);
    vec2 shelterLight=overhead(site,axis,length(vViewPosition),snow);
    float vaultBlock=.64*shelterLight.x;
    vec3 localExposure=1.-shelterLight.y*vec3(.30,.20,.36);
    float cloudLight=sunlightThroughCloud(site);
    if(localBake!=0){
      float block=float(localBake&7)/7.;
      vec2 tangent=vec2(axis.z,-axis.x);
      if((abs(tangent.x)>=abs(tangent.y)?tangent.x:tangent.y)<0.)tangent=-tangent;
      float side=(localBake&32)!=0?1.:-1.;
      float facing=side*dot(skyDirection.xz,tangent)*(.34-.29*cloud)*block*(1.-block);
      localExposure*=1.-(.46-.14*shelterLight.x)*block+.56*facing;
    }
    ${exposedFinish}
    if(actor){
      weather=1.;
      relief=0.;
    }
    #if NUM_DIR_LIGHT_SHADOWS == 2 || defined(GROUND)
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
        if(!masonry)slope-=along.xyz*roll.x+cross(normal,along.xyz)*roll.y;
      #endif
      normal=normalize(normal-slope);
    #endif
  `
  const display=`
    #ifdef USE_FOG
      outgoingLight=aerialLight(site-cameraPosition,outgoingLight,fogDensity);
    #endif
    outgoingLight=film(outgoingLight);
    #include <opaque_fragment>
  `
  const finish=`
    if(pendants[0].w>0.)
      outgoingLight+=pendantLight(vViewPosition,normal)*diffuseColor.rgb*RECIPROCAL_PI;
    #if NUM_DIR_LIGHT_SHADOWS == 2 && (defined(BOX) || defined(MASONRY))
      vec3 dxNormal=dFdx(normal),dyNormal=dFdy(normal);
      float spread=min(.85,.32*(dot(dxNormal,dxNormal)+dot(dyNormal,dyNormal)));
      polish*=1.-spread;
    #endif
    if(polish>0.&&night<1.){
      // A narrow sky reflection catches the edges of varnished rails,
      // worn flagstones and the cleavage planes on slate.
      vec3 eye=normalize(vViewPosition);
      float glint=1.-clamp(dot(normal,eye),0.,1.);
      float up=(reflect(-eye,normal)*mat3(viewMatrix)).y;
      outgoingLight+=skyLight*(.004+.092*glint*glint*glint)*polish*smoothstep(-.26,.7,up)*(1.-night)*(1.-vaultBlock);
    }
    #if defined(SHOP_PLATE) || defined(USE_COLOR) && !defined(MASONRY) && !defined(GROWTH) && !defined(AUDITORIUM)
      float came=0.;
      #ifndef OPAQUE_RECORDS
      #if defined(RESOLVE)
        bool glazed=colour.a==.5;
        vec3 pane=facet.xyz;
      #elif defined(PANE)
        bool glazed=true;
        vec3 pane=vPane;
      #else
        bool glazed=false;
        vec3 pane=vec3(0.);
      #endif
      #ifdef SHOP_PLATE
        bool shopGlass=true;
      #elif defined(DOOR)
        bool shopGlass=doorGlass>.5;
      #elif defined(RESOLVE)
        bool shopGlass=colour.a==.625;
      #else
        bool shopGlass=false;
      #endif
      bool plate=shopGlass;
      #if defined(BOX) || defined(RESOLVE)
        plate=plate||(fabric==-.25&&face.y<.15&&survey.y>.48);
      #endif
      #ifdef RESOLVE
        bool leaded=colour.a==.875;
      #elif defined(LEADED_GLASS)
        const bool leaded=true;
      #else
        const bool leaded=false;
      #endif
      if(glazed||plate||leaded){
        vec3 eye=normalize(cameraPosition-site);
        #ifndef RESOLVE
          if(isOrthographic)eye=vec3(0.,0.,1.)*mat3(viewMatrix);
        #endif
        float angle=min(1.,abs(dot(eye,outward)));
        // Cylinder sheet has a long draw along the roll and a broader
        // bow across it. Cut and set each piece separately. Keep the
        // large polished shop plates much flatter than sash glass.
        vec2 along=vec2(outward.z,-outward.x);
        vec2 coord=glazed?pane.xy:uvM;
        if(glazed&&pane.x<0.){
          coord.x=(-1.-pane.x)*3.;
          vec2 edge=.5-abs(fract(coord)-.5);
          vec2 filterSize=max(texel*vec2(2.1,1.2),vec2(.002));
          vec2 lead=(1.-smoothstep(-filterSize,filterSize,edge-.018))*min(.024/filterSize,vec2(1.));
          came=max(lead.x,lead.y);
        }
        float cut=glazed?grain(floor(coord)+floor(pane.z*256.)):.5;
        // Approximate small independently set quarries on traced sheets.
        if(leaded)cut=grain(floor(uvM*vec2(4.,3.75)));
        vec2 tilt=vec2(cut,fract(cut*13.73))-.5;
        vec2 q=uvM+vec2(cut*7.,pane.z*31.);
        float draw=mottled(q*vec2(9.,1.15))-.5;
        float bow=mottled(q*vec2(2.7,2.1))-.5;
        vec2 wave=vec2(draw+.54*bow,bow);
        float clarity=distanceFade*(1.-smoothstep(.036,.105,max(texel.x,texel.y)));
        vec2 slope=(wave*vec2(.038,.024)+tilt*.044)*(glazed?1.:leaded?.68:.14)*clarity;
        vec3 ray=reflect(-eye,normalize(outward+vec3(along.x*slope.x,slope.y,along.y*slope.x)));
        float reach=0.;
        vec4 hit=vec4(0.);
        if(clarity>.035&&localBounce>0.)hit=streetHit(site+outward*.36,ray,reach);
        hit.a*=localBounce;
        float tone=dot(hit.rgb,vec3(.3,.5,.2));
        float sky=smoothstep(-.08,.06,ray.y)*(1.-hit.a*clarity);
        #ifdef STREET_FIELD
          if(clarity>.035&&hit.a<1.)sky*=1.-clarity*skylineMask(skylineUV,ray,survey.y,.12);
        #endif
        vec3 openSky=skyLight*mix(vec3(1.37,1.23,1.08),vec3(.69,.85,1.02),smoothstep(.24,.91,ray.y));
        if(leaded){
          openSky=mix(horizon,zenith,smoothstep(0.,.9,ray.y));
          if(sky>0.&&cloud>.2&&cloud<.9&&clarity>0.){
            float cover=smoothstep(.43,.64,cloudBank(cloudBase(site,ray,windTime)).x);
            openSky=mix(openSky,horizon*1.35,cover*clarity);
          }
        }
        vec3 reflected=mix(vec3(.13,.093,.065)*(.45+.8*tone),openSky,sky);
        reflected+=sunColor*sunlight*cloudLight*sky*pow(max(dot(ray,sunDir),0.),180.);
        // Opposite panes and the roof line are in the reflection field.
        // Keep a common incident light across all panes facing this way.
        if(hit.a>0.){
          float facing=max(0.,-dot(outward,sunDir));
          vec3 street=hit.rgb*(skyLight*.52+sunColor*(.41*sunlight*facing*cloudLight));
          reflected=mix(reflected,street,hit.a*clarity);
        }
        // Thin vertical wash marks break up the reflected sky. Keep
        // the foreground display and the lights behind the glass clear.
        vec2 trail=vec2(.93,.103);
        vec2 dust=surfaceSample(uvM*trail,texel*trail).rg;
        reflected*=1.+clarity*(.27*dust.r+.12*dust.g);
        reflected*=1.-.91*night*(1.-sky);
        if(leaded){
          vec3 enamel=diffuseColor.rgb;
          #ifdef GRISAILLE
            enamel=vec3(1.,.83,.58)*dot(enamel,vec3(.28,.56,.16));
          #endif
          float sheen=.32+.55*pow(1.-angle,4.)+.13*tilt.x*clarity;
          #ifdef USE_MAP
            sheen*=.46;
          #endif
          vec3 daylight=mix(.14*outgoingLight,reflected,clamp(sheen*glassStrength,0.,1.));
          vec3 transmitted=enamel*vec3(1.84,1.31,.93)*(.48+.52*angle)*photometric*.52;
          outgoingLight=mix(daylight,transmitted,dusk*occupied(21.5));
        }else if(shopGlass){
          float sheen=.098+.72*pow(1.-angle,4.);
          #ifdef SHOP_PLATE
            // The displays have real stock behind the plate.
            outgoingLight=reflected;
            diffuseColor.a=min(1.,sheen*glassStrength);
          #else
            // Most doors open on an unmodelled room. The glass needs a
            // dark interior even when the leaf swings away from its jamb.
            outgoingLight=mix(outgoingLight*.14,reflected,clamp(sheen*glassStrength,0.,1.));
          #endif
        }else{
          // The sash anchors all three layers. Project a distant wall,
          // shelving and a close curtain at different depths. Avoid an
          // extra room sampler on the mobile deferred pass.
          vec3 inside=vec3(.022,.021,.018);
          if(clarity>.01){
            vec2 slopeIn=-vec2(dot(eye.xz,along),eye.y)/max(.18,angle);
            vec2 origin=uvM+wave*.022;
            float seed=glazed?pane.z:grain(floor(origin*.3));
            vec2 room=origin+slopeIn*(3.45+1.65*seed);
            vec2 shelf=origin+slopeIn*(1.4+.6*seed);
            vec2 drape=origin+slopeIn*.16;
            float blur=clamp(max(texel.x,texel.y)/max(.22,angle),.004,.21);
            float corner=smoothstep(.37-blur,.43+blur,abs(fract(room.x*.26)-.5));
            float panel=smoothstep(.26-blur,.30+blur,fract(room.y*.31));
            vec3 decor=mix(vec3(.028,.016,.01),vec3(.14,.113,.084),panel)*(1.-corner*.62);
            vec2 unit=fract(shelf*vec2(.57,.32)+seed);
            float ledge=1.-smoothstep(.015,.035+blur,abs(unit.y-.36));
            float books=(1.-smoothstep(.24,.31,abs(unit.x-.5)))*(1.-smoothstep(.03,.06+blur,abs(unit.y-.42)));
            decor=mix(decor,vec3(.045,.021,.011),max(books,ledge));
            float edge=abs(fract(drape.x*.63+seed)-.5);
            float folds=cos(drape.x*52.)*(1.-smoothstep(.024,.067,blur));
            vec3 cloth=mix(vec3(.066,.028,.026),vec3(.21,.17,.13),seed)*(.83+.17*folds);
            decor=mix(decor,cloth,smoothstep(.33-blur,.39+blur,edge)*smoothstep(.4,.6,seed));
            inside=mix(inside,decor*(.28+.54*skyLight),clarity);
          }
          inside*=1.-.92*night;
          float sheen=.096+.81*pow(1.-angle,4.)+(.072*tilt.x+.049*draw+.027*bow)*clarity;
          outgoingLight=mix(inside,reflected,clamp(sheen*glassStrength,0.,1.))+.12*outgoingLight;
          if(glazed){
            outgoingLight*=mix(vec3(.88,1.,.97),vec3(1.04,1.01,.94),cut);
            vec2 margin=.5-abs(fract(coord)-.5);
            outgoingLight*=1.-.31*clarity*(1.-smoothstep(.0,.084,min(margin.x,margin.y)));
          }
        }
      }
      #endif
      #ifndef SHOP_PLATE
      if(exterior && face.y>.97 && vColor.g>vColor.r*1.4 && vColor.b>vColor.r*1.3 && survey.y<.1){
        vec3 gaze=normalize(cameraPosition-site);
        float ripples=.08*sin(survey.z*21.+survey.x*4.)+.04*sin(survey.x*14.-survey.z*11.);
        float fresnel=pow(clamp(1.-gaze.y+ripples,0.,1.),3.);
        outgoingLight=mix(vec3(.043,.092,.078)*(1.-.97*night),skyLight,fresnel)*(.74+.32*mottled(survey.xz*vec2(.47,4.)));
      }
      #endif
    #endif
    outgoingLight*=weather;
    #ifdef CLEAR_QUARRY
      // Light scattered by individual leaded panes in the Divinity School.
      float quarry=grain(floor(uvM*vec2(3.,2.7)));
      vec3 through=(.68+.35*quarry)*vec3(1.45,1.28,1.05)*(.42+skyLight);
      outgoingLight=mix(through,vec3(.24,.14,.073)*photometric,night);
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
      outgoingLight+=pigment*mix(skyLight*vec3(.36,.29,.22)*(1.-vaultBlock),vec3(1.,.65,.36)*bounce*photometric,night);
    }else if(exterior && surfaceWater>0.){
      float wet=smoothstep(.6,.98,outward.y);
      float pool=mottled(site.xz*.82);
      #ifdef GROUND
        wet*=shoulder;
        pool+=.21*chips+.12*grit+.17*rut-18.*roadHeight+.54*ponding-.26;
      #else
        if(wet>0.)pool+=.54*surfaceSample(site.xz*.33,texel*.33).r;
      #endif
      float sheet=smoothstep(.36,.69,pool);
      float grazing=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),4.);
      float shelter=float((localBake>>3)&3)/3.;
      float runoff=float((localBake>>6)&1);
      float moisture=surfaceWater*clamp(1.-.72*max(shelter,shelterLight.x)+.32*runoff,0.,1.);
      // Exposed, raised stones dry before the depressions beside them.
      moisture*=1.-(1.-surfaceWater)*.55*(1.-sheet);
      vec3 wetSky=skyLight*(1.-vaultBlock)*(1.-.34*shelterLight.y);
      #ifdef STREET_FIELD
        if(wet>.05){
          vec3 ray=reflect(-normalize(vViewPosition),normal)*mat3(viewMatrix);
          wetSky*=1.-.68*sheet*skylineMask(skylineUV,ray,survey.y,.22);
        }
      #endif
      outgoingLight=mix(outgoingLight*(1.-.31*moisture),wetSky,wet*moisture*(.14+.86*sheet)*(.075+.64*grazing));
    }
    if(dusk>0.){
      if(survey.y<36.){
        vec3 spill=streetLight(site,inverseTransformDirection(normal,viewMatrix),diffuseColor.rgb);
        if(indoors)spill=spill/(1.+2.4*spill.r);
        outgoingLight+=dusk*spill*weather;
      }
      #ifdef FIXTURES
        if(vFixture<0. && vFixture>=-1.5){
          outgoingLight+=burner(vFixture)*photometric*dusk;
        }else if(vFixture>0. && face.y<.15){
          float folds=.78+.12*sin(uvM.x*13.)+.1*mottled(uvM*2.);
          outgoingLight+=roomRadiance(vFixture,false)*photometric*dusk*folds;
        }
      #endif
    }
    #if defined(USE_COLOR) && !defined(MASONRY) && !defined(GROWTH) && !defined(AUDITORIUM)
      outgoingLight=mix(outgoingLight,vec3(.027,.024,.02)*(.12*(1.-night)+skyLight),came);
    #endif
    #ifdef FIXTURES
      if(vFixture< -2.5){
        float facing=max(0.,dot(normal,normalize(vViewPosition)));
        outgoingLight=vec3(1.,.746,.39)*(.84+48.*dusk*photometric)*(.66+.34*facing);
      }else if(vFixture< -1.5)outgoingLight+=(.36+.62*dusk)*shimmer(windTime);
    #endif
    ${display}
  `
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
  // A cutout reduced to a single average alpha can erase the whole
  // hedge at once. Keep at least four samples across each distant spray.
  function canopyMap(shader){
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #ifdef USE_MAP
        vec2 dx=dFdx(vMapUv),dy=dFdy(vMapUv);
        float width=max(dot(dx,dx),dot(dy,dy));
        float limit=inversesqrt(max(1.56,16.*width));
        vec4 sampledDiffuseColor=textureGrad(map,vMapUv,dx*limit,dy*limit);
        #ifdef LEAF_BLADE
          // At arm's length the channels are reflectance, transmission
          // and wax. Pigment comes from the shoot and blade vertices.
          vec3 blade=clamp(sampledDiffuseColor.rgb/max(.01,sampledDiffuseColor.a),0.,1.);
          float vein=1.-smoothstep(.09,.36,blade.b);
          sampledDiffuseColor.rgb=mix(vec3(1.),vec3(1.49,1.23,1.09),vein);
        #endif
        diffuseColor*=sampledDiffuseColor;
      #endif
    `)
  }
  function bind(shader){
    shader.uniforms.terrain=terrain
    shader.uniforms.townTerrain=townTerrain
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
  // Open mouldings and canvas cast from both sides. At a grazing angle
  // neighbouring shadow texels can otherwise stripe the face itself.
  const biased=new WeakMap()
  function reliefDepth(base){
    if(!biased.has(base)){
      const material=base.clone()
      material.defines=base.defines
      material.onBeforeCompile=shader=>{
        bind(shader)
        shader.fragmentShader=shader.fragmentShader.replace('packDepthToRGBA( fragCoordZ )',
          'packDepthToRGBA(min(1.,fragCoordZ+min(.00035,.8*fwidth(fragCoordZ))))')
      }
      base.addEventListener('dispose',()=>material.dispose())
      biased.set(base,material)
    }
    return biased.get(base)
  }
  const cutouts=new WeakMap(),single=new WeakMap(),instanced=new WeakMap()
  // Rigid workshop boxes have a single quad per face. Limit their colour
  // draw to three quads and restore the shared index for shadow passes.
  function boxFaces(){
    this.geometry.drawRange.count=18
  }
  function allFaces(){
    this.geometry.drawRange.count=Infinity
  }
  // Only a tile wholly inside the street atlas can omit the farmland
  // shader. Keep the excavation cuts on every tile touching either cellar.
  const central=new WeakMap(),theatre=world(...theatreCentre)
  const tileBounds=new T.Box3()
  function centralPaving(o){
    if(mobile||!o.userData.groundLevels)return false
    const {min,max}=tileBounds.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)
    const x=Math.max(Math.abs(min.x),Math.abs(max.x))
    const z=Math.max(Math.abs(min.z),Math.abs(max.z))
    if(x*x+z*z>279**2)return false
    const outside=([a,b],r)=>a+r<min.x||a-r>max.x||b+r<min.z||b-r>max.z
    return outside(churchBase,40)&&outside(theatre,17)
  }
  function shade(o){
    if(!o.isMesh||o.name==='Sky'||o.name==='Rain')return
    if(o.material.userData.transmit)o.castShadow=false
    const skin=o.material.defines?.CROWD&&o.material.onBeforeCompile
    if(o.userData.level){
      // Three retains one current program per material. Merged and
      // instanced reliefs share paint, but need different vertex inputs.
      const fixed=o.isInstancedMesh?instanced:centralPaving(o)?central:single
      const original=o.material
      if(!fixed.has(original)){
        const material=original.clone()
        material.defines={...original.defines,LEVEL:1}
        // The mesh already carries every terrain sample. Leave the extra
        // texture unit free for the OS plates on 16-sampler devices.
        if(original.name==='Oxford ground'){
          material.defines.GROUND=1
          material.defaultAttributeValues={uv:[0,0]}
        }
        if(fixed===central)material.defines.CENTRAL_PAVING=1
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
        if(o.material.defines?.CANOPY&&o.material.defines.LANDSCAPE_V2){
          leafDepth.onBeforeCompile=shader=>{bind(shader);canopyMap(shader)}
        }else leafDepth.onBeforeCompile=bind
        cutouts.set(o.material,leafDepth)
        o.material.addEventListener('dispose',()=>leafDepth.dispose())
      }
      o.customDepthMaterial=cutouts.get(o.material)
    }else{
      const base=o.userData.level?levelDepth:depth
      o.customDepthMaterial=o.userData.relief?reliefDepth(base):base
    }
    if(o.material.defines?.BOX&&!o.material.defines.PROFILE&&o.geometry.type!=='Spandrel'&&o.userData.level&&o.userData.levels){
      o.onBeforeRender=boxFaces
      o.onAfterRender=allFaces
      o.userData.rigidBox=true
    }
    // Shared shader callbacks must not retain an entire district through
    // the last mesh that happened to use a material.
    const material=o.material,instancedPaving=material.defines?.PAVING&&o.isInstancedMesh
    // Streamed stands can arrive after the weather has changed. Hide
    // the leaf material in both the colour and shadow passes.
    if(material.defines?.DECIDUOUS&&!air.snow.deciduous.has(material)){
      air.snow.deciduous.add(material)
      material.visible=!air.snow.value
      material.addEventListener('dispose',()=>air.snow.deciduous.delete(material))
    }
    material.onBeforeCompile=shader=>{
      bind(shader)
      if(skin)skin(shader)
      shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>','')
      if(material.isMeshBasicMaterial||material.defines?.CANOPY){
        Object.assign(shader.uniforms,air)
        // Painted signs use unlit canvas textures. Keep actual lamp globes luminous.
        const paint=material.isMeshBasicMaterial&&material.map?'outgoingLight*=.15-.11*night+.95*skyLight;':''
        shader.fragmentShader='varying vec3 site;uniform vec3 skyLight;\n'+aerialField+filmShader+
          shader.fragmentShader.replace('#include <opaque_fragment>',paint+display)
        if(material.isMeshBasicMaterial)return
      }
      sunShadows(shader)
      if(material.defines?.JOINERY){
        shader.vertexShader='attribute vec2 sectionOffset;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          vec2 span=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
          transformed.xy+=sectionOffset*(1./span-1./vec2(1.2,1.8));
        `)
      }
      if(material.defines?.DOOR){
        // Paint tints the timber only. Brass, ironwork and glazing keep
        // their own finish while moving with the leaf in the same draw.
        shader.vertexShader=shader.vertexShader.replace('#include <color_vertex>', `
          vColor=color.r<0.?abs(color):color*instanceColor;
          doorGlass=color.g<0.?1.:0.;
        `)
      }
      if(material.defines?.CANOPY){
        if(material.defines.LANDSCAPE_V2)canopyMap(shader)
        shader.uniforms.windTime=air.windTime
        shader.uniforms.wetness=air.wetness
        shader.uniforms.storm=air.storm
        snowCover(shader,air.snow,true)
        shader.fragmentShader=shader.fragmentShader
          .replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;',`
            #ifdef LEAF_BLADE
              normal *= faceDirection;
            #endif
          `))
          .replace('#include <lights_fragment_end>',`
            #include <lights_fragment_end>
            #ifdef LEAF_BLADE
              float underside=max(0.,-inverseTransformDirection(normal,viewMatrix).y);
              vec3 reflected=mix(vec3(1.),vec3(.83,.86,1.09),underside);
              reflectedLight.directDiffuse*=reflected*blade.r;
              reflectedLight.indirectDiffuse*=reflected*(.59*blade.r+.14*blade.g);
            #endif
            #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHTS > 0 && NUM_DIR_LIGHT_SHADOWS > 0
              // The crown normal points away from the tree centre on
              // both faces. Keep the backlit fringe continuous in a pan.
              vec3 eye=normalize(vViewPosition);
              float side=2.*smoothstep(-.19,.19,dot(normal,eye))-1.;
              vec3 beam=directionalLights[0].direction;
              float back=max(0.,-side*dot(beam,normal))*(1.-snow);
              float range=1.-smoothstep(65.,115.,length(vViewPosition));
              if(back*range>0.){
                float forward=max(0.,dot(-eye,beam));
                float scatter=.21+.6*forward*forward*forward*forward;
                #ifdef LEAF_BLADE
                  scatter=(.24+.65*forward*forward*forward*forward)*blade.g;
                #endif
                reflectedLight.directDiffuse*=1.-back*range*.68;
                reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color
                  *vec3(1.04,1.,.59)*(back*range*scatter*sunlightAt(vec3(0.))*RECIPROCAL_PI);
              }
            #endif
          `)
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
      if(instancedPaving){
        // Inverse transpose of the sheared bed, up to a uniform scale.
        shader.vertexShader=shader.vertexShader.replace('#include <defaultnormal_vertex>',`
          mat3 m=mat3(instanceMatrix);
          vec3 transformedNormal=normalMatrix*(cross(m[1],m[2])*objectNormal.x+
            cross(m[2],m[0])*objectNormal.y+cross(m[0],m[1])*objectNormal.z);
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
          mat3 basis=mat3(instanceMatrix);
          ${wallVertex}
          #if defined(BOX) && defined(LEVEL) && !defined(PROFILE)
            // Cross the two tangents so this also works for sheared paving.
            vec3 axis=mat3(modelViewMatrix)*cross(basis*normal.zxy,basis*normal.yzx);
            bool opposite=dot(axis,(modelViewMatrix*instanceMatrix[3]).xyz)>0.;
            if(opposite)objectNormal=-objectNormal;
          #endif
        `).replace('#include <begin_vertex>',`
          #include <begin_vertex>
          #if defined(BOX) && defined(LEVEL) && !defined(PROFILE)
            // Rotate 180 degrees to preserve winding and the face diagonal.
            if(opposite)transformed*=normal.y>.5?vec3(1.,-1.,-1.):vec3(-1.,1.,-1.);
          #endif
          #if defined(BOX) || NUM_DIR_LIGHT_SHADOWS == 2
            // Derive the bevel in the frame of the selected face.
            vec3 u=abs(objectNormal.x)>.5?vec3(0.,0.,1.):vec3(1.,0.,0.);
            vec3 v=cross(objectNormal,u);
            vec2 span=vec2(length(basis*u),length(basis*v));
            panel=vec4(vec2(dot(transformed,u),dot(transformed,v))*span,.5*span);
          #endif
          #if NUM_DIR_LIGHT_SHADOWS == 2
            float thickness=min(min(span.x,span.y),length(basis*objectNormal));
            along=vec4(normalize(mat3(modelViewMatrix)*basis*u),min(.032,.21*thickness));
          #endif
        `)
      }
      if(material.defines?.MASONRY&&material.map){
        // The exposed Minster Hall oolite has its own lichen and bedding.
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
        if(material.defines.SURVEY_GRID)gridShader(shader)
        // The workshop crop uses full XYZ positions on both devices.
        else if(mobile&&!preview)shader.vertexShader='attribute vec2 groundXZ;\n'+shader.vertexShader
          .replace('#include <begin_vertex>','vec3 transformed=vec3(groundXZ.x,position.x,groundXZ.y);')
        shader.uniforms.landCover=cover
        shader.uniforms.groundPlan=groundPlan
        shader.uniforms.planting=planting
        shader.uniforms.roadStone={value:stone}
        const cuts=material.defines.CENTRAL_PAVING?'':cellarCut+cryptCut
        shader.fragmentShader=coverShader+'uniform highp sampler2DArray roadStone; uniform sampler2D landCover;\n'+shader.fragmentShader.replace('#include <color_fragment>',cuts+groundShader)
      }
      // Broken cloud attenuates the direct beam, leaving the diffuse
      // skylight in shade and the reflections in glass intact.
      shader.fragmentShader=surface+shader.fragmentShader
        .replace('#include <clipping_planes_fragment>',survey)
        .replace('#include <lights_fragment_end>',`
          #include <lights_fragment_end>
          reflectedLight.directDiffuse*=cloudLight*movingShade(site,axis);
          reflectedLight.indirectDiffuse*=skyExposure(normal);
          #if defined(STREET_FIELD) && !defined(AUDITORIUM)
            vec3 beam=diffuseColor.rgb*sunColor*(sunlight*.95493)*cloudLight*(1.-.89*shelterLight.x);
            reflectedLight.indirectDiffuse=streetIrradiance(survey,axis,normal*mat3(viewMatrix),
              reflectedLight.indirectDiffuse,beam,snow,skylineUV,vaultBlock);
          #endif
          #ifdef GROUND
            if(all(greaterThan(roadUV,vec2(0)))&&all(lessThan(roadUV,vec2(1))))
              vaultBlock=max(vaultBlock,.52*(1.-paving.a)*(1.-treatment.a));
          #endif
          reflectedLight.indirectDiffuse*=localExposure*(1.-vaultBlock);
        `)
        .replace('#include <normal_fragment_maps>',relief)
        .replace('#include <opaque_fragment>',finish)
      if(material.defines?.CROWD){
        shader.vertexShader='varying vec3 tailoring;\n'+shader.vertexShader.replace('#include <beginnormal_vertex>',`
          #include <beginnormal_vertex>
          tailoring=vec3(position.x+.63*position.z,position.y,binding.w);
        `)
        shader.fragmentShader='varying vec3 tailoring;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          int dye=int(tailoring.z+.5);
          bool plantFibre=dye==15||dye==16||dye==26;
          bool wool=dye==3||dye==4||dye==5||dye==14||dye==21||dye==23||dye==28;
          bool hair=dye==2||dye==7||dye==8;
          if(wool||plantFibre||hair){
            float spread=max(length(dFdx(tailoring.xy)),length(dFdy(tailoring.xy)));
            float fleck=mottled(tailoring.xy*166.)-.5;
            float weave=mottled(tailoring.xy*vec2(29.,17.))-.5;
            diffuseColor.rgb*=1.+.27*fleck*(1.-smoothstep(.0015,.008,spread))
              +.125*weave*(1.-smoothstep(.014,.044,spread));
            if(!hair)diffuseColor.rgb*=1.-surfaceWater*(.09+.11*(1.-smoothstep(.12,.39,tailoring.y)));
          }
        `).replace('#include <lights_fragment_end>',`
          #include <lights_fragment_end>
          // Work on the Lambert terms so all highlights retain the same
          // cloud, lamp and moving sun occlusion as the garment.
          vec3 personEye=normalize(cameraPosition-site);
          float rim=pow(1.-clamp(dot(axis,personEye),0.,1.),5.);
          float facing=clamp(dot(axis,normalize(personEye+sunDir)),0.,1.);
          float wrap=1.-clamp(dot(axis,sunDir),0.,1.);
          if(dye==1){
            vec3 scatter=vec3(1.2,.68,.39)*wrap;
            reflectedLight.indirectDiffuse*=1.+.21*scatter;
            reflectedLight.directDiffuse*=1.+.23*scatter*wrap+.07*pow(facing,11.);
          }else{
            bool brass=dye==22||dye==25;
            bool ribbon=dye==10||dye==18||dye==19;
            float shine=brass?.68:dye==24?.29:ribbon?.15:hair?.17:.012;
            float focus=brass?42.:dye==24?15.:ribbon?25.:hair?12.:5.;
            float nap=hair?.26:plantFibre||ribbon?.059:.114;
            reflectedLight.directDiffuse*=1.+shine*pow(facing,focus)+rim*nap;
            reflectedLight.indirectDiffuse*=1.+rim*nap;
          }
        `)
      }
      if(!material.defines?.ACTOR&&!material.defines?.AUDITORIUM)snowCover(shader,air.snow)
      if(material.name==='Oxford ground')surveyShader(shader)
    }
  }
  // Streamed districts upload their painted surfaces before becoming
  // visible. Do the same for the initial street. A turn above the roofs
  // can expose every wall painting and ceiling texture in one draw.
  scene.traverse(mesh=>{
    shade(mesh)
    const material=mesh.material
    if(!nativeBuildings&&material?.isMeshBasicMaterial&&material.map?.isDataTexture)renderer.initTexture(material.map)
  })
  if(initial?.programs)for(const sample of initial.programs)shade(sample)
  const shadows=lampShadows(scene,air,lights.lamps,renderer,lights.prismatic)
  const surfaces=mobile&&!nativeBuildings&&renderer.extensions.has('EXT_color_buffer_float')
    ?surfacePass(renderer,scene,air,{surface,relief,finish,terrainShader,atlas}):null
  function* extend(group,lighting){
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
      if(!nativeBuildings&&map?.isTexture&&map.image?.width)maps.add(map)
    }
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
  return {shadows,surfaces,deposits,extend,refreshGround:refresh,coverReady:cover.value.ready}
}
