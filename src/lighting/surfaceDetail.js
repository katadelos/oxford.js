import {fabricConstants} from './fabric.js'

// Capture and forward shading need the same metric projection before
// taking derivatives, especially on foreshortened roof slopes.
export const surfaceCoordinates=`
  #ifdef FINISH
    uniform int cutFinish;
  #endif
  vec3 boardCoordinates(vec4 panel,vec2 width,float phase){
    bool wide=panel.z>=panel.w;
    vec2 local=wide?panel.xy:panel.yx;
    vec2 radius=wide?vec2(.008,.005):vec2(.005,.008);
    vec2 margin=panel.zw-abs(panel.xy);
    width=max(width,vec2(.0002));
    vec2 edge=(1.-smoothstep(-width,radius+width,margin))*min(vec2(1.),radius/width);
    return vec3(local+phase*vec2(1.49,.69),max(edge.x,edge.y));
  }
  bool roofCover(int tag){return tag==4||tag==6||tag==7;}
  vec2 surfaceUV(vec3 site,vec3 axis,vec3 face,float height,int tag){
    if((height>2.8||roofCover(tag))&&axis.y>.33&&axis.y<.985){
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
    return mix(tint,vec3(.776,.637,.419),.18);
  }
  uniform highp sampler2DArray mineral;
  // In the combined pass adjacent pixels can belong to different objects.
  // Use the footprint recorded on the original face for all three scales.
  vec4 surfaceSample(vec2 uv,vec2 footprint){
    return textureGrad(mineral,vec3(uv,0.),vec2(footprint.x,0.),vec2(0.,footprint.y))-.5;
  }
  vec4 cutSample(vec2 uv,vec2 width,vec3 layer){
    vec2 w=width*layer.xy;
    return textureGrad(mineral,vec3(uv*layer.xy,layer.z),vec2(w.x,0.),vec2(0.,w.y))-.5;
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
    vec4 clayFace=cutSample(site.xz+firing,texel,layerClay);
    float gap=.007+.01*smoothstep(.14,.37,-clayFace.g);
    vec2 joint=smoothstep(-blur,blur,edge+gap)-smoothstep(-blur,blur,edge-gap);
    float fade=1.-smoothstep(.24,.74,max(blur.x,blur.y));
    float seam=fade*max(joint.x,joint.y);
    float rubbed=smoothstep(.026,.29,min(edge.x,edge.y))*fade;
    diffuseColor.rgb*=1.+vec3(.28,.39,.42)*firing*fade+.14*detail.r+.28*clayFace.r+.11*clayFace.g+.084*rubbed;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.141,.103,.078),seam);
    relief=.0015*clayFace.r-.0045*seam-.0012*rubbed+.002*firing*fade;
    polish=.29-.12*seam+.24*rubbed-.08*clayFace.g;
  #elif (defined(USE_COLOR) || defined(BOX)) && !defined(GROWTH) && !defined(GROUND) && !defined(AUDITORIUM) && !defined(ACTOR) && !defined(PANE) && !defined(SHOP_PLATE) && !defined(USE_MAP) && !defined(TREE)
    bool opaque=exterior&&!masonry;
    #if defined(RESOLVE)
      opaque=opaque&&colour.a>=1.;
    #elif defined(BOX)
      opaque=opaque&&fabric>=0.;
    #elif defined(DOOR)
      opaque=opaque&&doorFinish>.5;
    #endif
    vec3 finishTint=diffuseColor.rgb;
    vec3 footprintM=abs(dFdx(site))+abs(dFdy(site));
    vec3 board=vec3(0.,0.,-1.);
    vec2 boardWidth=texel;
    #if defined(RESOLVE)
      if(facet.y>=2.)board=vec3(facet.xz,facet.y-2.);
    #elif defined(DOOR) || (defined(BOX) && !defined(PROFILE))
      board=boardCoordinates(panel,panelWidth,boardPhase);
      boardWidth=panel.z>=panel.w?panelWidth:panelWidth.yx;
    #endif
    bool reeds=materialTag==4&&finishTint.r>.21&&finishTint.b<.64*finishTint.g;
    bool roof=reeds||(axis.y>.33&&(roofCover(materialTag)||
      (materialTag==0&&axis.y<.985&&survey.y>2.8&&finishTint.r<.36&&finishTint.g<.245&&finishTint.b<.23)));
    float reach=roof?1.-smoothstep(63.,145.,length(vViewPosition)):distanceFade;
    if(opaque&&reach>0.){
      vec3 tint=finishTint;
      float runoff=float((localBake>>6)&1);
      if(roof){
        vec2 uv=uvM;
        vec2 width=max(texel,vec2(.0005));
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
          vec3 layer=lead?layerMetal:clay?layerClay:stone?layerStone:layerSlate;
          vec4 cleft=cutSample(uv,width,layer);
          uv+=(.001+.012*irregular)*cleft.rg+.037*irregular*wash.rg;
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
          vec4 leaf=cutSample(local+vec2(tone,lift),width,layer);
          float value=1.+shown*(.41*leaf.r+.18*leaf.g+(lead?.13:stone?.59:.39)*tone);
          value*=1.-.58*seam.x-.41*seam.y+.21*visible.y*lip;
          value+=visible.x*roll*(local.x<.1?.25:-.22);
          diffuseColor.rgb*=max(vec3(0.),value+shown*vec3(.109,0.,-.087)*tone-reach*vec3(.72,.41,.83)*lichen);
          intrinsicUptake=dry.y;
          polish=shown*clamp(1.-dry.x-.16*tone+.19*leaf.g-.12*joint.y,0.,1.);
          vec3 alongRoof=axis.y>=.985?vec3(1.,0.,0.):normalize(vec3(axis.z,0.,-axis.x));
          vec3 rise=cross(axis,alongRoof);
          normal=normalize(normal-mat3(viewMatrix)*(alongRoof*leaf.b+rise*leaf.a)*dry.z*shown);
          relief=shown*(lap*(1.-local.y/spanM.y)-.005*joint.x+.024*roll)-.006*seam.y;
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
        vec4 pores=cutSample(uvM+.18*slab,texel,clay?layerClay:layerStone);
        vec2 edge=min(slab,1.-slab);
        float rim=1.-smoothstep(.008,.084,min(edge.x,edge.y)+.021*pores.g);
        float tread=smoothstep(-.21,.28,wash.g+.33*bed.r-.43*rim);
        float grit=pores.r+.43*pores.g;
        float split=smoothstep(.125,.31,-bed.r-.41*grit)*(1.-.77*tread);
        float stain=surfaceWear*smoothstep(.035,.34,-wash.r+.14*rim-.38*bed.g);
        float scale=clay?.48:1.;
        vec3 colour=vec3(1.+distanceFade*(.14*wash.r+.33*grit+.096*tread-.21*rim))+
          distanceFade*(scale*(vec3(.34,.37,.43)*bed.r-.094*split)-vec3(.19,.165,.14)*stain);
        diffuseColor.rgb*=max(colour,vec3(.31));
        relief+=distanceFade*(1.-.62*tread)*(.0017*pores.r+scale*.003*bed.r-.004*rim-.0025*split);
        polish=distanceFade*((clay?.31:.21)+.26*tread-.13*split-.105*rim-.06*grit);
      }else if((materialTag==1||materialTag==2)&&board.z>=0.){
        bool painted=materialTag==1;
        vec4 dry=painted?dryPaint:dryTimber;
        vec4 split=cutSample(board.xy,boardWidth,layerTimber);
        float loss=smoothstep(.16,.39,-split.r+.35*split.g);
        float contact=.36*(1.-smoothstep(.1,.94,survey.y))+.37*runoff;
        float wear=surfaceWear*board.z*(.27+.62*loss+contact);
        float tone=(painted?.15:.68)*split.r+(painted?.046:.18)*split.g;
        diffuseColor.rgb*=1.+distanceFade*(tone-.14*board.z+.039*wear);
        if(painted)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.26,.144,.074),clamp(distanceFade*wear*loss*.48,0.,1.));
        intrinsicUptake=mix(dry.y,dryTimber.y,clamp(wear*loss,0.,1.));
        relief+=distanceFade*(.00084*split.r-.0012*board.z);
        polish=distanceFade*clamp(1.-dry.x+.13*split.g-.13*wear,0.,1.);
      }else{
        bool timber=materialTag==1||materialTag==2;
        bool metal=materialTag==3||materialTag==5||materialTag==6||materialTag==15;
        bool stone=materialTag==9||materialTag==10||materialTag==14;
        vec4 dry=dryAshlar;
        vec3 layer=layerStone;
        if(materialTag==10)dry=dryRubble;
        if(materialTag==12){dry=dryRender;layer=layerPlaster;}
        if(materialTag==7||materialTag==11){dry=dryBrick;layer=layerClay;}
        if(materialTag==4||materialTag==13){dry=materialTag==13?dryFlint:drySlate;layer=layerSlate;}
        if(timber){dry=materialTag==2?dryTimber:dryPaint;layer=layerTimber;}
        if(metal){dry=materialTag==5?dryBrass:materialTag==3?dryIron:dryLead;layer=layerMetal;}
        // Fixed projections stay registered when the interpolated normal
        // rolls under a cornice or turns through the back of a volute.
        vec3 blend=smoothstep(vec3(.23),vec3(.84),abs(axis));
        blend/=dot(blend,vec3(1.));
        vec3 w=footprintM;
        vec4 x=vec4(0.),y=vec4(0.),z=vec4(0.);
        if(blend.x>0.)x=blend.x*cutSample(timber?site.yz:site.zy,timber?w.yz:w.zy,layer);
        if(blend.y>0.)y=blend.y*cutSample(site.xz,w.xz,layer);
        if(blend.z>0.)z=blend.z*cutSample(timber?site.yx:site.xy,timber?w.yx:w.xy,layer);
        vec4 cut=x+y+z;
        vec3 gradient=timber?vec3(z.a+y.b,x.b+z.b,x.a+y.a):vec3(z.b+y.b,x.a+z.a,x.b+y.a);
        float worn=surfaceWear*distanceFade;
        float foot=1.-smoothstep(.04,.88,survey.y);
        float lip=max(float((localBake>>3)&3)/3.,max(0.,-axis.y));
        float water=clamp(.71*foot+.67*runoff,0.,1.);
        float exposure=water*dry.y+.48*lip;
        float holes=smoothstep(.08,.37,-cut.g);
        float age=worn*dry.w*exposure*(.47+.53*holes);
        diffuseColor.rgb*=1.+distanceFade*(materialTag==1||materialTag==0?.14:.36)*cut.r-.25*age;
        if(stone){
          vec4 bed=cutSample(vec2(.21*site.x+.173*site.z,.34*site.y),vec2(.21*w.x+.173*w.z,.34*w.y),layerStone);
          float crust=worn*(.14*lip+.035*foot+.055*runoff)*(.9-.48*bed.g);
          diffuseColor.rgb*=1.+distanceFade*(.38*bed.r+vec3(.046,.092,.173)*bed.g)-crust;
        }
        if(materialTag==3||materialTag==5){
          vec3 oxide=materialTag==3?vec3(.18,.061,.023):vec3(.056,.17,.14);
          diffuseColor.rgb=mix(diffuseColor.rgb,oxide,worn*holes*(.018+.24*water+.05*lip));
        }
        normal=normalize(normal-mat3(viewMatrix)*gradient*distanceFade*dry.z);
        intrinsicUptake=dry.y;
        polish=distanceFade*clamp(1.-dry.x-.11*holes+.14*cut.g-.15*age,0.,1.);
      }
    }
  #endif
`
