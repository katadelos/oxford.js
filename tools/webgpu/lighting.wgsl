
@group(0) @binding(20) var<storage,read> lamps:array<vec4f>;
@group(0) @binding(21) var<storage,read> exposure:array<vec4f,2>;

// Use the production weather field for both the visible cloud base and
// its projected shadows. The other two components store its gradient.
fn billow(p:vec2f)->vec3f{
  let east=0x27d4eb2du;
  let south=0x165667b1u;
  let i=vec2u(vec2i(floor(p)));
  var h=i.x*east+i.y*south+vec4u(0u,east,south,east+south);
  h=(h^(h>>vec4u(16u)))*0x85ebca6bu;
  let v=vec4f(h^(h>>vec4u(13u)))*(1./4294967296.);
  let f=fract(p);
  let u=f*f*(3.-2.*f);
  let slope=v.yz-v.xx;
  let k=v.x-v.y-v.z+v.w;
  return vec3f(v.x+dot(slope,u)+k*u.x*u.y,6.*f*(1.-f)*(slope+k*u.yx));
}
fn cloudBase(start:vec3f,dir:vec3f,t:f32)->vec2f{
  let path=max(140.,850.-start.y)*inverseSqrt(.014+dir.y*dir.y);
  return (start.xz+dir.xz*path)*.0028+vec2f(5.2,13.8)-t*vec2f(.009,.003);
}
fn bank(p:vec2f)->f32{
  let a=billow(p);
  let turn=mat2x2f(.8,.6,-.6,.8);
  return .66*a.x+.34*billow(turn*(p*2.13+.15*a.yz)).x;
}
fn skyExposure(n:vec3f)->f32{
  let vault=.81+.19*n.y-.48*max(-n.y,0.)+.39*dot(n.xz,exposure[0].xy);
  return mix(clamp(vault,.19,1.24),1.,view.skyLight.w);
}

