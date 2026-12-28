
@group(0) @binding(20) var<storage,read> lamps:array<vec4f>;
@group(0) @binding(21) var<storage,read> exposure:array<vec4f,2>;

// The survey stores pooled water above the contact-shadow range.
// Resolve the macro-scale drainage against the local stone relief.
fn streetMoisture(lanes:vec4f,chips:f32,grit:f32,rut:f32,crown:f32)->vec2f{
  let ponding=max(0.,(lanes.a*255.-191.)/64.);
  let basin=.21*chips+.12*grit+.17*rut-18.*crown+.54*ponding-.26;
  return vec2f(smoothstep(.015,.06,lanes.r),basin);
}

// Use the production weather field for both the visible cloud base and
// its projected shadows. The other two components store its gradient.
fn billow(p:vec2f)->vec3f{
  let east=0x27d4eb2du;
  let south=0x165667b1u;
  let i=vec2u(vec2i(floor(p)));
  var h=i.x*east+i.y*south+vec4u(0u,east,south,east+south);
  h=(h^(h>>vec4u(16u)))*0x85ebca6bu;
  let v=vec4f(h^(h>>vec4u(13u)))*(1./4294967296.);
  let f=fract(p);
  let u=f*f*(3.-2.*f);
  let slope=v.yz-v.xx;
  let k=v.x-v.y-v.z+v.w;
  return vec3f(v.x+dot(slope,u)+k*u.x*u.y,6.*f*(1.-f)*(slope+k*u.yx));
}
fn cloudBase(start:vec3f,dir:vec3f,t:f32)->vec2f{
  let path=max(140.,850.-start.y)*inverseSqrt(.014+dir.y*dir.y);
  return (start.xz+dir.xz*path)*.0028+vec2f(5.2,13.8)-t*vec2f(.009,.003);
}
fn bank(p:vec2f)->f32{
  let a=billow(p);
  let turn=mat2x2f(.8,.6,-.6,.8);
  return .66*a.x+.34*billow(turn*(p*2.13+.15*a.yz)).x;
}
fn skyExposure(n:vec3f)->f32{
  let vault=.80+.20*n.y-.33*max(-n.y,0.)+dot(n.xz,exposure[0].xy);
  return mix(clamp(vault,.19,1.24),1.,view.skyLight.w);
}

