import {building} from '../architecture/building.js'
import {crossGable} from '../architecture/gable.js'
import {hip} from '../architecture/hipped.js'
import {hoodMould} from '../architecture/hood.js'
import {material} from '../architecture/materials.js'
import {portals} from '../architecture/portal.js'
import {face,ash,stone,trim,iron,oak,pi,sides} from '../architecture/range.js'
import {streetRange,stoneLight} from '../architecture/stoneRange.js'
import {ivy} from '../landscape/shoots.js'
import {court} from '../survey/eastSurvey.js'
import {range} from './collegeGothic.js'
import {crest,octagon} from './magdalenStone.js'
import {carvedStop,squareLight} from './magdalenWindows.js'

const wall=material('ashlar','#c8a880'),dress=material('ashlar','#dbbf98')
const tile='#705952',wood=material('wood','#48382d'),eaves=9.07,base=-1.42
const source='Magdalen College Archives, 1906 plan (Insall 2.31) and Buildings guide'

// July 2015 b8chgz1Yyc6b3xMcvFWe5A, looking up at the library and
// study. The two tiers break forward together beneath the wide dormer.
// The transom sits above the centre of each light on both floors.
function studyBay(f){
  const x=1.71,span=2.48,run=.579,z=.667,jamb=.172,a=Math.atan2(z,run)
  const full=span+2*run
  f.part('study',{kind:'bay',x,y:4.615,width:full,height:8.91,projection:z+jamb})
  f.obstacle(x,.364,full-.42,.728)
  for(const k of sides)f.box(x+k*(full/2-.051),4.405,jamb/2,.102,9.33,jamb,dress)
  for(const j of [-1,0,1]){
    const width=j?Math.hypot(z,run):span
    const s=face(f,x+j*(span+run)/2,jamb+(j?z/2:z),j*a)
    const p=f.elevation('study-'+(j+1),s,{width,base,top:eaves,skin:true,wall:dress})
    for(const [i,y] of [2.194,6.351].entries()){
      const height=i?2.604:2.888
      squareLight(p,i?'upper':'lower',0,y,width-.153,height,j?1:4,'oriel')
      p.box(0,y+.269,-.039,width-.151,.125,.124,stone)
    }
    for(const y of [.612,3.762,4.952,7.814,8.316,9.07])
      p.box(0,y,.039,width+.103,.122,.221,y===8.316?trim:ash)
  }
  f.box(x,9.074,.423,span+.086,.128,.84,tile)
}

function chimney(f,x,z,h,n){
  f.box(x,(h+8.71)/2,z,n*.485+.103,h-8.19,.682,wall)
  for(let i=0;i<n;i++){
    const t=face(f,x+(i-(n-1)/2)*.485,z)
    octagon(t,[[h,.22],[h+1.656,.22],[h+1.712,.253,stone],[h+1.859,.253,trim],[h+1.93,.205]])
    t.box(0,h+1.925,0,.291,.018,.291,iron)
  }
  f.box(x,h+.132,z,n*.485+.237,.186,.794,trim)
  f.flue(x,h+1.945,z)
}

function window(f,id,x,y,w,h,n){
  squareLight(f,id,x,y,w,h,n,'oriel')
  hoodMould(f,{x,spring:y+h/2+.079,radius:w/2+.082,drop:.391,thickness:.093})
  f.box(x,y-h/2-.045,.042,w+.171,.108,.238,trim)
}

