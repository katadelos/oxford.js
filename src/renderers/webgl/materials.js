import {churchBase,cryptCut} from '../../colleges/stPeterPlan.js'
import {reflectionField} from '../../lighting/reflections.js'
import {transportShader} from '../../lighting/transport.js'
import {windowSeed,roomShader} from '../../lighting/interior.js'
import {surfacePass} from './surfaces.js'
import {wallVertex,wallSurface,wallFinish} from '../../lighting/masonry.js'
import {roadLayer} from '../../lighting/grain.js'
import {grainShader,exposedFinish} from '../../lighting/surfaceDetail.js'
import {profile} from '../../engine/profile.js'
import {preview} from '../../core/inspection.js'
import {world} from '../../survey/southRoads.js'
import {centre as theatreCentre,cellarCut} from '../../university/sheldonianPlan.js'
import {cloudField,aerialField} from '../../lighting/skyFields.js'
import {filmShader} from '../../lighting/vision.js'
import {sunShadows} from '../../lighting/sun.js'
import {snowCover} from '../../lighting/snow.js'
import {lampShadows} from './lampShadows.js'
import {lightingShader} from './lampShader.js'
import {pendantShader} from '../../lighting/pendants.js'
import {surveyShader,mapOpacity} from '../../lighting/surveyShader.js'
import {groundPlan,planting,coverShader} from '../../landscape/cover.js'
import {windShader} from '../../landscape/wind.js'
import {groundShader,atlasUV} from '../../landscape/ground.js'
import * as T from 'three'

import {terrain,townTerrain,terrainShader,gridShader,surfaceHeight} from '../../landscape/terrain.js'

