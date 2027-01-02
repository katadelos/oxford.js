import {profile} from '../../engine/profile.js'
import {lampTable} from '../../lighting/photometry.js'
import {shadowShader} from './lampShadows.js'
import {cells,step,townCells,pageSide,shimmerShader} from '../../lighting/night.js'

export const lightingShader=`
  ${lampTable(false)}
  ${shadowShader}
  ${shimmerShader}
  uniform highp sampler2D localLights;
  uniform bool lampShadowsActive;
  uniform float photometric,hour;
  vec3 burner(float fixture){
    if(fixture< -1.31)return vec3(1.,.36,.08)*32.;
    if(fixture< -1.19)return vec3(1.,.91,.76)*400.;
    if(fixture< -1.06)return vec3(1.,.61,.28)*56.;
    return vec3(1.,.66,.34)*80.;
  }
  vec4 recordAt(int index){
    return texelFetch(localLights,ivec2(index%1024,index/1024),0);
  }
  // Each code addresses the compiler's room radiance and closing hour.
  float occupied(float closeAt){
    float clock=hour<12.?hour+24.:hour;
    float morning=28.+fract(closeAt*.57)*2.;
    return max(1.-smoothstep(closeAt,closeAt+.15,clock),smoothstep(morning,morning+1.,clock));
  }
  vec3 roomRadiance(float code,bool chapel){
    vec4 room=recordAt(${cells*cells+townCells*townCells}+int(floor(code*1024.+.5)));
    return room.rgb*occupied(chapel?21.5:room.w);
  }
  float lampOcclusion(vec3 p,vec3 n,vec3 l,float d){
    float local=localBounce*smoothstep(.85,1.55,d)*(1.-smoothstep(15.,24.,distance(p,cameraPosition)));
    if(local<=0.)return 1.;
    // Follow coverage over the segment, biasing away from the receiver
    // and tapering at the luminous enclosure just as in the native pass.
    vec3 bias=mix(.34,.158,fineWeight(p,0.))*n;
    float coverage=0.;
    for(int i=0;i<16;i++){
      float t=(float(i)+.5)/16.;
      vec3 point=p+bias*(1.-t)+l*(d*t);
      float solid=reflectionSample(point,fineWeight(point,0.)).a;
      float receiver=smoothstep(.05,.42,t*d);
      float emitter=smoothstep(.39,.91,(1.-t)*d);
      float edge=1.-smoothstep(21.,26.,distance(point.xz,cameraPosition.xz));
      coverage=max(coverage,solid*receiver*emitter*edge);
    }
    return 1.-local*smoothstep(.045,.92,coverage);
  }
  // Paired headlamps tilt with their vehicle. Coach lanterns cast a
  // shorter, wider pool. Keep the street occlusion test inside the beam.
  vec3 roadLamps(vec3 p,vec3 n,vec3 tint){
    float energy=0.;
    for(int i=49;i<61;i+=2){
      vec4 a=skids[i];
      if(a.w==0.)break;
      vec4 b=skids[i+1];
      vec3 delta=p-a.xyz;
      float d=dot(delta.xz,b.xy);
      float reach=b.w<2.?4.5:17.;
      if(d<0.||d>reach)continue;
      float wide=b.w<2.?.86:.26;
      float side=dot(delta.xz,vec2(-b.y,b.x));
      float v=(delta.y-d*(b.z-.14))/(.24+d*wide*.74);
      vec2 u=(side+vec2(-a.w,a.w))/(.21+d*wide);
      vec2 lobes=1.-smoothstep(.08,1.,u*u+v*v);
      float gain=(lobes.x+lobes.y)*(1.-smoothstep(.65*reach,reach,d));
      if(gain<=0.)continue;
      float distanceToLight=max(.01,length(delta));
      vec3 l=-delta/distanceToLight;
      float cosine=max(0.,dot(n,l));
      if(cosine>0.){
        float visible=lampOcclusion(p,n,l,distanceToLight);
        energy+=visible*b.w*gain*cosine/(1.+dot(delta,delta));
      }
    }
    return energy*vec3(1.,.71,.39)*tint;
  }
  // Evaluate the compiler's wall patches at the receiver. The finite
  // projected area softens the inverse-square near field. No light
  // leaves the back of a patch or falls on the back of the receiver.
  vec3 lampReturn(vec4 patches,vec3 delta,vec3 n){
    vec3 indirect=vec3(0.);
    for(int j=0;j<4;j++){
      int code=int(patches[j]);
      if(code<512)continue;
      float angle=(float(8*j+(code&7))+.5)*.19634954;
      float d=.5*float((code>>3)&63);
      vec2 axis=vec2(cos(angle),sin(angle));
      vec3 v=delta+vec3(axis.x*d,-.45,axis.y*d);
      float r2=dot(v,v),area=1.+.29*d*d;
      float solid=max(0.,dot(v.xz,axis))*max(0.,dot(v,n));
      vec3 rgb=vec3((code>>9)&31,(code>>14)&31,code>>19)/31.;
      indirect+=rgb*rgb*(solid/(max(.04,r2)*(r2+area)));
    }
    return indirect;
  }
  // The cap over the suspended arc directs most of its light downwards.
  float lampBeam(int kind,float up,vec4 shade){
    if(shade.y<1.)return shade.y*mix(shade.z,shade.w,smoothstep(-.65,.56,up));
    if(kind==2)return .045+.59*smoothstep(-.38,.88,up);
    return mix(.16,1.,smoothstep(-.55,.06,up));
  }
  vec3 streetLight(vec3 p,vec3 n,vec3 albedo,float gloss){
    if(gloss==1.)albedo*=.08;
    vec2 local=p.xz/${step}.;
    ivec2 cell=ivec2(floor(local))+${cells/2};
    vec4 header;
    if(any(lessThan(cell,ivec2(0)))||any(greaterThanEqual(cell,ivec2(${cells})))){
      ivec2 page=ivec2(floor(local/${pageSide}.))+${townCells/2};
      if(any(lessThan(page,ivec2(0)))||any(greaterThanEqual(page,ivec2(${townCells}))))return vec3(0.);
      ivec2 block=ivec2(recordAt(${cells*cells}+page.y*${townCells}+page.x).zw);
      if(block.y==0)return vec3(0.);
      ivec2 size=ivec2(1)+ivec2((block.x>>10)&31,block.x>>15);
      cell=(ivec2(floor(local))&ivec2(31))-ivec2(block.x&31,(block.x>>5)&31);
      if(any(lessThan(cell,ivec2(0)))||any(greaterThanEqual(cell,size)))return vec3(0.);
      header=recordAt(cell.y*size.x+cell.x-block.y);
    }else header=recordAt(cell.y*${cells}+cell.x);
    if(header.w==0.||p.y>=header.z)return vec3(0.);
    ${profile.compact?'':`
    if(header.w<0.){
      ivec2 child=min(ivec2(fract(local)*2.),ivec2(1));
      header=recordAt(int(-header.w)+child.y*2+child.x);
      if(header.w==0.||p.y>=header.z)return vec3(0.);
    }`}
    ivec3 list=ivec3(header.xyw);

    vec3 colour=vec3(0.);
    for(int i=list.x;i<list.y;i++){
      vec4 source=recordAt(i);
      vec3 delta=source.xyz-p;
      float rr=dot(delta,delta);
      int code=int(abs(source.w)),kind=code&3;
      vec4 shade=lampOptics[int(4.*fract(abs(source.w)))];
      float radius=kind==2?30.:kind==1?28.:kind==0?21.:14.;
      if(rr>=radius*radius)continue;
      float d=sqrt(max(.001,rr));
      vec3 l=delta/d;
      float incidence=max(0.,dot(l,n));
      int base=${cells*cells+townCells*townCells}+1025+3*((code>>2)-1);
      vec4 lamp=recordAt(base);
      // Compiler rays include the receiving wall. Fade behind its plane,
      // leaving local shadow maps to resolve moving occluders and details.
      float horizontal=length(delta.xz);
      float visibility=1.;
      if(horizontal>.5){
        int ray=int(floor(atan(-delta.z,-delta.x)*5.092958))&31;
        int packedRay=int(recordAt(base+1+ray/16)[(ray/4)&3]);
        float limit=.5*float((packedRay>>((ray&3)*6))&63);
        visibility=1.-smoothstep(limit+.35,limit+1.7,horizontal);
      }
      float open=visibility;
      if(lampShadowsActive)visibility*=visibilityAt(float(code>>2),-delta,incidence);
      else if(visibility>0.)visibility*=lampOcclusion(p,n,l,d);
      float flame=kind==2?1.:1.+.024*sin(6.*windTime+source.x)*sin(8.3*windTime+source.z);
      float cutoff=1.-smoothstep(.58*radius,radius,d);
      float beam=visibility*lampBeam(kind,l.y,shade)/max(.04,rr+shade.x*shade.x);
      vec3 bounce=vec3(0.);
      if(open>0.){
        bounce=lampReturn(lamp,delta,n)*lampBeam(kind,0.,shade)*open*(.55+.45*visibility);
        // A broad return from the illuminated pavement below the burner.
        float ground=max(0.,.25-.55*n.y)*visibility/(10.+rr);
        bounce+=vec3(.19,.17,.14)*lampBeam(kind,.8,shade)*ground*(1.-.4*surfaceWater);
      }
      float specular=0.;
      if(gloss>0.&&incidence>0.&&visibility>0.){
        vec3 halfDir=normalize(normalize(cameraPosition-p)+l);
        float width=gloss==1.?310.:13.+110.*gloss*gloss;
        width/=1.+.5*width*shade.x*shade.x/max(.04,rr);
        specular=gloss*.024*(width+2.)*pow(max(0.,dot(halfDir,n)),width);
      }
      vec3 intensity=candlepower[kind];
      if(source.w<0.)intensity=shimmer(windTime-.18*d)*intensity.r;
      colour+=intensity*flame*cutoff*(albedo*(beam*incidence+bounce)+beam*specular);
    }
    for(int i=list.y;i<list.z;i+=2){
      vec4 source=recordAt(i);
      vec3 delta=source.xyz-p;
      if(delta.y<=0.)break;
      vec4 pane=recordAt(i+1);
      float across=abs(dot(delta.xz,pane.xy));
      float depth=abs(dot(delta.xz,vec2(-pane.y,pane.x)));
      vec2 outside=vec2(max(across-pane.z,0.),depth);
      float radius2=dot(outside,outside);
      if(radius2>=5.9*5.9)continue;
      // Integrate a broad source over the width of the opening. The
      // angular width tapers continuously into the sides of the pool.
      float blur=.32+.29*delta.y+.48*depth;
      vec2 edges=vec2(across+pane.z,across-pane.z);
      vec2 angles=edges*inversesqrt(edges*edges+blur*blur);
      float aperture=.5*(angles.x-angles.y);
      float reach=1.15+.42*delta.y;
      float spread=depth/reach;
      // Project the compiled aperture height, limiting solid angle
      // close to the glass and conserving flux as receiver height falls.
      float spill=aperture*min(.92,abs(pane.w)/max(1.,delta.y))/(1.+spread*spread);
      spill*=smoothstep(0.,.65,delta.y);
      spill*=1.-smoothstep(3.,5.9,sqrt(radius2));
      float d=max(.001,length(delta));
      vec3 l=delta/d;
      float incidence=max(0.,dot(l,n));
      vec3 radiance=roomRadiance(source.w,pane.w<0.);
      // Leave the final pane voxel out of the test, also at a grazing angle.
      float segment=d*(1.-.9/max(.9,depth));
      if(radiance.r*spill>.001&&segment>.85)spill*=lampOcclusion(p,n,l,segment);
      float shine=gloss*.18*max(n.y,0.)*smoothstep(0.,.2,incidence);
      colour+=radiance*spill*(albedo*(.035+.76*incidence)+shine);
    }
    return colour*photometric;
  }
`
