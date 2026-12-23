@group(0) @binding(1) var scene:texture_external;
fn distanceAt(p:vec2i)->f32{
  let rgb=textureLoad(scene,bound(p)+vec2i(i32(textureDimensions(history).x),0)).rgb;
  let d=dot(rgb,vec3f(65536.,256.,1.)*(255./16777215.));
  return u.lens.w/(2.*d-1.+u.lens.z);
}
fn rgb(p:vec2i)->vec3f{
  let c=textureLoad(scene,bound(p)).rgb;
  return select(pow((c+.055)/1.055,vec3f(2.4)),c/12.92,c<=vec3f(.04045));
}