// Bodley & Garner, 1886–88. szpv0ofXsxk3U2Y7FIdbPg shows the three
// transomed library pairs under two triples, and the clustered flues.
// The old service wing returns north at the library end.
function lodgings(){
  const s=range(court,-4.5325,-51.08,24.285),depth=13.72,side=10.25
  const model=building(s,{id:'magdalen/lodgings',width:s.w,depth,eaves,base,wall,period:1906,source,
    inferred:'Service wing openings, rear roof junction and flue heights',
    outline:[[-16.675,-51.08],[7.61,-51.08],[7.61,-64.8],[-6.425,-64.8],
      [-6.425,-77.48],[-16.675,-77.48]].map(p=>court(...p))})
  const front=model.elevation('front',s,{skin:true})
  const panel=(id,x,z,yaw,width)=>model.elevation(id,face(s,x,z,yaw),{width,skin:true})
  const left=-s.w/2,right=s.w/2,west=left+side
  s.block(0,-depth/2,s.w,depth)
  s.block(left+side/2,-20.06,side,12.68)
  hip(face(s,0,-depth/2),s.w,depth,eaves,4.43,tile)
  hip(face(s,left+side/2,-15.86,pi/2),21.07,side,eaves,4.28,tile)
  const rear=panel('garden',(west+right)/2,-depth,pi,right-west)
  const end=panel('north',left+side/2,-26.4,pi,side)
  const outer=panel('west',left,-13.2,-pi/2,26.4),inner=panel('service',west,-20.06,pi/2,12.68)
  const east=panel('east',right,-depth/2,pi/2,depth)
  for(const f of [front,outer,inner,east,rear,end]){
    for(const [y,h,d] of [[8.336,.194,.49],[8.974,.198,.364]])f.box(0,y,.051,f.w+.071,h,d,trim)
    f.box(0,8.212,.079,f.w,.076,.291,'#756252')
    if(f===front)continue
    const n=Math.round(f.w/3.54)
    for(let j=0;j<n;j++){
      const x=f.w*((j+.5)/n-.5)
      if(f===inner&&j===1)f.door({id:'service',x,width:1.256,height:2.44,paint:oak,kind:'boarded'})
      else stoneLight(f,'ground-'+j,x,2.28,1.548,2.254,2)
      stoneLight(f,'upper-'+j,x,6.16,1.84,2.084,3,0)
    }
  }
  for(const [i,x] of [-10.216,-6.754,-3.298].entries()){
    window(front,'library-'+i,x,2.157,1.477,2.59,2)
    front.box(x,2.359,-.036,1.459,.124,.116,stone)
  }
  for(const [i,x] of [-9.22,-4.39,5.966,10.201].entries())
    window(front,'chamber-'+i,x,6.177,i<2?2.171:1.636,2.146,i<2?3:2)
  for(const x of [5.356,10.562])window(front,x<8?'hall':'stair',x,1.947,1.529,1.984,2)
  studyBay(front)
  const door=7.947
  portals({stone,trim})(front,{id:'entry',x:door,width:1.376,height:2.916,spring:2.237})
  hoodMould(front,{x:door,spring:3.154,radius:1.046,drop:.817,thickness:.147})
  for(const k of sides)carvedStop(front,door+k*1.041,2.347,.181,k+1)
  for(const [l,r] of [[left,door-.912],[door+.912,right]])
    front.box((r+l)/2,.383,.055,r-l,.231,.37,stone)
  for(const [i,x] of [-11.79,-10.126,-8.525,-6.754,-5.021,-3.302,-1.64,3.894,5.959,7.964,10.153,11.857].entries())
    carvedStop(front,x,8.169,.212,i)
  for(const x of [-6.754,-1.409,4.019,11.806]){
    const foot=x===-6.754?-8.362:x
    front.cyl(foot,1.981,.148,.064,.064,4.14,iron,6)
    if(foot!==x)front.beam(foot,4.032,.148,x,4.419,.148,.116,iron)
    front.cyl(x,6.176,.148,.064,.064,foot===x?4.287:3.614,iron,6)
    front.box(x,7.929,.166,.32,.442,.311,iron)
    for(let j=0;j<4;j++)front.box(j<2?foot:x,.92+j*1.891,.158,.186,.092,.172,iron)
  }
  for(const [i,x] of [-8.579,-3.302,1.71,7.921].entries()){
    const width=i===2?2.497:1.896,top=10.317
    const d=crossGable(front,'dormer-'+i,{x,width,eaves:top,rise:width*.5,
      base:eaves,depth:3.621,z:i===2?.723:.141,wall:wood,cover:tile,coping:wood})
    d.opening({id:'light',x:0,y:9.699,kind:'casement',lights:i===2?3:2,rows:3,
      width:width-.334,height:1.039,trim:wood,sill:wood})
    for(const k of sides){
      d.box(k*(width/2-.066),9.666,-1.164,.13,1.21,2.31,wood)
      d.beam(k*width*.441,top,.027,0,top+width*.424,.027,.081,trim)
    }
    d.box(0,top+width*.211,.025,.11,width*.455,.085,trim)
  }
  chimney(s,-10.53,-5.11,13.945,2)
  chimney(s,-.693,-6.439,13.864,4)
  chimney(s,-7.121,-20.381,13.256,3)
  ivy(face(front,0,.077),[[11.79,2.446,.14,.316,3.32],[10.496,3.799,.19,2.395,.328]])
}

