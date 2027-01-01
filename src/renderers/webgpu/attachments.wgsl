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
@group(0) @binding(10) var velocityField:texture_2d<f32>;
@group(0) @binding(11) var<storage,read_write> reflectedView:array<vec2u>;
fn resolvePoint(pos:vec4f,p:vec2i,q:vec3f)->vec4f{
  let fresh=contactLight(p,q);
  if(u.weight==0.){return fresh;}
  let velocity=textureLoad(velocityField,p,0).xy;
  if(any(velocity!=vec2f(0.))){
    let previous=(pos.xy+velocity-u.jitter.xy)*u.pixel;
    if(any(abs(previous-.5)>=vec2f(.5))){return fresh;}
    return blendHistory(pos.xy,fresh,previous,u.weight,true,0.,0.);
  }
  let clip=u.reproject*vec4f(q,1.);
  if(clip.w<=0.||any(abs(clip.xy)>=clip.ww)){return fresh;}
  let uv=.5+vec2f(.5,-.5)*clip.xy/clip.w;
  // Compare against the depth paired with history, in the old lens.
  // A newly uncovered wall must not retain a passing cab's colour or AO.
  let previous=textureLoad(priorDepth,bound(vec2i(uv/u.pixel+u.jitter.xy)),0);
  let expected=clip.z/clip.w;
  let tolerance=max(1e-9,max(.012,3.*u.pixel.y)*expected);
  let mismatch=smoothstep(tolerance,tolerance*4.,abs(previous-expected));
  // How far apart would the two depths move on the display? A small
  // step can uncover a doorway but barely separate a bar from its glass.
  // Rotation cancels. The last projection column holds translation.
  let translation=u.reproject[3];
  let shift=.5*length((translation.xy-clip.xy/clip.w*translation.w)/u.pixel);
  let separation=shift*max(abs(previous-expected),.04*expected)/u.lens.w;
  let agreement=1.-smoothstep(.15,1.,separation);
  // Depth rejection alone cannot catch moving highlights or rain on glass.
  // Reuse the history tap in blendHistory for those radiance changes.
  return blendHistory(pos.xy,fresh,uv,u.weight,true,mismatch,agreement);
}

// One paired sample per 2 x 2 block. Keep the depth from the very same
// pixel as the radiance, including silhouettes, feet and moving wheels.
// No readback, extra draw or change to the full-resolution TAA history.
@fragment fn resolveHDR(@builtin(position) pos:vec4f)->@location(0) vec4f{
  let p=vec2i(pos.xy);
  let q=point(p);
  let colour=resolvePoint(pos,p,q);
  if(((p.x|p.y)&1)==0){
    let row=(i32(textureDimensions(depth).x)+1)/2;
    let rgb=min(vec3f(64.),colour.rgb*(1.-colour.a));
    reflectedView[p.x/2+row*(p.y/2)]=vec2u(pack2x16float(rgb.rg),pack2x16float(vec2f(rgb.b,min(65504.,-q.z))));
  }
  return colour;
}
