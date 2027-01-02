
@group(0) @binding(20) var<storage,read> lamps:array<vec4f>;
@group(0) @binding(21) var<storage,read> exposure:array<vec4f,2>;

// The survey stores pooled water above the contact-shadow range.
// Resolve the macro-scale drainage against the local stone relief.
fn streetMoisture(alpha:f32,rut:f32,banked:f32,crown:f32)->f32{
  let ponding=max(0.,(alpha*255.-191.)/64.);
  return .59*ponding-.52+.26*rut-.39*banked-19.*crown;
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
// Measure the street edge from the moving ground point, even while
// depth is sampled in the stationary projection around it.
fn streetBorder(p:vec3f)->f32{
  let d=abs(vec3f(p.xy,2.*p.z-1.)-view.streetWindow.xyz)*view.streetWindow.w;
  return smoothstep(.76,.985,max(max(d.x,d.y),d.z));
}
// Compare each texel with the receiver plane there. Testing the centre
// depth across the whole footprint makes a sloping road shadow itself.
fn shadowRow(i:vec2i,reference:vec4f)->vec4f{
  return reference-vec4f(textureLoad(street,i,0),textureLoad(street,i+vec2i(1,0),0),
    textureLoad(street,i+vec2i(2,0),0),textureLoad(street,i+vec2i(3,0),0));
}
// Unit-sum cubic B-spline at contact, widening into a four-texel tent.
// The contact shadow keeps its width between successive texel centres.
fn shadowWeights(x:vec4f,spread:f32)->vec4f{
  let outer=2.-abs(x);
  let inner=max(outer-1.,vec4f(0.));
  let cubic=(outer*outer*outer-4.*inner*inner*inner)/6.;
  return mix(cubic,.25*outer,spread);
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
  let spread=smoothstep(0.,.90,.00465*gap*(exposure[1].x/1.65));
  let wx=shadowWeights(dx,spread);
  let wy=shadowWeights(dy,spread);
  let zero=vec4f(0.);
  let visibility=select(zero,vec4f(wy.x),a<=zero)+select(zero,vec4f(wy.y),b<=zero)+
    select(zero,vec4f(wy.z),c<=zero)+select(zero,vec4f(wy.w),d<=zero);
  return saturate(dot(visibility,wx));
}
fn movingShade(p:vec3f,n:vec3f)->f32{
  let radius=view.moving[3].w;
  if(radius<=0.){return 1.;}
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
// A negative radius denotes the overhead moving pass for diffuse sky.
// Two rings cover both the near contacts and the gap under a cart.
fn movingAmbient(p:vec3f,n:vec3f)->f32{
  let radius=-view.moving[3].w;
  if(radius<=0.||n.y<=0.){return 1.;}
  let range=smoothstep(12.,23.,distance(p,view.eye.xyz));
  if(range>=1.){return 1.;}
  let q=(view.moving*vec4f(p,1.)).xyz;
  let fade=max(range,shadowBorder(q));
  if(fade>=1.){return 1.;}
  let uv=q.xy*vec2f(.5,-.5)+.5;
  let z=q.z-.0005;
  let d=vec2f(.055,.023)/(2.*radius);
  let v=vec2f(-d.y,d.x);
  let a=4.8*(d+v);
  let b=4.8*(d-v);
  let layer=i32(view.grid.w);
  let centre=textureSampleCompareLevel(district,compare,uv,layer,z);
  let inner=textureSampleCompareLevel(district,compare,uv+d,layer,z)+
    textureSampleCompareLevel(district,compare,uv-d,layer,z)+
    textureSampleCompareLevel(district,compare,uv+v,layer,z)+
    textureSampleCompareLevel(district,compare,uv-v,layer,z);
  let outer=textureSampleCompareLevel(district,compare,uv+a,layer,z)+
    textureSampleCompareLevel(district,compare,uv-a,layer,z)+
    textureSampleCompareLevel(district,compare,uv+b,layer,z)+
    textureSampleCompareLevel(district,compare,uv-b,layer,z);
  return 1.-.45*(1.-fade)*n.y*(1.-.24*centre-.095*(inner+outer));
}
fn shadowVisibility(p:vec3f,n:vec3f)->f32{
  let near=(view.light*vec4f(p+exposure[1].y*n,1.)).xyz;
  let blend=streetBorder(near);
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

// The local survey omits moving figures and wheels. Test the first
// half metre towards a lamp against the preceding frame. Accept only a thin
// layer in front of the ray so a foreground passer-by cannot shade an
// unrelated wall. The last taps subtend a wider source and fade away.
fn lampContact(p:vec3f,n:vec3f,l:vec3f,d:f32)->f32{
  if(view.previousLens.z==0.||dot(l,n)<.05){return 0.;}
  let clip=view.previousClip*vec4f(p+.012*n-view.previousEye,1.);
  if(clip.w<.3||clip.w>14.){return 0.;}
  let step=view.previousClip*vec4f(l,0.);
  let size=(vec2i(round(1./view.size.xy))+1)/2;
  var blocked=0.;
  for(var i=1;i<=7;i++){
    let t=f32(i)*(.036+.006*f32(i));
    if(t>d-.35){break;}
    let at=clip+step*t;
    if(at.w<=0.||any(abs(at.xy)>=at.ww)){break;}
    let uv=at.xy/at.w*vec2f(.5,-.5)+.5;
    let gap=at.w-viewSample(vec2i(uv*vec2f(size)),size).w;
    let contact=smoothstep(.012,.048,gap)*(1.-smoothstep(.14,.28,gap));
    blocked=max(blocked,contact*(1.-smoothstep(.18,.56,t)));
  }
  return blocked*(1.-smoothstep(8.,14.,clip.w));
}

// The nearest intersection is useful for a reflection, but its depth
// quantises the shadow of a lantern's own post into concentric rings.
// Follow the entire segment with fixed fractions, allowing partial
// coverage at both the receiver and the luminous end of the shade.
fn lampOcclusion(p:vec3f,n:vec3f,l:vec3f,d:f32)->f32{
  let local=view.streetOrigin.w*smoothstep(.85,1.55,d)*(1.-smoothstep(15.,24.,distance(p,view.eye.xyz)));
  if(local<=0.){return 1.;}
  let bias=mix(.34,.158,localWeight(p))*n;
  var coverage=0.;
  for(var i=0;i<16;i++){
    let t=(f32(i)+.5)/16.;
    let point=p+bias*(1.-t)+l*(d*t);
    let fine=localWeight(point);
    let solid=reflectionSample(point,fine).a;
    let receiver=smoothstep(.05,.42,t*d);
    let emitter=smoothstep(.39,.91,(1.-t)*d);
    let edge=1.-smoothstep(21.,26.,distance(point.xz,view.eye.xz));
    coverage=max(coverage,solid*receiver*emitter*edge);
  }
  return 1.-local*smoothstep(.045,.92,coverage);
}
// The flanking pair comes from the mill room's own row, including
// the reduced drop below the counting house roof. Do not cross floors.
fn pendantLight(p:vec3f,n:vec3f)->vec3f{
  let origin=view.pendants[0];
  let run=view.pendants[1];
  let extent=view.pendants[2];
  let source=view.pendants[3];
  let point=(p-view.eye.xyz)-origin.xyz;
  let along=dot(point.xz,run.xy);
  let across=dot(point.xz,vec2f(-run.y,run.x));
  if(point.y< -.03||point.y>=run.w||abs(along+extent.z)>extent.x||abs(across)>extent.y){return vec3f(0.);}
  let floorY=floor((point.y+.03)/source.x)*source.x;
  let height=min(floorY+extent.w,run.w-source.y);
  let start=clamp(floor(along/run.z),0.,max(0.,origin.w-2.));
  let a=vec3f(run.x*start*run.z,height,run.y*start*run.z)-point;
  let b=a+vec3f(run.x,0.,run.y)*run.z;
  let d2=max(vec2f(.16),vec2f(dot(a,a),dot(b,b)));
  let cosine=max(vec2f(0.),vec2f(dot(n,a),dot(n,b)));
  let edge=saturate(vec2f(1.)-d2*d2/(36.*36.));
  let weight=mix(.075,1.,smoothstep(0.,.4,a.y));
  var vis=vec2f(1.,min(1.,origin.w-1.));
  if(d2.x<36.&&cosine.x>0.){vis.x=lampOcclusion(p,n,a*inverseSqrt(d2.x),sqrt(d2.x));}
  if(vis.y>0.&&d2.y<36.&&cosine.y>0.){vis.y=lampOcclusion(p,n,b*inverseSqrt(d2.y),sqrt(d2.y));}
  let light=dot(vis,edge*edge*cosine*inverseSqrt(d2)/d2);
  return vec3f(1.,.78354,.50289)*(source.z*.318309886*light*weight);
}
fn lightCell(p:vec3f)->vec4f{
  let local=p.xz/8.;
  let cell=vec2i(floor(local))+256;
  var header=vec4f(0.);
  if(any(cell<vec2i(0))||any(cell>=vec2i(512))){
    let page=vec2i(floor(local/32.))+128;
    if(any(page<vec2i(0))||any(page>=vec2i(256))){return header;}
    let block=vec2i(lamps[512*512+page.y*256+page.x].zw);
    if(block.y==0){return header;}
    let size=vec2i(1)+vec2i((block.x>>10u)&31,block.x>>15u);
    let sub=(vec2i(floor(local))&vec2i(31))-vec2i(block.x&31,(block.x>>5u)&31);
    if(any(sub<vec2i(0))||any(sub>=size)){return header;}
    header=lamps[sub.y*size.x+sub.x-block.y];
  }else{header=lamps[cell.y*512+cell.x];}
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
// Four secondary sources from the actual facades. Their flux includes
// the projected solid angle at the lamp and the wall's reflectance.
fn lampReturn(patches:vec4f,delta:vec3f,n:vec3f)->vec3f{
  var indirect=vec3f(0.);
  for(var j=0u;j<4u;j++){
    let code=u32(patches[j]);
    if(code<512u){continue;}
    let angle=(f32(8u*j+(code&7u))+.5)*.19634954;
    let d=.5*f32((code>>3u)&63u);
    let axis=vec2f(cos(angle),sin(angle));
    let v=delta+vec3f(axis.x*d,-.45,axis.y*d);
    let r2=dot(v,v);
    let area=1.+.29*d*d;
    let solid=max(0.,dot(v.xz,axis))*max(0.,dot(v,n));
    let rgb=vec3f(vec3u((code>>9u)&31u,(code>>14u)&31u,code>>19u))/31.;
    indirect+=rgb*rgb*(solid/(max(.04,r2)*(r2+area)));
  }
  return indirect;
}
// The cap over the suspended arc directs most of its light downwards.
fn lampBeam(kind:u32,up:f32,shade:vec4f)->f32{
  if(shade.y<1.){return shade.y*mix(shade.z,shade.w,smoothstep(-.65,.56,up));}
  if(kind==2u){return .045+.59*smoothstep(-.38,.88,up);}
  return mix(.16,1.,smoothstep(-.55,.06,up));
}
fn roadLamps(p:vec3f,n:vec3f,tint:vec3f)->vec3f{
  var energy=0.;
  for(var i=0;i<12;i+=2){
    let a=view.headlamps[i];
    if(a.w==0.){break;}
    let b=view.headlamps[i+1];
    let delta=p-a.xyz;
    let d=dot(delta.xz,b.xy);
    let reach=select(17.,4.5,b.w<2.);
    if(d<0.||d>reach){continue;}
    let wide=select(.26,.86,b.w<2.);
    let side=dot(delta.xz,vec2f(-b.y,b.x));
    let v=(delta.y-d*(b.z-.14))/(.24+d*wide*.74);
    let u=(vec2f(side)+vec2f(-a.w,a.w))/(.21+d*wide);
    let lobes=vec2f(1.)-smoothstep(vec2f(.08),vec2f(1.),u*u+vec2f(v*v));
    let gain=(lobes.x+lobes.y)*(1.-smoothstep(.65*reach,reach,d));
    if(gain<=0.){continue;}
    let distanceToLight=max(.01,length(delta));
    let l=-delta/distanceToLight;
    let cosine=max(0.,dot(n,l));
    if(cosine>0.){
      let visible=lampOcclusion(p,n,l,distanceToLight);
      energy+=visible*b.w*gain*cosine/(1.+dot(delta,delta));
    }
  }
  return energy*vec3f(1.,.71,.39)*tint;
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
      let shade=lampOptics[u32(4.*fract(abs(source.w)))];
      let radius=array<f32,4>(21.,28.,30.,14.)[k];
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
      let open=visibility;
      if(visibility>0.){
        visibility*=lampOcclusion(p,n,l,d);
        if(visibility>0.){visibility*=1.-.82*lampContact(p,n,l,d);}
      }
      let flame=select(1.+.024*sin(6.*time+source.x)*sin(8.3*time+source.z),1.,k==2u);
      let cutoff=1.-smoothstep(.58*radius,radius,d);
      let beam=visibility*lampBeam(k,l.y,shade)/max(.04,rr+shade.x*shade.x);
      var bounce=vec3f(0.);
      if(open>0.){
        bounce=lampReturn(lamp,delta,n)*lampBeam(k,0.,shade)*open*(.55+.45*visibility);
        let ground=max(0.,.25-.55*n.y)*visibility/(10.+rr);
        bounce+=vec3f(.19,.17,.14)*lampBeam(k,.8,shade)*ground*(1.-.4*view.sun.w);
      }
      var specular=0.;
      if(incidence>0.&&gloss>0.&&visibility>0.){
        let halfRay=eye+l;
        let cosine=saturate(dot(n,halfRay)*inverseSqrt(max(dot(halfRay,halfRay),.000001)));
        let exponent=select(13.+110.*gloss*gloss,310.,window);
        let width=exponent/(1.+.5*exponent*shade.x*shade.x/max(.04,rr));
        specular=gloss*.024*(width+2.)*pow(cosine,width);
      }
      var intensity=candlepower[k];
      if(source.w<0.){intensity=lanternHue(time-.18*d)*intensity.r;}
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
  let atlas=vec2f(textureDimensions(roomAtlas,0));
  let column=textureSampleLevel(roomAtlas,glassSampler,(atlas-vec2f(511.5,127.5)+h*vec2f(447.,127.))/atlas,0.).rgb;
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
      sun+=mix(textureSampleCompareLevel(street,compare,uv,q.z),1.,streetBorder(q));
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
