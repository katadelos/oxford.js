import {mobile} from '../core/device.js'
import {shadowShader} from './lampShadows.js'
import {cells,step,townCells,townX,townZ,shimmerShader} from './night.js'

export const lightingShader=`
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
    float reach=.72;
    vec4 hit=streetHit(p+.36*n,l,d,reach);
    float edge=distance(p.xz+l.xz*reach,cameraPosition.xz);
    return 1.-(1.-smoothstep(d-.75,d-.35,reach))*hit.a*local*(1.-smoothstep(21.,26.,edge));
  }
  vec3 streetLight(vec3 p,vec3 n,vec3 albedo,float gloss){
    if(gloss==1.)albedo*=.08;
    bool detached=p.z>16000.;
    int width=detached?${townCells}:${cells};
    vec2 local=detached?p.xz-vec2(${townX}.,${townZ}.):p.xz;
    ivec2 cell=ivec2(floor(local/${step}.))+width/2;
    if(any(lessThan(cell,ivec2(0)))||any(greaterThanEqual(cell,ivec2(width))))return vec3(0.);
    vec4 header=recordAt((detached?${cells*cells}:0)+cell.y*width+cell.x);
    if(header.w==0.||p.y>=header.z)return vec3(0.);
    ${mobile?'':`
    if(header.w<0.){
      ivec2 child=min(ivec2(fract(local/${step}.)*2.),ivec2(1));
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
      float radius=kind==2?30.:kind==1?14.:kind==0?11.:9.;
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
      if(lampShadowsActive)visibility*=visibilityAt(float(code>>2),-delta,incidence);
      else if(visibility>0.)visibility*=lampOcclusion(p,n,l,d);
      float flame=kind==2?1.:1.+.024*sin(6.*windTime+source.x)*sin(8.3*windTime+source.z);
      float cutoff=1.-smoothstep(.58*radius,radius,d);
      float beam=visibility*mix(.16,1.,smoothstep(-.55,.06,l.y))/max(.09,rr);
      float bounce=lamp.w*visibility/(1.+rr*.12);
      float specular=0.;
      if(gloss>0.&&incidence>0.&&visibility>0.){
        vec3 halfDir=normalize(normalize(cameraPosition-p)+l);
        float width=gloss==1.?310.:13.+110.*gloss*gloss;
        specular=gloss*.024*(width+2.)*pow(max(0.,dot(halfDir,n)),width);
      }
      vec3 intensity=source.w<0.?shimmer(windTime-.18*d)*lamp.r:lamp.rgb;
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
