struct Sheets {
  bounds:array<vec4f,3>, cherwell:vec4f, options:vec4f
}
@group(1) @binding(0) var<uniform> sheets:Sheets;
@group(1) @binding(1) var linear:sampler;
@group(1) @binding(2) var overview:texture_2d<f32>;
@group(1) @binding(3) var first:texture_2d<f32>;
@group(1) @binding(4) var second:texture_2d<f32>;

@fragment fn paper(@location(0) p:vec3f,@location(1) n:vec3f)->@location(0) vec4f{
  let os=vec2f(336.,326.)+rotation*(p.xz-vec2f(-83.,58.));
  var ink=vec3f(0.);
  var alpha=0.;
  for(var i=0;i<3;i++){
    let b=sheets.bounds[i];
    if(b.z==0.){continue;}
    let uv=(os-b.xy)/b.zw;
    if(any(uv<vec2f(0.))||any(uv>vec2f(1.))){continue;}
    if(sheets.cherwell[i]>0.&& !((os.x>=1050.&&os.y>=-1600.&&os.y<=150.)||
       (os.x<=1450.&&os.y<=-150.)||(os.x>=1450.&&os.x<=2100.&&os.y>=50.))){continue;}
    alpha=sheets.options.x;
    if(i==0){
      ink=textureSampleLevel(overview,linear,uv,0.).rgb;
      alpha*=1.-smoothstep(.49,.5,max(abs(uv.x-.5),abs(uv.y-.5)));
    }else if(i==1){ink=textureSampleLevel(first,linear,uv,0.).rgb;}
    else{ink=textureSampleLevel(second,linear,uv,0.).rgb;}
  }
  let normal=normalize(n);
  let relief=dot(normal,normalize(vec3f(-.8,1.,.43)));
  ink*=.986*mix(1.,clamp(.52+.61*relief,.46,1.04),smoothstep(.01,.24,1.-normal.y));
  let elevation=p.y+64.;
  let iso=abs(fract((elevation+2.5)/5.)*5.-2.5);
  let line=(1.-smoothstep(0.,max(.012,fwidth(elevation)),iso))*sheets.options.y*.83;
  return mix(vec4f(ink*alpha,alpha),vec4f(.068,.038,.009,1.),line);
}
