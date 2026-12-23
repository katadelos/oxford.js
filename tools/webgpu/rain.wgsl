struct RainDrop {
  @builtin(position) clip:vec4f,
  @location(0) edge:vec2f,
  @location(1) opacity:f32,
}

@vertex fn rainVertex(@location(0) seed:vec3f,@builtin(vertex_index) corner:u32)->RainDrop{
  let storm=snowShelter.nearby.y;
  let time=view.weather.w;
  let size=fract(seed.y*17.13);
  let gust=time*1.4+seed.z*.19;
  var velocity=vec3f(1.65,-6.4-4.*size,.64)+storm*vec3f(3.5,-2.6,1.6);
  var p=fract((seed+velocity*time-view.eye.xyz+16.)/32.)*32.-16.;
  p.x+=sin(gust)*(.28+.67*storm);
  velocity.x+=cos(gust)*(.28+.67*storm)*1.4;
  let dist=length(p);
  var opacity=(.15+.32*size)*smoothstep(.65,2.3,dist)*(1.-smoothstep(6.,16.,dist));
  let worldPos=view.eye.xyz+p;
  if(opacity==0.||insideVehicle(worldPos)){
    return RainDrop(vec4f(0.,0.,-1.,1.),vec2f(0.),0.);
  }
  opacity*=snowExposure(worldPos);

  // Project the fall direction in pixels so the perpendicular stays
  // perpendicular on portrait screens and while looking steeply down.
  var clip=view.clip*vec4f(worldPos-view.eye.xyz,1.);
  let speed=view.clip*vec4f(velocity,0.);
  let axis=(speed.xy*clip.w-clip.xy*speed.w)/view.size.xy;
  let side=vec2f(axis.y,-axis.x)/max(length(axis),.001);
  let edge=vec2f(f32(corner&1u)*2.-1.,f32(corner>>1u));
  clip+=speed*edge.y*(.014+.013*size);
  let radius=mix(1.45,.68,smoothstep(2.,12.,dist))*(.72+.38*size);
  let pixel=max(2.*view.size.y,snowShelter.nearby.z);
  let offset=side*edge.x*radius*pixel*abs(clip.w)*view.size.xy/view.size.y;
  return RainDrop(vec4f(clip.xy+offset,clip.zw),edge,opacity);
}

@fragment fn rainFragment(drop:RainDrop)->@location(0) vec4f{
  let e=drop.edge;
  let alpha=(1.-e.x*e.x)*smoothstep(0.,.7,e.y)*(1.-smoothstep(.88,1.,e.y));
  return vec4f(view.skyLight.rgb*1.95+vec3f(.085,.1,.13),drop.opacity*alpha);
}
