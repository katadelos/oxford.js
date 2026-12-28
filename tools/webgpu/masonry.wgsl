// The same rolling shelter field and metric surface coordinates as lighting/masonry.js.
@group(0) @binding(22) var wallDeposits:texture_3d<f32>;
struct Fabric { tint:vec3f, normal:vec3f, roughness:f32, uptake:f32 }
fn mineral(uv:vec2f,width:vec2f)->vec4f{
  return textureSampleGrad(grain,repeatSampler,uv,vec2f(width.x,0.),vec2f(0.,width.y))-.5;
}
fn limestone(t:vec3f,seed:f32)->f32{
  if(seed>=16.){return (seed-16.)/1023.;}
  if(t.r<=.19){return 0.;}
  return smoothstep(.19,.39,t.r)*smoothstep(.04,.14,t.r-t.b)*
    smoothstep(.5,.69,t.g/t.r)*smoothstep(.21,.38,t.b/t.r);
}
fn shelter(p:vec3f,n:vec3f,u:vec3f,cloud:f32,wash:f32)->f32{
  let volume=vec3f(48.,24.,48.);
  let uv=(p+n*.109+.045*u*(cloud-.5)-view.depositBase.xyz)/volume;
  let r=abs(p.xz-view.eye.xz);
  let fade=(1.-smoothstep(14.,19.,max(r.x,r.y)))*smoothstep(0.,.08,uv.y)*(1.-smoothstep(.82,1.,uv.y));
  if(fade<=0.){return 0.;}
  let cover=textureSampleLevel(wallDeposits,repeatSampler,uv,0.).r;
  let trail=textureSampleLevel(wallDeposits,repeatSampler,uv+vec3f(0.,.0375,0.),0.).r;
  let tail=textureSampleLevel(wallDeposits,repeatSampler,uv+vec3f(0.,.078,0.),0.).r;
  let rain=textureSampleLevel(wallDeposits,repeatSampler,uv+vec3f(.225*u.x,.75,.225*u.z)/volume,0.).r;
  return fade*(cover*(1.06-.5*wash)+.18*trail*(.95-wash)+.067*tail*(.88-wash)-.25*rain*wash);
}
fn masonry(p:vec3f,n:vec3f,rgb:vec3f,kind:f32,uvM:vec2f,texel:vec2f,h:f32,d:f32,seed:f32,cover:f32,runoff:f32)->Fabric{
  let clay=kind==2.;
  let rubble=kind==3.;
  let aged=kind==1.25;
  var dry=select(select(dryAshlar,dryRubble,rubble),dryBrick,clay);
  if(kind==5.){dry=dryFlint;}
  if(kind==5.5){dry=dryRender;}
  let lime=select(0.,limestone(rgb,seed),!clay&&kind<3.5);
  var colour=mix(rgb,vec3f(.776,.637,.419),.52*lime*select(select(1.,.61,rubble),.06,aged));
  let axis=normalize(vec3f(n.x,0.,n.z));
  let u=vec3f(axis.z,0.,-axis.x);
  let up=vec3f(0.,1.,0.);
  var normal=n;
  let detail=1.-smoothstep(55.,135.,d);
  var bed=vec4f(0.);
  var rock=vec4f(0.);
  var cloud=.5;
  var streak=.5;
  var wash=.5;
  if(detail>0.){
    bed=mineral(uvM*.213,texel*.213)*detail;
    rock=mineral(uvM*.897,texel*.897)*detail;
    let run=vec2f(.73,.065);
    let drip=mineral(uvM*run,texel*run).r;
    cloud=saturate(.5+detail*(bank(uvM*.56)-.5)+.55*bed.r);
    streak=saturate(.5+detail*drip*1.7);
    wash=smoothstep(.16,.81,.48*cloud+.52*streak+.21*rock.r);
  }
  let base=1.-smoothstep(.05,1.2+1.15*cloud,h);
  // Use the baked overhang beyond the local shelter volume. Inside it
  // preserve individual sill trails without adding the same deposit twice.
  let shelteredWall=cover*(.16+.18*streak)*(1.-.55*wash);
  let deposit=max(shelteredWall,shelter(p,axis,u,cloud,wash));
  // The projected lip marks walls receiving drips. Split the flow along
  // vertical grain, keeping the exposed streak cleaner than its margins.
  let flow=runoff*smoothstep(.35,.82,streak+.18*bed.r);
  let damp=saturate((.68*base+.56*flow)*dry.y);
  var grime=.075+.18*cloud+.075*streak+.26*base;
  grime+=deposit*(.57+.57*streak+.28*bed.r+.25*rock.r);
  if(!clay){grime+=.09*(1.-smoothstep(2.,12.,h))-.12*wash;}
  var pores=.5;
  var patina=.5;
  var rough=dry.x;
  var scale=select(select(vec2f(.567,.258),vec2f(.323,.162),rubble),vec2f(.228,.076),clay);
  let fade=detail*(1.-smoothstep(.24,.91,max(texel.x/scale.x,texel.y/scale.y)));
  if(kind==5.&&fade>0.){
    let grit=.5+rock.r+.33*rock.g;
    let pt=uvM/vec2f(.178,.134)+.23*(vec2f(waviness(uvM*11.),waviness(uvM*17.))-.5)+.072*(grit-.5);
    let grid=floor(pt);
    var chip=vec2f(0.);
    var id=vec2f(0.);
    var first=9.;
    var second=9.;
    for(var j=-1;j<=1;j++){for(var i=-1;i<=1;i++){
      let q=vec2f(f32(i),f32(j));
      let cell=grid+q;
      let offset=fract(pt)-q-(.15+.7*vec2f(paneNoise(cell),paneNoise(cell+71.)));
      let dist=dot(offset,offset);
      if(dist<first){second=first;first=dist;chip=offset;id=cell;}
      else{second=min(second,dist);}
    }}
    let tone=paneNoise(id+37.);
    let sizeNoise=paneNoise(id+11.);
    let edge=min((second-first)*.55,.31+.19*sizeNoise-first);
    let blur=.012+min(.13,texel.y*2.1);
    let core=smoothstep(.052-blur,.085+blur,edge);
    let face=mix(vec3f(.81,.89,1.),vec3f(1.16,.98,.84),sizeNoise)*(.21+.72*tone*tone+.15*grit);
    let mortar=vec3f(1.42,1.34,1.19)*(.78+.45*grit);
    let rim=smoothstep(.02,.07,edge)*(1.-smoothstep(.07,.125,edge));
    let shown=fade*(1.-smoothstep(.035,.12,texel.y));
    colour*=mix(vec3f(1.),mix(mortar,face,core)*(1.-.26*rim),shown);
    rough=mix(dryRender.x,dryFlint.x,core*shown);
    dry.y=mix(dryRender.y,dryFlint.y,core*shown);
    pores=mix(.5,grit,shown);
    patina=mix(.5,tone,shown);
    let slope=chip*shown*(.21*core+.63*rim);
    normal=normalize(normal+u*slope.x+up*slope.y);
  }else if(kind==5.5&&fade>0.){
    let frequency=vec2f(2.4,6.8);
    let rotation=mat2x2f(.8,.6,-.6,.8);
    let stroke=billow(rotation*uvM*frequency+vec2f(cloud,.29*streak));
    let sand=saturate(.5+rock.r+.42*rock.g);
    let scour=smoothstep(.59,.83,.48*wash+.29*stroke.x+.23*sand);
    pores=mix(.5,sand,.67*fade);
    patina=mix(.5,stroke.x,fade);
    colour*=1.+fade*(.17*(stroke.x-.5)+.09*(sand-.5)+.15*(wash-.5)-vec3f(.21,.24,.26)*scour);
    let slope=(stroke.yz*frequency)*rotation*(.0037*fade);
    normal=normalize(normal-u*slope.x-up*slope.y);
  }else if(kind<3.5&&fade>0.){
    // Pair adjoining stones so each irregular joint has a single position on both sides.
    var uv=uvM+select(select(.006,.004,clay),.026,rubble)*bed.rg+.003*rock.rg;
    var cleave=vec4f(0.);
    var rake=vec2f(0.);
    if(rubble){
      let freq=vec2f(.41,1.62);
      cleave=mineral(uvM*freq+bed.rg*.04,texel*freq);
      let eye=normalize(view.eye.xyz-p);
      rake=vec2f(dot(u,eye),eye.y)/max(.36,dot(axis,eye));
      uv+=vec2f(.019,.009)*vec2f(rock.r,cleave.r)+vec2f(0.,.025*bed.r);
      uv+=rake*(.012*cleave.r+.006*rock.g)*(1.-smoothstep(.006,.029,max(texel.x,texel.y)));
    }
    let pairY=floor(.5*uv.y/scale.y);
    let splitY=1.+select(select(.32,.75,rubble),0.,clay)*(paneNoise(vec2f(pairY,12.))-.5);
    let secondY=select(0.,1.,uv.y/scale.y-2.*pairY>=splitY);
    let level=2.*pairY+secondY;
    if(clay&&secondY>.5){scale.x*=.5;}
    if(rubble){scale.x*=.63+.74*paneNoise(vec2f(level,4.));}
    uv.x+=select(scale.x*(.63*secondY+.74*paneNoise(vec2f(level,7.))),.058*secondY,clay);
    let pairX=floor(.5*uv.x/scale.x);
    let splitX=1.+select(select(.86,1.21,rubble),0.,clay)*(paneNoise(vec2f(pairX,level)+.31)-.5);
    let secondX=select(0.,1.,uv.x/scale.x-2.*pairX>=splitX);
    var cell=vec2f(2.*pairX+secondX,level);
    let split=vec2f(splitX,splitY);
    let side=vec2f(secondX,secondY);
    var local=uv-scale*(2.*vec2f(pairX,pairY)+side*split);
    var size=scale*mix(split,2.-split,side);
    // A short packing stone can divide a tall bed. Keep the two end
    // joints in place and give the upper stone its own grain and colour.
    if(rubble&&size.y>.153){
      let wedge=paneNoise(cell+53.);
      if(wedge<.32){
        let part=size.y*(.29+.42*wedge/.32)+.016*(local.x/size.x-.5);
        if(local.y<part){size.y=part;}
        else{
          local.y-=part;
          size.y-=part;
          cell.y+=127.;
        }
      }
    }
    let tint=paneNoise(cell+29.);
    let heat=paneNoise(cell+3.);
    patina=paneNoise(cell+17.);
    let chip=smoothstep(.135,.39,-bed.g-.54*rock.r-.48*cleave.g);
    let joint=select(select(.0031,.0045+.003*patina,rubble),.0046,clay);
    let damage=chip*select(.007,.014,rubble)*dry.w*(.54+patina+.31*damp);
    let faceSide=sign(local-.5*size);
    var border=min(local,size-local);
    if(rubble){
      let corner=max(0.,(.024+.016*heat)-border.x-border.y);
      border-=vec2f(.39*corner);
      border+=clamp(rake*faceSide*.006,vec2f(-.004),vec2f(.006));
    }
    let dist=border-joint-damage;
    let width=max(texel*.54,vec2f(.00075));
    let groove=(1.-smoothstep(-width,width,dist))*min(vec2f(1.),(joint+.5*damage)/width);
    let seam=max(groove.x,groove.y);
    rough+=fade*(.13*seam+.07*chip);
    let bevel=select(select(.005,.0035,clay),.013+.009*tint,rubble);
    let shoulder=(1.-smoothstep(-width,bevel+width,dist))*min(vec2f(1.),(joint+bevel)/width);
    let edge=max(shoulder.x,shoulder.y);
    let rim=(edge-seam)*(1.-chip);
    pores=.5+.58*rock.r+.43*rock.g+.23*bed.g;
    var unit=colour;
    if(clay){
      unit*=mix(vec3f(.72,.83,.94),vec3f(1.31,1.08,.9),heat)*(.74+.43*patina+.10*tint);
      if(patina<.065){unit*=vec3f(.64,.71,.82);}
      unit*=1.+.45*bed.g+.23*rock.r;
    }else{
      let freq=vec2f(.245,1.55+1.4*heat);
      let bedding=vec2f(local.x,local.y+(.5-heat)*local.x*.16+.006*bed.r);
      let layers=mineral(bedding*freq+patina,texel*freq).rg;
      let seamTone=smoothstep(.08,.37,-layers.r+.25*layers.g);
      var buff=mix(vec3f(1.042,1.06,1.14),vec3f(1.012,.932,.795),heat);
      buff*=1.+select(.175,.44,rubble)*(tint-.5)+.27*layers.r+.12*layers.g;
      buff*=1.-vec3f(.064,.125,.205)*seamTone;
      var grey=mix(vec3f(.88,.935,1.025),vec3f(1.08,1.035,.91),heat);
      grey*=1.+select(.32,.54,rubble)*(tint-.5)+.46*layers.r+.26*bed.g;
      unit*=mix(grey,buff,lime);
      if(rubble){
        let iron=smoothstep(.52,.94,heat+.25*layers.g);
        let shell=smoothstep(.13,.37,-cleave.r-.56*layers.g);
        unit*=mix(vec3f(.966,.983,1.026),vec3f(1.069,.99,.899),iron);
        unit*=1.+.32*cleave.r+.18*layers.g+.21*rock.g-.17*shell;
        pores+=cleave.g*.43;
      }
    }
    let mortar=select(colour*select(.67+.15*lime,1.05,rubble),vec3f(.29,.248,.201),clay);
    // Capillary salts collect on drying edges and in porous lime mortar.
    let salts=smoothstep(.15,.36,damp)*(1.-smoothstep(.36,.61,damp));
    let chalk=salts*(.17*seam+.065*smoothstep(.07,.31,rock.g-bed.r));
    var albedo=mix(unit,mortar*(1.+.65*rock.g),seam);
    albedo=mix(albedo,vec3f(.74,.69,.58),chalk*view.depositBase.w);
    albedo*=1.-(.26-.08*lime)*edge+.24*rim-.19*chip*edge;
    if(rubble){albedo*=1.-.19*seam-.062*edge+.12*rim*faceSide.y;}
    colour=mix(colour,albedo,fade);
    var slope=faceSide*(shoulder-groove*.84)*fade*select(.54,.66,rubble);
    if(rubble){
      let crown=local/size-.5;
      let tilt=vec2f(patina-.5,heat-.5)*vec2f(.165,.21);
      slope+=fade*(1.-seam)*(tilt+crown*.215-vec2f(.18,.48)*cleave.ba);
    }
    normal=normalize(normal+u*slope.x+up*slope.y);
  }
  let cut=dry.z*(rock.ba+.37*bed.ba);
  normal=normalize(normal-u*cut.x-up*cut.y);
  var crust=clamp(grime*(.71+.48*cloud+.33*(patina-.5)-.42*bed.r-.31*rock.r),0.,.82);
  if(kind>3.5){crust*=select(.54,.68,kind==5.);}
  let sheltered=smoothstep(.11,.53,deposit+.13*(streak-.5)-.18*bed.r);
  let foot=base*smoothstep(.14,.67,base+.58*bed.r+.25*rock.g);
  crust*=mix(1.,.31+max(.45*sheltered,.51*foot),lime);
  if(aged){
    let streaking=smoothstep(.33,.78,streak+.27*rock.r-.22*bed.g);
    let residue=max(foot*.36,sheltered*.46);
    crust=min(.82,crust*1.26+(.045+residue)*(.44+.83*streaking)+.105*detail*streaking*cloud);
  }
  crust*=1.-.28*flow;
  let moss=smoothstep(.47,.75,base*.42+deposit*.27+bed.r*.74+rock.g*.47+.24*damp);
  colour*=1.-view.depositBase.w*(.14*damp+.09*flow);
  let weather=max(.34,.99+(.32*bed.r+.33*rock.r+.31*(pores-.5))*(1.-.55*lime)+.19*rock.g);
  colour*=1.-vec3f(.41,.29,.46)*moss*view.depositBase.w;
  colour=mix(colour,vec3f(.036,.035,.031),min(.94,crust*view.depositBase.w));
  rough+=.16*(pores-.5)+.12*(patina-.5)+.16*crust*view.depositBase.w;
  return Fabric(colour*((1.-.17*sheltered)*weather),normal,rough-.08*damp,dry.y);
}