fn shadowBorder(p:vec3f)->f32{
  let d=abs(vec3f(p.xy,2.*p.z-1.));
  return smoothstep(.76,.985,max(max(d.x,d.y),d.z));
}
fn penumbra(near:vec3f,p:vec3f)->f32{
  let uv=near.xy*vec2f(.5,-.5)+.5;
  let size=vec2f(textureDimensions(street));
  let pixel=uv*size;
  let gap=near.z-min(
    min(textureLoad(street,vec2i(pixel+vec2f(-1.65,-1.65)),0),
        textureLoad(street,vec2i(pixel+vec2f( 1.65,-1.65)),0)),
    min(textureLoad(street,vec2i(pixel+vec2f(-1.65, 1.65)),0),
        textureLoad(street,vec2i(pixel+vec2f( 1.65, 1.65)),0)));
  let radius=exposure[1].x*(.74+1.9*smoothstep(.001,.055,gap));
  let clip=view.clip*vec4f(p-view.eye.xyz,1.);
  let screenXY=(clip.xy/clip.w*vec2f(.5,-.5)+.5)/view.size.xy;
  let angle=6.283*fract(52.982*fract(dot(screenXY,vec2f(.06711,.00584))));
  let dir=vec2f(cos(angle),sin(angle))*radius/size;
  let rotation=mat2x2f(dir,vec2f(-dir.y,dir.x));
  let reference=near.z+exposure[1].z;
  var total=0.;
  total+=textureSampleCompareLevel(street,compare,uv+rotation*vec2f(0.1767766953,0.0000000000),reference);
  total+=textureSampleCompareLevel(street,compare,uv+rotation*vec2f(-0.2257725315,0.2068257283),reference);
  total+=textureSampleCompareLevel(street,compare,uv+rotation*vec2f(0.0345588632,-0.3937716061),reference);
  total+=textureSampleCompareLevel(street,compare,uv+rotation*vec2f(0.2845706709,0.3711742962),reference);
  total+=textureSampleCompareLevel(street,compare,uv+rotation*vec2f(-0.5222241399,-0.0923761972),reference);
  total+=textureSampleCompareLevel(street,compare,uv+rotation*vec2f(0.4946984799,-0.3146832923),reference);
  total+=textureSampleCompareLevel(street,compare,uv+rotation*vec2f(-0.1654701512,0.6155263544),reference);
  total+=textureSampleCompareLevel(street,compare,uv+rotation*vec2f(-0.3155587101,-0.6075992306),reference);
  total+=textureSampleCompareLevel(street,compare,uv+rotation*vec2f(0.6846436541,0.2500368158),reference);
  total+=textureSampleCompareLevel(street,compare,uv+rotation*vec2f(-0.7122626946,0.2940043725),reference);
  total+=textureSampleCompareLevel(street,compare,uv+rotation*vec2f(0.3433638093,-0.7337298846),reference);
  total+=textureSampleCompareLevel(street,compare,uv+rotation*vec2f(0.2537233208,0.8089403036),reference);
  total+=textureSampleCompareLevel(street,compare,uv+rotation*vec2f(-0.7647464753,-0.4431981645),reference);
  total+=textureSampleCompareLevel(street,compare,uv+rotation*vec2f(0.8971438131,-0.1972226319),reference);
  total+=textureSampleCompareLevel(street,compare,uv+rotation*vec2f(-0.5475223508,0.7787716120),reference);
  total+=textureSampleCompareLevel(street,compare,uv+rotation*vec2f(-0.1264736925,-0.9761007484),reference);
  return total/16.;
}
fn sunVisibility(p:vec3f,n:vec3f)->f32{
  let near=(view.light*vec4f(p+exposure[1].y*n,1.)).xyz;
  let blend=shadowBorder(near);
  var local=1.;
  var wide=1.;
  if(blend<1.){
    local=penumbra(near,p);
  }
  if(blend>0.&&view.grid.w>0.){
    let far=(view.town*vec4f(p+.18*n,1.)).xyz;
    let fade=shadowBorder(far);
    if(fade<1.){
      let uv=far.xy*vec2f(.5,-.5)+.5;
      let stepUV=vec2f(.55)/vec2f(textureDimensions(district));
      let z=far.z-.00021;
      let shadow=textureSampleCompareLevel(district,compare,uv+stepUV,z)+
        textureSampleCompareLevel(district,compare,uv-stepUV,z)+
        textureSampleCompareLevel(district,compare,uv+vec2f(stepUV.x,-stepUV.y),z)+
        textureSampleCompareLevel(district,compare,uv+vec2f(-stepUV.x,stepUV.y),z);
      wide=mix(shadow*.25,1.,fade);
    }
  }
  var beam=mix(local,wide,blend);
  let cloud=exposure[0].z;
  if(cloud>.2&&cloud<.55&&exposure[0].w>.4){
    beam*=1.-.68*smoothstep(.43,.64,bank(cloudBase(p,view.sun.xyz,view.weather.w)));
  }
  return beam;
}

fn lanternHue(t:f32)->vec3f{
  let phase=.5+.5*sin(.67*t+.32*sin(1.61*t));
  return mix(vec3f(.06,.94,.88),vec3f(.72,.24,1.),phase)*(1.+.1*sin(3.7*t)*sin(2.4*t));
}

