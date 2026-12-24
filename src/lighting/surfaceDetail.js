import {fabricConstants} from './fabric.js'

// Capture and forward shading need the same metric projection before
// taking derivatives, especially on foreshortened roof slopes.
export const surfaceCoordinates=`
  vec2 surfaceUV(vec3 site,vec3 axis,vec3 face,float height){
    if(height>2.8&&axis.y>.33&&axis.y<.985){
      // Run along the eave, with rise divided by sin(pitch) up the slope.
      return vec2(dot(site.xz,vec2(axis.z,-axis.x)),site.y)/length(axis.xz);
    }
    if(face.y>.74)return site.xz;
    return vec2(dot(site.xz,normalize(vec2(axis.z,-axis.x)+vec2(.000001))),site.y);
  }
  // Integrate both edges of a narrow joint when it projects below a pixel.
  float flagShade(vec4 slab,vec2 footprint){
    vec2 d=slab.zw-abs(slab.xy);
    vec2 width=max(footprint*.52,vec2(.0005));
    vec2 edge=(1.-smoothstep(-width,.016+width,d))*min(vec2(1.),.015/width);
    return 1.-.63*max(edge.x,edge.y);
  }
`

export const grainShader=`
  ${fabricConstants()}
  ${surfaceCoordinates}
  // Oxfordshire Strategic Stone Study, pp. 5 and 9. Buff, shelly oolites
  // weather cream through golden brown. Preserve dark stone and grey
  // granite, and let the authored tint distinguish different quarries.
  float pigmentLime(vec3 tint){
    if(tint.r<=.19)return 0.;
    return smoothstep(.19,.39,tint.r)*smoothstep(.04,.14,tint.r-tint.b)
      *smoothstep(.5,.69,tint.g/tint.r)*smoothstep(.21,.38,tint.b/tint.r);
  }
  #ifdef CACHED_FINISH
    flat in float cachedLime;
    // Snow can tint the pigment before the limestone test.
    #define limestone(tint) (snow>0.?pigmentLime(tint):cachedLime)
  #else
    #define limestone(tint) pigmentLime(tint)
  #endif
  vec3 freestone(vec3 tint){
    return mix(tint,vec3(.776,.637,.419),.52);
  }
  uniform sampler2D mineral;
  // In the combined pass adjacent pixels can belong to different objects.
  // Use the footprint recorded on the original face for all three scales.
  vec4 surfaceSample(vec2 uv,vec2 footprint){
    return textureGrad(mineral,uv,vec2(footprint.x,0.),vec2(0.,footprint.y))-.5;
  }
`