// Separate grain for exposed trim and roof coverings prevents a second
// set of mortar joints running through carved mouldings.
fn trimFinish(n:vec3f,t:vec3f,coords:vec2f,span:vec2f,h:f32,d:f32,id:f32,seed:f32,size:vec2f,runoff:f32,roof:bool,
    p:vec3f,dx:vec3f,dy:vec3f)->Fabric{
  let fade=1.-smoothstep(15.,75.,d);
  let paving=n.y>.92&&h<.42;
  let width=max(span,vec2f(.0005));
  if(roof){
    let cleft=mineral(coords*vec2f(.56,1.36),width*vec2f(.56,1.36));
    let wash=mineral(coords*vec2f(.196,.112),width*vec2f(.196,.112));
    let clay=id==7.||(id==0.&&t.r>1.68*t.g);
    let lead=id==6.||(id==0.&&!clay&&n.y>.87&&t.g>.115&&t.g>.95*t.r);
    let u=select(normalize(vec3f(n.z+.000001,0.,-n.x)),vec3f(1.,0.,0.),n.y>=.985);
    let up=cross(n,u);
    let detail=1.-smoothstep(63.,145.,d);
    // Straw runs down the fall. Keep the bundled fibre clear of the
    // cross joints on the adjoining stone and clay roofs.
    if(!clay&&!lead&&t.r>.21&&t.b<.64*t.g){
      // Project from the site on curved skirts. The varying normal would
      // otherwise swing the coordinates across miles of survey space.
      let cut=1.-smoothstep(.17,.55,n.y);
      let w=abs(dx)+abs(dy);
      let face=smoothstep(.28,.72,abs(n.x));
      let freq=vec2f(2.84,mix(.15,2.3,cut));
      let stalk=mix(mineral(p.xy*freq,w.xy*freq),mineral(p.zy*freq,w.zy*freq),face);
      let bundle=mix(mineral(p.xy*vec2f(.69,.087),w.xy*vec2f(.69,.087)),
        mineral(p.zy*vec2f(.69,.087),w.zy*vec2f(.69,.087)),face);
      let colour=t*max(.36,1.+detail*(1.17*stalk.r+.66*bundle.r+.49*stalk.g-.19*cut));
      return Fabric(colour,normalize(n+detail*(.48*stalk.b*u+.22*bundle.a*up)),.91,.79);
    }
    let stone=!clay&&!lead&&t.r>1.2*t.b;
    let dry=select(select(select(drySlate,vec4f(.79,.46,.29,.56),stone),dryTile,clay),dryLead,lead);
    let gauge=select(select(select(vec2f(.264,.19),vec2f(.318,.222),stone),vec2f(.167,.115),clay),vec2f(.63,2.1),lead);
    // Split a pair of courses at a shared bed, then split pairs of
    // slates independently along that bed. No gaps between unequal pieces.
    let irregular=select(select(.16,.75,stone),0.,lead);
    let uv=coords+(.002+.025*irregular)*cleft.rg+.051*irregular*wash.rg;
    let y=uv.y/gauge.y;
    let pairY=floor(.5*y)*2.;
    let jointY=1.+irregular*.62*(paneNoise(vec2f(pairY,12.))-.5);
    let second=y-pairY>=jointY;
    let row=pairY+select(0.,1.,second);
    let run=gauge.x*(1.+irregular*.63*(paneNoise(vec2f(row,7.))-.5));
    let x=uv.x/run+select(fract(.5*row)+irregular*paneNoise(vec2f(row,5.)),0.,lead);
    let pairX=floor(.5*x)*2.;
    let jointX=1.+irregular*(paneNoise(vec2f(pairX,row)+.91)-.5);
    let right=x-pairX>=jointX;
    let cell=vec2f(pairX+select(0.,1.,right),row);
    let tone=paneNoise(cell)-.5;
    let lift=paneNoise(cell+37.)-.5;
    let extent=vec2f(run,gauge.y);
    let cut=vec2f(jointX,jointY);
    let local=(vec2f(x-pairX,y-pairY)-select(vec2f(0.),cut,vec2<bool>(right,second)))*extent;
    let spanM=select(cut,2.-cut,vec2<bool>(right,second))*extent;
    let edge=min(local,spanM-local);
    // Integrate both sides of the joint over the pixel. A one-sided
    // step and a normal flip at its centre alias at grazing incidence.
    let blur=.003+.91*width;
    let lap=select(select(select(.009,.007,clay),.011,stone)+irregular*.004*lift,.004,lead);
    let gap=vec2f(select(select(.0055,.004,clay||lead),.009,stone),lap);
    let joint=smoothstep(-blur,blur,edge+gap)-smoothstep(-blur,blur,edge-gap);
    let lip=(1.-smoothstep(.002,lap+blur.y,abs(local.y-lap*2.3)))*min(1.,lap/blur.y);
    let visible=detail*(1.-smoothstep(vec2f(.4),vec2f(1.13),width/gauge));
    let shown=min(visible.x,visible.y);
    let roll=select(0.,(1.-smoothstep(.009,.028+blur.x,edge.x))*min(1.,.024/blur.x),lead);
    let seam=visible*joint;
    let lichen=view.depositBase.w*smoothstep(.12,.34,-wash.g-.6*cleft.r+.19*lift)*select(.11,.36,stone);
    var value=1.+detail*(.52*cleft.r+.24*cleft.g+.53*wash.r)+shown*select(select(.39,.59,stone),.13,lead)*tone;
    value*=1.-.58*seam.x-.41*seam.y+.21*visible.y*lip;
    value+=visible.x*roll*select(-.22,.25,local.x<.1);
    let colour=t*(value+shown*vec3f(.109,0.,-.087)*tone-detail*vec3f(.72,.41,.83)*lichen);
    let bevel=sign(.5*spanM-local)*smoothstep(vec2f(0.),blur,edge)*seam;
    let slope=detail*dry.z*cleft.ba+vec2f(.28,.15)*bevel+
      vec2f(.35*visible.x*sign(.5*spanM.x-local.x)*roll,-.13*visible.y*lip)+shown*irregular*vec2f(.098*tone,.136*lift);
    let rough=dry.x+shown*(.16*tone+.12*cleft.r+.12*joint.y)+.14*lichen;
    return Fabric(max(colour,vec3f(0.)),normalize(n+u*slope.x+up*slope.y),rough,dry.y);
  }
  let trim=id==1.||id==2.;
  let timber=trim||(id==0.&&!paving&&t.r<.23&&t.g<.185&&t.b<.19);
  let iron=id==3.;
  let brass=id==5.;
  var dry=select(select(dryAshlar,dryPaving,paving),dryTimber,timber);
  if(id==1.){dry=dryPaint;}
  if(iron||brass){dry=select(dryIron,dryBrass,brass);}
  var freq=select(select(vec2f(.89),vec2f(1.33,.93),paving),vec2f(2.6,.16),timber);
  if(timber&&size.x>size.y){freq=freq.yx;}
  let detail=mineral(coords*freq,width*freq);
  let worn=mineral(coords*.167,width*.167);
  let grainTone=detail.r+.47*detail.g;
  let age=view.depositBase.w*smoothstep(.17,.45,-worn.r-.32*grainTone+.11*runoff);
  let mark=grainTone*select(.47,.36,timber)+worn.r*select(.29,.55,paving);
  let lime=select(limestone(t,seed),0.,paving||timber||id!=0.);
  let albedo=mix(t,max(t,mix(t,vec3f(.776,.637,.419),.52)),lime);
  var colour=albedo*(1.+fade*(mark-vec3f(.2,.19,.16)*age)*(1.-.41*lime));
  let wornArea=fade*age*dry.w*smoothstep(.06,.29,-detail.g+.16*runoff);
  if(id==1.){colour=mix(colour,vec3f(.26,.144,.074),wornArea);}
  if(iron||brass){
    let oxide=select(vec3f(.18,.061,.023),vec3f(.056,.17,.14),brass);
    colour=mix(colour,oxide,wornArea);
  }
  let rough=dry.x+fade*(.18*age+.16*grainTone)+.28*wornArea;
  let along=select(normalize(vec3f(n.z+.000001,0.,-n.x)),vec3f(1.,0.,0.),abs(n.y)>.74);
  let up=select(cross(n,along),vec3f(0.,0.,1.),abs(n.y)>.74);
  let slope=fade*dry.z*detail.ba*min(freq,vec2f(1.));
  return Fabric(colour,normalize(n-along*slope.x-up*slope.y),rough,dry.y);
}

