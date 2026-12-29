// Snow uses the vertical projection that the city prepares in diffuse
// weather. Its roof depth also shields people and flakes under an arcade.
fn snowExposure(world:vec3f)->f32{
  let overhead=view.light*vec4f(world,1.);
  if(any(abs(overhead.xy)>vec2f(1.))){return 1.;}
  let uv=overhead.xy*vec2f(.5,-.5)+.5;
  let size=textureDimensions(street,0);
  let pixel=min(vec2u(uv*vec2f(size)),size-1u);
  let roof=textureLoad(street,vec2i(pixel),0);
  return 1.-smoothstep(.0002,.0008,overhead.z-roof);
}
fn snowGrain(p:vec2f)->f32{
  var h=fract(p.xyx*vec3f(.1031,.103,.0973));
  h+=vec3f(dot(h,h.yzx+33.33));
  return fract((h.x+h.y)*h.z);
}
fn snowMottle(p:vec2f)->f32{
  let a=floor(p);
  let b=smoothstep(vec2f(0.),vec2f(1.),fract(p));
  return mix(mix(snowGrain(a),snowGrain(a+vec2f(1.,0.)),b.x),
    mix(snowGrain(a+vec2f(0.,1.)),snowGrain(a+1.),b.x),b.y);
}
fn snowCover(tint:vec3f,p:vec3f,n:vec3f,lane:vec2f,kind:f32,opacity:f32)->vec3f{
  if(kind==10.){
    let dust=smoothstep(.05,.96,n.y)*smoothstep(.24,.86,opacity);
    return mix(tint,vec3f(.59,.69,.8),dust*view.weather.x);
  }
  if(kind==11.||kind==17.||n.y<=.35){return tint;}
  let exposed=snowExposure(p+.027*n);
  if(exposed==0.){return tint;}
  let drift=.65*snowMottle(p.xz*.64)+.35*snowMottle(p.xz*5.);
  var cover=smoothstep(.4,.78,n.y+.28*(drift-.5))*exposed;
  if(kind==9.){
    cover*=1.-smoothstep(.10,.23,lane.x)*(.24+.45*lane.y+.25*smoothstep(.45,.8,drift));
  }
  let powder=vec3f(.79,.86,.94)*(.86+.14*drift);
  return mix(tint,powder,.94*cover*view.weather.x);
}

struct SnowShelter {
  cab:vec4f,
  nearby:vec4f,
  trains:array<mat4x4f,5>,
  lamps:array<vec4f,4>,
}
@group(0) @binding(25) var<uniform> snowShelter:SnowShelter;

fn insideVehicle(world:vec3f)->bool{
  let cab=snowShelter.cab;
  let d=world-cab.xyz;
  if(d.y>0.&&d.y<2.31){
    let s=sin(cab.w);
    let c=cos(cab.w);
    if(abs(s*d.x+c*d.z-.13)<.72&&abs(c*d.x-s*d.z)<.69){return true;}
  }
  if(snowShelter.nearby.x>0.){
    for(var i=0u;i<5u;i++){
      let p=snowShelter.trains[i]*vec4f(world,1.);
      if(abs(p.x)<1.36){
        if(i<3u&&abs(p.z)<8.49&&p.y<3.74){return true;}
        if(i>=3u&&abs(p.z+2.72)<1.54&&p.y<3.94){return true;}
      }
    }
  }
  return false;
}
struct Flake {
  @builtin(position) clip:vec4f,
  @location(0) tint:vec4f,
  @location(1) corner:vec2f,
}
@vertex fn snowVertex(@location(0) seed:vec3f,@builtin(vertex_index) i:u32)->Flake{
  let size=fract(dot(seed,vec3f(17.7,8.3,5.2)));
  let time=view.weather.w;
  let phase=seed.z*74.+time*(1.1+seed.x);
  let drift=vec3f(.55+.22*seed.y,-.62-.78*size,.23)*time+
    vec3f(.38*sin(phase),.09*cos(phase),.24*cos(phase*.83));
  let p=fract(seed+(drift-view.eye.xyz+16.)/32.)*32.-16.;
  let world=view.eye.xyz+p;
  var clip=view.clip*vec4f(world-view.eye.xyz,1.);
  let dist=length(p);
  if(dist>=16.||dist<=.45||any(abs(clip.xy)>clip.w*(1.+14.*view.size.xy))||insideVehicle(world)){
    return Flake(vec4f(0.,0.,2.,1.),vec4f(0.),vec2f(0.));
  }
  let fade=smoothstep(.45,1.55,dist)*(1.-smoothstep(8.,16.,dist))*snowExposure(world);
  var glow=0.;
  for(var j=0u;j<4u;j++){
    let lamp=snowShelter.lamps[j];
    let delta=world-lamp.xyz;
    glow+=lamp.w/(1.+dot(delta,delta));
  }
  let tint=mix(vec3f(1.),vec3f(.19,.25,.36),view.weather.y)+vec3f(2.,1.,.3)*glow;
  let alpha=fade*(.58+.36*size)*(.9+.1*sin(phase*2.));
  let diameter=clamp((.016+.031*size)/(view.size.z*max(1.,dist)),1.7,12.);
  let corner=vec2f(f32(i&1u),f32(i>>1u))-.5;
  clip=vec4f(clip.xy+2.*corner*diameter*view.size.xy*clip.w,clip.zw);
  return Flake(clip,vec4f(tint,alpha),corner);
}
@fragment fn snowFragment(flake:Flake)->@location(0) vec4f{
  return vec4f(flake.tint.rgb,flake.tint.a*(1.-smoothstep(.09,.5,length(flake.corner))));
}
