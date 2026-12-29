import {building} from '../../architecture/building.js'
import {face,sides,pi,pitch,stack} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {projection} from '../../architecture/masonry/facetedBay.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {samples,sweep,loft} from '../../architecture/geometry/surfaces.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {retain} from '../../core/placement.js'
import {doorstep} from './queenJoinery.js'
import {showroom} from '../../survey/morris.js'

const oak=material('wood','#453026'),gold=material('brass','#d2ad68'),cream=material('render','#eadcbf')
const brick=material('brick','#904634'),buff=material('ashlar','#c7955e'),slate=material('slate','#615953')
const cyma=profile(-.067,0,.0008).projection(.158).drip(.021,.009).ovolo(.056,.056).fillet(.034)
  .projection(-.033).ogee(.078,.083).fillet(.026).astragal(.007).fillet(.012).weather(.25,.033).points
const stop=profile(-.011,0,.0005).projection(.026).ovolo(.008,.009).astragal(.005)
  .fillet(.006).weather(.024,.011).points
const bronze=material('brass','#895f36')

function bead(f,x,y,w,h,z,paint=oak){
  const a=w/2,b=h/2
  sweep(f,paint,[[x-a,y-b,z],[x-a,y+b,z],[x+a,y+b,z],[x+a,y-b,z]],
    [[.014,-.009],[.014,.006],[.009,.011],[-.004,.011],[-.011,.005],[-.011,-.009]],
    {up:[0,0,1],closed:true,loop:true})
}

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
    // One quadrant run across each springing, mitred to the glazing
    // slip beside the stile. The recessed glass sees a continuous rebate.
    const beadArc=[[x-a,4.44,.066],...arc,[x+a,4.44,.066]]
    sweep(f,oak,beadArc,[[-.061,-.168],[-.061,.073],[-.049,.087],[-.037,.087],
      [-.033,.08],[-.026,.08],[-.022,.067],[-.022,-.168]],{closed:true,up:[0,0,1]})
    sweep(f,bronze,beadArc,[[-.124,.059],[-.124,.076],[-.117,.079],[-.112,.075],[-.112,.059]],
      {closed:true,up:[0,0,1]})
    const key=[[6.548,.079,.18],[6.62,.101,.217],[6.936,.154,.256],[6.97,.147,.173]]
    loft(f,oak,key.map(([h,b,z])=>[[x-b,h,z],[x+b,h,z],[x+b,h,.03],[x-b,h,.03]]),{smooth:false,caps:true})
    for(const k of sides){
      f.box(x+k*(a+.053),5.451,.023,.123,2.922,.247,oak)
      f.box(x+k*(a+.026),5.456,.146,.023,2.911,.027,oak)
    }
    f.box(x,5.451,-.117,w-.139,2.92,.042,material('glass','#384347'))
    f.box(x,4.207,.016,w-.149,.434,.151,oak)
    for(const k of sides)f.box(x,4.207+k*.154,.097,w-.31,.018,.014,gold)
    f.box(x,4.434,.062,w,.086,.167,oak)
    course(f,oak,[[x-a,4.429,.136],[x+a,4.429,.136]],stop)
    bead(f,x,4.206,w-.342,.277,.096)
  })
}