// Trim and paving are cut to size by the model. Give these a continuous
// grain without drawing a second set of joints through the mouldings.
export const exposedFinish=`
  float polish=0.;
  #if (defined(USE_COLOR) || defined(BOX)) && !defined(GROWTH) && !defined(GROUND) && !defined(AUDITORIUM) && !defined(ACTOR) && !defined(PANE) && !defined(SHOP_PLATE) && !defined(USE_MAP) && !defined(TREE)
    bool opaque=exterior&&!masonry;
    #if defined(RESOLVE)
      opaque=opaque&&colour.a==1.;
    #elif defined(BOX)
      opaque=opaque&&fabric>=0.;
    #elif defined(DOOR)
      opaque=opaque&&doorGlass<.5;
    #endif
    if(opaque&&distanceFade>0.){
      vec3 tint=diffuseColor.rgb;
      bool paving=axis.y>.92&&survey.y<.42;
      bool roof=axis.y>.33&&(materialTag==4||materialTag==6||materialTag==7||
        (materialTag==0&&axis.y<.985&&survey.y>2.8&&tint.r<.32&&tint.g<.17&&tint.b<.21));
      if(roof){
        vec2 uv=uvM;
        vec2 width=max(texel,vec2(.0005));
        vec4 cleft=surfaceSample(uv*vec2(.56,1.36),width*vec2(.56,1.36));
        bool clay=materialTag==7||(materialTag==0&&tint.r>1.3*tint.g);
        // Shallow lead roofs are laid in long bays with raised rolls.
        bool lead=materialTag==6||(materialTag==0&&!clay&&axis.y>.87&&tint.g>.115&&tint.g>.95*tint.r);
        vec4 dry=lead?dryLead:clay?dryTile:drySlate;
        vec2 gauge=lead?vec2(.63,2.1):clay?vec2(.167,.115):vec2(.264,.19);
        float row=floor((uv.y+.002*cleft.r)/gauge.y);
        if(!lead)uv.x+=gauge.x*(.5*mod(row,2.)+.085*grain(vec2(row,5.)));
        vec2 tile=(uv+.002*cleft.r)/gauge;
        float tone=grain(floor(tile));
        vec2 local=fract(tile)*gauge;
        vec2 edge=min(local,gauge-local);
        vec2 blur=.001+.56*width;
        vec2 joint=(1.-smoothstep(-blur,blur,edge-vec2(.0028,.0052)))*min(vec2(1.),vec2(.005,.01)/blur);
        float lip=1.-smoothstep(.002,.008+blur.y,abs(local.y-.009));
        float visibility=distanceFade*(1.-smoothstep(.4,1.28,max(width.x/gauge.x,width.y/gauge.y)));
        float value=.98+(lead?.13:.28)*(tone-.5);
        value*=1.-.46*joint.x-.46*joint.y+.26*lip*min(1.,.009/blur.y);
        float roll=lead?1.-smoothstep(.009,.028+blur.x,edge.x):0.;
        value+=roll*(local.x<.1?.25:-.22)*min(1.,.024/blur.x);
        diffuseColor.rgb*=1.+distanceFade*(.43*cleft.r+.18*cleft.g);
        diffuseColor.rgb*=mix(vec3(1.),vec3(value)+vec3(.076,0.,-.064)*(tone-.5),visibility);
        polish=visibility*(1.-dry.x)*(.57+.39*tone);
        relief=visibility*(.008*(local.y/gauge.y-joint.y)-.004*joint.x+.002*cleft.r+.024*roll);
      }else{
        bool timber=materialTag==1||materialTag==2||
          (materialTag==0&&!paving&&tint.r<.23&&tint.g<.185&&tint.b<.19);
        vec4 dry=timber?dryTimber:paving?dryPaving:dryAshlar;
        if(materialTag==1)dry=dryPaint;
        if(materialTag==3||materialTag==5)dry=materialTag==3?dryIron:dryBrass;
        vec2 freq=timber?vec2(2.6,.16):paving?vec2(1.33,.93):vec2(.89);
        #ifdef BOX
          if(timber&&panel.z>panel.w)freq=freq.yx;
        #endif
        // On a rounded shaft the interpolated normal sweeps across the
        // entire town when used as a projection axis. Project each facet
        // onto a fixed plane so that the grain keeps its physical size.
        vec2 uv=uvM,width=texel;
        if(face.y<.74&&texel.x>max(.12,texel.y*8.)){
          uv=face.x>face.z?site.zy:site.xy;
          width.x=texel.y;
        }
        vec4 finish=surfaceSample(uv*freq,width*freq);
        vec4 worn=surfaceSample(uv*.167,width*.167);
        float textureGrain=finish.r+.47*finish.g;
        float runoff=float((localBake>>6)&1);
        float age=surfaceWear*smoothstep(.17,.45,-worn.r-.32*textureGrain+.11*runoff);
        float mark=textureGrain*(timber?.36:.47)+worn.r*(paving?.55:.29);
        float lime=paving||timber||materialTag!=0?0.:limestone(tint);
        diffuseColor.rgb=mix(tint,max(tint,freestone(tint)),lime*smoothstep(0.,.12,distanceFade));
        diffuseColor.rgb*=1.+distanceFade*(mark-vec3(.2,.19,.16)*age)*(1.-.41*lime);
        relief+=distanceFade*((paving?.006:.002)*textureGrain+.002*worn.r);
        float wornArea=distanceFade*age*dry.w*smoothstep(.06,.29,-finish.g+.16*runoff);
        if(materialTag==1)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.26,.144,.074),wornArea);
        if(materialTag==3||materialTag==5){
          vec3 oxide=materialTag==3?vec3(.18,.061,.023):vec3(.056,.17,.14);
          diffuseColor.rgb=mix(diffuseColor.rgb,oxide,wornArea);
        }
        if(timber||materialTag==3||materialTag==5)
          polish=distanceFade*clamp(1.7*(1.-dry.x)+.36*finish.r-.32*age-.28*wornArea,0.,1.);
        if(paving)polish=distanceFade*.18;
      }
    }
  #endif
`
