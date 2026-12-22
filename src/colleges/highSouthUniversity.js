import {streetRooms,towerFace,collegePassage} from './universityStreet.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {projection,stoneLight,streetRange} from '../architecture/stoneRange.js'
import {site} from '../core/site.js'
import {tree} from '../landscape/trees.js'
import {world} from '../survey/southRoads.js'
import {run,face,shell,pitch,wall,stack,opening,door,surface,arch,ash,trim,shadow,stone,lead,pane,iron,sides,pi} from '../architecture/range.js'

// University College. The north elevation is split where the two courts
// change bearing. Both passages follow the crossed rectangles on the OS.
// Oxford History's c.1900 postcard supplies the gable profile, offset
// chimneys and fenestration. The EA raster distinguishes the two towers.
const masonry=material('ashlar',ash),dressed=material('ashlar',stone)
function college(name){
  return {id:'university-college/'+name,period:1900,wall:masonry,
    source:'Oxford History, The High, University College c.1900 postcard. HE 1369675, OS 25-inch, EA DSM.',
    inferred:'Oriel returns, glazing divisions, court details and carved figures.'}
}
function parapet(s,w,y,n){
  s.box(0,y,.03,w+.16,.21,.51,trim)
  s.box(0,y+.296,0,w,.474,.328,ash)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*(w-.54)/(n-1)
    s.box(x,y+.777,0,.521,.511,.374,ash)
    s.box(x,y+1.018,0,.603,.112,.42,trim)
  }
}
function gable(model,id,s,x,y,w){
  const f=face(s,x,0)
  f.box(0,y+.452,-.102,w,.997,.363,ash)
  f.gable(0,y+.91,-.141,.38,1.563,w,ash,pi/2)
  // Little cross roof against the main pitch.
  for(const k of sides){
    f.box(k*w*.25,y+1.614,-1.265,Math.hypot(w/2,1.557)+.09,.156,2.527,lead,0,-k*Math.atan2(3.114,w))
    const u=k*w*.518,v=k*w*.316
    f.beam(u,y+.69,.183,v,y+1.15,.183,.149,trim)
    f.beam(v,y+1.15,.183,k*w*.199,y+1.96,.183,.164,trim)
    f.beam(k*w*.199,y+1.96,.183,k*.118,y+2.43,.183,.164,trim)
    f.box(u,y+.587,.096,.138,.4,.267,trim)
  }
  f.ball(0,y+2.489,.112,.151,.216,.151,trim)
  const attic=projection(model,id,face(f,0,.314),{width:1.86,base:y-1.335,top:y+.895,depth:.314,wall:masonry})
  stoneLight(attic,'attic',0,y-.281,1.43,1.91,2,0)
}
// Paired casements and continuous drip moulds under the curved
// attic gables. Oxford History, University College, c.1900, HE 1369675.
function lights(f,id,x,y,w,h,n){
  stoneLight(f,id,x,y,w,h,n)
  f.box(x,y+h/2+.17,.114,w+.55,.124,.359,trim)
  for(const k of sides){
    f.box(x+k*(w/2+.21),y+h/2+.023,.115,.118,.394,.336,trim)
    f.box(x+k*(w/2+.21),y+h/2-.183,.142,.192,.116,.367,trim)
  }
}
function lodging(name,a,b,A,B,d,n){
  const h=9.43
  const {model,front:s,rear}=streetRange({...college(name),from:[a,b],to:[A,B],depth:d,eaves:h,
    roof:{kind:'pitched',rise:2.964,cover:material('slate',lead)}})
  const step=s.w/n
  const high=/^(great|radcliffe)-(east|west)$/.test(name)
  if(high)streetRooms(model,s,n,step,h)
  for(const f of high?[rear]:[s,rear]){
    for(const y of [.71,3.84,7.29])f.box(0,y,.037,s.w,.148,.378,trim)
    f.box(0,.285,.051,s.w,.68,.215,stone)
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*step
      lights(f,'lower-'+i,u,2.205,step*.555,2.03,3)
      lights(f,'upper-'+i,u,5.56,step*.555,2.12,3)
      gable(model,(f===s?'front-':'rear-')+i,f,u,h,Math.min(3.44,step*.90))
      if(i%3===0){
        const a=u+step*.47
        f.cyl(a,h*.49,.22,.057,.068,h,iron,7)
        for(const y of [1.13,4.25,7.6])f.box(a,y,.212,.18,.086,.22,iron)
      }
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
function royalGate(name,a,b,A,B,d,h){
  const s=run(a,b,A,B)
  const model=building(s,{...college(name),width:s.w,depth:d,eaves:h})
  const [street,f]=collegePassage(model,s,d,h)
  towerFace(model,street,h,name==='great-gate')
  parapet(street,s.w,h,6)
  for(const y of [4.644,7.189,10.76,h-.31])f.box(0,y,.063,s.w+.2,.196,.414,trim)
  const bay=projection(model,'court-oriel',face(f,0,.896),
    {width:3.172,base:4.738,top:6.848,depth:.896,wall:dressed})
  stoneLight(bay,'light',0,5.792,2.552,1.691,4)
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
  stoneLight(f,'upper',0,(10.84+h-.48)/2,2.479,h-12.11,3)
  // Hooded statue niche and panelled apron of the projecting oriel.
  for(const k of sides){
    f.box(k*1.142,8.86,.163,.24,3.46,.39,ash)
    f.cyl(k*1.142,10.84,.208,.013,.235,.81,trim,4)
    f.beam(k*1.46,4.78,.82,k*.91,4.12,.22,.221,trim)
    for(let i=0;i<3;i++)f.box(k*(1.31+.107*i),5.85,.956,.048,1.98,.064,trim)
    for(const y of [1.24,2.58,4.01,7.44,10.52,13.15])
      f.box(k*(s.w/2-.18),y,.134,.49,.19,.4,trim)
  }
  for(let i=-2;i<=2;i++){
    f.box(i*.55,4.682,.905,.49,.365,.14,shadow)
    f.box(i*.55,4.682,.985,.32,.237,.082,ash)
  }
  f.box(0,10.59,.298,2.57,.215,.79,trim)
  parapet(f,s.w,h,6)
  for(const k of sides){
    const f=face(s,k*s.w/2,-d/2,k*pi/2)
    parapet(f,d,h,8)
    for(const u of [-1.342,1.342])opening(f,u,(h+10.36)/2,1.329,h-12.03,2,1)
  }
}
function shelley(){
  // 1842 western lodgings and the low ribbed dome behind the garden wall.
  const {model,front:s}=streetRange({...college('shelley'),from:[694.41,247.95],to:[678.91,249.61],
    depth:13.26,eaves:11.861,roof:{kind:'pitched',rise:2.648}})
  for(const k of sides){
    const f=face(s,k*4.821,0)
    const bay=projection(model,'oriel-'+k,face(f,0,.98),
      {width:2.654,base:.926,top:11.86,depth:.98,wall:dressed})
    for(const [i,y] of [2.376,5.924,9.462].entries()){
      stoneLight(bay,'floor-'+i,0,y,2.279,2.578,4)
      f.box(0,y-1.472,.52,2.916,.259,1.241,trim)
      f.box(0,y+1.446,.52,2.916,.209,1.191,trim)
    }
    gable(model,'gable-'+k,s,k*4.821,11.79,4.454)
    f.box(0,11.884,.544,2.96,.326,1.176,trim)
    f.beam(-1.472,11.995,.236,1.472,11.995,.236,.36,trim)
    stack(s,k*5.96,13.708,-8.537,3,stone)
  }
  for(const [i,y] of [5.929,9.476].entries())stoneLight(s,'centre-'+i,0,y,1.223,2.071,2)
  s.door({id:'entrance',x:0,width:1.8,height:2.44,sill:.1,paired:true,kind:'boarded',fanlight:'square',fanHeight:.538})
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
function hall(a,b,A,B,n,chapel=false){
  const s=run(a,b,A,B),rear=shell(s,9.829,9.451,3.615,stone,lead)
  if(chapel){
    const end=face(s,-s.w/2,-4.91,-pi/2)
    opening(end,0,5.03,4.48,4.51,5,2)
    end.cyl(0,7.28,.042,2.24,2.24,.12,pane,32,0,pi/2)
    arch(end,0,7.28,2.33,2.31,.15,.22)
    for(let i=-2;i<=2;i++){
      arch(end,i*.89,7.26,.445,.83,.155,.09)
      end.cyl(i*.89,8.49-.19*i*i,.135,.36,.36,.105,trim,12,0,pi/2)
      end.cyl(i*.89,8.49-.19*i*i,.201,.25,.25,.072,pane,12,0,pi/2)
    }
    for(const k of sides){
      end.box(k*3.91,4.38,.278,.71,10.27,.87,ash)
      end.beam(k*4.96,9.47,.13,0,13.24,.13,.254,trim)
    }
    end.box(0,13.68,.073,.145,1.52,.19,trim)
    end.box(0,13.86,.073,.88,.154,.19,trim)
  }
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
  lodging('great-west',726.58,245.595,704.49,246.531,7.929,6)
  royalGate('great-gate',732.656,245.524,726.58,245.595,8.014,14.81)
  lodging('great-east',749.728,245.13,732.656,245.524,8.026,5)
  lodging('radcliffe-west',763.597,245.679,749.728,245.13,10.878,4)
  royalGate('radcliffe-gate',769.539,245.968,763.597,245.679,10.417,15.886)
  lodging('radcliffe-east',788.529,247.509,769.539,245.968,8.912,5)
  lodging('west-return',716.64,284.558,715.24,254.436,8.35,9)
  // OS return behind the memorial and the step in the west range.
  const linkWest=run(695.98,263.18,706.89,262.54)
  shell(linkWest,7.54,6.82,2.4,ash,lead)
  const linkFront=building(linkWest,{...college('link'),width:linkWest.w,depth:7.54,eaves:6.82}).elevation('front',linkWest)
  for(const [i,x] of [-3.61,0,3.61].entries())lights(linkFront,'bay-'+i,x,4.27,1.87,2.65,3)
  const stair=run(704.2,285.26,704.02,281.97)
  shell(stair,4.02,7.67,2.12,stone,lead)
  opening(stair,0,4.19,1.69,3.14,2,2)
  lodging('great-return',744.84,253.26,746.55,283.71,7.84,9)
  lodging('east-return',785.45,280.86,788.02,256.18,6.37,7)
  hall(729.719,284.516,702.171,285.401,5)
  hall(756.29,283.51,729.719,284.516,5,true)
  // Low iron street rail divided at the two gate passages.
  for(const [a,b,A,B] of [[704.49,246.53,727.21,245.57],[732.04,245.52,749.72,245.13],
    [749.72,245.13,764.11,245.7],[769.04,245.96,788.28,247.5]]){
    const r=run(A,B,a,b)
    for(const y of [.22,.93])r.box(0,y,.86,r.w,.052,.055,iron)
    for(let i=0;i<=r.w/.225;i++)r.box(i*.225-r.w/2,.48,.86,.034,1.17,.034,iron)
    r.obstacle(0,.86,r.w,.07)
  }
  const porch=run(732.852,283.355,726.42,283.518)
  shell(porch,4.295,11.86,2.024)
  door(porch,0,2.693,3.215)
  arch(porch,0,3.374,1.421,1.044,.216,.226)
  for(const y of [5.847,9.31])opening(porch,0,y,2.622,2.573,4,1)
  const hallEntry=building(porch,{...college('hall-porch'),width:porch.w,depth:4.295,eaves:11.86})
  gable(hallEntry,'gable',porch,0,11.542,4.381)
  // OS east plate. The library terminates short of the side wall,
  // with a low link at its west end and a separate rear range.
  const library=run(709.006,302.846,682.61,304.81)
  shell(library,10.546,8.667,5.1,stone,'#78504a')
  for(let i=0;i<8;i++){
    const x=(i-3.5)*3.23
    opening(library,x,4.675,2.09,5.128,3,2)
    arch(library,x,7.24,1.111,.851)
    library.box(x-1.793,4.247,.274,.469,8.864,.627,ash)
  }
  for(const k of sides){
    const end=face(library,k*library.w/2,-5.273,k*pi/2)
    opening(end,0,4.67,4.08,5.07,5,2)
    arch(end,0,7.21,2.12,1.92)
    for(const j of sides)end.beam(j*5.31,8.68,.11,0,13.85,.11,.197,trim)
    end.cyl(0,10.61,.109,.871,.871,.144,pane,16,0,pi/2)
    for(const j of sides)end.beam(j*.64,10.03,.21,-j*.64,11.2,.21,.091,trim)
  }
  const westPorch=run(678.47,312.74,678.18,308.16)
  shell(westPorch,4.94,5.1,2.26,stone,lead)
  door(westPorch,0,1.48,2.87)
  arch(westPorch,0,2.94,.874,.846)
  const service=run(697.61,316.09,680.91,316.86)
  const rear=shell(service,9.78,5.62,2.51,ash,lead)
  for(const f of [service,rear])for(const x of [-6,-3,0,3,6])opening(f,x,3.41,1.64,2.22,2,1)
  const annexe=run(722.252,295.021,721.256,321.991)
  shell(annexe,8.728,7.262,3.781,stone)
  for(const t of sides){
    const f=t>0?annexe:face(annexe,0,-8.728,pi)
    for(let j=-3;j<=3;j++)for(const y of [2.15,5.56])opening(f,j*3.544,y,1.634,1.991,3)
  }
  const link=run(730.84,300.24,742.04,299.96)
  shell(link,5.97,6.54,2.27,ash,lead)
  for(let j=-1;j<=1;j++)opening(link,j*3.3,3.74,1.91,2.48,3,1)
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
