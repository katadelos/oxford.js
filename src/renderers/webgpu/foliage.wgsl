// Preserve the outward normals of both faces of a leaf spray. Its colour
// and shadow use the same coverage test and mip selection.
fn leafSample(uv:vec2f)->vec4f{
  let coord=select(uv,vec2f(uv.x,1.-uv.y),mapping[1].x>0.);
  // Preserve the narrow slots between leaflets when a spray is oblique.
  // Use the same footprint bias for the colour pass and both casters.
  // The last mips average an entire spray below the alpha cut. Keep
  // four samples across it, as in the WebGL colour and shadow passes.
  let dx=dpdx(coord);
  let dy=dpdy(coord);
  let scale=inverseSqrt(max(1.56,16.*max(dot(dx,dx),dot(dy,dy))));
  let pixel=textureSampleGrad(painted,glassSampler,coord,dx*scale,dy*scale);
  if(pixel.a<mapping[1].w){discard;}
  return pixel;
}
@fragment fn leaves(s:Surface)->@location(0) vec4f{
  let leaf=leafSample(s.uv);
  screenDoor(s);
  let delta=view.eye.xyz-s.p;
  let d=length(delta);
  let n=s.n*inverseSqrt(max(1e-8,dot(s.n,s.n)));
  let eye=delta/max(d,.001);
  var light=mix(view.bounce.rgb,view.ambient.rgb,.5+.5*n.y)*skyExposure(n);
  if(d<180.){
    let probe=transportProbe(s.p,n,s.p.y-ground(s.p.xz));
    light=mix(indirectLight(probe,n,light),light,smoothstep(120.,180.,d));
  }
  if(mapping[1].z==2.){
    // Blade atlas stores optical properties separately from coverage.
    // Undo transparent texels mixed into the filtered silhouette.
    let blade=saturate(leaf.rgb/max(leaf.a,.01));
    let face=select(-n,n,dot(n,eye)>0.);
    let underside=max(0.,-face.y);
    let sun=view.sun.xyz;
    let mu=dot(face,sun);
    let beam=sunVisibility(s.p,select(-face,face,mu>0.));
    let forward=pow(saturate(-dot(sun,eye)),4.);
    let scatter=vec3f(1.16,1.04,.59)*(.24+.65*forward)*blade.g*max(0.,-mu)*(1.-view.weather.x);
    let diffuse=vec3f(blade.r*max(0.,mu));
    // The ribs scatter a broad reflection. Intact wax, then water over
    // that wax, narrow the lobe on the upper surface of a folded blade.
    let polish=blade.b*(.64+.36*view.weather.z);
    let gloss=pow(saturate(dot(reflect(-sun,face),eye)),9.+66.*polish);
    let glint=polish*.089*gloss*max(0.,mu);
    let direct=view.direct.rgb*beam;
    let vein=1.-smoothstep(.09,.36,blade.b);
    // The duller lower surface reflects less sky. Keep the warm vein
    // separate from the reflected highlight on the upper cuticle.
    var pigment=s.tint*mix(vec3f(1.),vec3f(1.49,1.23,1.09),vein)*(1.-.11*view.weather.z);
    if(view.weather.x>0.){pigment=snowCover(pigment,s.p,n,vec2f(0.),10.,leaf.a);}
    let reflected=mix(vec3f(1.),vec3f(.83,.86,1.09),underside);
    let colour=pigment*(reflected*(light*(.59*blade.r+.14*blade.g)+direct*diffuse)+direct*scatter)
      +direct*glint*(1.-.75*underside);
    let lit=nightLighting(s.p,face,eye,pigment,colour,10.,0.,1.);
    return vec4f(aerialLight(s.p,lit),1.);
  }
  // The radial crown normal interpolates across a spray. Blend its
  // two sides through edge-on views so a slow pan cannot flip a cluster.
  var tint=s.tint*leaf.rgb*(1.-.11*view.weather.z);
  if(view.weather.x>0.){tint=snowCover(tint,s.p,n,vec2f(0.),10.,leaf.a);}
  let shell=select(1.,s.room.x,s.kind.x==42.);
  let top=select(1.,s.room.y,s.kind.x==42.);
  let escape=.62+.23*shell+.15*top;
  let thin=1.-smoothstep(.42,.96,leaf.a);
  let edge=thin*(1.-smoothstep(42.,94.,d));
  // Downward-facing groups receive some diffuse transmission through
  // their upper leaves, even where the sun is behind a neighbouring roof.
  light+=view.ambient.rgb*max(0.,-n.y)*(.045+.095*shell);
  light*=mix(vec3f(.89,.98,1.04),vec3f(1.),shell)*escape;
  let side=2.*smoothstep(-.19,.19,dot(n,eye))-1.;
  let sun=dot(n,view.sun.xyz);
  let facing=side*sun;
  let diffuse=max(0.,.91*facing+.09);
  if(diffuse>0.||d<115.){
    let back=max(0.,-facing)*(1.-smoothstep(65.,115.,d))*(1.-view.weather.x);
    let forward=saturate(dot(-eye,view.sun.xyz));
    let scatter=(.21+.6*forward*forward*forward*forward)*(1.+.27*edge);
    // Short paths near the crown silhouette transmit warmer sunlight.
    let transmission=mix(vec3f(.58,.78,.45),vec3f(1.08,1.04,.63),shell)*back*scatter;
    let beam=sunVisibility(s.p,select(-n,n,sun>0.));
    // The pale crest of each blade catches a small waxy glint.
    let gloss=pow(saturate(dot(reflect(-view.sun.xyz,n),eye)),15.)*diffuse;
    let shine=gloss*(.044+.13*edge)*smoothstep(.52,.91,leaf.g);
    light+=view.direct.rgb*(diffuse+transmission+shine)*beam*escape;
  }
  let lit=nightLighting(s.p,n,eye,tint,tint*light,10.,0.,1.);
  return vec4f(aerialLight(s.p,lit),1.);
}

