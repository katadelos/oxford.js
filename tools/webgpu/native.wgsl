struct View {
  clip:mat4x4f, inverse:mat4x4f, light:mat4x4f, town:mat4x4f,
  eye:vec4f, size:vec4f, sun:vec4f, direct:vec4f, ambient:vec4f, bounce:vec4f,
  zenith:vec4f, horizon:vec4f, grid:vec4f, weather:vec4f, roads:vec4f,
  streetOrigin:vec4f, skyLight:vec4f, depositBase:vec4f, flash:vec4f, solar:vec4f, sunTint:vec4f,
  previousClip:mat4x4f, previousLens:vec4f, previousEye:vec3f, airDensity:f32, moving:mat4x4f
}
@group(0) @binding(31) var coverPages:texture_2d_array<f32>;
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
  var field=cutPage(at,120.,86);
  if(reach<96.){
    field=mix(cutPage(at,48.,61),field,smoothstep(70.,96.,reach));
  }
  if(reach<24.){
    field=mix(cutPage(at,12.,36),field,smoothstep(16.,24.,reach));
  }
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
  let step=1./vec2f(textureDimensions(poses));
  let uv=(vec2f(f32(id*3u),row)+.5)*step;
  let dx=vec2f(step.x,0.);
  return mat3x4f(textureSampleLevel(poses,repeatSampler,uv,0.),
    textureSampleLevel(poses,repeatSampler,uv+dx,0.),textureSampleLevel(poses,repeatSampler,uv+2.*dx,0.));
}
fn bone(j:u32,m:Motion,elapsed:f32)->mat3x4f{
  var id=j;
  if(m.action.x>0.&&(id==4u||id==6u)){
    id=select(16u,14u,m.action.x==1.)+select(0u,1u,id==6u);
  }
  if(m.action.x>0.&&id==24u){id=select(26u,25u,m.action.x==1.);}
  let row=m.cycle.x+fract(m.cycle.y+elapsed*m.velocity.z)*32.;
  var w=m.cycle.z;
  let gesture=select(id==3u||id==5u||id==23u,(id>=16u&&id<=18u)||id==26u,m.action.y>=693.&&m.action.y<726.);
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
    seed=roomChoice(centre,size,false);
    size=vec2f(dot(offset.xz,vec2f(normal.z,-normal.x)),offset.y);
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
  let offset=b.flags>>8u;
  if(offset!=0u){
    let fixture=bitcast<f32>(archive[offset+j]);
    if(fixture!=0.){flags+=(round((fixture+3.)*1024.)+1.)*64.;}
  }
  return Vertex(a.p,a.n,a.color,a.uv,a.joints,x,y,z,vec4f(tint,0.),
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
@vertex fn movingShadow(v:Vertex)->@builtin(position) vec4f{
  let site=shadeVertex(v).p;
  return vec4f((view.moving*vec4f(site,1.)).xyz,1.);
}
fn hinge(angle:f32)->mat2x2f{
  let c=cos(angle);
  let s=sin(angle);
  return mat2x2f(c,s,-s,c);
}
fn shadeVertex(v:Vertex)->Surface{
  var m:Motion;
  if(v.flags.w>0.){
    let joint=select(0u,v.joints.x,v.flags.x==20.);
    m=motions[u32(v.flags.w)-1u+joint];
  }
  return poseVertex(v,m,view.grid.z);
}
fn poseVertex(v:Vertex,m:Motion,elapsed:f32)->Surface{
  var local=v.p;
  var normal=v.n;
  var tint=v.paint.rgb*v.color;
  if((u32(v.flags.y)&16u)!=0u){
    let basis=mat3x3f(v.x.xyz,v.y.xyz,v.z.xyz);
    let axis=cross(basis*normal.zxy,basis*normal.yzx);
    if(dot(axis,vec3f(v.x.w,v.y.w,v.z.w)-view.eye.xyz)>0.){
      local*=select(vec3f(-1.,1.,-1.),vec3f(1.,-1.,-1.),normal.y>.5);
      normal=-normal;
    }
  }
  let horse=v.flags.x==20.;
  if(horse){
    let limb=mat3x4f(m.cycle,m.velocity,m.action);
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
      let folded=vec3f(side*(.057+.018*sin(6.*reach)-.045*taper),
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
    tint*=cloth.rgb*(255./128.);
    // Turn the head about the same neck pivot as the walking rig.
    if(v.joints.x==2u){
      let face=wardrobe[style+faceShape+2u];
      if(v.joints.w<9u){
        let shape=wardrobe[style+faceShape];
        let child=max(0.,-face.w);
        let age=max(0.,face.w);
        let jaw=1.-smoothstep(1.51,1.564,local.y);
        let cheek=(1.-smoothstep(.006,.033,abs(local.y-1.55)))*smoothstep(.018,.06,abs(local.x));
        let width=1.+.065*shape.x*(1.-smoothstep(1.585,1.65,local.y))+.102*jaw*shape.y+
          .061*child+(.046*child-.035*age)*cheek+.063*age*jaw;
        if(v.joints.y>2u){
          let t=view.weather.w+5.*shape.x;
          let blink=1.-smoothstep(.012,.106,abs(fract((t+.14*sin(t))*(.243+.065*shape.z))-.5)*4.);
          local.y+=(f32(v.joints.y)-128.)*.00006525*blink;
          if(v.joints.w==0u){
            let centre=1.-smoothstep(.005,.014,abs(abs(local.x)-.032));
            local.x+=centre*(.0041*m.velocity.w+.00083*sin(t*2.8));
            local.z-=.0017*blink;
            tint*=mix(vec3f(1.),face.rgb,1.-smoothstep(.08,.15,tint.r));
          }else{local.z+=.001*blink;}
        }
        let mouth=(1.-smoothstep(.002,.014,abs(local.y-1.519)))*smoothstep(.098,.12,local.z);
        local.y+=.0035*shape.w*mouth*smoothstep(.004,.026,abs(local.x));
        if(m.action.y>=264.&&m.action.y<297.){
          let beat=(m.action.y-264.)*.19635;
          let speech=.5+.32*sin(13.*beat)+.18*sin(7.*beat);
          local.y-=.005*speech*(1.-m.cycle.z*(1.-m.action.z))*(1.-smoothstep(1.515,1.522,local.y))*smoothstep(.038,.101,local.z);
        }
        local.z+=.004*shape.y*smoothstep(.097,.116,local.z)*(1.-smoothstep(1.498,1.514,local.y));
        local.z+=(.006*shape.z-.008*child+.002*age)*smoothstep(.13,.15,local.z)*(1.-smoothstep(.009,.027,abs(local.y-1.544)));
        if(v.joints.w==1u){
          let r=abs(local.x);
          let fold=(1.-smoothstep(.001,.006,abs(r-.017-.42*(1.54-local.y))))*(1.-smoothstep(.009,.023,abs(local.y-1.529)));
          let socket=(1.-smoothstep(.001,.006,abs(local.y-1.569-.16*(r-.032))))*(1.-smoothstep(.009,.021,abs(r-.034)));
          let crease=age*(fold+socket)*smoothstep(.078,.107,local.z);
          local.z-=.0012*crease;
          tint*=1.-.23*crease-age*(.08*jaw+.1*cheek);
        }else if(v.joints.w==2u){
          let temple=smoothstep(1.609,1.618,local.y)*smoothstep(.036,.077,local.z);
          local.y+=temple*(.008*age+.004*shape.w)*(1.-smoothstep(1.62,1.656,local.y));
        }
        local.y+=child*.16*clamp(1.558-local.y,0.,.09)-.005*age*cheek;
        local.x*=width;
        normal.x/=width;
      }
      if(face.w<0.){
        local=vec3f(local.x*1.043,local.y+.011*smoothstep(1.585,1.665,local.y),local.z*1.043);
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
    }
    var pose=bone(v.joints.x,m,elapsed);
    if(v.joints.z!=0u){
      let w=f32(v.joints.z)/255.;
      pose=pose*(1.-w)+bone(v.joints.y,m,elapsed)*w;
    }
    local=vec4f(local,1.)*pose;
    normal=vec4f(normal,0.)*pose;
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
    if(v.joints.x==2u&&v.joints.w>=9u&&m.action.y>=627.&&m.action.y<660.){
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
  if(horse){kind=17.;}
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
  var pane=v.uv;
  var room=vec2f(0.);
  if(kind==4.||kind==6.){
    let offset=basis*select(local,local-vec3f(.5,.7,0.),v.flags.x==15.);
    room=vec2f(dot(offset.xz,vec2f(n.z,-n.x)),offset.y);
    seed=roomChoice(centre,sqrt(scale.xy),kind==6.&&pane.x<0.);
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
  if(kind==6.){
    if(v.paint.w>0.){
      let lights=floor(v.paint.w/256.);
      pane.x=select(pane.x*lights,(pane.x+1.)*lights-1.,pane.x<0.);
      pane.y*=(v.paint.w-lights*256.)*.5;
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
  let textile=select(floor(v.flags.y/64.)*256.,-1.-f32(v.joints.w),tack||(v.flags.w>0.&&!horse));
  return Surface(view.clip*vec4f((centre-view.eye.xyz)+delta,1.),site,n,tint,vec4f(kind,v.flags.z,seed,textile),pane,select(1.,f32(v.joints.x)/255.,(u32(v.flags.y)&8u)!=0u),room);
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
  let uv=vec3f(p.xy,min(p.z,63.75))/vec3f(64.,32.,72.);
  return textureSampleLevel(frontages,glassSampler,uv,0.);
}
fn streetRay(p:vec3f,ray:vec3f,limit:f32,reach:ptr<function,f32>)->vec4f{
  for(var i=0u;i<40u;){
    let site=p-view.streetOrigin.xyz+ray*(*reach);
    if(*reach>limit||any(abs(site-vec3f(32.,16.,32.))>vec3f(32.,16.,32.))){break;}
    let skip=u32(textureLoad(streetSteps,min(vec2i(site.xz),vec2i(63)),0).r*255.+.5);
    if(skip>0u){i+=skip;*reach+=.61*f32(skip);continue;}
    var hit=frontageAt(site);
    if(hit.a>.12){
      *reach-=.5*hit.a;
      let inner=frontageAt(site+ray*.36);
      if(inner.a>hit.a){hit=inner;}
      return vec4f(hit.rgb/hit.a,smoothstep(.12,.52,hit.a));
    }
    i++;*reach+=.61;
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
fn interiorTile(col:f32,row:f32,uv:vec2f,lod:f32)->vec4f{
  let pad=exp2(ceil(lod))*.5/128.;
  let local=clamp(uv,vec2f(pad),vec2f(1.-pad));
  return textureSampleLevel(roomAtlas,glassSampler,(vec2f(col,row)+local)/vec2f(4.,8.),lod);
}
// Group adjacent lights at roughly a room's width. A linear phase
// alone repeats on regularly spaced terraces. Separate the use from
// the choice of furnishings and retain both in a half precision seed.
fn roomChoice(centre:vec3f,size:vec2f,leaded:bool)->f32{
  let cell=vec3u(vec3i(floor(centre/3.)));
  let k=(cell.x*73856093u)^(cell.y*83492791u)^(cell.z*19349663u);
  let choice=(k^(k>>16u))*2654435761u;
  let t=f32(choice>>24u)/256.;
  var suite=floor(t*4.4);
  if(leaded){suite=select(1.,3.,t>.64);}
  else if(size.y<1.24){suite=select(2.,6.,t>.39);}
  else if(size.y>2.7||size.x>2.25){suite=select(3.,5.,t>.34);}
  return (suite+f32((choice>>12u)&127u)/128.)*.125;
}

// One three-dimensional cell per opening. A taller service room and a
// small attic have different cornice heights and furniture depths. Two
// near planes independently cross the sightline to the back and returns.
fn interior(o:vec2f,dir:vec3f,seed:f32,footprint:f32)->vec3f{
  let row=min(6.,floor(seed*8.));
  let plan=fract(seed*vec4f(39.,107.,53.,83.));
  let mirror=select(-1.,1.,plan.z>.5);
  let direction=dir*vec3f(mirror,1.,1.);
  let halfSize=vec2f(1.95+.48*plan.x,select(1.58,1.97,row==5.));
  let origin=clamp(o*vec2f(mirror,1.),.02-halfSize,halfSize-.02);
  let back=3.28+1.36*plan.y;
  let t=vec3f(halfSize-origin*sign(direction.xy),back)/max(abs(direction),vec3f(.00001));
  let depth=min(t.x,min(t.y,t.z));
  let point=origin+depth*direction.xy;
  let run=depth*direction.z;
  let lod=clamp(log2(max(.8,footprint*36./max(.35,direction.z))),0.,4.);
  let scale=vec2f(2.,-2.)*halfSize;
  var uv=vec2f(.5)+point/scale;
  var c=vec3f(0.);
  if(t.y==depth){
    uv.y=run/back;
    if(direction.y>0.){
      c=vec3f(.72,.67,.59);
      if(row>=5.){c*=.7+.3*smoothstep(.01,.1,abs(fract(run*1.7)-.5));}
    }else{
      c=vec3f(.41,.29,.215);
      let rug=min(.33-abs(uv.x-.5),.36-abs(uv.y-.56));
      if(row<4.){c=mix(c,vec3f(.44,.195,.137),smoothstep(-.015,.015,rug));}
    }
  }else{
    let side=t.x==depth;
    if(side){uv.x=run/back;}
    // In some plans the chimney breast or dresser stands on the
    // return. The door then faces the window across the table.
    let passage=side!=(plan.w<.42);
    c=interiorTile(select(0.,1.,passage),row,uv,lod).rgb;
  }
  let inset=min(uv,1.-uv);
  c*=(1.-.31*run/back)*(.79+.21*smoothstep(0.,.07,min(inset.x,inset.y)));
  let slope=direction.xy/direction.z;
  let desk=1.84+.71*plan.z;
  if(run>desk&&plan.w>.16){
    let layer=interiorTile(2.,row,.5+(origin+slope*desk)/scale,lod);
    c=c*(1.-layer.a)+layer.rgb*.86;
  }
  let nearPlane=.69+.59*plan.x;
  if(run>nearPlane&&plan.y>.28&&row<6.){
    let layer=interiorTile(3.,row,.5+(origin+slope*nearPlane)/scale,lod);
    c=c*(1.-layer.a)+layer.rgb*.96;
  }
  // Project the drapery just inside the reveal. Vary the drop of the
  // plain roller independently of the gap between gathered curtains.
  let blur=max(.009,footprint);
  let drape=origin+slope*.13;
  if(row<5.&&plan.w<.49){
    let hem=drape.y-(plan.x*1.64-.57);
    let edge=1.-smoothstep(.008,.027+blur,abs(hem));
    let blind=vec3f(.79,.718,.586)*(.96-.29*edge);
    c=mix(c,blind,smoothstep(-blur,blur,hem)*.9);
  }
  if(row<4.&&plan.z>.21){
    let pinch=.065*cos(drape.y*2.5+.88);
    let side=abs(drape.x+.24*(plan.y-.5));
    let edge=side-(.14+.55*plan.w+pinch);
    let pleat=cos(52.*(side-pinch))*(1.-smoothstep(.024,.067,footprint));
    let fabric=mix(vec3f(.41,.26,.22),vec3f(.87,.79,.66),plan.x)*(.85+.15*pleat);
    c=mix(c,fabric,smoothstep(-blur,blur,edge));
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
  if(leaded){cut=paneNoise(floor(uv*vec2f(4.,3.75)));}
  let tilt=vec2f(cut,fract(cut*13.73))-.5;
  let q=uv+vec2f(cut*7.,seed*31.);
  let draw=waviness(q*vec2f(9.,1.15))-.5;
  let bow=waviness(q*vec2f(2.7,2.1))-.5;
  let wave=vec2f(draw+.54*bow,bow);
  let slope=(wave*vec2f(.038,.024)+tilt*.044)*select(select(.14,.68,leaded),1.,pane)*clarity;
  let glassNormal=normalize(n+vec3f(along.x*slope.x,slope.y,along.y*slope.x));
  let ray=reflect(-eye,glassNormal);
  let night=view.weather.y;
  let ambient=view.skyLight.rgb*openSky;
  let mask=skylineMask(probe,ray,.09+.15*(1.-clarity));
  let vault=smoothstep(-.08,.06,ray.y)*(1.-mask)*openSky;
  var wall=mix(ambient*.23,view.bounce.rgb*(.34*openSky),smoothstep(.04,.52,-ray.y));
  wall=mix(wall,probe.albedo*ambient,mask);
  var reflected=mix(wall,reflectedSky(p,ray,clarity),vault);
  let alignment=saturate(dot(ray,view.solar.xyz));
  reflected+=view.direct.rgb*cloud*vault*pow(alignment,180.);
  reflected=streetImage(reflected,p+n*.36,ray,clarity,.015,cloud);
  let dust=textureSampleLevel(grain,repeatSampler,uv*vec2f(.93,.103),0,max(0.,log2(512.*footprint))).rg-.5;
  reflected*=1.+clarity*(.27*dust.x+.12*dust.y);
  if(leaded){
    let enamel=select(colour,vec3f(1.,.83,.58)*dot(colour,vec3f(.28,.56,.16)),kind==13.);
    let sheen=(.32+.55*pow(1.-angle,4.)+.13*tilt.x*clarity)*select(1.,.46,mapped);
    let daylight=mix(.14*lit,reflected,clamp(sheen,0.,1.));
    let transmitted=enamel*vec3f(1.84,1.31,.93)*(.48+.52*angle)*view.eye.w*.52;
    return vec4f(mix(daylight,transmitted,view.skyLight.w*occupied(21.5)),opacity);
  }
  if(kind==12.){return vec4f(reflected,.078+.86*schlickWeight(angle));}
  var inside=vec3f(.022,.021,.018)*(1.-.92*night);
  if(clarity>0.&&angle>.015&&abs(n.y)<.15){
    let dir=vec3f(-dot(eye.xz,along),-eye.y,max(.04,angle));
    let decor=interior(room,dir,seed,footprint);
    inside=mix(inside,decor*(.08+.24*ambient)*(1.-.92*night),clarity);
    *power=mix(1.,.09+2.85*decor.r,clarity*(1.-came));
  }
  let sheen=.085+.915*schlickWeight(dot(eye,glassNormal));
  *power*=1.-sheen;
  var result=mix(inside+.14*lit,reflected,sheen);
  if(pane){
    let edge=.5-abs(fract(coord)-.5);
    result*=mix(vec3f(.88,1.,.97),vec3f(1.04,1.01,.94),cut);
    result*=1.-.31*clarity*(1.-smoothstep(0.,.084,min(edge.x,edge.y)));
  }
  return vec4f(mix(result,vec3f(.027,.024,.02)*(.12*(1.-night)+ambient),came),opacity);
}
fn finish(p:vec3f,normal:vec3f,rgb:vec3f,sourceKind:f32,tex:vec2f,opacity:f32,seed:f32,room:vec2f,code:f32)->vec4f{
  let dx=dpdx(p);
  let dy=dpdy(p);
  let sx=dpdx(tex);
  let sy=dpdy(tex);
  // One batch per cut finish, including immutable archive draws. Keep
  // 0 for untagged material and .5 onwards for paving and wall bonds.
  let cut=sourceKind>0.&&sourceKind<.5;
  var kind=select(sourceKind,0.,cut);
  var id=select(select(select(f32(u32(seed)&7u),0.,seed>=16.),8.,kind==.5),sourceKind*32.,cut);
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
  var wetRoad=vec2f(1.,0.);
  if(kind==48.){
    // A turn around a branch is one repeat. The length coordinate follows
    // the sweep through a fork, with no seam at a change of direction.
    kind=16.;
    if(d<55.){
      let bark=textureSampleGrad(painted,repeatSampler,tex,sx,sy).rgb;
      tint*=mix(bark,vec3f(1.),smoothstep(30.,55.,d));
    }
  }else if(kind>=32.&&kind<64.&&mapping[1].x<0.){
    // Continuous projection across fused forks. Repeat is in tiles per metre.
    kind-=32.;
    let scale=mapping[0].xy;
    let w=pow(abs(n),vec3f(4.));
    let a=textureSampleLevel(painted,repeatSampler,p.zy*scale,0.).rgb;
    let b=textureSampleLevel(painted,repeatSampler,p.xz*scale,0.).rgb;
    let c=textureSampleLevel(painted,repeatSampler,p.xy*scale,0.).rgb;
    tint*=(a*w.x+b*w.y+c*w.z)/(w.x+w.y+w.z);
  }else if(kind>=32.&&kind<64.){
    kind-=32.;
    var coords=tex*mapping[0].xy+mapping[0].zw;
    coords=select(coords,fract(coords),mapping[1].yz>vec2f(0.));
    if(mapping[1].x>0.){coords.y=1.-coords.y;}
    let paint=textureSampleLevel(painted,glassSampler,coords,0.);
    tint*=paint.rgb;
    alpha*=paint.a;
  }
  var snowLane=vec2f(0.);
  var foot=0.;
  if(kind==9.){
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
    if(plan.a<1.){turf=mix(farmSurface(p.xz,footprint,detail.xy),turf,plan.a);}
    turf*=1.+grit*.32+detail.r*.23+chips*.21+dust*.17+stain*.21;
    // The surveyed offset keeps the two
    // wheel marks a gauge apart through a widening. Narrow unmetalled
    // paths (24/255) take a single soft tread instead of a pair of ruts.
    let track=(1.-tram)*smoothstep(.027,.085,lanes.g)*(1.-smoothstep(.105,.26,lanes.g));
    let gauge=abs(laneProfile.a+.23*stain+.034*dust-.74-1.41*tram);
    let wheel=min(gauge,abs(laneProfile.a-.27*stain-2.24-1.41*tram)+.054);
    let passage=mix(1.-smoothstep(.036,.245,wheel),1.-smoothstep(.19,.72,laneProfile.a),track);
    let rut=passage*(.69+.35*stain+.23*dust)*street;
    let gutter=street*(1.-smoothstep(.18,.42,margin+dust*.058));
    let banked=smoothstep(.012,.12,length(n.xz));
    // Sift the same broken aggregate into the dry yard and bound road.
    // Bare flints catch the light at an eroded edge. Rolled fines cover
    // most of the surface between them, especially in a wheel line.
    let scatter=smoothstep(.01,.39,.32*stain-dust+grit+.12*gutter);
    let chipsOut=scatter*(1.-.68*rut);
    let flint=metal.rgb-vec3f(.28,.247,.21);
    let soil=vec3f(.218,.153,.09)*(1.+stain*.43+dust*.29+chips*.38);
    let yard=vec3f(.315,.243,.154)*(1.+stain*.31+dust*.23+chips*.32)
      +flint*(.21+.58*scatter);
    // Warm bare parcels include gravel quadrangles and rolled clay.
    // Keep the survey pigment. Fewer flints break a richer clay facing.
    let bare=plan.a*smoothstep(.012,.062,plan.r-plan.g);
    let gravel=1.-smoothstep(.167,.237,plan.g-plan.b);
    let screed=plan.rgb*(1.+stain*.29+dust*.21+chips*.33+grit*.32);
    turf=mix(turf,max(screed+gravel*flint*(.23+.63*scatter),vec3f(.023)),bare);
    let solid=street*smoothstep(.15,.41+.36*tram,lanes.g);
    let binder=vec3f(.276,.251,.216)*(1.+.18*chips+.16*dust-.09*tram);
    var road=max(mix(binder,soil,track)+flint*(.26+.64*chipsOut)*(1.-.36*tram)*(1.-.56*track),vec3f(.023));
    crown=(.004+.01*chipsOut+.012*gravel*bare*(1.-street))*grit+.003*chips;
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
        let uv=(p.xz+.064*vec2f(dust,stain))*.311;
        let river=textureSampleGrad(pebbles,repeatSampler,uv,dx.xz*.311,dy.xz*.311);
        sets=mix(sets,river,pitched);
      }
      road=mix(road,sets.rgb*(1.+.32*grit),solid);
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
    road*=1.-polish*mix(.24,-.092,solid)-.19*hollow;
    crown=crown*(1.-.47*fines)-rut*(.008-.005*solid)-gutter*.005+.002*hollow*fines-.004*groove+.008*repair*grit;
    rough+=.091*fines-.17*polish+.063*track-.13*groove;
    uptake=mix(.76+.14*track,.46+.21*hollow,solid);
    snowLane=vec2f(lanes.r,rut);
    wetRoad=streetMoisture(lanes,chips,grit,rut,crown);
    wetRoad.x=max(shoulder,.36*bare);
    wetRoad.y+=.15*hollow-.24*banked+.12*fines+.1*gutter+.14*groove;
    tint=mix(mix(turf,yard,smoothstep(.01,.29,lanes.b)),mix(.81*yard,road,street),shoulder);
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
      let litter=(1.-smoothstep(.12,.16,cut.g))*smoothstep(.88,.98,cut.b);
      let humus=vec3f(.085,.043,.016)*(1.+.46*grit+.33*detail.g+.25*gritMask*granular+.11*clump);
      let soil=mix(gravel,humus,litter);
      let coverage=cut.a*(1.-max(shoulder,smoothstep(.03,.29,lanes.b))*litter);
      tint=mix(tint,mix(grass,soil,stoneMix),coverage);
      crown=mix(crown,.009*grit+.005*gritMask,coverage*stoneMix);
      snowLane=mix(snowLane,vec2f(.68*stoneMix*(1.-litter),0.),coverage);
    }
    // Continue short, folded leaves between the rooted tufts. Two
    // directions of thatch cross in each clump, fading separately as
    // the pixel footprint grows. Leave the road and bare yards clear.
    if(d<190.&&shoulder<1.){
      let green=smoothstep(-.052,.025,tint.g-tint.r)*smoothstep(.035,.094,tint.g-tint.b);
      let hay=.59*smoothstep(.092,.21,tint.g-tint.b)*(1.-smoothstep(.08,.14,tint.r-tint.g));
      let sward=max(green,hay)*(1.-shoulder)*(1.-smoothstep(.01,.29,lanes.b));
      if(sward>.01){
        let land=vec2f(336.,326.)+surveyRotation*(p.xz-vec2f(-83.,58.));
        let group=billow(mat2x2f(.31,.12,-.14,.18)*land).x-.5;
        let remnant=billow(land*vec2f(.81,.9)).x-.5;
        let hold=group+.58*remnant*(1.-smoothstep(.44,1.2,footprint));
        let strength=sward*(1.-smoothstep(112.,190.,d));
        tint*=1.+strength*hold*vec3f(-.47,-.24,-.16);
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
        crown+=coverWeight*(.008*stems+.006*(tuft.x-.5));
      }
    }
  }else if(kind==.75){
    // Fired clay in a sheltered aisle. Integrate the joint and its
    // chipped arris independently across each axis of the footprint.
    let blur=max(vec2f(.002),.57*(abs(sx)+abs(sy)));
    let tile=floor(tex);
    let firing=snowGrain(tile)-.5;
    let detail=mineral(p.xz*.72,(abs(dx.xz)+abs(dy.xz))*.72);
    let edge=.5-abs(fract(tex)-.5);
    let clayFace=cutSample(p.xz+firing,abs(dx.xz)+abs(dy.xz),layerClay);
    let gap=.007+.01*smoothstep(.14,.37,-clayFace.g);
    let joint=smoothstep(-blur,blur,edge+gap)-smoothstep(-blur,blur,edge-gap);
    let fade=1.-smoothstep(.24,.74,max(blur.x,blur.y));
    let seam=fade*max(joint.x,joint.y);
    let rubbed=smoothstep(.026,.29,min(edge.x,edge.y))*fade;
    tint*=1.+vec3f(.28,.39,.42)*firing*fade+.14*detail.r+.28*clayFace.r+.11*clayFace.g+.084*rubbed;
    tint=mix(tint,vec3f(.141,.103,.078),seam);
    crown=.0015*clayFace.r-.0045*seam-.0012*rubbed+.002*firing*fade;
    rough=.71+.12*seam-.24*rubbed+.08*clayFace.g;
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
    let bed=p.xz+p.y*vec2f(.21,-.18);
    let bx=dx.xz+dx.y*vec2f(.21,-.18);
    let by=dy.xz+dy.y*vec2f(.21,-.18);
    let chips=textureSampleGrad(pebbles,repeatSampler,bed*.62,bx*.62,by*.62);
    let fines=textureSampleGrad(aggregate,repeatSampler,bed*.41,bx*.41,by*.41).a-.5;
    let scour=textureSampleGrad(aggregate,repeatSampler,bed*.109,bx*.109,by*.109).a-.5;
    let tread=smoothstep(.07,.86,-tex.y+.72*scour+.34*fines);
    let stones=smoothstep(.18,.81,tex.y+.72*scour+.36*fines);
    let grit=(chips.a-.5)*(.11+.89*stones+.26*tread);
    let lip=tex.x+.056*scour+.021*fines+.025*grit;
    let damp=1.-smoothstep(.025,.27-.105*stones,lip);
    let mark=1.-smoothstep(.006,.035,abs(lip-.116));
    let silt=(1.-stones)*(1.-smoothstep(.03,.09,lip));
    tint*=max(.36,1.+.81*fines+.61*scour+grit);
    tint*=vec3f(1.)-vec3f(.34,.35,.31)*damp-vec3f(.13,.09,.17)*mark-vec3f(.14,.11,.07)*silt;
    crown=(.007*fines+.016*grit)*(1.-.61*tread)+.002*mark;
    rough=.87-.43*damp-.17*stones*chips.a-.12*tread;
    uptake=.39*(1.-damp);
    wetRoad=vec2f(.61*damp+.24*tread,.19*tread-16.*crown);
  }else if(kind>=64.){
    let index=u32(kind)-64u;
    let coords=(vec2f(vec2u(index%8u,index/8u))+clamp(vec2f(tex.x,1.-tex.y),vec2f(.008),vec2f(.992)))/vec2f(8.,f32(textureDimensions(labels).y)/64.);
    tint=textureSampleLevel(labels,repeatSampler,coords,0.).rgb;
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
      let h=p.y-ground(p.xz);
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
        }else if((id==1.||id==2.)&&seed>=8.&&min(room.x,room.y)>0.){
          surface=boardFinish(n,tint,tex,room,fade,id==1.,fract(seed),h,runoff,sx,sy,dx,dy);
        }else{
          surface=trimFinish(n,tint,uv,width,h,d,id,cover,runoff,roof,p,dx,dy);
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
  }else if(seed>=8.&&kind<6.&&kind!=4.&&d<30.&&min(room.x,room.y)<.42){
    // Continuation tests suppress bevels on flush joints. Large wall cuts
    // stay planar. The face extent bounds the radius on delicate joinery.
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
  var probe=transportProbe(p,faceNormal);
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
  var direct=vec3f(0.);
  if(incidence>0.){direct=view.direct.rgb*incidence*cloud*shadowVisibility(p,faceNormal);}
  var surfaceId=id;
  if(view.weather.x>0.){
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
  if(window||kind==7.||kind==12.||kind==13.){
    lampGloss=1.;
    let glass=glazing(p,n,eye,kind,tex,seed,tint,result,footprint,alpha,sourceKind>=32.,room,probe,cloud,openSky,&roomPower);
    result=glass.rgb;
    alpha=glass.a;
  }else if(code<0.||kind==17.){
    if(d<55.){
      let slot=i32(-1.-code);
      let coat=slot==33||(kind==17.&&code>=0.);
      let hair=coat||slot==2||slot==7||slot==8;
      let linen=slot==15||slot==16||slot==26;
      let cloth=linen||slot==3||slot==4||slot==5||slot==14||slot==21||slot==23||slot==28||slot==31;
      let spread=max(length(sx),length(sy));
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
      }else if(hair){
        // The horse's local +X follows its back. Human hair and beards
        // hang down. Project onto the surface to turn around shoulders.
        let flow=select(vec3f(0.,-1.,0.),vec3f(room.x,-.32,room.y),coat);
        let strand=flow-dot(flow,n)*n;
        let tilt=dot(halfway,strand);
        let along=saturate(1.-tilt*tilt/max(.04,dot(strand,strand)));
        let sheen=pow(along,12.)*facing*facing;
        response=fibre*(ambient*rim*.24+direct*sheen*select(.15,.24,coat));
        lampGloss=.14;
      }else if(slot==24||slot==25||slot==22||slot==30||slot==32){
        // The varnish reflects the sky over a dark paint film. Keep the
        // wide reflection on leather and narrow gilt bead distinct.
        let brass=slot==22||slot==25;
        let paint=slot==30;
        let polish=select(select(.084,.23,paint),.54,brass)*max(.09,1.-5.*variance);
        let focus=select(select(16.,49.,paint),64.,brass);
        let sky=.05+.24*smoothstep(-.14,.32,reflect(-eye,n).y);
        response=mix(vec3f(.65),fibre,select(.32,.91,brass))*
          (ambient*(rim+.08)*sky+direct*polish*pow(facing,focus));
        lampGloss=select(select(.26,.58,paint),.83,brass);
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
    if(surfaceId==5.){lampGloss=.83;}
    if(surfaceId==6.||surfaceId==15.){lampGloss=.32;}
    var sheet=0.;
    if(view.sun.w>0.){
      let moisture=view.sun.w*saturate(1.-.86*max(cover,shade.roof)+.32*runoff);
      let wet=smoothstep(.6,.98,n.y)*wetRoad.x*moisture;
      var pool=waviness(p.xz*.82)+wetRoad.y;
      if(wet>0.&&kind!=9.){pool+=.54*mineral(p.xz*.33,(abs(dx.xz)+abs(dy.xz))*.33).r;}
      let basin=smoothstep(.36,.69,pool);
      sheet=wet*(.14+.86*basin)*(1.-(1.-view.sun.w)*.55*(1.-basin));
      lampGloss=max(lampGloss,.64*sheet);
      rough=mix((1.-.24*moisture)*rough,.22,sheet);
      let grazing=schlickWeight(dot(eye,n));
      let absorption=1.-(.1+.34*uptake)*moisture;
      result=mix(result*absorption,view.skyLight.rgb*openSky,sheet*(.075+.64*grazing));
      tint*=absorption;
    }
    if(d<110.&&(kind<=5.5||kind==8.||kind==9.||kind==22.)){
      let light=physicalLight(p,tint,n,eye,ambient,direct,incidence,rough,surfaceId,sheet,footprint,variance,probe,openSky,cloud);
      result=mix(light,result,smoothstep(65.,110.,d));
    }
  }
  result=nightLighting(p,n,eye,tint,result,lampGloss,fixture,roomPower);
  return vec4f(aerialLight(p,result),alpha);
}
@fragment fn colour(s:Surface)->@location(0) vec4f{
  return finish(s.p,s.n,s.tint,s.kind.x,s.uv,s.kind.y*s.alpha,s.kind.z,s.room,s.kind.w);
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

// Use the same screen-space threshold through all layers of an arriving
// carving. Only temporary draws need a discard-capable fragment shader.
@fragment fn emerging(s:Surface)->@location(0) vec4f{
  let threshold=fract(52.982*fract(dot(floor(s.clip.xy),vec2f(.06711056,.00583715))));
  if(threshold>=smoothstep(0.,1.,s.kind.y)){discard;}
  return finish(s.p,s.n,s.tint,s.kind.x,s.uv,s.alpha,s.kind.z,s.room,s.kind.w);
}