fn shadowBorder(p:vec3f)->f32{
  let d=abs(vec3f(p.xy,2.*p.z-1.));
  return smoothstep(.76,.985,max(max(d.x,d.y),d.z));
}
// Compare each texel with the receiver plane there. Testing the centre
// depth across the whole footprint makes a sloping road shadow itself.
fn shadowRow(i:vec2i,reference:vec4f)->vec4f{
  return reference-vec4f(textureLoad(street,i,0),textureLoad(street,i+vec2i(1,0),0),
    textureLoad(street,i+vec2i(2,0),0),textureLoad(street,i+vec2i(3,0),0));
}
fn penumbra(near:vec3f,n:vec3f)->f32{
  let size=f32(textureDimensions(street).x);
  let pixel=(near.xy*vec2f(.5,-.5)+.5)*size-.5;
  let first=vec2i(floor(pixel))-1;
  let dx=vec4f(-1.,0.,1.,2.)-fract(pixel.x);
  let dy=vec4f(-1.,0.,1.,2.)-fract(pixel.y);
  // Convert the normal to a depth gradient in texels. The orthographic
  // width/depth ratio enters twice, once for each projection axis.
  let span=exposure[1].w;
  let normal=(view.light*vec4f(n,0.)).xyz;
  // Bound the slope close to edge-on (~4 degrees in the street map).
  let slope=normal.xy*vec2f(.5,-.5)*(span*span/(max(.00016,-normal.z)*size));
  let z=near.z+exposure[1].z+dx*slope.x;
  let a=shadowRow(first,z+dy.x*slope.y);
  let b=shadowRow(first+vec2i(0,1),z+dy.y*slope.y);
  let c=shadowRow(first+vec2i(0,2),z+dy.z*slope.y);
  let d=shadowRow(first+vec2i(0,3),z+dy.w*slope.y);
  // Estimate separation with the same taps, tapering the outer probes to
  // zero as the footprint moves. A clear sun subtends a radius of .00465
  // radians. Cloud softens the disc without blurring contact at a sill.
  let outer=2.-abs(dy);
  let gaps=max(a,vec4f(0.))*outer.x+max(b,vec4f(0.))*outer.y+
    max(c,vec4f(0.))*outer.z+max(d,vec4f(0.))*outer.w;
  let gap=dot(gaps,2.-abs(dx))*(.0625*size/span);
  let radius=min(2.,1.10+.00465*gap*(exposure[1].x/1.65));
  let wx=max(vec4f(0.),radius-abs(dx));
  let wy=max(vec4f(0.),radius-abs(dy));
  let zero=vec4f(0.);
  let visibility=select(zero,vec4f(wy.x),a<=zero)+select(zero,vec4f(wy.y),b<=zero)+
    select(zero,vec4f(wy.z),c<=zero)+select(zero,vec4f(wy.w),d<=zero);
  return dot(visibility,wx)/(dot(wx,vec4f(1.))*dot(wy,vec4f(1.)));
}
fn movingShade(p:vec3f,n:vec3f)->f32{
  let radius=view.moving[3].w;
  if(radius==0.){return 1.;}
  let range=distance(p,view.eye.xyz)/radius;
  if(range>=1.45){return 1.;}
  let q=(view.moving*vec4f(p+.010*n,1.)).xyz;
  let fade=max(smoothstep(1.1,1.45,range),shadowBorder(q));
  if(fade>=1.){return 1.;}
  let uv=q.xy*vec2f(.5,-.5)+.5;
  let d=vec2f(.54,.22)/vec2f(textureDimensions(district));
  let v=vec2f(-d.y,d.x);
  let z=q.z-.00013;
  let layer=i32(view.grid.w);
  let shade=textureSampleCompareLevel(district,compare,uv+d,layer,z)+
    textureSampleCompareLevel(district,compare,uv-d,layer,z)+
    textureSampleCompareLevel(district,compare,uv+v,layer,z)+
    textureSampleCompareLevel(district,compare,uv-v,layer,z);
  return mix(.25*shade,1.,fade);
}
fn shadowVisibility(p:vec3f,n:vec3f)->f32{
  let near=(view.light*vec4f(p+exposure[1].y*n,1.)).xyz;
  let blend=shadowBorder(near);
  var local=1.;
  var wide=1.;
  if(blend<1.){
    local=penumbra(near,n);
  }
  if(blend>0.&&view.grid.w>0.){
    let far=(view.town*vec4f(p+.18*n,1.)).xyz;
    let fade=shadowBorder(far);
    if(fade<1.){
      let uv=far.xy*vec2f(.5,-.5)+.5;
      let stepUV=vec2f(.55)/vec2f(textureDimensions(district));
      let z=far.z-.00021;
      let shadow=textureSampleCompareLevel(district,compare,uv+stepUV,0,z)+
        textureSampleCompareLevel(district,compare,uv-stepUV,0,z)+
        textureSampleCompareLevel(district,compare,uv+vec2f(stepUV.x,-stepUV.y),0,z)+
        textureSampleCompareLevel(district,compare,uv+vec2f(-stepUV.x,stepUV.y),0,z);
      wide=mix(shadow*.25,1.,fade);
    }
  }
  return mix(local,wide,blend)*movingShade(p,n);
}
fn cloudTransmission(p:vec3f)->f32{
  let cloud=exposure[0].z;
  let broken=smoothstep(.14,.34,cloud)*(1.-smoothstep(.5,.68,cloud))*smoothstep(.08,.42,exposure[0].w);
  if(broken<=0.){return 1.;}
  return 1.-.68*broken*smoothstep(.43,.64,cloudBank(cloudBase(p,view.sun.xyz,view.weather.w)).x);
}
fn sunVisibility(p:vec3f,n:vec3f)->f32{
  return shadowVisibility(p,n)*cloudTransmission(p);
}

fn lanternHue(t:f32)->vec3f{
  let phase=.5+.5*sin(.67*t+.32*sin(1.61*t));
  return mix(vec3f(.06,.94,.88),vec3f(.72,.24,1.),phase)*(1.+.1*sin(3.7*t)*sin(2.4*t));
}

