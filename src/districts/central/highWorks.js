// The little courts behind Cooper and Walford, 1901. Follow the edges
// of the light wells on OS XXXIII.15.23, with the 25-inch East plate for
// the longer divisions. The Durham work on the later plan does NOT give
// the width of University Hall or the line of its two court walls.
import {quadRange} from '../../architecture/masonry/quadRange.js'
import {material} from '../../architecture/materials.js'
import {face,gradedSill,groundLevel,sides,stack} from '../../architecture/range.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {roofOnPlan} from '../../architecture/roofs/planRoof.js'
import {roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {roofLight} from '../../architecture/roofs/leadwork.js'
import {flashing} from '../../architecture/roofs/rainwater.js'

const brick=material('brick','#975845'),lime=material('render','#baaa94')
const ash=material('ashlar','#b9a383'),rough=material('rubble','#b49e7e')
const slate=material('slate','#53535a'),stone=material('slate','#877966'),clay=material('tile','#884e3b')
const iron=material('iron','#35352f'),oak=material('wood','#694a34'),paint=material('paint','#d6c6a9')
const source='OS XXXIII.15.23 (1876), East inset. Oxford History 86–87 High, 1901 census and later Walford & Spokes plant sale (19 June 1939).'
const inferred='Works extent in 1901, individual trades, room divisions, roof lights, hoist and openings away from the street.'
const gable={pitch:Infinity}

function wing(id,outline,h,wall,cover,pitch,{shafts=[],lights=[],hip=false,abutLeft=false,backGutter=false}={}){
  const q=quadRange(outline,{id:'high-street/'+id,period:1901,eaves:h,wall,source,inferred,
    roof:{kind:hip?'hipped':'pitched',cover}})
  const {s,plan,front,rear}=q
  const openings=[]
  // The ridge bisects the angle between both eaves. Locate flues
  // on that bisector, including the taper at the back of Parker's.
  const [[a,b],[c,d]]=plan.slice(2),slope=(d-b)/(c-a)
  for(const [x,n] of shafts){
    const z=(b+(x-a)*slope)/(1+Math.hypot(1,slope))
    stack(s,x,h-pitch*z-.113,z,n,brick)
    openings.push({plan:roofFootprint({x,z,width:n*.388+.17,depth:.736})})
  }
  for(const [x,z,width,depth,bars] of lights){
    const plan=roofFootprint({x,z,width,depth})
    openings.push(roofLight(s,{plan,bearing:plan.map(([x,z])=>[x,h-pitch*z,z]),bars}))
  }
  const edges=hip?[]:[{},gable,backGutter?{gutter:.242}:{},gable]
  const roof=roofOnPlan(s,{plan,y:h,pitch,wall,colour:cover,thickness:.135,edges,openings})
  if(abutLeft){
    // Turn the soakers up against the higher range. The ridge meets
    // the skew party gable off-centre, especially at the lower store.
    const [x,y,z]=roof.skeleton.walls.filter(w=>w.edge===3).flatMap(w=>w.points)
      .reduce((p,q)=>p[1]>q[1]?p:q)
    const half=q.left.w/2,u=Math.hypot(x-plan[0][0],z-plan[0][1])-half
    flashing(face(q.left,0,0,Math.PI),{path:[[-half,h+.027,0],[u,y+.027,0],[half,h+.027,0]]})
  }
  for(const f of backGutter?[front]:[front,rear]){
    f.box(0,h-.117,.036,f.w,.209,.148,oak)
    eavesGutter(f,f.w,h-.094,.11)
  }
  const u=front.w/2-.222
  fallPipe(front,u,h-.094,groundLevel(front,u),.11,.076)
  return q
}

function lights(f,xs,y,width=1.126,height=1.419,n=2){
  for(const x of xs)f.opening({id:'light-'+x+'-'+y,kind:n>2?'fixed':'sash',
    x,y,width,height,rows:n>2?3:4,lights:n,trim:n>2?oak:paint})
}
function door(f,x,width=1.065){
  f.door({id:'service-'+x,x,width,sill:gradedSill(f,x,width),height:width>1.6?2.51:2.12,
    kind:'boarded',paint:oak,trim:oak,paired:width>1.5})
}

// The shop is followed by a short cross-range, then daylight between
// the deeper workrooms. Keep it clear at both sides of the loading doors.
export function walfordBacks(rear){
  const a=rear.survey(-rear.w/2,0),b=rear.survey(rear.w/2,0),joint=rear.survey(1.835,0)
  const loft=wing('86-87/link',[[802.467,265.957],[811.17,267.92],joint,a],4.656,lime,slate,.551,{backGutter:true})
  door(loft.front,-2.149)
  lights(loft.front,[.442,2.668],2.291,1.563,1.779,3)
  const east=wing('86-87/showroom',[joint,[808.51,282.94],[813.186,283.65],b],
    7.281,lime,stone,.821,{shafts:[[-4.28,3]],abutLeft:true})
  lights(east.front,[-2.935,.452,3.516,6.247],5.657)
  lights(east.front,[-3.216,.28,5.933],1.823,1.769,1.809,3)
  door(east.front,3.244,1.344)
  lights(east.right,[-1.051,1.091],5.693)
  const bench=wing('86-87/bench',[[803.58,274.75],[801.67,286.92],[806.83,286.92],[808.5,275.08]],
    5.792,brick,slate,.649,{lights:[[-2.84,-1.314,3.08,1.445,5],[2.017,-1.314,3.08,1.445,5]]})
  lights(bench.front,[-3.99,-1.299,1.524,4.24],4.101,1.818,1.659,4)
  door(bench.left,-1.214,1.813)
  lights(bench.left,[1.138],1.725,1.547,1.441,3)
  lights(bench.left,[-1.088,1.088],4.101,1.529,1.659,3)
  const back=wing('86-87/stores',[[801.66,287.69],[800.82,300.26],[807.75,300.08],[807.91,287.76]],
    6.118,lime,stone,.656,{shafts:[[4.4,2]]})
  // Logic Lane's east wall occupies the full length of the west side.
  lights(back.rear,[-3.214,2.824],4.122)
  door(back.rear,.125,1.816)
}

export function cooperBacks(){
  const rooms=wing('85/back',[[816.095,269.08],[813.186,283.65],[818.46,285.9],[822.715,270.67]],
    6.637,rough,stone,.885,{shafts:[[4.54,2]],abutLeft:true})
  lights(rooms.rear,[-4.013,-1.117,2.267,5.464],5.091)
  door(rooms.rear,2.257)
  const lower=wing('85/store',[[813.186,283.65],[810.58,295.33],[816.127,295.33],[818.46,285.9]],
    5.192,brick,clay,.747,{abutLeft:true})
  lights(lower.front,[-3.316,-.86,1.391,3.869],3.671,1.359,1.267,3)
  lights(lower.right,[1.328],1.861,1.341,1.338,3)
  door(lower.right,-1.03,1.779)
  const shop=wing('83-84/service',[[821.699,278.793],[817.924,296.202],[826.613,296.245],[830.93,282.86]],
    6.237,brick,slate,.611,{lights:[[-4.784,-2.112,2.927,2.082,4],[.258,-2.112,2.927,2.082,4]]})
  door(shop.left,-2.826,1.896)
  lights(shop.left,[.227,2.816],1.673,1.426,1.521,3)
  lights(shop.left,[-2.792,.227,2.816],4.829)
  lights(shop.right,[-2.716,.191,2.751],4.829)
  door(shop.right,-.231,2.142)
  lights(shop.front,[-5.852,-2.904,.134,3.274,6.214],4.784,1.571,1.431,3)
  lights(shop.rear,[-4.09,-.762,2.872],4.784,1.474,1.431,3)
}

// Logic Lane. Finger of open garden to the west, and a second court
// beside the deep workshop. Keep the free ends of both cross-ranges.
export function logicLane(){
  const lane=wing('logic-lane/east',[[794.908,282.584],[792.464,300.159],[800.82,300.26],[801.67,282.954]],
    8.331,ash,stone,.768,{shafts:[[-5.867,3],[5.786,2]]})
  const axes=[-7.23,-4.316,-1.445,1.491,4.319,7.209]
  for(const y of [4.512,7.066])lights(lane.front,axes,y,1.125,1.512)
  door(lane.front,-4.316)
  lights(lane.front,axes.filter(x=>x!==-4.316),1.591,1.214,1.789)
  lights(lane.left,[-1.724,1.726],4.856)
  lights(lane.right,[-2.641,.019,2.694],7.066)
  lights(lane.right,[1.317],4.313)
  const lodgings=wing('logic-lane/turn',[[792.996,302.199],[792.313,315.756],[797.946,315.975],[798.616,302.482]],
    7.221,lime,stone,.873,{shafts:[[4.962,2]]})
  lights(lodgings.front,[-5.113,-1.629,1.682,5.179],5.193)
  lights(lodgings.front,[-5.113,1.682,5.179],1.91,1.153,1.887)
  door(lodgings.front,-1.629)
  lights(lodgings.rear,[-4.862,-1.826,1.582,4.769],5.295)
  lights(lodgings.left,[-1.194,1.256],5.005)
  const south=wing('logic-lane/south',[[786.72,315.494],[786.641,324.728],[797.764,325.013],[797.946,315.975]],
    6.756,brick,slate,.465,{hip:true})
  door(south.front,.085,1.665)
  lights(south.front,[-2.841,2.882],1.643)
  lights(south.front,[-2.841,.085,2.882],5.228)
  lights(south.left,[1.441,4.116],5.138)
  const yard=wing('logic-lane/works',[[803.357,300.277],[802.153,327.848],[814.4,328.383],[814.97,300.018]],
    8.114,rough,slate,.49,{shafts:[[-10.456,3]],lights:[[-6.81,-3.4,3.972,2.188,6],[.796,-3.4,3.972,2.188,6],[8.39,-3.4,3.972,2.188,6]]})
  const p=yard.front
  const line=[-11.428,-7.621,-3.816,3.816,7.621,11.428]
  for(const y of [1.991,5.836])lights(p,line,y,2.26,2.314,4)
  // West end shared with the stores. Keep the whole reveal east of
  // the corner at 807.75, including the deep return of the old wall.
  lights(yard.left,[-4.782,-1.583],5.83,1.958,2.095,4)
  lights(yard.rear,[-11.251,-7.635,-3.818,0,3.818,7.635,11.251],5.831,2.262,2.28,4)
  door(p,0,2.431)
  p.door({id:'loft',x:0,width:2.056,height:2.813,sill:4.097,paired:true,paint:oak,kind:'boarded'})
  p.box(0,4.029,.165,2.416,.148,.499,ash)
  for(const k of sides){
    p.box(k*.134,7.414,.704,.136,.214,1.687,oak)
    p.beam(k*.135,6.833,.023,k*.135,7.414,1.02,.109,oak)
  }
  p.cyl(0,7.312,1.369,.197,.197,.113,iron,14,Math.PI/2)
  p.cyl(0,7.312,1.369,.037,.037,.462,iron,10,Math.PI/2)
}