export function materials(scene,air,renderer,atlas,cover,initial){
  if(import.meta.prebuilt&&!profile.compact){
    const table=new T.DataTexture(initial.courses,256,272,T.RGBAFormat,T.FloatType)
    table.needsUpdate=true
    air.courses={value:table}
  }
  const edges=`
    #ifdef BOX
      varying float vWall;
      varying float boardPhase;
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
    #ifdef FINISH
      varying vec2 vCutUV;
    #endif
    #ifdef GROUND
      varying float wheelLoad;
    #endif
    #if defined(PAVING) || defined(QUARRY_FLOOR)
      varying vec2 vPaving;
    #endif
    #ifdef DOOR
      varying float doorFinish,boardPhase;
      varying vec4 panel;
    #endif
    #ifdef PANE
      varying vec3 vPane;
      varying vec2 vRoom;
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
    #ifdef PLANT_RANGE
      attribute vec2 plantRange;
      flat out float plantCover;
    #endif
    #ifdef PANE_GRID
      attribute vec2 paneGrid;
    #endif
    #ifdef FIXTURES
      attribute float fixture;
      varying float vFixture;
    #endif
    #if !defined(LEVEL) || defined(PANE) || defined(BOX)
      ${terrainShader}
    #endif
    #if defined(PANE) || defined(BOX)
      ${windowSeed}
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
    #ifdef PLANT_RANGE
      // Dither at the root's range, so the whole stem keeps its shape.
      float rootDistance=distance(instanceMatrix[3].xyz,cameraPosition);
      plantCover=1.-smoothstep(.68*plantRange.y,plantRange.y,rootDistance);
      if(plantRange.x>0.)plantCover=-min(plantCover,smoothstep(.68*plantRange.x,plantRange.x,rootDistance));
    #endif
    #ifdef FINISH
      #ifdef BOX
        // Deal is extruded in X. The full-width tongue, hollow and
        // creased edges share the same grain across the board in Z.
        vCutUV=transformed.xz*vec2(length(basis[0]),length(basis[2]))+vec2(1.49,.69)*boardPhase;
      #else
        vCutUV=uv;
      #endif
    #endif
    #ifdef GROUND
      site.y-=uv.x*smoothstep(78.,128.,distance(site.xz,cameraPosition.xz));
      wheelLoad=uv.y;
    #endif
    #if defined(PAVING) || defined(QUARRY_FLOOR)
      vPaving=uv;
    #endif
    #ifdef PANE
      vec2 aperture=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
      vec3 centre=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz;
      float chamber=0.;
      #ifdef FIXTURES
        chamber=floor(fixture*.5);
      #endif
      vec3 layoutRoom=roomChoice(centre,aperture,uv.x<0.,aperture*transformed.xy,chamber);
      #ifdef FIXTURES
        if(fixture>2.*chamber)layoutRoom.z+=sign(layoutRoom.z)*.5;
      #endif
      vPane=vec3(uv,layoutRoom.z);
      vRoom=layoutRoom.xy;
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
      #ifdef PANE
        vFixture-=2.*chamber;
      #endif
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
    uniform vec4 skids[61];
    // Test height as well as plan, to keep rubber on the correct bridge deck.
    float tyreInk(vec3 p){
      if(any(lessThan(p.xz,skids[0].xy))||any(greaterThan(p.xz,skids[0].zw)))return 0.;
      float ink=0.;
      for(int i=1;i<49;i+=2){
        vec4 a=skids[i],b=skids[i+1];
        if(a.w==0.)break;
        vec3 d=p-a.xyz;
        if(abs(d.y)>.13)continue;
        float along=abs(dot(d.xz,b.xy))-b.z;
        float across=abs(abs(dot(d.xz,vec2(-b.y,b.x)))-abs(b.w));
        float tread=1.-smoothstep(.024,.052,across);
        if(b.w<0.&&across<.26){
          float splash=fract(dot(floor(p.xz*52.),vec2(.75487,.56984)));
          tread=max(tread,(1.-smoothstep(.055,.26,across))*(.14+.48*smoothstep(.71,.98,splash)));
        }
        tread*=1.-smoothstep(.012,.082,along);
        ink=max(ink,a.w*tread*(1.-smoothstep(.065,.13,abs(d.y))));
      }
      return ink;
    }
    uniform vec3 skyLight,sunDir,zenith;
    ${aerialField}
    ${filmShader}
    ${edges}
    ${preview?'uniform int studyPass;':''}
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
    ${roomShader}
    ${reflectionField}
    ${wallSurface}
    ${import.meta.prebuilt&&!profile.compact?`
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
    #ifdef RESOLVE
      int encodedSurface=axes.w==4096.?8<<8:axes.w>=2304.?int(axes.w):axes.w>1.?int(axes.w)-1:0;
    #elif defined(PAVING)
      const int encodedSurface=8<<8;
    #elif defined(STATIC_RECORDS)
      int encodedSurface=surfaceCode;
    #elif defined(FINISH)
      int encodedSurface=FINISH<<8;
    #elif defined(DOOR)
      int encodedSurface=int(doorFinish+.5)<<8;
    #else
      const int encodedSurface=0;
    #endif
    int localBake=encodedSurface&255;
    int materialTag=encodedSurface>>8;
    // Absolute elevation keeps the courses level across sloping pavements.
    vec2 uvM=surfaceUV(site,axis,face,survey.y,materialTag);
    #ifdef RESOLVE
      if(colour.a>1.&&face.y<.23)uvM.x=facet.x+facet.z;
      if(roofCover(materialTag)&&facet.y<=-2.){
        float fraction=-2.-facet.y;
        uvM=vec2(facet.x+facet.z,round(site.y/length(axis.xz)-fraction)+fraction);
      }
    #endif
    float distanceFade=1.-smoothstep(15.,75.,length(vViewPosition));
    float weather=1.,relief=0.;
    #ifdef RESOLVE
      vec2 apertureTexel=fwidth(uvM);
      vec2 texel=colour.a==.5?apertureTexel:span.xy;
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
    #if defined(BOX) || defined(DOOR)
      vec2 panelWidth=fwidth(panel.xy);
    #endif
    #ifdef BOX
      if(axis.y>.92&&survey.y<.42)weather*=flagShade(panel,panelWidth);
    #endif
    #ifdef GROUND
      relief+=roadHeight+.009*thatch;
      normal=normalize(normal-mat3(viewMatrix)*vec3(groundSlope.x,0.,groundSlope.y));
    #elif defined(MASONRY) && !defined(BOND)
      relief-=.006*joints.a;
    #endif
    float intrinsicUptake=.62,polish=0.;
    ${wallFinish}
    #if defined(BOX) || defined(RESOLVE)
      // Keep the same substrate on a return or soffit without
      // growing wall courses across it, even under a low roof.
      if(!masonry&&fabric>.5&&materialTag==0)
        materialTag=fabric==2.?11:fabric==3.?10:fabric==4.?12:fabric==5.?13:fabric==1.25?14:9;
    #endif
    vec3 skylineUV=vec3(0.);
    float vaultBlock;
    vec3 returned;
    vec2 shelterLight=overhead(site,axis,length(vViewPosition),snow,vaultBlock,returned);
    vec3 localExposure=(1.-shelterLight.y*vec3(.30,.20,.36))*(1.+.62*returned/(1.-vaultBlock));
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
    float lampGloss=materialTag==5?.83:materialTag==3?.44:materialTag==6||materialTag==15?.32:0.;
    #if defined(CROWD) || defined(SADDLERY)
      if(dye==22||dye==25)lampGloss=.83;
      if(dye==24||dye==32||dye==37)lampGloss=.26+.14*surfaceWater;
      if(dye==30)lampGloss=.58+.14*surfaceWater;
      if(dye==34)lampGloss=.73;
      if(hair)lampGloss=.14+.24*surfaceWater;
    #endif
    if(materialTag==23||materialTag==24){
      // Broad fibre response across the nap, a tighter waxed hide at grazing incidence.
      float rim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      bool cloth=materialTag==24;
      outgoingLight+=outgoingLight*(cloth?.23:.13)*rim*rim;
      lampGloss=cloth?.085:.34;
    }
    if(materialTag==27){
      float back=max(0.,-dot(axis,sunDir));
      outgoingLight+=diffuseColor.rgb*sunColor*(sunlight*.092*back*(1.-vaultBlock)*cloudLight);
    }
    if(pendants[0].w>0.)
      outgoingLight+=pendantLight(vViewPosition,normal)*diffuseColor.rgb*RECIPROCAL_PI;
    #if NUM_DIR_LIGHT_SHADOWS == 2 && (defined(BOX) || defined(MASONRY))
      vec3 dxNormal=dFdx(normal),dyNormal=dFdy(normal);
      float spread=min(.85,.32*(dot(dxNormal,dxNormal)+dot(dyNormal,dyNormal)));
      polish*=1.-spread;
    #endif
    if(polish>0.){
      // A narrow sky reflection catches the edges of varnished rails,
      // worn flagstones and the cleavage planes on slate.
      vec3 eye=normalize(vViewPosition);
      float glint=1.-clamp(dot(normal,eye),0.,1.);
      vec3 ray=reflect(-eye,normal)*mat3(viewMatrix);
      float sky=smoothstep(-.26,.7,ray.y)*(1.-vaultBlock);
      float sheen=(.004+.092*glint*glint*glint)*polish;
      if(materialTag==20||materialTag==21||materialTag==25||materialTag==26||materialTag==28){
        // Polished radiator and curved coach panels retain the moving
        // street reflection. Only the brass colours the reflected ray.
        lampGloss=materialTag==20?.83:materialTag==26?.65:.57;
        vec3 f0=materialTag==20?vec3(.86,.61,.28):vec3(.046);
        vec3 fresnel=mix(f0,vec3(1.),pow(glint,5.));
        vec3 env=mix(.12*skyLight,reflectedSky(site,ray,polish),smoothstep(-.13,.22,ray.y)*(1.-vaultBlock));
        bool varnish=materialTag==25||materialTag==28;
        env=streetImage(env,site,axis,ray,polish,materialTag==20?.044:varnish?.245:.078,cloudLight);
        if(varnish)fresnel*=mix(.72,.38,glint);
        outgoingLight=mix(outgoingLight,env,fresnel*polish);
      }else if(materialTag==3||materialTag==5||materialTag==6||materialTag==15){
        bool brass=materialTag==5;
        vec3 metal=brass?vec3(.78,.53,.22):vec3(.19,.18,.17);
        vec3 environment=mix(.18*skyLight,reflectedSky(site,ray,polish),sky);
        environment=streetImage(environment,site,outward,ray,polish,brass?.11:.23,cloudLight);
        outgoingLight=mix(outgoingLight,environment,metal*(.48*polish+sheen));
      }else outgoingLight+=skyLight*sheen*sky*smoothstep(.17,.62,polish);
    }
    float roomPower=1.;
    #if defined(SHOP_PLATE) || defined(USE_COLOR) && !defined(MASONRY) && !defined(GROWTH) && !defined(AUDITORIUM)
      float came=0.;
      #ifndef OPAQUE_RECORDS
      #if defined(RESOLVE)
        bool glazed=colour.a==.5;
        vec3 pane=glazed||colour.a==.75?facet.xyz:vec3(0.,0.,.125);
      #elif defined(PANE)
        bool glazed=true;
        vec3 pane=vPane;
      #elif defined(BOX)
        bool glazed=false;
        vec3 pane=vec3(panel.xy,boardPhase);
      #else
        bool glazed=false;
        vec3 pane=vec3(0.,0.,.125);
      #endif
      #ifdef SHOP_PLATE
        bool shopGlass=true;
      #elif defined(DOOR)
        bool shopGlass=doorFinish<.5;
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
        lampGloss=1.;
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
        // Only the sash has a registered rectangular pane grid. A
        // traced medallion or lozenge must stay continuous across it.
        vec2 tilt=glazed?vec2(cut,fract(cut*13.73))-.5:vec2(0.);
        vec2 q=uvM+vec2(cut*7.,pane.z*31.);
        float draw=mottled(q*vec2(9.,1.15))-.5;
        float bow=mottled(q*vec2(2.7,2.1))-.5;
        vec2 wave=vec2(draw+.54*bow,bow);
        float clarity=distanceFade*(1.-smoothstep(.036,.105,max(texel.x,texel.y)));
        vec2 slope=(wave*vec2(.038,.024)+tilt*.044)*(glazed?1.:leaded?.68:.14)*clarity;
        vec3 glassNormal=normalize(outward+vec3(along.x*slope.x,slope.y,along.y*slope.x));
        // Two surfaces and a short path through plate or drawn sheet.
        // Use the same estimated thicknesses as the native glass pass.
        float cosine=clamp(dot(eye,glassNormal),0.,1.);
        float insideCos=sqrt(1.-(1.-cosine*cosine)/(1.52*1.52));
        float surface=glassReturn(cosine,insideCos);
        float path=(shopGlass?.00635:.0026)/insideCos;
        vec3 filterLight=exp(-path*vec3(4.3,1.25,3.6));
        vec3 internal=surface*filterLight;
        vec3 transmission=(1.-surface)*(1.-surface)*filterLight/(1.-internal*internal);
        vec3 reflectance=surface+internal*transmission;
        vec3 shift=(cosine*glassNormal-eye)*(path/1.52);
        vec3 ray=reflect(-eye,glassNormal);
        float sky=smoothstep(-.08,.06,ray.y);
        #ifdef STREET_FIELD
          sky*=1.-skylineMask(skylineUV,ray,survey.y,.09+.15*(1.-clarity));
        #endif
        sky*=1.-vaultBlock;
        vec3 openSky=reflectedSky(site,ray,clarity);
        vec3 reflected=mix(skyLight*vec3(.21,.18,.15)*(1.-vaultBlock),openSky,sky);
        reflected+=sunColor*sunlight*cloudLight*sky*pow(max(dot(ray,sunDir),0.),180.);
        reflected=streetImage(reflected,site+shift,outward,ray,clarity,shopGlass?.0022:.006,cloudLight);
        // Thin vertical wash marks break up the reflected sky. Keep
        // the foreground display and the lights behind the glass clear.
        vec2 trail=vec2(.93,.103);
        vec2 dust=surfaceSample(uvM*trail,texel*trail).rg;
        reflected*=1.+clarity*(.27*dust.r+.12*dust.g);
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
          float lost=1.-dot(transmission,vec3(.2126,.7152,.0722));
          #ifdef SHOP_PLATE
            // The displays have real stock behind the plate.
            outgoingLight=reflected*reflectance/lost;
            diffuseColor.a=min(1.,lost*glassStrength);
          #else
            // Most doors open on an unmodelled room. The glass needs a
            // dark interior even when the leaf swings away from its jamb.
            outgoingLight=mix(outgoingLight*.14,reflected*reflectance/lost,clamp(lost*glassStrength,0.,1.));
          #endif
        }else{
          vec3 inside=vec3(.022,.021,.018);
          if(clarity>.01&&angle>.015){
            vec3 dir=vec3(-dot(eye.xz,along),-eye.y,max(.04,angle));
            #ifdef RESOLVE
              vec2 origin=glazed?span.xy:pane.xy;
            #elif defined(PANE)
              vec2 origin=vRoom;
            #elif defined(BOX)
              vec2 origin=panel.xy;
            #else
              vec2 origin=vec2(0.);
            #endif
            vec3 decor=interior(origin+vec2(dot(shift.xz,along),shift.y),dir,pane.z,max(texel.x,texel.y));
            inside=mix(inside,decor*(.08+.24*skyLight),clarity);
            roomPower=mix(1.,.09+2.85*decor.r,clarity*(1.-came));
          }
          // Unlit rooms borrow skylight. Lamp and reflection stay separate.
          inside*=min(vec3(1.),4.*skyLight);
          roomPower*=dot(transmission,vec3(.2126,.7152,.0722));
          vec3 interiorLight=inside*(1.-.55*vaultBlock)+.14*outgoingLight;
          outgoingLight=mix(interiorLight,interiorLight*transmission+reflected*reflectance,glassStrength);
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
    if(!actor&&axis.y>.7)weather*=1.-tyreInk(site);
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
      #if defined(GROWTH) || defined(TREE)
        // Grass and bark hold rain, but never the continuous sheet of
        // reflected sky that forms in the hollows of a metalled road.
        wet=0.;
        pool=0.;
      #elif defined(GROUND) || defined(EARTH_BANK) || defined(STOCK_YARD)
        wet*=groundWet.x;
        pool+=groundWet.y;
      #else
        if(wet>0.)pool+=.54*surfaceSample(site.xz*.33,texel*.33).r;
      #endif
      float shelter=float((localBake>>3)&3)/3.;
      float runoff=float((localBake>>6)&1);
      float moisture=surfaceWater*clamp(1.-.86*max(shelter,shelterLight.x)+.32*runoff,0.,1.);
      float sheet=smoothstep(.28,.63,pool)*smoothstep(.12,.69,moisture);
      // Exposed, raised stones dry before the depressions beside them.
      moisture*=1.-(1.-surfaceWater)*.55*(1.-sheet);
      outgoingLight*=1.-(.1+.34*intrinsicUptake)*moisture;
      lampGloss=max(lampGloss,wet*moisture*(.11+.53*sheet));
      if(wet>.01){
        vec3 eye=normalize(vViewPosition)*mat3(viewMatrix);
        float water=wet*moisture*(.14+.86*sheet);
        #ifdef GROUND
          // A shallow puddle levels off before covering the whole
          // footprint. Its area still weights the Fresnel return below.
          vec2 limits=mix(vec2(.14,.78),vec2(.18,.46),smoothstep(.56,.93,groundWet.x));
          float continuous=smoothstep(limits.x,limits.y,water);
        #else
          float continuous=smoothstep(.14,.78,water);
        #endif
        vec3 waterNormal=mix(normal*mat3(viewMatrix),vec3(0.,1.,0.),.955*continuous);
        float footprint=max(texel.x,texel.y);
        if(continuous>.15&&wetness>0.&&footprint<.06){
          vec2 rings=rainRing(site.xz*2.1,windTime);
          waterNormal+=.022*wetness*continuous*(1.-smoothstep(.013,.06,footprint))*vec3(rings.x,0.,rings.y);
        }
        vec3 filmNormal=normalize(waterNormal);
        float grazing=pow(1.-clamp(dot(eye,filmNormal),0.,1.),5.);
        vec3 ray=reflect(-eye,filmNormal);
        float clarity=continuous*distanceFade*smoothstep(.003,.014,continuous*(.021+.979*grazing));
        float sky=smoothstep(-.23,.26,ray.y)*(1.-vaultBlock)*(1.-.34*shelterLight.y);
        #ifdef STREET_FIELD
          sky*=1.-skylineMask(skylineUV,ray,survey.y,.29-.18*clarity);
        #endif
        vec3 wetSky=mix(skyLight*.13,reflectedSky(site,ray,clarity),sky);
        wetSky=streetImage(wetSky,site,filmNormal,ray,clarity,mix(.115,.016,continuous),cloudLight);
        outgoingLight=mix(outgoingLight,wetSky,water*(.021+.979*grazing));
      }
    }
    if(!indoors&&skids[49].w>0.&&distanceFade>0.){
      outgoingLight+=roadLamps(site,inverseTransformDirection(normal,viewMatrix),diffuseColor.rgb)
        *photometric*(1.-smoothstep(48.,62.,length(vViewPosition)));
    }
    if(dusk>0.){
      if(survey.y<36.){
        vec3 spill=streetLight(site,inverseTransformDirection(normal,viewMatrix),diffuseColor.rgb,lampGloss);
        if(indoors)spill=spill/(1.+2.4*spill.r);
        outgoingLight+=dusk*spill*weather;
      }
      #ifdef FIXTURES
        if(vFixture<0. && vFixture>=-1.5){
          outgoingLight+=burner(vFixture)*photometric*dusk;
        }else if(vFixture>0. && face.y<.15){
          outgoingLight+=roomRadiance(vFixture,false)*photometric*dusk*roomPower;
        }
      #endif
    }
    #if defined(USE_COLOR) && !defined(MASONRY) && !defined(GROWTH) && !defined(AUDITORIUM)
      outgoingLight=mix(outgoingLight,vec3(.027,.024,.02)*skyLight,came);
    #endif
    #ifdef FIXTURES
      if(vFixture< -2.5){
        float facing=max(0.,dot(normal,normalize(vViewPosition)));
        outgoingLight=vec3(1.,.746,.39)*(.84+48.*dusk*photometric)*(.66+.34*facing);
      }else if(vFixture< -1.5)outgoingLight+=(.36+.62*dusk)*shimmer(windTime);
    #endif
    ${preview?`
      if(studyPass==1)outgoingLight=diffuseColor.rgb;
      if(studyPass==2)outgoingLight=.5+.5*inverseTransformDirection(normal,viewMatrix);
      if(studyPass==3)outgoingLight=vec3(1.-clamp(polish,0.,1.));
      #ifndef RESOLVE
        if(studyPass==4)outgoingLight=reflectedLight.directDiffuse;
        if(studyPass==5)outgoingLight=reflectedLight.indirectDiffuse;
      #else
        if(studyPass==4)outgoingLight=direct*diffuseColor.rgb*RECIPROCAL_PI;
        if(studyPass==5)outgoingLight=sky*diffuseColor.rgb*RECIPROCAL_PI;
      #endif
      if(studyPass==7)outgoingLight=dusk*streetLight(site,inverseTransformDirection(normal,viewMatrix),diffuseColor.rgb,lampGloss);
      if(studyPass!=0){
        gl_FragColor=vec4(outgoingLight,1.);
        return;
      }`:''}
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
  const cutouts=new WeakMap()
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
  const theatre=world(...theatreCentre)
  const tileBounds=new T.Box3()
  function centralPaving(o){
    if(profile.compact||!o.userData.groundLevels)return false
    const {min,max}=tileBounds.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)
    const x=Math.max(Math.abs(min.x),Math.abs(max.x))
    const z=Math.max(Math.abs(min.z),Math.abs(max.z))
    if(x*x+z*z>279**2)return false
    const outside=([a,b],r)=>a+r<min.x||a-r>max.x||b+r<min.z||b-r>max.z
    return outside(churchBase,40)&&outside(theatre,17)
  }
  function shade(o,skin){
    if(o.material.name==='Oxford ground')o.material.customProgramCacheKey=()=>'street atlas'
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
    if(o.userData.rigidBox){
      o.onBeforeRender=boxFaces
      o.onAfterRender=allFaces
    }
    // Shared shader callbacks must not retain an entire district through
    // the last mesh that happened to use a material.
    const material=o.material,instancedPaving=material.defines?.PAVING&&o.isInstancedMesh
    material.onBeforeCompile=shader=>{
      bind(shader)
      if(material.userData.finish)shader.uniforms.cutFinish={value:material.userData.finish}
      if(skin)skin(shader)
      if(material.defines?.PLANT_RANGE){
        shader.fragmentShader='flat in float plantCover;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`
          #include <alphatest_fragment>
          if(abs(plantCover)<1.){
            float threshold=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
            if(plantCover<0.?threshold<1.+plantCover:threshold>=plantCover)discard;
          }
        `)
      }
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
          doorFinish=color.g<0.?0.:color.r>=0.?1.:abs(color.r)>.2?5.:3.;
          vec2 leafSpan=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
          panel=vec4((position.xy-.5)*leafSpan,.5*leafSpan);
          boardPhase=.95*fract(dot((modelMatrix*instanceMatrix[3]).xyz,vec3(.731,.293,.857)));
        `)
      }
      if(material.defines?.CANOPY){
        if(material.defines.LANDSCAPE_V2)canopyMap(shader)
        shader.uniforms.windTime=air.windTime
        shader.uniforms.wetness=air.wetness
        shader.uniforms.storm=air.storm
        snowCover(shader,air.snow,true)
        shader.fragmentShader='uniform float wetness;\n'+shader.fragmentShader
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
              reflected*=1.-.11*wetness;
              reflectedLight.directDiffuse*=reflected*blade.r;
              reflectedLight.indirectDiffuse*=reflected*(.59*blade.r+.14*blade.g);
            #else
              reflectedLight.directDiffuse*=1.-.11*wetness;
              reflectedLight.indirectDiffuse*=1.-.11*wetness;
            #endif
            #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHTS > 0 && NUM_DIR_LIGHT_SHADOWS > 0
              // The crown normal points away from the tree centre on
              // both faces. Keep the backlit fringe continuous in a pan.
              vec3 eye=normalize(vViewPosition);
              float side=2.*smoothstep(-.19,.19,dot(normal,eye))-1.;
              vec3 beam=directionalLights[0].direction;
              #ifdef LEAF_BLADE
                float polish=blade.b*(.64+.36*wetness);
                float gloss=pow(max(0.,dot(reflect(-beam,normal),eye)),9.+66.*polish);
                float glint=polish*.089*gloss*max(0.,dot(normal,beam));
                reflectedLight.directDiffuse+=directionalLights[0].color*
                  (glint*(1.-.75*underside)*sunlightAt(vec3(0.))*RECIPROCAL_PI);
              #endif
              float back=max(0.,-side*dot(beam,normal))*(1.-snow);
              float range=1.-smoothstep(65.,115.,length(vViewPosition));
              if(back*range>0.){
                float forward=max(0.,dot(-eye,beam));
                float scatter=.21+.6*forward*forward*forward*forward;
                #ifdef LEAF_BLADE
                  scatter=(.24+.65*forward*forward*forward*forward)*blade.g;
                #elif defined(LANDSCAPE_V2) && defined(USE_MAP)
                  float fringe=1.-smoothstep(.42,.96,sampledDiffuseColor.a);
                  scatter*=1.+.27*fringe*(1.-smoothstep(42.,94.,length(vViewPosition)));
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
            #ifdef PROFILE
              // A stock section can have a very different depth and
              // height. Transform its bevels by the inverse transpose.
              vec3 transformedNormal=normalMatrix*(basis*(objectNormal/
                max(vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2])),vec3(1e-12))));
            #else
              vec3 transformedNormal=normalMatrix*(mat3(instanceMatrix)*objectNormal);
            #endif
            #ifdef FLIP_SIDED
              transformedNormal=-transformedNormal;
            #endif
          `)
          .replace('#include <beginnormal_vertex>',`
          #include <beginnormal_vertex>
          mat3 basis=mat3(instanceMatrix);
          #ifdef BOX
            boardPhase=.95*fract(dot((modelMatrix*instanceMatrix[3]).xyz,vec3(.731,.293,.857)));
          #endif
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
            #ifdef BOX
              // A legacy glass box has the same local origin as a sash.
              // Orient both axes from the street, including the back face.
              if(vWall==-.25){
                panel.xy*=sign(objectNormal.z-objectNormal.x);
                vec3 layoutRoom=roomChoice((modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz,span,false,panel.xy,0.);
                #ifdef FIXTURES
                  if(fixture>0.)layoutRoom.z+=sign(layoutRoom.z)*.5;
                #endif
                panel.xy=layoutRoom.xy;
                boardPhase=layoutRoom.z;
              }
            #endif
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
        else if(profile.compact&&!preview)shader.vertexShader='attribute vec2 groundXZ;\n'+shader.vertexShader
          .replace('#include <begin_vertex>','vec3 transformed=vec3(groundXZ.x,position.x,groundXZ.y);')
        shader.uniforms.landCover=cover
        shader.uniforms.groundPlan=groundPlan
        shader.uniforms.planting=planting
        const cuts=material.defines.CENTRAL_PAVING?'':cellarCut+cryptCut
        shader.fragmentShader=coverShader+`
          const float roadScale=${profile.compact?'1.':'.5'},roadLayer=${roadLayer}.;
          uniform sampler2D landCover;
        `+shader.fragmentShader.replace('#include <color_fragment>',cuts+groundShader)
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
            vec3 hemisphere=reflectedLight.indirectDiffuse;
            vec3 beam=diffuseColor.rgb*sunColor*(sunlight*.95493)*cloudLight*(1.-.89*shelterLight.x);
            reflectedLight.indirectDiffuse=streetIrradiance(survey,axis,normal*mat3(viewMatrix),
              reflectedLight.indirectDiffuse,beam,snow,skylineUV,vaultBlock);
          #endif
          #ifdef GROUND
            if(all(greaterThan(roadUV,vec2(0)))&&all(lessThan(roadUV,vec2(1))))
              vaultBlock=max(vaultBlock,.52*(1.-paving.a)*(1.-treatment.a));
          #endif
          reflectedLight.indirectDiffuse*=localExposure*(1.-vaultBlock);
          #if defined(STREET_FIELD) && !defined(AUDITORIUM)
            reflectedLight.indirectDiffuse=nearIrradiance(site,axis,normal*mat3(viewMatrix),length(vViewPosition),
              reflectedLight.indirectDiffuse,hemisphere,diffuseColor.rgb*sunColor*(sunlight*.95493)*cloudLight);
          #endif
          reflectedLight.indirectDiffuse*=movingAmbient(site,axis);
        `)
        .replace('#include <normal_fragment_maps>',relief)
        .replace('#include <opaque_fragment>',finish)
      if(material.defines?.CROWD||material.defines?.SADDLERY){
        const fibres='varying vec3 tailoring;\n#ifdef SADDLERY\nvarying vec3 coatFlow;\n#endif\n'
        shader.vertexShader=fibres+(skin?'':'attribute vec4 binding;\n')+shader.vertexShader.replace('#include <beginnormal_vertex>',`
          #include <beginnormal_vertex>
          tailoring=vec3(position.x+.63*position.z,position.y,binding.w);
          #ifdef CROWD
            float draft=max(0.,texelFetch(wardrobe,ivec2(binding.w,cycle.w),0).a-1.);
            if(draft>0.)tailoring.x=dot(uv,vec2(256.,1.))/32768.;
            tailoring.z+=64.*draft;
          #endif
          #ifdef SADDLERY
            #ifdef USE_INSTANCING
              coatFlow=normalize(instanceMatrix[0].xyz);
            #else
              coatFlow=normalize(modelMatrix[0].xyz);
            #endif
          #endif
        `)
        shader.fragmentShader=fibres+shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          int swatch=int(tailoring.z+.5),dye=swatch%64,draft=swatch/64;
          // Extra wardrobe layers share the existing paint, hair, metal
          // and leather finishes. Keep their visibility masks independent.
          if(dye==48)dye=30;
          if(dye==49||dye==51)dye=2;
          if(dye==50)dye=25;
          if(dye==60)dye=24;
          bool plantFibre=dye==15||dye==16||dye==26;
          bool wool=dye==3||dye==4||dye==5||dye==14||dye==21||dye==23||dye==28||dye==31||dye>=38;
          bool hair=dye==2||dye==7||dye==8||dye==33;
          float spread=max(length(dFdx(tailoring.xy)),length(dFdy(tailoring.xy)));
          if(draft>0){
            // Eight-end drafts shared with the native portrait pass.
            float repeat=float[5](.022,.064,.015,.031,.032)[draft-1];
            vec2 p=fract(tailoring.xy/repeat)*8.;
            uvec2 yarn=uvec2(p);
            vec2 band=1.-smoothstep(vec2(.1),vec2(.92),abs(p-4.));
            vec3 yarnTint=vec3(0.);
            if(draft==1)yarnTint=vec3(.39,.38,.32)*(band.x-.125);
            if(draft==2)yarnTint=vec3(.44,.36,.26)*(band.x+band.y-.25)-
              vec3(.17,.15,.12)*((yarn.x<4u)==(yarn.y<4u)?1.:-1.);
            if(draft==3||draft==5){
              uvec2 twill=uvec2(0x99663cc3u),silk=uvec2(0x81422418u,0x18244281u);
              uint pick=(draft==5?silk:twill)[yarn.y>>2u];
              float light=float((pick>>(8u*(yarn.y&3u)+yarn.x))&1u);
              yarnTint=draft==5?vec3(.43,.36,.28)*(light-.25):vec3(.31)*(light-.5);
            }
            if(draft==4)yarnTint=vec3(.42,.41,.36)*(float((0x71u>>yarn.x)&1u)-.5);
            diffuseColor.rgb*=1.+yarnTint*(1.-smoothstep(.044,.235,spread/repeat));
          }
          if(dye==1){
            float flush=(mottled(tailoring.xy*vec2(61.,83.))-.5)*(1.-smoothstep(.004,.017,spread));
            float pore=(mottled(tailoring.xy*473.)-.5)*(1.-smoothstep(.0007,.0024,spread));
            diffuseColor.rgb*=1.+vec3(.077,-.067,-.11)*flush+.092*pore;
          }else if(wool||plantFibre||hair){
            vec2 thread=tailoring.xy*(dye==33?vec2(.32,1.):hair?vec2(1.6,.31):vec2(1.));
            float fleck=mottled(thread*166.)-.5;
            float weave=mottled(thread*vec2(29.,17.))-.5;
            diffuseColor.rgb*=1.+.34*fleck*(1.-smoothstep(.0015,.008,spread))
              +.18*weave*(1.-smoothstep(.014,.044,spread));
            if(!hair&&dye!=31)diffuseColor.rgb*=1.-surfaceWater*(.09+.11*(1.-smoothstep(.12,.39,tailoring.y)));
          }
        `).replace('#include <lights_fragment_end>',`
          #include <lights_fragment_end>
          // Work on the Lambert terms so all highlights retain the same
          // cloud, lamp and moving sun occlusion as the garment.
          vec3 personEye=normalize(cameraPosition-site);
          float rim=pow(1.-clamp(dot(axis,personEye),0.,1.),5.);
          vec3 halfRay=normalize(personEye+sunDir);
          float facing=clamp(dot(axis,halfRay),0.,1.);
          float wrap=1.-clamp(dot(axis,sunDir),0.,1.);
          if(dye==1){
            vec3 scatter=vec3(1.2,.68,.39)*wrap;
            reflectedLight.indirectDiffuse*=1.+.13*scatter+.057*rim;
            reflectedLight.directDiffuse*=1.+.23*scatter*wrap+.07*pow(facing,15.);
          }else if(dye>=34&&dye<=36){
            float shine=dye==34?.73:dye==35?.11:.048;
            float focus=dye==34?140.:dye==35?38.:19.;
            float sky=smoothstep(-.08,.24,reflect(-personEye,axis).y);
            vec3 glint=shine/max(vec3(.024),diffuseColor.rgb);
            reflectedLight.indirectDiffuse*=1.+glint*(.08+.84*rim)*sky;
            reflectedLight.directDiffuse*=1.+glint*pow(facing,focus);
          }else if(hair){
            vec3 flow=vec3(0.,-1.,0.);
            #ifdef SADDLERY
              if(dye==33)flow=vec3(coatFlow.x,-.32,coatFlow.z);
            #endif
            vec3 strand=flow-dot(flow,axis)*axis;
            float tilt=dot(halfRay,strand);
            float sheen=pow(max(0.,1.-tilt*tilt/max(.04,dot(strand,strand))),12.)*facing*facing;
            float wetCoat=1.-surfaceWater*(dye==33?.18:.13);
            reflectedLight.indirectDiffuse*=wetCoat+.24*rim;
            reflectedLight.directDiffuse*=wetCoat+sheen*(dye==33?.48:.36)+surfaceWater*.19*sheen*sheen;
          }else if(dye==24||dye==25||dye==22||dye==30||dye==32||dye==37){
            bool brass=dye==22||dye==25;
            float wet=surfaceWater*clamp(.66+.39*axis.y,0.,1.);
            bool leather=dye==24;
            float dull=leather||dye==37?.067:.116;
            float strength=(brass?.64:dye==30?.26:dull)+wet*.143;
            float focus=(brass?88.:dye==30?63.:19.)+wet*24.;
            float sky=.035+.27*smoothstep(-.14,.32,reflect(-personEye,axis).y);
            if(leather||dye==37){
              float pores=mottled(tailoring.xy*(leather?vec2(308.,255.):vec2(28.,149.)))-.5;
              float grain=1.-.11*wet+.24*pores*(1.-smoothstep(.0015,.009,spread));
              reflectedLight.indirectDiffuse*=grain;
              reflectedLight.directDiffuse*=grain;
            }
            vec3 polish=mix(vec3(.65),sqrt(diffuseColor.rgb),brass?.91:.32)/max(vec3(.024),diffuseColor.rgb);
            reflectedLight.indirectDiffuse*=1.+polish*(rim+.074+wet*.047)*sky;
            reflectedLight.directDiffuse*=1.+polish*strength*pow(facing,focus);
          }else{
            bool ribbon=dye==10||dye==18||dye==19;
            float shine=ribbon?.15:.012;
            float focus=ribbon?25.:5.;
            float nap=dye==31?.34:plantFibre||ribbon?.059:.114;
            reflectedLight.directDiffuse*=1.+shine*pow(facing,focus)+rim*nap;
            reflectedLight.indirectDiffuse*=1.+rim*nap;
          }
        `)
      }
      if(!material.defines?.ACTOR&&!material.defines?.AUDITORIUM)snowCover(shader,air.snow)
      if(material.name==='Oxford ground')surveyShader(shader)
    }
  }
  return {
    shade,centralPaving,
    lampPass(pools){return lampShadows(scene,air,pools,renderer)},
    surfaces(){
      return profile.compact&&renderer.extensions.has('EXT_color_buffer_float')
        ?surfacePass(renderer,scene,air,{surface,relief,finish,terrainShader,atlas}):null
    }
  }
}
