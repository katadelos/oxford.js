// Local coordinates inside the cellar, with the same four point lamps,
// hemisphere and animated matrices as the authoring scene.
struct Lamp { centre:vec4f, colour:vec4f }
struct Room { clip:mat4x4f, eye:vec4f, sky:vec4f, floorLight:vec4f, lamps:array<Lamp,4> }
struct ObjectData { model:mat4x4f, normal:mat3x3f, colour:vec4f, paint:vec4f }
struct Surface {
  @builtin(position) clip:vec4f,
  @location(0) world:vec3f, @location(1) normal:vec3f,
  @location(2) uv:vec2f, @location(3) @interpolate(flat) id:u32
}
@group(0) @binding(0) var<uniform> room:Room;
@group(0) @binding(1) var<storage,read> objects:array<ObjectData>;
@group(1) @binding(0) var paint:texture_2d<f32>;
@group(1) @binding(1) var tiling:sampler;

@vertex fn vertex(@location(0) p:vec3f,@location(1) n:vec3f,@location(2) uv:vec2f,
                  @builtin(instance_index) id:u32)->Surface{
  let o=objects[id];
  let world=o.model*vec4f(p,1.);
  var clip=room.clip*world;
  clip.z=(clip.z+clip.w)*.5;
  return Surface(clip,world.xyz,normalize(o.normal*n),uv*o.paint.xy,id);
}

@fragment fn colour(s:Surface)->@location(0) vec4f{
  let o=objects[s.id];
  let texel=textureSample(paint,tiling,s.uv)*o.colour;
  if(o.paint.w<0.){return texel;}
  let normal=normalize(s.normal);
  let eye=normalize(room.eye.xyz-s.world);
  let metal=o.paint.z;
  let gloss=clamp(2./pow(max(.15,o.paint.w),4.)-2.,1.,512.);
  let diffuse=texel.rgb*(1.-metal)/3.141593;
  let spec=mix(vec3f(.04),texel.rgb,metal)*(gloss+2.)/6.283185;
  var light=mix(room.floorLight.rgb,room.sky.rgb,normal.y*.5+.5)*diffuse;
  for(var i=0;i<4;i++){
    let lamp=room.lamps[i];
    let delta=lamp.centre.xyz-s.world;
    let d=max(.01,dot(delta,delta));
    let attenuation=clamp(1.-pow(d/(lamp.centre.w*lamp.centre.w),2.),0.,1.);
    let dir=normalize(delta);
    let highlight=pow(max(0.,dot(normal,normalize(eye+dir))),gloss);
    light+=(diffuse+spec*highlight)*lamp.colour.rgb*max(dot(normal,dir),0.)*attenuation*attenuation/d;
  }
  return vec4f(light,texel.a);
}
