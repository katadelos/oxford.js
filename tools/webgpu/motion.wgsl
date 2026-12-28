// Only the actor pass reads the previous rig. Opaque street geometry
// reprojects from depth without storing another interpolator per vertex.
struct PriorActor {x:vec4f,y:vec4f,z:vec4f,pose:Motion}
struct PriorFrame {actors:array<PriorActor,4096>,parts:array<mat3x4f>}
@group(0) @binding(33) var<storage,read> prior:PriorFrame;
struct Track {
  @builtin(position) @invariant here:vec4f,
  @location(0) before:vec4f
}
@vertex fn trackActor(v:Vertex)->Track{
  let here=shadeVertex(v).clip;
  var before=vec4f(0.);
  var old=v;
  if(v.flags.w>0.){
    let base=u32(v.flags.w)-1u;
    let actor=prior.actors[base];
    if(any(actor.x.xyz!=vec3f(0.))){
      old.x=actor.x;old.y=actor.y;old.z=actor.z;
      var m=actor.pose;
      if(horseRig(v)){
        m=prior.actors[base+v.joints.x].pose;
        if(any(v.uv>=vec2f(1.))){
          m=blendLimbs(v,m,prior.actors[base+v.joints.y].pose,prior.actors[base+v.joints.z].pose);
        }
      }
      let site=poseVertex(old,m,view.previousLens.w).p;
      before=view.previousClip*vec4f(site-view.previousEye.xyz,1.);
    }
  }else if(v.flags.w<0.&&(u32(v.flags.y)&4u)==0u){
    let part=prior.parts[u32(-v.flags.w)-1u];
    if(any(part[0].xyz!=vec3f(0.))){
      old.x=part[0];old.y=part[1];old.z=part[2];
      before=view.previousClip*vec4f(world(old,v.p)-view.previousEye.xyz,1.);
    }
  }
  return Track(here,before);
}
@fragment fn velocity(track:Track)->@location(0) vec2f{
  // Clear = static surface. A new arrival, a previously occluded limb,
  // or a part without a stable identity gets fresh colour.
  let reject=vec2f(65504.);
  let p=track.before;
  if(p.w<=0.||any(abs(p.xy)>=p.ww)){return reject;}
  let previous=(.5+vec2f(.5,-.5)*p.xy/p.w)/view.size.xy;
  let z=textureLoad(riverDepth,vec2i(previous),0);
  if(abs(z-p.z/p.w)>.025*p.z/p.w){return reject;}
  return previous-track.here.xy;
}
