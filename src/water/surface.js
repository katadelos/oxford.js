import {cloudField,auroraField,aerialField} from '../lighting/skyFields.js'
import {filmShader} from '../lighting/vision.js'
import {reflectionField} from '../lighting/reflections.js'
import {transportShader} from '../lighting/transport.js'
import {terrainShader} from '../landscape/terrain.js'
import {waterConstants} from './disturbances.js'

// WebGL counterpart to src/renderers/webgpu/water.wgsl. Depth is conventional
// OpenGL here and the scene textures have their origin at bottom left.
export const waterFragment=`
  varying vec3 p,profile;
  varying vec2 current;
  uniform float clock,dusk,windTime,localBounce;
  uniform vec3 skyLight,zenith,sunDir;
  ${aerialField}
  ${filmShader}
  uniform vec4 flash;
  ${terrainShader}
  ${cloudField}
  #define WATER_REFLECTION
  ${transportShader}
  ${reflectionField}
  ${auroraField}
  ${waterConstants()}
  #include <fog_pars_fragment>

  // Surface slope, occlusion and aeration at the two working waterlines.
  vec4 disturbance(vec2 q,float t,float footprint){
    vec4 event=vec4(0.);
    if(distance(q,flock[0].xy)<18.){
      for(int i=0;i<flock.length();i++){
        vec4 bird=flock[i];
        vec2 delta=q-bird.xy;
        if(dot(delta,delta)>2.25)continue;
        float along=dot(delta,bird.zw),side=dot(delta,vec2(-bird.w,bird.z));
        float body=length(vec2(along*.55,side));
        vec2 wake=delta+bird.zw*.095;
        float radius=length(wake),phase=radius*32.-t*6.2+float(i)*2.37;
        float fade=(1.-smoothstep(.19,1.48,radius))*(1.-smoothstep(.047,.18,footprint));
        vec2 slope=wake/max(.02,radius)*(.041*sin(phase)+.012*sin(1.71*phase))*fade;
        if(i==1){
          vec2 bill=delta-.318*bird.zw;
          float d=length(bill);
          slope+=bill/max(.015,d)*.037*sin(d*58.-t*9.)*(1.-smoothstep(.05,.42,d))*fade;
        }
        event+=vec4(slope,.72*(1.-smoothstep(.095,.225,body)),0.);
      }
    }
    vec2 offset=q-wheelFrame.xy;
    if(dot(offset,offset)<64.){
      float x=dot(offset,wheelFrame.zw),z=dot(offset,vec2(-wheelFrame.w,wheelFrame.z));
      float contact=abs(abs(x)-paddle.x);
      float span=1.-smoothstep(paddle.y-.17,paddle.y+.29,abs(z));
      float tail=smoothstep(paddle.x-.3,paddle.x+.45,x)*(1.-smoothstep(2.,7.,x));
      float power=span*max(1.-smoothstep(.11,paddle.w+.24,contact),.79*tail);
      vec2 stream=vec2(x-paddle.z*t,z);
      vec3 churn=billow(stream*vec2(2.9,5.1));
      float lace=billow(stream*16.+.63*churn.yz).x;
      float foam=power*smoothstep(.31,.72,.57*churn.x+.43*lace);
      event+=vec4(.098*churn.yz*power,0.,foam);
    }
    return event;
  }

  void main(){
    vec3 eye=cameraPosition-p;
    float d=length(eye);
    eye/=d;
    vec2 q=p.xz;
    float footprint=max(length(dFdx(p)),length(dFdy(p)));
    bool channel=profile.b<0.;
    float depth=2.;
    if(channel)depth=max(0.,profile.r);
    else if(d<200.)depth=mix(max(0.,p.y-heightAt(q)),2.,smoothstep(100.,200.,d));
    float shallow=1.-smoothstep(.04,1.2,depth);
    vec2 waves=vec2(0.);
    float froth=0.,contact=0.;
    if(d<360.){
      vec2 drift=q+vec2(.08,-.15)*clock;
      vec3 swell=billow(drift*.57);
      if(channel){
        // Two overlapping flow cycles travel with the section's measured
        // direction without stretching the surface around a bend.
        float phase=fract(clock*.24),weight=abs(2.*phase-1.);
        vec2 u=q-current*phase/.24,v=q-current*fract(phase+.5)/.24;
        vec3 flow=mix(billow(u*1.85),billow(v*1.85),weight);
        swell=mix(swell,flow,.52);
        if(profile.g>.33){
          float flake=mix(billow(u*11.3).x,billow(v*11.3).x,weight);
          float lace=mix(billow(u*28.).x,billow(v*28.).x,weight);
          float foam=smoothstep(.47,.72,.36*flow.x+.43*flake+.21*lace);
          froth=.91*smoothstep(.36,.9,profile.g)*mix(foam,.32,smoothstep(.04,.19,footprint));
        }
        waves+=flow.yz*(.014+.054*profile.g);
      }
      float gust=billow(drift*.16).x;
      vec3 ripples=billow((turn*drift)*vec2(2.4,4.8)+swell.x+clock*.45);
      vec3 fine=billow(drift.yx*vec2(9.2,4.7)+swell.x*2.-clock*.72);
      waves+=(.48+.78*gust)*(.011*swell.yz+.014*(ripples.yz*turn)*(1.-smoothstep(.04,.25,footprint))
        +.009*fine.zy*(1.-smoothstep(.013,.12,footprint)));
      if(wetness>0.&&footprint<.08){
        waves+=.085*wetness*(rainRing(q*1.9,clock)+rainRing(q*2.6+.37,clock+.28))*(1.-smoothstep(.012,.08,footprint));
      }
      waves*=(1.+wetness*.48)*(1.-.5*shallow)*(1.-smoothstep(110.,360.,d));
      if(d<100.){
        vec4 activity=disturbance(q,clock,footprint)*(1.-smoothstep(59.,100.,d));
        waves+=activity.xy;
        contact=activity.z;
        froth=max(froth,activity.w);
      }
    }
    vec3 n=normalize(vec3(waves.x,1.,waves.y));
    vec3 r=reflect(-eye,n);
    float fresnel=.021+.979*pow(1.-clamp(dot(n,eye),0.,1.),5.);
    vec3 sky=mix(horizon,zenith,smoothstep(.025,.78,r.y));
    vec3 reflected=mix(vec3(.042,.062,.038)*(1.-.94*dusk),sky,smoothstep(-.01,.14,r.y));
    if(aurora>.5)reflected+=northernLights(r)*(1.-haze);
    if(d<140.&&r.y>.003){
      vec4 bankHit=reflectedScene(p+vec3(0.,.028,0.),r,0.,false);
      if(bankHit.a<.995&&localBounce>0.&&d<24.)
        reflected=streetSolids(reflected,p+vec3(0.,.22,0.),r,.022,1.-cloud*.74);
      reflected=mix(reflected,bankHit.rgb,bankHit.a*(1.-smoothstep(80.,140.,d)));
    }
    vec3 bed=vec3(.028,.076,.055);
    if(d<180.&&depth<1.8){
      vec3 through=refract(-eye,n,.75);
      vec2 floorPoint=q+through.xz*(depth/max(.1,-through.y));
      float gravel=(billow(floorPoint*18.).x-.5)*(1.-smoothstep(.015,.06,footprint));
      float bars=billow(floorPoint*.47).x;
      vec3 silt=channel?vec3(.12,.074,.034):vec3(.078,.061,.034);
      vec3 shingle=mix(silt,vec3(.35,.286,.173),clamp(.06+.6*bars+.69*gravel,0.,1.));
      vec3 transmission=exp(-vec3(3.3,2.1,1.96)*depth);
      bed=mix(bed,shingle,transmission*(1.-smoothstep(100.,180.,d))*(1.-smoothstep(1.2,1.8,depth)));
    }
    float beam=sunlight;
    if(cloud>.2&&cloud<.55&&sunlight>.4)beam*=1.-.68*smoothstep(.43,.64,cloudBank(cloudBase(p,sunDir,windTime)).x);
    vec3 illumination=skyLight+.6*sunColor*beam*max(0.,sunDir.y);
    vec3 c=mix(bed*illumination,reflected,fresnel);
    c+=sunColor*beam*1.75*pow(max(0.,dot(r,sunDir)),mix(1250.,340.,wetness));
    c=mix(c,illumination*vec3(.75,.81,.75),froth)*(1.-contact);
    if(flash.w>0.){
      vec3 delta=r-normalize(flash.xyz-p);
      c+=vec3(.52,.68,1.)*flash.w/(1.+65.*dot(delta,delta));
    }
    #ifdef USE_FOG
      c=aerialLight(p-cameraPosition,c,fogDensity);
    #endif
    gl_FragColor=vec4(film(c),1.);
    #include <colorspace_fragment>
  }
`
