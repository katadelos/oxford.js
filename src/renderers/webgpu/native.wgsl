struct View {
  clip:mat4x4f, inverse:mat4x4f, light:mat4x4f, town:mat4x4f,
  eye:vec4f, size:vec4f, sun:vec4f, direct:vec4f, ambient:vec4f, bounce:vec4f,
  zenith:vec4f, horizon:vec4f, grid:vec4f, weather:vec4f, roads:vec4f,
  streetOrigin:vec4f, skyLight:vec4f, depositBase:vec4f, flash:vec4f, solar:vec4f, sunTint:vec4f,
  previousClip:mat4x4f, previousLens:vec4f, previousEye:vec3f, airDensity:f32, moving:mat4x4f,
  localOrigin:vec4f, pendants:array<vec4f,4>,
  trainFrames:array<mat4x4f,4>, railLamps:array<vec4f,3>, railFire:vec4f,
  skids:array<vec4f,49>, headlamps:array<vec4f,12>, streetWindow:vec4f
}
fn tyreInk(p:vec3f)->f32{
  let box=view.skids[0];
  if(any(p.xz<box.xy)||any(p.xz>box.zw)){return 0.;}
  var ink=0.;
  for(var i=1;i<49;i+=2){
    let a=view.skids[i];
    let b=view.skids[i+1];
    if(a.w==0.){break;}
    let d=p-a.xyz;
    if(abs(d.y)>.13){continue;}
    let along=abs(dot(d.xz,b.xy))-b.z;
    let across=abs(abs(dot(d.xz,vec2f(-b.y,b.x)))-abs(b.w));
    var tread=1.-smoothstep(.024,.052,across);
    if(b.w<0.&&across<.26){
      let splash=fract(dot(floor(p.xz*52.),vec2f(.75487,.56984)));
      tread=max(tread,(1.-smoothstep(.055,.26,across))*(.14+.48*smoothstep(.71,.98,splash)));
    }
    tread*=1.-smoothstep(.012,.082,along);
    ink=max(ink,a.w*tread*(1.-smoothstep(.065,.13,abs(d.y))));
  }
  return ink;
}
@group(0) @binding(31) var coverPages:texture_2d_array<f32>;
fn cutGrad(uv:vec2f,dx:vec2f,dy:vec2f,layer:vec3f)->vec4f{
  let data=textureSampleGrad(grain,repeatSampler,uv*layer.xy,i32(layer.z),dx*layer.xy,dy*layer.xy);
  return (data-128./255.)*vec4f(1.,1.,2.,2.);
}
fn surveySurface(p:vec2f)->vec4f{
  let side=f32(textureDimensions(coverPages).x);
  if(side<8.){return vec4f(0.);}
  let cell=(vec2f(336.,326.)+surveyRotation*(p-vec2f(-83.,58.)))/128.;
  let tile=floor(cell);
  let fade=1.-smoothstep(2.,3.,max(abs(cell.x-view.grid.x),abs(cell.y-view.grid.y)));
  if(fade<=0.){return vec4f(0.);}
  let layer=vec2i(tile-6.*floor(tile/6.));
  let uv=(fract(cell)*(side-8.)+4.)/side;
  let s=textureSampleLevel(coverPages,repeatSampler,uv,layer.x+6*layer.y,0.);
  return vec4f(pow(s.rgb/max(.01,s.a),vec3f(2.2)),s.a*fade);
}
fn cutPage(at:vec2f,span:f32,base:i32)->vec4f{
  let side=f32(textureDimensions(coverPages).x);
  let cell=at/span;
  let tile=floor(cell);
  let layer=vec2i(tile-5.*floor(tile/5.));
  let uv=(fract(cell)*(side-8.)+4.)/side;
  return textureSampleLevel(coverPages,repeatSampler,uv,base+layer.x+5*layer.y,0.);
}
fn surveyCut(p:vec2f)->vec4f{
  if(textureNumLayers(coverPages)<=36u){return vec4f(0.);}
  let delta=abs(surveyRotation*(p-view.eye.xz));
  let reach=max(delta.x,delta.y);
  if(reach>=240.){return vec4f(0.);}
  let at=vec2f(336.,326.)+surveyRotation*(p-vec2f(-83.,58.));
  // Only read two survey scales inside a transition band.
  if(reach<=16.){return cutPage(at,12.,36);}
  if(reach<=70.){
    let middle=cutPage(at,48.,61);
    if(reach>=24.){return middle;}
    return mix(cutPage(at,12.,36),middle,smoothstep(16.,24.,reach));
  }
  var field=cutPage(at,120.,86);
  if(reach<96.){return mix(cutPage(at,48.,61),field,smoothstep(70.,96.,reach));}
  field.a*=1.-smoothstep(207.,240.,reach);
  return field;
}
struct Motion {cycle:vec4f, velocity:vec4f, action:vec4f, feet:vec4f, incline:vec4f, soleGrade:vec4f}
@group(0) @binding(0) var<uniform> view:View;
@group(0) @binding(1) var<storage,read> relief:array<u32>;
@group(0) @binding(2) var grain:texture_2d_array<f32>;
@group(0) @binding(3) var stone:texture_2d<f32>;
@group(0) @binding(4) var labels:texture_2d<f32>;
@group(0) @binding(5) var repeatSampler:sampler;
@group(0) @binding(6) var street:texture_depth_2d;
@group(0) @binding(7) var district:texture_depth_2d_array;
@group(0) @binding(8) var compare:sampler_comparison;
@group(0) @binding(9) var<storage,read> motions:array<Motion>;
@group(0) @binding(10) var poses:texture_2d<f32>;
@group(0) @binding(11) var<storage,read> wardrobe:array<vec4f>;

