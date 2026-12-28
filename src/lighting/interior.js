// As in native.wgsl. WebGL shares two final layers of the existing
// surface texture array, keeping the deferred pass within 16 samplers.
export const windowSeed=`
// Group adjacent lights at roughly a room's width. A linear phase
// alone repeats on regularly spaced terraces. Separate the use from
// the choice of furnishings and retain both in a half precision seed.
float roomChoice(vec3 centre,vec2 size,bool leaded){
  uvec3 cell=uvec3(ivec3(floor(centre/3.)));
  uint k=(cell.x*73856093u)^(cell.y*83492791u)^(cell.z*19349663u);
  uint choice=(k^(k>>16u))*2654435761u;
  float t=float(choice>>24u)/256.;
  float suite=floor(t*4.4);
  if(leaded){suite=(t>.64?3.:1.);}
  else if(size.y<1.24){suite=(t>.39?6.:2.);}
  else if(size.y>2.7||size.x>2.25){suite=(t>.34?5.:3.);}
  return (suite+float((choice>>12u)&127u)/128.)*.125;
}

`
export const roomShader=`
vec4 interiorTile(float col,float row,vec2 uv,float lod){
  float pad=exp2(ceil(lod))*.5/128.;
  vec2 local=clamp(uv,vec2(pad),vec2(1.-pad));
  float layer=float(textureSize(mineral,0).z)-2.+floor(row*.25);
  return textureLod(mineral,vec3((vec2(col,mod(row,4.))+local)*.25,layer),lod);
}
// One three-dimensional cell per opening. A taller service room and a
// small attic have different cornice heights and furniture depths. Two
// near planes independently cross the sightline to the back and returns.
vec3 interior(vec2 o,vec3 dir,float seed,float footprint){
  float row=min(6.,floor(seed*8.));
  vec4 plan=fract(seed*vec4(39.,107.,53.,83.));
  float mirror=(plan.z>.5?1.:-1.);
  vec3 direction=dir*vec3(mirror,1.,1.);
  vec2 halfSize=vec2(1.95+.48*plan.x,(row==5.?1.97:1.58));
  vec2 origin=clamp(o*vec2(mirror,1.),.02-halfSize,halfSize-.02);
  float back=3.28+1.36*plan.y;
  vec3 t=vec3(halfSize-origin*sign(direction.xy),back)/max(abs(direction),vec3(.00001));
  float depth=min(t.x,min(t.y,t.z));
  vec2 point=origin+depth*direction.xy;
  float run=depth*direction.z;
  float lod=clamp(log2(max(.8,footprint*36./max(.35,direction.z))),0.,4.);
  vec2 scale=vec2(2.,-2.)*halfSize;
  vec2 uv=vec2(.5)+point/scale;
  vec3 c=vec3(0.);
  if(t.y==depth){
    uv.y=run/back;
    if(direction.y>0.){
      c=vec3(.72,.67,.59);
      if(row>=5.){c*=.7+.3*smoothstep(.01,.1,abs(fract(run*1.7)-.5));}
    }else{
      c=vec3(.41,.29,.215);
      float rug=min(.33-abs(uv.x-.5),.36-abs(uv.y-.56));
      if(row<4.){c=mix(c,vec3(.44,.195,.137),smoothstep(-.015,.015,rug));}
    }
  }else{
    bool side=t.x==depth;
    if(side){uv.x=run/back;}
    // In some plans the chimney breast or dresser stands on the
    // return. The door then faces the window across the table.
    bool passage=side!=(plan.w<.42);
    c=interiorTile(passage?1.:0.,row,uv,lod).rgb;
  }
  vec2 inset=min(uv,1.-uv);
  c*=(1.-.31*run/back)*(.79+.21*smoothstep(0.,.07,min(inset.x,inset.y)));
  vec2 slope=direction.xy/direction.z;
  float desk=1.84+.71*plan.z;
  if(run>desk&&plan.w>.16){
    vec4 layer=interiorTile(2.,row,.5+(origin+slope*desk)/scale,lod);
    c=c*(1.-layer.a)+layer.rgb*.86;
  }
  float nearPlane=.69+.59*plan.x;
  if(run>nearPlane&&plan.y>.28&&row<6.){
    vec4 layer=interiorTile(3.,row,.5+(origin+slope*nearPlane)/scale,lod);
    c=c*(1.-layer.a)+layer.rgb*.96;
  }
  // Project the drapery just inside the reveal. Vary the drop of the
  // plain roller independently of the gap between gathered curtains.
  float blur=max(.009,footprint);
  vec2 drape=origin+slope*.13;
  if(row<5.&&plan.w<.49){
    float hem=drape.y-(plan.x*1.64-.57);
    float edge=1.-smoothstep(.008,.027+blur,abs(hem));
    vec3 blind=vec3(.79,.718,.586)*(.96-.29*edge);
    c=mix(c,blind,smoothstep(-blur,blur,hem)*.9);
  }
  if(row<4.&&plan.z>.21){
    float pinch=.065*cos(drape.y*2.5+.88);
    float side=abs(drape.x+.24*(plan.y-.5));
    float edge=side-(.14+.55*plan.w+pinch);
    float pleat=cos(52.*(side-pinch))*(1.-smoothstep(.024,.067,footprint));
    vec3 fabric=mix(vec3(.41,.26,.22),vec3(.87,.79,.66),plan.x)*(.85+.15*pleat);
    c=mix(c,fabric,smoothstep(-blur,blur,edge));
  }
  return c*c;
}
`