// Trace only the segment to the flame through the local facade volume.
// Start beyond the receiver voxel and stop before the lantern itself.
fn lampOcclusion(p:vec3f,n:vec3f,l:vec3f,d:f32)->f32{
  let local=view.streetOrigin.w*smoothstep(.85,1.55,d)*(1.-smoothstep(15.,24.,distance(p,view.eye.xyz)));
  if(local<=0.){return 1.;}
  var reach=.72;
  let hit=streetRay(p+n*.36,l,d,&reach);
  let fade=1.-smoothstep(d-.75,d-.35,reach);
  let edge=distance(p.xz+l.xz*reach,view.eye.xz);
  return 1.-fade*hit.a*local*(1.-smoothstep(21.,26.,edge));
}
fn lightCell(p:vec3f)->vec4f{
  let detached=p.z>16000.;
  let width=select(512,256,detached);
  let local=select(p.xz,p.xz-vec2f(5056.,18720.),detached)/8.;
  let cell=vec2i(floor(local))+width/2;
  if(any(cell<vec2i(0))||any(cell>=vec2i(width))){return vec4f(0.);}
  var header=lamps[select(0,512*512,detached)+cell.y*width+cell.x];
  if(header.w<0.){
    let child=vec2i(fract(local)*2.);
    header=lamps[i32(-header.w)+child.y*2+child.x];
  }
  return header;
}
// eye.w converts cd/m² into the pre-exposed colour buffer. bounce.w is
// local time, shared with the visible panes and display lighting.
fn occupied(closeAt:f32)->f32{
  let hour=view.bounce.w;
  let clock=select(hour,hour+24.,hour<12.);
  let morning=28.+fract(closeAt*.57)*2.;
  return max(1.-smoothstep(closeAt,closeAt+.15,clock),smoothstep(morning,morning+1.,clock));
}
fn roomRadiance(code:f32,chapel:bool)->vec3f{
  let room=lamps[512u*512u+256u*256u+u32(floor(code*1024.+.5))];
  return room.rgb*occupied(select(room.w,21.5,chapel));
}
fn burner(fixture:f32)->vec3f{
  if(fixture< -1.31){return vec3f(1.,.36,.08)*32.;}
  if(fixture< -1.19){return vec3f(1.,.91,.76)*400.;}
  if(fixture< -1.06){return vec3f(1.,.61,.28)*56.;}
  return vec3f(1.,.66,.34)*80.;
}
fn nightLighting(p:vec3f,n:vec3f,eye:vec3f,tint:vec3f,lit:vec3f,gloss:f32,fixture:f32,interiorLight:f32)->vec3f{
  let dusk=view.skyLight.w;
  if(dusk<=0.){return lit;}
  let window=gloss==1.;
  let diffuse=select(tint,.08*tint,window);
  let time=view.weather.w;
  var emission=vec3f(0.);
  if(fixture>0.&&abs(n.y)<.15){
    let uv=vec2f(dot(p.xz,vec2f(n.z,-n.x)),p.y);
    let folds=.78+.12*sin(uv.x*13.)+.1*waviness(uv*2.);
    emission=roomRadiance(fixture,false)*folds*interiorLight;
  }else if(fixture< -2.5){
    emission=vec3f(1.,.746,.39)*48.;
  }else if(fixture< -1.5){
    emission=lanternHue(time)*2.5;
  }else if(fixture<0.){
    emission=burner(fixture);
  }
  let header=lightCell(p);
  if(header.w>0.&&p.y<header.z){
    let span=min(vec3u(header.xyw),vec3u(arrayLength(&lamps)));
    for(var i=span.x;i<span.y;i++){
      let source=lamps[i];
      let delta=source.xyz-p;
      let rr=dot(delta,delta);
      let code=u32(abs(source.w));
      let k=code&3u;
      let radius=select(select(9.,11.,k==0u),select(14.,30.,k==2u),k==1u||k==2u);
      if(rr>=radius*radius){continue;}
      let d=sqrt(max(.001,rr));
      let l=delta/d;
      let incidence=max(0.,dot(l,n));
      let base=512u*512u+256u*256u+1025u+3u*((code>>2u)-1u);
      let lamp=lamps[base];
      let horizontal=length(delta.xz);
      var visibility=1.;
      if(horizontal>.5){
        let ray=u32(i32(floor(atan2(-delta.z,-delta.x)*5.092958))&31);
        let bits=u32(lamps[base+1u+ray/16u][(ray/4u)&3u]);
        let limit=.5*f32((bits>>((ray&3u)*6u))&63u);
        visibility=1.-smoothstep(limit+.35,limit+1.7,horizontal);
      }
      if(visibility>0.){visibility*=lampOcclusion(p,n,l,d);}
      let flame=select(1.+.024*sin(6.*time+source.x)*sin(8.3*time+source.z),1.,k==2u);
      let cutoff=1.-smoothstep(.58*radius,radius,d);
      let beam=visibility*mix(.16,1.,smoothstep(-.55,.06,l.y))/max(.09,rr);
      let bounce=lamp.w*visibility/(1.+rr*.12);
      var specular=0.;
      if(incidence>0.&&gloss>0.&&visibility>0.){
        let halfRay=eye+l;
        let cosine=saturate(dot(n,halfRay)*inverseSqrt(max(dot(halfRay,halfRay),.000001)));
        let width=select(13.+110.*gloss*gloss,310.,window);
        specular=gloss*.024*(width+2.)*pow(cosine,width);
      }
      var intensity=lamp.rgb;
      if(source.w<0.){intensity=lanternHue(time-.18*d)*lamp.r;}
      emission+=intensity*flame*cutoff*(diffuse*(beam*incidence+bounce)+beam*specular);
    }
    for(var i=span.y;i+1u<span.z;i+=2u){
      let source=lamps[i];
      let delta=source.xyz-p;
      if(delta.y<=0.){break;}
      let pane=lamps[i+1u];
      let across=abs(dot(delta.xz,pane.xy));
      let depth=abs(dot(delta.xz,vec2f(-pane.y,pane.x)));
      let outside=vec2f(max(across-pane.z,0.),depth);
      let radius2=dot(outside,outside);
      if(radius2>=5.9*5.9){continue;}
      let blur=.32+.29*delta.y+.48*depth;
      let edges=vec2f(across+pane.z,across-pane.z);
      let angles=edges*inverseSqrt(edges*edges+vec2f(blur*blur));
      let spread=depth/(1.15+.42*delta.y);
      var spill=min(.92,abs(pane.w)/max(1.,delta.y))*.5*(angles.x-angles.y)/(1.+spread*spread);
      spill*=smoothstep(0.,.65,delta.y);
      spill*=1.-smoothstep(3.,5.9,sqrt(radius2));
      let d=max(.001,length(delta));
      let l=delta/d;
      let incidence=max(0.,dot(l,n));
      let radiance=roomRadiance(source.w,pane.w<0.);
      // Stop outside the pane's own voxel, measured perpendicular to
      // the facade. An oblique segment spends longer in this last cell.
      let segment=d*(1.-.9/max(.9,depth));
      if(radiance.r*spill>.001&&segment>.85){spill*=lampOcclusion(p,n,l,segment);}
      let shine=gloss*.18*max(n.y,0.)*smoothstep(0.,.2,incidence);
      emission+=radiance*spill*(diffuse*(.035+.76*incidence)+shine);
    }
  }
  return lit+emission*(dusk*view.eye.w);
}

