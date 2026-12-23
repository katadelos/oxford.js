// Preserve the outward normals of both faces of a leaf spray. Its colour
// and shadow use the same coverage test and mip selection.
fn leafSample(uv:vec2f)->vec4f{
  let coord=select(uv,vec2f(uv.x,1.-uv.y),mapping[1].x>0.);
  let pixel=textureSample(painted,glassSampler,coord);
  if(pixel.a<mapping[1].w){discard;}
  return pixel;
}
@fragment fn leaves(s:Surface)->@location(0) vec4f{
  let leaf=leafSample(s.uv);
  let delta=view.eye.xyz-s.p;
  let d=length(delta);
  let n=normalize(s.n);
  var tint=s.tint*leaf.rgb;
  if(view.weather.x>0.){tint=snowCover(tint,s.p,n,vec2f(0.),10.,leaf.a);}
  var light=mix(view.bounce.rgb,view.ambient.rgb,.5+.5*n.y)*skyExposure(n);
  if(d<180.){light=mix(indirectLight(transportProbe(s.p,n),n,light),light,smoothstep(120.,180.,d));}
  // Face the leaf towards the viewer before testing transmission. The
  // resting normal still controls sky exposure and snow on both sides.
  let front=select(-n,n,dot(n,delta)>=0.);
  let sun=dot(front,view.sun.xyz);
  if(sun>0.||d<95.){
    let back=max(0.,-sun)*(1.-smoothstep(65.,95.,d))*(1.-view.weather.x);
    let thin=1.-smoothstep(.42,.96,leaf.a);
    let scatter=(.22+.48*pow(max(0.,dot(-delta/d,view.sun.xyz)),4.))*(1.+.32*thin);
    let transmission=vec3f(.84,1.,.46)*back*scatter;
    light+=view.direct.rgb*(max(0.,sun)+transmission)*sunVisibility(s.p,select(-front,front,sun>0.));
  }
  let lit=nightLighting(s.p,n,delta/d,tint,tint*light,10.,0.,vec3f(0.,0.,1.));
  return vec4f(aerialLight(s.p,lit),1.);
}

struct LeafCaster { @builtin(position) clip:vec4f, @location(0) uv:vec2f }
@vertex fn leafClose(v:Vertex)->LeafCaster{
  return LeafCaster(view.light*vec4f(world(v,v.p),1.),v.uv);
}
@vertex fn leafWide(v:Vertex)->LeafCaster{
  return LeafCaster(view.town*vec4f(world(v,v.p),1.),v.uv);
}
@vertex fn archiveLeafClose(a:ArchivedVertex,@builtin(instance_index) id:u32)->LeafCaster{
  return LeafCaster(view.light*vec4f(world(unpackArchive(a,id),a.p),1.),a.uv);
}
@vertex fn archiveLeafWide(a:ArchivedVertex,@builtin(instance_index) id:u32)->LeafCaster{
  return LeafCaster(view.town*vec4f(world(unpackArchive(a,id),a.p),1.),a.uv);
}
@fragment fn leafDepth(s:LeafCaster){
  leafSample(s.uv);
}

fn sway(v:Vertex)->vec3f{
  let root=vec2f(v.x.w,v.z.w);
  let delta=root-view.eye.xz;
  let d2=dot(delta,delta);
  if(d2>640000.){return vec3f(0.);}
  let h=length(v.y.xyz);
  let t=view.weather.w-.035*h;
  let gust=.38+.64*sin(dot(root,vec2f(.121,.054))-.87*t)+.41*sin(dot(root,vec2f(.067,.092))-.53*t);
  let flex=saturate((v.p.y-.095)/.905);
  let strength=1.+.55*view.weather.z-.28*view.weather.x+view.direct.w*(.45+.24*sin(.93*t));
  return vec3f(.91,0.,.41)*(h*.021*flex*flex*gust*strength*(1.-smoothstep(90000.,640000.,d2)));
}
