struct View {
  clip: mat4x4f,
  inverse: mat4x4f,
  light: mat4x4f,
  eye: vec4f,
  size: vec4f
}
struct Vertex {
  point: vec4f,
  paint: vec4f
}
@group(0) @binding(0) var<uniform> view: View;
@group(0) @binding(1) var shadeMap: texture_depth_2d;
@group(0) @binding(2) var compare: sampler_comparison;
@group(0) @binding(3) var grain: texture_2d<f32>;
@group(0) @binding(4) var stone: texture_2d<f32>;
@group(0) @binding(5) var labels: texture_2d<f32>;
@group(0) @binding(6) var repeatSampler: sampler;
@group(0) @binding(7) var<storage,read> vertices: array<Vertex>;
@group(0) @binding(8) var<storage,read> indices: array<u32>;
@group(0) @binding(9) var ids: texture_2d<u32>;

fn decode(value:f32)->vec3f{
  let q=vec2f(vec2u(u32(value)&4095u,u32(value)>>12u))/2047.5-1.;
  let h=1.-abs(q.x)-abs(q.y);
  return normalize(vec3f(select(q,(1.-abs(q.yx))*sign(q),h<0.),h));
}
fn ray(pixel:vec2f)->vec3f{
  let ndc=pixel*view.size.xy*vec2f(2.,-2.)+vec2f(-1.,1.);
  let p=view.inverse*vec4f(ndc,0.,1.);
  return normalize(p.xyz/p.w-view.eye.xyz);
}
fn sky(dir:vec3f)->vec3f{
  return mix(vec3f(.74,.83,.93),vec3f(.09,.29,.57),smoothstep(-.05,.65,dir.y));
}
@vertex fn fullscreen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
  return vec4f(vec2f(f32((i<<1u)&2u),f32(i&2u))*2.-1.,1.,1.);
}
@fragment fn backdrop(@builtin(position) p:vec4f)->@location(0) vec4f{
  return vec4f(sky(ray(p.xy)),1.);
}
@vertex fn shadow(@location(0) point:vec4f)->@builtin(position) vec4f{
  return view.light*vec4f(point.xyz,1.);
}
@vertex fn raster(@location(0) point:vec4f)->@builtin(position) vec4f{
  return view.clip*vec4f(point.xyz,1.);
}
struct Surface {
  @builtin(position) clip:vec4f,
  @location(0) p:vec3f,
  @location(1) n:vec3f,
  @location(2) tint:vec3f,
  @location(3) @interpolate(flat) kind:f32
}
@vertex fn forward(@location(0) point:vec4f,@location(1) paint:vec4f)->Surface{
  return Surface(view.clip*vec4f(point.xyz,1.),point.xyz,decode(paint.w),paint.xyz,point.w);
}
fn lightAt(p:vec3f,n:vec3f)->f32{
  let coord=view.light*vec4f(p+.024*n,1.);
  let uv=coord.xy*vec2f(.5,-.5)+.5;
  if(any(abs(uv-.5)>vec2f(.5))){return 1.;}
  var sum=0.;
  for(var j=-1;j<=1;j++){
    for(var i=-1;i<=1;i++){
      sum+=textureSampleCompareLevel(shadeMap,compare,uv+vec2f(f32(i),f32(j))/4096.,coord.z-.00012);
    }
  }
  return sum/9.;
}
fn finish(p:vec3f,normal:vec3f,rgb:vec3f,kind:f32)->vec4f{
  let delta=view.eye.xyz-p;
  let d=length(delta);
  let eye=delta/d;
  let n=normalize(normal)*select(-1.,1.,dot(normal,eye)>=0.);
  let uv=select(vec2f(select(p.x,p.z,abs(n.x)>abs(n.z)),p.y),p.xz,abs(n.y)>.74);
  let footprint=d*view.size.z/max(.1,dot(n,eye));
  let lod=max(0.,log2(512.*footprint));
  let detail=textureSampleLevel(grain,repeatSampler,uv*.83,lod)-.5;
  var tint=rgb*(1.+.32*detail.r+.12*detail.g);
  if(kind==8.){
    tint=textureSampleLevel(stone,repeatSampler,p.xz*.25,max(0.,lod-2.)).rgb;
  }else if(kind>=16.){
    let index=u32(kind)-16u;
    let coords=(vec2f(vec2u(index%8u,index/8u))+clamp(rgb.xy,vec2f(.008),vec2f(.992)))/vec2f(8.,32.);
    tint=textureSampleLevel(labels,repeatSampler,coords,0.).rgb;
  }else if(kind==4.||kind<0.){
    let reflected=sky(reflect(-eye,n));
    let sheen=.15+.5*pow(max(0.,1.-dot(n,eye)),4.);
    tint=mix(rgb*.55,reflected,sheen);
  }else if(kind>0.&&kind<3.5&&abs(n.y)<.23){
    let brick=kind==2.;
    let size=select(vec2f(.567,.258),vec2f(.228,.076),brick);
    var cell=(uv+.004*detail.xy)/size;
    cell.x+=.5*(floor(cell.y)-2.*floor(.5*cell.y));
    let edge=(.5-abs(fract(cell)-.5))*size;
    let blur=max(.001,footprint*.6);
    let line=(1.-smoothstep(.004-blur,.004+blur,min(edge.x,edge.y)))*min(1.,.005/blur);
    tint=mix(tint,vec3f(.35,.31,.26),line*.68);
  }
  let sun=normalize(vec3f(-.38,.84,.39));
  let incidence=max(0.,dot(n,sun));
  var visibility=1.;
  if(incidence>0.){visibility=lightAt(p,n);}
  let ambient=vec3f(.48,.54,.64)*(.84+.27*n.y);
  let lit=tint*(ambient+vec3f(1.18,1.05,.85)*incidence*visibility);
  return vec4f(mix(lit,vec3f(.69,.78,.87),1.-exp(-.000022*d*d)),1.);
}
@fragment fn colour(s:Surface)->@location(0) vec4f{
  return finish(s.p,s.n,s.tint,s.kind);
}

// Reconstruct barycentrics on the original triangle in camera-relative
// metres. No neighbouring pixel's primitive participates in the solve.
@fragment fn resolve(@builtin(position) screen:vec4f)->@location(0) vec4f{
  let id=textureLoad(ids,vec2i(screen.xy),0).x;
  let dir=ray(screen.xy);
  if(id==0u){return vec4f(sky(dir),1.);}
  let start=3u*(id-1u);
  let a=vertices[indices[start]];
  let b=vertices[indices[start+1u]];
  let c=vertices[indices[start+2u]];
  let u=b.point.xyz-a.point.xyz;
  let v=c.point.xyz-a.point.xyz;
  let h=cross(dir,v);
  let offset=view.eye.xyz-a.point.xyz;
  let k=cross(offset,u);
  let det=dot(u,h);
  let bc=vec2f(dot(offset,h),dot(dir,k))/det;
  let wa=1.-bc.x-bc.y;
  let p=a.point.xyz+bc.x*u+bc.y*v;
  let n=wa*decode(a.paint.w)+bc.x*decode(b.paint.w)+bc.y*decode(c.paint.w);
  let tint=wa*a.paint.rgb+bc.x*b.paint.rgb+bc.y*c.paint.rgb;
  return finish(p,n,tint,a.point.w);
}
