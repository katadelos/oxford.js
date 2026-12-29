import {pipeSocket,pipeShoe} from '../architecture/roofs/eavesIron.js'
import {stockSection,stockLoft} from '../architecture/geometry/stock.js'
import {loft} from '../architecture/geometry/surfaces.js'
import {retain} from '../core/placement.js'
import {drapedStatue} from '../architecture/ornament/figureRelief.js'
import {headwear,mitre} from '../architecture/ornament/heraldry.js'
import {mitredRange} from '../architecture/mitredRange.js'
import {Color} from 'three'
import {section} from '../architecture/profiles.js'
import {mouldings} from '../architecture/nearby.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {streetRange} from '../architecture/stoneRange.js'
import {portals} from '../architecture/portal.js'
import {crossGable} from '../architecture/gable.js'
import {hoodMould} from '../architecture/hood.js'
import {face,run,pi,sides,stack,slate} from '../architecture/range.js'
import {facingDepth} from '../core/facade.js'
import {chamberWindow,stairWindow} from './exeterWindows.js'

// OS city plate. Survey from the east end towards Parker's. The gate
// centre stays 1.13 m east of the midpoint of the 46.5 m range.
const ash=material('ashlar','#cbb696'),trim='#decaab',drip='#93826b',lead='#595759'
const source='OS 25-inch city plate, POX0119375, POX0591116, POX0591122. Street View April 2026 _T_4tDf3d7F2HnhPY6Dluw, 12wCBYyeuzQY8HjEfOuqdg.'
const inferred='Roof falls, court lights, carvings, stone colours and heights estimated.'
const depth=10.86,eaves=12.08,tower=5.84
const rooms=[[2.62,2.21],[6.31,2.27],[10.06,1.96]]
function spec(name){
  return {id:'exeter/broad/'+name,period:1913,source,inferred,wall:ash,depth,eaves,roof:{rise:3.38,cover:slate}}
}

function plan(){
  return run(479.3,54.9,434.43,67.12)
}
function span(s,left,right){
  const p=face(s,(left+right)/2,0)
  p.w=right-left
  return p
}
export function westWall(s=plan()){
  return {frame:span(s,tower/2-1.13,s.w/2),spec:{...spec('west'),frontDepth:.48}}
}
// The side view of room-2-0 shows the shadow of the weathered string
// twice, at the projecting nose and again under the little roll below.
const string=stockSection('exeter/string',[[-.5,-.5],[.12,-.5],[.19,-.46],[.22,-.38],
  [.22,-.28],[.286,-.28],[.32,-.19],[.32,-.14],[.278,-.074],[.27,.067],
  [.362,.067],[.385,.153],[.415,.067],[.48,.067],[.5,.112],[.5,.278],[.453,.329],
  [.12,.5],[-.5,.5]])(trim)
const corbel=stockSection('exeter/breast-corbel',[[-.5,-.5],[-.12,-.5],[.033,-.462],
  [.156,-.386],[.25,-.241],[.26,-.121],[.324,-.121],[.346,-.015],[.334,.09],
  [.36,.177],[.46,.231],[.5,.334],[.5,.5],[-.5,.5]])(trim)
const cope=stockSection('exeter/cope',[[-.5,-.5],[.39,-.5],[.393,-.27],[.471,-.27],
  [.5,-.12],[.5,.249],[.4,.32],[.013,.5],[-.47,.273],[-.5,.19]])(trim)