// One air column, on all quality settings. Keep the nearly linear
// extinction of short paths and close the far view before the draw limit.
fn aerialDepth(tau:f32)->f32{
  let slope=mix(.78,.47,smoothstep(0.,.45,view.solar.w));
  return tau*mix(tau,1.,slope*(1.-smoothstep(1.,2.,tau)));
}
fn horizonFade(d:f32)->f32{
  // Fast mode clips at 2.3 / horizon.w. Reach the sky before that cut
  // without thickening the air across the foreground.
  return smoothstep(.60,2.24,d*view.horizon.w);
}
fn aerialLight(p:vec3f,colour:vec3f)->vec3f{
  let v=p-view.eye.xyz;
  let d=length(v);
  let tau=d*view.airDensity;
  if(tau<.003){return colour;}
  let h=sqrt(saturate(vec2f(view.eye.y,p.y)/2500.));
  let column=textureSampleLevel(roomAtlas,glassSampler,(vec2f(.5,896.5)+h*vec2f(447.,127.))/vec2f(512.,1024.),0.).rgb;
  let mist=smoothstep(.47,.91,view.solar.w);
  let particles=mix(column.g,column.b,mist*.72);
  // Molecular extinction depletes blue first on a long clear sightline.
  // The shallow aerosol layer is much more neutral, especially in mist.
  let density=mix(column.r*vec3f(.57,.92,1.54),vec3f(particles),.58+.39*mist);
  let opticalDepth=aerialDepth(tau);
  let fade=horizonFade(d);
  let extinction=max(vec3f(fade),(1.-exp(-density*opticalDepth))*smoothstep(.003,.018,tau));
  let direction=v/d;
  let forward=saturate(dot(direction,view.solar.xyz));
  let phase=1./(1.+16.*(1.-forward));
  var shaft=phase*(1.-view.zenith.w)*particles;
  if(view.sunTint.w>.5&&shaft>.18&&tau>.04&&d<420.){
    var sun=0.;
    for(var i=0;i<3;i++){
      let samplePoint=view.eye.xyz+v*((f32(i)+.5)/3.);
      let q=(view.light*vec4f(samplePoint,1.)).xyz;
      let uv=q.xy*vec2f(.5,-.5)+.5;
      sun+=mix(textureSampleCompareLevel(street,compare,uv,q.z),1.,shadowBorder(q));
    }
    let mask=smoothstep(.18,.31,shaft)*smoothstep(.04,.09,tau)*(1.-smoothstep(300.,420.,d));
    shaft*=mix(1.,.25+.25*sun,mask);
  }
  // Match the sky at infinite depth and let the shadowed shaft term
  // contribute only through the visible part of the air column.
  let horizon=skyHorizon(forward,solarStrength());
  let sky=scatteredSky(direction,horizon,max(fade,smoothstep(.035,.22,opticalDepth)));
  let air=sky+view.direct.rgb*shaft*.24*(1.-max(fade,smoothstep(.6,2.,opticalDepth)));
  return mix(colour,air,extinction);
}
