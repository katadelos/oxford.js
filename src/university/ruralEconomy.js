import {face,pi,sides,groundLevel} from '../architecture/range.js'
import {streetRange,stoneLight,projection} from '../architecture/stoneRange.js'
import {material,reliefColour} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {wallOpening,openingContour,glassFaces} from '../architecture/masonry/deepOpening.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {course,profile,runMoulding} from '../architecture/geometry/moulding.js'
import {samples} from '../architecture/geometry/surfaces.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {carving,blade} from '../architecture/ornament/relief.js'

// Harrison's Schools of Rural Economy and Forestry. NHLE 1369433,
// OS north and EA ridge near 10 m. Parks Road March and July 2026,
// from opposite the two central rainheads and looking south past No 9.
// Four upper windows of four lights. The first is part of the entrance,
// the other three stand on scrolls OUTSIDE the three-light windows.
const source='NHLE 1369433, OS north. Parks Road, March and July 2026. Oxford Heritage Walks 3 pp.15–16.'
const stone=material('ashlar','#ceb792'),dress=material('ashlar','#dec9a6'),ash=reliefColour(dress)
const iron=material('iron','#323538'),wood=material('wood','#6b4a36'),glass=reliefColour('#43545b')
const slate=material('slate','#76665b')
const spec={period:1914,wall:stone,source,gableEnds:sides,
  inferred:'Relief and arms simplified, period glazing, roof valleys, court rooms and heights estimated.'}
const sill=profile(-.018,-.079).projection(.117).drip(.019,.008).projection(.027).fillet(.045)
  .weather(.141,.034).points
const table=profile(-.015,-.21).projection(.043).ovolo(.041,.052).fillet(.028)
  .cavetto(.046,.048).projection(.048).drip(.022,.01).projection(.021).fillet(.052).weather(.194,.041).points
const crown=profile(-.018,-.31).projection(.084).astragal(.012).fillet(.041).cymaRecta(.079,.083)
  .fillet(.022).projection(.051).drip(.021,.011).projection(.037).fillet(.074).weather(.267,.066).points
const roll=profile(-.009,-.014).projection(.037).ovolo(.028,.027).fillet(.025).weather(.056,.015).points

// Dress each half mullion and the sill out of the same stone, leaving
// a narrow flat between bevels. The transom is high on the ground floor.
function lights(f,id,x,b,t,width,n,bar){
  f.opening({id,x,y:(b+t)/2,width,height:t-b,kind:'square',lights:n,rows:bar?2:1,bars:bar?1:0},()=>{
    const w=width/n
    for(let j=0;j<n;j++){
      const p=face(f,x+(j+.5-n/2)*w,.006)
      for(const [a,c] of bar?[[b,bar],[bar,t]]:[[b,t]]){
        const aperture=d=>openingContour({width:w-2*d,sill:a+d,head:c-d,steps:1})
        const edge=aperture(.019),seat=aperture(.094),frame=aperture(.103),pane=aperture(.133)
        wallOpening(p,{width:w,base:a,top:c,front:ash,lining:ash,back:ash,depth:.164,
          layers:[{depth:0,cut:edge},{depth:.101,cut:seat},{depth:.113,cut:seat},
            {depth:.123,cut:frame},{depth:.164,cut:frame}]})
        const bronze=reliefColour(iron),metal=stoneTrace(mouldings(p,290))
        metal.bevel(bronze,frame,-.126,pane,-.116)
        metal.bevel(bronze,pane,-.116,pane,-.144)
        stoneTrace(glassFaces(p,850)).plane(glass,-.14,pane)
        for(const u of sides)for(const h of [a+.238,c-.238])
          p.cyl(u*(w/2-.115),h,-.112,.008,.008,.083,iron,8)
      }
    }
    if(n===4)course(f,ash,[[x-width/2-.068,b,0],[x+width/2+.068,b,0]],sill)
  })
}