function wing(s,name){
  // The west wall of the Old Ashmolean meets the street line at a
  // slight angle. Follow it to the rear instead of crossing the basement.
  const east=name==='east',left=-s.w/2+.565,right=-1.13-tower/2
  const {frame:p,spec:site}=east?{frame:span(s,left,right),spec:spec(name)}:westWall(s)
  const {front:f,rear}=east?mitredRange({...site,
    from:s.survey(left,0),to:s.survey(right,0),leftBoundary:[480.084,60.595],
    next:s.survey(s.w/2,0)}):streetRange(site,p)
  for(const y of [.34,1.03,4.42,8.29,11.99]){
    f.course({y:y+.018,z:.057,height:.193,depth:.289,material:string})
  }
  // Staircase 12 and the Rector's Lodgings return across the end
  // bays on the court. Keep the party walls blind below their roofs.
  for(const y of [1.03,4.42,8.29,11.99])rear.course({y,z:.05,height:.143,depth:.252,material:trim})
  for(let i=0;i<6;i++){
    if(east?i>0:i<2)continue
    const x=p.w*((i+.5)/6-.5)
    for(const [j,[y,height]] of rooms.entries())
      if(!j&&i===4)rear.door({id:'staircase',x,width:1.42,height:2.82,kind:'boarded'})
      else rear.opening({id:'quad-'+i+'-'+j,x,y,kind:'square',width:1.61,height:height*.91,lights:2,rows:5,trim:ash})
  }
  return f
}

// The sockets and feet follow the uninterrupted fall beside the stairs.
// The profile of the hopper above the string is inferred.
const hopper=stockLoft('exeter/hopper',[
  [-.5,.234],[-.416,.234],[-.279,.312],[-.17,.42],[.081,.46],[.162,.46],
  [.208,.416],[.307,.42],[.37,.5],[.47,.5],[.5,.459]
].map(([y,r])=>[[-r,y,-r],[r,y,-r],[r,y,r],[-r,y,r]]))(lead)
function pipe(host,x){
  const f=retain(host,'broad-pipe'),z=.269
  f.cyl(x,6.08,z,.065,.065,11.718,lead,24)
  for(const y of [.266,1.267,4.663,8.533,11.803])pipeSocket(f,x,y,z,.065,lead)
  pipeShoe(f,x,.266,z,.065,lead)
  f.box(x,12.122,z,.325,.394,.331,hopper)
  f.box(x,12.218,z/2,.203,.133,z,lead)
}

// Two staircases with staggered landings, flanked by sash windows.
const axes=[-8.42,-5.24,-2.31,2.31,5.24,8.42]
export function westLight(f,i,level){
  const x=axes[i]
  if(level==='lower')f.opening({id:'lower-'+i,kind:'pointed',x,y:3.51,width:.674,height:2.37,lights:1,rows:9,trim:ash})
  else if(level==='landing')f.opening({id:'landing-'+i,kind:'square',x,y:6.89,width:1.51,height:1.93,lights:2,rows:7,bars:0,trim:ash})
  else if(level==='stair')stairWindow(f,'stair-'+i,x)
  else{
    const [y,h]=rooms[level]
    chamberWindow(f,'room-'+i+'-'+level,x,y,1.847,h+.182)
  }
}
export function dormerSite(i){
  return {x:axes[i],width:2.95,base:eaves,eaves:13.61,rise:1.66,
    depth:3.69,z:.025,wall:ash,cover:slate,coping:trim}
}
export function atticLight(f){
  chamberWindow(f,'pair',0,13.249,1.394,1.756,true)
}
export function westDormer(f,i){
  const dormer=crossGable(f,'attic-'+i,dormerSite(i))
  atticLight(dormer)
  for(const k of sides)dormer.box(k*1.398,12.826,-1.48,.161,1.539,3,ash)
  dormer.cyl(0,15.404,0,.106,.066,.307,trim,8)
}
function westWing(f){
  const dormers=[]
  for(const [i,x] of axes.entries()){
    if(i===1||i===4){
      for(const level of ['lower','landing','stair'])westLight(f,i,level)
      continue
    }
    for(let j=0;j<rooms.length;j++)westLight(f,i,j)
    dormers.push(x)
    westDormer(f,i)
  }
  // Parapet panels stop at each dormer cheek, clear of the deep sills.
  let start=-f.w/2
  for(const end of [...dormers.map(x=>x-1.475),f.w/2]){
    f.box((start+end)/2,12.292,-.183,end-start,.48,.31,ash)
    f.box((start+end)/2,12.552,-.183,end-start,.113,.422,cope)
    start=end+2.95
  }
  for(const x of [-5.24,5.24])for(const k of sides){
    f.box(x+k*.71,12.697,-.118,.723,.48,.3,ash)
    f.box(x+k*.71,12.957,-.118,.788,.095,.418,cope)
  }
  // A continuous breast emerges from corbels between the two sets.
  for(const k of [-1,0,1]){
    f.box(k*.506,4.026,.158,.281,.488,.39,corbel)
    f.box(k*.506,4.271,.13,.351,.091,.432,cope)
  }
  f.box(0,8.26,.109,1.48,7.96,.366,ash)
  f.box(0,13.07,-.172,1.45,2.337,1.02,ash)
  // The projecting breast narrows above the last weathered cap.
  for(const y of [4.37,8.29,11.99,14.23])f.box(0,y,.039,1.62,.163,.791,cope)
  loft(f,ash,[[14.298,.762,.238],[14.359,.717,.219],[14.511,.592,.166]].map(([y,w,z])=>
    [[-w,y,-.61],[w,y,-.61],[w,y,z],[-w,y,z]]),{smooth:false,caps:true})
  for(const k of sides)pipe(f,k*6.79)
  for(const x of [-f.w/2+.596,0,f.w/2-.596])chimneys(retain(f,'broad-flues'),x)
}

