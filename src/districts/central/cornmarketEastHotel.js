// Taunt POX0104141 (1909), checked against POX0103780 and POX0103813
// (1907). Counting from the north there are three dormers, all to the
// left of the little gable. The two Venetian windows above the ironwork
// are different upstairs, where a rectangular sash replaces each fan.
import {retain} from '../../core/placement.js'
import {facade} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {roofStack} from '../../architecture/roofs/assembly.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {throughPassage} from '../../architecture/passage.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'
import {run,face,pi,sides,pitch,stack,iron,slate,oak,trim,brick,groundLevel,gradedSill} from '../../architecture/range.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {ironBar} from '../../architecture/craft/wrought.js'
import {band,crown,archivolt,flowerBox,gallery} from './cornmarketEastJoinery.js'
import {saloon,saloonRooms,saloonSash} from './roebuckSaloon.js'
import {drive as coach,span,door,floor,receptionThreshold} from './roebuckLevels.js'

const lime=material('render','#dfd2bc'),stone='#c6b69d',graphite='#3a4241'
const limewash=material('paint',trim),lead=material('lead','#75736c')
const timber=material('wood',oak),metal=material('iron',graphite)
const ash=material('ashlar',stone),cover=material('slate',slate)
const depth=10.8,eaves=10.68,rise=2.84
function passage(f){
  const s=face(f,coach,0),gates=retain(s,'carriage-gates')
  // Shallow broken falls in the wheel courses follow the surveyed ground.
  const n=16
  for(let j=0;j<n;j++){
    const z=-(j+.5)*depth/n,y=groundLevel(s,0,z)
    s.box(0,y-.125,z,span,.292,depth/n,'#827869')
    for(const k of sides)s.box(k*.729,y+.036,z,.326,.041,depth/n-.014,'#ae9e85')
    s.box(0,y+.028,z,.108,.032,depth/n-.008,'#635d52')
    if(j%2===0)s.box(0,3.336,z,span,.129,.178,timber)
  }
  for(const k of sides){
    const x=k*(span/2-.066)
    for(const z of [-.25,-depth+.25]){
      const h=groundLevel(s,x,z)
      s.obstacle(x,z,.32,.32)
      revolve(gates,reliefColour(metal),[[-.122,.16],[.081,.16],[.148,.132],
        [.393,.092],[.568,.074],[.583,.093],[.639,.088],[.69,.041],[.697,.01]]
        .map(([y,r])=>[y+h,r]),{x,z,steps:10,creases:[1,2,5,6],range:185,caps:true})
    }
    // Fold back to the strip of masonry before the doors into the
    // saloon and coffee room. The rails finish on the inner faces.
    gates.box(k*1.54,1.606,-.443,.218,3.391,.185,timber)
    gates.box(x,1.549,-1.247,.083,2.895,1.454,timber)
    s.obstacle(x-k*.028,-1.165,.155,1.633)
    for(const y of [.421,2.623]){
      gates.box(x-k*.059,y,-1.22,.037,.092,1.463,metal)
      gates.cyl(x-k*.059,y,-.493,.041,.041,.237,metal,10)
      gates.box(x-k*.046,y-.097,-.411,.072,.052,.183,metal)
      for(let i=0;i<5;i++)gates.cyl(x-k*.086,y,-.618-i*.302,.015,.015,.029,metal,8,pi/2)
    }
    for(let i=1;i<9;i++)gates.box(x-k*.044,1.557,-.52-i*1.454/9,.011,2.868,.012,metal)
    gates.box(x-k*.065,1.432,-1.842,.072,.197,.093,metal)
    gates.box(k*1.486,3.294,-depth/2,.129,.221,depth,timber)
    gates.box(k*1.482,3.279,-depth/2,.146,.076,depth,material('paint','#674d36'))
  }
  // Taunt's hanging lamp stands just off the northern carriage jamb.
  const u=-span/2+.06,lantern=retain(s,'drive-lantern')
  lantern.beam(u,2.34,0,u,3.51,1.49,.047,iron)
  lantern.box(u,3.544,.759,.059,.077,1.58,iron)
  s.cyl(u,3.149,1.518,.327,.235,.542,{gas:'#f3dca5'},4,0,0,pi/4)
  lantern.cyl(u,3.512,1.518,.102,.425,.194,iron,4,0,0,pi/4)
  lantern.cyl(u,2.847,1.518,.272,.245,.07,iron,4,0,0,pi/4)
  lantern.ball(u,2.759,1.518,.072,.101,.072,iron)
  for(const k of sides)for(const j of sides)
    lantern.beam(u+.166*k,2.87,1.518+.166*j,u+.232*k,3.412,1.518+.232*j,.026,iron)
}

