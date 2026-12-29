import {roomSchedule} from './roomPlans.js'
import {C,S} from '../survey/southRoads.js'

// One lookup per vertex, before subdivision into individual panes. The
// opening itself is the unit where no more detailed schedule exists.
// 48 keys per suite = 16 arrangements × 3 ceiling heights. Keep one
// separate bit for the observed lamp assignment of this aperture.
export const windowSeed=roomSchedule(false)+`
vec3 roomChoice(vec3 centre,vec2 size,bool leaded,vec2 offset,float chamber){
  #ifdef LEVEL
    centre.y-=heightAt(centre.xz);
  #endif
  vec3 plan=windowPlan(centre,offset,chamber);
  if((plan.z==0.||plan.z>=865.)&&chamber>0.){
    // The six low bits locate this light across the room. Project its
    // glass onto the same axis as the front and retain the cheek angle
    // for the ray. The surveyed schedule above has priority.
    float turn=mod(floor(chamber/64.),4.);
    float shift=(mod(chamber,64.)-32.)/16.;
    float scale=turn==0.?1.:turn==1.?.73:turn==2.?.59:.01;
    float base=plan.z==0.?865.+4.*floor(chamber/256.):plan.z;
    plan=vec3(shift+scale*offset.x,offset.y,-base-turn);
  }
  if(plan.z==0.){
    vec2 site=vec2(336.,326.)+mat2(${C},-${S},${S},${C})*(centre.xz-vec2(-83.,58.));
    vec2 east=mat2(.918,-.396,.396,.918)*(site-vec2(1579.7,675.69));
    // Cowley Congregational, including the plate tracery, and the
    // very tall leaded lights of halls and churches elsewhere.
    if((east.x>168.&&east.x<189.&&east.y>14.&&east.y<50.)||(leaded&&size.y>3.5))
      return vec3(offset,0.);
    float floorIndex=floor((centre.y+.15)/3.08);
    uvec3 cell=uvec3(ivec3(round(centre.xz*2.),floorIndex));
    uint k=(cell.x*73856093u)^(cell.y*19349663u)^(cell.z*83492791u);
    uint choice=(k^(k>>16u))*2654435761u;
    float t=float(choice>>24u)/256.;
    bool college=all(lessThan(abs(site-vec2(625.,222.)),vec2(216.,263.)));
    bool shops=all(lessThan(abs(site-vec2(390.,218.)),vec2(165.,130.)));
    bool small=size.y<1.42;
    float suite;
    if(college&&(leaded||!small))suite=t<.44?10.:t<.68?11.:t<.81?17.:t<.94?8.:1.;
    else if(shops&&floorIndex<=2.)suite=t<.32?12.:t<.54?14.:t<.71?15.:t<.85?17.:0.;
    else if(floorIndex>=2.)suite=t<.44?7.:t<.76?8.:t<.91?9.:17.;
    else if(floorIndex>=1.)suite=t<.32?7.:t<.62?8.:t<.8?15.:t<.9?17.:0.;
    else if(size.x>2.3||size.y>2.5)suite=t<.26?12.:t<.54?16.:t<.8?14.:5.;
    else if(small)suite=t<.31?3.:t<.54?2.:t<.69?16.:t<.87?0.:15.;
    else suite=t<.28?0.:t<.47?1.:t<.67?2.:t<.83?3.:t<.93?15.:12.;
    float height=size.y>2.22?2.:small?0.:1.;
    plan=vec3(offset,1.+suite*48.+float((choice>>16u)&15u)*3.+height);
  }
  plan.z/=2048.;
  return plan;
}
`