@group(0) @binding(12) var roadMap:texture_2d<f32>;
@group(0) @binding(13) var aggregate:texture_2d<f32>;
@group(0) @binding(14) var pebbles:texture_2d<f32>;
@group(0) @binding(15) var painted:texture_2d<f32>;
@group(0) @binding(19) var<uniform> mapping:array<vec4f,2>;
@group(0) @binding(16) var frontages:texture_3d<f32>;
@group(0) @binding(17) var streetSteps:texture_2d<f32>;
@group(0) @binding(18) var glassSampler:sampler;
struct Vertex {
  @location(0) p:vec3f, @location(1) n:vec3f, @location(2) color:vec3f,
  @location(3) uv:vec2f, @location(4) joints:vec4u,
  @location(6) x:vec4f, @location(7) y:vec4f, @location(8) z:vec4f,
  @location(9) paint:vec4f, @location(10) flags:vec4f
}
struct Surface {
  @builtin(position) @invariant clip:vec4f,
  @location(0) p:vec3f, @location(1) n:vec3f, @location(2) tint:vec3f,
  @location(3) @interpolate(flat) kind:vec4f, @location(4) uv:vec2f, @location(5) alpha:f32, @location(6) room:vec2f
}
fn sample16(i:u32)->f32{
  return f32((relief[i>>1u]>>((i&1u)*16u))&65535u);
}
fn height(cell:vec2i,town:bool)->f32{
  let c=vec2u(cell);
  if(town){return sample16(townBase+c.y*townSize+c.x)/256.-32.;}
  let slot=relief[(c.y>>8u)*columns+(c.x>>8u)]&255u;
  if(slot!=0u){return sample16((slot<<16u)+((c.y&255u)<<8u)+(c.x&255u))/256.-32.;}
  let p=clamp((vec2f(c)*surveyStep+origin-valleyOrigin)/interval,vec2f(0.),vec2f(valleySize-1u));
  let q=min(vec2u(p),valleySize-2u);
  let f=p-vec2f(q);
  let k=65536u+q.y*valleySize.x+q.x;
  let b=k+valleySize.x;
  return mix(mix(sample16(k),sample16(k+1u),f.x),mix(sample16(b),sample16(b+1u),f.x),f.y)*.01-24.;
}
fn ground(xz:vec2f)->f32{
  let town=xz.y>=townOrigin.y;
  let end=select(lastCell,vec2i(i32(townSize)-1),town);
  let xy=clamp(select((xz-origin)/surveyStep,(xz-townOrigin)/spacing,town),vec2f(0.),vec2f(end));
  let i=min(vec2i(xy),end-1);
  let f=xy-vec2f(i);
  // All three survey triangle corners usually share one relief page.
  // Resolve each separately only at a seam or outside the resident tiles.
  let local=vec2u(i)&vec2u(255u);
  if(!town&&all(local<vec2u(255u))){
    let slot=relief[(u32(i.y)>>8u)*columns+(u32(i.x)>>8u)]&255u;
    if(slot!=0u){
      let k=(slot<<16u)+(local.y<<8u)+local.x;
      let b=sample16(k+1u)/256.-32.;
      let c=sample16(k+256u)/256.-32.;
      if(f.x+f.y<=1.){
        return (1.-f.x-f.y)*(sample16(k)/256.-32.)+f.x*b+f.y*c;
      }
      return (f.x+f.y-1.)*(sample16(k+257u)/256.-32.)+(1.-f.y)*b+(1.-f.x)*c;
    }
  }
  let b=height(i+vec2i(1,0),town);
  let c=height(i+vec2i(0,1),town);
  if(f.x+f.y<=1.){
    return (1.-f.x-f.y)*height(i,town)+f.x*b+f.y*c;
  }
  return (f.x+f.y-1.)*height(i+1,town)+(1.-f.y)*b+(1.-f.x)*c;
}
fn displacement(v:Vertex,local:vec3f)->vec3f{
  var p=local;
  let flags=u32(v.flags.y);
  if((flags&2u)!=0u){
    p.x+=v.uv.x*(1./length(v.x.xyz)-1./1.2);
    p.y+=v.uv.y*(1./length(v.y.xyz)-1./1.8);
  }
  if((flags&4u)!=0u){
    let r=mix(-v.flags.w,v.paint.w,p.y+.5);
    p.x*=r;p.z*=r;
  }
  return mat3x3f(v.x.xyz,v.y.xyz,v.z.xyz)*p;
}
fn world(v:Vertex,local:vec3f)->vec3f{
  var site=displacement(v,local)+vec3f(v.x.w,v.y.w,v.z.w);
  if((u32(v.flags.y)&1u)==0u){site.y+=ground(site.xz);}
  return site;
}
@vertex fn closeShadow(v:Vertex)->@builtin(position) vec4f{return view.light*vec4f(world(v,v.p),1.);}
@vertex fn wideShadow(v:Vertex)->@builtin(position) vec4f{return view.town*vec4f(world(v,v.p),1.);}
struct Solid {
  @location(0) p:vec3f,
  @location(6) x:vec4f, @location(7) y:vec4f, @location(8) z:vec4f,
  @location(9) paint:vec4f, @location(10) flags:vec4f
}
fn solidPoint(s:Solid)->vec4f{
  var v:Vertex;
  v.x=s.x;v.y=s.y;v.z=s.z;v.paint=s.paint;v.flags=s.flags;
  return vec4f(world(v,s.p),1.);
}
@vertex fn solidClose(s:Solid)->@builtin(position) vec4f{return view.light*solidPoint(s);}
@vertex fn solidWide(s:Solid)->@builtin(position) vec4f{return view.town*solidPoint(s);}
fn boneAt(id:u32,row:f32)->mat3x4f{
  // Interpolate between animation frames only. The anisotropic surface
  // sampler can blend adjacent matrix columns on iOS.
  let step=1./vec2f(textureDimensions(poses));
  let uv=(vec2f(f32(id*3u),row)+.5)*step;
  let dx=vec2f(step.x,0.);
  return mat3x4f(textureSampleLevel(poses,glassSampler,uv,0.),
    textureSampleLevel(poses,glassSampler,uv+dx,0.),textureSampleLevel(poses,glassSampler,uv+2.*dx,0.));
}
fn bone(j:u32,m:Motion,elapsed:f32)->mat3x4f{
  var id=j;
  if(m.action.x>0.&&(id==4u||id==6u)){
    id=select(16u,14u,m.action.x==1.)+select(0u,1u,id==6u);
  }
  if(m.action.x>0.&&id==24u){id=select(26u,25u,m.action.x==1.);}
  if(m.action.x>0.&&id==32u){id=select(34u,33u,m.action.x==1.);}
  let row=m.cycle.x+fract(m.cycle.y+elapsed*m.velocity.z)*32.;
  var w=m.cycle.z;
  let gesture=select(id==3u||id==5u||id==23u||id==31u,(id>=16u&&id<=18u)||id==26u||id==34u,m.action.y>=693.&&m.action.y<726.);
  if(gesture){w*=1.-m.action.z;}
  if(w==0.){return boneAt(id,m.action.y);}
  let pose=boneAt(id,row);
  if(w>=1.){return pose;}
  return pose*w+boneAt(id,m.action.y)*(1.-w);
}
struct Record {x:vec4f,y:vec4f,z:vec4f,paint:vec4f}
// A zero vertex normal can contaminate an entire interpolated triangle,
// then every tap of the HDR bloom. Carry zero to the face calculation.
fn vertexNormal(v:vec3f)->vec3f{
  return v*inverseSqrt(max(dot(v,v),1e-24));
}
@group(1) @binding(0) var<storage,read> records:array<Record>;
@group(1) @binding(1) var<uniform> districtModel:mat4x4f;
@vertex fn building(@location(0) p:vec3f,@location(1) n:vec3f,@location(5) id:u32)->Surface{
  if(id==65536u){
    var clipped:Surface;
    clipped.clip=vec4f(0.,0.,-1.,1.);
    return clipped;
  }
  let r=records[id&65535u];
  let basis=mat3x3f(r.x.xyz,r.y.xyz,r.z.xyz);
  let centre=(districtModel*vec4f(r.x.w,r.y.w,r.z.w,1.)).xyz;
  let rotation=mat3x3f(districtModel[0].xyz,districtModel[1].xyz,districtModel[2].xyz);
  let axis=rotation*cross(basis*n.zxy,basis*n.yzx);
  let opposite=dot(axis,centre-view.eye.xyz)>0.;
  let flip=select(vec3f(-1.,1.,-1.),vec3f(1.,-1.,-1.),n.y>.5);
  let local=select(p,p*flip,opposite);
  let offset=rotation*(basis*local);
  let site=centre+offset;
  let normal=vertexNormal(rotation*(basis*select(n,-n,opposite)));
  let tag=u32(max(0.,r.paint.w))&65535u;
  let baked=select(floor(r.paint.w/65536.),floor(-r.paint.w/16.),r.paint.w<0.);
  let bits=tag&63u;
  let whole=(bits&56u)==56u;
  let face=select(f32((bits>>select(3u,0u,n.x>.5))&7u),0.,n.y>.5||whole);
  let kind=select(select(face,3.75,face==3.),-1.-r.paint.w-16.*baked,r.paint.w<0.);
  let uv=select(select(local.xy,local.zy,n.x>.5),local.xz,n.y>.5);
  // Opaque boxes use the flat seed for a material ID and the room
  // interpolator for face dimensions. Glass keeps the pane-local offset.
  var size=vec2f(length(select(r.x.xyz,r.z.xyz,n.x>.5)),length(select(r.y.xyz,r.z.xyz,n.y>.5)));
  // 8..15 are whole-box finishes. Inferred boxes carry the precomputed
  // limestone weight above 15, leaving 0..7 to non-box primitives.
  var seed=select(16.+f32(tag>>6u),8.,r.paint.w<0.);
  if(whole){seed=8.+f32(bits&7u);}
  if(seed==9.||seed==10.){seed+=.95*fract(dot(centre,vec3f(.731,.293,.857)));}
  if(kind==4.){
    let o=vec2f(dot(offset.xz,vec2f(normal.z,-normal.x)),offset.y);
    let plan=roomChoice(centre,size,false,o,true,r.paint.r<0.,0.);
    size=plan.xy;
    seed=plan.z;
  }
  var tint=r.paint.rgb;
  var code=baked;
  if(tint.r<0.){
    let fixture=floor(-tint.r/2048.);
    tint.r=(-tint.r-fixture*2048.)/2040.;
    code+=fixture*256.;
  }
  return Surface(view.clip*vec4f((centre-view.eye.xyz)+offset,1.),site,normal,tint,vec4f(kind,1.,seed,code),uv,1.,size);
}
// Only vertex attributes are streamed for resident batches. The high
// half of firstInstance identifies the batch within this archive page.
struct ArchivedVertex {
  @location(0) p:vec3f, @location(1) n:vec3f, @location(2) color:vec3f,
  @location(3) uv:vec2f, @location(4) joints:vec4u,
}
struct Batch {
  model:mat4x4f, tint:vec4f, kind:f32, flags:u32, poses:u32, colours:u32,
}
@group(1) @binding(2) var<storage,read> archive:array<u32>;
@group(1) @binding(3) var<storage,read> batches:array<Batch>;
fn triple(i:u32)->vec3f{
  return bitcast<vec3f>(vec3u(archive[i],archive[i+1u],archive[i+2u]));
}
fn pigment(i:u32)->f32{
  return f32((archive[i/4u]>>((i%4u)*8u))&255u)/255.;
}
fn unpackArchive(a:ArchivedVertex,id:u32)->Vertex{
  let b=batches[id>>16u];
  let j=id&65535u;
  let stride=select(3u,4u,(b.flags&32u)!=0u);
  let i=b.poses+4u*stride*j;
  let rotation=mat3x3f(b.model[0].xyz,b.model[1].xyz,b.model[2].xyz);
  let origin=(b.model*vec4f(triple(i+3u*stride),1.)).xyz;
  let x=vec4f(rotation*triple(i),origin.x);
  let y=vec4f(rotation*triple(i+stride),origin.y);
  let z=vec4f(rotation*triple(i+2u*stride),origin.z);
  var tint=b.tint.rgb;
  if((b.flags&64u)!=0u){
    let at=4u*b.colours+3u*j;
    tint*=vec3f(pigment(at),pigment(at+1u),pigment(at+2u));
  }else if((b.flags&128u)!=0u){
    tint*=triple(b.colours+3u*j);
  }
  var flags=f32(b.flags&31u);
  var chamber=0.;
  let offset=b.flags>>8u;
  if(offset!=0u){
    var fixture=bitcast<f32>(archive[offset+j]);
    if(b.kind==6.){
      chamber=floor(fixture*.5);
      fixture-=2.*chamber;
    }
    if(fixture!=0.){flags+=(round((fixture+3.)*1024.)+1.)*64.;}
  }
  return Vertex(a.p,a.n,a.color,a.uv,a.joints,x,y,z,vec4f(tint,-2048.*chamber),
    vec4f(b.kind,flags,b.tint.a,0.));
}
@vertex fn archiveClose(a:ArchivedVertex,@builtin(instance_index) id:u32)->@builtin(position) vec4f{
  return view.light*vec4f(world(unpackArchive(a,id),a.p),1.);
}
@vertex fn archiveWide(a:ArchivedVertex,@builtin(instance_index) id:u32)->@builtin(position) vec4f{
  return view.town*vec4f(world(unpackArchive(a,id),a.p),1.);
}
@vertex fn solidArchiveClose(@location(0) p:vec3f,@builtin(instance_index) id:u32)->@builtin(position) vec4f{
  var a:ArchivedVertex;
  return view.light*vec4f(world(unpackArchive(a,id),p),1.);
}
@vertex fn solidArchiveWide(@location(0) p:vec3f,@builtin(instance_index) id:u32)->@builtin(position) vec4f{
  var a:ArchivedVertex;
  return view.town*vec4f(world(unpackArchive(a,id),p),1.);
}
// Aerial vegetation uses the same resident record layout as buildings.
// The per-draw uniform carries the seasonal tint and terrain flags.
@vertex fn stand(a:ArchivedVertex,@location(5) id:u32)->Surface{
  let r=records[id];
  let paint=vec4f(r.paint.rgb*districtModel[0].rgb,0.);
  return shadeVertex(Vertex(a.p,a.n,a.color,a.uv,a.joints,r.x,r.y,r.z,paint,districtModel[1]));
}
@vertex fn archiveColour(a:ArchivedVertex,@builtin(instance_index) id:u32)->Surface{
  return shadeVertex(unpackArchive(a,id));
}
@vertex fn forward(v:Vertex)->Surface{return shadeVertex(v);}
// The ground has white vertex tint and no skeleton. Use the very same
// transform for colour and the depth-equal survey overlay.
@vertex fn groundTile(@location(0) p:vec3f,@location(1) n:vec4f,@location(3) uv:vec2f,
    @location(6) x:vec4f,@location(7) y:vec4f,@location(8) z:vec4f,
    @location(9) paint:vec4f,@location(10) flags:vec4f)->Surface{
  return shadeVertex(Vertex(p,n.xyz,vec3f(1.),uv,vec4u(0u),x,y,z,paint,flags));
}
@vertex fn movingShadow(v:Vertex)->@builtin(position) vec4f{
  let site=shadeVertex(v).p;
  return vec4f((view.moving*vec4f(site,1.)).xyz,1.);
}
fn hinge(angle:f32)->mat2x2f{
  let c=cos(angle);
  let s=sin(angle);
  return mat2x2f(c,s,-s,c);
}
fn horseRig(v:Vertex)->bool{return v.flags.x==20.||v.flags.x==52.;}
fn limbMatrix(m:Motion)->mat3x4f{return mat3x4f(m.cycle,m.velocity,m.action);}
fn blendLimbs(v:Vertex,a:Motion,b:Motion,c:Motion)->Motion{
  let w=floor(v.uv)/255.;
  let pose=limbMatrix(a)*max(0.,1.-w.x-w.y)+limbMatrix(b)*w.x+limbMatrix(c)*w.y;
  var m:Motion;
  m.cycle=pose[0];m.velocity=pose[1];m.action=pose[2];
  return m;
}
fn shadeVertex(v:Vertex)->Surface{
  var m:Motion;
  if(v.flags.w>0.){
    let base=u32(v.flags.w)-1u;
    if(horseRig(v)){
      m=motions[base+v.joints.x];
      if(any(v.uv>=vec2f(1.))){
        m=blendLimbs(v,m,motions[base+v.joints.y],motions[base+v.joints.z]);
      }
    }else{m=motions[base];}
  }
  return poseVertex(v,m,view.grid.z);
}
fn poseVertex(v:Vertex,m:Motion,elapsed:f32)->Surface{
  var local=v.p;
  var normal=v.n;
  var tint=v.paint.rgb*v.color;
  var draft=0.;
  if((u32(v.flags.y)&16u)!=0u){
    let basis=mat3x3f(v.x.xyz,v.y.xyz,v.z.xyz);
    let axis=cross(basis*normal.zxy,basis*normal.yzx);
    if(dot(axis,vec3f(v.x.w,v.y.w,v.z.w)-view.eye.xyz)>0.){
      local*=select(vec3f(-1.,1.,-1.),vec3f(1.,-1.,-1.),normal.y>.5);
      normal=-normal;
    }
  }
  let horse=horseRig(v);
  if(horse){
    let limb=limbMatrix(m);
    local=vec4f(local,1.)*limb;
    normal=vec4f(normal,0.)*limb;
  }else if(v.flags.x==19.){
    tint=v.color;
    let stroke=v.paint.xyz;
    if(v.joints.x==4u){
      let pitch=-v.z.y/length(v.z.xyz);
      let dip=hinge(stroke.z*(.16+.84*smoothstep(-.39,.296,pitch)));
      let pivot=vec2f(.012,.061);
      local=vec3f(v.p.x,pivot+dip*(v.p.yz-pivot));
      normal=vec3f(normal.x,dip*normal.yz);
    }else if(v.joints.x==3u){
      let side=sign(v.p.x);
      let wrist=vec2f(.32,.013);
      let shoulder=vec2f(.025,.013);
      var arm=vec2f(abs(v.p.x),v.p.y);
      let hand=select(0.,stroke.y,arm.x>wrist.x);
      arm=wrist+hinge(hand)*(arm-wrist);
      arm=shoulder+hinge(stroke.x)*(arm-shoulder);
      let reach=abs(v.p.x);
      let taper=smoothstep(.27,.49,reach);
      let folded=vec3f(side*(.057+.018*sin(6.*reach)-.045*taper+.53*(v.p.y-.013)),
        (.46-.39*taper)*v.p.z,.067-.54*reach+.024*taper);
      local=mix(vec3f(side*arm.x,arm.y,v.p.z),folded,stroke.z);
      normal=vec3f(hinge(side*(stroke.x+hand))*normal.xy,normal.z);
      normal=mix(normal,vec3f(side,.12,.14),stroke.z);
    }else if(v.joints.x==0u){
      local.y-=.33*v.p.z*stroke.z;
    }else if(v.joints.x==1u){
      let cs=normalize(vec2f(v.y.y,v.z.y));
      let heel=vec2f(-.132,-.018);
      let toe=heel+mat2x2f(cs,vec2f(-cs.y,cs.x))*(v.p.yz-heel);
      local=vec3f(v.p.x,mix(v.p.yz,toe,stroke.z*(1.-smoothstep(-.124,-.06,v.p.y))));
      local*=stroke.z;
    }
  }else if(v.flags.w>0.){
    let style=u32(m.cycle.w)*dyesPerStyle;
    let cloth=wardrobe[style+v.joints.w];
    draft=max(0.,cloth.a-1.);
    tint*=cloth.rgb*(255./128.);
    // Turn the head about the same neck pivot as the walking rig.
    if(v.joints.x==2u){
      let face=wardrobe[style+faceShape+2u];
      if(v.joints.w<9u||v.joints.w==34u){
        let shape=wardrobe[style+faceShape];
        let child=max(0.,-face.w);
        let age=max(0.,face.w);
        let jaw=1.-smoothstep(1.51,1.56,local.y);
        let width=1.+.061*shape.x*(1.-smoothstep(1.59,1.65,local.y))+.074*jaw*shape.y+.042*child;
        let t=view.weather.w+5.*shape.x;
        let blink=1.-smoothstep(.012,.106,abs(fract((t+.14*sin(t))*(.243+.065*shape.z))-.5)*4.);
        let speaking=(m.action.y>=264.&&m.action.y<297.)||(m.action.y>=858.&&m.action.y<957.)
            ||(m.action.y>=2673.&&m.action.y<2706.) // news seller
            ||(m.action.y>=3069.&&m.action.y<3102.) // speaking at table
            ||(m.action.y>=3234.&&m.action.y<3267.); // speaking at bar
        let beat=(m.action.y%33.)*.19635;
        let emphasis=select(0.,1.-m.cycle.z*(1.-m.action.z),speaking);
        let speech=(.49+.32*sin(13.*beat)+.19*sin(7.*beat))*emphasis;
        if(v.joints.w==1u){
          let travel=v.uv*vec2f(.0001305,.000129625)*select(speech,blink,local.y>1.545);
          local+=vec3f(0.,travel);
        }else if(v.joints.w==34u){
          let centre=1.-smoothstep(.005,.014,abs(abs(local.x)-.032));
          local.x+=centre*(.003*m.velocity.w+.00067*sin(t*2.8));
          local.z-=.0031*blink;
          tint*=mix(vec3f(1.),face.rgb,1.-smoothstep(.08,.15,tint.r));
        }else if(v.joints.w==2u){
          let brow=(1.-smoothstep(.004,.012,abs(local.y-1.593)))*smoothstep(.09,.113,local.z);
          local.y+=brow*(.00175*sin(1.7*t)+.0037*emphasis*sin(beat+.74));
        }
        let mouth=(1.-smoothstep(.002,.014,abs(local.y-1.509)))*smoothstep(.098,.12,local.z);
        local.y+=.0032*shape.w*mouth*smoothstep(.004,.026,abs(local.x));
        local.z+=.004*shape.y*smoothstep(.09,.112,local.z)*(1.-smoothstep(1.48,1.503,local.y));
        local.z+=(.006*shape.z+.002*age)*smoothstep(.13,.15,local.z)*(1.-smoothstep(.009,.027,abs(local.y-1.544)));
        local.x*=width;
        normal.x/=width;
      }
      if(face.w<0.){
        local=vec3f(local.x*1.068,local.y+.01*smoothstep(1.585,1.665,local.y),local.z*1.068);
      }
      let pivot=vec3f(0.,1.493,.023);
      let roll=hinge(m.incline.w);
      let pitch=hinge(m.incline.z);
      let yaw=hinge(-m.velocity.w);
      local-=pivot;
      local=vec3f(roll*local.xy,local.z);
      local=vec3f(local.x,pitch*local.yz);
      local=vec3f(yaw*local.xz,local.y).xzy+pivot;
      normal=vec3f(roll*normal.xy,normal.z);
      normal=vec3f(normal.x,pitch*normal.yz);
      normal=vec3f(yaw*normal.xz,normal.y).xzy;
      local=mix(local,v.p,f32(v.joints.z)/255.);
      normal=mix(normal,v.n,f32(v.joints.z)/255.);
    }else if(local.y>.7&&v.joints.x!=18u){
      let build=wardrobe[style+faceShape+3u];
      let waist=smoothstep(.71,.96,local.y)*(1.-smoothstep(1.01,1.28,local.y));
      let chest=smoothstep(1.03,1.27,local.y)*(1.-smoothstep(1.33,1.43,local.y));
      local.x*=1.+.108*build.x*waist+.082*build.y*chest-.09*build.w*chest;
      local.z*=1.+.23*build.x*waist+.126*build.y*chest;
    }else if(v.joints.w==5u&&local.y<.43){
      let young=wardrobe[style+faceShape+3u].w;
      let sock=young*(1.-smoothstep(.316,.36,local.y));
      local.x=mix(local.x,sign(local.x)*.092,sock*.43);
      local.z*=1.-.45*sock;
      tint*=1.-.57*sock;
    }
    var pose=bone(v.joints.x,m,elapsed);
    if(v.joints.z!=0u){
      let w=f32(v.joints.z)/255.;
      pose=pose*(1.-w)+bone(v.joints.y,m,elapsed)*w;
    }
    local=vec4f(local,1.)*pose;
    normal=vec4f(normal,0.)*pose;
    if(m.action.w<0.){local.y+=(m.feet.x+m.feet.y*local.z)*(1.-v.uv.x/127.);}
    if(v.joints.x>=7u&&v.joints.x<=12u){
      let left=v.joints.x%2u==1u;
      var plant=select(vec3f(m.feet.w,m.incline.xy),m.feet.xyz,left);
      let grade=select(m.soleGrade.zw,m.soleGrade.xy,left);
      plant.y+=dot(grade,v.p.xz-vec2f(select(.092,-.092,left),0.))*(1.-smoothstep(.11,.23,v.p.y));
      local+=plant*(1.-smoothstep(.16,.86,v.p.y));
    }
    if(v.joints.x==13u){
      if(m.action.w>0.){
        let fall=1.-smoothstep(.38,.588,v.p.y);
        let waist=smoothstep(.54,.945,v.p.y);
        let seat=smoothstep(-.17,.145,v.p.z);
        let skirtZ=.424+.6*v.p.z;
        let lapZ=.337+.76*v.p.z-.35*waist;
        let lapY=.46+.084*seat+.094*waist*waist;
        var lap=vec3f(v.p.x*mix(.91,1.,waist),mix(lapY,v.p.y+.018,fall),mix(lapZ,skirtZ,fall));
        if(m.action.y>=792.&&m.action.y<825.){
          lap.y+=(1.-waist)*mix(.193*seat,.292,fall);
          lap.z+=.243*fall;
        }
        local=mix(local,lap,m.action.w);
        let bend=1.35*(1.-fall)*(1.-waist);
        normal=mix(normal,vec3f(v.n.x,hinge(-bend)*v.n.yz),m.action.w);
      }
      if(m.action.y>=660.&&m.action.y<693.){
        local.y+=.105*m.action.z*(1.-smoothstep(0.,.22,v.p.x))*(1.-smoothstep(.2,.72,v.p.y));
      }
    }
    if(v.joints.x==2u&&v.joints.w>=9u&&v.joints.w<=20u&&m.action.y>=627.&&m.action.y<660.){
      let tip=m.action.z*smoothstep(.68,1.,m.action.z);
      local+=tip*vec3f(0.,.028+.23*v.p.z,.019);
    }
    local+=vec3f(m.velocity.x,0.,m.velocity.y)*elapsed;
    if(cloth.a==0.){local=vec3f(0.);}
  }
  let centre=vec3f(v.x.w,v.y.w,v.z.w);
  var delta=displacement(v,local);
  if((u32(v.flags.y)&1u)==0u){delta.y+=ground(centre.xz+delta.xz);}
  let basis=mat3x3f(v.x.xyz,v.y.xyz,v.z.xyz);
  let scale=vec3f(dot(v.x.xyz,v.x.xyz),dot(v.y.xyz,v.y.xyz),dot(v.z.xyz,v.z.xyz));
  var n=vertexNormal(basis*(normal/max(scale,vec3f(1e-12))));
  // Match the shared distant terrain at the outer edge of the road cut.
  if(v.flags.x==9.&&v.uv.x!=0.){
    delta.y-=v.uv.x*smoothstep(78.,128.,distance(centre.xz+delta.xz,view.eye.xz));
  }
  if(v.flags.x==.5){
    // Paving beds shear with the grade. Keep the kerb plumb and its
    // worn lip perpendicular to the actual fall of the top face.
    n=vertexNormal(cross(basis[1],basis[2])*normal.x+
                cross(basis[2],basis[0])*normal.y+cross(basis[0],basis[1])*normal.z);
  }
  var kind=select(v.flags.x,11.,v.flags.x==19.);
  if(horse){kind=v.flags.x-3.;}
  if(kind==42.||kind==16.||kind==48.){delta+=sway(v);}
  if(kind==18.){
    // Share the wind field with tree crowns and the WebGL blade shader.
    let p=centre.xz+delta.xz;
    let t=view.weather.w;
    let h=length(v.y.xyz);
    let tip=max(0.,v.p.y);
    let gust=.38+.64*sin(dot(p,vec2f(.121,.054))-.87*t)+.41*sin(dot(p,vec2f(.067,.092))-.53*t);
    let ripple=sin(dot(p,vec2f(.53,.38))-t*1.9)+.47*sin(3.1*t-p.y*1.3);
    let strength=1.+.55*view.weather.z-.28*view.weather.x+view.direct.w*(.45+.24*sin(.93*t));
    delta+=vec3f(.91,0.,.41)*(h*tip*tip*strength*(.11*gust+.081*ripple));
    delta.y-=tip*h*min(.94,view.weather.x*.16/max(.05,h));
    // Diffuse sky reaches the entire tuft. Interpolate the normals up
    // towards the tip to soften the shading of thin two-sided leaves.
    n=normalize(vec3f(n.x*.38,.76+.24*tip,n.z*.38));
  }
  let site=centre+delta;
  if((u32(v.flags.y)&32u)!=0u){
    let i=vec2i((site.xz-origin)/surveyStep);
    let dx=height(i-vec2i(1,0),false)-height(i+vec2i(1,0),false);
    let dz=height(i-vec2i(0,1),false)-height(i+vec2i(0,1),false);
    n=normalize(vec3f(dx,2.*surveyStep,dz));
  }
  var seed=0.;
  if(kind==15.){
    // The door mesh encodes unpainted hardware and glass by sign.
    seed=1.;
    if(v.color.r<0.){tint=abs(v.color);seed=select(3.,5.,tint.r>.2);}
    // A glazed door is an opaque leaf. Give it the room beyond the
    // pane. Only a transparent case can composite over real shelves.
    kind=select(0.,4.,v.color.g<0.);
  }
  if(kind==0.&&v.paint.w>=56.&&v.paint.w<64.&&(u32(v.flags.y)&4u)==0u){
    seed=v.paint.w-56.;
  }else if(kind==0.&&v.paint.w>0.&&abs(v.n.y)<.1&&(u32(v.flags.y)&4u)==0u){
    kind=f32((u32(v.paint.w)>>select(3u,0u,abs(v.n.x)>.5))&7u);
    if(kind==3.){kind=3.75;}
  }
  var pane=select(v.uv,2.*fract(v.uv),horse);
  var room=vec2f(0.);
  let chamber=select(0.,floor(-v.paint.w/2048.),kind==6.&&(v.paint.w<0.));
  if(kind==4.||kind==6.){
    let offset=basis*select(local,local-vec3f(.5,.7,0.),v.flags.x==15.);
    let o=vec2f(dot(offset.xz,vec2f(n.z,-n.x)),offset.y);
    let plan=roomChoice(centre,sqrt(scale.xy),kind==6.&&(pane.x<0.),o,
      (u32(v.flags.y)&1u)!=0u,(v.flags.y>=3074.*64.),chamber);
    room=plan.xy;
    seed=plan.z;
  }else if(v.flags.x==15.&&seed==1.){
    // Keep the painted grain registered to the hinge through the swing.
    seed=9.+.95*fract(dot(centre,vec3f(.731,.293,.857)));
    pane=local.xy-.5;
    room=sqrt(scale.xy);
  }else if((u32(v.flags.y)&16u)!=0u&&kind<6.){
    seed+=8.;
    if(seed==9.||seed==10.){seed+=.95*fract(dot(centre,vec3f(.731,.293,.857)));}
    pane=select(select(local.xy,local.zy,v.n.x>.5),local.xz,v.n.y>.5);
    room=sqrt(vec2f(select(scale.x,scale.z,v.n.x>.5),select(scale.y,scale.z,v.n.y>.5)));
  }
  // The loft carries the carpenter's coordinates. Stock decking gets
  // its metre scale from the placed board, even on sloping crossings.
  if(kind==19./64.){
    pane=local.xz*sqrt(scale.xz)+vec2f(1.49,.69)*(.95*fract(dot(centre,vec3f(.731,.293,.857))));
  }
  if(kind==6.){
    let grid=abs(v.paint.w)-2048.*chamber;
    if(grid>0.){
      let stride=select(256.,64.,chamber>0.);
      let lights=floor(grid/stride);
      pane.x=select(pane.x*lights,(pane.x+1.)*lights-1.,pane.x<0.);
      pane.y*=(grid-lights*stride)*.5;
    }
  }
  // Leaf sprays and moving bodies have no architectural pane. Reuse
  // those two floats for crown exposure or the hair growth direction.
  if(kind==42.){
    let shell=saturate(dot(v.p.xz,v.p.xz)*9.+abs(v.p.y-.62)*1.5);
    room=vec2f(shell,saturate((v.p.y-.24)*1.32));
  }else if(kind==17.||kind==49.){
    room=v.x.xz*inverseSqrt(max(1e-8,dot(v.x.xz,v.x.xz)));
  }
  // Bind-space fibres travel with a turning shoulder or a flexing knee.
  // Keep the side projection of a painted dapple coat.
  let tack=(kind==11.||kind==17.||kind==49.)&&v.joints.w>0u;
  if(kind!=49.&&(v.flags.w>0.||kind==17.||tack)){pane=vec2f(v.p.x+.63*v.p.z,v.p.y);}
  // Negative values identify wardrobe slots without another varying.
  if(draft>0.){pane.x=dot(v.uv,vec2f(256.,1.))/32768.;}
  let textile=select(floor(v.flags.y/64.)*256.,-1.-f32(v.joints.w)-64.*draft,tack||(v.flags.w>0.&&!horse));
  var coverage=v.flags.z;
  if(coverage<0.){
    // Ground flora has negative range limits in place of finish and
    // opacity. Measure at the root so entire stems stay together.
    let d=distance(centre,view.eye.xyz);
    let far=-coverage;
    let near=-v.paint.w;
    coverage=saturate((far-d)/(.32*far));
    if(near>0.){coverage=-min(coverage,saturate((d-.68*near)/(.32*near)));}
  }
  return Surface(view.clip*vec4f((centre-view.eye.xyz)+delta,1.),site,n,tint,vec4f(kind,coverage,seed,textile),pane,select(1.,f32(v.joints.x)/255.,(u32(v.flags.y)&8u)!=0u),room);
}
@vertex fn screen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
  return vec4f(vec2f(f32((i<<1u)&2u),f32(i&2u))*2.-1.,0.,1.);
}
@vertex fn clearShadow(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
  return vec4f(vec2f(f32((i<<1u)&2u),f32(i&2u))*2.-1.,1.,1.);
}
@fragment fn backdrop(@builtin(position) p:vec4f)->@location(0) vec4f{
  let ndc=p.xy*view.size.xy*vec2f(2.,-2.)+vec2f(-1.,1.);
  let q=view.inverse*vec4f(ndc,0.,1.);
  return vec4f(daylight(normalize(q.xyz),p.xy),1.);
}
// Match the production occupied-column reflection field. A skip value
// counts samples known to lie inside empty cells, including behind the eye.
fn frontageAt(p:vec3f)->vec4f{
  let uv=vec3f(p.xy,min(p.z,63.75))/vec3f(64.,32.,81.5);
  return textureSampleLevel(frontages,glassSampler,uv,0.);
}
fn reflectionSample(p:vec3f,fine:f32)->vec4f{
  if(fine>=1.){return localHit(p);}
  let coarse=frontageAt(p-view.streetOrigin.xyz);
  if(fine<=0.){return coarse;}
  return mix(coarse,localHit(p),fine);
}
fn streetRay(p:vec3f,ray:vec3f,limit:f32,reach:ptr<function,f32>)->vec4f{
  // Inside the near field the gaps are different. A projecting shelf,
  // post or baluster can sit in a column the coarse survey calls empty.
  for(var i=0;i<64;i++){
    let point=p+ray*(*reach);
    let site=point-view.streetOrigin.xyz;
    if(*reach>limit||any(abs(site-vec3f(32.,16.,32.))>vec3f(32.,16.,32.))){break;}
    let fine=localWeight(point)*(1.-smoothstep(7.,10.,*reach));
    if(fine>=1.){
      let base=vec3i(192,192,i32(textureDimensions(lightField).z)-25);
      let i=base+vec3i((point-view.localOrigin.xyz).xzy*2.);
      let skip=textureLoad(lightField,i,0).r*255.;
      if(skip>.5){
        *reach+=min(.24*round(skip),8.-*reach);
        continue;
      }
    }else if(fine<=0.){
      let skip=textureLoad(streetSteps,min(vec2i(site.xz),vec2i(63)),0).r*255.;
      if(skip>.5){
        *reach+=.61*round(skip);
        continue;
      }
    }
    var hit=reflectionSample(point,fine);
    if(hit.a>.1){
      let radius=mix(.5,.25,fine);
      *reach=max(.04,*reach-radius*hit.a);
      let inner=reflectionSample(point+ray*(radius*.68),fine);
      if(inner.a>hit.a){hit=inner;}
      return vec4f(hit.rgb/hit.a,smoothstep(.1,.48,hit.a));
    }
    *reach+=select(.61,.24,fine>0.);
  }
  return vec4f(0.);
}
fn paneNoise(p:vec2f)->f32{
  var h=fract(p.xyx*vec3f(.1031,.103,.0973));
  h+=vec3f(dot(h,h.yzx+33.33));
  return fract((h.x+h.y)*h.z);
}
fn waviness(p:vec2f)->f32{
  let a=floor(p);
  let b=smoothstep(vec2f(0.),vec2f(1.),fract(p));
  return mix(mix(paneNoise(a),paneNoise(a+vec2f(1.,0.)),b.x),
    mix(paneNoise(a+vec2f(0.,1.)),paneNoise(a+1.),b.x),b.y);
}
@group(0) @binding(30) var roomAtlas:texture_2d<f32>;
// The directory packs consecutive mip levels left to right. Address the
// block containing the upper-left texel. Its ninth row and column carry
// the original neighbours, including those across a repeated panel.
fn roomLevel(cell:vec2f,level:u32)->vec4f{
  let pixel=cell*f32(256u>>level)-.5;
  let block=vec2u(pixel)>>vec2u(3u);
  let key=block+vec2u(512u-(512u>>level),0u);
  let page=round(textureLoad(roomAtlas,key,0).rgb*255.);
  let origin=9.*vec2f(page.r,page.g+256.*page.b)+vec2f(0.,384.);
  let point=origin+(pixel-8.*vec2f(block))+.5;
  return textureSampleLevel(roomAtlas,glassSampler,point/vec2f(textureDimensions(roomAtlas,0)),0.);
}
fn interiorTile(index:f32,uv:vec2f,lod:f32)->vec4f{
  let pad=exp2(ceil(lod))*.5/256.;
  let local=clamp(uv,vec2f(pad),vec2f(1.-pad));
  let cell=vec2f(index%8.,floor(index/8.))+local;
  let first=roomLevel(cell,u32(lod));
  if(fract(lod)==0.){return first;}
  return mix(first,roomLevel(cell,u32(lod)+1u),fract(lod));
}
// One opening per room unless the survey groups a series of lights.
// Keys stay exact in the WebGL half-float pass. See roomPlans.js.
fn roomChoice(centre:vec3f,size:vec2f,leaded:bool,o:vec2f,level:bool,lit:bool,chamber:f32)->vec3f{
  var p=centre;
  if(level){p.y-=ground(p.xz);}
  var plan=windowPlan(p,o,chamber);
  if((plan.z==0.||plan.z>=865.)&&chamber>0.){
    let turn=floor(chamber/64.)%4.;
    let shift=(chamber%64.-32.)/16.;
    let scale=select(select(select(.01,.59,turn==2.),.73,turn==1.),1.,turn==0.);
    let base=select(plan.z,865.+4.*floor(chamber/256.),plan.z==0.);
    plan=vec3f(shift+scale*o.x,o.y,-base-turn);
  }
  if(plan.z==0.){
    let site=vec2f(336.,326.)+surveyRotation*(p.xz-vec2f(-83.,58.));
    let east=mat2x2f(.918,-.396,.396,.918)*(site-vec2f(1579.7,675.69));
    if((east.x>168.&&east.x<189.&&east.y>14.&&east.y<50.)||(leaded&&size.y>3.5)){
      return vec3f(o,0.);
    }
    let floorIndex=floor((p.y+.15)/3.08);
    let cell=vec3u(vec3i(vec3f(round(p.xz*2.),floorIndex)));
    let k=(cell.x*73856093u)^(cell.y*19349663u)^(cell.z*83492791u);
    let choice=(k^(k>>16u))*2654435761u;
    let t=f32(choice>>24u)/256.;
    let college=all(abs(site-vec2f(625.,222.))<vec2f(216.,263.));
    let shops=all(abs(site-vec2f(390.,218.))<vec2f(165.,130.));
    let small=size.y<1.42;
    var suite=0.;
    if(college&&(leaded||!small)){
      suite=select(select(select(select(1.,8.,t<.94),17.,t<.81),11.,t<.68),10.,t<.44);
    }else if(shops&&floorIndex<=2.){
      suite=select(select(select(select(0.,17.,t<.85),15.,t<.71),14.,t<.54),12.,t<.32);
    }else if(floorIndex>=2.){
      suite=select(select(select(17.,9.,t<.91),8.,t<.76),7.,t<.44);
    }else if(floorIndex>=1.){
      suite=select(select(select(select(0.,17.,t<.9),15.,t<.8),8.,t<.62),7.,t<.32);
    }else if(size.x>2.3||size.y>2.5){
      suite=select(select(select(5.,14.,t<.8),16.,t<.54),12.,t<.26);
    }else if(small){
      suite=select(select(select(select(15.,0.,t<.87),16.,t<.69),2.,t<.54),3.,t<.31);
    }else{
      suite=select(select(select(select(select(12.,15.,t<.93),3.,t<.83),2.,t<.67),1.,t<.47),0.,t<.28);
    }
    let ceiling=select(select(1.,0.,small),2.,size.y>2.22);
    plan=vec3f(o,1.+suite*48.+f32((choice>>16u)&15u)*3.+ceiling);
  }
  if(lit){plan.z+=sign(plan.z)*1024.;}
  plan.z/=2048.;
  return plan;
}
fn wallY(y:f32,height:f32)->f32{
  let above=y+.5*height;
  return select((height-above)*.29448/(height-2.3),1.-above/3.26,above<2.3);
}
fn interior(o:vec2f,dir:vec3f,seed:f32,footprint:f32)->vec3f{
  if(seed==0.){return vec3f(.054,.06,.066);}
  let id=round(abs(seed)*2048.);
  let lamp=select(0.,view.skyLight.w,id>1024.);
  var key=id%1024.-1.;
  var turn=select(0.,-1.,seed<0.);
  var loom=0.;
  if(key>=864.){
    turn=key%4.;
    let profile=floor((key-864.)*.25);
    var suiteID=profile%18.;
    if(profile>=29.){suiteID=14.;loom=profile-28.;}
    let ceiling=select(1.,0.,suiteID==2.||suiteID==3.||suiteID==9.||loom>0.);
    key=suiteID*48.+(5.*profile+3.)%16.*3.+ceiling;
  }
  let suite=floor(key/48.);
  let page=5.*suite;
  let height=2.76+.56*(key%3.);
  let variation=floor(key/3.)%16.;
  let plan=fract((variation+1.)*vec4f(.43,.618,.213,.77));
  let service=suite==2.||suite==3.||suite==9.||suite>=14.;
  let halfSize=vec2f(2.05+.56*plan.x,.5*height);
  let back=3.58+1.28*plan.y;
  var start=0.;
  var direction=dir;
  if(turn!=0.){
    let axis=select(select(select(vec2f(.01,1.),vec2f(.59,.807),turn==2.),
      vec2f(.73,.683),turn==1.),vec2f(.654,.756),turn<0.);
    let s=sign(o.x)*axis.y;
    direction.x=axis.x*dir.x-s*dir.z;
    direction.z=max(.02,s*dir.x+axis.x*dir.z);
    start=select(clamp((abs(o.x)-select(.7,1.064,turn<0.))*axis.y/axis.x,0.,.908),.46,turn==3.);
  }
  let mirror=select(1.,-1.,plan.z<.5);
  direction.x*=mirror;
  let origin=clamp(o*vec2f(mirror,1.),.015-halfSize,halfSize-.015);
  let t=vec3f(halfSize-origin*sign(direction.xy),back-start)/max(abs(direction),vec3f(.00001));
  let depth=min(t.x,min(t.y,t.z));
  let point=origin+depth*direction.xy;
  let run=start+depth*direction.z;
  let lod=clamp(log2(max(.8,footprint*70./max(.35,direction.z))),0.,4.);
  var uv=vec2f(.5+point.x/(2.*halfSize.x),wallY(point.y,height));
  var c=vec3f(0.);
  if(t.y==depth){
    uv.y=run/back;
    if(direction.y>0.){
      let lid=select(select(92.,95.,suite==4.||suite==11.||suite==13.),94.,
        suite==3.||suite==9.||suite==14.||suite==16.);
      var plane=uv;
      if(lid>92.){plane.y=min(.46875,uv.y*.5);}
      c=interiorTile(lid,plane,lod).rgb;
    }else{
      let rug=(uv-vec2f(.5,.55))*1.38+.5;
      if(!service&&suite!=4.&&all(abs(rug-.5)<vec2f(.5))){c=interiorTile(91.,rug,lod).rgb;}
      else{c=interiorTile(90.,uv,lod).rgb;}
    }
  }else{
    var tile=page;
    if(t.x==depth){tile+=select(2.,1.,direction.x<0.);uv.x=run/back;}
    c=interiorTile(tile,uv,lod).rgb;
  }
  let inset=min(uv,1.-uv);
  c*=(1.-.27*run/back)*(.73+.27*smoothstep(0.,.09,min(inset.x,inset.y)));
  let slope=direction.xy/direction.z;
  let desk=back*(.46+.18*plan.z);
  let chair=.95+.41*plan.x;
  for(var i=0;i<2;i++){
    if(suite==17.&&i==1){continue;}
    let d=select(chair,desk,i==0);
    if(run<=d||start>=d){continue;}
    let at=origin+slope*(d-start);
    let tex=vec2f(.5+at.x/(2.*halfSize.x),wallY(at.y,height));
    let layer=interiorTile(select(page+3.+f32(i),89.,loom==f32(i+1)),tex,lod);
    var brightness=select(.97,.89,i==0);
    if(lamp>0.&&i==0&&(suite==5.||suite==6.||suite==10.||suite==13.||suite==17.)){
      let centre=select(select(select(select(vec2f(171.,67.),vec2f(103.,54.),suite==13.),
        vec2f(91.,58.),suite==10.),vec2f(129.,51.),suite==6.),vec2f(111.,64.),suite==5.);
      brightness+=lamp*(1.-smoothstep(5.,17.,length(tex*256.-centre)));
    }
    if(lamp>0.&&suite==16.&&i==1){
      brightness+=lamp*(1.-smoothstep(5.,12.,length(tex*256.-vec2f(103.,76.))));
    }
    c=c*(1.-layer.a)+layer.rgb*brightness;
  }
  let rail=select(.17,.94,seed<0.);
  if(!service&&suite!=4.&&suite!=13.&&start<rail&&run>rail){
    let blur=max(.008,footprint);
    let curtain=origin+slope*(rail-start);
    let side=abs(curtain.x+.12*(plan.y-.5));
    let pinch=.086*cos(curtain.y*2.26+.9);
    let closed=id<=1024.&&(suite==7.||suite==8.||plan.w<.17);
    let gap=.46+.91*plan.w+pinch-select(.18*lamp,1.57*view.skyLight.w,closed);
    let pleat=cos(55.*(side-pinch))*(1.-smoothstep(.022,.059,footprint));
    var cloth=mix(vec3f(.42,.21,.17),vec3f(.88,.79,.62),plan.x);
    if(suite==10.||suite==11.){cloth*=vec3f(.68,.95,.83);}
    if(plan.z>.25||closed){c=mix(c,cloth*(.82+.18*pleat),smoothstep(-blur,blur,side-gap));}
    if(plan.y<.34){
      let hem=curtain.y-(plan.x*1.61-.42);
      let edge=1.-smoothstep(.008,.024+blur,abs(hem));
      c=mix(c,vec3f(.79,.72,.59)*(.96-.28*edge),.87*smoothstep(-blur,blur,hem));
    }else if(suite<2.||suite==7.||suite==8.){
      let hem=.26+.035*cos(curtain.x*26.)-curtain.y;
      let lace=interiorTile(93.,fract(curtain*.58),lod);
      c=mix(c,vec3f(.91,.86,.72),.47*lace.a*smoothstep(-blur,blur,hem));
    }
  }
  return c*c;
}
fn glazing(p:vec3f,n:vec3f,eye:vec3f,kind:f32,tex:vec2f,seed:f32,
           colour:vec3f,lit:vec3f,footprint:f32,opacity:f32,mapped:bool,room:vec2f,probe:Probe,cloud:f32,openSky:f32,power:ptr<function,f32>)->vec4f{
  let pane=kind==6.;
  let leaded=kind==7.||kind==13.;
  let along=vec2f(n.z,-n.x);
  let uv=vec2f(dot(p.xz,along),p.y);
  let angle=clamp(dot(n,eye),0.,1.);
  let clarity=(1.-smoothstep(15.,75.,length(view.eye.xyz-p)))*(1.-smoothstep(.036,.105,footprint));
  var coord=select(uv,tex,pane);
  var came=0.;
  if(pane&&coord.x<0.){
    coord.x=(-1.-coord.x)*3.;
    let edge=.5-abs(fract(coord)-.5);
    let f=max(footprint*vec2f(2.1,1.2),vec2f(.002));
    let bar=(1.-smoothstep(-f,f,edge-.018))*min(.024/f,vec2f(1.));
    came=max(bar.x,bar.y);
  }
  var cut=.5;
  if(pane){cut=paneNoise(floor(coord)+floor(seed*256.));}
  // Traced leadwork follows its own cut, including undivided roundels.
  let tilt=select(vec2f(0.),vec2f(cut,fract(cut*13.73))-.5,pane);
  let q=uv+vec2f(cut*7.,seed*31.);
  let draw=waviness(q*vec2f(9.,1.15))-.5;
  let bow=waviness(q*vec2f(2.7,2.1))-.5;
  let wave=vec2f(draw+.54*bow,bow);
  let slope=(wave*vec2f(.038,.024)+tilt*.044)*select(select(.14,.68,leaded),1.,pane)*clarity;
  let glassNormal=normalize(n+vec3f(along.x*slope.x,slope.y,along.y*slope.x));
  // Two air/glass interfaces. Estimated 1/4-inch polished shop plate and
  // thinner drawn lights. Follow Snell's law through the sheet, including
  // the second surface return and the longer greenish path at a rake.
  let cosine=saturate(dot(eye,glassNormal));
  let insideCos=sqrt(1.-(1.-cosine*cosine)/(1.52*1.52));
  let surface=glassReturn(cosine,insideCos);
  let path=select(.0026,.00635,kind==12.)/insideCos;
  let filterLight=exp(-path*vec3f(4.3,1.25,3.6));
  let internal=surface*filterLight;
  let transmission=(1.-surface)*(1.-surface)*filterLight/(1.-internal*internal);
  let returned=surface+internal*transmission;
  // Mean position of the two returns on the outer face. The far face
  // starts at the same tangential offset when looking into the room.
  let shift=(cosine*glassNormal-eye)*(path/1.52);
  let ray=reflect(-eye,glassNormal);
  let ambient=view.skyLight.rgb*openSky;
  let mask=skylineMask(probe,ray,.09+.15*(1.-clarity));
  let vault=smoothstep(-.08,.06,ray.y)*(1.-mask)*openSky;
  var wall=mix(ambient*.23,view.bounce.rgb*(.34*openSky),smoothstep(.04,.52,-ray.y));
  wall=mix(wall,probe.albedo*ambient,mask);
  var reflected=mix(wall,reflectedSky(p,ray,clarity),vault);
  let alignment=saturate(dot(ray,view.solar.xyz));
  reflected+=view.direct.rgb*cloud*vault*pow(alignment,180.);
  reflected=streetImage(reflected,p+shift,n,ray,clarity,select(.006,.0022,kind==12.),cloud);
  let dust=textureSampleLevel(grain,repeatSampler,uv*vec2f(.93,.103),0,max(0.,log2(512.*footprint))).rg-.5;
  reflected*=1.+clarity*(.27*dust.x+.12*dust.y);
  if(leaded){
    let enamel=select(colour,vec3f(1.,.83,.58)*dot(colour,vec3f(.28,.56,.16)),kind==13.);
    let sheen=(.32+.55*pow(1.-angle,4.)+.13*tilt.x*clarity)*select(1.,.46,mapped);
    let daylight=mix(.14*lit,reflected,clamp(sheen,0.,1.));
    let transmitted=enamel*vec3f(1.84,1.31,.93)*(.48+.52*angle)*view.eye.w*.52;
    return vec4f(mix(daylight,transmitted,view.skyLight.w*occupied(21.5)),opacity);
  }
  if(kind==12.){
    // One transparent sheet over the real display. Alpha controls
    // transmission, only the reflected share contributes source light.
    let opacityGlass=1.-dot(transmission,vec3f(.2126,.7152,.0722));
    return vec4f(reflected*returned/opacityGlass,opacityGlass);
  }
  var inside=vec3f(.022,.021,.018);
  if(clarity>0.&&angle>.015&&abs(n.y)<.15){
    let dir=vec3f(-dot(eye.xz,along),-eye.y,max(.04,angle));
    let decor=interior(room+vec2f(dot(shift.xz,along),shift.y),dir,seed,footprint);
    inside=mix(inside,decor*(.08+.24*ambient),clarity);
    *power=mix(1.,.09+2.85*decor.r,clarity*(1.-came));
  }
  // Unlit rooms borrow skylight. Lamp and reflection stay separate.
  inside*=min(vec3f(1.),4.*ambient);
  *power*=dot(transmission,vec3f(.2126,.7152,.0722));
  var result=(inside+.14*lit)*transmission+reflected*returned;
  if(pane){
    let edge=.5-abs(fract(coord)-.5);
    result*=mix(vec3f(.88,1.,.97),vec3f(1.04,1.01,.94),cut);
    result*=1.-.31*clarity*(1.-smoothstep(0.,.084,min(edge.x,edge.y)));
  }
  return vec4f(mix(result,vec3f(.027,.024,.02)*ambient,came),opacity);
}
fn finish(p:vec3f,normal:vec3f,rgb:vec3f,sourceKind:f32,tex:vec2f,opacity:f32,seed:f32,room:vec2f,code:f32,terrain:bool)->vec4f{
  // Masonry weathering and the light field share the same local datum.
  let aboveGround=p.y-ground(p.xz);
  let dx=dpdx(p);
  let dy=dpdy(p);
  let sx=dpdx(tex);
  let sy=dpdy(tex);
  // One batch per cut finish, including immutable archive draws. Keep
  // 0 for untagged material and .5 onwards for paving and wall bonds.
  let cut=sourceKind>0.&&sourceKind<.5;
  var kind=select(sourceKind,0.,cut);
  var id=select(select(select(f32(u32(seed)&7u),0.,seed>=16.),8.,kind==.5),sourceKind*64.,cut);
  var rough=select(select(.78,dryIron.x,id==3.),dryBrass.x,id==5.);
  var uptake=.62;
  var crown=0.;
  var alpha=opacity;
  let delta=view.eye.xyz-p;
  let d=length(delta);
  let eye=delta/d;
  // A tuft's normal describes sky exposure on both sides. Turning it
  // towards the eye would light half the blades from below on a hillside.
  let face=select(cross(dy,dx),normal,dot(normal,normal)>1e-12);
  let faceNormal=vertexNormal(face)*select(-1.,1.,sourceKind==18.||dot(face,eye)>=0.);
  var n=faceNormal;
  let footprint=d*view.size.z/max(.1,dot(n,eye));
  let fixture=select(0.,(floor(code/256.)-1.)/1024.-3.,code>=256.);
  let bake=u32(max(0.,code))&255u;
  let cover=f32((bake>>3u)&3u)/3.;
  let runoff=f32((bake>>6u)&1u);
  let exposed=f32(bake>>7u);
  // Orient both sides of the wall along the compiler's dominant axis.
  var tangent=vec2f(n.z,-n.x);
  if(select(tangent.y,tangent.x,abs(tangent.x)>=abs(tangent.y))<0.){tangent=-tangent;}
  var tint=rgb;
  // Bark and sward absorb rain without carrying a road reflection.
  let projectedBark=kind>=32.&&kind<64.&&mapping[1].x<0.;
  let vegetation=kind==18.||kind==16.||kind==48.||projectedBark;
  var wetRoad=vec2f(select(1.,0.,vegetation),0.);
  if(kind==48.){
    // Whole repeats around the branch. Fade only the grain so that the
    // same trunk stays the same value after its ridges filter away.
    kind=16.;
    if(d<80.){
      let bark=textureSampleGrad(painted,repeatSampler,tex,sx,sy).rgb;
      tint*=mix(bark,vec3f(.65),smoothstep(42.,80.,d));
    }else{
      tint*=.65;
    }
  }else if(projectedBark){
    // Continuous projection across fused forks. Repeat is in tiles per metre.
    kind-=32.;
    let scale=mapping[0].xy;
    let w=pow(abs(n),vec3f(4.));
    let a=textureSampleGrad(painted,repeatSampler,p.zy*scale,dx.zy*scale,dy.zy*scale).rgb;
    let b=textureSampleGrad(painted,repeatSampler,p.xz*scale,dx.xz*scale,dy.xz*scale).rgb;
    let c=textureSampleGrad(painted,repeatSampler,p.xy*scale,dx.xy*scale,dy.xy*scale).rgb;
    tint*=(a*w.x+b*w.y+c*w.z)/(w.x+w.y+w.z);
  }else if(kind>=32.&&kind<64.){
    kind-=32.;
    var coords=tex*mapping[0].xy+mapping[0].zw;
    coords=select(coords,fract(coords),mapping[1].yz>vec2f(0.));
    if(mapping[1].x>0.){coords.y=1.-coords.y;}
    // Measure the footprint before wrapping atlas coordinates. At the
    // edge of a label the repeat discontinuity is not a wide pixel.
    let scale=mapping[0].xy*vec2f(1.,select(1.,-1.,mapping[1].x>0.));
    let paint=textureSampleGrad(painted,glassSampler,coords,sx*scale,sy*scale);
    tint*=paint.rgb;
    alpha*=paint.a;
  }
  var snowLane=vec2f(0.);
  var foot=0.;
  // Exclude the terrain shader from the coverage pass on both layouts.
  if(terrain&&kind==9.){
    let detail=textureSampleGrad(grain,repeatSampler,p.xz*.83,0,dx.xz*.83,dy.xz*.83)-.5;
    let coords=(p.xz-view.roads.xy)/view.roads.zw;
    var lanes=vec4f(0.);
    if(all(abs(coords-.5)<vec2f(.499))){
      lanes=textureSampleLevel(roadMap,repeatSampler,coords,0.);
      foot=1.-saturate(lanes.a*(255./191.));
    }
    let roadRun=countryLane(p.xz,lanes.rgb);
    let laneProfile=roadRun.profile;
    lanes.b*=1.-smoothstep(.008,.15,lanes.g);
    lanes.r=laneProfile.r;
    lanes.g=laneProfile.g;
    let metal=textureSampleGrad(aggregate,repeatSampler,p.xz*.25,dx.xz*.25,dy.xz*.25);
    let grit=metal.a-.5;
    let turn=mat2x2f(.8,.6,-.6,.8);
    let chips=textureSampleGrad(aggregate,repeatSampler,turn*p.xz*.104,turn*dx.xz*.104,turn*dy.xz*.104).a-.5;
    let stain=billow(p.xz*.28).x-.5;
    let dust=bank(p.xz*1.74)-.5;
    // The rail bed is a fixed number of courses wide through a
    // widening. Outside it the road metal takes the cart traffic.
    let tram=laneProfile.b;
    let shoulderStone=1.-smoothstep(.935,1.055,laneProfile.a+.073*dust+.044*grit);
    let groove=tram*(1.-smoothstep(.048,.096,abs(laneProfile.a-.61)));
    lanes.g=mix(lanes.g,shoulderStone,tram);
    let brokenEdge=(.058*dust+.041*chips+.052*grit+.035*stain)*(1.-.86*lanes.g);
    let margin=lanes.r+brokenEdge*smoothstep(0.,.052,lanes.r);
    let shoulder=smoothstep(.045,.186,margin);
    let street=smoothstep(.115,.276,margin);
    rough=.88+.18*grit;
    let plan=surveySurface(p.xz);
    foot*=1.-plan.a;
    var turf=plan.rgb;
    var fieldEarth=0.;
    if(plan.a<1.&&shoulder<1.){
      let farm=farmSurface(p.xz,footprint,detail.xy);
      turf=mix(farm.rgb,turf,plan.a);
      fieldEarth=farm.a;
    }
    turf*=1.+grit*.32+detail.r*.23+chips*.21+dust*.17+stain*.21;
    // The surveyed offset keeps the two
    // wheel marks a gauge apart through a widening. Narrow unmetalled
    // paths (24/255) take a single soft tread instead of a pair of ruts.
    let track=(1.-tram)*smoothstep(.027,.085,lanes.g)*(1.-smoothstep(.105,.26,lanes.g));
    // Wear and moisture follow the rendered wheelways through every bend.
    let rut=saturate(tex.y*(.93+.23*stain+.15*dust));
    let gutter=street*(1.-smoothstep(.18,.42,margin+dust*.058));
    let banked=smoothstep(.012,.12,length(n.xz));
    // Sift the same broken aggregate into the dry yard and bound road.
    // Bare flints catch the light at an eroded edge. Rolled fines cover
    // most of the surface between them, especially in a wheel line.
    let scatter=smoothstep(.01,.39,.32*stain-dust+grit+.12*gutter);
    let chipsOut=scatter*(1.-.68*rut);
    let soil=vec3f(.218,.153,.09)*(1.+stain*.43+dust*.29+chips*.38);
    let yard=vec3f(.315,.243,.154)*(1.+stain*.24+dust*.15+chips*.17);
    let bare=plan.a*smoothstep(.012,.062,plan.r-plan.g);
    let gravel=1.-smoothstep(.167,.237,plan.g-plan.b);
    let screed=plan.rgb*(1.+stain*.23+dust*.15+chips*.21);
    turf=mix(turf,screed,bare);
    let solid=street*smoothstep(.15,.41+.36*tram,lanes.g);
    let binder=vec3f(.179,.163,.146)*(1.+.13*chips+.13*dust-.09*tram);
    var road=mix(binder,soil,track);
    crown=.002*chips;
    if(solid>0.){
      let dir=roadRun.dir;
      let across=mat2x2f(dir.y,dir.x,-dir.x,dir.y);
      // Derivatives follow this run, even at a turn or kerb where the
      // neighbouring fragment belongs to a different course of setts.
      let pitched=(1.-tram)*(1.-smoothstep(.742,.831,lanes.g+.127*dust));
      var sets=vec4f(0.);
      if(pitched<1.){
        let uv=(roadRun.bed+.017*vec2f(stain,dust))*.25;
        sets=textureSampleGrad(stone,repeatSampler,uv,across*dx.xz*.25,across*dy.xz*.25);
      }
      if(pitched>0.){
        let uv=(p.xz+.012*vec2f(dust,stain))*.311;
        let river=textureSampleGrad(pebbles,repeatSampler,uv,dx.xz*.311,dy.xz*.311);
        sets=mix(sets,river,pitched);
      }
      road=mix(road,sets.rgb*(1.+.32*grit)*(1.-.27*tram),solid);
      crown=mix(crown,(.026+.01*pitched)*(sets.a-.5),solid);
      rough=mix(rough,.92-.47*sets.a,solid);
    }
    // Dirt lodges between pitched stones and piles up in the gutter.
    // On a steep reach less of the fine material and water remain.
    let hollow=solid*(1.-smoothstep(-.004,.003,crown));
    // Loose chippings collect in small patches between wheel lines,
    // and in the two seams where the bound surface meets the setts.
    let edging=tram*(1.-smoothstep(.018,.17,abs(laneProfile.a-1.+.11*stain)));
    let repair=smoothstep(.09,.32,.64*stain-dust+.35*chips)*(1.-solid)*(1.-rut);
    let wash=smoothstep(.014,.43,-dust+.46*chips-.24*stain+.17*gutter);
    let fines=(wash*(.18+.46*gutter+.42*hollow+.27*repair)+.23*edging)*(1.-.48*banked);
    let polish=rut*(1.-hollow);
    road=mix(road,soil,clamp(fines*.71,0.,1.));
    road*=.94+.078*lanes.r+.27*stain+.11*dust+.16*chips-.22*gutter-.29*groove-.2*edging-.09*repair;
    road*=1.-.19*hollow;
    crown=crown*(1.-.47*fines)-gutter*.003+.002*hollow*fines-.004*groove;
    rough+=.062*fines-.16*polish-.12*groove;
    uptake=mix(.77+.11*track,.46+.21*hollow,solid);
    snowLane=vec2f(lanes.r,rut);
    // The general yard fill lies under surveyed beds and walks. Paint
    // the actual carriageway over both, as in landscape/ground.js.
    let yardMask=smoothstep(.01,.29,lanes.b)*(1.-plan.a);
    tint=mix(mix(turf,yard,yardMask),mix(.81*yard,road,street),shoulder);
    let loose=saturate(.44*gutter+.49*edging+.32*repair+.21*chipsOut)*(1.-rut);
    let rolled=mix(vec3f(track,0.,1.-track),vec3f(0.,1.,0.),loose);
    // Keep soil, gravel and bound metal separate through a spaded edge.
    var dressing=vec3f(fieldEarth*(1.-plan.a)+(1.-gravel)*bare,gravel*bare,0.);
    dressing=mix(dressing,vec3f(0.,1.,0.),yardMask);
    dressing=mix(dressing,mix(vec3f(0.,1.,0.),rolled*(1.-solid),street),shoulder);
    var leafBed=0.;
    wetRoad.x=max(shoulder,.44*max(bare,yardMask));
    wetRoad.y=streetMoisture(lanes.a,rut,banked,crown)+.17*hollow+.10*fines+.17*gutter+.14*groove;
    let cut=surveyCut(p.xz);
    if(cut.a>0.){
      // A spaded edge has a dark vertical lip and a few loose grains.
      // Trampled tracks lose that lip and break up across the verge.
      let granular=1.-smoothstep(.015,.105,footprint);
      let clump=billow(p.xz*vec2f(.91,1.56)).x-.5;
      let gritMask=billow(p.xz*vec2f(32.,47.)).x-.5;
      let soft=.23+.10*cut.b+.17*smoothstep(.036,.24,footprint);
      let stoneMix=smoothstep(.5-soft,.5+soft,cut.r+(.15+.47*cut.b)*(gritMask*granular+clump*cut.b));
      let sward=mix(vec3f(.129,.215,.054),vec3f(.199,.218,.064),cut.b);
      let blades=billow(p.xz*vec2f(13.,24.)).x-.5;
      let verge=1.-.21*(1.-cut.b)*(1.-smoothstep(0.,.48,abs(.49-cut.r)));
      let grass=sward*verge*(.34+cut.g*1.27)*(1.+.31*clump+.48*blades*granular+.46*grit+.25*detail.r);
      let gravel=mix(vec3f(.417,.341,.232),vec3f(.346,.253,.149),cut.b)
        *(.48+cut.g)*(1.+.64*grit+.33*detail.g+.25*gritMask*granular+.11*clump);
      // Low green on the rough verge marks humus, clear of wheel wear.
      let litter=(1.-smoothstep(.17,.25,cut.g))*smoothstep(.88,.98,cut.b);
      let humus=vec3f(.085,.043,.016)*(1.+.46*grit+.33*detail.g+.25*gritMask*granular+.11*clump);
      let soil=mix(gravel,humus,litter);
      let coverage=cut.a*(1.-max(shoulder,smoothstep(.03,.29,lanes.b))*litter);
      tint=mix(tint,mix(grass,soil,stoneMix),coverage);
      leafBed=litter*coverage*stoneMix;
      dressing=mix(dressing,vec3f(0.,(1.-litter)*stoneMix,0.),coverage);
      crown=mix(crown,.003*gritMask,coverage*stoneMix);
      snowLane=mix(snowLane,vec2f(.68*stoneMix*(1.-litter),0.),coverage);
    }
    let widthM=abs(dx.xz)+abs(dy.xz);
    let shown=1.-smoothstep(.075,.244,max(length(dx.xz),length(dy.xz)));
    var scan=vec4f(0.);
    var finish=vec4f(0.);
    dressing*=shown;
    var binderSoil=vec4f(0.);
    if(dressing.x+dressing.y>.002){binderSoil=cutGrad(p.xz,dx.xz,dy.xz,layerSoil);}
    if(dressing.x>.002){
      scan+=dressing.x*binderSoil;
      finish+=dressing.x*finishSample(p.xz,widthM,layerSoil);
    }
    if(dressing.y>.002){
      let chip=cutGrad(p.xz,dx.xz,dy.xz,layerGravel);
      let bed=smoothstep(-.09,.28,-binderSoil.g+.25*chip.g+.084*stain);
      scan+=dressing.y*mix(chip,binderSoil,.26*bed);
      finish+=dressing.y*finishSample(p.xz,widthM,layerGravel);
      tint*=1.-dressing.y*(vec3f(.09,.08,.046)+vec3f(.22,.245,.21)*bed);
    }
    if(dressing.z>.002){
      scan+=dressing.z*cutGrad(p.xz,dx.xz,dy.xz,layerMacadam);
      finish+=dressing.z*finishSample(p.xz,widthM,layerMacadam);
    }
    let pastureFade=1.-smoothstep(56.,107.,d);
    if(leafBed*pastureFade>.002){
      scan+=.84*leafBed*pastureFade*cutSample(p.xz,widthM,layerLitter);
      finish+=.65*leafBed*pastureFade*finishSample(p.xz,widthM,layerLitter);
    }
    // Continue short, folded leaves between the rooted tufts. Two
    // directions of thatch cross in each clump, fading separately as
    // the pixel footprint grows. Leave the road and bare yards clear.
    if(d<190.&&shoulder<1.){
      let green=smoothstep(-.052,.025,tint.g-tint.r)*smoothstep(.035,.094,tint.g-tint.b);
      let hay=.59*smoothstep(.092,.21,tint.g-tint.b)*(1.-smoothstep(.08,.14,tint.r-tint.g));
      let sward=max(green,hay)*(1.-shoulder)*(1.-yardMask)*(1.-saturate(dot(dressing,vec3f(1.))+leafBed));
      if(sward*pastureFade>.002){
        scan+=sward*pastureFade*cutSample(p.xz,widthM,layerTurf);
        finish+=sward*pastureFade*finishSample(p.xz,widthM,layerTurf);
      }
      if(sward>.01){
        let land=vec2f(336.,326.)+surveyRotation*(p.xz-vec2f(-83.,58.));
        let group=billow(mat2x2f(.31,.12,-.14,.18)*land).x-.5;
        let remnant=billow(land*vec2f(.81,.9)).x-.5;
        let hold=group+.58*remnant*(1.-smoothstep(.44,1.2,footprint));
        let strength=sward*(1.-smoothstep(112.,190.,d));
        tint*=1.+strength*hold*vec3f(-.54,-.41,-.25);
      }
      let coverWeight=sward*(1.-smoothstep(33.,71.,d));
      if(coverWeight>.01){
        let tuft=billow(turn*p.xz*vec2f(3.1,5.6));
        let lay=p.xz+.016*tuft.yz;
        let thatch=billow(turn*lay*vec2f(21.,6.)).x-.5;
        let blade=billow(lay*vec2f(11.,63.)).x-.5;
        let fine=1.-smoothstep(.008,.039,footprint);
        let stems=thatch*(1.-smoothstep(.032,.119,footprint))+.81*blade*fine;
        let shade=.34*(tuft.x-.5)+stems*.51;
        let dry=smoothstep(.14,.56,stems+.37*dust+.19*stain);
        tint*=1.+coverWeight*(vec3f(shade-.084)+dry*vec3f(.21,.064,-.072));
        crown+=coverWeight*(.004*stems+.003*(tuft.x-.5));
      }
    }
    tint*=1.-polish*mix(.33,-.092,solid);
    let pressed=saturate(.56*rut+.31*fines+.14*dressing.z);
    let pocket=smoothstep(.018,.24-.118*dressing.y,-scan.g)*(1.-pressed);
    let looseBed=dressing.y+dressing.z;
    let planes=looseBed*clamp(.35*scan.g-.44*pocket,-.38,.13);
    n=normalize(n-vec3f(scan.b,0.,scan.a)*(1.-.68*pressed));
    tint*=max(vec3f(.25),1.+(1.-.31*pressed)*(scan.r+finish.rgb)+planes-.16*pocket);
    rough=clamp(rough+.71*finish.a,.21,.98);
    wetRoad.y+=.16*pocket-.24*scan.g;
  }else if(kind==.8125||kind==.875){
    // The repeated section retains its own height, while the soil
    // and litter run continuously across all of the instances.
    let widthM=abs(dx.xz)+abs(dy.xz);
    let hedge=kind==.8125;
    let bedCover=select(1.-smoothstep(.101,.259,tint.g),smoothstep(-.013,.022,tint.r-tint.g),hedge);
    let firstBed=select(layerGravel,layerTurf,hedge);
    let secondBed=select(layerSoil,layerLitter,hedge);
    let fieldCut=mix(cutSample(p.xz,widthM,firstBed),cutSample(p.xz,widthM,secondBed),bedCover);
    let fieldFace=mix(finishSample(p.xz,widthM,firstBed),finishSample(p.xz,widthM,secondBed),bedCover);
    let gaps=smoothstep(.03,.25,-fieldCut.g);
    tint*=max(vec3f(.24),1.+fieldCut.r+.74*fieldFace.rgb-.28*gaps);
    let bedSlope=vec3f(fieldCut.b,0.,fieldCut.a);
    n=normalize(n-(bedSlope-n*dot(n,bedSlope))*.87);
    rough=clamp(.888+.69*fieldFace.a,.67,.98);
    uptake=.78+.11*bedCover;
    wetRoad=vec2f(select(.68,.07,hedge),-.62+.23*bedCover+.17*gaps);
  }else if(kind==.75){
    // Fired clay in a sheltered aisle. Integrate the joint and its
    // chipped arris independently across each axis of the footprint.
    let blur=max(vec2f(.002),.57*(abs(sx)+abs(sy)));
    let tile=floor(tex);
    let firing=snowGrain(tile)-.5;
    let edge=.5-abs(fract(tex)-.5);
    let batch=p.xz+vec2f(1.83,-.74)*firing;
    let clayFace=cutSample(batch,abs(dx.xz)+abs(dy.xz),layerClay);
    let fired=finishSample(batch,abs(dx.xz)+abs(dy.xz),layerClay);
    let gap=.008+.004*smoothstep(.14,.37,-clayFace.g);
    let joint=smoothstep(-blur,blur,edge+gap)-smoothstep(-blur,blur,edge-gap);
    let fade=1.-smoothstep(.24,.74,max(blur.x,blur.y));
    let seam=fade*max(joint.x,joint.y);
    let scuff=mineral(p.xz*vec2f(2.3,.91),(abs(dx.xz)+abs(dy.xz))*vec2f(2.3,.91));
    let sweep=vec2f(.69,.22);
    let track=mineral(p.xz*sweep,(abs(dx.xz)+abs(dy.xz))*sweep).g;
    let tread=smoothstep(.014,.068,min(edge.x,edge.y)+.033*scuff.g);
    let rubbed=tread*fade*smoothstep(-.19,.29,track+.44*scuff.r+.31*clayFace.g);
    let pores=smoothstep(.056,.29,-clayFace.g-.36*clayFace.r);
    let kiln=vec3f(.22,.29,.34)*firing*fade+fired.rgb+1.44*clayFace.r;
    tint*=max(vec3f(.35),1.+kiln+.091*scuff.r+.05*rubbed-.17*pores-vec3f(.05,.09,.125)*(1.-tread));
    tint=mix(tint,vec3f(.141,.103,.078),seam);
    crown=-.002*seam-.0006*rubbed;
    n=normalize(n-vec3f(clayFace.b,0.,clayFace.a)*(1.19-.7*rubbed)*fade*(1.-seam));
    rough=clamp(.77+.15*seam-.235*rubbed+.13*pores+.92*fired.a,.38,.95);
    wetRoad.x=0.;
  }else if(kind==8.){
    // Bridge, yard and passage builders supply a local course bearing,
    // tile scale and vertex stains. Keep these independent of the atlas.
    let paving=textureSampleGrad(stone,repeatSampler,tex,sx,sy);
    let dust=bank(p.xz*.83)-.5;
    tint*=paving.rgb*(1.+.31*dust);
    crown=.021*(paving.a-.5);
    rough=.92-.47*paving.a;
    wetRoad.y=-24.*crown;
  }else if(kind==22.){
    // Water-relative stains, washed shingle and fines. Keep these
    // projections and relief in step with water/bankMaterial.js.
    let bed=p.xz;
    let bx=dx.xz;
    let by=dy.xz;
    let widthM=abs(bx)+abs(by);
    let scour=mineral(bed*.109,widthM*.109).g;
    let tread=smoothstep(.07,.86,-tex.y+.37*scour);
    let shingle=smoothstep(.14,.76,tex.y+.55*scour);
    var lip=tex.x+.071*scour;
    let silt=(1.-shingle)*(1.-smoothstep(.025,.18,lip));
    let ridge=4.*tread*(1.-tread);
    var stones=max(shingle,.44*tread+.69*ridge);
    var soilCut=cutGrad(bed,bx,by,layerSoil);
    var skin=finishSample(bed,widthM,layerSoil);
    if(silt>0.){
      soilCut=mix(soilCut,cutGrad(bed,bx,by,layerSediment),silt);
      skin=mix(skin,finishSample(bed,widthM,layerSediment),silt);
    }
    if(stones>0.){
      let grit=cutGrad(bed,bx,by,layerGravel);
      stones=smoothstep(.04,.94,stones+.34*grit.g-.19*soilCut.g);
      soilCut=mix(soilCut,grit,stones);
      skin=mix(skin,finishSample(bed,widthM,layerGravel),stones);
    }
    let sod=smoothstep(-.036,.016,tint.g-tint.r+.045*soilCut.g)*smoothstep(.079,.219,lip)*(1.-tread);
    if(sod>0.){
      soilCut=mix(soilCut,cutGrad(bed,bx,by,layerTurf),sod);
      skin=mix(skin,finishSample(bed,widthM,layerTurf),sod);
    }
    var slope=vec3f(soilCut.b,0.,soilCut.a);
    let steep=1.-smoothstep(.37,.94,abs(n.y));
    if(steep>0.){
      let side=n.xz*n.xz*(steep/dot(n.xz,n.xz));
      let east=cutGrad(p.zy,dx.zy,dy.zy,layerSoil);
      let south=cutGrad(p.xy,dx.xy,dy.xy,layerSoil);
      soilCut=soilCut*(1.-steep)+east*side.x+south*side.y;
      skin=vec4f(skin.rgb*(1.-steep),skin.a);
      slope=slope*(1.-steep)+vec3f(0.,east.a,east.b)*side.x+vec3f(south.b,south.a,0.)*side.y;
    }
    lip+=.029*soilCut.g;
    let damp=1.-smoothstep(.018,.29-.17*stones,lip);
    let mark=(1.-smoothstep(.004,.039,abs(lip-.116)))*(1.-.72*stones);
    let pocket=smoothstep(.05,.34,-soilCut.g)*(1.-.53*tread);
    let pack=.12*ridge-.067*tread-.23*pocket;
    tint*=max(vec3f(.31),1.+(1.06+.24*ridge)*(soilCut.r+skin.rgb)+.32*scour+pack);
    tint*=1.-vec3f(.36,.35,.28)*damp-vec3f(.12,.075,.15)*mark-vec3f(.11,.085,.062)*silt;
    n=normalize(n-(slope-n*dot(n,slope))*(.87-.43*tread-.24*damp));
    rough=clamp(.83+.76*skin.a-.42*damp-.12*tread,.24,.98);
    uptake=(.66-.24*stones)*(1.-damp);
    wetRoad=vec2f(.63*damp+.34*tread,.22*tread+.14*pocket-.19*soilCut.g);
  }else if(kind>=64.){
    let index=u32(kind)-64u;
    let coords=(vec2f(vec2u(index%8u,index/8u))+clamp(vec2f(tex.x,1.-tex.y),vec2f(.008),vec2f(.992)))/vec2f(8.,f32(textureDimensions(labels).y)/64.);
    tint=textureSampleLevel(labels,repeatSampler,coords,0.).rgb;
  }else if(id==27.){
    let side=abs(n.x)>abs(n.z);
    let top=abs(n.y)>.7;
    let st=select(select(p.xy,p.zy,side),p.xz,top);
    let w=abs(dx)+abs(dy);
    let span=select(select(w.xy,w.zy,side),w.xz,top);
    let detail=1.-smoothstep(.001,.009,max(span.x,span.y));
    let pores=mineral(st*4.7,span*4.7);
    let slope=select(select(vec3f(pores.ba,0.),vec3f(0.,pores.a,pores.b),side),vec3f(pores.b,0.,pores.a),top);
    n=normalize(n-slope*.12*detail);
    tint*=1.+.12*detail*pores.r;
    uptake=.043;
    rough=.76+.12*detail*pores.g;
  }else if(id==21.){
    rough=.28;
    uptake=.04;
  }else if(sourceKind<=5.5&&kind!=4.&&code>=0.){
    let wall=kind>.5&&abs(n.y)<.23;
    if(!wall&&kind>=1.&&id==0.){
      // A return inherits the substrate, without upright joint lines.
      id=9.;
      if(kind==1.25){id=14.;}
      if(kind==2.){id=11.;}
      if(kind==3.){id=10.;}
      if(kind==5.){id=13.;}
      if(kind==5.5){id=12.;}
    }
    let taggedRoof=id==4.||id==6.||id==7.;
    let reed=id==4.&&tint.r>.21&&tint.b<.64*tint.g;
    let roofFace=reed||(n.y>.33&&(taggedRoof||(id==0.&&n.y<.985&&tint.r<.36&&tint.g<.245&&tint.b<.23)));
    if(wall||d<75.||(roofFace&&d<145.)){
      let h=aboveGround;
      let axis=vec2f(n.z,-n.x)/max(length(n.xz),.000001);
      var uv=vec2f(dot(p.xz,axis),p.y);
      var width=vec2f(abs(dot(dx.xz,axis))+abs(dot(dy.xz,axis)),abs(dx.y)+abs(dy.y));
      if(wall&&h>-.1){
        let surface=masonry(p,n,tint,kind,uv,width,h,d,seed,cover,runoff);
        tint=surface.tint;
        n=surface.normal;
        rough=surface.roughness;
        uptake=surface.uptake;
      }else if(d<75.||(roofFace&&(taggedRoof||h>2.8))){
        if(n.y>.33&&n.y<.985&&(h>2.8||taggedRoof)){
          uv.y/=length(n.xz);
          width.y/=length(n.xz);
        }else if(abs(n.y)>.74){
          uv=p.xz;
          width=abs(dx.xz)+abs(dy.xz);
        }
        let roof=roofFace&&(taggedRoof||h>2.8);
        var surface:Fabric;
        let fade=1.-smoothstep(15.,75.,d);
        if(n.y>.92&&(id==8.||(id==0.&&h<.42))){
          surface=pavingFinish(n,tint,p.xz,abs(dx.xz)+abs(dy.xz),tex,id==8.,fade);
          wetRoad.y=fade*(surface.uptake-.54)*.64;
        }else if(id==29.){
          let span=abs(sx)+abs(sy);
          let fibre=cutSample(tex*5.,span*5.,layerTimber);
          let radius=length(tex)+.002*fibre.r;
          let rings=sin(radius*1450.+1.6*sin(radius*104.));
          let detail=1.-smoothstep(.0006,.003,max(span.x,span.y));
          surface=Fabric(tint*(.915-.14*fibre.r-.099*detail*rings),n,.82,.67);
        }else if((id>=17.&&id<=19.)||id==28.||((id==1.||id==2.||id==25.)&&seed>=8.&&min(room.x,room.y)>0.)){
          surface=boardFinish(n,tint,tex,room,fade,id==1.||id==17.,fract(seed),h,runoff,sx,sy,dx,dy,(id>=17.&&id<=19.)||id==28.,id==25.||id==28.);
        }else{
          surface=trimFinish(n,tint,uv,width,h,d,select(id,2.,id==25.),cover,runoff,roof,p,dx,dy);
        }
        if(id==25.||id==28.){
          surface.normal=normalize(mix(n,surface.normal,.23));
          surface.roughness=.26+.14*surface.roughness;
          surface.uptake=.09;
        }
        let trimWeight=select(1.-smoothstep(63.,75.,d),1.-smoothstep(95.,145.,d),roof);
        tint=mix(tint,surface.tint,trimWeight);
        n=surface.normal;
        rough=mix(rough,surface.roughness,trimWeight);
        uptake=mix(uptake,surface.uptake,trimWeight);
      }
    }
  }
  let slope=vec2f(dpdx(crown),dpdy(crown));
  if((kind==.75||kind==8.||kind==9.||kind==22.)&&footprint<.1){
    n=cobbleNormal(n,dx,dy,slope*(1.-smoothstep(.024,.1,footprint)));
  }else if(seed>=8.&&kind<6.&&kind!=4.&&d<30.&&min(room.x,room.y)<.42&&
           !(kind>.5&&abs(faceNormal.y)<.23)){
    // Bonded walls define their joints in the masonry pass. A horizontal
    // cut at a sash head can continue straight through an unbroken stone.
    let strength=select(select(0.,1.,kind==0.),exposed,bake!=0u);
    let radius=select(.008,.003,id!=0.)*strength*(1.-smoothstep(15.,30.,d));
    n=easedEdge(n,tex,room,dx,dy,sx,sy,radius);
  }
  // Measure variation after the relief and eased edges, before the
  // material branches. Derivatives must execute for the whole quad.
  let dnX=dpdx(n);
  let dnY=dpdy(n);
  let variance=min(.12,.16*(dot(dnX,dnX)+dot(dnY,dnY)));
  let incidence=max(0.,dot(n,view.sun.xyz));
  let shade=overhead(p,faceNormal,d);
  let cloud=cloudTransmission(p);
  var probe=transportProbe(p,faceNormal,aboveGround);
  probe.access*=cloud*(1.-.89*shade.roof);
  let hemisphere=mix(view.bounce.rgb,view.ambient.rgb,.5+.5*n.y)*skyExposure(n);
  var ambient=indirectLight(probe,n,hemisphere);
  // Canopy gaps transmit cool sky and return a little green leaf light.
  // Under a roof, much of the remaining flux comes through the ends.
  // Count the overlap with the wall horizon only once.
  // The road atlas contains footprint coverage as well as drainage.
  // Use only its low range, and do not stack it with overhead shade.
  let vault=1.-max(.52*foot,localBlock(shade,n,probe.occlusion));
  let openSky=vault*(1.-.34*shade.leaf);
  // Replace the occluded share with the measured local return. The
  // coefficients already include visibility at the scattering surface.
  ambient*=vault;
  ambient+=hemisphere*shade.returned.rgb*(.62-.42*probe.occlusion);
  ambient*=1.-shade.leaf*vec3f(.30,.20,.36);
  if(bake!=0u){
    let block=f32(bake&7u)/7.;
    let side=select(-1.,1.,(bake&32u)!=0u);
    let facing=side*dot(tangent,exposure[0].xy)*block*(1.-block);
    ambient*=1.-(.46-.14*shade.roof)*block+.56*facing;
    if(kind==0.&&abs(n.y)<.6&&id!=3.&&id!=5.){
      tint*=1.-view.depositBase.w*cover*.12;
    }
  }
  ambient=nearIrradiance(p,faceNormal,n,d,ambient,hemisphere,cloud);
  ambient*=movingAmbient(p,faceNormal);
  var direct=vec3f(0.);
  if(incidence>0.){direct=view.direct.rgb*incidence*cloud*shadowVisibility(p,faceNormal);}
  if(view.pendants[0].w>0.){direct+=pendantLight(p,n);}
  var surfaceId=id;
  let train=kind>=23.&&kind<=27.;
  let motor=kind==27.;
  let loco=kind==26.;
  var q=vec3f(0.);
  var sheltered=false;
  if(train){
    let frameIndex=select(u32(kind-23.),0u,motor);
    q=(view.trainFrames[frameIndex]*vec4f(p,1.)).xyz;
    // The overhead depth is fixed in town space. A passing roof also
    // keeps the cushions, droplights and brass controls free of snow.
    let roof=select(select(3.26,3.64,abs(q.x)<.49),3.69-.147*q.x*q.x-.057*pow(abs(q.x),4.),motor);
    let below=select(q.y<roof,abs(q.z-view.railFire.z+.36)<1.44&&q.y<3.55,loco);
    sheltered=below&&abs(q.x)<1.32;
  }
  if(view.weather.x>0.&&!sheltered&&kind!=28.&&kind!=29.){
    let powder=snowCover(tint,p,n,snowLane,kind,opacity);
    let dust=saturate(2.*abs(powder.b-tint.b));
    rough=mix(rough,.91,dust);
    if(dust>.5){surfaceId=0.;}
    tint=powder;
  }
  var roomPower=1.;
  var lampGloss=0.;
  var result=tint*(ambient+direct);
  let window=kind==4.||kind==6.;
  if(kind==29.){
    // Steam catches diffuse light on both faces. A sheet normal would
    // otherwise turn the entire plume dark as the observer circles.
    result=tint*(view.skyLight.rgb*.73+view.direct.rgb*cloud*.23);
  }else if(kind==28.){
    result=tint*(1.04+1.92*view.skyLight.w);
  }else if(train){
    // Railway bodies. Work in metres from the floor's moving datum.
    // 23..25 are corridor coaches, 26 the tank, 27 an integral motor.
    let bounds=view.railLamps[2];
    let wall=abs(q.x);
    let well=1.-smoothstep(1.02,1.3,q.y);
    let inside=select(smoothstep(1.11,1.21,q.y)*(1.-smoothstep(1.196,1.302,wall))*
      (1.-smoothstep(3.59,3.73,q.y))*(1.-smoothstep(bounds.y-.11,bounds.y,abs(q.z-bounds.x))),0.,loco);
    let ray=reflect(-eye,n);
    let rim=schlickWeight(dot(eye,n));
    let brass=smoothstep(.28,.52,tint.g)*smoothstep(.145,.32,tint.r-tint.b);
    let bright=smoothstep(.16,.42,tint.b)*(1.-smoothstep(.03,.125,abs(tint.r-tint.b)));
    let hard=max(brass,bright*well);
    let uv=vec2f(q.z+q.x,q.y+.32*q.x);
    let grime=(waviness(uv*vec2f(8.,1.4))-.5)*.19+(waviness(uv*vec2f(71.,4.))-.5)*.085;
    let shadeWell=1.-.42*well*(1.-smoothstep(.49,1.25,wall));
    let seat=smoothstep(1.17,2.16,q.y);
    let recess=mix(.42,.87,seat)*(1.-.34*smoothstep(3.02,3.58,q.y));
    result*=shadeWell*mix(1.+grime-.14*well,recess,inside);
    let gloss=(.045+.2*rim+.077*view.weather.z)*(1.-inside)+hard*(.38+.44*rim);
    lampGloss=gloss;
    let stripe=smoothstep(-.16,.08,ray.y)*(1.-.66*smoothstep(.14,.92,ray.y));
    let shine=view.skyLight.rgb*stripe*openSky+direct*pow(max(0.,dot(ray,view.sun.xyz)),88.);
    result+=gloss*shine*mix(vec3f(.52),tint+.12,hard);
    if(loco||motor){
      let gap=q-view.railFire.xyz;
      var shield=(1.-smoothstep(.99,1.24,wall))*(1.-smoothstep(.07,.33,gap.z));
      shield*=smoothstep(-.43,-.27,gap.y)*(1.-smoothstep(1.2,2.,abs(gap.z)));
      result+=tint*shield*view.railFire.w*vec3f(1.,.39,.12)/(.125+dot(gap,gap));
    }
    if(inside>0.){
      let dz=min(abs(view.railLamps[0]-q.z),abs(view.railLamps[1]-q.z));
      let lateral=select(min(abs(q.x-.11),abs(q.x+.81)),q.x,motor);
      let toLamp=vec3f(lateral,q.y-3.4,min(min(dz.x,dz.y),min(dz.z,dz.w)));
      let pool=(.085+.39/(.29+dot(toLamp,toLamp)))*(.7+.3*n.y);
      result+=inside*tint*vec3f(1.,.63,.3)*pool*(.09+1.42*view.skyLight.w);
    }
  }else if(window||kind==7.||kind==12.||kind==13.){
    lampGloss=1.;
    let glass=glazing(p,n,eye,kind,tex,seed,tint,result,footprint,alpha,sourceKind>=32.,room,probe,cloud,openSky,&roomPower);
    result=glass.rgb;
    alpha=glass.a;
  }else if(code<0.||kind==17.){
    if(d<55.){
      let swatch=i32(round(-1.-code));
      var slot=swatch%64;
      // Enamel, dog hair, spectacle rims, sideburns and satchel leather.
      if(slot==48){slot=30;}
      if(slot==49||slot==51){slot=2;}
      if(slot==50){slot=25;}
      if(slot==60){slot=24;}
      let draft=swatch/64;
      let coat=slot==33||(kind==17.&&code>=0.);
      let hair=coat||slot==2||slot==7||slot==8;
      let linen=slot==15||slot==16||slot==26;
      let cloth=linen||slot==3||slot==4||slot==5||slot==14||slot==21||slot==23||slot==28||slot==31||slot>=38;
      let spread=max(length(sx),length(sy));
      if(draft>0){
        // Eight-end drafts, one byte per pick. Pin stripe, windowpane,
        // broken twill, work shirting and a small figured silk.
        let repeat=array<f32,5>(.022,.064,.015,.031,.032)[draft-1];
        let uv=fract(tex/repeat)*8.;
        let yarn=vec2u(uv);
        let band=vec2f(1.)-smoothstep(vec2f(.1),vec2f(.92),abs(uv-vec2f(4.)));
        var yarnTint=vec3f(0.);
        if(draft==1){yarnTint=vec3f(.39,.38,.32)*(band.x-.125);}
        if(draft==2){
          yarnTint=vec3f(.44,.36,.26)*(band.x+band.y-.25)-
            vec3f(.17,.15,.12)*select(-1.,1.,(yarn.x<4u)==(yarn.y<4u));
        }
        if(draft==3||draft==5){
          let twill=vec2u(0x99663cc3u,0x99663cc3u);
          let silk=vec2u(0x81422418u,0x18244281u);
          let row=select(twill,silk,draft==5)[yarn.y>>2u];
          let light=f32((row>>(8u*(yarn.y&3u)+yarn.x))&1u);
          yarnTint=select(vec3f(.31)*(light-.5),vec3f(.43,.36,.28)*(light-.25),draft==5);
        }
        if(draft==4){yarnTint=vec3f(.42,.41,.36)*(f32((0x71u>>yarn.x)&1u)-.5);}
        result*=1.+yarnTint*(1.-smoothstep(.044,.235,spread/repeat));
      }
      if(cloth||hair){
        let fibreUV=select(tex,tex*vec2f(1.6,.31),hair);
        let fibrePoint=select(fibreUV,tex*vec2f(.32,1.),coat);
        let fleck=waviness(fibrePoint*166.)-.5;
        let dye=waviness(fibrePoint*vec2f(29.,17.))-.5;
        let mottle=.34*fleck*(1.-smoothstep(.0015,.008,spread))+
          .18*dye*(1.-smoothstep(.014,.044,spread));
        result*=1.+mottle;
        if(cloth&&slot!=31){
          // The nap of wool darkens unevenly first at cuffs and hems.
          result*=1.-view.weather.z*(.09+.11*(1.-smoothstep(.12,.39,tex.y)));
        }
      }
      let rim=schlickWeight(dot(eye,n));
      let halfRay=eye+view.sun.xyz;
      let halfway=halfRay*inverseSqrt(max(dot(halfRay,halfRay),1e-7));
      let facing=saturate(dot(halfway,n));
      let fibre=sqrt(max(tint,vec3f(0.)));
      // Keep the original shadow term. Light grazing skin spreads into
      // the warm side of the terminator, but never through a shaded wall.
      var response=vec3f(0.);
      if(slot==1){
        // Pigment stays in rest space as the shoulder or jaw turns.
        let flush=(waviness(tex*vec2f(61.,83.))-.5)*(1.-smoothstep(.004,.017,spread));
        let pore=(waviness(tex*473.)-.5)*(1.-smoothstep(.0007,.0024,spread));
        result*=1.+vec3f(.077,-.067,-.11)*flush+.092*pore;
        let red=tint*vec3f(1.2,.68,.39);
        let wrap=1.-incidence;
        response=red*(ambient*.13*wrap+direct*.23*wrap*wrap);
        response+=direct*.025*pow(facing,15.)*(1.-5.*variance)+fibre*.057*ambient*rim;
        lampGloss=.09;
      }else if(slot>=34&&slot<=36){
        // A wet eye carries a tight catchlight. The soft lip catches
        // the same sky more broadly, the striated horn less strongly.
        let eyeWet=slot==34;
        let horn=slot==36;
        let focus=select(select(38.,19.,horn),140.,eyeWet);
        let sky=smoothstep(-.08,.24,reflect(-eye,n).y);
        let shine=select(select(.11,.048,horn),.73,eyeWet);
        response=shine*(direct*pow(facing,focus)+ambient*(.08+.84*rim)*sky);
        lampGloss=shine;
      }else if(hair){
        // The horse's local +X follows its back. Human hair and beards
        // hang down. Project onto the surface to turn around shoulders.
        let flow=select(vec3f(0.,-1.,0.),vec3f(room.x,-.32,room.y),coat);
        let strand=flow-dot(flow,n)*n;
        let tilt=dot(halfway,strand);
        let along=saturate(1.-tilt*tilt/max(.04,dot(strand,strand)));
        let sheen=pow(along,12.)*facing*facing;
        let rain=view.weather.z;
        result*=1.-rain*select(.13,.18,coat);
        response=fibre*(ambient*rim*.24+direct*sheen*select(.15,.24,coat));
        response+=rain*.087*direct*pow(along*facing,24.);
        lampGloss=.14+.24*rain;
      }else if(slot==24||slot==25||slot==22||slot==30||slot==32||slot==37){
        // The varnish reflects the sky over a dark paint film. Keep the
        // wide reflection on leather and narrow gilt bead distinct.
        let brass=slot==22||slot==25;
        let paint=slot==30;
        let leather=slot==24;
        let wet=view.weather.z*saturate(.66+.39*n.y);
        let dull=select(.116,.067,leather||slot==37);
        let polish=(select(select(dull,.26,paint),.64,brass)+wet*.143)*max(.09,1.-5.*variance);
        let focus=select(select(19.,63.,paint),88.,brass)+wet*24.;
        let sky=.035+.27*smoothstep(-.14,.32,reflect(-eye,n).y);
        if(leather||slot==37){
          let pores=waviness(tex*select(vec2f(28.,149.),vec2f(308.,255.),leather))-.5;
          result*=1.-.11*wet+.24*pores*(1.-smoothstep(.0015,.009,spread));
        }
        let reflected=ambient*(rim+.074+wet*.047)*sky+direct*polish*pow(facing,focus);
        response=mix(vec3f(.65),fibre,select(.32,.91,brass))*reflected;
        if(brass){response+=fibre*ambient*.12*smoothstep(-.07,.19,reflect(-eye,n).y);}
        lampGloss=select(select(.26,.58,paint),.83,brass)+.14*wet;
      }else{
        // Wool catches a soft grazing light. Smooth rain capes and hat
        // ribbons have a tighter highlight than suit or apron cloth.
        let smoothCloth=slot==18||slot==10||slot==19;
        let nap=select(select(.114,.059,smoothCloth||linen),.34,slot==31);
        let glint=select(.011,.12,smoothCloth)*pow(facing,select(5.,25.,smoothCloth));
        response=fibre*(rim*nap*(ambient+direct)+direct*glint);
      }
      result+=response*(1.-smoothstep(28.,55.,d));
    }
  }else if(kind!=11.&&kind!=10.){
    if(surfaceId==3.){lampGloss=.44;}
    if(surfaceId==5.||surfaceId==20.){lampGloss=.83;}
    if(surfaceId==21.||surfaceId==25.||surfaceId==28.){lampGloss=.57;}
    if(surfaceId==26.){lampGloss=.65;}
    if(surfaceId==23.||surfaceId==24.){lampGloss=select(.34,.085,surfaceId==24.);}
    if(surfaceId==6.||surfaceId==15.){lampGloss=.32;}
    var sheet=0.;
    if(view.sun.w>0.){
      let moisture=view.sun.w*saturate(1.-.86*max(cover,shade.roof)+.32*runoff);
      let wet=smoothstep(.6,.98,n.y)*wetRoad.x*moisture;
      var pool=waviness(p.xz*.82)+wetRoad.y;
      if(wet>0.&&kind!=9.){pool+=.54*mineral(p.xz*.33,(abs(dx.xz)+abs(dy.xz))*.33).r;}
      // A raising film joins low spots first. Persistent damp under a
      // canopy cannot make a mirror when the rain cannot reach it.
      let basin=smoothstep(.28,.63,pool)*smoothstep(.12,.69,moisture);
      sheet=wet*(.14+.86*basin)*(1.-(1.-view.sun.w)*.55*(1.-basin));
      lampGloss=max(lampGloss,.64*sheet);
      rough=mix((1.-.24*moisture)*rough,.22,sheet);
      let grazing=schlickWeight(dot(eye,n));
      let absorption=1.-(.1+.34*uptake)*moisture;
      result=mix(result*absorption,view.skyLight.rgb*openSky,sheet*(.075+.64*grazing));
      tint*=absorption;
    }
    if(d<110.&&(kind<=5.5||kind==8.||kind==9.||kind==22.)){
      let road=select(0.,smoothstep(.56,.93,wetRoad.x),kind==9.);
      let light=physicalLight(p,tint,n,eye,ambient,direct,incidence,rough,surfaceId,sheet,road,footprint,variance,probe,openSky,cloud);
      result=mix(light,result,smoothstep(65.,110.,d));
      if(surfaceId==23.||surfaceId==24.){
        let rim=1.-saturate(dot(n,eye));
        result+=result*select(.13,.23,surfaceId==24.)*rim*rim;
      }
      if(surfaceId==27.){
        let back=max(0.,-dot(n,view.sun.xyz));
        result+=tint*view.direct.rgb*(.092*back*openSky*cloud*shadowVisibility(p,-faceNormal));
      }
    }
  }
  result=nightLighting(p,n,eye,tint,result,lampGloss,fixture,roomPower);
  if(view.headlamps[0].w>0.&&d<62.){
    result+=roadLamps(p,n,tint)*(view.eye.w*(1.-smoothstep(48.,62.,d)));
  }
  if(faceNormal.y>.7&&(kind<=5.5||kind==8.||kind==9.||kind==22.)){result*=1.-tyreInk(p);}
  return vec4f(aerialLight(p,result),alpha);
}
@fragment fn colour(s:Surface)->@location(0) vec4f{
  return finish(s.p,s.n,s.tint,s.kind.x,s.uv,s.kind.y*s.alpha,s.kind.z,s.room,s.kind.w,true);
}