// A rubbed face, with softer laminae opened by frost and heels. Keep the
// bedding in survey metres on cut pieces as well as on rectangular stock.
// Only a known slab gets edge deposits. The joints belong to the model.
fn pavingFinish(n:vec3f,t:vec3f,uv:vec2f,width:vec2f,slab:vec2f,laid:bool,fade:f32)->Fabric{
  let clay=!laid&&t.r>1.72*t.g&&t.g>1.38*t.b;
  let wash=mineral(uv*.137,width*.137);
  let freq=select(vec2f(.52,1.71),vec2f(1.85),clay);
  let bed=mineral((uv+.062*wash.rg)*freq,width*freq);
  let pores=mineral(uv*2.09,width*2.09);
  let edge=min(slab,1.-slab);
  let rim=select(0.,1.-smoothstep(.012,.105,min(edge.x,edge.y)),laid);
  let tread=smoothstep(-.21,.28,wash.g+.33*bed.r-.34*rim);
  let grit=pores.g+.41*pores.r;
  let split=smoothstep(.125,.31,-bed.r-.41*grit)*(1.-.77*tread);
  let stain=view.depositBase.w*smoothstep(.035,.34,-wash.r+.14*rim-.38*bed.g);
  let rough=select(.79,.69,clay)-.21*tread+.13*split+.07*rim+.06*grit;
  let scale=select(1.,.48,clay);
  let colour=vec3f(1.+fade*(.16*wash.r+.28*grit+.083*tread-.16*rim))+
    fade*(scale*(vec3f(.34,.37,.43)*bed.r-.094*split)-vec3f(.19,.165,.14)*stain);
  let slope=fade*(1.-.62*tread)*(.16*pores.ba+scale*vec2f(.14,.37)*bed.ba);
  let normal=normalize(n-vec3f(slope.x,0.,slope.y));
  return Fabric(t*max(colour,vec3f(.31)),normal,rough,.48+.27*split+.17*rim);
}

// Board faces follow the joiner's local long axis. Carry the latewood
// streaks around a knot by bending both the fine and broad fibres.
fn boardFinish(n:vec3f,t:vec3f,p:vec2f,width:vec2f,face:vec2f,size:vec2f,fade:f32)->Fabric{
  let wide=size.x>=size.y;
  let local=select(face.yx*size.yx,face*size,wide);
  let offset=mineral(p*.129,width*.129);
  let knot=mineral(local*vec2f(.61,2.7)+t.rg*9.,width*vec2f(.61,2.7));
  let fibres=vec2f(.17,4.7);
  let split=mineral((local+vec2f(0.,.019*knot.r+.007*offset.g))*fibres+t.gb*7.,width*fibres);
  let wear=smoothstep(-.18,.22,offset.r+.18*knot.r);
  let tone=.36*split.r+.25*split.g+.25*knot.r-.17*smoothstep(.18,.36,-knot.r);
  return Fabric(t*(1.+fade*(tone+.105*wear)),n,.68-.2*wear+.086*split.g,.63);
}