function balcony(f){
  const deck=3.636,rail=.939
  // Taunt shows the drive clear under the rising HOTEL lettering.
  // Carry it on the jambs and the masonry between the lower windows.
  gallery(f,{y:deck,depth:rail,height:.812,lattice:true,
    bearings:[-10.249,-7.928,-5.881,-3.664,-1.116,1.276,3.097,6.583,8.612,10.351]})
  const girder=retain(f,'hotel-lintel')
  for(const y of [3.412,3.504])girder.box(coach,y,.894,3.588,.026,.132,metal)
  girder.box(coach,3.459,.894,3.588,.097,.033,metal)
  for(const x of [-9.04,-6.811,-4.951,-2.404,.374,2.165,4.83,7.739,9.469])
    flowerBox(f,x,4.081,.614,1.152,{deck,rail})
  const letters=material('iron','#ebd8af')
  inscription(f,{text:'ROEBUCK',x:-1.025,y:3.671,z:1.003,height:.591,advance:1.264,colour:letters,range:480})
  // Follow the slight arc of the openwork lettering over the drive.
  const height=t=>3.266+.268*(1-t*t)
  for(const y of [0,.285])ironBar(f,Array.from({length:19},(_,i)=>{
    const t=(i-9)/9
    return [coach+t*span/2,height(t)+y,1]
  }),{colour:graphite})
  for(const [i,text] of [...'HOTEL'].entries()){
    const t=(i-2)*.292
    inscription(f,{text,x:coach+span*t/2,y:height(t)+.013,z:1.017,height:.247,colour:letters,range:480})
  }
}

function venetian(f,x,i){
  for(const [j,y,h] of [[1,5.043,2.26],[2,8.716,1.689]]){
    const fan=j===1,r=fan?.638:0
    f.opening({id:'centre-'+i+'-'+j,kind:fan?'fan':'sash',lights:3,rows:4,x,y:y+r/2,width:1.276,height:h+r})
    for(const k of sides)f.opening({id:'narrow-'+i+'-'+j+'-'+k,x:x+k*.942,y,width:.397,height:h,kind:'sash',lights:1,rows:4})
    if(fan){
      archivolt(f,x,y+h/2,1.276,r)
      for(const k of sides)band(f,y+h/2,.599,x+k*.959)
      band(f,6.99,1.782,x)
    }
    band(f,y-h/2-.144,2.494,x,stone)
  }
}

// Taunt's views from both ends separate the stacks of 11 and the
// Roebuck. The long pot rows run back from the street. Lead cheeks
// return into the slate below the three almost flat dormer tops.
const cheek=stockSection('roebuck-cheek',[[.5,-.5],[.5,.5],[-.5,.5]])(lead)
function attic(model,s){
  const openings=[],fall=2*rise/depth,level=z=>eaves+.088-z*fall
  for(const [i,x] of [-8.68,-5.575,-2.421].entries()){
    const z=-.746,seat=level(z),top=12.584,run=(top-seat)/fall
    const p=face(s,x,z)
    const d=model.elevation('dormer-'+(i+1),p,{width:1.564,base:seat-.081,top,skin:true,wall:limewash})
    d.opening({id:'light',kind:'sash',x:0,y:seat+.724,width:1.247,height:1.162,lights:2,rows:2,trim})
    d.box(0,(top+seat)/2,-.218,1.478,top-seat,.118,timber)
    for(const k of sides){
      d.box(k*.738,(top+seat)/2,-run/2,.088,top-seat,run,cheek)
      d.box(k*.721,(top+seat)/2,.03,.115,top-seat,.105,limewash)
      d.box(k*.406,top+.076,-run/2,.033,.052,run+.267,lead,0,0,.024)
    }
    d.box(0,top+.034,-run/2,1.702,.098,run+.256,lead,0,0,.024)
    d.box(0,top-.042,.054,1.691,.112,.147,limewash)
    openings.push({plan:roofFootprint({x,z:z-run/2,width:1.564,depth:run}),apron:.119,upstand:.091})
  }
  for(const [x,n,h] of [[-4.253,5,14.456],[1.738,5,14.733],[9.31,2,13.984]]){
    openings.push(roofStack(s,{x,z:-depth/2,yaw:pi/2,width:.394*n+.178,depth:.747,
      base:12.055,shoulder:12.594,sill:13.448,top:h,flues:n,colour:reliefColour('#a7755c','brick')}))
    s.flue(x,h+.912,-depth/2)
  }
  // The little blind gable ends just above the rake. Its two valleys
  // die on the pitch before the last dormer's lead upstand.
  const x=.819,z=-2.182,y=level(z),g=face(s,x,z)
  const cross={x,z:z-1.371,y:y-.013,width:2.996,depth:3.35,rise:1.189,yaw:pi/2}
  g.gable(0,y-.114,-.073,.16,1.242,3.29,lime,pi/2)
  for(const k of sides){
    g.beam(0,y+1.143,.085,k*1.67,y-.039,.085,.128,limewash)
    s.gable(k*(s.w/2-.083),eaves,-depth/2,.166,rise,depth,lime)
  }
  roofPlanes(s,{wings:[{width:s.w+.066,depth:depth+.238,y:level(.119),
    z:-depth/2,rise:rise+.119*fall},cross],openings,thickness:.14,colour:cover})
}

