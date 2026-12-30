import * as T from 'three'
import {coachbuilder,pi,tau,both,row,arc,axis,sky,enamel,lip,brass,gold,patina,iron,
  steel,tar,rubber} from './bullnoseMetal.js'

export const track=1.016,base=2.134,radius=.35

// Right-hand Sankey wheel. The sidewalls turn back into the bead
// beneath the wired rim. The two rows of blocks stop short of the
// narrow circumferential groove on the running face.
function roadWheel({colour,spokeColour=colour,edge=colour,spokes=10,wire=false,tyre=rubber}){
  const group=new T.Group()
  const {turn,ring,sheet,bar,finish}=coachbuilder(group)
  const hub=[0,0,0]
  const rim=(colour,trace,n=80)=>turn(hub,axis.x,colour,trace,n)
  rim(tyre,[[-.021,.28],[-.031,.289,.6],[-.037,.298],[-.039,.312],[-.037,.322],
    [-.029,.336],[-.023,.342],[-.018,.344],[0,.344],[.018,.344],[.023,.342],
    [.029,.336],[.037,.322],[.039,.312],[.037,.298],[.031,.289,.6],[.021,.28]])
  for(const k of both){
    for(const r of [.299,.302,.319])ring([k*.0377,0,0],axis.x,r,.0014,tar,80,6)
    for(let i=0;i<76;i++){
      const a=tau*(i+.12*k)/76
      const tread=(x,t,r,f)=>[k*x,r*Math.sin(a+t),r*Math.cos(a+t),f]
      sheet(tyre===rubber?tar:tyre,[[.001,.027,.343,.49],[.002,.023,radius,1],[.019,.023,.349,1],
        [.027,.024,.345,.85],[.031,.027,.332,.57]].map(([x,t,r,f])=>
        [tread(x,-t,r-.007,.54),tread(x,-t,r,f),tread(x,t,r,f),tread(x,t,r-.007,.54)]))
    }
  }
  rim(colour,[[-.034,.29],[-.034,.28],[-.031,.275],[-.014,.27,.76],[0,.267,.7],
    [.014,.27,.82],[.031,.275],[.034,.28],[.034,.29],[.029,.293],[.024,.29],[-.034,.29]])
  for(const k of both){
    ring([k*.033,0,0],axis.x,.281,.0026,edge,96,6)
    ring([k*.029,0,0],axis.x,.276,.0021,colour,96,6)
  }
  if(wire){
    // Crossed tension spokes from the two flanges to alternate nipples.
    rim(iron,[[-.036,.04],[-.034,.068],[-.028,.068],[-.025,.048],[.025,.048],
      [.028,.068],[.034,.068],[.036,.04]],40)
    for(const k of both)for(const a of arc(16,t=>t+(k>0?pi/16:0))){
      for(const hand of both){
        const u=a+hand*.74,t=a+hand*pi/64
        const foot=[k*.031,.064*Math.cos(u),.064*Math.sin(u)]
        const head=[k*.008,.27*Math.cos(t),.27*Math.sin(t)]
        bar(foot,head,.0016,steel,6)
        bar([k*.01,.255*Math.cos(t),.255*Math.sin(t)],head,.0034,patina,6)
      }
    }
  }else{
    rim(spokeColour,[[-.02,.089],[-.023,.085],[-.026,.071],[-.029,.056],[.029,.056],
      [.028,.068],[.024,.082],[.017,.088],[0,.09],[-.02,.089]])
    // The ends flare out to the nave and to a fillet cast into the felloe.
    for(const a of arc(spokes,t=>t)){
      const c=Math.cos(a),s=Math.sin(a)
      sheet(spokeColour,[[.079,.021,.026],[.094,.017,.017],[.116,.015,.014],[.235,.012,.011],
        [.257,.013,.011],[.267,.016,.014],[.274,.018,.021]].map(([r,w,h])=>arc(12,t=>{
          const q=h*Math.sin(t)
          return [w*Math.cos(t),r*c-q*s,r*s+q*c]
        })),true)
      turn([.031,.284*c,.284*s],axis.x,colour,[[0,.005],[.005,.004],[.006,0]],8)
    }
  }
  rim(iron,[[-.054,.026],[-.049,.035],[-.032,.044],[-.031,.062],[.032,.062],[.036,.057],
    [.036,.035],[.047,.031],[.049,.024]],40)
  for(const a of arc(4,t=>t+pi/4)){
    const at=[.034,.047*Math.sin(a),.047*Math.cos(a)]
    turn(at,axis.x,steel,[[0,.011],[.003,.011],[.004,.009]],14)
    turn(at,axis.x,iron,[[.003,.009],[.011,.009],[.012,.007],[.012,0]],6)
  }
  rim(brass,[[.047,.026],[.052,.027],[.053,.023],[.057,.024],[.06,.022],[.062,.015],[.063,0]],32)
  rim(gold,[[.063,.016],[.066,.016],[.067,.014],[.067,0]],6)
  turn([.012,-.235,.107], [0,-.91,.416],patina,[[-.017,.0035],[.006,.0035],[.006,.005],[.014,.005]],8)
  finish()
  return group
}

