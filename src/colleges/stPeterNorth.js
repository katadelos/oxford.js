import {openArch} from './stPeterArcade.js'
import {Color} from 'three'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides} from '../architecture/range.js'
import {buttress} from '../architecture/gothic/stonework.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {timber,brace} from '../architecture/craft/timber.js'
import {panel,pew} from '../architecture/craft/oak.js'
import {chapelLight} from './stPeterLights.js'

const wall=material('rubble','#b29978'),dress=material('ashlar','#c8b593')
const pale=new Color('#d2c19f'),stone=new Color('#bea985'),lead=new Color('#717276')
const base=-1.12,thick=.605
const weather=profile(-.071,0).projection(.172).fillet(.054).ovolo(.043,.041).fillet(.039).weather(.158,.079).points
function range(root,id,a,b,north,south,eaves){
  const width=b-a,depth=north-south
  const frame=face(root,(a+b)/2,-north,pi)
  const model=building(frame,{id:'st-peter-east/'+id,width,depth,eaves,wall,base,period:1910,
    source:'Taunt plan POX0096135, 1907. OS east plate. June 2015 Google panoramas 852.25/118.08 and 862.30/118.20. POX0108520–22.',
    inferred:'Tracery sections, glass, roof levels and vestry openings.'})
  const f=model.elevation('front',frame,{top:eaves})
  f.wallTop=eaves
  f.footprint(0,-depth/2,width,depth)
  f.box(0,.019,-depth/2,width,.202,depth,'#998c77')
  return {f,model,width,depth,eaves}
}
function solid(f,a,b,h,depth=thick){
  f.box((a+b)/2,(h+base)/2,-depth/2,b-a,h-base,depth,wall)
  f.obstacle((a+b)/2,-depth/2,b-a,depth)
}
function windows(f,slots){
  let start=-f.w/2
  for(const [id,x,width,bottom,top,rise,pattern] of slots){
    const half=(width+.593)/2
    solid(f,start,x-half,f.wallTop)
    chapelLight(f,{id,x,width,bottom,top,rise,pattern})
    f.obstacle(x,-thick/2,half*2,thick)
    start=x+half
  }
  solid(f,start,f.w/2,f.wallTop)
}
function stage(f,x,h,w,d){
  const p=face(f,x,0)
  buttress(p,{width:w,height:h,depth:d,stages:2})
  p.box(0,-.344,d/2,w+.044,.743,d+.032,dress)
  p.obstacle(0,d/2,w,d)
}
function courseAt(f,y){
  course(f,pale,[[-f.w/2,y,0],[f.w/2,y,0]],weather)
}
function becket(root){
  const {f,depth:d,width:w,eaves:h}=range(root,'becket',6.38,19.56,12.34,8.36,7.28)
  windows(f,[['fork',-4.506,2.366,1.676,6.109,1.826,'fork'],
    ['flowing',-.552,2.346,1.683,6.109,1.826,'flowing'],
    ['tower-light',3.628,1.607,2.739,5.051,0,'square']])
  for(const x of [-2.537,1.565])stage(f,x,6.228,.694,1.062)
  for(const y of [.685,6.367,7.224])courseAt(f,y)
  // Former door visible beneath the western square-headed light.
  f.box(3.628,1.153,.008,1.04,2.306,.047,'#948167')
  for(const k of sides)f.box(3.628+k*.581,1.191,.041,.13,2.382,.121,dress)
  f.box(3.628,2.37,.06,1.359,.182,.196,dress)
  downpipe(f,{path:[[5.683,6.58,.163],[5.683,1.04,.163],[5.683,.971,.278],[5.683,.133,.278]]})
  const a=w/2
  roofPlanes(f,{faces:[[[-a,6.941,-.37],[a,6.941,-.37],[a,8.742,-d],[-a,8.742,-d]]],
    colour:'#707276',thickness:.114})
  for(let j=0;j<24;j++){
    const x=(j+.5)*w/24-a
    timber(f,[x,6.781,-.471],[x,8.519,-d],{width:.091,depth:.146,stop:.074})
  }
  for(const x of [-5.92,-.55,5.112]){
    timber(f,[x,6.263,-.591],[x,6.263,-d],{width:.214,depth:.273})
    brace(f,[x,5.549,-.577],[x,6.205,-.663],[x,6.236,-1.521],{width:.168,depth:.178})
    f.box(x,5.512,-.681,.307,.323,.36,dress)
  }
}
// St Katharine's small square-headed light and the higher Lady Chapel
// gable are separate projections. A second arch opens west onto the aisle.
function katharineChapel(root){
  const {f,width:w}=range(root,'katharine',19.56,23.3,14.92,8.36,6.34)
  windows(f,[['north',0,1.944,2.041,4.921,0,'square']])
  const west=face(root,19.56,-13.63,-pi/2)
  solid(west,-1.29,1.29,6.34)
  for(const y of [.594,5.873,6.233])courseAt(f,y)
  const arch=face(root,21.43,-11.735)
  for(const k of sides)solid(arch,k<0?-w/2:1.25,k<0?-1.25:w/2,6.34)
  openArch(arch,1.25,3.026,1.696,6.34,.605)
  f.box(0,6.177,-1.411,w,.106,2.718,lead)
  f.box(0,6.035,-1.396,w,.162,2.744,'#5e4434')
  for(let i=-2;i<=2;i++)f.box(i*.737,5.919,-1.46,.158,.224,2.72,'#694d38')
  const d=face(root,21.43,-10.35,pi)
  d.box(0,7.747,-1.667,w,1.561,.211,wall)
  roofPlanes(d,{faces:[[[-w/2,6.94,1.99],[w/2,6.94,1.99],[w/2,8.742,-1.99],[-w/2,8.742,-1.99]]],
    colour:'#707276',thickness:.122})
  f.box(0,6.575,-2.309,w,.824,.533,wall)
  for(let i=0;i<7;i++)timber(d,[(i-3)*.519,6.781,1.51],[(i-3)*.519,8.519,-1.99],{width:.092,depth:.137})
  f.box(0,.669,-1.024,1.89,1.084,.68,'#76634b')
  f.box(0,1.251,-1.024,1.99,.106,.754,pale)
  f.obstacle(0,-1.024,1.99,.75)
}
function ladyChapel(root){
  const {f,width:w,eaves:h,depth:d,model}=range(root,'lady-chapel',23.3,29.86,14.92,8.36,7.25)
  windows(f,[['wyking',0,2.801,2.13,6.717,1.722,'panel']])
  for(const k of sides)stage(f,k*2.823,6.401,.78,1.014)
  courseAt(f,1.879)
  const east=model.elevation('east',face(root,29.86,-11.64,pi/2),{width:d})
  east.wallTop=h
  windows(east,[...sides.map(k=>['lancet-'+k,k*.881,1.11,2.041,5.987,.997,'single'])])
  const west=face(root,23.3,-11.64,-pi/2)
  solid(west,-d/2,-.45,h)
  solid(west,2.826,d/2,h)
  openArch(face(west,1.188,0),1.638,3.266,2.079,h,thick)
  f.gable(0,h,-.306,.612,2.75,w,wall,pi/2)
  f.gable(0,h,-d+.299,.598,2.75,w,wall,pi/2)
  roofPlanes(f,{wings:[{width:d+.13,depth:w+.17,y:h,z:-d/2,rise:2.75,yaw:pi/2}],
    colour:'#6a6762',thickness:.157,seams:false})
  for(const k of sides){
    f.beam(k*(w/2+.115),h-.024,.057,0,h+2.803,.057,.189,dress)
    for(let i=0;i<9;i++){
      const u=i/9
      f.box(k*u*w/2,h+2.592-2.75*u,-d/2,.117,.138,d-.81,'#635041')
    }
  }
  for(const z of [-.737,-2.483,-4.177,-5.916]){
    for(const k of sides){
      timber(f,[k*2.998,7.021,z],[0,9.551,z],{width:.18,depth:.181})
      brace(f,[k*2.831,5.99,z],[k*2.646,7.489,z],[0,8.38,z],{width:.169,depth:.178})
      f.box(k*2.787,5.935,z,.343,.274,.354,dress)
    }
    timber(f,[-2.933,7.15,z],[2.933,7.15,z],{width:.197,depth:.184})
    f.box(0,8.281,z,.147,2.54,.154,'#654936')
  }
  f.box(-1.368,.196,-6.282,1.329,.152,.564,dress)
  f.box(-1.368,.346,-6.766,1.329,.148,.748,dress)
  // Chest monument and mural tablet visible in POX0108867.
  east.box(1.635,.55,-1.109,2.172,.861,.917,stone)
  east.box(1.635,1.036,-1.109,2.333,.131,1.017,pale)
  east.obstacle(1.635,-1.109,2.333,1.017)
  for(let i=-1;i<=1;i++)panel(face(east,1.635+i*.69,-1.563,pi),{width:.665,height:.71,colour:'#9c8e77'})
  const tablet=face(east,1.988,-.628,pi)
  tablet.box(0,2.497,0,1.135,1.805,.133,'#665c54')
  for(const k of sides)tablet.box(k*.612,2.514,.051,.133,1.981,.233,dress)
  tablet.gable(0,3.48,.117,.339,.459,1.565,dress,pi/2)
  for(const y of [1.544,3.475])tablet.box(0,y,.123,1.531,.174,.362,pale)
  for(let i=0;i<3;i++){
    const p=face(root,24.79+i*.82,-12.93,pi/2)
    pew(p,{width:1.768,depth:.535})
    p.obstacle(0,.246,1.768,.556)
  }
}
function vestryHouse(root){
  const {f,width:w,depth:d,model}=range(root,'vestry',31.14,36.64,11.91,8.36,2.97)
  const x=1.385
  solid(f,-w/2,x-.606,2.97)
  solid(f,x+.606,w/2,2.97)
  openArch(face(f,x,0),.606,1.996,.605,2.97,.572,true)
  const east=model.elevation('east',face(root,36.64,-10.135,pi/2),{width:d,top:2.97})
  east.wallTop=2.97
  windows(east,[['casement',0,1.316,1.044,2.497,0,'square']])
  solid(face(root,31.14,-10.135,-pi/2),-d/2,d/2,2.97)
  courseAt(f,2.762)
  roofPlanes(f,{wings:[{width:w+.301,depth:d+.176,y:2.943,z:-d/2,rise:.666,hip:1.585}],
    thickness:.085,colour:'#656565',seams:false})
  f.box(0,2.812,-d/2,w,.139,d,'#704f36')
  for(let i=-3;i<=3;i++)f.box(i*.72,2.701,-d/2,.096,.157,d,'#533b29')
  const desk=face(f,-1.189,-2.516)
  desk.box(0,.952,0,1.867,.088,.774,'#735540')
  for(const k of sides)for(const j of sides)desk.box(k*.802,.532,j*.286,.091,.813,.097,'#543c2b')
  desk.obstacle(0,0,1.867,.773)
}
export function northChapels(root){
  becket(root)
  katharineChapel(root)
  ladyChapel(root)
  vestryHouse(root)
}
