// Reuse the resolved colour and matching depth of the previous view.
// March in clip space with world-metre steps, then refine a crossing.
// Reject occluders in front of the water and fade at the screen edge.
@group(1) @binding(4) var riverScene:texture_2d<f32>;
@group(1) @binding(5) var riverDepth:texture_depth_2d;

fn bankReflection(p:vec3f,ray:vec3f)->vec4f{
  let start=view.previousClip*vec4f(p-view.previousEye.xyz+vec3f(0.,.065,0.),1.);
  let slope=view.previousClip*vec4f(ray,0.);
  let lens=view.previousLens;
  let size=vec2f(textureDimensions(riverDepth));
  var low=0.;
  var high=0.;
  var t=.32;
  var hit=vec4f(0.);
  var refine=0;
  for(var i=0;i<19;i++){
    let q=start+t*slope;
    if(q.w<=0.||any(abs(q.xy)>=q.ww)){break;}
    let uv=.5+vec2f(.5,-.5)*q.xy/q.w;
    let z=textureLoad(riverDepth,vec2i(uv*size),0);
    let gap=q.w-lens.y/(z+lens.x);
    if(gap>0.){
      high=t;
      let edge=max(abs(uv.x-.5),abs(uv.y-.5));
      hit=vec4f(uv,gap,1.-smoothstep(.41,.498,edge));
    }else{low=t;}
    if(high>0.){
      if(refine==4){break;}
      refine++;
      t=.5*(low+high);
    }else{t=t*1.42+.38;}
  }
  if(high<=0.){return vec4f(0.);}
  let trust=hit.w*(1.-smoothstep(.25,1.+.045*high,hit.z));
  return vec4f(textureSampleLevel(riverScene,glassSampler,hit.xy,0.).rgb,trust);
}

// Wind waves, travelling capillary ripples and short-lived rain rings.
// Filter wavelengths smaller than a pixel before perturbing the normal.
fn ripple(q:vec2f,t:f32)->vec2f{
  let cell=floor(q);
  let seed=billow(cell).x;
  let age=fract(t*1.64+seed*15.);
  let delta=fract(q)-.5+(fract(seed*vec2f(37.,73.))-.5)*.32;
  let r=length(delta);
  let phase=r-age*.34;
  return delta/max(r,.001)*sin(phase*112.)*exp(-abs(phase)*23.)*(1.-age);
}
@fragment fn waterSurface(s:Surface)->@location(0) vec4f{
  let p=s.p;
  let delta=view.eye.xyz-p;
  let d=length(delta);
  let eye=delta/d;
  let footprint=max(length(dpdx(p)),length(dpdy(p)));
  let t=view.size.w;
  let wet=view.weather.z;
  var depth=2.;
  if(d<200.){depth=mix(max(0.,p.y-ground(p.xz)),2.,smoothstep(100.,200.,d));}
  // The mesh carries its own depth over narrow shoals, beyond the
  // resolution of the regional relief. Fixed water and locks use the DTM.
  let channel=s.tint.b<0.;
  if(channel){depth=max(0.,s.tint.r);}
  let shallow=1.-smoothstep(.04,1.2,depth);
  let q=p.xz;
  var waves=vec2f(0.);
  var froth=0.;
  if(d<360.){
    let drift=q+vec2f(.08,-.15)*t;
    var swell=billow(drift*.57);
    if(channel){
      // Cross-fade two advected phases so the flow map never stretches
      // unboundedly around bends. White water follows steep sill sections.
      let phase=fract(t*.24);
      let u=q-s.uv*phase/.24;
      let v=q-s.uv*fract(phase+.5)/.24;
      let weight=abs(phase*2.-1.);
      let current=mix(billow(u*1.85),billow(v*1.85),weight);
      swell=mix(swell,current,.52);
      let agitation=s.tint.g;
      if(agitation>.33){
        let flake=mix(billow(u*11.3).x,billow(v*11.3).x,weight);
        let lacy=mix(billow(u*28.).x,billow(v*28.).x,weight);
        let aerated=.36*current.x+.43*flake+.21*lacy;
        froth=.91*smoothstep(.36,.9,agitation)*smoothstep(.47,.72,aerated)*(1.-smoothstep(.04,.19,footprint));
      }
      waves+=current.yz*(.014+.054*agitation);
    }
    let ripples=billow(drift*vec2f(2.4,4.8)+swell.x+t*.45);
    let fine=billow(drift.yx*vec2f(9.2,4.7)+swell.x*2.-t*.72);
    waves+=.018*swell.yz+.022*ripples.yz*(1.-smoothstep(.04,.25,footprint))
      +.014*fine.zy*(1.-smoothstep(.013,.12,footprint));
    if(wet>0.&&footprint<.08){
      waves+=.085*(ripple(q*1.9,t)+ripple(q*2.6+.37,t+.28))*(1.-smoothstep(.012,.08,footprint));
    }
    waves*=(1.+wet*.48)*(1.-.5*shallow)*(1.-smoothstep(110.,360.,d));
  }
  let n=normalize(vec3f(waves.x,1.,waves.y));
  let r=reflect(-eye,n);
  let angle=saturate(dot(n,eye));
  let fresnel=.021+.979*pow(1.-angle,5.);
  let haze=view.solar.w;
  let sky=mix(view.horizon.rgb,view.zenith.rgb,smoothstep(.025,.78,r.y));
  var reflected=mix(vec3f(.042,.062,.038)*(1.-.94*view.skyLight.w),sky,smoothstep(-.01,.14,r.y));
  if(view.ambient.w>0.){reflected+=northernLights(r)*(1.-haze);}
  if(view.previousLens.z>0.&&d<140.&&r.y>.008){
    let bank=bankReflection(p,r);
    reflected=mix(reflected,bank.rgb,bank.a*(1.-smoothstep(80.,140.,d)));
  }
  let light=view.sun.xyz;
  let sparkle=pow(saturate(dot(light,r)),mix(1250.,340.,wet));
  var sunlight=1.;
  if(d<110.){sunlight=sunVisibility(p,vec3f(0.,1.,0.));}
  var bed=mix(vec3f(.031,.071,.056),vec3f(.154,.13,.064),shallow*shallow);
  if(channel&&d<180.){
    // Project refracted view onto the gravel plane. Water absorbs red
    // fastest. Fine stones disappear before their projected size aliases.
    let through=refract(-eye,n,.75);
    let floorPoint=q+through.xz*(depth/max(.1,-through.y));
    let gravel=(billow(floorPoint*18.).x-.5)*(1.-smoothstep(.015,.06,footprint));
    let bars=billow(floorPoint*.47).x;
    let shingle=mix(vec3f(.12,.074,.034),vec3f(.35,.286,.173),saturate(.15+.6*bars+.69*gravel));
    let transmission=exp(-vec3f(2.8,1.85,1.74)*depth);
    let tint=mix(vec3f(.028,.076,.055),shingle,transmission);
    bed=mix(tint,bed,smoothstep(100.,180.,d));
  }
  let illumination=view.ambient.rgb+.6*view.direct.rgb*sunlight*max(0.,light.y);
  var c=mix(bed*illumination,reflected,fresnel);
  c+=view.direct.rgb*sunlight*sparkle*1.75;
  c=mix(c,illumination*vec3f(.75,.81,.75),froth);
  if(view.flash.w>0.){
    let burst=r-normalize(view.flash.xyz-p);
    c+=vec3f(.52,.68,1.)*view.flash.w/(1.+65.*dot(burst,burst));
  }
  let fog=d*view.horizon.w;
  return vec4f(mix(c,view.horizon.rgb,1.-exp(-fog*fog)),1.);
}
