import {profile} from '../../engine/profile.js'

// Keep the diagonal sweep of a headland without allocating all the
// empty ground between the Vale and detached Wallingford. Each occupied
// tile holds 32 by 32 two-byte samples, shared with the planting window.
export const west=-27000,north=-14500,pitch=profile.compact?12.5:7.8125
export const block=32,across=Math.ceil(38400/(pitch*block)),down=Math.ceil(32800/(pitch*block))
const cols=across*block,rows=down*block
export const townSide=profile.compact?240:384,townBase=Math.ceil(across*down/2),palette=townBase+townSide**2
export const width=profile.compact?1024:2048,base=Math.ceil((palette+256)/width)*width
export const laneBase=base+(profile.compact?3328:8192)*block**2/2
const bedBase=laneBase+512*512
export const words=bedBase+512*512

// Blend the four *colours*, never the field identifiers. Stop the fine
// drills first, then the grouped passes. A darker, short turning strip
// separates neighbouring pieces of work even at glancing angles.
function workings(wgsl){
  const f=wgsl?'let':'float',v=wgsl?'let':'vec4',vec=wgsl?'vec2f':'vec2'
  return `
    ${v} weights=${wgsl?'vec4f':'vec4'}((1.-t.x)*(1.-t.y),t.x*(1.-t.y),(1.-t.x)*t.y,t.x*t.y);
    ${v} swatch=P*weights.x+Q*weights.y+R*weights.z+S*weights.w;
    ${f} confidence=dot(matches,weights);
    ${f} turn=1.-smoothstep(.47,.93,confidence);
    ${f} angle=bearing*.01231997119;
    ${f} across=dot(at,${vec}(cos(angle),sin(angle)));
    ${f} along=dot(at,${vec}(-sin(angle),cos(angle)));
    ${f} furrow=cos(across*25.1327412)*(1.-smoothstep(.037,.118,pixel));
    ${f} landings=across+.21*sin(.043*along)+.09*sin(.113*along);
    ${f} ridges=cos(landings*1.57)*(1.-smoothstep(.49,1.82,pixel));
    ${f} bout=sin(landings*.491)*(1.-smoothstep(1.35,5.2,pixel));
    ${f} neck=cos(along*1.83)*(1.-smoothstep(.48,1.61,pixel));
    // Alpha is the seasonal stage in fieldMap. A mower leaves swaths
    // and an uncut headland. The deep open drills belong to bare tilth.
    ${f} plough=smoothstep(.77,.98,swatch.a);
    ${f} swath=1.-smoothstep(.023,.092,abs(swatch.a-150./255.));
    ${f} row=smoothstep(.18,.43,swatch.a)*(1.-swath);
    ${f} marks=mix(row*(.094+.136*plough)*furrow+(.15*swath+.17*row)*ridges+.102*bout*swatch.a,
      .089*neck*swatch.a,turn)*smoothstep(.35,.78,confidence);
    ${f} exposed=clamp(.076+.19*swath+row*(.33-.17*furrow)+.69*plough,0.,1.);
    ${f} sweep=.064*sin(at.x*.037+at.y*.064+.94*sin(at.y*.147))+.06*sin(at.y*.12-at.x*.053);
    ${f} light=1.+sweep+marks-.075*turn+.14*noise.x+.11*noise.y;
  `
}

