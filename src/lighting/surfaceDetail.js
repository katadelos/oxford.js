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
  #ifdef QUARRY_FLOOR
    exterior=false;
    vec2 blur=max(vec2(.002),.57*fwidth(vPaving));
    float firing=grain(floor(vPaving))-.5;
    vec4 detail=surfaceSample(site.xz*.72,texel*.72);
    vec2 edge=.5-abs(fract(vPaving)-.5);
    float gap=.009+.011*smoothstep(.17,.39,-detail.g);
    vec2 joint=smoothstep(-blur,blur,edge+gap)-smoothstep(-blur,blur,edge-gap);
    float fade=1.-smoothstep(.24,.74,max(blur.x,blur.y));
    float seam=fade*max(joint.x,joint.y);
    float rubbed=smoothstep(.026,.29,min(edge.x,edge.y))*fade;
    diffuseColor.rgb*=1.+vec3(.21,.32,.38)*firing*fade+.22*detail.r+.13*detail.g+.061*rubbed;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.141,.103,.078),seam);
    relief=.0017*detail.r-.004*seam-.0009*rubbed;
    polish=.29-.12*seam+.19*rubbed-.062*detail.g;
  #elif (defined(USE_COLOR) || defined(BOX)) && !defined(GROWTH) && !defined(GROUND) && !defined(AUDITORIUM) && !defined(ACTOR) && !defined(PANE) && !defined(SHOP_PLATE) && !defined(USE_MAP) && !defined(TREE)
    bool opaque=exterior&&!masonry;
    #if defined(RESOLVE)
      opaque=opaque&&colour.a==1.;
    #elif defined(BOX)
      opaque=opaque&&fabric>=0.;
    #elif defined(DOOR)
      opaque=opaque&&doorGlass<.5;
    #endif
    #ifdef ROOF_COVER
      materialTag=ROOF_COVER;
    #endif
    vec3 finishTint=diffuseColor.rgb;
    bool reeds=materialTag==4&&finishTint.r>.21&&finishTint.b<.64*finishTint.g;
    bool roof=reeds||(axis.y>.33&&(materialTag==4||materialTag==6||materialTag==7||
      (materialTag==0&&axis.y<.985&&survey.y>2.8&&finishTint.r<.36&&finishTint.g<.245&&finishTint.b<.23)));
    float reach=roof?1.-smoothstep(63.,145.,length(vViewPosition)):distanceFade;
    if(opaque&&reach>0.){
      vec3 tint=finishTint;
      bool paving=axis.y>.92&&survey.y<.42;
      if(roof){
        vec2 uv=uvM;
        vec2 width=max(texel,vec2(.0005));
        vec4 cleft=surfaceSample(uv*vec2(.56,1.36),width*vec2(.56,1.36));
        vec4 wash=surfaceSample(uv*vec2(.196,.112),width*vec2(.196,.112));
        bool clay=materialTag==7||(materialTag==0&&tint.r>1.68*tint.g);
        // Shallow lead roofs are laid in long bays with raised rolls.
        bool lead=materialTag==6||(materialTag==0&&!clay&&axis.y>.87&&tint.g>.115&&tint.g>.95*tint.r);
        if(!clay&&!lead&&tint.r>.21&&tint.b<.64*tint.g){
          float ends=1.-smoothstep(.17,.55,axis.y);
          vec2 stock=face.x>face.z?site.zy:site.xy;
          vec2 size=vec2(width.y),freq=vec2(2.84,mix(.15,2.3,ends));
          vec4 stalk=surfaceSample(stock*freq,size*freq);
          vec4 bundle=surfaceSample(stock*vec2(.69,.087),size*vec2(.69,.087));
          diffuseColor.rgb*=max(.36,1.+reach*(1.17*stalk.r+.66*bundle.r+.49*stalk.g-.19*ends));
          relief=reach*(.009*stalk.r+.016*bundle.g);
        }else{
          bool stone=!clay&&!lead&&tint.r>1.2*tint.b;
          vec4 dry=lead?dryLead:clay?dryTile:stone?vec4(.79,.46,.29,.56):drySlate;
          vec2 gauge=lead?vec2(.63,2.1):clay?vec2(.167,.115):stone?vec2(.318,.222):vec2(.264,.19);
          // Split pairs at a shared joint. The courses stay continuous
          // while the slate widths and exposed tails follow the bedding.
          float irregular=lead?0.:stone?.75:.16;
          uv+=(.002+.025*irregular)*cleft.rg+.051*irregular*wash.rg;
          float y=uv.y/gauge.y,pairY=floor(.5*y)*2.;
          float jointY=1.+irregular*.62*(grain(vec2(pairY,12.))-.5);
          bool second=y-pairY>=jointY;
          float row=pairY+float(second);
          float run=gauge.x*(1.+irregular*.63*(grain(vec2(row,7.))-.5));
          float x=uv.x/run+(lead?0.:fract(.5*row)+irregular*grain(vec2(row,5.)));
          float pairX=floor(.5*x)*2.;
          float jointX=1.+irregular*(grain(vec2(pairX,row)+.91)-.5);
          bool right=x-pairX>=jointX;
          vec2 cell=vec2(pairX+float(right),row);
          float tone=grain(cell)-.5,lift=grain(cell+37.)-.5;
          vec2 extent=vec2(run,gauge.y),cut=vec2(jointX,jointY);
          vec2 local=(vec2(x-pairX,y-pairY)-mix(vec2(0.),cut,bvec2(right,second)))*extent;
          vec2 spanM=mix(cut,2.-cut,bvec2(right,second))*extent;
          vec2 edge=min(local,spanM-local),blur=.003+.91*width;
          float lap=lead?.004:(stone?.011:clay?.007:.009)+irregular*.004*lift;
          vec2 gap=vec2(stone?.009:(clay||lead)?.004:.0055,lap);
          vec2 joint=smoothstep(-blur,blur,edge+gap)-smoothstep(-blur,blur,edge-gap);
          float lip=(1.-smoothstep(.002,lap+blur.y,abs(local.y-lap*2.3)))*min(1.,lap/blur.y);
          vec2 visible=reach*(1.-smoothstep(vec2(.4),vec2(1.13),width/gauge));
          float shown=min(visible.x,visible.y);
          float roll=lead?(1.-smoothstep(.009,.028+blur.x,edge.x))*min(1.,.024/blur.x):0.;
          vec2 seam=visible*joint;
          float lichen=surfaceWear*smoothstep(.12,.34,-wash.g-.6*cleft.r+.19*lift)*(stone?.36:.11);
          float value=1.+reach*(.52*cleft.r+.24*cleft.g+.53*wash.r)+shown*(lead?.13:stone?.59:.39)*tone;
          value*=1.-.58*seam.x-.41*seam.y+.21*visible.y*lip;
          value+=visible.x*roll*(local.x<.1?.25:-.22);
          diffuseColor.rgb*=max(vec3(0.),value+shown*vec3(.109,0.,-.087)*tone-reach*vec3(.72,.41,.83)*lichen);
          polish=shown*(1.-dry.x)*(.76+.39*tone);
          relief=shown*(lap*(1.-local.y/spanM.y)-.005*joint.x+.006*cleft.r+.024*roll)-.006*seam.y;
        }
      }else if(axis.y>.92&&(materialTag==8||(materialTag==0&&survey.y<.42))){
        // Cut and stock stones share one physical bed. Only the surveyed
        // flag meshes have a measured edge in the two spare face channels.
        vec2 slab=vec2(.5);
        #ifdef RESOLVE
          if(materialTag==8)slab=facet.xz;
        #elif defined(PAVING)
          slab=vPaving;
        #endif
        bool clay=materialTag!=8&&tint.r>1.72*tint.g&&tint.g>1.38*tint.b;
        vec4 wash=surfaceSample(uvM*.137,texel*.137);
        vec2 freq=clay?vec2(1.85):vec2(.52,1.71);
        vec4 bed=surfaceSample((uvM+.062*wash.rg)*freq,texel*freq);
        vec4 pores=surfaceSample(uvM*2.09,texel*2.09);
        vec2 edge=min(slab,1.-slab);
        float rim=1.-smoothstep(.012,.105,min(edge.x,edge.y));
        float tread=smoothstep(-.21,.28,wash.g+.33*bed.r-.34*rim);
        float grit=pores.g+.41*pores.r;
        float split=smoothstep(.125,.31,-bed.r-.41*grit)*(1.-.77*tread);
        float stain=surfaceWear*smoothstep(.035,.34,-wash.r+.14*rim-.38*bed.g);
        float scale=clay?.48:1.;
        vec3 colour=vec3(1.+distanceFade*(.16*wash.r+.28*grit+.083*tread-.16*rim))+
          distanceFade*(scale*(vec3(.34,.37,.43)*bed.r-.094*split)-vec3(.19,.165,.14)*stain);
        diffuseColor.rgb*=max(colour,vec3(.31));
        relief+=distanceFade*(1.-.62*tread)*(.002*pores.r+scale*.004*bed.r-.003*rim);
        polish=distanceFade*((clay?.31:.21)+.21*tread-.13*split-.07*rim-.06*grit);
      }else if(materialTag==2&&axis.y>.985){
        vec2 local=uvM;
        #ifdef RESOLVE
          if(facet.y==2.)local=facet.xz;
        #elif defined(BOX)
          local=panel.z>=panel.w?panel.xy:panel.yx;
        #endif
        vec4 offset=surfaceSample(uvM*.129,texel*.129);
        vec4 knot=surfaceSample(local*vec2(.61,2.7)+tint.rg*9.,texel*vec2(.61,2.7));
        vec2 fibres=vec2(.17,4.7);
        vec4 split=surfaceSample((local+vec2(0.,.019*knot.r+.007*offset.g))*fibres+tint.gb*7.,texel*fibres);
        float wear=smoothstep(-.18,.22,offset.r+.18*knot.r);
        float tone=.36*split.r+.25*split.g+.25*knot.r-.17*smoothstep(.18,.36,-knot.r);
        diffuseColor.rgb*=1.+distanceFade*(tone+.105*wear);
        relief+=distanceFade*.0017*split.r;
        polish=distanceFade*(.32+.2*wear-.086*split.g);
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