export function runningGear(group,b){
  const wheel=roadWheel({colour:sky,spokeColour:enamel,edge:lip})
  const spare=wheel.clone()
  spare.position.set(.515,.673,.267)
  spare.rotation.x=pi/9
  group.add(spare)
  b.turn([.425,.673,.267],axis.x,iron,[[0,.065],[.011,.065],[.013,.031],[.082,.029]])
  for(const a of both)b.bar([.43,.56,.267+a*.16],[.491,.67,.267],.008,iron)
  return steering(group,wheel,base,track,radius)
}

export function motorWheels(group,options){
  const wheel=roadWheel(options)
  wheel.scale.setScalar(options.radius/radius)
  const rolling=steering(group,wheel,options.wheelbase,options.track,options.radius)
  rolling.wheel=wheel
  return rolling
}

function steering(group,wheel,base,track,radius){
  const wheels=[],pin=track/2-.082
  // Stub axles steer about the vertical kingpins, inboard of the hubs.
  // The track rod follows both ball joints under the engine.
  const joints=[]
  const rod=new T.Group(),link=coachbuilder(rod)
  link.bar([0,0,0],[1,0,0],.009,iron)
  link.finish()
  group.add(rod)
  const across=new T.Vector3(1,0,0),up=new T.Vector3(0,1,0),delta=new T.Vector3()
  for(const k of both)for(const front of [false,true]){
    const pivot=new T.Group(),spin=wheel.clone()
    const at=front?pin:track/2
    pivot.position.set(k*at,radius,(front?-1:1)*base/2)
    spin.position.x=k*(track/2-at)
    if(front){
      const spindle=coachbuilder(pivot)
      spindle.turn([0,0,0],[k,0,0],iron,[[-.015,.025],[.007,.029],[.017,.023],[.059,.018]])
      spindle.bar([0,-.024,0],[-k*.018,-.043,.087],.01,iron)
      spindle.ball([-k*.018,-.043,.087],.016,steel)
      spindle.finish()
      joints.push(new T.Vector3())
    }
    group.add(pivot)
    pivot.add(spin)
    spin.rotation.order='XYZ'
    spin.rotation.y=k===1?0:pi
    wheels.push({k,front,pivot,spin})
  }
  // Keep each tyre's travelled arc through a turn. The inner front
  // knuckle has more lock, while the rear wheels share a fixed axis.
  return (distance,steer,turn,front)=>{
    const tangent=Math.tan(steer)
    for(const w of wheels){
      const x=w.pivot.position.x
      const yaw=w.front?Math.atan2(tangent,1-x*tangent/base):0
      if(w.front){
        joints[w.k<0?0:1].set(-w.k*.018,-.043,.087).applyAxisAngle(up,-yaw).add(w.pivot.position)
      }
      w.pivot.rotation.y=-yaw
      // Use absolute travel so a pooled rig cannot inherit another
      // vehicle's wheel rotation when it re-enters the district.
      w.spin.rotation.x=-(distance-x*turn+(w.front?front:0))/radius
    }
    delta.subVectors(joints[1],joints[0])
    rod.position.copy(joints[0])
    rod.scale.x=delta.length()
    rod.quaternion.setFromUnitVectors(across,delta.normalize())
  }
}

// The leaf ends step back from the eyes. The rear hanger is carried on
// another curved stack of leaves coming down behind the boot.
function springs(b,x,z,rear){
  const length=rear?.487:.407
  const y=rear?.388:.312
  for(let i=0;i<6;i++){
    const d=length-i*.055
    b.sheet(iron,row(16,t=>{
      const u=d*(t*2-1),v=y-i*.006+.079*(u/length)**2
      return [[x-.019,v,z+u],[x+.019,v,z+u],[x+.019,v-.005,z+u,.51],[x-.019,v-.005,z+u,.51]]
    }),true)
  }
  for(const k of both){
    const h=y+.079,u=z+k*length
    b.turn([x,h,u],axis.x,iron,[[-.023,.018],[.023,.018],[.023,0]],16)
    b.turn([x,h,u],axis.x,steel,[[-.03,.009],[.03,.009],[.03,0]],6)
    if(!rear||k<0)b.bar([x,h,u],[x,h+.07,u-.02*k],.013,iron)
    b.pipe([[x-.023,y-.048,z+k*.024],[x-.023,y+.012,z+k*.024],
      [x,y+.016,z+k*.024],[x+.023,y+.012,z+k*.024],[x+.023,y-.048,z+k*.024]],.0035,steel,6,10)
    b.box(x,y-.005,z+k*.18,.047,.032,.018,iron)
    b.box(x,y-.045,z+k*.024,.057,.007,.021,iron)
    for(const side of both)b.turn([x+side*.023,y-.047,z+k*.024],axis.y,steel,
      [[-.008,0],[-.008,.007],[0,.007]],6)
    if(rear&&k>0){
      for(let j=0;j<4;j++)b.sheet(iron,row(18,t=>{
        const a=t*(1-.12*j)*pi*.88,Y=.501-.107*(1-Math.cos(a))-j*.005,Z=1.354+.237*Math.sin(a)
        return [[x-.018,Y,Z],[x+.018,Y,Z],[x+.018,Y-.005,Z],[x-.018,Y-.005,Z]]
      }),true)
      for(const side of both)b.bar([x+side*.021,.297,1.443],[x+side*.021,h,u],.009,iron)
      b.turn([x,.297,1.443],axis.x,iron,[[-.032,0],[-.032,.014],[.032,.014],[.032,0]],18)
      for(const side of both)b.turn([x+side*.032,.297,1.443],[side,0,0],steel,[[0,.008],[.005,.008],[.006,0]],6)
    }
  }
}