const portal=portals({stone:'#c8b28e',trim})
function gateway(s){
  const p=face(s,-1.13,.23),d=depth+.23,h=16.41
  const model=building(p,{...spec('gate'),width:tower,depth:d,eaves:h,roof:{rise:0,cover:lead}})
  const f=model.elevation('front',p,{skin:true,base:-1.28})
  const rear=model.elevation('court',face(p,0,-d,pi),{skin:true,base:-1.28})
  for(const k of sides){
    const x=k*(tower+2.84)/4,w=(tower-2.84)/2
    p.box(x,1.66,-d/2,w,5.88,d-2*facingDepth,ash)
    p.block(x,-d/2,w,d)
  }
  p.box(0,(h+4.6)/2,-d/2,tower,h-4.6,d-2*facingDepth,ash)
  portal(f,{id:'passage',width:2.84,height:4.6,depth:d,spring:2.57,gates:true,cut:true,rear})
  for(const k of sides){
    const side=face(p,k*tower/2,-d/2,k*pi/2)
    side.box(0,h,.012,d,.213,.437,trim)
    for(let i=-3;i<=3;i++){
      side.box(i*1.319,h+.36,-.081,.812,.594,.365,ash)
      side.box(i*1.319,h+.704,-.081,.87,.117,.45,trim)
    }
  }
  p.box(0,h-.021,-d/2,tower-.31,.109,d-.32,lead)
  for(const end of [f,rear]){
    for(const y of [4.725,9.839,12.932,16.08])end.course({y,z:.046,height:.109,depth:.217,material:drip})
    end.box(0,h,.012,tower+.19,.213,.437,trim)
    for(let i=-2;i<=2;i++){
      const x=i*1.251
      end.box(x,h+.36,-.081,.812,.594,.365,ash)
      end.box(x,h+.704,-.081,.87,.117,.45,trim)
    }
    for(const k of sides)end.opening({id:'lancet-'+k,kind:'pointed',x:k*1.593,y:14.36,
      width:.733,height:2.149,lights:1,rows:6,trim:ash})
    end.opening({id:'upper',kind:'tracery',x:0,y:11.484,width:1.941,height:2.624,lights:2,rows:6,trim:ash})
    hoodMould(end,{spring:11.71,radius:1.179,rise:1.36,colour:trim})
  }
  rear.opening({id:'chamber',kind:'square',x:0,y:7.5,width:2.146,height:2.59,lights:3,rows:6,trim:ash})
  return f
}

// Taunt POX0119375 (1880), POX0591116 (before 1912) and POX0591122
// show the four flues rising well clear of the dormer finials.
function chimneys(f,x){
  f.box(x,13.48,-1.714,1.197,4.16,3.55,ash)
  for(const y of [15.36,15.56])f.box(x,y,-1.714,1.34,.172,3.71,trim)
  for(let i=0;i<4;i++){
    const z=-.428-i*.86
    f.cyl(x,16.805,z,.385,.385,2.36,ash,8)
    for(const y of [15.76,17.82,18.046])f.cyl(x,y,z,.445,.445,.152,trim,8)
    f.cyl(x,18.13,z,.298,.298,.026,lead,8)
  }
  f.flue(x,18.14,-1.7)
}

