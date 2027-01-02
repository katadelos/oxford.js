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

export const scanShader=`
  ${fabricConstants()}
  uniform highp sampler2DArray mineral;
  // In the combined pass adjacent pixels can belong to different objects.
  // Use the footprint recorded on the original face for all three scales.
  vec4 surfaceSample(vec2 uv,vec2 footprint){
    return textureGrad(mineral,vec3(uv,0.),vec2(footprint.x,0.),vec2(0.,footprint.y))-.5;
  }
  vec4 cutGrad(vec2 uv,vec2 dx,vec2 dy,vec3 layer){
    vec4 data=textureGrad(mineral,vec3(uv*layer.xy,layer.z),dx*layer.xy,dy*layer.xy);
    return (data-128./255.)*vec4(1.,1.,2.,2.);
  }
  vec4 cutSample(vec2 uv,vec2 width,vec3 layer){
    return cutGrad(uv,vec2(width.x,0.),vec2(0.,width.y),layer);
  }
  vec4 finishSample(vec2 uv,vec2 width,vec3 layer){
    vec2 w=width*layer.xy;
    float fade=1.-smoothstep(.012,.027,max(w.x,w.y));
    if(fade<=0.)return vec4(0.);
    int slot=int(layer.z)-1;
    // Periodic 16 pixel gutters on the half-width colour and roughness
    // swatches. Supply unwrapped derivatives across a repeat boundary.
    vec2 st=.5*vec2(slot&1,(slot>>1)&1)+.015625+.46875*fract(uv*layer.xy);
    w*=.46875;
    vec4 pigment=textureGrad(mineral,vec3(st,float(pigmentBase+(slot>>2))),vec2(w.x,0.),vec2(0.,w.y));
    return (pigment-128./255.)*fade;
  }
`

export const grainShader=`
  ${scanShader}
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
`

