// Reuse the resolved colour and matching depth of the previous view.
// March in clip space with world-metre steps, then refine a crossing.
// Reject occluders in front of the water and fade at the screen edge.
@group(1) @binding(4) var riverScene:texture_2d<f32>;
@group(1) @binding(5) var riverDepth:texture_depth_2d;

fn bankReflection(p:vec3f,ray:vec3f)->vec4f{
  let start=view.previousClip*vec4f(p-view.previousEye.xyz+vec3f(0.,.028,0.),1.);
  let slope=view.previousClip*vec4f(ray,0.);
  if(start.w<=0.||slope.w<=0.){return vec4f(0.);}
  let lens=view.previousLens;
  let size=vec2f(textureDimensions(riverDepth));
  var low=0.;
  var high=0.;
  var t=.13;
  var hit=vec4f(0.);
  var refine=0;
  for(var i=0;i<22;i++){
    let q=start+t*slope;
    if(q.w<=0.||any(abs(q.xy)>=q.ww)){break;}
    let uv=.5+vec2f(.5,-.5)*q.xy/q.w;
    let z=textureLoad(riverDepth,vec2i(uv*size),0);
    let sceneZ=lens.y/(z+lens.x);
    let gap=q.w-sceneZ;
    // Look past foreground reeds or the ray can stop on the near bank.
    if(gap>0.&&sceneZ>start.w){
      high=t;
      let edge=max(abs(uv.x-.5),abs(uv.y-.5));
      hit=vec4f(uv,gap,1.-smoothstep(.41,.498,edge));
    }else{low=t;}
    if(high>0.){
      if(refine==5){break;}
      refine++;
      t=.5*(low+high);
    }else{t=t*1.43+.22;}
  }
  if(high<=0.){
    // A gap between roofs can open onto a real cloud. Only borrow a
    // sample at infinity if depth agrees it is unobstructed sky.
    if(any(abs(slope.xy)>=slope.ww)){return vec4f(0.);}
    let uv=.5+vec2f(.5,-.5)*slope.xy/slope.w;
    if(textureLoad(riverDepth,vec2i(uv*size),0)>0.){return vec4f(0.);}
    hit=vec4f(uv,0.,1.-smoothstep(.41,.498,max(abs(uv.x-.5),abs(uv.y-.5))));
  }
  var trust=1.-smoothstep(.16,.56+.037*high,hit.z);
  let sampleHere=textureSampleLevel(riverScene,glassSampler,hit.xy,0.);
  var colour=sampleHere.rgb*(1.-sampleHere.a);
  if(trust<.995&&low>0.){
    // The underside of a bridge is visible in its reflection even when
    // hidden from the eye. At that depth step the ray lies between a
    // nearer girder and a farther bank. Bound the missing return by
    // both surfaces, favouring the shaded one. A gap onto sky stays open.
    let rear=start+low*slope;
    let uv=.5+vec2f(.5,-.5)*rear.xy/rear.w;
    let z=textureLoad(riverDepth,vec2i(uv*size),0);
    let behind=lens.y/(z+lens.x);
    let front=start.w+high*slope.w-hit.z;
    if(z>0.&&behind>=rear.w&&behind<rear.w+42.){
      let closure=smoothstep(.064,.36,front-start.w)*(1.-smoothstep(18.,42.,behind-rear.w));
      let sampleRear=textureSampleLevel(riverScene,glassSampler,uv,0.);
      let farColour=sampleRear.rgb*(1.-sampleRear.a);
      let cover=.5*(colour+farColour)-.25*abs(colour-farColour);
      let missing=closure*(1.-trust);
      colour=mix(colour,cover,missing/max(.001,trust+missing));
      trust+=missing;
    }
  }
  return vec4f(colour,hit.w*trust);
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

// XY is the slope of the disturbed surface. Z is shade under the body,
// W is entrained air where the floats enter and leave the mill race.
fn disturbance(q:vec2f,t:f32,footprint:f32)->vec4f{
  var event=vec4f(0.);
  if(distance(q,flock[0].xy)<18.){
    for(var i=0;i<flockSize;i++){
      let bird=flock[i];
      let delta=q-bird.xy;
      if(dot(delta,delta)>2.25){continue;}
      let along=dot(delta,bird.zw);
      let side=dot(delta,vec2f(-bird.w,bird.z));
      let body=length(vec2f(along*.55,side));
      let wake=delta+bird.zw*.095;
      let radius=length(wake);
      let phase=radius*32.-t*6.2+f32(i)*2.37;
      let fade=(1.-smoothstep(.19,1.48,radius))*(1.-smoothstep(.047,.18,footprint));
      var slope=wake/max(.02,radius)*(.041*sin(phase)+.012*sin(1.71*phase))*fade;
      if(i==1){
        let bill=delta-.318*bird.zw;
        let d=length(bill);
        slope+=bill/max(.015,d)*.037*sin(d*58.-t*9.)*(1.-smoothstep(.05,.42,d))*fade;
      }
      event+=vec4f(slope,.72*(1.-smoothstep(.095,.225,body)),0.);
    }
  }
  let offset=q-wheelFrame.xy;
  if(dot(offset,offset)<64.){
    let x=dot(offset,wheelFrame.zw);
    let z=dot(offset,vec2f(-wheelFrame.w,wheelFrame.z));
    let contact=abs(abs(x)-paddle.x);
    let span=1.-smoothstep(paddle.y-.17,paddle.y+.29,abs(z));
    let tail=smoothstep(paddle.x-.3,paddle.x+.45,x)*(1.-smoothstep(2.,7.,x));
    let power=span*max(1.-smoothstep(.11,paddle.w+.24,contact),.79*tail);
    let stream=vec2f(x-paddle.z*t,z);
    let churn=billow(stream*vec2f(2.9,5.1));
    let lace=billow(stream*16.+.63*churn.yz).x;
    let foam=power*smoothstep(.31,.72,.57*churn.x+.43*lace);
    event+=vec4f(.098*churn.yz*power,0.,foam);
  }
  return event;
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
  var contact=0.;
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
        froth=.91*smoothstep(.36,.9,agitation)*mix(smoothstep(.47,.72,aerated),.32,smoothstep(.04,.19,footprint));
      }
      waves+=current.yz*(.014+.054*agitation);
    }
    // Broad, quiet patches preserve the outline of the reflected bank.
    // Wind picks up the shorter crests on the exposed stretches.
    let gust=billow(drift*.16).x;
    let wind=mat2x2f(.8,.6,-.6,.8);
    let ripples=billow((wind*drift)*vec2f(2.4,4.8)+swell.x+t*.45);
    let fine=billow(drift.yx*vec2f(9.2,4.7)+swell.x*2.-t*.72);
    waves+=(.48+.78*gust)*(.011*swell.yz+.014*(ripples.yz*wind)*(1.-smoothstep(.04,.25,footprint))
      +.009*fine.zy*(1.-smoothstep(.013,.12,footprint)));
    if(wet>0.&&footprint<.08){
      waves+=.085*wet*(ripple(q*1.9,t)+ripple(q*2.6+.37,t+.28))*(1.-smoothstep(.012,.08,footprint));
    }
    waves*=(1.+wet*.48)*(1.-.5*shallow)*(1.-smoothstep(110.,360.,d));
    if(d<100.){
      let activity=disturbance(q,t,footprint)*(1.-smoothstep(59.,100.,d));
      waves+=activity.xy;
      contact=activity.z;
      froth=max(froth,activity.w);
    }
  }
  let n=normalize(vec3f(waves.x,1.,waves.y));
  let r=reflect(-eye,n);
  let angle=saturate(dot(n,eye));
  let fresnel=.021+.979*pow(1.-angle,5.);
  let haze=view.solar.w;
  let sky=mix(view.horizon.rgb,view.zenith.rgb,smoothstep(.025,.78,r.y));
  var reflected=mix(vec3f(.042,.062,.038)*(1.-.94*view.skyLight.w),sky,smoothstep(-.01,.14,r.y));
  if(view.ambient.w>0.){reflected+=northernLights(r)*(1.-haze);}
  if(d<140.&&r.y>.003){
    var bank=vec4f(0.);
    if(view.previousLens.z>0.&&distance(view.previousEye.xyz,view.eye.xyz)<3.){
      bank=bankReflection(p,r);
    }
    // The return wall of a lock can be out of shot or hidden behind
    // this bank. Trace the missing part in the same solid field as glass.
    if(bank.a<.995&&view.streetOrigin.w>0.&&d<24.){
      reflected=streetSolids(reflected,p+vec3f(0.,.22,0.),r,.022,cloudTransmission(p));
    }
    reflected=mix(reflected,bank.rgb,bank.a*(1.-smoothstep(80.,140.,d)));
  }
  let light=view.sun.xyz;
  let sparkle=pow(saturate(dot(light,r)),mix(1250.,340.,wet));
  var sunlight=1.;
  if(d<110.){sunlight=sunVisibility(p,vec3f(0.,1.,0.));}
  var bed=vec3f(.028,.076,.055);
  if(d<180.&&depth<1.8){
    // Project refracted view onto the gravel plane. Water absorbs red
    // fastest. Fine stones disappear before their projected size aliases.
    let through=refract(-eye,n,.75);
    let floorPoint=q+through.xz*(depth/max(.1,-through.y));
    let gravel=(billow(floorPoint*18.).x-.5)*(1.-smoothstep(.015,.06,footprint));
    let bars=billow(floorPoint*.47).x;
    let silt=select(vec3f(.078,.061,.034),vec3f(.12,.074,.034),channel);
    let shingle=mix(silt,vec3f(.35,.286,.173),saturate(.06+.6*bars+.69*gravel));
    let transmission=exp(-vec3f(3.3,2.1,1.96)*depth);
    bed=mix(bed,shingle,transmission*(1.-smoothstep(100.,180.,d))*(1.-smoothstep(1.2,1.8,depth)));
  }
  let illumination=view.ambient.rgb+.6*view.direct.rgb*sunlight*max(0.,light.y);
  var c=mix(bed*illumination,reflected,fresnel);
  c+=view.direct.rgb*sunlight*sparkle*1.75;
  c=mix(c,illumination*vec3f(.75,.81,.75),froth);
  c*=1.-contact;
  if(view.flash.w>0.){
    let burst=r-normalize(view.flash.xyz-p);
    c+=vec3f(.52,.68,1.)*view.flash.w/(1.+65.*dot(burst,burst));
  }
  let tau=d*view.airDensity;
  let horizon=skyHorizon(saturate(dot(-eye,view.solar.xyz)),solarStrength());
  let extinction=max(horizonFade(d),(1.-exp(-aerialDepth(tau)))*smoothstep(.003,.018,tau));
  return vec4f(mix(c,horizon,extinction),1.);
}