// WebGL shares the last 24 MiB of the normal material array. One
// layer is 2 × 2 squares in compact mode, 4 × 4 at full resolution.
export const roomShader=`
vec4 interiorTile(float index,vec2 uv,float lod){
  float pad=exp2(ceil(lod))*.5/256.;
  vec2 local=clamp(uv,vec2(pad),vec2(1.-pad));
  vec3 dims=vec3(textureSize(mineral,0));
  float stride=dims.x/256.;
  vec2 cell=mod(vec2(index,floor(index/stride)),stride);
  float layer=dims.z-96./(stride*stride)+floor(index/(stride*stride));
  return textureLod(mineral,vec3((cell+local)/stride,layer),lod);
}
// Stretch only the plaster above the doors. A writing table and chair
// keep the same working heights under a garret roof or a high ceiling.
float wallY(float y,float height){
  float above=y+.5*height;
  return above<2.3?1.-above/3.26:(height-above)*.29448/(height-2.3);
}
vec3 interior(vec2 o,vec3 dir,float seed,float footprint){
  if(seed==0.)return vec3(.054,.06,.066);
  float id=round(abs(seed)*2048.);
  float lamp=id>1024.?dusk:0.;
  float key=mod(id,1024.)-1.;
  float turn=seed<0.?-1.:0.;
  float loom=0.;
  if(key>=864.){
    turn=mod(key,4.);
    float profile=floor((key-864.)*.25);
    float type=mod(profile,18.);
    if(profile>=29.){type=14.;loom=profile-28.;}
    float ceiling=type==2.||type==3.||type==9.||loom>0.?0.:1.;
    key=type*48.+mod(5.*profile+3.,16.)*3.+ceiling;
  }
  float suite=floor(key/48.);
  float page=5.*suite;
  float height=2.76+.56*mod(key,3.);
  float variation=mod(floor(key/3.),16.);
  vec4 plan=fract((variation+1.)*vec4(.43,.618,.213,.77));
  bool service=suite==2.||suite==3.||suite==9.||suite>=14.;
  vec2 halfSize=vec2(2.05+.56*plan.x,.5*height);
  float back=3.58+1.28*plan.y;
  float start=0.;
  vec3 direction=dir;
  if(turn!=0.){
    // The bank has its own section. The smaller domestic bays use
    // representative splays and about 700 mm from axis to mitre.
    vec2 axis=turn<0.?vec2(.654,.756):turn==1.?vec2(.73,.683):
      turn==2.?vec2(.59,.807):vec2(.01,1.);
    float s=sign(o.x)*axis.y;
    direction.xz=vec2(axis.x*dir.x-s*dir.z,max(.02,s*dir.x+axis.x*dir.z));
    start=turn==3.?.46:clamp((abs(o.x)-(turn<0.?1.064:.7))*axis.y/axis.x,0.,.908);
  }
  float mirror=plan.z<.5?-1.:1.;
  direction.x*=mirror;
  vec2 origin=clamp(o*vec2(mirror,1.),.015-halfSize,halfSize-.015);
  vec3 t=vec3(halfSize-origin*sign(direction.xy),back-start)/max(abs(direction),vec3(.00001));
  float depth=min(t.x,min(t.y,t.z));
  vec2 point=origin+depth*direction.xy;
  float run=start+depth*direction.z;
  float lod=clamp(log2(max(.8,footprint*70./max(.35,direction.z))),0.,4.);
  vec2 uv=vec2(.5+point.x/(2.*halfSize.x),wallY(point.y,height));
  vec3 c;
  if(t.y==depth){
    uv.y=run/back;
    if(direction.y>0.){
      float lid=suite==3.||suite==9.||suite==14.||suite==16.?94.:
        suite==4.||suite==11.||suite==13.?95.:92.;
      vec2 plane=uv;
      if(lid>92.)plane.y=min(.46875,uv.y*.5);
      c=interiorTile(lid,plane,lod).rgb;
    }else{
      vec2 rug=(uv-vec2(.5,.55))*1.38+.5;
      if(!service&&suite!=4.&&all(lessThan(abs(rug-.5),vec2(.5))))c=interiorTile(91.,rug,lod).rgb;
      else c=interiorTile(90.,uv,lod).rgb;
    }
  }else{
    float tile=page;
    if(t.x==depth){tile+=direction.x<0.?1.:2.;uv.x=run/back;}
    c=interiorTile(tile,uv,lod).rgb;
  }
  vec2 inset=min(uv,1.-uv);
  c*=(1.-.27*run/back)*(.73+.27*smoothstep(0.,.09,min(inset.x,inset.y)));
  vec2 slope=direction.xy/direction.z;
  float desk=back*(.46+.18*plan.z);
  float chair=.95+.41*plan.x;
  for(int i=0;i<2;i++){
    if(suite==17.&&i==1)continue;
    float d=i==0?desk:chair;
    if(run<=d||start>=d)continue;
    vec2 at=origin+slope*(d-start);
    vec2 tex=vec2(.5+at.x/(2.*halfSize.x),wallY(at.y,height));
    vec4 layer=interiorTile(loom==float(i+1)?89.:page+3.+float(i),tex,lod);
    float brightness=i==0?.89:.97;
    // Local light on the actual pendant or oil lamp. Unoccupied
    // windows receive no glow even when their neighbours are awake.
    if(lamp>0.&&i==0&&(suite==5.||suite==6.||suite==10.||suite==13.||suite==17.)){
      vec2 centre=suite==5.?vec2(111.,64.):suite==6.?vec2(129.,51.):
        suite==10.?vec2(91.,58.):suite==13.?vec2(103.,54.):vec2(171.,67.);
      brightness+=lamp*(1.-smoothstep(5.,17.,length(tex*256.-centre)));
    }
    if(lamp>0.&&suite==16.&&i==1)
      brightness+=lamp*(1.-smoothstep(5.,12.,length(tex*256.-vec2(103.,76.))));
    c=c*(1.-layer.a)+layer.rgb*brightness;
  }
  // Drawn to one gathering point for the whole bay. A net reaches from
  // the sill to a scalloped heading. The blind rolls down from above.
  float rail=seed<0.?.94:.17;
  if(!service&&suite!=4.&&suite!=13.&&start<rail&&run>rail){
    float blur=max(.008,footprint);
    vec2 curtain=origin+slope*(rail-start);
    float side=abs(curtain.x+.12*(plan.y-.5));
    float pinch=.086*cos(curtain.y*2.26+.9);
    bool closed=id<=1024.&&(suite==7.||suite==8.||plan.w<.17);
    float gap=.46+.91*plan.w+pinch-(closed?1.57*dusk:.18*lamp);
    float pleat=cos(55.*(side-pinch))*(1.-smoothstep(.022,.059,footprint));
    vec3 cloth=mix(vec3(.42,.21,.17),vec3(.88,.79,.62),plan.x);
    if(suite==10.||suite==11.)cloth*=vec3(.68,.95,.83);
    if(plan.z>.25||closed)c=mix(c,cloth*(.82+.18*pleat),smoothstep(-blur,blur,side-gap));
    if(plan.y<.34){
      float hem=curtain.y-(plan.x*1.61-.42);
      float edge=1.-smoothstep(.008,.024+blur,abs(hem));
      c=mix(c,vec3(.79,.72,.59)*(.96-.28*edge),.87*smoothstep(-blur,blur,hem));
    }else if(suite<2.||suite==7.||suite==8.){
      float hem=.26+.035*cos(curtain.x*26.)-curtain.y;
      vec4 lace=interiorTile(93.,fract(curtain*.58),lod);
      c=mix(c,vec3(.91,.86,.72),.47*lace.a*smoothstep(-blur,blur,hem));
    }
  }
  return c*c;
}
`