// Trim and paving are cut to size by the model. Give these a continuous
// grain without drawing a second set of joints through the mouldings.
export const exposedFinish=`
  #ifdef GROUND
    polish=clamp(1.-groundRough,.02,.79);
    intrinsicUptake=groundUptake;
  #elif defined(EARTH_BANK) || defined(STOCK_YARD)
    // On raised quicksets the brown centre shelters fallen leaves.
    // In the pens it is the rail shadows and gates that collect mud.
    vec2 groundWidth=fwidth(site.xz);
    #ifdef EARTH_BANK
      float bedCover=smoothstep(-.013,.022,diffuseColor.r-diffuseColor.g);
      vec3 firstBed=layerTurf,secondBed=layerLitter;
      float runoffFilm=.07;
    #else
      float bedCover=1.-smoothstep(.101,.259,diffuseColor.g);
      vec3 firstBed=layerGravel,secondBed=layerSoil;
      float runoffFilm=.68;
    #endif
    vec4 fieldCut=mix(cutSample(site.xz,groundWidth,firstBed),cutSample(site.xz,groundWidth,secondBed),bedCover);
    vec4 fieldFace=mix(finishSample(site.xz,groundWidth,firstBed),finishSample(site.xz,groundWidth,secondBed),bedCover);
    float gaps=smoothstep(.03,.25,-fieldCut.g);
    vec2 groundWet=vec2(runoffFilm,-.62+.23*bedCover+.17*gaps);
    diffuseColor.rgb*=max(vec3(.24),1.+fieldCut.r+.74*fieldFace.rgb-.28*gaps);
    vec3 bedSlope=mat3(viewMatrix)*vec3(fieldCut.b,0.,fieldCut.a);
    normal=normalize(normal-(bedSlope-normal*dot(normal,bedSlope))*.87);
    polish=clamp(.112-.69*fieldFace.a,.02,.33);
    intrinsicUptake=.78+.11*bedCover;
  #elif defined(QUARRY_FLOOR)
    exterior=false;
    vec2 blur=max(vec2(.002),.57*fwidth(vPaving));
    float firing=grain(floor(vPaving))-.5;
    vec2 edge=.5-abs(fract(vPaving)-.5);
    vec2 batch=site.xz+vec2(1.83,-.74)*firing;
    vec4 clayFace=cutSample(batch,texel,layerClay);
    vec4 fired=finishSample(batch,texel,layerClay);
    // 305 mm quarry, about 5 mm of pointing. Scuffs stop at the arris.
    float gap=.008+.004*smoothstep(.14,.37,-clayFace.g);
    vec2 joint=smoothstep(-blur,blur,edge+gap)-smoothstep(-blur,blur,edge-gap);
    float fade=1.-smoothstep(.24,.74,max(blur.x,blur.y));
    float seam=fade*max(joint.x,joint.y);
    // The shoe reaches the high points. Ochre fines stay in the
    // pores of the clay and along the shoulders beside the pointing.
    vec4 scuff=surfaceSample(site.xz*vec2(2.3,.91),texel*vec2(2.3,.91));
    // Leave only a narrow matt rim. The burnished path carries on
    // across the joints instead of starting again in each tile.
    vec2 sweep=vec2(.69,.22);
    float track=surfaceSample(site.xz*sweep,texel*sweep).g;
    float tread=smoothstep(.014,.068,min(edge.x,edge.y)+.033*scuff.g);
    float rubbed=tread*fade*smoothstep(-.19,.29,track+.44*scuff.r+.31*clayFace.g);
    float pores=smoothstep(.056,.29,-clayFace.g-.36*clayFace.r);
    vec3 kiln=vec3(.22,.29,.34)*firing*fade+fired.rgb+1.44*clayFace.r;
    diffuseColor.rgb*=max(vec3(.35),1.+kiln+.091*scuff.r+.05*rubbed-.17*pores-vec3(.05,.09,.125)*(1.-tread));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.141,.103,.078),seam);
    relief=-.002*seam-.0006*rubbed;
    normal=normalize(normal-mat3(viewMatrix)*vec3(clayFace.b,0.,clayFace.a)*(1.19-.7*rubbed)*fade*(1.-seam));
    polish=clamp(.23-.15*seam+.235*rubbed-.13*pores-.92*fired.a,.05,.62);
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
    #if defined(FINISH) && !defined(RESOLVE)
      if((materialTag>=17&&materialTag<=19)||materialTag==28||materialTag==29){
        board=vec3(vCutUV,0.);
        boardWidth=fwidth(vCutUV);
      }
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
          vec3 layer=lead?layerLead:clay?layerClay:stone?layerRubble:layerSlate;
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
          vec2 tileUV=local+vec2(tone,lift);
          vec4 leaf=cutSample(tileUV,width,layer);
          vec4 pigment=finishSample(tileUV,width,layer);
          float value=1.+shown*(.78*leaf.r+.14*leaf.g+(lead?.13:stone?.59:.39)*tone);
          value*=1.-.58*seam.x-.41*seam.y+.21*visible.y*lip;
          value+=visible.x*roll*(local.x<.1?.25:-.22);
          diffuseColor.rgb*=max(vec3(0.),value+shown*(.71*pigment.rgb+vec3(.109,0.,-.087)*tone)-reach*vec3(.72,.41,.83)*lichen);
          intrinsicUptake=dry.y;
          polish=shown*clamp(1.-dry.x-pigment.a-.16*tone+.09*leaf.g-.12*joint.y,0.,1.);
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
        vec3 layer=clay?layerClay:layerPaving;
        vec2 bed=uvM+.11*slab;
        vec4 rock=cutSample(bed,texel,layer);
        vec4 stoneFace=finishSample(bed,texel,layer);
        vec2 edge=min(slab,1.-slab);
        float rim=1.-smoothstep(.005,.036,min(edge.x,edge.y)+.013*rock.g);
        float pit=smoothstep(.08,.33,-rock.g-.21*rock.r);
        float tread=smoothstep(-.14,.23,wash.g+.21*rock.g-.54*rim)*(1.-pit);
        float trap=max(rim,.61*pit);
        float stain=surfaceWear*smoothstep(.04,.33,-wash.r+.17*trap-.27*rock.g);
        vec3 colour=1.+distanceFade*(.86*(stoneFace.rgb+rock.r)+.13*wash.r+.069*tread-.13*trap-vec3(.17,.15,.13)*stain);
        diffuseColor.rgb*=max(colour,vec3(.31));
        normal=normalize(normal-mat3(viewMatrix)*vec3(rock.b,0.,rock.a)*distanceFade*(.84-.43*tread));
        intrinsicUptake=.54+.27*trap-.12*tread;
        polish=distanceFade*clamp((clay?.31:.22)-.72*stoneFace.a+.21*tread-.11*trap,.02,.75);
      }else if(materialTag==27){
        vec2 st=face.y>.7?site.xz:face.x>face.z?site.zy:site.xy;
        vec2 w=face.y>.7?footprintM.xz:face.x>face.z?footprintM.zy:footprintM.xy;
        float detail=1.-smoothstep(.001,.009,max(w.x,w.y));
        vec4 pits=surfaceSample(st*4.7,w*4.7);
        vec3 slope=face.y>.7?vec3(pits.b,0.,pits.a):face.x>face.z?vec3(0.,pits.a,pits.b):vec3(pits.ba,0.);
        normal=normalize(normal-mat3(viewMatrix)*slope*.12*detail);
        diffuseColor.rgb*=1.+.12*detail*pits.r;
        intrinsicUptake=.043;
        polish=distanceFade*(.24-.12*detail*pits.g);
      }else if(materialTag==29){
        float width=max(boardWidth.x,boardWidth.y);
        vec4 fibre=surfaceSample(board.xy*5.,boardWidth*5.);
        float radius=length(board.xy)+.002*fibre.r;
        float rings=sin(radius*1450.+1.6*sin(radius*104.));
        float detail=1.-smoothstep(.0006,.003,width);
        diffuseColor.rgb*=1.-distanceFade*(.085+.14*fibre.r+.099*detail*rings);
        intrinsicUptake=.67;
        polish=.13*distanceFade;
      }else if(materialTag==21){
        intrinsicUptake=.04;
        polish=distanceFade*.87;
      }else if((materialTag==1||materialTag==2||materialTag==25||materialTag==28||(materialTag>=17&&materialTag<=19))&&board.z>=0.){
        bool painted=materialTag==1||materialTag==17;
        vec4 dry=painted?dryPaint:dryTimber;
        bool varnish=materialTag==25||materialTag==28;
        vec3 wood=painted||varnish?layerOak:layerPlank;
        vec4 split=cutSample(board.xy,boardWidth,wood);
        // Long cuts carry the colour, knots and gloss. Keep only the
        // fine torn fibres of the shorter saw cut along the same grain.
        if(!painted&&max(boardWidth.x,boardWidth.y)<.012){
          float fine=1.-smoothstep(.002,.012,max(boardWidth.x,boardWidth.y));
          split+=fine*vec4(0.,.15,.48,.48)*cutSample(board.xy,boardWidth,layerTimber);
        }
        vec4 finish=finishSample(board.xy,boardWidth,painted?layerPaint:wood);
        vec4 coat=painted?cutSample(board.xy,boardWidth,layerPaint):split;
        float loss=smoothstep(.16,.39,-split.r+.35*split.g);
        float contact=.36*(1.-smoothstep(.1,.94,survey.y))+.37*runoff;
        float wear=surfaceWear*board.z*(.27+.62*loss+contact);
        // The coat follows the open grain. Its own height and finish
        // break first along the wet bottom edge and on exposed arrises.
        vec3 tone=(painted?.41:.9)*split.r+.12*split.g+.63*finish.rgb;
        if(painted)tone+=.48*coat.r+.09*coat.g;
        diffuseColor.rgb*=max(vec3(.24),1.+distanceFade*(tone-.14*board.z-.12*wear));
        if(painted)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.26,.144,.074),clamp(distanceFade*wear*loss*.48,0.,1.));
        intrinsicUptake=mix(dry.y,dryTimber.y,clamp(wear*loss,0.,1.));
        vec2 rise=(varnish?.23:1.)*dry.z*(painted?.45*split.ba+.55*coat.ba:split.ba);
        vec3 tx=-dFdx(vViewPosition),ty=-dFdy(vViewPosition);
        vec3 u=cross(ty,normal),v=cross(normal,tx);
        float area=dot(tx,u);
        vec3 grad=(dot(rise,dFdx(board.xy))*u+dot(rise,dFdy(board.xy))*v)*sign(area)/max(abs(area),1e-9);
        normal=normalize(normal-distanceFade*grad*inversesqrt(1.+3.*dot(grad,grad)));
        relief+=distanceFade*(.00063*split.g-.0012*board.z);
        polish=distanceFade*clamp(1.-dry.x-finish.a+.08*split.g-.13*wear,0.,1.);
      }else if(materialTag!=0){
        bool timber=materialTag==1||materialTag==2||materialTag==25;
        bool metal=materialTag==3||materialTag==5||materialTag==6||materialTag==15;
        bool stone=materialTag==9||materialTag==10||materialTag==14;
        vec4 dry=dryAshlar;
        vec3 layer=layerStone;
        if(materialTag==10){dry=dryRubble;layer=layerRubble;}
        if(materialTag==12){dry=dryRender;layer=layerPlaster;}
        if(materialTag==7||materialTag==11){dry=dryBrick;layer=materialTag==7?layerClay:layerBrick;}
        if(materialTag==4||materialTag==22){dry=drySlate;layer=layerSlate;}
        if(materialTag==13){dry=dryFlint;layer=layerFlint;}
        if(timber){dry=materialTag==1?dryPaint:dryTimber;layer=materialTag==1?layerPaint:layerOak;}
        if(metal){dry=materialTag==5?dryBrass:materialTag==3?dryIron:dryLead;layer=materialTag==6||materialTag==15?layerLead:layerMetal;}
        if(materialTag==5)layer=layerBrushed;
        if(materialTag==20){dry=dryBuffed;layer=layerBrushed;}
        if(materialTag==23){dry=dryLeather;layer=layerLeather;}
        if(materialTag==24){dry=dryLinen;layer=layerLinen;}
        if(materialTag==26){dry=dryCeramic;layer=layerCeramic;}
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
        // The dominant plane carries the lower frequency hue and gloss.
        vec2 uv=timber?site.yx:site.xy,spanM=timber?w.yx:w.xy;
        if(blend.x>max(blend.y,blend.z)){uv=timber?site.yz:site.zy;spanM=timber?w.yz:w.zy;}
        else if(blend.y>blend.z){uv=site.xz;spanM=w.xz;}
        vec4 pigment=finishSample(uv,spanM,layer);
        vec3 gradient=timber?vec3(z.a+y.b,x.b+z.b,x.a+y.a):vec3(z.b+y.b,x.a+z.a,x.b+y.a);
        float worn=surfaceWear*distanceFade;
        float foot=1.-smoothstep(.04,.88,survey.y);
        float lip=max(float((localBake>>3)&3)/3.,max(0.,-axis.y));
        float water=clamp(.71*foot+.67*runoff,0.,1.);
        float exposure=water*dry.y+.48*lip;
        float holes=smoothstep(.08,.37,-cut.g);
        float age=worn*dry.w*exposure*(.47+.53*holes);
        float strength=materialTag==1?.47:.81;
        diffuseColor.rgb*=max(vec3(.24),1.+distanceFade*strength*(cut.r+pigment.rgb)-.25*age);
        if(stone){
          vec4 bed=cutSample(vec2(.21*site.x+.173*site.z,.34*site.y),vec2(.21*w.x+.173*w.z,.34*w.y),layerStone);
          float crust=worn*(.19*lip+.043*foot+.07*runoff)*(.9-.48*bed.g);
          if(materialTag==14)crust+=worn*(.075+.16*lip)*smoothstep(-.16,.23,-bed.r-.27*cut.g);
          diffuseColor.rgb*=1.+distanceFade*(.38*bed.r+vec3(.046,.092,.173)*bed.g)-crust;
        }
        if(materialTag==3||materialTag==5){
          vec3 oxide=materialTag==3?vec3(.18,.061,.023):vec3(.056,.17,.14);
          diffuseColor.rgb=mix(diffuseColor.rgb,oxide,worn*holes*(.018+.24*water+.05*lip));
        }
        normal=normalize(normal-mat3(viewMatrix)*gradient*distanceFade*dry.z);
        intrinsicUptake=dry.y;
        polish=distanceFade*clamp(1.-dry.x-pigment.a-.11*holes+.08*cut.g-.15*age,0.,1.);
      }
      if(materialTag==25||materialTag==28){
        intrinsicUptake=.09;
        polish=.72*distanceFade+.21*polish;
      }
    }
  #endif
`
