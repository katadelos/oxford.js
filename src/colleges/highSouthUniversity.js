import {site} from '../core/site.js'
import {tree} from '../landscape/trees.js'
import {world} from '../survey/southRoads.js'
import {run,face,shell,pitch,wall,stack,opening,door,passage,surface,arch,ash,trim,shadow,stone,lead,pane,iron,sides,pi} from '../districts/central/highSouthStone.js'

// University College. The north elevation is split where the two courts
// change bearing. Both passages follow the crossed rectangles on the OS.
// Oxford History's c.1900 postcard supplies the gable profile, offset
// chimneys and fenestration. The EA raster distinguishes the two towers.
function parapet(s,w,y,n){
  s.box(0,y,.03,w+.16,.21,.51,trim)
  s.box(0,y+.296,0,w,.474,.328,ash)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*(w-.54)/(n-1)
    s.box(x,y+.777,0,.521,.511,.374,ash)
    s.box(x,y+1.018,0,.603,.112,.42,trim)
  }
}
function gable(s,x,y,w){
  const f=face(s,x,0)
  f.box(0,y+.452,-.102,w,.997,.363,ash)
  f.gable(0,y+.91,-.141,.38,1.563,w,ash,pi/2)
  // Little cross roof against the main pitch.
  for(const k of sides){
    f.box(k*w*.25,y+1.614,-1.265,Math.hypot(w/2,1.557)+.09,.156,2.527,lead,0,-k*Math.atan2(3.114,w))
    const u=k*w*.518,v=k*w*.316
    f.beam(u,y+.69,.183,v,y+1.15,.183,.149,trim)
    f.beam(v,y+1.15,.183,k*.118,y+2.43,.183,.164,trim)
    f.box(u,y+.587,.096,.138,.4,.267,trim)
  }
  f.ball(0,y+2.489,.112,.151,.216,.151,trim)
  opening(f,0,y+.373,1.164,1.217,2,0)
}
function lodging(a,b,A,B,d,n,side='both',h=8.446){
  const s=run(a,b,A,B),rear=shell(s,d,h,2.964,ash,lead)
  const step=s.w/n
  for(const f of side==='both'?[s,rear]:[s]){
    for(const y of [.91,3.81,7.141,h-.123])f.box(0,y,.037,s.w,.148,.378,y===7.141?shadow:trim)
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*step
      opening(f,u,2.205,step*.468,1.911,3,1)
      opening(f,u,5.47,step*.468,1.957,3,1)
      gable(f,u,h,Math.min(3.02,step*.934))
    }
  }
  for(let i=2;i<n;i+=3){
    const x=(i-n/2)*step
    stack(s,x,h+2.743,-d/2,3,stone)
    s.box(x,h+4.604,-d/2,1.457,.883,.652,stone)
    s.box(x,h+5.057,-d/2,1.637,.162,.842,trim)
  }
  return s
}
function royalGate(a,b,A,B,d,h){
  const s=run(a,b,A,B)
  passage(s,d,h,1.835,2.74,1.602)
  for(const f of [s,face(s,0,-d,pi)]){
    for(const y of [4.644,7.189,10.76,h-.31])f.box(0,y,.063,s.w+.2,.196,.414,trim)
    f.box(0,5.793,.421,3.172,2.109,.917,stone)
    opening(face(f,0,.896),0,5.792,2.552,1.691,4,1)
    for(const k of sides){
      f.box(k*1.672,5.872,.463,.273,2.128,1.166,trim)
      f.box(k*(s.w/2-.078),8.24,.091,.247,h-8.84,.363,trim)
      f.box(k*.825,8.866,.213,.204,3.214,.438,trim)
    }
    f.box(0,7.071,.438,3.764,.24,1.348,trim)
    f.box(0,8.776,.132,1.497,2.979,.284,'#85745a')
    arch(f,0,9.933,.818,.594,.247,.162)
    f.cyl(0,8.337,.451,.209,.407,1.464,trim,9)
    f.ball(0,9.123,.457,.294,.29,.187,trim)
    f.ball(0,9.549,.445,.18,.237,.183,trim)
    f.box(0,9.776,.44,.407,.121,.37,trim)
    for(const k of sides)f.beam(k*.21,9.16,.46,k*.164,8.711,.68,.147,trim)
    opening(f,0,(10.84+h-.48)/2,2.479,h-12.11,3,1)
    parapet(f,s.w,h,6)
  }
  for(const k of sides){
    const f=face(s,k*s.w/2,-d/2,k*pi/2)
    parapet(f,d,h,8)
    for(const u of [-1.342,1.342])opening(f,u,(h+10.36)/2,1.329,h-12.03,2,1)
  }
}
function shelley(){
  // 1842 western lodgings and the low ribbed dome behind the garden wall.
  const s=run(694.41,247.95,678.91,249.61)
  shell(s,13.26,11.861,2.648)
  for(const k of sides){
    const f=face(s,k*4.821,0)
    f.box(0,6.393,.473,2.654,10.933,.996,stone)
    for(const y of [2.376,5.924,9.462]){
      opening(face(f,0,.98),0,y,2.279,2.578,4,1)
      f.box(0,y-1.472,.52,2.916,.259,1.241,trim)
      f.box(0,y+1.446,.52,2.916,.209,1.191,trim)
    }
    gable(s,k*4.821,11.79,4.454)
    f.box(0,11.884,.544,2.96,.326,1.176,trim)
    f.beam(-1.472,11.995,.236,1.472,11.995,.236,.36,trim)
    stack(s,k*5.96,13.708,-8.537,3,stone)
  }
  for(const y of [5.929,9.476])opening(s,0,y,1.223,2.071,2,1)
  door(s,0,1.8,3.078)
  const boundary=wall(704.53,246.665,694.41,247.95,3.5)
  parapet(boundary,boundary.w,3.48,9)
  const dome=site(0,0,699.261,251.73,-.11)
  dome.cyl(0,1.72,0,3.523,3.523,5.349,ash,32)
  dome.cyl(0,4.218,0,3.709,3.709,.321,trim,32)
  dome.ball(0,4.31,0,3.482,3.291,3.482,lead)
  for(let i=0;i<14;i++){
    const c=Math.cos(i*pi/7),t=Math.sin(i*pi/7)
    const point=a=>[3.497*c*Math.cos(a),4.316+3.329*Math.sin(a),3.497*t*Math.cos(a)]
    for(let j=0;j<8;j++)dome.beam(...point(j*pi/16),...point((j+1)*pi/16),.087,iron)
  }
  dome.cyl(0,7.599,0,.789,.804,.249,lead,16)
  dome.block(0,0,6.046,6.046)
}
function hall(a,b,A,B,n){
  const s=run(a,b,A,B),rear=shell(s,9.829,9.451,3.615,stone,lead)
  const step=s.w/n
  for(const f of [s,rear]){
    f.box(0,1.034,.147,s.w,.231,.418,trim)
    parapet(f,s.w,9.35,Math.round(s.w))
    for(let i=0;i<n;i++){
      const x=(i+.5-n/2)*step
      opening(f,x,4.567,2.673,4.492,4,2)
      f.cyl(x,6.811,.11,1.337,1.337,.14,pane,24,0,pi/2)
      arch(f,x,6.811,1.351,1.351,.176,.177)
      f.box(x,7.383,.211,.12,1.571,.166,trim)
      for(const k of sides){
        f.beam(x+k*.677,6.756,.189,x,7.896,.189,.103,trim)
        f.beam(x+k*.677,6.756,.189,x+k*1.124,7.452,.189,.103,trim)
      }
    }
    for(let i=0;i<=n;i++){
      const x=(i-n/2)*step
      f.box(x,4.543,.356,.544,10.283,.838,ash)
      f.box(x,5.387,.321,.751,.216,1.108,trim)
      f.cyl(x,10.361,.312,.034,.381,1.824,trim,4)
    }
  }
}

