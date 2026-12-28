@group(0) @binding(1) var scene:texture_2d<f32>;
@group(0) @binding(4) var depth:texture_depth_2d;
fn distanceAt(p:vec2i)->f32{
  return u.lens.w/(textureLoad(depth,bound(p),0)+u.lens.z);
}
// Discard invalid radiance before a filtered history or bloom tap can
// spread it to neighbours. Non-negative finite floats sort below +inf
// as unsigned bits, including on drivers that optimise away NaN tests.
fn sceneLight(p:vec2i)->vec3f{
  let c=textureLoad(scene,p,0).rgb;
  return select(vec3f(0.),c,bitcast<vec3u>(c)<vec3u(0x7f800000u));
}
fn rgb(p:vec2i)->vec3f{return sceneLight(bound(p));}

@group(0) @binding(5) var priorDepth:texture_depth_2d;
@fragment fn resolveHDR(@builtin(position) pos:vec4f)->@location(0) vec4f{
  let p=vec2i(pos.xy);
  let q=point(p);
  let fresh=contactLight(p,q);
  let clip=u.reproject*vec4f(q,1.);
  if(u.weight==0.||clip.w<=0.||any(abs(clip.xy)>=clip.ww)){return fresh;}
  let uv=.5+vec2f(.5,-.5)*clip.xy/clip.w;
  // Compare against the depth paired with history, in the old lens.
  // A newly uncovered wall must not retain a passing cab's colour or AO.
  let previous=textureLoad(priorDepth,bound(vec2i(uv/u.pixel)),0);
  let expected=clip.z/clip.w;
  let tolerance=max(1e-9,max(.012,3.*u.pixel.y)*expected);
  let mismatch=smoothstep(tolerance,tolerance*4.,abs(previous-expected));
  // Depth rejection alone cannot catch moving highlights or rain on glass.
  // Reuse the history tap in blendHistory for those radiance changes.
  return blendHistory(pos.xy,fresh,uv,u.weight,true,mismatch);
}