// The two oriels have different glazing but share the blind quatrefoils
// in the panels below the lights and round the head of the gate oriel.
function panels(f,y,count){
  const quad=mouldings(f),ring=new Color('#dfcdae'),dark=new Color('#635b4f')
  for(let i=0;i<count;i++){
    const x=f.w*((i+.5)/count-.5),r=Math.min(.164,.425*f.w/count)
    const path=[]
    for(let j=0;j<=24;j++){
      const a=j*pi/12,d=r*(.8+.2*Math.cos(4*a)),u=x+d*Math.cos(a),v=y+d*Math.sin(a)
      if(j)quad(dark,[x,y,.011],[...path.at(-1),.011],[u,v,.011])
      path.push([u,v])
    }
    section(path,[[-.032,.007],[-.011,.061],[.009,.058],[.015,.014]],(a,b,c,d)=>quad(ring,a,b,c,d))
  }
}

function eastWing(f){
  // VRWxlygU6o_ITt585Ju5jg, April 2026. The end oriel rises from
  // a chamfered plinth beside the railings of the Schools.
  const x=-7.14
  const faces=f.bay({id:'east-bay',x,width:3.48,frontWidth:1.94,projection:1.02,
    base:.83,top:8.27,tiers:[{y:2.69,height:2.65},{y:6.25,height:2.56}],
    joinery:'tracery',lights:2,rows:5,bars:0,courses:[1.187,4.243,4.768,7.696,8.27],
    surround:ash,trim})
  for(const p of faces){
    const n=p===faces[0]?2:1
    panels(p,4.5,n)
    for(let j=0;j<n*2;j++){
      const u=p.w*((j+.5)/(n*2)-.5)
      for(const k of sides)p.beam(u+k*.185,7.812,.043,u-k*.185,8.221,.043,.066,trim)
    }
  }
  f.box(x,.166,.441,2.02,1.354,1.17,ash)
  for(const k of sides)f.box(x+k*1.282,.166,.353,.376,1.354,1.153,ash,k*.647)
  pipe(f,-5.48)
  const axes=[x,-4.09,-1.43,1.15,3.86,7.039]
  for(const [i,u] of axes.entries()){
    const n=i===1||i===3?1:2,w=n===1?.861:1.651
    for(const [j,[y,h]] of rooms.entries()){
      if(!i&&j<2)continue
      f.opening({id:'light-'+i+'-'+j,kind:'sash',x:u,y,width:w,height:h,lights:n,rows:4,trim:'#e7dfcf'})
      if(n===2)f.box(u,y,.009,.116,h,.154,ash)
      hoodMould(f,{x:u,spring:y+h/2+.163,radius:w/2+.142,drop:.45,colour:trim})
      for(const k of sides){
        f.box(u+k*(w/2+.13),y,.012,.136,h+.23,.18,ash)
        f.box(u+k*(w/2+.14),y+h/2-.311,.085,.197,.23,.237,drip)
      }
    }
    if(i===4)continue
    const wide=i===0,width=wide?4.14:2.263
    const g=crossGable(f,'dormer-'+i,{x:u,width,eaves:wide?12.79:13.775,rise:wide?2.153:.878,
      depth:4.458,wall:ash,base:eaves,z:.04,cover:slate,coping:trim})
    g.opening({id:'sash',kind:'sash',x:0,y:12.93,width:wide?1.388:1.061,height:1.59,lights:2,rows:4})
    hoodMould(g,{spring:13.806,radius:wide?.818:.682,drop:.243,colour:trim})
    for(const k of sides)g.box(k*(width/2-.079),12.43,-1.246,.156,wide?.75:1.682,2.53,ash)
  }
  f.box(0,12.307,-.192,f.w,.521,.3,ash)
  stack(f,4.32,15.23,-3.81,4,ash)
}

