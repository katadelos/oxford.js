import {building} from '../../architecture/building.js'
import {face,sides,pi,pitch,stack} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {projection} from '../../architecture/masonry/facetedBay.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {samples,sweep,loft} from '../../architecture/geometry/surfaces.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {gutter} from '../../architecture/roofs/rainwater.js'
import {showroom} from '../../survey/morris.js'

const oak=material('wood','#453026'),gold=material('brass','#d2ad68'),cream=material('render','#eadcbf')
const brick=material('brick','#904634'),buff=material('ashlar','#c7955e'),slate=material('slate','#615953')
const cyma=profile(-.067,0).projection(.182).ovolo(.056,.056).fillet(.034)
  .projection(-.033).ogee(.078,.083).fillet(.052).weather(.25,.033).points

function archedPlate(f,x,w,id){
  const a=w/2-.11,y=5.714,rise=1.072
  f.opening({id,x,y:5.451,width:w,height:2.922,kind:'segmental',lights:1,rows:1,rise},()=>{
    // A broad plate within the arched wooden frame. The corners
    // above the arch are solid, with a flush band across the head.
    const arc=samples(52,t=>[x-a*Math.cos(pi*t),y+rise*Math.sin(pi*t),.066])
    for(let i=0;i<52;i++){
      loft(f,oak,[arc[i],arc[i+1]].map(([u,h])=>[[u,h,.016],[u,6.911,.016],[u,6.911,-.156],[u,h,-.156]]),{smooth:false,caps:false})
    }
    sweep(f,oak,arc,[[-.06,-.097],[.04,-.097],[.068,-.062],[.073,.031],[.044,.075],[-.124,.071],[-.124,-.097]],
      {closed:true,up:[0,0,1]})
    const key=[[6.548,.079,.18],[6.62,.101,.217],[6.936,.154,.256],[6.97,.147,.173]]
    loft(f,oak,key.map(([h,b,z])=>[[x-b,h,z],[x+b,h,z],[x+b,h,.03],[x-b,h,.03]]),{smooth:false,caps:true})
    for(const k of sides)f.box(x+k*(a+.053),5.451,.023,.123,2.922,.247,oak)
    f.box(x,5.451,-.117,w-.139,2.92,.042,material('glass','#384347'))
    f.box(x,4.207,.016,w-.149,.434,.151,oak)
    for(const k of sides)f.box(x,4.207+k*.154,.097,w-.31,.018,.014,gold)
    f.box(x,4.434,.062,w,.086,.167,oak)
  })
}
function plates(f,w){
  const floor=showroom.floor
  f.box(0,floor-.277,-1.547,w,.554,3.926,oak)
  for(let i=-11;i<=11;i++){
    const u=.472*i
    f.box(u,floor-.02,-1.547,.466,.04,3.914,material('floorboard',i%2?'#9f7351':'#a57b54'))
  }
  f.box(0,1.739,-3.398,w,3.135,.086,cream)
  f.box(0,.678,-3.309,w,.868,.095,oak)
  for(let i=-4;i<=4;i++){
    f.box(i*1.194,1.758,-3.261,.068,3.164,.124,oak)
    for(const y of [.396,1.077,2.933])f.box(i*1.194,y,-3.223,1.18,.054,.094,oak)
  }
  f.box(0,3.264,-1.572,w,.138,3.874,cream)
  for(const k of sides){
    f.box(k*(w/2-.106),1.537,-1.671,.212,3.72,3.54,oak)
    const x=k*(w/2-.819)
    for(const t of sides){
      const u=x+t*.277
      f.box(u,1.514,.069,.547,2.814,.112,oak)
      clearPane(face(f,u,.294),0,1.922,.444,1.753)
      for(const j of sides){
        f.box(u+j*.236,1.537,.179,.061,2.804,.137,oak)
        f.box(u,.617+j*.361,.186,.445,.062,.123,oak)
      }
      f.box(u,.627,.168,.357,.578,.093,oak)
      f.cyl(u-t*.149,1.23,.251,.033,.033,.426,gold,12)
      for(const j of sides)f.ball(u-t*.149,1.23+j*.198,.248,.045,.047,.061,gold)
    }
    f.box(x,3.183,.111,1.245,.581,.062,'#3e4c51')
    for(let j=-2;j<=2;j++)f.box(x+j*.217,3.183,.159,.023,.558,.069,oak)
    f.box(x,2.941,.191,1.322,.113,.163,oak)
    for(const u of [w/2-.149,4.116]){
      f.box(u*k,1.762,.226,.284,3.53,.48,buff)
      for(const z of [-1,1])f.box(u*k+.088*z,1.891,.479,.024,2.633,.036,oak)
      for(const [y,h,d] of [[.238,.476,.617],[.533,.112,.579],[3.194,.133,.591],[3.321,.143,.643]])
        f.box(u*k,y,.204,.361,h,d,buff)
    }
  }
  f.box(0,.149,.226,8.083,.329,.397,oak)
  f.box(0,3.369,.216,8.083,.677,.477,oak)
  f.sign('MORRIS   GARAGES',0,3.385,.459,7.861,.513,'#453026','#e5c483')
  for(const y of [.318,2.671,3.023,3.714]){
    f.box(0,y,.381,8.177,.079,.151,oak)
    f.box(0,y,.461,8.196,.019,.017,gold)
  }
  clearPane(face(f,0,.49),0,1.669,8,2.755)
  for(const x of [-3.962,0,3.962])f.box(x,1.68,.362,.092,2.777,.156,oak)
  for(let i=-9;i<=9;i++)f.box(i*.411,2.844,.373,.027,.32,.041,oak)
  // The separate east case holds a tyre rack and bare rims.
  for(const x of [1.15,3.444]){
    for(const z of [-.453,-1.183])f.box(x,.801,z,.075,1.065,.085,oak)
    for(const y of [.413,.932])f.box(x,y,-.824,.088,.07,.888,oak)
  }
  for(const u of [-1,1])f.box(2.3,.488,-.836+u*.205,2.461,.066,.056,oak)
  for(let i=0;i<12;i++){
    const ring=samples(56,t=>[1.462+i*.144+.182*Math.cos(t*2*pi),.807+.318*Math.sin(t*2*pi),-.822+.265*Math.cos(2*pi*t)],true)
    const tube=samples(14,t=>[.054*Math.cos(t*2*pi),.046*Math.sin(2*pi*t)],true)
    sweep(f,i<8?'#282426':gold,ring,tube,{closed:true,loop:true,smooth:true,up:[1,0,0]})
  }
}