export const fieldShader=`
@group(0) @binding(32) var<storage,read> fieldMap:array<u32>;
fn fieldHalf(index:u32)->u32{
  return (fieldMap[index>>1u]>>((index&1u)*16u))&65535u;
}
fn fieldCode(p:vec2u)->u32{
  let tile=fieldHalf((p.y>>5u)*${across}u+(p.x>>5u));
  return fieldHalf(${base*2}u+tile*1024u+(p.y&31u)*32u+(p.x&31u));
}
fn fieldSwatch(code:u32)->vec4f{
  return unpack4x8unorm(fieldMap[${palette}u+(code&255u)]);
}
fn laneSample(k:u32)->vec4f{
  return unpack4x8unorm(fieldMap[${laneBase}u+k]);
}
struct Lane {
  profile:vec4f,
  bed:vec2f,
  dir:vec2f
}
fn countryLane(p:vec2f,lanes:vec3f)->Lane{
  let d=distance(p,view.eye.xz);
  let angle=round(lanes.b*3.)*.78539816;
  let axis=vec2f(sin(angle),cos(angle));
  let farRoad=Lane(vec4f(lanes.rg,0.,0.),mat2x2f(axis.y,axis.x,-axis.x,axis.y)*p,axis);
  if(d>=440.){return farRoad;}
  let key=fieldMap[${laneBase}u];
  let flight=(key&1u)!=0u;
  let scale=select(2.,.5,flight);
  let pos=(p-(vec2f(vec2u(key&65534u,key>>16u))-32768.))*scale;
  if(d*scale>=220.||any(abs(pos)>vec2f(254.))){return farRoad;}
  let sampleAt=pos+255.5;
  let xy=vec2u(sampleAt);
  let f=fract(sampleAt);
  let k=xy.y*512u+xy.x;
  let a=laneSample(k);
  let b=laneSample(k+1u);
  let c=laneSample(k+512u);
  let e=laneSample(k+513u);
  var profile=mix(mix(a,b,f.x),mix(c,e,f.x),f.y);
  if(flight){profile.r=clamp(.17+.0068*(profile.r*255.-128.),0.,.95);}
  let nearest=select(select(a,b,f.x>=.5),select(c,e,f.x>=.5),f.y>=.5);
  let weight=1.-smoothstep(132.,220.,d*scale);
  let rg=mix(lanes.rg,profile.rg,weight);
  if(nearest.a==0.||weight<.5){return Lane(vec4f(rg,0.,0.),farRoad.bed,axis);}
  let bearing=nearest.b*6.25864161;
  let dir=vec2f(sin(bearing),cos(bearing));
  let corner=step(vec2f(.5),f);
  let keyUV=fieldMap[${bedBase}u+k+u32(dot(corner,vec2f(1.,512.)))];
  let origin=vec2f(bitcast<vec2i>(vec2u(keyUV<<16u,keyUV))>>vec2u(16u))/1024.;
  let delta=mat2x2f(dir.y,dir.x,-dir.x,dir.y)*(f-corner)/scale;
  let bed=origin+delta+vec2f(0.,delta.x*(nearest.a*255.-128.)/192.);
  // Fade out a side street's final course before changing charts.
  // A hard nearest-sample cut here leaves a staircase at the junction.
  let mark=abs(vec4f(a.g,b.g,c.g,e.g)*255.-192.)<vec4f(.5);
  let m=select(vec4f(0.),vec4f(1.),mark);
  // Subtract the interpolated tram identifier before reading the
  // surfacing. A weak contribution otherwise looks like a dirt track.
  let marker=mix(mix(m.x,m.y,f.x),mix(m.z,m.w,f.x),f.y);
  let overlap=smoothstep(.02,.43,marker);
  // Only the main run has a meaningful offset from the rails. The
  // side street fades to road metal, never a second strip of granite.
  let tram=select(0.,1.,abs(nearest.g*255.-192.)<.5);
  let finish=max(0.,rg.y-weight*(192./255.)*marker);
  return Lane(vec4f(rg.x,finish*(1.-overlap),tram,abs(bed.x)),bed,dir);
}
fn farmSurface(p:vec2f,pixel:f32,noise:vec2f)->vec4f{
  // Neither the farm swatches nor the town survey has weight in the centre.
  if(length(p)<=280.){return vec4f(.19,.205,.078,0.);}
  let at=vec2f(336.,326.)+surveyRotation*(p-vec2f(-83.,58.));
  let grid=(at+vec2f(27000.,14500.))/${pitch}-.5;
  let t=fract(grid);
  let cell=vec2u(clamp(floor(grid),vec2f(0.),vec2f(${cols-2}.,${rows-2}.)));
  let codes=vec4u(fieldCode(cell),fieldCode(cell+vec2u(1,0)),fieldCode(cell+vec2u(0,1)),fieldCode(cell+vec2u(1)));
  let pick=codes[select(0u,1u,t.x>.5)+select(0u,2u,t.y>.5)];
  let matches=select(vec4f(0.),vec4f(1.),codes==vec4u(pick));
  let bearing=f32(pick>>8u);
  let P=fieldSwatch(codes.x);
  let Q=fieldSwatch(codes.y);
  let R=fieldSwatch(codes.z);
  let S=fieldSwatch(codes.w);
  ${workings(true)}
  let rural=pow(swatch.rgb,vec3f(2.2))*light;
  let edge=max(abs(at.x-300.),abs(at.y-400.));
  let fringe=smoothstep(0.,.08,swatch.g)*smoothstep(280.,880.,length(p));
  var land=mix(vec3f(.19,.205,.078),rural,fringe);
  var soil=exposed*fringe;
  let uv=(at+vec2f(7750.,7500.))/16000.;
  if(all(uv>=vec2f(0.))&&all(uv<vec2f(1.))){
    let pos=clamp(uv*${townSide}.-.5,vec2f(0.),vec2f(${townSide-1}.));
    let xy=min(vec2u(pos),vec2u(${townSide-2}));
    let k=${townBase}u+xy.y*${townSide}u+xy.x;
    let f=pos-vec2f(xy);
    let cover=mix(mix(unpack4x8unorm(fieldMap[k]),unpack4x8unorm(fieldMap[k+1u]),f.x),
      mix(unpack4x8unorm(fieldMap[k+${townSide}u]),unpack4x8unorm(fieldMap[k+${townSide+1}u]),f.x),f.y);
    land=mix(land,vec3f(.074,.106,.044),smoothstep(.035,.49,cover.g)*smoothstep(600.,1050.,length(p)));
    let town=mix(vec3f(.31,.26,.19),vec3f(.082,.064,.052),smoothstep(.045,.38,cover.b));
    let built=cover.r*(1.-smoothstep(2210.,2490.,edge))*smoothstep(280.,880.,length(p));
    soil*=1.-built;
    land=mix(land,town,built);
  }
  return vec4f(land,soil);
}
`