export function universityCollege(g){
  shelley()
  lodging(726.58,245.595,704.49,246.531,7.929,6)
  royalGate(732.656,245.524,726.58,245.595,8.014,14.81)
  lodging(749.728,245.13,732.656,245.524,8.026,5)
  lodging(763.597,245.679,749.728,245.13,10.878,4)
  royalGate(769.539,245.968,763.597,245.679,10.417,15.886)
  lodging(788.529,247.509,769.539,245.968,8.912,5)
  lodging(715.178,284.558,714.31,254.436,8.81,9)
  lodging(745.098,253.295,746.586,283.714,7.967,9)
  lodging(785.564,280.772,788.556,247.686,6.312,9)
  hall(729.719,284.516,702.171,285.401,5)
  hall(756.127,283.475,729.719,284.516,5)
  const porch=run(732.852,283.355,726.42,283.518)
  shell(porch,4.295,11.86,2.024)
  door(porch,0,2.693,3.215)
  arch(porch,0,3.374,1.421,1.044,.216,.226)
  for(const y of [5.847,9.31])opening(porch,0,y,2.622,2.573,4,1)
  gable(porch,0,11.542,4.381)
  const library=run(709.006,302.846,679.397,305.64)
  shell(library,10.546,8.667,5.1,stone,'#78504a')
  for(let i=0;i<8;i++){
    const x=(i-3.5)*3.56
    opening(library,x,4.675,2.09,5.128,3,2)
    arch(library,x,7.24,1.111,.851)
    library.box(x-1.793,4.247,.274,.469,8.864,.627,ash)
  }
  const annexe=run(722.252,295.021,721.256,321.991)
  shell(annexe,8.728,7.262,3.781,stone)
  for(const t of sides){
    const f=t>0?annexe:face(annexe,0,-8.728,pi)
    for(let j=-3;j<=3;j++)for(const y of [2.15,5.56])opening(f,j*3.544,y,1.634,1.991,3)
  }
  const garden=run(780.64,318.844,783.654,293.19)
  shell(garden,11.34,8.997,3.814)
  for(const f of [garden,face(garden,0,-11.34,pi)])
    for(let i=-3;i<=3;i++)for(const y of [2.295,5.473,7.694])opening(f,i*3.402,y,1.684,y>7?1.211:1.872,3)
  for(const edge of [
    [674.613,265,677.04,295.38],[677.04,295.38,680.31,324.95],
    [680.31,324.95,710.91,320.346],[710.91,320.346,722.227,320.217],
    [728.08,337.79,781.04,327.023],[781.04,327.023,780.64,318.844],
    [785.557,280.735,783.654,293.19],[755.648,282.938,779.211,281.401]
  ])wall(...edge,2.755)
  // Raised gravel and narrow stone walks with a clear line through both gates.
  for(const [x,z,w,d,a] of [[730.12,269.045,31.23,31.691,-.029],[767.66,268.657,29.213,26.331,-.019]]){
    surface(g,x,z,w,d,a,.057,'#bda884')
    for(const k of sides)surface(g,x+k*(w/4-.374),z,w/2-3.459,d-5.766,a,.114,'#778248')
  }
  for(const [a,b,w,d,t] of [[729.661,249.584,3.866,10.474,-.013],[766.536,251.22,3.776,12.818,.041],
    [730.03,269.026,1.906,33.313,-.031],[767.667,268.604,28.734,1.867,.046]]){
    surface(g,a,b,w,d,t,.139,'#c4b69f')
  }
  for(const [x,z,h] of [[688,267,7],[699,277,10],[687,297,8],[697,299,6],[752,310,10],[740,323,9],[762,301,8],[770,324,11]])tree(g,...world(x,z),h)
}
