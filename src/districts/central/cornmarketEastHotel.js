// Taunt POX0104141 (1909), checked against POX0103780 and POX0103813
// (1907). Counting from the north there are three dormers, all to the
// left of the little gable. The two Venetian windows above the ironwork
// are different upstairs, where a rectangular sash replaces each fan.
import {retain} from '../../core/placement.js'
import {facade} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {throughPassage} from '../../architecture/passage.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'
import {run,face,pi,sides,pitch,stack,iron,slate,oak,trim,brick,groundLevel,gradedSill} from '../../architecture/range.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {ironBar} from '../../architecture/craft/wrought.js'
import {band,crown,archivolt,flowerBox,gallery} from './cornmarketEastJoinery.js'

const lime=material('render','#dfd2bc'),stone='#c6b69d',graphite='#3a4241'
const coach=4.83,span=3.05,depth=10.8,eaves=10.68,rise=2.84
function passage(f){
  const s=face(f,coach,0),gates=retain(s,'carriage-gates')
  // Shallow broken falls in the wheel courses follow the surveyed ground.
  const n=16
  for(let j=0;j<n;j++){
    const z=-(j+.5)*depth/n,y=groundLevel(s,0,z)
    s.box(0,y-.125,z,span,.292,depth/n,'#827869')
    for(const k of sides)s.box(k*.729,y+.036,z,.326,.041,depth/n-.014,'#ae9e85')
    s.box(0,y+.028,z,.108,.032,depth/n-.008,'#635d52')
    if(j%2===0)s.box(0,3.336,z,span,.129,.178,oak)
  }
  for(const k of sides){
    const x=k*(span/2-.066)
    for(const z of [-.25,-depth+.25]){
      gates.cyl(x,.294,z,.075,.143,.71,iron,10)
      gates.ball(x,.649,z,.086,.089,.086,iron)
    }
    // An open leaf and its straps, folded round against the passage wall.
    gates.box(x,1.549,-1.22,.083,2.895,1.454,oak)
    for(const y of [.421,2.623])gates.box(x-k*.052,y,-1.22,.037,.092,1.463,iron)
    for(let i=0;i<9;i++)gates.box(x-k*.044,1.557,-.593-.158*i,.022,2.868,.017,'#312723')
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
  gallery(f,{y:3.636,depth:.939,height:.812,lattice:true})
  for(const x of [-9.04,-6.811,-4.951,-2.404,.374,2.165,4.83,7.739,9.469])
    flowerBox(f,x,4.081,.614,1.152)
  inscription(f,{text:'ROEBUCK',x:-1.025,y:3.671,z:1.003,height:.591,advance:1.264,colour:'#ebd8af',range:480})
  // Follow the slight arc of the openwork lettering over the drive.
  const height=t=>3.266+.268*(1-t*t)
  for(const y of [0,.285])ironBar(f,Array.from({length:19},(_,i)=>{
    const t=(i-9)/9
    return [coach+t*span/2,height(t)+y,1]
  }),{colour:graphite})
  for(const [i,text] of [...'HOTEL'].entries()){
    const t=(i-2)*.292
    inscription(f,{text,x:coach+span*t/2,y:height(t)+.013,z:1.017,height:.247,colour:'#ebd8af',range:480})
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

function dormers(model,s){
  for(const [i,x] of [-8.68,-5.575,-2.421].entries()){
    const p=face(s,x,-.746)
    const d=model.elevation('dormer-'+(i+1),p,{width:1.564,base:10.795,top:12.534,skin:true})
    d.opening({id:'light',kind:'sash',x:0,y:11.738,width:1.247,height:1.264,lights:2,rows:2})
    d.box(0,11.726,-1.589,1.564,1.606,2.864,graphite)
    d.box(0,12.567,-1.467,1.702,.097,3.305,slate)
    d.box(0,12.519,.056,1.654,.113,.157,stone)
    for(const k of sides)d.box(k*.721,11.72,.03,.115,1.571,.105,trim)
  }
  const g=face(s,.819,-2.182)
  pitch(face(g,0,-1.51,pi/2),0,11.781,0,3.02,3.287,1.179,slate,lime,[-1])
  for(const k of sides)g.beam(0,12.999,.085,k*1.69,11.817,.085,.128,trim)
}

export function roebuck(s){
  const {model,front:f,rear}=throughPassage(s,{
    id:'cornmarket/8-10',period:1908,depth,eaves,wall:lime,roof:{kind:'pitched',rise},
    source:'Taunt POX0104141, POX0103813 and POX0103780. Oxford History, Cornmarket 8–10. OS 25-inch city plate.',
    inferred:'Depth of drive, side doors, wheel courses and yard elevation. Bed mouldings and flowers.'
  },{id:'carriageway',x:coach,width:span,height:3.4,clearance:3.215,reveals:sides.map(side=>({
    side,id:side<0?'reception':'bar',doors:[{id:'door',at:side<0?3.47:4.731,width:1.363,height:2.22,
      fanlight:'square',fanHeight:.496,kind:'glazed',paint:graphite,paired:true}]
  }))})
  passage(f)
  pitch(s,0,eaves,-depth/2,f.w,depth,rise,slate,lime)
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
    f.opening({id:'saloon-'+i,kind:'sash',x,y:1.937,width:w,height:2.147,lights:wide?2:1,rows:2,trim:graphite})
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
  for(const [i,x] of [-8.784,-6.095,-3.289,-.467,2.017,4.83,7.715,9.489].entries())
    for(const [level,y] of [1.649,5.241,8.716].entries()){
      if(!level&&x===coach)continue
      rear.opening({id:'yard-'+level+'-'+i,kind:'sash',x:-x,y,width:1.205,height:level===1?1.995:1.614,lights:3,rows:4})
    }
  dormers(model,f)
  for(const x of [-9.47,-4.253,1.738,9.31])stack(f,x,13.38,-depth/2,5,brick)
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
    s.box(0,head-.05,-d/2,w,.113,d,oak)
    const side=model.elevation('yard',face(s,0,-d,pi),{base:head,skin:true})
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      side.opening({id:'room-'+i,x,y:h-1.307,width:1.169,height:1.518,kind:'sash',lights:2,rows:4})
      s.box(x,head-.109,-d/2,.149,.192,d,oak)
    }
    const wallPlane=face(s,0,-.314,pi)
    wallPlane.cut=facade(wallPlane,w,head,-.73,wall,.314)
    const passage=model.elevation('passage',wallPlane,{top:head})
    const x=open?.493:-1.732
    passage.door({id:'service',x,width:1.196,height:2.192,kind:'boarded',paint:oak,sill:gradedSill(passage,x,1.196)})
    for(const v of open?[-1.631]:[.441,2.719])
      passage.opening({id:'light-'+v,x:v,y:1.742,width:1.329,height:1.264,kind:'casement',lights:3,rows:3})
    passage.box(0,2.687,.034,w,.106,.189,oak)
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
        s.box(x,1.301,-d+.319,.58,3.99,.638,wall)
        s.obstacle(x,-d+.319,.58,.638)
        s.box(x,.224,-d+.319,.683,.481,.748,stone)
        s.beam(x,2.208,-d+.327,x-k*1.082,3.194,-d+.327,.159,oak)
      }
      s.box(0,3.106,-d+.312,w,.254,.305,oak)
    }else{
      s.box(0,1.251,-d+.701,w,3.962,1.074,wall)
      const stalls=model.elevation('stores',face(s,0,-d,pi),{top:head,skin:true})
      for(const k of sides)stalls.door({id:'stable-'+k,x:k*w/4,width:1.94,height:2.477,
        kind:'boarded',paired:true,paint:'#504736',sill:gradedSill(stalls,k*w/4,1.94)})
      s.obstacle(0,-d+.617,w,1.234)
      stack(s,w/2-.84,h+d*.32,-d/2,2,brick)
    }
  }
}