// Pressed rails, dropped front axle and track rod. The rear brake rods
// pass inside the rear springs, clear of the differential and torque tube.
export function chassis(b){
  for(const k of both){
    const x=.264*k
    for(const [z,rear] of [[-base/2,false],[base/2,true]])springs(b,x,z,rear)
    b.sheet(iron,[[-1.495,.427,.03],[-1.463,.432,.031],[-1.38,.479,.047],[-1.302,.514,.057],
      [-1.18,.528,.072],[-.907,.528,.089],[.581,.497,.089],[.712,.514,.079],[.93,.532,.068],
      [1.24,.528,.056],[1.432,.503,.049]].map(([z,y,h])=>[[x-.024,y,z],[x+.024,y,z],
        [x+.024,y-h,z,.76],[x-.024,y-h,z,.76]]),true)
    for(const u of [-1.459,-1.39,-1.203,-.73,.67,1.238,1.424])
      b.turn([x+k*.023,.416+Math.min(.074,(u+1.46)*.42),u],axis.x,steel,[[-.004,.006],[.004,.006],[.005,0]],6)
    b.turn([k*.432,.35,base/2],[k,0,0],iron,[[-.083,.027],[-.068,.047],[-.066,.107],
      [-.059,.115],[-.055,.117],[-.01,.117],[-.006,.103],[0,.037],[.049,.03]],44)
    b.bar([k*.212,.416,.071],[k*.343,.291,1.012],.006,steel)
    b.bar([k*.345,.291,1.012],[k*.391,.35,1.067],.011,iron)
    b.turn([k*.425,.35,-base/2],axis.y,iron,[[-.057,.016],[-.051,.02],[.043,.02],[.055,.014],[.055,0]],12)
  }
  for(const z of [-1.193,-.864,.155,.767,1.314])b.box(0,.468,z,.534,.054,.037,iron)
  b.sheet(iron,[[-.425,.35],[-.412,.35],[-.341,.312],[-.262,.29],[.262,.29],[.341,.312],
    [.412,.35],[.425,.35]].map(([x,y])=>[[-.02,-.016],[.02,-.016],[.02,-.01],[.007,-.01],[.007,.01],
      [.02,.01],[.02,.016],[-.02,.016],[-.02,.01],[-.007,.01],[-.007,-.01],[-.02,-.01]].map(([h,z])=>[x,y+h,z-base/2])),true)
  b.bar([-.48,.35,base/2],[.48,.35,base/2],.029,iron)
  b.turn([0,.35,base/2],axis.x,iron,[[-.163,.031],[-.13,.042],[-.09,.059],[-.058,.085],[-.018,.098],
    [-.009,.105],[.009,.105],[.018,.098],[.058,.085],[.09,.059],[.13,.042],[.163,.031]],36)
  b.turn([0,.392,0],axis.z,iron,[[-.883,.082],[-.27,.096],[-.263,.119],[-.196,.119],
    [-.173,.082],[-.015,.067],[0,.04],[.044,.043],[.052,.028],[.875,.028],[.935,.052],[1.046,.062]])
  b.pipe([[-.137,.515,-.699],[-.172,.31,-.31],[-.18,.304,.36],[-.179,.279,.92],
    [-.18,.225,1.17],[-.18,.228,1.503]],.021,iron)
  b.turn([-.18,.303,0],axis.z,iron,[[-.29,.021],[-.28,.056],[.27,.056],[.28,.021]])
  b.bar([-.18,.228,1.501],[-.18,.228,1.504],.017,tar)
  // Starting handle. Leave a short length of bare shaft behind the dog.
  b.bar([0,.414,-1.09],[0,.414,-1.488],.012,iron)
  b.pipe([[0,.414,-1.469],[0,.406,-1.487],[.008,.226,-1.493],[.008,.211,-1.514],
    [.008,.211,-1.571]],.011,iron)
  b.turn([.008,.211,-1.565],axis.z,iron,[[-.047,0],[-.046,.013],[-.039,.015],[.045,.015],[.049,.011]])
}