// Trace only the segment to the flame through the local facade volume.
// Start beyond the receiver voxel and stop before the lantern itself.
fn lampOcclusion(p:vec3f,n:vec3f,l:vec3f,d:f32)->f32{
  if(view.streetOrigin.w<=0.||d<1.2){return 1.;}
  var reach=.72;
  let hit=streetRay(p+n*.36,l,&reach);
  let fade=1.-smoothstep(d-.75,d-.35,reach);
  return 1.-fade*hit.a*view.streetOrigin.w;
}
fn lightCell(p:vec3f)->vec4f{
  let detached=p.z>16000.;
  let width=select(512,256,detached);
  let local=select(p.xz,p.xz-vec2f(5056.,18720.),detached)/8.;
  let cell=vec2i(floor(local))+width/2;
  if(any(cell<vec2i(0))||any(cell>=vec2i(width))){return vec4f(0.);}
  var header=lamps[select(0,512*512,detached)+cell.y*width+cell.x];
  if(header.w<0.){
    let child=vec2i(fract(local)*2.);
    header=lamps[i32(-header.w)+child.y*2+child.x];
  }
  return header;
}
// A cell lists gas lamps first, then broad window sources sorted by
// descending height. Keep direct glass emission separate from its spill.
fn nightLighting(p:vec3f,n:vec3f,eye:vec3f,tint:vec3f,lit:vec3f,kind:f32,seed:f32,interiorLight:vec3f)->vec3f{
  let dusk=view.skyLight.w;
  var result=lit;
  if(dusk>0.){

    let window=kind==4.||kind==6.;
    // Evaluate occupancy once per opening in world space. Sampling the
    // lamp grid per fragment can switch a light off halfway up a sash.
    var centre=p;
    if(window){centre-=vec3f(n.z*interiorLight.x,interiorLight.y,-n.x*interiorLight.x);}
    let header=lightCell(centre);
    var panePower=0.;
    var diffuse=0.;
    var shine=0.;
    var emission=vec3f(0.);
    if(header.w>0.&&(p.y<header.z||window)){
      // Guard both list walks against a header outside the bound atlas.
      let span=min(vec3u(header.xyw),vec3u(arrayLength(&lamps)));
      let time=view.weather.w;
      for(var i=span.x;i<span.y;i++){
        let source=lamps[i];
        let delta=source.xyz-p;
        let rr=dot(delta,delta);
        if(rr>=121.){continue;}
        let l=delta*inverseSqrt(max(.001,rr));
        let incidence=max(0.,dot(l,n));
        let falloff=(1.-smoothstep(36.,121.,rr))/(2.+rr)*lampOcclusion(p,n,l,sqrt(rr));
        let flame=1.+.024*sin(6.*time+source.x)*sin(8.3*time+source.z);
        let light=flame*falloff*20.*(.14+.86*incidence);
        var specular=0.;
        if(incidence>0.&&(window||view.weather.z>0.)){
          let halfRay=eye+l;
          let cosine=saturate(dot(n,halfRay)*inverseSqrt(max(dot(halfRay,halfRay),.000001)));
          // A small gas flame has a tight image on glass and a broader
          // lobe on wet pavement. Both use the same lamp occlusion.
          specular=falloff*select(39.*view.weather.z,68.,window)*pow(cosine,select(38.,310.,window));
        }
        if(source.w<0.){
          emission+=lanternHue(time-.18*sqrt(rr))*(tint*light+specular);
        }else{
          diffuse+=light;
          shine+=specular;
        }
        if(rr<.09){emission+=vec3f(2.,1.31,.57)*(1.-smoothstep(.055,.09,rr));}
      }
      for(var i=span.y;i+1u<span.z;i+=2u){
        let source=lamps[i];
        let delta=source.xyz-p;
        if(delta.y<=0.&&(!window||source.y<=centre.y-1.5)){break;}
        let pane=lamps[i+1u];
        let across=abs(dot(delta.xz,pane.xy));
        let depth=abs(dot(delta.xz,vec2f(-pane.y,pane.x)));
        let outside=vec2f(max(across-pane.z,0.),depth);
        let radius2=dot(outside,outside);
        if(window&&abs(source.y-centre.y)<1.5){
          let offset=source.xz-centre.xz;
          let gap=vec2f(max(abs(dot(offset,pane.xy))-pane.z,0.),dot(offset,vec2f(-pane.y,pane.x)));
          if(dot(gap,gap)<.025){panePower=max(panePower,source.w);}
        }
        if(radius2>=5.9*5.9||delta.y<=0.){continue;}
        let blur=.32+.29*delta.y+.48*depth;
        let edges=vec2f(across+pane.z,across-pane.z);
        let angles=edges*inverseSqrt(edges*edges+vec2f(blur*blur));
        let spread=depth/(1.15+.42*delta.y);
        var spill=source.w*.5*(angles.x-angles.y)/(1.+spread*spread);
        spill*=smoothstep(0.,.65,delta.y)*pane.w;
        spill*=1.-smoothstep(3.,5.9,sqrt(radius2));
        let l=delta*inverseSqrt(max(.001,dot(delta,delta)));
        let incidence=max(0.,dot(l,n));
        diffuse+=spill*(.12+.78*incidence);
        shine+=view.weather.z*spill*.17*max(n.y,0.)*smoothstep(0.,.2,incidence);
      }
    }
    if(window&&abs(n.y)<.15){
      // Upper panes beyond the survey's spill height have no atlas entry.
      if(panePower==0.&&centre.y-ground(centre.xz)>4.){
        let room=paneNoise(vec2f(floor(seed*1024.),17.));
        panePower=select(0.,.48+.52*room,room>.67);
      }
      let uv=vec2f(dot(p.xz,vec2f(n.z,-n.x)),p.y);
      let folds=.78+.12*sin(uv.x*13.)+.1*waviness(uv*2.);
      emission+=vec3f(1.,.49,.14)*panePower*folds*interiorLight.z;
    }
    result+=dusk*(emission+vec3f(1.,.54,.205)*(tint*diffuse+shine));
  }
  return result;
}