function swag(p){
  const g=carving(p,{y:4.984,z:.002,colour:dress})
  for(const k of sides){
    const strand=t=>[k*(.104+1.203*t),-.018-.165*Math.sin(t*pi),.049]
    g.tube(samples(28,strand),.041)
    for(let i=1;i<14;i++){
      const [u,v,d]=strand(i/14)
      blade(g.child(u,v,d,.127,k*(.69-.77*Math.cos(i*pi/14))),{lobes:2,veins:false})
    }
    for(const x of k<0?[0,-1.317]:[1.317]){
      for(let j=0;j<3;j++){
        const a=g.child(x,-j*.133,.043,.162-j*.02)
        for(const d of sides)blade(a.child(0,0,0,1,pi+d*.52),{lobes:2})
        a.oval(0,-.66,.27,.29,.32,.26)
      }
    }
  }
  g.oval(0,0,.046,.124,.116,.094)
}
function bracket(f,x){
  // The spiral is on each cheek. At the front its rolled edge turns
  // under into three pendent leaves, clear of the outer jamb.
  const p=face(f,x,0)
  p.box(0,3.981,.292,.327,.116,.647,dress)
  p.box(0,3.733,.136,.263,.483,.284,dress)
  const g=carving(p,{z:.429,y:3.722,colour:dress})
  g.tube([[-.145,0,0],[.145,0,0]],.197,{steps:24,caps:true})
  for(const k of sides){
    const q=carving(face(p,k*.144,.429,k*pi/2),{y:3.722,colour:dress})
    q.tube(samples(36,t=>{
      const a=pi*(.25+3.18*t),r=.019+.18*t
      return [k*r*Math.cos(a),r*Math.sin(a),.014]
    }),.018)
  }
  for(let j=-1;j<=1;j++){
    const a=carving(p,{x:j*.088,y:3.091,z:.055,colour:dress})
    a.tube([[0,0,0],[0,.183,.112],[0,.294,.127],[0,.427,.243],[0,.523,.36]],.048)
    blade(a.child(0,.075,.089,.333),{width:.284,curl:.42})
    g.tube(samples(14,t=>[j*.093,.193*Math.cos(pi*t),.193*Math.sin(pi*t)]),.017)
  }
}

function parapet(p,w,y){
  p.box(0,y+.122,-.178,w,.25,.356,stone)
  course(p,ash,[[-w/2,y+.248,.004],[w/2,y+.248,.004]],roll)
  const a=(w-.749)/2
  for(const k of sides){
    const u=k*(w-a)/2
    p.box(u,y+.454,-.179,a,.421,.358,stone)
    course(p,ash,[[u-a/2,y+.67,-.368],[u-a/2,y+.67,0],[u+a/2,y+.67,0],[u+a/2,y+.67,-.368]],sill)
  }
}
function upper(p,depth,entry){
  const band=(y,section)=>course(p,ash,[[-1.741,y,-depth],[-1.741,y,0],[1.741,y,0],[1.741,y,-depth]],section)
  if(!entry)band(4.105,table)
  swag(p)
  lights(p,'upper',0,5.106,7.255,2.948,4,6.272)
  band(7.542,roll)
  band(7.886,crown)
  for(const k of sides){
    p.box(k*1.546,7.252,.037,.094,.487,.114,dress)
    blade(carving(p,{x:k*1.546,y:7.176,z:.081,angle:pi,size:.167,colour:dress}),{width:.78})
  }
  if(!entry)parapet(p,3.482,7.887)
}

function pediment(p,y,broken){
  // Circular arcs. Leave the upper pair open to the cartouche.
  const R=2.335,angle=.815
  for(const k of sides){
    const path=samples(26,t=>{
      const a=(broken?.212:0)+(angle-(broken?.212:0))*t
      return [k*R*Math.sin(a),y+R*(Math.cos(a)-Math.cos(angle)),.005]
    })
    if(k<0)path.reverse()
    runMoulding(p,{plane:'elevation',path,colour:dress,section:[
      [.055,-.012],[.055,.311],[.017,.311],[-.031,.279],[-.031,.262],[-.043,.262],
      [-.088,.214],[-.095,.14],[-.147,.105],[-.161,.105],[-.194,.058],[-.194,-.012]]})
    course(p,ash,[[k<0?-1.739:1.082,y,0],[k<0?-1.082:1.739,y,0]],table)
  }
}