// 36–37 Queen Street, Herbert Quinton, 1912. Oxford Heritage Walks 5
// pp.3–4, plan 1961 OS. Surviving upper work checked against Google
// UG4V56nUnHLIEg5G1tU8PA (Aug 2024). Modern retail fittings excluded.
export function morrisShowroom(s,width){
  const eaves=9.546,depth=12
  const model=building(s,{id:'queen-street/morris',width,depth,eaves,wall:cream,base:-.94,period:1913,
    source:'Oxford Heritage Walks 5 pp.3–4, City Engineer 1961 OS, surviving Quinton oriel and gable.',
    inferred:'Shop entrances, colours, bay depth and display stock. The second Oxford is an illustrative showroom car.'})
  const front=model.elevation('front',s,{base:3.728,skin:true})
  s.box(0,(eaves+3.728)/2,-depth/2,width,eaves-3.728,depth-.32,cream)
  s.box(0,1.394,-7.652,width,4.674,8.376,brick)
  s.block(0,-5.762,width,12.476)
  const rear=model.elevation('rear',face(s,0,-depth,pi),{skin:true,wall:brick})
  for(let j=-1;j<=1;j++)for(const y of [2.013,5.594,8.183])rear.opening({id:'yard-'+j+'-'+y,
    kind:'sash',x:j*3.381,y,width:1.317,height:1.808})
  plates(front,width)
  pitch(s,0,eaves,-6,width,12,3.684,slate,brick,sides,[],[
    {width:6.975,depth:6.677,y:eaves,rise:3.74,z:-1.967,yaw:pi/2}])
  stack(s,-width/2+.578,12.334,-6,3,brick)
  const bay=projection(front,[[-2.193,0],[-1.176,1.018],[1.176,1.018],[2.193,0]])
  bay.deck(3.709,oak,true)
  const {leaves}=bay.storey(model,{id:'oriel',base:3.704,top:9.594,wall:oak})
  for(const [i,f] of leaves.entries()){
    if(i===1)archedPlate(f,0,f.w-.161,'plate')
    else{
      f.opening({id:'return',kind:'fixed',x:0,y:5.683,width:f.w-.172,height:2.516,lights:1,rows:1,trim:oak})
      f.box(0,4.213,.011,f.w,.439,.115,oak)
    }
    f.opening({id:'gallery',kind:'casement',x:0,y:8.17,width:f.w-.17,height:1.435,lights:i===1?3:2,rows:1,trim:oak})
  }
  for(const y of [3.724,6.986,7.225,8.863])bay.band(y,oak,cyma)
  for(const k of sides){
    archedPlate(front,k*3.789,2.684,'arch-'+k)
    front.opening({id:'attic-'+k,x:k*4.129,y:8.17,width:1.514,height:1.44,kind:'casement',lights:2,rows:2,trim:oak})
    for(const x of [2.376,width/2-.196]){
      front.box(k*x,5.409,.068,.36,3.26,.314,buff)
      for(const y of [3.917,6.926])front.box(k*x,y,.092,.458,.214,.379,buff)
    }
    for(const y of [3.724,6.986,7.225])course(front,oak,[[k<0?-width/2:2.193,y,0],[k<0?-2.193:width/2,y,0]],cyma)
    for(const t of [1.172,2.481,3.286,4.928,5.41])front.box(k*t,8.485,.107,.127,2.18,.241,oak)
    front.box(k*3.015,8.513,.708,.218,2.56,.219,oak)
    front.beam(k*3.015,7.957,.712,k*2.254,9.061,.712,.133,oak)
    for(const u of [.777,1.377])front.beam(k*u,3.703,.924,k*u,3.532,-.17,.156,oak)
  }
  front.gable(0,eaves,1.211,.283,3.62,6.513,cream,pi/2)
  for(let j=-4;j<=4;j++){
    const h=3.644-.797*Math.abs(j)
    front.box(.702*j,eaves+h/2,1.364,.149,h,.119,oak)
  }
  for(const k of sides){
    const rail=[[k*3.376,eaves-.047,1.354],[0,13.303,1.354]]
    course(front,oak,k<0?rail:rail.reverse(),cyma)
    front.beam(k*3.083,eaves,1.37,k*1.434,eaves+1.354,1.37,.137,oak)
  }
  front.box(0,eaves,1.185,6.736,.217,.458,oak)
  front.box(0,eaves-.058,.511,6.493,.104,1.329,oak)
  gutter(front,{path:[[-width/2,eaves,.068],[-3.29,eaves,.068]]})
  gutter(front,{path:[[3.29,eaves,.068],[width/2,eaves,.068]]})
}
