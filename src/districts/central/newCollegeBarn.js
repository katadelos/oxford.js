import {wykeham} from '../../survey/eastSurvey.js'
import {world} from '../../survey/southRoads.js'
import {building} from '../../architecture/building.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {gateTower,streetRange,stoneLight} from '../../architecture/stoneRange.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneBed,jointedArch} from '../../architecture/masonry/jointedStone.js'
import {archPath,section} from '../../architecture/profiles.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {gasLantern} from '../../architecture/lampStandards.js'
import {hinge} from '../../architecture/craft/wrought.js'
import {lamp} from './pavement.js'
import {run,face,groundLevel,pitch,door,sash,iron,pi,sides} from '../../architecture/range.js'
import {shrub,standard} from '../../landscape/trees.js'
import {parcel,gravel,lawn,path} from '../../landscape/cover.js'
import {gardenWall} from '../west/newRoadEdges.js'

// HE 1369666, 1046686. Oxford Heritage Walks III pp.34–35.
// OS east, EA roof levels. Check the two different bridge elevations
// and the springing against Street View June/July 2022 from the lane
// and Queen's Lane, and the west rib from under the arch (Aug 2024).
const smoke=material('rubble','#867764'),ash=material('weatheredAshlar','#ac9878')
const tile='#786a59',sill=material('ashlar','#bcaa89'),joint='#6b6052'
const radius=2.81,spring=1.87,rise=2.19,depth=3.02

// Each rib lands on its own corbel. Follow the actual elliptical
// intrados down into the haunch instead of spanning it with a chord.
// Rib count, cuts and soot line are estimates.
function rib(f,z){
  const a=face(f,0,z),trace=mouldings(a,275)
  const sectionPath=archPath(0,spring,radius,rise,false)
  const profile=[[.021,-.089],[-.098,-.089],[-.119,-.069],[-.119,-.053],
    [-.137,-.047],[-.137,.047],[-.119,.053],[-.119,.069],[-.098,.089],[.021,.089]]
  const colour=reliefColour('#978267','ashlar')
  section(sectionPath,profile,(...p)=>trace(colour,...p))
  for(const k of sides){
    a.box(k*2.758,spring-.061,0,.259,.122,.255,ash)
    a.box(k*2.778,spring-.151,0,.221,.069,.218,sill)
    a.box(k*2.795,spring-.242,0,.136,.123,.163,ash)
  }
}

function wardensBridge(){
  const s=run(...wykeham(-12.36,-20),...wykeham(-19.95,-20)),eaves=6.98
  const b=building(s,{id:'new-college/wardens-bridge',width:s.w,depth,eaves,wall:ash,period:1914,
    source:'HE 1369666. Heritage Walks III p.34, Bird 1676. Street View June and July 2022, Aug 2024.',
    inferred:'Masonry joints, rib count and section, lantern, glazing bars and sash sizes.'})
  const [north,south]=gateTower(b,s,{depth,eaves,radius,spring,rise,wall:ash})
  pitch(s,0,eaves,-depth/2,s.w,depth,1.28,tile,ash)
  for(let j=1;j<=4;j++)rib(s,-depth*j/5)
  for(const side of [north,south]){
    const {stone}=stoneBed(side,{joint:.007,arris:.006,range:295})
    const point=(i,r)=>[-(radius+r)*Math.cos(i*pi/27),spring+(rise+r)*Math.sin(i*pi/27)]
    for(let i=0;i<27;i++){
      const outside=i===13?.384:.235
      const arc=d=>Array.from({length:5},(_,j)=>point(i+j/4,d))
      stone([...arc(-.105),...arc(outside).reverse()],i===13?.278:.247,.266,i===13?'#bda889':'#a49378')
    }
    for(const k of sides)for(let i=0;i<7;i++){
      const x=k*(radius-.103),w=k*(radius+(i%2?.34:.24)),y=spring-.113+(i-7)*.307
      stone([[x,y],[w,y],[w,y+.307],[x,y+.307]],.246,.264,'#a79678')
    }
    side.course({y:4.545,height:.145,z:.092,depth:.274,material:sill})
    eavesGutter(side,s.w,6.919)
    for(const [i,x] of (side===north?[0]:[-1.826,1.826]).entries()){
      side.opening({id:'sash-'+i,x,y:5.733,kind:'sash',width:.969,height:1.537,
        lights:2,rows:4,trim:material('paint','#c6bdaa')})
      side.box(x,4.91,.034,1.154,.102,.228,sill)
    }
  }
  for(const k of sides)s.obstacle(k*(radius-.062),-depth/2,.124,depth)
  const hanger=face(s,0,-depth/2)
  hanger.cyl(0,3.933,0,.019,.019,.306,iron,10)
  gasLantern(hanger,{y:3.446,h:.441,r:.236,base:.142,tint:'#f4dfad'})
}

// A low segmental yard door next to the bridge. Its top plank ends
// follow the spring. The straps carry back to the outside stiles.
function barnDoor(f,x){
  const gate=face(f,x,0),r=.973,y=2.19,head=.342
  f.aperture({x,width:2*r,base:.041,top:y+head,part:'barn-door'})
  const radius=(r*r+head*head)/(2*head)
  const top=x=>y+head-radius+Math.sqrt(radius*radius-x*x)
  const bed=stoneBed(gate,{joint:.007,arris:.005})
  for(const k of sides){
    const crown=Array.from({length:19},(_,i)=>[k*i*r/18,top(i*r/18)])
    bed.block([...crown,[k*r,y+head]],0,.16,'#8c7a61',0)
    for(let j=0;j<7;j++){
      const x=k*j*r/7,u=k*(j+1)*r/7
      bed.stone([[x,.046],[u,.046],[u,top(u)],[x,top(x)]],-.082,.071,
        j%2?'#4a3829':'#544032',.0035)
    }
    for(const h of [.421,1.833]){
      const strap=face(gate,k*(r-.03),-.046,k>0?pi:0)
      hinge(strap,{length:.742,y:h})
    }
    gate.box(k*.115,1.11,-.066,.094,.213,.035,iron)
    gate.cyl(k*.115,1.14,-.019,.029,.031,.084,iron,10,0,pi/2)
  }
  jointedArch(face(gate,0,.057),{width:2*r,spring:y,rise:head,depth:.205,band:.203,
    count:13,rows:7,base:-.137,tolerance:.0015,joint:.008,arris:.007,key:false,
    palette:['#9e896b','#a28d71','#95816a']})
}