function portal(p){
  const sill=.509,spring=2.407,top=3.602
  const cut=r=>openingContour({sill,width:r*2,head:spring+r,rise:r,steps:20})
  const seat=cut(.883),oak=reliefColour(wood)
  p.aperture({width:2.344,base:sill,top,part:'paired'})
  p.part('paired',{kind:'entrance',paired:true,x:0,y:(sill+spring+.883)/2,width:1.766,height:spring+.883-sill})
  wallOpening(p,{width:2.344,base:sill,top,front:ash,lining:ash,depth:.16,
    layers:[{depth:0,cut:cut(1.043)},{depth:.044,cut:cut(1.008)},{depth:.053,cut:cut(.954)},
      {depth:.088,cut:cut(.92)},{depth:.109,cut:seat},{depth:.16,cut:seat}]})
  stoneTrace(mouldings(p,620)).plane(oak,-.141,seat)
  const panel=carving(p,{colour:wood,z:-.142})
  panel.block(0,1.876,0,.066,2.731,.057,.006)
  for(const k of sides){
    for(const [b,t] of [[.604,1.488],[1.606,2.393]]){
      for(const j of [0,1]){
        const x=k*(.239+j*.381)
        panel.block(x,(b+t)/2,0,.357,t-b,.027,.012)
        panel.child(0,0,0,1,0,.78).block(x,(b+t)/2,.024,.299,t-b-.061,.016,.011)
      }
    }
    const r=.755
    const arc=samples(14,t=>[k*r*Math.cos(t*1.418),spring+.078+r*Math.sin(t*1.418)])
    panel.slab([[k*.115,spring+.078],...arc],0,.029,.01)
    for(const v of [.745,2.266])p.cyl(k*.849,v,-.113,.014,.014,.171,iron,10)
    const x=k*1.312
    p.cyl(x,1.457,.102,.169,.19,1.821,dress,20)
    for(const v of [.579,2.303,2.378])p.cyl(x,v,.102,.216,.222,.081,dress,20)
    for(const v of [.644,2.231])p.cyl(x,v,.102,.189,.189,.039,dress,20)
    course(p,ash,[[x-.229,2.506,.139],[x+.229,2.506,.139]],table)
  }
  const lock=carving(p,{x:-.142,y:1.466,z:-.105,colour:iron})
  lock.block(0,0,0,.102,.22,.012,.005)
  lock.oval(0,.047,.058,.044,.044,.052)
  for(const k of sides)lock.oval(0,k*.096,.014,.005,.005,.004)
  pediment(p,3.526,false)
  pediment(p,7.985,true)
  const arms=carving(p,{y:8.078,z:.047,colour:dress})
  arms.slab([[-.37,0],[.37,0],[.397,.641],[0,.779],[-.397,.641]],-.084,.178,.031)
  arms.slab([[-.249,.561],[.249,.561],[.218,.259],[0,.102],[-.218,.259]],.091,.049,.021)
  for(const k of sides){
    for(let i=0;i<3;i++)blade(arms.child(k*.318,.09+i*.21,.093,.288,-k*.691),{curl:.27})
    blade(arms.child(0,.629,.034,.329,-k*.391))
  }
  p.box(0,7.407,.009,.812,.226,.086,dress)
  inscription(p,{text:'1907',height:.158,y:7.331,z:.053,advance:1,colour:'#a08a68'})
  for(let i=0;i<3;i++){
    const y=sill-i*.153,w=1.562+i*.165,d=.405+i*.282
    const tread=carving(p,{y,z:0,colour:stone,ceiling:true})
    tread.slab([[-w,-.02],[-w,d-.228],[.23-w,d],[w-.23,d],[w,d-.228],[w,-.02]],0,i===2?.655:.154,.008)
  }
  p.obstacle(0,.343,3.507,.726)
}

function vent(p,x){
  const g=carving(p,{x,y:.519,z:.006,colour:iron})
  g.block(0,0,0,.245,.207,.019,.004)
  for(let j=-4;j<=4;j++)g.block(0,j*.021,.018,.237,.006,.007)
}