export function roebuck(s){
  const {model,front:f,rear,section}=throughPassage(s,{
    id:'cornmarket/8-10',period:1908,depth,eaves,wall:lime,roof:{kind:'pitched',rise},
    source:'Taunt POX0104141, POX0103813 and POX0103780. Oxford History, Cornmarket 8–10. OS 25-inch city plate.',
    inferred:'Depth of drive, side doors, wheel courses and yard elevation. Bed mouldings, flowers and saloon interiors.'
  },{id:'carriageway',x:coach,width:span,height:3.4,clearance:3.215,reveals:sides.map(side=>({
    side,id:side<0?'reception':'coffee',room:saloon,doors:[{id:'door',at:side<0?door:4.731,
      width:receptionThreshold.width,height:receptionThreshold.height,
      ...(side<0?{sill:floor,walkThrough:'both'}:{}),
      fanlight:'square',fanHeight:.496,kind:'glazed',paint:graphite,paired:true}]
  }))})
  passage(f)
  saloonRooms(f,section.cheeks)
  attic(model,s)
  const flats=[[-9.04],[-6.811,-4.951],[.374,2.165],[7.739,9.469]]
  for(const [i,bay] of flats.entries()){
    for(const [j,x] of bay.entries()){
      f.opening({id:'piano-'+i+'-'+j,kind:'sash',x,y:5.177,width:1.361,height:2.571,lights:3,rows:6})
      f.opening({id:'room-'+i+'-'+j,kind:'sash',x,y:8.716,width:1.338,height:1.689,lights:3,rows:4})
      if(!i)band(f,6.546,1.704,x)
    }
    if(i)band(f,6.546,bay[1]-bay[0]+1.62,(bay[0]+bay[1])/2)
  }
  venetian(f,-2.404,1)
  venetian(f,coach,2)
  for(const [i,x] of [-9.04,-6.811,-4.951,-2.404,.374,2.165,7.739,9.469].entries()){
    const wide=i<4,w=wide?1.408:1.145
    saloonSash(f,i,{id:'saloon-'+i,kind:'sash',x,y:1.937,width:w,height:2.147,lights:wide?2:1,rows:2,trim:graphite})
    band(f,.705,w+.218,x,stone)
    if(!wide){
      const guard=retain(f,'saloon-guard-'+i)
      for(let j=-3;j<=3;j++)guard.box(x+j*.133,1.234,.045,.018,.599,.035,iron)
      for(const y of [.944,1.535])guard.box(x,y,.046,w,.045,.054,iron)
    }
  }
  f.course({y:.109,z:.019,height:.41,depth:.162,material:stone})

  balcony(f)
  band(f,eaves-.31,f.w,0,trim,crown)
  // From -3.13 to 3.04 the three-storey wing abuts the hotel, then
  // the rooms over the drive. Only the north and south ends see sky.
  for(const [i,x] of [-8.784,-6.095,-4.218,9.489].entries())
    for(const [level,y] of [1.649,5.241,8.716].entries()){
      rear.opening({id:'yard-'+level+'-'+i,kind:'sash',x:-x,y,width:1.205,height:level===1?1.995:1.614,lights:3,rows:4})
    }
  for(const x of [4.126,7.294])
    rear.opening({id:'over-drive-'+x,kind:'sash',x:-x,y:9.099,width:1.147,height:1.441,lights:2,rows:4})
  gutter(rear,{path:[[-f.w/2,eaves-.036,.135],[f.w/2,eaves-.036,.135]]})
  for(const u of [-8.364,3.427])
    downpipe(rear,{head:false,path:[[u,eaves-.036,.135],[u,eaves-.347,.097],[u,.216,.097],[u,.137,.176]]})
}

