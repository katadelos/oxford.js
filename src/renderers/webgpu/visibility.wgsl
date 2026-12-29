struct Camera {
  planes:array<vec4f,6>,
  eye:vec4f,
  rangeScale:vec4f,
}
struct Cluster {
  sphere:vec4f,
  first:u32,
  count:u32,
  reach:f32,
  slope:f32,
  omit:vec4u,
}
@group(0) @binding(0) var<uniform> camera:Camera;
@group(0) @binding(1) var<storage,read> clusters:array<Cluster>;
@group(0) @binding(2) var<storage,read_write> ids:array<u32>;
@group(0) @binding(3) var<storage,read> refs:array<vec2u>;

fn visible(c:Cluster)->bool {
  let p=vec4f(c.sphere.xyz,1.);
  let distanceToEye=distance(camera.eye.xyz,p.xyz);
  // A child's centre and radius are each bounded by the parent's radius.
  if(distanceToEye>c.reach*camera.rangeScale.x+2.*c.sphere.w){return false;}
  let margin=c.sphere.w+distanceToEye*camera.eye.w;
  for(var i=0u;i<6u;i++){
    if(dot(camera.planes[i],p)< -margin){return false;}
  }
  return true;
}

// One invocation owns a disjoint, compiler-sized range. No GPU-written
// draw arguments, cross-lane scans or workgroup barriers. Each cluster
// ends at a level boundary or after 48 records plus at most one 32-run.
@compute @workgroup_size(64)
fn cull(@builtin(global_invocation_id) invocation:vec3u){
  let i=invocation.x;
  if(i>=u32(camera.rangeScale.y)){return;}
  let span=refs[i];
  let c=clusters[span.x];
  let show=visible(c);
  var omit=vec3u(0u);
  if(show&&c.slope>=0.){
    let d=camera.eye.xyz-c.sphere.xyz;
    let r=c.sphere.w+24.1;
    if(d.y>r+c.slope*(length(d.xz)+r)){omit=c.omit.xyz;}
  }
  for(var j=0u;j<min(c.count,96u);j++){
    let draw=show&&(omit[j>>5u]&(1u<<(j&31u)))==0u;
    ids[span.y+j]=select(65536u,c.first+j,draw);
  }
}