function frontage({front:f,model}){
  const entry=-9.984,axes=[-3.085,3.332,9.749],depth=.688
  f.course({y:.061,height:.581,z:-.051,depth:.19,material:stone})
  course(f,ash,[[-f.w/2,.35,0],[f.w/2,.35,0]],sill)
  course(f,ash,[[-f.w/2,7.295,0],[f.w/2,7.295,0]],roll)
  // The entrance bay advances in two steps. Its side lights are
  // uninterrupted, with the same splayed stone head as the larger lights.
  const wing=projection(model,'south-bay',face(f,entry,.295),{width:7.334,base:-1.1,top:8.111,depth:.295,wall:stone})
  const door=projection(model,'porch',face(wing,0,.504),{width:3.482,base:-1.1,top:7.997,depth:.504,wall:stone})
  f.abut(wing,{base:-1.1,top:8.111})
  wing.obstacle(0,-.147,wing.w,.295)
  door.obstacle(0,-.252,door.w,.504)
  portal(door)
  upper(door,.504,true)
  for(const k of sides){
    const x=k*2.655
    lights(wing,'side-'+k,x,1.338,3.32,.798,1)
    vent(wing,x)
    course(wing,ash,[[x-.488,3.489,0],[x+.488,3.489,0]],table)
    for(const y of [.359,7.31,8.12])course(wing,ash,[[k<0?-3.667:1.74,y,0],[k<0?-1.74:3.667,y,0]],sill)
  }
  for(const [j,x] of axes.entries()){
    lights(f,'lower-'+j,x,1.178,3.883,2.381,3,3.062)
    vent(f,x)
    for(const k of sides)bracket(f,x+k*1.346)
    const bay=projection(model,'oriel-'+(j+1),face(f,x,depth),{width:3.482,base:4.039,top:7.89,depth,wall:stone})
    upper(bay,depth,false)
  }
  for(const x of [-5.458,.123,6.541]){
    downpipe(f,{path:[[x,7.196,.157],[x,6.851,.157],[x,6.737,.106],[x,.324,.106],[x,.169,.229],
      [x,groundLevel(f,x)-.054,.229]],radius:.067,colour:iron})
  }
  // The small notches between oriels are centred over the hoppers.
  const h=f.w/2
  for(const [a,b] of [[entry+3.667,axes[0]-1.741],[axes[0]+1.741,axes[1]-1.741],
    [axes[1]+1.741,axes[2]-1.741],[axes[2]+1.741,h]])parapet(face(f,(a+b)/2,0),b-a,7.505)
  for(const [x,z] of [[entry,.294],[axes[2],0]]){
    const p=face(f,x,z)
    p.box(0,7.805,-.24,4.536,.623,.48,stone)
    p.gable(0,8.088,-.24,.48,1.827,4.536,stone,pi/2)
    runMoulding(p,{path:[[-2.314,8.083,0],[0,9.943,0],[2.314,8.083,0]],plane:'elevation',
      colour:dress,section:[[0,-.381],[0,.095],[-.123,.095],[-.164,.033],[-.164,-.381]]})
  }
}

function court({front:f,rear,ends}){
  const depth=7.63,length=10.86,width=6.11,span=24.59
  function rooms(p,w,d,rise,eaves,id){
    p.w=w
    return streetRange({...spec,id:'parks-road/rural-'+id,depth:d,eaves,roof:{rise,kind:'hipped',cover:slate}},p)
  }
  for(const k of sides){
    for(const y of [2.458,6.104]){
      stoneLight(ends[k],'outer-'+y,.191,y,2.18,2.151,3)
      stoneLight(rear,'room-'+k+'-'+y,k*3.241,y,2.212,2.179,3)
    }
    stoneLight(rear,'upper-'+k,k*9.16,6.208,2.212,2.076,3)
    const frame=face(f,k*span/2,-depth-length/2,k*pi/2)
    const wing=rooms(frame,length,width,2.29,4.21,k<0?'south':'north')
    for(const p of [wing.front,wing.rear])for(const x of [-3.563,0,3.563])
      stoneLight(p,'room-'+x,x,2.196,2.088,2.397,3)
  }
  rear.door({id:'yard',x:0,width:1.27,height:2.56,paint:wood})
  const link=rooms(face(f,0,-depth-length-4.63,pi),span,4.63,1.967,4.12,'link')
  for(const x of [-10,-6,-2,2,6,10])stoneLight(link.front,'west-'+x,x,2.096,1.94,2.188,2)
  for(const x of [-3.724,3.724])stoneLight(link.rear,'east-'+x,x,2.096,1.94,2.188,2)
  link.rear.door({id:'court',x:0,width:1.342,height:2.43,paint:wood})
}

export function ruralEconomy(){
  const range=streetRange({...spec,id:'parks-road/rural-economy',from:[431.92,-286.72],to:[422.81,-312.69],
    depth:7.63,eaves:7.512,frontDepth:.239,eavesTrim:false,roof:{kind:'hipped',rise:2.404,cover:slate}})
  frontage(range)
  court(range)
}