function gateDetail(f){
  const bay=f.bay({id:'gate-oriel',width:2.759,frontWidth:1.561,projection:.89,base:5.371,top:10.055,
    y:7.724,height:3.242,lights:2,joinery:'tracery',rows:8,bars:1,trim,surround:ash,
    courses:[5.417,5.96,9.479,10.055]})
  for(const p of bay)for(const y of [5.681,9.75])panels(p,y,p===bay[0]?3:2)
  for(let i=0;i<4;i++){
    const d=.914-i*.15
    f.box(0,5.287-.114*i,d/2,1.973-i*.269,.126,d,i%2?ash:trim)
  }
  // Carved boss at the spring of the corbel.
  f.ball(0,4.832,.307,.314,.353,.294,ash)
  f.ball(0,4.806,.571,.144,.181,.112,trim)
  for(const k of sides){
    f.beam(.021*k,4.891,.668,.12*k,4.935,.619,.048,ash)
    f.ball(k*.068,4.855,.666,.024,.022,.017,lead)
  }
  f.ball(0,4.795,.674,.038,.066,.047,ash)
  for(const k of sides){
    f.box(k*2.231,1.54,.112,.371,4.481,.492,ash)
    f.box(k*2.231,.59,.177,.869,1.27,.711,ash)
    f.box(k*2.231,3.937,.181,.741,1.056,.328,trim)
    pipe(f,k*(tower/2-.099))
  }
  niche(retain(f,'broad-founder'))
}

// April 2026 Broad St panorama at 453.30,50.51, looking 155° up
// between the lancets. The dark against the shoulders is the canopy's
// shadow. Attribution to Stapledon tentative (Van der Krogt GBse133).
// Mitre, hand positions and hidden folds interpreted, no staff assumed.
function niche(f){
  const y=13.426
  f.part('founder',{kind:'sculpture',x:0,y:y+1.004,z:.297,width:1.135,height:3.184})
  for(const [v,r,R,h] of [[-.426,.227,.103,.314],[-.261,.454,.211,.181],
    [-.152,.551,.455,.097],[-.064,.489,.549,.128]]){
    f.cyl(0,y+v,.234,r,R,h,trim,8)
  }
  for(let i=-2;i<=2;i++){
    const a=i*pi/5
    f.ball(.35*Math.sin(a),y-.247,.202+.349*Math.cos(a),.084,.128,.084,ash)
  }
  f.box(0,y-.183,.224,.538,.366,.666,ash)
  const figure=drapedStatue(f,{x:0,y,z:.299,height:1.548,colour:trim,
    look:.087,bow:.128,twist:-.108,step:.071,shift:.036,cope:1.09,folds:8,
    hands:[[-.155,1.23,.221],[.114,1.028,.211]]})
  headwear(f,figure,mitre,{colour:trim,size:.192})
  for(const k of sides){
    f.cyl(k*.428,y+.879,.164,.069,.082,1.795,trim,8)
    for(const v of [.036,1.735])f.cyl(k*.428,y+v,.164,.119,.117,.126,ash,8)
  }
  // Three projecting pointed faces, mitred round the polygonal hood.
  for(let j=-1;j<=1;j++){
    const a=j*pi/3,g=face(f,.461*Math.sin(a),.174+.461*Math.cos(a),a)
    g.gable(0,y+1.827,-.095,.196,.351,.536,ash,pi/2)
    hoodMould(g,{spring:y+1.765,radius:.266,rise:.375,pointed:true,colour:trim,thickness:.092})
    g.cyl(0,y+2.173,.03,.012,.074,.238,trim,5)
    g.ball(.253,y+1.776,0,.074,.122,.087,trim)
  }
  f.cyl(0,y+2.036,.174,.542,.481,.39,ash,6)
  f.cyl(0,y+2.284,.174,.535,.602,.113,trim,6)
}

export function exeterBroad(){
  const s=plan()
  westWing(wing(s,'west'))
  gateDetail(retain(gateway(s),'broad-oriel'))
  eastWing(wing(s,'east'))
}