// One high oval in the long lane wall (Street View, June 2022,
// looking both ways at 669.12,66.03). Date of the joinery uncertain.
function eye(f,x){
  f.opening({id:'oval',x,y:4.894,width:1.734,height:1.282,kind:'tracery',lights:2,rise:0},()=>{
    const g=face(f,x,0),draw=stoneTrace(mouldings(g,265))
    const oval=Array.from({length:64},(_,i)=>[.715*Math.cos(i*pi/32),4.894+.502*Math.sin(i*pi/32)])
    const outside=[[-.867,4.253],[-.867,5.535],[.867,5.535],[.867,4.253]]
    const throat=insetContour(oval,.041)
    const body=reliefColour('#938167','ashlar'),edging=reliefColour('#b7a587','ashlar')
    draw.plane(body,0,outside,[oval])
    draw.bevel(edging,oval,0,throat,-.05)
    draw.bevel(body,throat,-.05,throat,-.132)
    stoneTrace(glassFaces(g,273)).plane(reliefColour('#404548','ashlar'),-.132,throat)
    g.box(0,4.894,-.079,.082,.956,.081,sill)
    for(const k of sides)g.box(0,4.894+k*.144,-.095,1.309,.026,.04,'#a99c89')
  })
}

function garden(g,end){
  const back=[647.33,92.07],corner=[693.14,110.54],last=[703.49,115.01],breakpoint=[687.65,88.23]
  gardenWall([back,breakpoint],2.53,{green:true})
  gardenWall([last,corner,end],3.13,{green:true,width:.483,wall:smoke})
  // Former gas standard at the sharp turn, Heritage Walks III p.34.
  lamp([693.63,109.94])
  gardenWall([[648.02,95.71],[663.32,94.04],[663.62,107.89]],2.33)
  parcel([[645.98,77.89],end,breakpoint,back],gravel)
  parcel([back,breakpoint,corner,[663.62,107.89],[663.32,94.04]],lawn)
  path([[649,90.51],[667.04,88.83],[685.55,87.41]],1.13)
  for(const [a,b,h] of [[666.83,95.3,5.17],[684.79,92.54,6.54],[686.21,103.46,7.36]])
    standard(g,...world(a,b),h,'lime',{spread:.79})
  for(const [a,b,h] of [[685.67,90.12,1.76],[687.13,93.67,1.57],[687.46,95.32,1.93],
    [689.31,103.08,1.74],[689.79,104.56,1.62],[690.25,106.32,1.29]])
    shrub(g,...world(a,b),h)
}

export function wardensBarn(g){
  wardensBridge()
  const from=wykeham(-19.95,-20),to=[647.29,69.82],depth=8.18,eaves=6.33
  const {front,rear,left}=streetRange({
    id:'new-college/wardens-barn',period:1914,from,to,depth,eaves,wall:smoke,
    source:'HE 1369666. Oxford Heritage Walks III pp.34–35. OS east. Street View June 2022.',
    inferred:'Date of oval, joinery, yard lights, rear projection and planting.',
    roof:{kind:'pitched',rise:4.11,cover:tile},gableEnds:[-1]})
  for(const f of [front,rear]){
    f.course({y:.273,height:.751,z:.036,depth:.15,material:smoke})
    f.course({y:.66,height:.116,z:.053,depth:.206,material:ash})
    f.course({y:6.212,height:.137,z:.053,depth:.204,material:ash})
    eavesGutter(f,f.w,6.293)
    for(const k of sides){
      const x=k*(f.w/2-.25)
      fallPipe(f,x,6.293,groundLevel(f,x),.162,.158)
    }
  }
  barnDoor(front,-front.w/2+1.76)
  eye(front,-2.32)
  // A paired light just behind the bridge. The roof hides the
  // northern half of this gable on the walk from Queen's Lane.
  stoneLight(left,'garden-end',-.956,5.416,1.341,1.881,2,0)
  for(const x of [-14.7,-10.84,-5.68,5.51,10.67,15.42]){
    stoneLight(rear,'upper-'+x,x,4.68,1.42,1.51,2,0)
    if(x===-10.84||x===10.67)rear.door({id:'door-'+x,x,width:1.48,height:2.48,sill:.1,kind:'boarded',paired:true})
    else stoneLight(rear,'lower-'+x,x,1.91,1.19,1.25,2,0)
  }
  rear.box(0,3.23,.792,4.83,6.54,1.71,smoke)
  rear.block(0,.792,4.83,1.71)
  const loft=face(rear,0,1.647)
  loft.box(0,4.685,.041,4.84,3.63,.191,'#58473b')
  pitch(face(loft,0,-1.95,pi/2),0,6.5,0,3.9,4.83,2.73,tile,smoke)
  sash(loft,0,4.68,1.26,1.94)
  door(loft,0,1.94,2.61)
  garden(g,front.survey(-front.w/2,-depth))
}