// The two roofs behind Market Street meet the north wall of the hotel
// wing. Measure both from this wall, leaving the narrow break between
// them and the two irregular areas of daylight behind the street houses.
export function roebuckStores(){
  const wing=run(357.5,234.93,327.39,245.97)
  function rooms(s,id,d,h,wall,cover){
    const rise=d*.33
    const unit=streetRange({id:'cornmarket/8-10/'+id,period:1908,depth:d,eaves:h,wall,
      roof:{kind:'pitched',rise,cover},gableEnds:[-1],
      source:'OS 25-inch city plate, service ranges behind the Roebuck and Market Street.',
      inferred:'Roof lines and internal plot division. Stores opening on the yard and lights to the narrow courts.'},s)
    stack(s,s.w/2-.839,h+rise-.061,-d/2,2,brick)
    return unit
  }
  function lights(f,x,y,w=1.031,h=1.341){
    f.opening({id:'light-'+x+'-'+y,x,y,width:w,height:h,kind:'casement',lights:2,rows:3,trim:oak})
  }
  function hatch(f,x,width){
    f.door({id:'yard',x,width,height:2.317,paired:width>1.4,kind:'boarded',
      paint:'#395047',sill:gradedSill(f,x,width)})
  }
  const hotel=rooms(wing,'wing',6.164,8.33,lime,slate)
  for(const x of [-14.814,-12.239,13.275,15.098]){
    for(const y of [4.227,7.011])lights(hotel.front,x,y)
    if(x===-12.239)hatch(hotel.front,x,1.642)
    else lights(hotel.front,x,1.608)
  }
  for(const y of [1.596,4.227,7.011])for(const k of sides)lights(hotel.ends[-1],1.418*k,y)
  for(const [id,a,b,d,h,wall] of [
    ['west-store',3.857,17.522,4.868,5.79,material('brick',brick)],
    ['east-store',18.26,26.87,8.134,6.03,lime]
  ]){
    const s=run(...wing.survey(wing.w/2-b,d),...wing.survey(wing.w/2-a,d))
    const {front,ends}=rooms(s,id,d,h,wall,'#854f39')
    // Only the eastern bays stand clear of the backs of the shops.
    const count=a<10?2:3
    for(let i=0;i<count;i++){
      const x=-s.w/2+1.295+i*2.34
      lights(front,x,h-1.477)
      if(i===0)hatch(front,x,1.27)
      else lights(front,x,1.564)
    }
    const end=ends[-1]
    if(count===3){
      hatch(end,-1.213,1.844)
      for(const x of [-2.711,.037,2.514])lights(end,x,4.356)
      lights(end,1.913,1.543)
    }else lights(end,0,4.067,.785,1.102)
    gutter(front,{path:[[-s.w/2,h-.056,.158],[-s.w/2+count*2.34,h-.056,.158]]})
    const x=.217-s.w/2
    downpipe(front,{radius:.045,path:[[x,h-.056,.158],[x,h-.381,.081],[x,.266,.081],[x,.138,.221]]})
  }
}

// Paired coach-house doors in the service court. The 1854 sale notice
// (Oxford History, 8–10) distinguishes locked coach houses, stalls and
// hay stores. The use and fittings of this narrow strip as a store for
// the adjoining yard are conjectural. Daylight reaches the drive through
// two high grilles, keeping the wheel track clear of low opening leaves.
function carriageStores(model,s,w,d,head,wall){
  const t=1.234
  const outer=face(s,0,-d,pi),inside=face(s,0,-d+t)
  const stalls=model.elevation('stores',outer,{top:head,skin:true})
  const rear=model.elevation('store-back',inside,{top:head,skin:true})
  const grille=retain(rear,'store-guard')
  s.obstacle(0,-d+t/2,w,t)
  s.box(0,-.336,-d+t/2,w,.762,t,ash)
  s.box(0,head-.048,-d+t/2,w,.096,t,timber)
  for(const u of [-w/2+.075,0,w/2-.075])
    s.box(u,head/2,-d+t/2,.151,head,t,wall)
  for(const k of sides){
    const x=k*w/4
    stalls.door({id:'stable-'+k,x,width:1.94,height:2.477,z:-.075,
      kind:'boarded',paired:true,paint:'#504736',sill:gradedSill(stalls,x,1.94)})
    stalls.box(x,2.713,.036,2.307,.196,.253,timber)
    for(const side of sides){
      const u=x+side*1.051
      stalls.box(u,1.523,.004,.162,2.197,.216,timber)
      stalls.box(u,.135,.026,.201,.593,.253,ash)
    }
    rear.aperture({x,width:1.429,base:1.925,top:2.489})
    for(const y of [1.911,2.503])grille.box(x,y,.002,1.683,.117,.244,ash)
    for(let j=-5;j<=5;j++)grille.cyl(x+j*.126,2.207,-.061,.021,.021,.59,metal,8)
    grille.box(x,2.207,-.079,1.463,.042,.067,metal)
    rear.box(x,1.12,.025,w/2-.237,.137,.133,timber)
  }
  rear.box(0,.175,.025,w,.414,.179,ash)
}

