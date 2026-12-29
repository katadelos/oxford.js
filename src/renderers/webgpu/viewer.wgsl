struct Params {
  reproject:mat4x4f,
  lens:vec4f,
  pixel:vec2f,phase:f32,weight:f32,
  horizon:vec3f,samples:f32,
  cloud:f32,haze:f32,dusk:f32,precipitation:f32,
  camera:vec4f,
  // Prior minus current raster offset, then current offset, in pixels.
  jitter:vec4f
}
@group(0) @binding(0) var<uniform> u:Params;
@group(0) @binding(2) var history:texture_2d<f32>;
@group(0) @binding(3) var linearSampler:sampler;

@vertex fn screen(@builtin(vertex_index) id:u32)->@builtin(position) vec4f{
  return vec4f(vec2f(f32((id<<1u)&2u),f32(id&2u))*2.-1.,0.,1.);
}
fn bound(p:vec2i)->vec2i{
  return clamp(p,vec2i(0),vec2i(textureDimensions(history))-1);
}
// Textures have a top-left origin. The GL projection and jitter use Y up.
fn point(p:vec2i)->vec3f{
  let uv=(vec2f(p)+.5)*u.pixel;
  return vec3f((2.*uv-1.)*vec2f(1.,-1.)*u.lens.xy,-1.)*distanceAt(p);
}
// Reuse both sides of each normal derivative. The side that was too
// steep to use as a tangent may be a caster touching this surface.
fn contact(n:vec3f,delta:vec3f,metres:f32)->f32{
  let d=length(delta);
  let angle=dot(n,delta)/max(d,.0001);
  return smoothstep(.14,.85,angle)*(1.-smoothstep(.04,.20,d))*saturate(.04/metres);
}
fn contactLight(p:vec2i,q:vec3f)->vec4f{
  let colour=rgb(p);
  if(-q.z>420.){return vec4f(colour,0.);}
  let left=point(p-vec2i(1,0))-q;
  let right=point(p+vec2i(1,0))-q;
  let down=point(p+vec2i(0,1))-q;
  let up=point(p-vec2i(0,1))-q;
  let useLeft=abs(left.z)<abs(right.z);
  let useDown=abs(down.z)<abs(up.z);
  let axis=cross(select(right,-left,useLeft),select(up,-down,useDown));
  let n=axis*inverseSqrt(max(dot(axis,axis),1e-24));
  let metres=-2.*u.lens.y*u.pixel.y*q.z;
  let tight=contact(n,select(left,right,useLeft),metres)+contact(n,select(down,up,useDown),metres);
  // Keep the short-range contact footprint in metres near a counter.
  let radius=min(.64-.012*q.z,clamp(.22,metres*56.,metres*140.));
  let frag=vec2f(f32(p.x)+.5,f32(textureDimensions(history).y)-f32(p.y)-.5);
  let seed=fract(u.phase+52.982*fract(dot(frag,vec2f(.06711,.00584))));
  var dir=vec2f(cos(seed*6.283),sin(seed*6.283));
  var sum=0.;
  var returned=vec3f(0.);
  for(var i=0;i<i32(u.samples);i++){
    let t=(f32(i)+seed)/u.samples;
    let offset=vec2i(round(dir*(1.5+t*t*radius/metres)))*vec2i(1,-1);
    let v=point(p+offset)-q;
    let d=length(v);
    let cosine=(dot(n,v)-.08*metres)/max(d,.0001);
    let block=max(0.,cosine-.08)*(1.-smoothstep(.18*radius,radius,d));
    let close=1.-smoothstep(.027,.14,d);
    sum+=block*(1.+.62*close);
    // A close occluder returns a fraction of its outgoing radiance.
    // Use the current linear scene only. A flash or white glint cannot
    // feed back through history or light the far side of a silhouette.
    if(block>.025&&d<.82){
      let source=rgb(p+offset);
      let peak=max(source.r,max(source.g,source.b));
      returned+=block*source*(1.-smoothstep(.32,.82,d))/max(1.,1.5*peak);
    }
    dir=mat2x2f(-.73737,.67549,-.67549,-.73737)*dir;
  }
  let obscured=sum*(3.05/u.samples)+.26*tight;
  let loss=min(.69,obscured/(1.+.54*obscured))*(1.-smoothstep(155.,420.,-q.z));
  let diffuse=1.-smoothstep(.24,.80,max(colour.r,max(colour.g,colour.b)));
  // Estimate the receiving tint separately from its illumination. A
  // dark return can still pick up colour from a sunlit neighbouring face.
  let light=dot(colour,vec3f(.2126,.7152,.0722));
  let tint=min(vec3f(.78),colour*inverseSqrt(max(.032,2.*light)));
  let fill=returned*(1.18/u.samples)*diffuse*tint;
  return vec4f(colour+fill,loss*(.45+.55*diffuse));
}
@fragment fn accumulate(@builtin(position) pos:vec4f)->@location(0) vec4f{
  let p=vec2i(pos.xy);
  let q=point(p);
  let fresh=contactLight(p,q);
  let clip=u.reproject*vec4f(q,1.);
  if(u.weight==0.||clip.w<=0.||any(abs(clip.xy)>clip.ww)){return fresh;}
  let uv=.5+vec2f(.5,-.5)*clip.xy/clip.w;
  return blendHistory(pos.xy,fresh,uv,u.weight,false,0.,false);
}
fn blendHistory(pos:vec2f,fresh:vec4f,uv:vec2f,trust:f32,spatial:bool,mismatch:f32,tracked:bool)->vec4f{
  let p=vec2i(pos);
  let a=rgb(p+vec2i(1,0));
  let b=rgb(p-vec2i(1,0));
  let c=rgb(p+vec2i(0,1));
  let d=rgb(p-vec2i(0,1));
  let lo=min(fresh.rgb,min(min(a,b),min(c,d)));
  let hi=max(fresh.rgb,max(max(a,b),max(c,d)));
  let sampleColour=textureSampleLevel(history,linearSampler,uv,0.);
  // Preserve hue when clipping HDR history. Reject the stale contact
  // shadow too when a coloured highlight leaves a uniform surface.
  let centre=.5*(lo+hi);
  let delta=sampleColour.rgb-centre;
  let outside=abs(delta)/(.5*(hi-lo)+.001);
  let excess=max(outside.r,max(outside.g,outside.b));
  let old=vec4f(centre+delta/max(1.,excess),clamp(sampleColour.a,fresh.a-.25,fresh.a+.25));
  let reject=smoothstep(1.2,3.,excess)*smoothstep(.02,.15,length(delta));
  let motion=length(uv/u.pixel-pos);
  let difference=abs(fresh.rgb-old.rgb);
  let contrast=max(max(difference.r,difference.g),difference.b)/(.14+max(max(fresh.r,fresh.g),fresh.b));
  var stable=0.;
  let flash=max(0.,fresh.g-max(max(a.g,b.g),max(c.g,d.g)));
  // Smooth diagonal steps along the edge using the neighbourhood
  // already fetched for history clipping. Give one-pixel details a small
  // amount of coverage across the normal without blurring flat gradients.
  var current=fresh;
  if(spatial){
    let luma=vec3f(.2126,.7152,.0722);
    let slope=abs(vec2f(dot(a-b,luma),dot(c-d,luma)));
    let peak=max(slope.x,slope.y);
    let diagonal=min(slope.x,slope.y)/max(peak,.0001);
    let along=select(a+b,c+d,slope.x>slope.y);
    let span=dot(hi-lo,luma);
    let edge=smoothstep(.02,.10,span);
    let neighbours=.25*(a+b+c+d);
    let coverage=saturate(abs(dot(neighbours-fresh.rgb,luma))/max(span,.0001));
    let line=mix(fresh.rgb,.5*along,.48*edge*diagonal);
    // A thin bar has the same background on both sides. Preserve its
    // integrated coverage even if the centre sample crosses the edge.
    let pair=abs(vec2f(dot(.5*(a+b)-fresh.rgb,luma),dot(.5*(c+d)-fresh.rgb,luma)));
    let thin=smoothstep(.28,.85,max(pair.x,pair.y)/max(span,.0001));
    let across=select(a+b,c+d,pair.y>pair.x);
    let smoothLine=mix(line,neighbours,edge*.40*coverage);
    current=vec4f(mix(smoothLine,.5*across,.27*edge*thin),fresh.a);
    // Alternating coverage of a wire or railing is signal. With a
    // stationary eye, average the actual samples instead of widening it.
    let pivot=abs(u.reproject[3].w)+length(u.reproject[3].xy);
    stable=select(edge*(1.-smoothstep(.0001,.008,pivot)),0.,tracked);
    current=mix(current,fresh,max(stable,.75*trust*(1.-mismatch)));
  }
  let reactive=smoothstep(.24,.88,contrast)*.68;
  let moving=1.-.28*smoothstep(.25,4.,motion)-.22*smoothstep(4.,42.,motion);
  let keep=trust*(1.-reject)*(1.-mismatch*(1.-.75*stable))*mix((1.-reactive)*moving,.94,stable);
  return mix(current,old,keep*(1.-.85*u.precipitation*smoothstep(.035,.18,flash)));
}
@fragment fn composite(@builtin(position) pos:vec4f)->@location(0) vec4f{
  return vec4f(illuminate(vec2i(pos.xy)),1.);
}
fn illuminate(p:vec2i)->vec3f{
  let centre=textureLoad(history,p,0);
  var c=centre.rgb;
  let z=distanceAt(p);
  if(z<420.){
    // A foreground tray should not blur the shadow just below its edge.
    var sum=2.*centre.a;
    var weight=2.;
    let scale=1./(.008+4.*u.pixel.y*u.lens.y*z);
    for(var j=-1;j<=1;j++){for(var i=-1;i<=1;i++){
      if(i==0&&j==0){continue;}
      let tap=bound(p+vec2i(i,j));
      let dz=(distanceAt(tap)-z)*scale;
      let w=1./(1.+dz*dz);
      sum+=textureLoad(history,tap,0).a*w;
      weight+=w;
    }}
    c*=1.-sum/weight;
  }
  if(z>20000.&&u.cloud>.2&&u.cloud<.55){
    var weight=1.;
    for(var j=-1;j<=1;j+=2){for(var i=-1;i<=1;i+=2){
      let tap=bound(p+vec2i(i,j));
      if(distanceAt(tap)>20000.){
        c+=textureLoad(history,tap,0).rgb;
        weight+=1.;
      }
    }}
    c/=weight;
  }
  return c;
}
