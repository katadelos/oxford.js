// Paint density is the fourth channel of the exposure. Use the unposed
// surface for the drawing, so that the kiln paint follows the glass cartoon
// through changes of lean, head turn and foreshortening.
export const surfaces=['plain','face','gown','veil','brocade','blanket','hair','cap']
export const glassPaint=`
${surfaces.map((name,i)=>`const int ${name.toUpperCase()}=${i};`).join('\n')}
varying vec3 local;
uniform int surface;
uniform vec3 expression;

// Soft tapered strokes. Coordinates on the head are in millimetres,
// centred between the eyes before the pedestrian's head turn.
float stroke(float distance,float radius){
  float aa=max(.0001,.58*fwidth(distance));
  return 1.-smoothstep(radius-aa,radius+aa,abs(distance));
}
float portrait(){
  vec2 p=vec2(abs(local.x),local.y-1.579)*1000.;
  if(local.z<.047)return .1;
  float open=expression.x, grief=expression.y, gaze=expression.z;
  float u=(p.x-32.)/17.;
  float almond=max(0.,1.-u*u);
  float lid=.6*u-3.6*almond+open*10.*almond-2.*grief*u;
  float paint=0.;
  if(abs(u)<1.13){
    float taper=max(0.,1.-u*u*.78);
    float iris=length(vec2(p.x-31.-sign(local.x)*gaze,p.y-.4));
    if(p.y<lid && p.y>lid-open*10.*almond)
      paint=stroke(iris,5.5);
    paint=max(paint,.94*stroke(p.y-lid,2.3*taper));
    paint=max(paint,.46*open*stroke(p.y-lid+open*10.*almond,.9*taper));
    paint=max(paint,.32*stroke(p.y-lid-4.6,1.1*taper));
  }
  float b=(p.x-32.)/22.;
  float arch=12.+6.*(1.-b*b)-b*(3.+grief*7.);
  if(abs(b)<1.)paint=max(paint,.82*stroke(p.y-arch,2.65*(1.-b*b*.76)));
  // Broken bridge, wing of the nostril, cupid's bow and lower lip.
  if(p.y<9. && p.y> -27. && local.x<0.)
    paint=max(paint,.38*stroke(p.x-6.-.015*(p.y+14.)*(p.y+14.),1.));
  if(p.x>3. && p.x<15.)paint=max(paint,.64*stroke(p.y+27.+.075*(p.x-9.)*(p.x-9.),1.3));
  float t=p.x/24.;
  if(t<1.){
    float lip=-54.+(1.-grief*6.)*t*t+1.4*sin(5.*t);
    paint=max(paint,.42*stroke(p.y-lip,4.8*(1.-t*t)));
    paint=max(paint,.91*stroke(p.y-lip,2.*(1.-t*t*.72)));
    paint=max(paint,.3*stroke(p.y-lip+7.,1.1*(1.-t)));
  }
  return paint;
}

// Long strokes converge towards the waist, split at the knee and flare
// towards the floor. Vary the run and weight of each stroke independently.
float cloth(){
  float h=local.y;
  float angle=atan(local.x,local.z+((surface==VEIL || surface==CAP) ? .068 : 0.));
  float phase=angle*10.+h*1.9+.77*sin(4.*h+3.*angle)+.28*sin(13.*h+angle);
  float wave=sin(phase);
  float weight=.5+.5*sin(h*9.+angle*4.);
  float shadow=stroke(wave+.67,.08+.175*weight);
  float ridge=stroke(wave+.12,.045+.045*weight);
  float paint=.09*(1.-wave)+.51*shadow*weight+.27*ridge;
  // Fine broken lines over the wash, like a brush drawn off the glass.
  paint+=.23*stroke(sin(phase*2.+.5),.065)*weight;
  if(surface==BROCADE)paint*=.48;
  if(surface==VEIL || surface==CAP){
    paint*=.76;
    float band=abs(h-1.37);
    paint=max(paint,.64*stroke(band-.026,.003));
    if(band<.026)paint=max(paint,.6*stroke(abs(sin(angle*17.))-band*34.,.12));
  }
  if(surface==CAP){
    // Paired leaves running along the cap, centred on the near temple.
    float stem=angle+1.78+.38*sin(14.*h);
    if(h>1.4 && h<1.71){
      float v=fract((h-1.4)*17.);
      float leaf=length(vec2((abs(stem)-.32*v)*7.,(v-.48)*2.7));
      paint=max(paint,.8*stroke(stem,.024));
      paint=max(paint,.71*stroke(leaf-.85,.13));
    }
  }
  if(surface==BROCADE){
    // Scattered sunbursts on the attendant's brocade.
    vec2 q=vec2(angle*3.1,h*6.);
    q.x+=.5*floor(q.y);
    q=fract(q)-.5;
    float r=length(q),a=atan(q.y,q.x);
    paint=max(paint,.78*stroke(r-.22,.025));
    if(r>.22 && r<.4)paint=max(paint,.74*stroke(sin(a*5.),.19));
  }
  return paint;
}

float coverlet(){
  float x=local.x*.012,y=-local.y;
  // Folds pull towards the shoulder and branch near the foot of the bed.
  float d=y-432.+.08*(local.x-360.)+22.*smoothstep(535.,700.,local.x);
  float w=d*.138+1.9*sin(x*1.68+d*.047)+.37*sin(x*4.2-d*.036);
  float taper=.5+.5*cos(x*2.7+d*.088);
  float broad=stroke(sin(w)+.46,.12+.39*taper);
  float split=w*.86+1.4*cos(x*2.32+d*.058);
  float fine=stroke(sin(split),.045+.145*taper);
  float wash=.09*(1.-cos(w));
  return min(1.,.94*broad+.87*fine+wash);
}
float density(){
  if(surface==FACE)return portrait();
  if(surface==HAIR){
    // Suppress raised pedestrian brows where painted brows take over.
    if(local.z>.095 && local.y<1.612 && abs(local.x)<.062)discard;
    return .34*stroke(sin(52.*atan(local.x,local.z)+local.y*28.),.27);
  }
  if(surface==BLANKET)return coverlet();
  if(surface!=PLAIN)return cloth();
  return 0.;
}
`