export const farmShader=`
  vec4 farmTexel(sampler2D landCover,int i){
    return texelFetch(landCover,ivec2(i%${width},i/${width}),0);
  }
  int fieldHalf(sampler2D landCover,int i){
    vec4 pair=farmTexel(landCover,i/2);
    vec2 bytes=(i%2==0)?pair.rg:pair.ba;
    return int(dot(round(bytes*255.),vec2(1.,256.)));
  }
  int fieldCode(sampler2D landCover,ivec2 p){
    int tile=fieldHalf(landCover,(p.y>>5)*${across}+(p.x>>5));
    return fieldHalf(landCover,${base*2}+tile*1024+(p.y&31)*32+(p.x&31));
  }
  vec4 fieldSwatch(sampler2D landCover,int code){return farmTexel(landCover,${palette}+(code&255));}
  // Interpolate the margin, but evaluate laying coordinates in one
  // run only. Neither the sixteen-bit wrap nor a crossing smears a row.
  struct Lane {vec4 profile; vec2 bed; vec2 dir;};
  Lane countryLane(sampler2D landCover,vec2 p,vec3 lanes){
    float d=distance(p,cameraPosition.xz);
    float angle=round(lanes.b*3.)*.78539816;
    vec2 axis=vec2(sin(angle),cos(angle));
    Lane farRoad=Lane(vec4(lanes.rg,0.,0.),mat2(axis.y,axis.x,-axis.x,axis.y)*p,axis);
    if(d>=440.||textureSize(landCover,0).x<2)return farRoad;
    vec4 key=round(farmTexel(landCover,${laneBase})*255.);
    float flight=mod(key.r,2.);
    float scale=mix(2.,.5,flight);
    vec2 pos=(p-(key.rb+256.*key.ga-vec2(flight,0.)-32768.))*scale;
    if(d*scale>=220.||any(greaterThan(abs(pos),vec2(254.))))return farRoad;
    vec2 sampleAt=pos+255.5;
    ivec2 xy=ivec2(sampleAt);
    vec2 f=fract(sampleAt);
    int k=${laneBase}+xy.y*512+xy.x;
    vec4 a=farmTexel(landCover,k),b=farmTexel(landCover,k+1);
    vec4 c=farmTexel(landCover,k+512),e=farmTexel(landCover,k+513);
    vec4 profile=mix(mix(a,b,f.x),mix(c,e,f.x),f.y);
    if(flight>0.)profile.r=clamp(.17+.0068*(profile.r*255.-128.),0.,.95);
    vec4 nearest=f.y>=.5?(f.x>=.5?e:c):(f.x>=.5?b:a);
    float weight=1.-smoothstep(132.,220.,d*scale);
    vec2 rg=mix(lanes.rg,profile.rg,weight);
    if(nearest.a==0.||weight<.5)return Lane(vec4(rg,0.,0.),farRoad.bed,axis);
    float bearing=nearest.b*6.25864161;
    vec2 dir=vec2(sin(bearing),cos(bearing));
    vec2 corner=step(vec2(.5),f);
    vec4 bytes=round(255.*farmTexel(landCover,k+512*512+int(dot(corner,vec2(1.,512.)))));
    vec2 origin=mod(bytes.rb+256.*bytes.ga+32768.,65536.)/1024.-32.;
    vec2 delta=mat2(dir.y,dir.x,-dir.x,dir.y)*(f-corner)/scale;
    vec2 bed=origin+delta+vec2(0.,delta.x*(nearest.a*255.-128.)/192.);
    vec4 m=1.-step(vec4(.5),abs(vec4(a.g,b.g,c.g,e.g)*255.-192.));
    float marker=mix(mix(m.x,m.y,f.x),mix(m.z,m.w,f.x),f.y);
    float overlap=smoothstep(.02,.43,marker);
    float tram=1.-step(.5,abs(nearest.g*255.-192.));
    float finish=max(0.,rg.y-weight*(192./255.)*marker);
    return Lane(vec4(rg.x,finish*(1.-overlap),tram,abs(bed.x)),bed,dir);
  }
  vec3 farmSurface(sampler2D landCover,vec2 at,float pixel,vec2 noise,out float sward,out float soil){
    // The first workshop frame can precede the asynchronous OS sheet.
    // Never fetch a palette entry from an empty texture.
    if(textureSize(landCover,0).x<2){
      sward=1.;
      soil=0.;
      return vec3(.19,.205,.078)*(1.+.28*noise.x+.13*noise.y);
    }
    vec2 grid=(at+vec2(27000.,14500.))/${pitch}-.5;
    vec2 t=fract(grid);
    ivec2 cell=ivec2(clamp(floor(grid),vec2(0.),vec2(${cols-2}.,${rows-2}.)));
    ivec4 codes=ivec4(fieldCode(landCover,cell),fieldCode(landCover,cell+ivec2(1,0)),
      fieldCode(landCover,cell+ivec2(0,1)),fieldCode(landCover,cell+ivec2(1)));
    int pick=codes[(t.x>.5?1:0)+(t.y>.5?2:0)];
    vec4 matches=vec4(equal(codes,ivec4(pick)));
    float bearing=float(pick>>8);
    vec4 P=fieldSwatch(landCover,codes.x),Q=fieldSwatch(landCover,codes.y),R=fieldSwatch(landCover,codes.z),S=fieldSwatch(landCover,codes.w);
    ${workings(false)}
    sward=1.-exposed;
    soil=exposed;
    return pow(swatch.rgb,vec3(2.2))*light;
  }
  vec3 townMask(sampler2D landCover,vec2 at){
    if(textureSize(landCover,0).x<2)return vec3(0.);
    vec2 uv=(at+vec2(7750.,7500.))/16000.;
    if(any(lessThan(uv,vec2(0.)))||any(greaterThanEqual(uv,vec2(1.))))return vec3(0.);
    vec2 pos=clamp(uv*${townSide}.-.5,0.,${townSide-1}.);
    ivec2 xy=min(ivec2(pos),ivec2(${townSide-2}));
    int k=${townBase}+xy.y*${townSide}+xy.x;
    vec2 f=pos-vec2(xy);
    return mix(mix(farmTexel(landCover,k),farmTexel(landCover,k+1),f.x),
      mix(farmTexel(landCover,k+${townSide}),farmTexel(landCover,k+${townSide+1}),f.x),f.y).rgb;
  }
`