// The surviving narrow arched head at the west end serves the upper
// rooms. Leave that door panelled. The opposite pair has clear lights
// into the showroom and two brass pulls let into the meeting stiles.
function sideDoors(f,x,west){
  const floor=showroom.floor,light=west?1:2,span=1.106/light
  const frame=retain(f,'showroom-entrance')
  doorstep(f,x,1.134,.139,floor,.518)
  f.part(west?'private':'public',{kind:'door',x,width:1.106,y:(floor+2.891)/2,height:2.891-floor})
  for(let j=0;j<light;j++){
    const u=x+(j+.5-light/2)*span,k=west?-1:2*j-1
    for(const side of sides){
      const stile=u+side*(span/2-.042)
      frame.box(stile,(2.891+floor)/2,.154,.081,2.891-floor,.131,oak)
      frame.box(stile-side*.024,(2.891+floor)/2,.221,.013,2.891-floor,.009,bronze)
    }
    for(const [a,b] of [[floor,.479],[.896,1.041],[2.74,2.891]])
      frame.box(u,(a+b)/2,.154,span-.153,b-a,.129,oak)
    frame.box(u,.691,.145,span-.164,.431,.081,oak)
    frame.box(u,.689,.188,span-.24,.344,.047,oak)
    bead(frame,u,.689,span-.202,.389,.208)
    if(west){
      frame.box(u,1.892,.143,span-.154,1.717,.124,oak)
      for(const side of sides){
        const a=x+.225*side
        frame.box(a,1.892,.212,.371,1.581,.04,oak)
        bead(frame,a,1.893,.396,1.606,.223)
      }
      frame.box(u,1.092,.226,.308,.078,.043,gold)
      frame.box(u,1.089,.252,.236,.029,.016,bronze)
    }else clearPane(face(f,u,.299),0,1.889,span-.159,1.706)
    bead(frame,u,1.889,span-.171,1.698,.197)
    for(const y of [.487,1.683,2.69]){
      const a=u+k*(span/2-.016)
      frame.cyl(a,y,.22,.016,.016,.121,bronze,10)
      for(const dy of [-.038,.038])frame.cyl(a,y+dy,.22,.017,.017,.034,gold,10)
    }
    const pull=u-k*(span/2-.059)
    frame.cyl(pull,1.23,.293,.016,.016,.369,gold,12)
    for(const side of sides){
      const y=1.23+side*.184
      frame.box(pull,y,.225,.049,.092,.013,bronze)
      frame.cyl(pull,y,.262,.017,.017,.081,gold,12,0,pi/2)
      frame.ball(pull,y,.293,.024,.024,.024,gold)
      for(const dy of [-.033,.033])frame.cyl(pull,y+dy,.232,.004,.004,.006,gold,8,0,pi/2)
    }
    frame.box(u,.399,.222,span-.051,.107,.012,bronze)
  }
  frame.box(x,2.941,.191,1.322,.113,.163,oak)
  frame.box(x,3.183,.089,1.214,.571,.058,west?oak:material('glass','#3e4c51'))
  if(west){
    const cap=samples(32,t=>[x-.501*Math.cos(pi*t),2.976+.398*Math.sin(pi*t),.134])
    sweep(f,oak,cap,[[-.059,-.044],[-.059,.026],[-.047,.036],[-.036,.038],[-.029,.023],[.024,.019],
      [.04,.053],[.071,.053],[.071,-.044]],{closed:true,up:[0,0,1]})
  }else{
    for(let j=-2;j<=2;j++)frame.box(x+j*.217,3.216,.148,.023,.471,.077,oak)
    frame.box(x,3.446,.147,1.242,.061,.124,oak)
  }
}
function plates(f,w){
  const floor=showroom.floor
  f.box(0,floor-.277,-1.547,w,.554,3.926,oak)
  for(let i=-11;i<=11;i++){
    const u=.472*i
    f.box(u,floor-.02,-1.547,.466,.04,3.914,material('floorboard',i%2?'#9f7351':'#a57b54'))
  }
  f.box(0,1.854,-3.398,w,3.365,.086,cream)
  f.box(0,.678,-3.309,w,.868,.095,oak)
  for(let i=-4;i<=4;i++){
    f.box(i*1.194,1.758,-3.261,.068,3.164,.124,oak)
    for(const y of [.396,1.077,2.933])f.box(i*1.194,y,-3.223,1.18,.054,.094,oak)
  }
  f.box(0,3.585,-1.705,w,.302,3.456,cream)
  for(const k of sides){
    f.box(k*(w/2-.106),1.537,-1.671,.212,3.72,3.54,oak)
    const x=k*(w/2-.819)
    sideDoors(f,x,k<0)
    f.box(x,3.563,.151,1.313,.338,.351,oak)
    course(f,oak,[[x-.646,3.413,.316],[x+.646,3.413,.316]],stop)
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
    course(f,oak,[[-4.088,y-.045,.453],[4.088,y-.045,.453]],stop)
  }
  const bars=retain(f,'plate-retainers')
  for(const k of sides){
    clearPane(face(f,0,.49),k*1.981,1.499,3.891,2.325)
    f.part('plate-'+k,{kind:'display',x:k*1.981,y:1.499,width:3.891,height:2.325,projection:.36})
  }
  for(const x of [-3.962,0,3.962]){
    bars.box(x,1.68,.362,.092,2.777,.156,oak)
    bars.box(x,1.496,.444,.056,2.316,.016,bronze)
    for(const k of sides){
      bars.box(x+k*.043,1.496,.38,.019,2.316,.033,oak)
      bars.box(x+k*.024,1.496,.452,.007,2.316,.009,gold)
    }
    for(const y of [.405,.96,1.498,2.042,2.58]){
      bars.cyl(x,y,.456,.008,.01,.011,gold,10,0,pi/2)
      bars.box(x,y,.462,.011,.002,.002,bronze,0,.58)
    }
  }
  for(let i=-9;i<=9;i++){
    bars.box(i*.411,2.844,.373,.027,.32,.041,oak)
    bars.box(i*.411,2.844,.394,.009,.32,.011,bronze)
    if(i<9)clearPane(face(f,0,.49),(i+.5)*.411,2.844,.402,.292)
  }
  for(const k of sides)clearPane(face(f,0,.49),k*3.817,2.844,.238,.292)
  // The separate east case holds a tyre rack and bare rims.
  for(const x of [1.15,3.444]){
    for(const z of [-.453,-1.183])f.box(x,.801,z,.075,1.065,.085,oak)
    for(const y of [.413,.932])f.box(x,y,-.824,.088,.07,.888,oak)
    for(const z of [-.453,-1.183]){
      f.box(x,.322,z,.119,.058,.132,bronze)
      f.box(x,1.337,z,.083,.019,.092,gold)
      for(const y of [.413,.932])f.cyl(x,y,z+.042,.014,.014,.016,gold,8,0,pi/2)
    }
  }
  for(const u of sides){
    f.box(2.3,.488,-.836+u*.205,2.461,.089,.056,oak)
    f.box(2.3,.535,-.836+u*.205,2.461,.012,.061,bronze)
    f.box(2.3,.555,-.836+u*.232,2.461,.042,.009,gold)
  }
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
  const model=building(s,{id:'queen-street/morris',width,depth,eaves,wall:cream,base:-.94,period:1914,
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
    for(const t of [.144,.411,.678,.913]){
      const x=k*3.376*t,y=13.303-3.804*t+.062
      front.cyl(x,y,1.476,.039,.048,.173,oak,8,0,pi/2)
      front.cyl(x,y,1.566,.013,.013,.016,bronze,8,0,pi/2)
    }
    // Projecting brackets under the ends of the bargeboard, also
    // visible from the opposite pavement. Pegs kept in the tenons.
    front.beam(k*3.015,7.982,.705,k*3.015,9.416,1.287,.132,oak)
    for(const y of [8.019,9.387])front.cyl(k*3.015,y,.819,.019,.019,.063,bronze,8,0,pi/2)
  }
  front.box(0,eaves,1.185,6.736,.217,.458,oak)
  front.box(0,eaves-.058,.511,6.493,.104,1.329,oak)
  gutter(front,{path:[[-width/2,eaves,.068],[-3.29,eaves,.068]]})
  gutter(front,{path:[[3.29,eaves,.068],[width/2,eaves,.068]]})
  for(const k of sides){
    const x=k*(width/2-.066)
    downpipe(front,{head:false,radius:.036,path:[[x,9.48,.155],[x,9.059,.155],[x,8.926,.306],
      [x,3.972,.306],[x,3.657,.541],[x,.329,.541],[x,.183,.585]]})
  }
  gutter(rear,{path:[[-width/2,eaves,.042],[width/2,eaves,.042]]})
  downpipe(rear,{head:false,path:[[.944,eaves-.081,.142],[.944,.246,.142],[.944,.119,.27]]})
}