struct LeafCaster { @builtin(position) clip:vec4f, @location(0) uv:vec2f }
// Keep the silhouette coherent at shadow refresh, including the twig motion.
fn leafWorld(v:Vertex)->vec3f{
  let p=world(v,v.p);
  if(v.flags.x==42.){return p+sway(v);}
  return p;
}
@vertex fn leafClose(v:Vertex)->LeafCaster{
  return LeafCaster(view.light*vec4f(leafWorld(v),1.),v.uv);
}
@vertex fn leafWide(v:Vertex)->LeafCaster{
  return LeafCaster(view.town*vec4f(leafWorld(v),1.),v.uv);
}
@vertex fn archiveLeafClose(a:ArchivedVertex,@builtin(instance_index) id:u32)->LeafCaster{
  return LeafCaster(view.light*vec4f(leafWorld(unpackArchive(a,id)),1.),a.uv);
}
@vertex fn archiveLeafWide(a:ArchivedVertex,@builtin(instance_index) id:u32)->LeafCaster{
  return LeafCaster(view.town*vec4f(leafWorld(unpackArchive(a,id)),1.),a.uv);
}
@fragment fn leafDepth(s:LeafCaster){
  leafSample(s.uv);
}

fn sway(v:Vertex)->vec3f{
  let root=vec2f(v.x.w,v.z.w);
  let delta=root-view.eye.xz;
  let d2=dot(delta,delta);
  if(d2>640000.){return vec3f(0.);}
  let strength=1.+.55*view.weather.z-.28*view.weather.x+view.direct.w*(.45+.24*sin(.93*view.weather.w));
  // A nettle's paired leaves flutter independently but both axils must
  // stay on the same moving stem. Phase and flexibility belong to the
  // source shoot. The displacement vanishes at soil level.
  if(v.flags.x==42.&&v.joints.w==3u){
    let phase=6.283185*f32(v.joints.x)/255.;
    let tip=max(0.,v.p.y);
    let p=world(v,v.p);
    let t=view.weather.w;
    let gust=.38+.64*sin(dot(root,vec2f(.121,.054))-.87*t)+.41*sin(dot(root,vec2f(.067,.092))-.53*t);
    let ripple=sin(dot(p.xz,vec2f(.53,.38))-1.9*t+.29*sin(phase));
    let flex=length(v.y.xyz)*tip*tip*strength;
    let bow=.081*gust+.057*ripple;
    let roll=.029*f32(v.joints.y)/255.*sin(dot(p,vec3f(1.73,.81,-.92))+phase-5.7*t);
    return vec3f(.91*bow,roll,.41*bow)*flex;
  }
  // A resolved blade is instanced along a shoot. Bend the lamina about
  // its own petiole, without moving its attachment off the timber.
  if(v.flags.x==42.&&v.joints.w==2u){
    let basis=mat3x3f(v.x.xyz,v.y.xyz,v.z.xyz);
    let arm=basis*((vec3f(v.joints.xyz)-128.)/256.);
    let joint=vec3f(v.x.w,v.y.w,v.z.w)+basis*v.p-arm;
    let roll=sin(dot(joint,vec3f(1.73,.81,-.92))-5.7*view.weather.w);
    let breeze=sin(dot(joint.xz,vec2f(.53,.38))+.39*joint.y-1.9*view.weather.w);
    return cross(vec3f(-.41,0.,.91),arm)*((.108*roll+.075*breeze)*strength);
  }
  let h=length(v.y.xyz);
  let t=view.weather.w-.035*h;
  let gust=.38+.64*sin(dot(root,vec2f(.121,.054))-.87*t)+.41*sin(dot(root,vec2f(.067,.092))-.53*t);
  let spray=v.flags.x==42.&&v.joints.w==1u;
  let offset=select(vec3f(0.),(vec3f(v.joints.xyz)-128.)/256.,spray);
  let local=v.p-offset;
  let flex=saturate((local.y-.095)/.905);
  let wind=vec3f(.91,0.,.41);
  var motion=wind*(h*.014*flex*flex*gust);
  // Match the branch wave and flexible leaf tips in landscape/wind.js.
  // A twig's centre follows its bough. The corners rotate about it.
  if(d2<32400.){
    let basis=mat3x3f(v.x.xyz,v.y.xyz,v.z.xyz);
    let twig=vec3f(v.x.w,v.y.w,v.z.w)+basis*local;
    let bend=(1.-smoothstep(1600.,32400.,d2))*min(1.,length(local.xz)*4.2)*min(1.,h*.12)*smoothstep(.03,.33,local.y);
    let wave=sin(dot(twig,vec3f(.53,.39,.38))-1.9*view.weather.w);
    motion+=(wind*.089+vec3f(0.,.039,0.))*bend*wave;
    if(spray){
      let arm=basis*offset;
      let flutter=sin(dot(twig,vec3f(1.73,.81,-.92))-5.7*view.weather.w);
      let twist=vec3f(-wind.z,0.,wind.x)*(.045*flutter+.022*wave)+wind*(.051*wave);
      motion+=cross(twist,arm)*bend;
      motion.y+=.031*length(arm)*bend*sin(dot(twig.xz+arm.xz,vec2f(3.1,1.7))-7.2*view.weather.w);
    }
  }
  return motion*(strength*(1.-smoothstep(90000.,640000.,d2)));
}
