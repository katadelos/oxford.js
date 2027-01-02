// The same rolling shelter field and metric surface coordinates as lighting/masonry.js.
@group(0) @binding(22) var wallDeposits:texture_3d<f32>;
struct Fabric { tint:vec3f, normal:vec3f, roughness:f32, uptake:f32 }
fn mineral(uv:vec2f,width:vec2f)->vec4f{
  return textureSampleGrad(grain,repeatSampler,uv,0,vec2f(width.x,0.),vec2f(0.,width.y))-.5;
}
fn cutSample(uv:vec2f,width:vec2f,layer:vec3f)->vec4f{
  let w=width*layer.xy;
  let data=textureSampleGrad(grain,repeatSampler,uv*layer.xy,i32(layer.z),vec2f(w.x,0.),vec2f(0.,w.y));
  return (data-128./255.)*vec4f(1.,1.,2.,2.);
}
fn finishSample(uv:vec2f,width:vec2f,layer:vec3f)->vec4f{
  let w=width*layer.xy;
  let fade=1.-smoothstep(.012,.027,max(w.x,w.y));
  if(fade<=0.){return vec4f(0.);}
  let slot=i32(layer.z)-1;
  let st=.5*vec2f(f32(slot&1),f32((slot>>1u)&1))+.015625+.46875*fract(uv*layer.xy);
  let pigment=textureSampleGrad(grain,repeatSampler,st,pigmentBase+(slot>>2u),vec2f(.46875*w.x,0.),vec2f(0.,.46875*w.y));
  return (pigment-128./255.)*fade;
}
fn limestone(t:vec3f,seed:f32)->f32{
  if(seed>=16.){return (seed-16.)/1023.;}
  if(t.r<=.19){return 0.;}
  return smoothstep(.19,.39,t.r)*smoothstep(.04,.14,t.r-t.b)*
    smoothstep(.5,.69,t.g/t.r)*smoothstep(.21,.38,t.b/t.r);
}
fn shelter(p:vec3f,n:vec3f,u:vec3f,cloud:f32,wash:f32)->vec2f{
  let volume=vec3f(48.,24.,48.);
  let uv=(p+n*.109+.045*u*(cloud-.5)-view.depositBase.xyz)/volume;
  let r=abs(p.xz-view.eye.xz);
  let fade=(1.-smoothstep(14.,19.,max(r.x,r.y)))*smoothstep(0.,.08,uv.y)*(1.-smoothstep(.82,1.,uv.y));
  if(fade<=0.){return vec2f(0.);}
  let cover=textureSampleLevel(wallDeposits,repeatSampler,uv,0.).r;
  let trail=textureSampleLevel(wallDeposits,repeatSampler,uv+vec3f(0.,.0375,0.),0.).r;
  let tail=textureSampleLevel(wallDeposits,repeatSampler,uv+vec3f(0.,.078,0.),0.).r;
  let rain=textureSampleLevel(wallDeposits,repeatSampler,uv+vec3f(.225*u.x,.75,.225*u.z)/volume,0.).r;
  let catchment=cover*(1.06-.5*wash)+.18*trail*(.95-wash)+.067*tail*(.88-wash)-.25*rain*wash;
  return vec2f(max(0.,catchment),fade);
}
fn masonry(p:vec3f,n:vec3f,rgb:vec3f,kind:f32,uvM:vec2f,texel:vec2f,h:f32,d:f32,seed:f32,cover:f32,runoff:f32)->Fabric{
  let clay=kind==2.;
  let rubble=kind==3.;
  let aged=kind==1.25;
  var dry=select(select(dryAshlar,dryRubble,rubble),dryBrick,clay);
  if(kind==5.){dry=dryFlint;}
  if(kind==5.5){dry=dryRender;}
  let lime=select(0.,limestone(rgb,seed),!clay&&kind<3.5);
  var colour=mix(rgb,vec3f(.776,.637,.419),.18*lime*select(select(1.,.61,rubble),.06,aged));
  let axis=normalize(vec3f(n.x,0.,n.z));
  let u=vec3f(axis.z,0.,-axis.x);
  let up=vec3f(0.,1.,0.);
  var normal=n;
  let detail=1.-smoothstep(55.,135.,d);
  let layer=select(select(select(layerStone,layerRubble,rubble),layerBrick,clay),layerPlaster,kind>3.5);
  var pigment=vec4f(0.);
  var bed=vec4f(0.);
  var rock=vec4f(0.);
  var cloud=.5;
  var streak=.5;
  var wash=.5;
  if(detail>0.){
    bed=mineral(uvM*.213,texel*.213)*detail;
    rock=cutSample(uvM,texel,layer)*detail;
    if(kind>3.5){pigment=finishSample(uvM,texel,layer)*detail;}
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
  let ledge=shelter(p,axis,u,cloud,wash);
  let deposit=mix(shelteredWall,ledge.x,ledge.y);
  // The projected lip marks walls receiving drips. Split the flow along
  // vertical grain, keeping the exposed streak cleaner than its margins.
  let drainage=mix(runoff,smoothstep(.05,.58,ledge.x),ledge.y);
  let flow=drainage*smoothstep(.35,.82,streak+.18*bed.r);
  let damp=saturate((.68*base+.56*flow)*dry.y);
  var grime=.071+.068*cloud+.048*streak+.28*base;
  grime+=deposit*(.57+.57*streak+.28*bed.r+.25*rock.r);
  if(!clay){grime+=.09*(1.-smoothstep(2.,12.,h))-.067*wash;}
  var pores=.5;
  var patina=.5;
  var rough=dry.x;
  var scale=select(select(vec2f(.567,.258),vec2f(.323,.162),rubble),vec2f(.228,.076),clay);
  let spanM=max(texel.x/scale.x,texel.y/scale.y);
  var fade=detail*(1.-smoothstep(.24,.91,spanM));
  if(clay){
    // Filter the arris before losing the colour of the longer stretcher.
    fade=detail*(1.-smoothstep(.38,1.58,spanM));
    let fired=colour*(1.+.19*bed.r+.16*(wash-.5));
    let stock=mix(fired,vec3f(.29,.248,.201),.176)*.92;
    colour=mix(colour,stock,1.-fade);
  }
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
    // The conchoidal fracture is in the flint only. Retain the
    // granular lime and its broad reflection between the nodules.
    let fracture=cutSample(uvM+tone,texel,layerFlint);
    pigment=mix(pigment,finishSample(uvM+tone,texel,layerFlint),shown*core);
    colour*=1.+shown*core*(.76*fracture.r+.12*fracture.g);
    let slope=shown*(chip*(.21*core+.63*rim)-core*.57*fracture.ba);
    normal=normalize(normal+u*slope.x+up*slope.y);
  }else if(kind==5.5&&fade>0.){
    // Scouring opens the keys of the float at a drip or splash line.
    let scour=smoothstep(.18,.54,.43*flow+.24*base-.71*rock.g+.06*streak);
    pores=.5+rock.g;
    patina=.5+rock.r;
    colour*=1.+fade*(.84*rock.r+.042*rock.g+.073*(wash-.5)-vec3f(.14,.17,.19)*scour*view.depositBase.w);
    rough+=fade*(.11*scour-.12*rock.g);
    dry.y+=.13*scour;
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
    let groove=smoothstep(-width,width,border+joint+damage)-smoothstep(-width,width,dist);
    let seam=max(groove.x,groove.y);
    let bevel=select(select(.005,.0035,clay),.013+.009*tint,rubble);
    let shoulder=smoothstep(-width-bevel,width,border+joint+damage)-smoothstep(-width,width+bevel,dist);
    let edge=max(shoulder.x,shoulder.y);
    let rim=(edge-seam)*(1.-chip);
    // Turn each bed a little within its own cut. A change of quarry
    // or firing belongs to the unit; water and deposits cross the joint.
    let bedding=vec2f(local.x,local.y+(.5-heat)*local.x*select(.16,.047,clay));
    let across=select(1.,-1.,rubble&&heat<.5);
    var grainUV=vec2f(across,1.)*bedding+vec2f(tint,patina)/layer.xy;
    var cut=cutSample(grainUV,texel,layer);
    let nearCut=1.-smoothstep(.002,.009,max(texel.x,texel.y));
    if(nearCut>0.){
      let ray=normalize(view.eye.xyz-p);
      let depth=select(select(.0018,.0026,clay),.009,rubble);
      grainUV+=vec2f(across*dot(u,ray),ray.y)*(nearCut*depth*cut.g/max(.32,dot(axis,ray)));
      cut=cutSample(grainUV,texel,layer);
    }
    cut.b*=across;
    pigment=finishSample(grainUV,texel,layer)*(1.-seam)*fade;
    rock=mix(rock,cut,fade*(1.-seam));
    pores=.5+.48*rock.g+.18*rock.r;
    dry.y=mix(dry.y,dryRender.y,seam*fade);
    rough+=fade*(.16*seam+.06*chip-.07*cut.g);
    var unit=colour;
    if(clay){
      unit*=mix(vec3f(.72,.83,.94),vec3f(1.31,1.08,.9),heat)*(.74+.43*patina+.10*tint);
      if(patina<.065){unit*=vec3f(.64,.71,.82);}
      unit*=1.+.83*cut.r+vec3f(.044,.13,.25)*cut.g+.055*bed.g;
      let fire=1.-smoothstep(.002,.016+min(.008,texel.y),min(border.x,border.y));
      unit*=1.-vec3f(.053,.107,.125)*fire*(.3+heat);
    }else{
      let layers=cut.rg;
      let seamTone=smoothstep(.13,.43,-layers.g+.41*layers.r);
      var buff=mix(vec3f(1.042,1.06,1.14),vec3f(1.012,.932,.795),heat);
      buff*=1.+select(.175,.44,rubble)*(tint-.5)+.81*layers.r+.095*layers.g;
      buff*=1.-vec3f(.064,.125,.205)*seamTone;
      var grey=mix(vec3f(.88,.935,1.025),vec3f(1.08,1.035,.91),heat);
      grey*=1.+select(.32,.54,rubble)*(tint-.5)+.81*layers.r+.12*layers.g;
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
    let sand=cutSample(uvM,texel,layerPlaster);
    rock=vec4f(rock.rg,mix(rock.ba,sand.ba,seam));
    var albedo=mix(unit,mortar*(1.+.36*sand.g+.53*sand.r),seam);
    albedo=mix(albedo,vec3f(.74,.69,.58),chalk*view.depositBase.w);
    albedo*=1.-(.26-.08*lime)*edge+.24*rim-.19*chip*edge;
    if(rubble){albedo*=1.-.19*seam-.062*edge+.12*rim*faceSide.y;}
    colour=mix(colour,albedo,fade);
    var slope=faceSide*(shoulder-groove*.96)*fade*select(.54,.66,rubble);
    if(clay){slope*=1.-smoothstep(.31,.82,spanM);}
    if(rubble){
      let crown=local/size-.5;
      let tilt=vec2f(patina-.5,heat-.5)*vec2f(.165,.21);
      slope+=fade*(1.-seam)*(tilt+crown*.215-vec2f(.18,.48)*cleave.ba);
    }
    normal=normalize(normal+u*slope.x+up*slope.y);
  }
  colour*=max(vec3f(.46),1.+.78*pigment.rgb);
  rough+=pigment.a;
  let cut=dry.z*(rock.ba+.07*bed.ba);
  normal=normalize(normal-u*cut.x-up*cut.y);
  var crust=clamp(grime*(.81+.32*cloud+.33*(patina-.5)-.17*bed.r-.2*rock.r),0.,.82);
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
  let moss=smoothstep(.47,.75,base*.36+deposit*.21+bed.r*.51+rock.g*.24+.3*damp);
  colour*=1.-view.depositBase.w*(.14*damp+.09*flow);
  // Keep variation from rain local to the source of the water.
  let waterPath=max(max(damp,flow),sheltered);
  let weather=1.+view.depositBase.w*waterPath*(.16*bed.r+.14*(pores-.5));
  colour*=1.-vec3f(.41,.29,.46)*moss*view.depositBase.w;
  colour=mix(colour,vec3f(.036,.035,.031),min(.94,crust*view.depositBase.w));
  rough+=.16*(pores-.5)+.12*(patina-.5)+.16*crust*view.depositBase.w;
  return Fabric(colour*((1.-.17*sheltered)*weather),normal,rough-.08*damp,dry.y);
}

// Separate grain for exposed trim and roof coverings prevents a second
// set of mortar joints running through carved mouldings.
fn trimFinish(n:vec3f,t:vec3f,coords:vec2f,span:vec2f,h:f32,d:f32,id:f32,cover:f32,runoff:f32,roof:bool,
    p:vec3f,dx:vec3f,dy:vec3f)->Fabric{
  let fade=1.-smoothstep(15.,75.,d);
  let width=max(span,vec2f(.0005));
  if(roof){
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
    let layer=select(select(select(layerSlate,layerRubble,stone),layerClay,clay),layerLead,lead);
    let cleft=cutSample(coords,width,layer);
    let uv=coords+(.001+.012*irregular)*cleft.rg+.037*irregular*wash.rg;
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
    // Keep the surface of a slate independent of its neighbour, even
    // where the hammer has left both tails on the same course.
    let tileUV=local+vec2f(tone,lift);
    let leaf=cutSample(tileUV,width,layer);
    let pigment=finishSample(tileUV,width,layer);
    var value=1.+shown*(.78*leaf.r+.14*leaf.g+select(select(.39,.59,stone),.13,lead)*tone);
    value*=1.-.58*seam.x-.41*seam.y+.21*visible.y*lip;
    value+=visible.x*roll*select(-.22,.25,local.x<.1);
    let colour=t*(value+shown*(.71*pigment.rgb+vec3f(.109,0.,-.087)*tone)-detail*vec3f(.72,.41,.83)*lichen);
    let bevel=sign(.5*spanM-local)*smoothstep(vec2f(0.),blur,edge)*seam;
    let slope=-shown*dry.z*leaf.ba+vec2f(.28,.15)*bevel+
      vec2f(.35*visible.x*sign(.5*spanM.x-local.x)*roll,-.13*visible.y*lip)+shown*irregular*vec2f(.098*tone,.136*lift);
    let rough=dry.x+shown*(pigment.a+.16*tone-.09*leaf.g+.12*joint.y)+.14*lichen;
    return Fabric(max(colour,vec3f(0.)),normalize(n+u*slope.x+up*slope.y),rough,dry.y);
  }
  // Untagged fittings include stock, food and ornaments. None of those
  // can inherit a chisel cut simply because their tint is close to buff.
  if(id==0.){return Fabric(t,n,.78,.62);}
  let timber=id==1.||id==2.;
  let metal=id==3.||id==5.||id==6.||id==15.;
  let fired=id==7.||id==11.;
  let plaster=id==12.;
  let stone=id==9.||id==10.||id==14.;
  var dry=dryAshlar;
  var layer=layerStone;
  if(id==10.){dry=dryRubble;layer=layerRubble;}
  if(plaster){dry=dryRender;layer=layerPlaster;}
  if(fired){dry=dryBrick;layer=select(layerClay,layerBrick,id==11.);}
  if(id==4.||id==22.){dry=drySlate;layer=layerSlate;}
  if(id==13.){dry=dryFlint;layer=layerFlint;}
  if(timber){dry=select(dryPaint,dryTimber,id==2.);layer=select(layerPaint,layerOak,id==2.);}
  if(metal){dry=select(select(dryLead,dryIron,id==3.),dryBrass,id==5.);layer=select(layerMetal,layerLead,id==6.||id==15.);}
  if(id==5.){layer=layerBrushed;}
  if(id==20.){dry=dryBuffed;layer=layerBrushed;}
  if(id==23.){dry=dryLeather;layer=layerLeather;}
  if(id==24.){dry=dryLinen;layer=layerLinen;}
  if(id==26.){dry=dryCeramic;layer=layerCeramic;}
  // Project on fixed metric planes. Interpolating an azimuth on a
  // rounded moulding used to sweep the sample across the entire map.
  let w=abs(dx)+abs(dy);
  let weights=smoothstep(vec3f(.23),vec3f(.84),abs(n));
  let blend=weights/dot(weights,vec3f(1.));
  var x=vec4f(0.);
  var y=vec4f(0.);
  var z=vec4f(0.);
  if(blend.x>0.){x=blend.x*cutSample(select(p.zy,p.yz,timber),select(w.zy,w.yz,timber),layer);}
  if(blend.y>0.){y=blend.y*cutSample(p.xz,w.xz,layer);}
  if(blend.z>0.){z=blend.z*cutSample(select(p.xy,p.yx,timber),select(w.xy,w.yx,timber),layer);}
  let face=x+y+z;
  var uv=select(p.xy,p.yx,timber);
  var spanM=select(w.xy,w.yx,timber);
  if(blend.x>max(blend.y,blend.z)){uv=select(p.zy,p.yz,timber);spanM=select(w.zy,w.yz,timber);}
  else if(blend.y>blend.z){uv=p.xz;spanM=w.xz;}
  let pigment=finishSample(uv,spanM,layer);
  let gradient=select(vec3f(z.b+y.b,x.a+z.a,x.b+y.a),vec3f(z.a+y.b,x.b+z.b,x.a+y.a),timber);
  let worn=view.depositBase.w*fade;
  let foot=1.-smoothstep(.04,.88,h);
  let lip=max(cover,max(0.,-n.y));
  let water=saturate(.71*foot+.67*runoff);
  let exposure=water*dry.y+.48*lip;
  let holes=smoothstep(.08,.37,-face.g);
  let age=worn*dry.w*exposure*(.47+.53*holes);
  let strength=select(.81,.47,id==1.);
  var colour=t*max(vec3f(.24),1.+fade*strength*(face.r+pigment.rgb)-.25*age);
  if(stone){
    // A second, shallower lamina. Leave the measured beds and stone
    // colours on the drum, the voussoirs and the returns intact.
    let bed=cutSample(vec2f(.21*p.x+.173*p.z,.34*p.y),vec2f(.21*w.x+.173*w.z,.34*w.y),layerStone);
    var crust=worn*(.19*lip+.043*foot+.07*runoff)*(.9-.48*bed.g);
    if(id==14.){crust+=worn*(.075+.16*lip)*smoothstep(-.16,.23,-bed.r-.27*face.g);}
    colour*=1.+fade*(.38*bed.r+vec3f(.046,.092,.173)*bed.g)-crust;
  }
  if(id==3.||id==5.){
    let oxide=select(vec3f(.18,.061,.023),vec3f(.056,.17,.14),id==5.);
    colour=mix(colour,oxide,worn*holes*(.018+.24*water+.05*lip));
  }
  let rough=dry.x+fade*(pigment.a+.11*holes-.08*face.g)+.15*age;
  return Fabric(colour,normalize(n-fade*dry.z*gradient),rough,dry.y);
}

// A rubbed face, with softer laminae opened by frost and heels. Keep the
// bedding in survey metres on cut pieces as well as on rectangular stock.
// Only a known slab gets edge deposits. The joints belong to the model.
fn pavingFinish(n:vec3f,t:vec3f,uv:vec2f,width:vec2f,slab:vec2f,laid:bool,fade:f32)->Fabric{
  let clay=!laid&&t.r>1.72*t.g&&t.g>1.38*t.b;
  let wash=mineral(uv*.137,width*.137);
  let layer=select(layerPaving,layerClay,clay);
  // Break the bedding at a cut, but keep the wash across several flags.
  // The geometry supplies the roll itself. Fine grit stops in the rebate.
  let bed=uv+select(vec2f(.055),.11*slab,laid);
  let rock=cutSample(bed,width,layer);
  let face=finishSample(bed,width,layer);
  let edge=min(slab,1.-slab);
  let rim=select(0.,1.-smoothstep(.005,.036,min(edge.x,edge.y)+.013*rock.g),laid);
  let pit=smoothstep(.08,.33,-rock.g-.21*rock.r);
  let tread=smoothstep(-.14,.23,wash.g+.21*rock.g-.54*rim)*(1.-pit);
  let trap=max(rim,.61*pit);
  let stain=view.depositBase.w*smoothstep(.04,.33,-wash.r+.17*trap-.27*rock.g);
  let rough=select(.78,.69,clay)+.72*face.a-.21*tread+.11*trap;
  let colour=1.+fade*(.86*(face.rgb+rock.r)+.13*wash.r+.069*tread-.13*trap-vec3f(.17,.15,.13)*stain);
  let slope=fade*(.84-.43*tread)*rock.ba;
  let normal=normalize(n-vec3f(slope.x,0.,slope.y));
  return Fabric(t*max(colour,vec3f(.31)),normal,clamp(rough,.25,.98),.54+.27*trap-.12*tread);
}

// Follow each board through its own frame. Roll the paint off the arris
// before exposing wood. Loss is concentrated at the foot and drip line.
fn boardFinish(n:vec3f,t:vec3f,face:vec2f,size:vec2f,fade:f32,paint:bool,phase:f32,h:f32,runoff:f32,
    sx:vec2f,sy:vec2f,dx:vec3f,dy:vec3f,formed:bool,varnish:bool)->Fabric{
  // A loft already has metric coordinates and a physical edge profile.
  let extent=select(size,vec2f(1.),formed);
  let wide=extent.x>=extent.y;
  let local=select(face.yx*extent.yx,face*extent,wide);
  let width=max(vec2f(.0002),(abs(sx)+abs(sy))*extent);
  let span=select(width.yx,width,wide);
  let offset=vec2f(1.49,.69)*select(phase,0.,formed);
  let wood=select(layerPlank,layerOak,paint||varnish);
  var split=cutSample(local+offset,span,wood);
  if(!paint&&max(span.x,span.y)<.012){
    let fine=1.-smoothstep(.002,.012,max(span.x,span.y));
    split+=fine*vec4f(0.,.15,.48,.48)*cutSample(local+offset,span,layerTimber);
  }
  let pigment=finishSample(local+offset,span,select(wood,layerPaint,paint));
  var coat=split;
  if(paint){coat=cutSample(local+offset,span,layerPaint);}
  let margin=(.5-abs(face))*size;
  let radius=select(vec2f(.005,.008),vec2f(.008,.005),wide);
  let edge=(1.-smoothstep(-width,radius+width,margin))*min(vec2f(1.),radius/width);
  let rim=select(max(edge.x,edge.y),0.,formed);
  let loss=smoothstep(.16,.39,-split.r+.35*split.g);
  let contact=.36*(1.-smoothstep(.1,.94,h))+.37*runoff;
  let wear=view.depositBase.w*rim*(.27+.62*loss+contact);
  let dry=select(dryTimber,dryPaint,paint);
  var tone=select(.9,.41,paint)*split.r+.12*split.g+.63*pigment.rgb;
  if(paint){tone+=vec3f(.48*coat.r+.09*coat.g);}
  var colour=t*max(vec3f(.24),1.+fade*(tone-.14*rim-.12*wear));
  if(paint){colour=mix(colour,vec3f(.26,.144,.074),saturate(fade*wear*loss*.48));}
  let rise=select(split.ba,.45*split.ba+.55*coat.ba,paint);
  let slope=select(rise.yx,rise,wide)*extent*fade*dry.z;
  let normal=cobbleNormal(n,dx,dy,vec2f(dot(slope,sx),dot(slope,sy)));
  return Fabric(colour,normal,dry.x+pigment.a-.08*split.g+.13*wear,mix(dry.y,dryTimber.y,saturate(wear*loss)));
}
