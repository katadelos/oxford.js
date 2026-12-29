import * as T from 'three'
import {angle,world} from '../survey/southRoads.js'
import {turnoutPlan} from './turnoutPlan.js'
import {metalwork} from './metalwork.js'
import {half,seat} from './permanentWay.js'

// A loose-heel switch pivots at its fishplates. Both tapering tongues
// move together, tied by the stretcher near their tips. The upper arris
// climbs out of the stock rail over the first three feet.
function tongues(){
  const blade=new T.Group(),m=metalwork(blade)
  const rows=[[0,.031,0],[.31,.03,0],[.74,.021,.002],[.912,.01,.008],[1,.002,.021]]
  for(const [tone,section] of [
    ['#554537',[[-1,0],[-1,.023],[-.31,.043],[-.31,.088],[-1,.112],[-1,.134],
      [1,.134],[1,.112],[.31,.088],[.31,.043],[1,.023],[1,0],[-1,0]]],
    ['#b6b3a7',[[-1,.133],[-.79,.144],[0,.146],[.79,.144],[1,.133]]]
  ]){
    m.surface(rows.length-1,section.length-1,tone,(i,j)=>{
      const [t,w,drop]=rows[i],[k,h]=section[j]
      return [w*k,h-drop*h/.146,t]
    })
  }
  m.finish()
  const bar=new T.Group(),p=metalwork(bar)
  p.turn(0,0,0,[[.017,-.734],[.017,.734]],'#54483b','x',8)
  for(const k of [-1,1]){
    p.turn(k*.665,0,0,[[.03,-.025],[.032,.014],[.021,.023]],'#8a6d54','x',8)
    p.turn(k*.729,0,0,[[.026,-.027],[.026,.03],[.017,.03],[.017,.047],[0,.047]],'#4b3f31','y',8)
  }
  p.finish()
  return [blade,bar]
}

function mount(scene,turn,shapes){
  const {a,b,side,toe,heel,facing,through,bladeRoad}=turn
  const [x,z]=world(a,b),[, ,y,u,v]=through(toe)
  const group=new T.Group()
  group.position.set(x,y+seat,z)
  group.rotation.y=Math.atan2(u*facing,v*facing)-angle
  const blades=[-1,1].map(k=>{
    const blade=shapes[0].clone()
    const [A,B,H]=k<0?bladeRoad(heel,-1):through(heel,1)
    const dx=(A-a)*facing,dz=(B-b)*facing
    blade.position.set(dx*v-dz*u,H-y,dx*u+dz*v)
    blade.rotation.order='YXZ'
    group.add(blade)
    return blade
  })
  const bar=shapes[1].clone()
  group.add(bar)
  group.visible=false
  group.traverse(o=>{o.castShadow=false;o.userData.rollingStock=true})
  scene.add(group)
  function move(t){
    // Nominal 4 in throw. On normal road the positive-side blade
    // closes on the outer stock rail. Reverse closes its opposite.
    const throwX=.1016*side*(.5-t)
    for(let i=0;i<2;i++){
      const blade=blades[i],p=blade.position
      const dx=side*(i?1:-1)*(half-.084)+throwX-p.x
      const run=Math.hypot(dx,p.z)
      blade.rotation.y=Math.atan2(dx,-p.z)
      blade.rotation.x=Math.atan2(p.y,run)
      blade.scale.z=Math.hypot(run,p.y)
    }
    bar.position.set(throwX+.005*side,.041,.32)
  }
  move(0)
  return {a,b,group,turn,move,position:0,target:0,manual:false}
}

// Cache the route through each toe. The incoming and outgoing route
// share the same point when the tank runs round at a terminus.
function routeAt(turn,road){
  const {a,b,lead,through,frog}=turn
  const s=road.nearest(a,b),p=road.sample(s),[x,z]=world(a,b)
  if(Math.hypot(x-p.x,z-p.z)>.46)return
  const d=Math.min(frog,turn.toe+17),q=lead(d),r=through(d)
  const dist=([a,b])=>{
    const [x,z]=world(a,b),p=road.sample(road.nearest(a,b))
    return Math.hypot(x-p.x,z-p.z)
  }
  const l=dist(q),h=dist(r)
  if(Math.min(l,h)<.56)return {s,diverging:l<h}
}

export function movingSwitches(scene,camera,fleet){
  const shapes=tongues()
  const switches=turnoutPlan().switches.map(turn=>mount(scene,turn,shapes))
  function throwAt(a,b,diverging){
    let closest,d=8
    for(const sw of switches){
      const [x,z]=sw.turn.origin
      const dx=Math.min(Math.hypot(x-a,z-b),Math.hypot(sw.a-a,sw.b-b))
      if(dx<d){closest=sw;d=dx}
    }
    if(!closest)return false
    closest.target=Number(diverging)
    closest.manual=true
    return true
  }
  const calls=new Map()
  function routes(road){
    let points=calls.get(road)
    if(!points){
      points=new Map()
      calls.set(road,points)
    }
    return points
  }
  function update(dt){
    for(const sw of switches){
      const {turn,group}=sw
      group.visible=camera.position.distanceToSquared(group.position)<260**2
      if(!group.visible)continue
      if(!sw.manual){
        let range=122
        for(const train of fleet){
          if(Math.hypot(train.point.x-group.position.x,train.point.z-group.position.z)>245)continue
          const {road,s}=train.power
          const plan=routes(road)
          if(!plan.has(turn))plan.set(turn,routeAt(turn,road))
          const route=plan.get(turn)
          if(!route||Math.abs(s-route.s)>range)continue
          range=Math.abs(s-route.s)
          sw.target=Number(route.diverging)
        }
      }
      if(sw.position===sw.target)continue
      const travel=dt>0?dt*1.82:1
      sw.position+=T.MathUtils.clamp(sw.target-sw.position,-travel,travel)
      sw.move(sw.position)
      group.updateMatrixWorld(true)
    }
  }
  return {throwAt,update,switches}
}