// The turreted remnant of the old school on the WEST of St John's.
// 2015 szpv0ofXsxk3U2Y7FIdbPg for the stepped south buttress and gable,
// oOr98act-eFcvjR-MxtkMA for the irregular eastern return and lamp.
function grammarHall(){
  const s=range(court,-23.91,-43.44,13,pi/2)
  const rubble=material('rubble','#b8a378')
  const {model,front,rear,ends}=streetRange({id:'magdalen/grammar-hall',period:1906,source,
    inferred:'North and garden openings, flues and stair cap',wall:rubble,base,depth:10.44,
    eaves:9.162,roof:{rise:3.716,cover:tile},gableEnds:sides},s)
  const south=ends[-1],north=ends[1]
  for(const k of sides)south.beam(k*5.21,9.182,.058,0,12.934,.058,.162,trim)
  for(const [i,y,w,h,n] of [[1,3.015,2.252,2.51,3],[2,7.318,1.598,2.031,2],[3,10.542,.749,1.637,1]])
    window(south,'south-'+i,-.406,y,w,h,n)
  window(south,'low',-3.594,1.498,1.067,1.216,2)
  south.box(-1.022,5.421,.041,8.371,.126,.291,trim)
  south.box(0,13.109,0,.287,.509,.294,stone)
  for(const x of [-4.979,-1.518,1.765])carvedStop(south,x,5.331,.114,2)
  const t=face(south,3.784,.431),w=2.819,h=13.931
  t.block(0,-.215,w,.43)
  t.box(0,(h+base)/2,-1.424,w-.32,h-base,2.462,wall)
  for(let j=0;j<4;j++){
    const p=face(face(t,0,-w/2,j*pi/2),0,w/2)
    const f=model.elevation('stair-'+j,p,{width:w,wall,skin:true,base,top:h})
    crest(f,w,h,3)
    if(j===0){
      for(const y of [2.229,6.77])stoneLight(f,'slit-'+y,0,y,.284,1.224,1,0)
      f.opening({id:'belfry',x:0,y:12.115,width:1.241,height:2.116,lights:2,kind:'pointed',rise:.589,rows:4})
      hoodMould(f,{spring:12.589,radius:.703,rise:.687,pointed:true,drop:1.574,thickness:.098})
    }else if(j===1){
      for(const y of [3.793,8.94,11.591])stoneLight(f,'slit-'+y,0,y,.359,1.071,1,0)
    }
  }
  t.box(0,h+.27,-w/2,w-.28,.16,w-.28,tile)
  t.cyl(0,h+1.196,-w/2,.081,.371,1.778,stone,4,0,0,pi/4)
  t.cyl(0,h+2.482,-w/2,.034,.034,1.45,iron,6)
  for(const [y,top,depth] of [[base,4.17,.717],[4.17,8.28,.542],[8.28,11.24,.377]]){
    t.box(1.146,(y+top)/2,depth/2,.512,top-y,depth,wall)
    t.box(1.146,top,depth/2,.571,.175,depth+.132,stone,0,0,.248)
  }
  crest(face(front,-1.532,0),5.134,9.115,5)
  portals({stone,trim})(front,{id:'door',x:-2.88,width:1.218,height:2.452,spring:2.041})
  hoodMould(front,{x:-2.88,spring:2.698,radius:.879,drop:.349,thickness:.118})
  front.box(-3.929,3.948,.453,.086,.089,.926,iron)
  front.beam(-3.929,3.326,.092,-3.929,3.948,.85,.058,iron)
  front.cyl(-3.929,4.215,.836,.233,.163,.493,{gas:'#ffdfa0'},4,0,0,pi/4)
  front.cyl(-3.929,4.56,.836,.033,.311,.232,iron,4,0,0,pi/4)
  for(const [i,x,y,n] of [[1,-.084,1.879,3],[2,-.472,4.817,4],[3,3.793,1.652,2],[4,3.861,4.918,3]])
    stoneLight(front,'hall-'+i,x,y,n*.619,1.584,n,0)
  for(const x of [-2.776,-.833])front.opening({id:'upper-'+x,x,y:7.745,kind:'pointed',width:.698,height:1.743,lights:1,rows:5,rise:.381})
  front.cyl(-1.726,4.694,.129,.065,.065,9.51,iron,6)
  for(const f of [rear,north])for(const [i,x] of [-3.323,0,3.323].entries()){
    stoneLight(f,'room-'+i,x,2.259,1.402,1.886,2,0)
    stoneLight(f,'upper-'+i,x,6.606,1.659,1.956,2,0)
  }
  window(north,'attic',0,10.334,1.368,1.516,2)
  chimney(s,-2.914,-6.671,12.521,3)
}

export function magdalenLodgings(){
  lodgings()
  grammarHall()
}