// The final atlas row stores integrated densities along the segment
// between two elevations. Keep weather, sun position and colour live.
fn aerialLight(p:vec3f,colour:vec3f)->vec3f{
  let v=p-view.eye.xyz;
  let d=length(v);
  let tau=d*view.horizon.w;
  if(tau<.006){return colour;}
  let h=sqrt(saturate(vec2f(view.eye.y,p.y)/2500.));
  let column=textureSampleLevel(roomAtlas,glassSampler,(vec2f(.5,896.5)+h*vec2f(511.,127.))/vec2f(512.,1024.),0.).rgb;
  let mist=smoothstep(.0007,.003,view.horizon.w);
  let particles=mix(column.g,column.b,mist*.72);
  // Molecular extinction depletes blue first on a long clear sightline.
  // The shallow aerosol layer is much more neutral, especially in mist.
  let density=mix(column.r*vec3f(.57,.92,1.54),vec3f(particles),.58+.39*mist);
  let opticalDepth=tau*mix(.23+.77*tau,.48+.52*tau,mist);
  let extinction=(1.-exp(-density*opticalDepth))*smoothstep(.006,.024,tau);
  let direction=v/d;
  let forward=max(0.,dot(direction,view.solar.xyz));
  let phase=1./(1.+16.*(1.-forward));
  var shaft=phase*(1.-view.zenith.w)*particles;
  if(view.sunTint.w>.5&&shaft>.18&&tau>.04&&d<420.){
    var sun=0.;
    for(var i=0;i<3;i++){
      let samplePoint=view.eye.xyz+v*((f32(i)+.5)/3.);
      let q=(view.light*vec4f(samplePoint,1.)).xyz;
      let uv=q.xy*vec2f(.5,-.5)+.5;
      sun+=mix(textureSampleCompareLevel(street,compare,uv,q.z),1.,shadowBorder(q));
    }
    let mask=smoothstep(.18,.31,shaft)*smoothstep(.04,.09,tau)*(1.-smoothstep(300.,420.,d));
    shaft*=mix(1.,.25+.25*sun,mask);
  }
  // Match the sky at infinite depth and let the shadowed shaft term
  // contribute only through the visible part of the air column.
  let square=forward*forward;
  let glow=(1.-view.weather.y)*square*square*square*square*(1.-view.zenith.w);
  let horizon=mix(view.horizon.rgb,view.sunTint.rgb,.39*glow)*(1.+.22*glow);
  let air=horizon+view.direct.rgb*shaft*.24*(1.-smoothstep(.6,2.,opticalDepth));
  return mix(colour,air,extinction);
}