// The OS back ranges run down the line of the hotel entrance. Retain the
// rooms over the drive to the first open yard on its south side. The turn,
// sill levels and construction under the rooms are inferred.
export function roebuckDrive(){
  const west=[329.48,251.78],elbow=[339.2,248.31],east=[345.3,246.1]
  for(const [a,b,d,h,n,wall,open] of [[west,elbow,4.88,6.73,4,material('ashlar',stone),false],
      [elbow,east,4.86,5.91,2,material('brick',brick),true]]){
    const s=run(...b,...a),w=s.w,head=3.233
    const id=open?'court':'drive'
    const model=building(s,{id:'cornmarket/8-10/'+id,period:1908,width:w,depth:d,base:-.73,eaves:h,wall,
      source:'OS city plate and Taunt POX0104141, entrance to the Roebuck Hotel.',
      inferred:'Course of the entrance to the first open yard, covered turns, stable and service doors, floor and roof heights.'})
    s.footprint(0,-d/2,w,d)
    s.box(0,(h+head)/2,-(d-.16)/2,w,h-head,d-.16,wall)
    pitch(s,0,h,-d/2,w,d,d*.33,slate,wall)
    s.box(0,head-.05,-d/2,w,.113,d,timber)
    s.box(0,head-.199,-.301,w,.208,.242,timber)
    s.box(0,head-.199,-d+(open?.314:1.183),w,.208,.242,timber)
    const beams=2*n,bearing=retain(s,'drive-bearers')
    for(let j=0;j<=beams;j++){
      const x=(j/beams-.5)*(w-.164)
      bearing.box(x,head-.15,-d/2,.156,.179,d-.263,timber)
      bearing.box(x,head-.329,-.367,.236,.109,.237,ash)
      if(!open)bearing.box(x,head-.329,-d+1.219,.236,.109,.237,ash)
    }
    const side=model.elevation('yard',face(s,0,-d,pi),{base:head,skin:true})
    gutter(side,{path:[[-w/2,h-.061,.163],[w/2,h-.061,.163]]})
    const drain=w/2-.196
    downpipe(side,{head:false,path:[[drain,h-.061,.163],[drain,h-.371,.107],
      [drain,.243,.107],[drain,.148,.212]]})
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      side.opening({id:'room-'+i,x,y:h-1.307,width:1.169,height:1.518,kind:'sash',lights:2,rows:4})
    }
    const wallPlane=face(s,0,-.314,pi)
    wallPlane.cut=facade(wallPlane,w,head,-.73,wall,.314)
    const passage=model.elevation('passage',wallPlane,{top:head})
    const x=open?.493:-1.732
    passage.door({id:'service',x,width:1.196,height:2.192,kind:'boarded',paint:oak,sill:gradedSill(passage,x,1.196)})
    for(const v of open?[-1.631]:[.441,2.719])
      passage.opening({id:'light-'+v,x:v,y:1.742,width:1.329,height:1.264,kind:'casement',lights:3,rows:3})
    passage.box(0,2.687,.034,w,.106,.189,timber)
    passage.course({y:.147,z:.026,height:.416,depth:.111,material:ash})
    s.obstacle(0,-.157,w,.314)
    const count=Math.ceil(w/.741)
    for(let i=0;i<count;i++){
      const x=w*((i+.5)/count-.5),y=groundLevel(s,x,-1.82)
      s.box(x,y-.132,-d/2,w/count,.304,d,'#827869')
      for(const k of sides)s.box(x,y+.033,-1.82+k*.729,w/count-.014,.041,.326,'#ae9e85')
    }
    if(open){
      for(const k of sides){
        const x=k*(w/2-.29)
        s.box(x,1.12,-d+.319,.58,3.549,.638,wall)
        s.obstacle(x,-d+.319,.58,.638)
        s.box(x,.155,-d+.319,.683,.624,.748,ash)
        s.box(x,2.906,-d+.319,.711,.16,.764,ash)
        s.beam(x,2.137,-d+.327,x-k*1.082,3.019,-d+.327,.159,timber)
      }
    }else{
      carriageStores(model,s,w,d,head,wall)
      stack(s,w/2-.84,h+d*.32,-d/2,2,brick)
    }
  }
}