struct Affine {
  @location(0) p:vec3f, @location(6) x:vec3f, @location(7) y:vec3f,
  @location(8) z:vec3f, @location(9) origin:vec3f
}
fn caster(v:Affine)->vec4f{
  let local=v.origin+mat3x3f(v.x,v.y,v.z)*v.p;
  var site=(districtModel*vec4f(local,1.)).xyz;
  if(districtModel[3].w==0.){site.y+=ground(site.xz);}
  return vec4f(site,1.);
}
@vertex fn affineClose(v:Affine)->@builtin(position) vec4f{return view.light*caster(v);}
@vertex fn affineWide(v:Affine)->@builtin(position) vec4f{return view.town*caster(v);}

// All layers share a threshold. Outer grass patches use the complementary
// pixels as the close blades take over, leaving the ground covered.
fn screenDoor(s:Surface){
  if(abs(s.kind.y)>=1.){return;}
  let coverage=smoothstep(0.,1.,abs(s.kind.y));
  let threshold=fract(52.982*fract(dot(floor(s.clip.xy),vec2f(.06711056,.00583715))));
  if(select(threshold>=coverage,threshold<1.-coverage,s.kind.y<0.)){discard;}
}
@fragment fn emerging(s:Surface)->@location(0) vec4f{
  screenDoor(s);
  return finish(s.p,s.n,s.tint,s.kind.x,s.uv,s.alpha,s.kind.z,s.room,s.kind.w,false);
}
