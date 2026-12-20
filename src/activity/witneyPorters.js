import * as T from 'three'
import {character,carrier} from './people/palette.js'
import {carry,hold,observe,stepLength,tend,walk} from './people/rig.js'
import {millPorter} from './millHands.js'
import {millFloor,millWorld,millYaw,millDoors,millRooms} from '../survey/witneyMill.js'
import {angle} from '../survey/southRoads.js'
import {part} from '../rail/engine.js'
import {blanketBale,spokedWheel} from '../architecture/industrial.js'
import {freightLeg,round} from './witneyFreightRoute.js'

const {smoothstep}=T.MathUtils
const oak='#885630',iron='#373532',door=millDoors[2].x
// Put the entire bale outside the lintel before taking the strain.
// The barrow remains on the ramp between the wall and the near wheels.
export const landingZ=.768
export const landingHeight=.292+(millDoors[2].level-millFloor)*landingZ/millDoors[2].length
const run=4.4+landingZ
export const receivingBench={x:1.36,z:-2.75,width:1.19,depth:.87}
export const pressRollers={x:door+1.49,z:-4.4,width:1.68,depth:1.01}

// Period analogues: Science Museum Group co8420770 (hand truck,
// c.1900), co210027 (SE&CR platform barrow). The works handling
// gear, discharge rollers and speed of this short run are inferred.
function pressTruck(scene){
  const root=new T.Group()
  scene.add(root)
  const [x,z]=millWorld(door,0)
  root.position.set(x,millFloor,z)
  root.rotation.y=-millYaw-angle
  part(root,f=>{
    for(const side of [-1,1]){
      f.box(pressRollers.x-door,.091,pressRollers.z+side*(pressRollers.depth-.068)/2,pressRollers.width,.182,.068,oak)
    }
    for(let i=0;i<10;i++)f.cyl(.78+i*.163,.216,-4.4,.073,.073,.951,iron,8,0,Math.PI/2)
  })
  const truck=part(root,f=>{
    f.box(0,.255,0,1.23,.074,1.07,oak)
    for(const k of [-1,1]){
      f.beam(k*.254,.26,-.485,k*.254,1.016,-.662,.049,iron)
      for(const j of [-1,1])f.cyl(k*.497,.111,j*.396,.111,.111,.066,iron,10,Math.PI/2)
    }
    f.box(0,1.014,-.662,.676,.049,.053,oak)
  })
  const bale=part(root,f=>blanketBale(f,0,0,0,Math.PI/2))
  const porter=millPorter(3607)
  let distance=0
  function step(t){
    const phase=t%5
    const empty=t>=25&&t<115
    const trip=t<30
    const returning=trip?1-smoothstep(phase,.21,2.08):0
    const delivery=empty?0:smoothstep(phase,2.4,5)
    truck.position.z=-4.4+run*(returning+delivery)
    truck.position.y=(landingHeight-.292)*Math.max(0,truck.position.z/landingZ)
    distance=(trip?run*(1-returning):0)+run*delivery
    bale.visible=!empty
    if(bale.visible)bale.position.set((26.592-door)*(1-smoothstep(phase,.81,2.39)),.292+(delivery?truck.position.y:0),-4.4+run*delivery)
    root.updateMatrixWorld(true)
  }
  function draw(crowd,time,eye,shade){
    const [x,z]=millWorld(door,truck.position.z-1.06)
    shade(x,millFloor,z,.42,.41,root.rotation.y)
    shade(truck.matrixWorld.elements[12],millFloor+truck.position.y,truck.matrixWorld.elements[14],.91,.84,root.rotation.y)
    porter(crowd,time,eye,x,millFloor,z,-millYaw-angle,distance,true)
  }
  const c=Math.cos(root.rotation.y),s=Math.sin(root.rotation.y)
  function clear(x,z,y){
    if(!root.visible||y>millFloor+2.7)return true
    const a=x-root.position.x,b=z-root.position.z
    const u=Math.abs(a*c-b*s),v=b*c+a*s-truck.position.z
    return !(u<.82&&Math.abs(v)<.74||u<.51&&v> -1.48&&v<0)
  }
  return {root,step,draw,clear}
}

// Return folded pieces from the tenters round the west end of the
// drying house. The direct line to the finishing door hits that shed.
function tenterBarrow(scene,elevation){
  const {south}=millRooms
  const lane=round([[-15680,-3840],[-15664.8,-3834],[-15660,-3835],[-15662,-3852],
    [-15658,-3877],[-15654,-3880.5],south.point(-11,2.05),south.point(-1,2.05),
    south.point(0,1.72),south.point(0,-2.75)],1.8)
  const leg=freightLeg(lane)
  const porter=millPorter(3608)
  const root=part(scene,f=>{
    f.box(0,.594,0,1.12,.086,.798,oak)
    f.box(0,.349,0,.081,.079,.984,iron)
    for(const k of [-1,1]){
      f.box(0,.462,k*.302,.133,.239,.081,iron)
      f.beam(.46,.56,k*.302,-.822,1.012,k*.255,.054,oak)
      f.box(-.841,1.017,k*.255,.234,.051,.051,oak)
    }
  })
  const wheels=part(root,f=>{
    for(const k of [-1,1])spokedWheel(f,{x:0,y:0,z:k*.465,radius:.349,tyre:iron,spokes:oak})
  })
  wheels.position.y=.349
  const bundle=part(scene,f=>{
    for(let i=0;i<5;i++){
      f.box((i%2)*.026,.053+i*.107,0,.89,.106,.679,i%2?'#e1d8c2':'#ece3cc')
      f.box(-.344,.107+i*.107,0,.038,.005,.68,'#906248')
    }
  })
  // A receiving bench just inside the finishing room.
  const bench=part(scene,f=>{
    f.box(0,.599,0,receivingBench.width,.076,receivingBench.depth,oak)
    for(const i of [-1,1])for(const j of [-1,1])f.box(i*.481,.29,j*.349,.081,.581,.081,oak)
  })
  const [bx,bz]=south.world(receivingBench.x,receivingBench.z)
  bench.position.set(bx,south.floor,bz)
  bench.rotation.y=-south.yaw-angle
  bench.updateMatrixWorld(true)
  const p={},q={},man=new T.Vector3()
  let heading,travel
  function step(seconds,eye){
    const t=seconds%168
    const returning=t>=79
    const u=Math.min(74,Math.max(0,returning?t-84:t))
    const distance=leg.length*u/74
    const along=returning?leg.length-distance:distance
    leg.position(along,p)
    root.visible=(eye.x-p.x)**2+(eye.z-p.z)**2<44**2
    bench.visible=bench.position.distanceToSquared(eye)<48**2
    bundle.visible=root.visible&&t<=84
    if(!root.visible)return
    leg.position(along-.32,q)
    const turn=-Math.PI*(smoothstep(t,79,84)+smoothstep(t,158,167))
    heading=Math.atan2(p.x-q.x,p.z-q.z)+turn
    root.position.set(p.x,elevation(p.x,p.z),p.z)
    root.rotation.y=heading-Math.PI/2
    wheels.rotation.z=-distance/.349
    root.updateMatrixWorld(true)
    man.set(p.x-1.233*Math.sin(heading),0,p.z-1.233*Math.cos(heading))
    man.y=elevation(man.x,man.z)
    travel=distance-1.233*turn
    if(bundle.visible){
      bundle.position.copy(root.position).lerp(bench.position,smoothstep(t,74,78))
      bundle.position.y+=.637+.17*Math.sin(Math.PI*smoothstep(t,74,78))
      bundle.rotation.y=t<79?root.rotation.y:-south.yaw-angle-Math.PI/2
      bundle.updateMatrixWorld(true)
    }
  }
  function draw(crowd,time,eye,shade){
    if(!root.visible)return
    shade(p.x,root.position.y,p.z,.95,1.19,heading)
    shade(man.x,man.y,man.z,.42,.41,heading)
    porter(crowd,time,eye,man.x,man.y,man.z,heading,travel,true)
  }
  function clear(x,z,y){
    if(!root.visible||y>root.position.y+2.7)return true
    const c=Math.cos(heading),s=Math.sin(heading)
    const a=x-p.x,b=z-p.z,u=Math.abs(a*c-b*s),v=b*c+a*s
    return !(u<.81&&Math.abs(v)<.78||u<.5&&v> -1.66&&v<0)
  }
  return {step,draw,clear}
}

export function worksPorters(scene,elevation){
  const press=pressTruck(scene),yard=tenterBarrow(scene,elevation)
  return {
    clear:(x,z,y)=>press.clear(x,z,y)&&yard.clear(x,z,y),
    update(seconds,eye){
      yard.step(seconds,eye)
      press.root.visible=press.root.position.distanceToSquared(eye)<46**2
      if(press.root.visible)press.step(seconds%120)
    },
    draw(crowd,time,eye,shade){
      yard.draw(crowd,time,eye,shade)
      if(press.root.visible)press.draw(crowd,time,eye,shade)
    }
  }
}

// Pull each completed pair inward by its cords, starting with the
// easternmost stack. The empty-handed walk returns in the next lane.
export const receivingX=i=>4.12+(1-i%3)*1.034
export const receivingTravel=(t,i)=>4.62*smoothstep(t,20+i%3*11,25+i%3*11)
export function receivingHand(dock,yaw){
  const p=character(779,carrier),place=new T.Vector3()
  p.passenger=true
  return (crowd,clock,eye,shade)=>{
    const t=clock%120
    const i=Math.min(2,Math.max(0,Math.floor((t-20)/11)))
    p.lead=0
    const start=20+i*11
    const distance=receivingTravel(t,i)
    let x=receivingX(i),z=.055-distance,heading=yaw,walked=-distance
    const grip=t>=start&&t<=start+5||t>=53&&t<61
    if(t<20||t>=47){
      // Wheel round behind the goods already in store. Stay inside
      // the shed while work on the road side is quiet.
      const u=t<20?t:t-120
      if(t>=47&&t<53){
        // Step round the stored row, keeping behind the other bales.
        const side=smoothstep(t,47,50.9),forward=smoothstep(t,50.9,53)
        x+=2.958*side
        z+=.995*forward
        heading+=Math.PI*(.5-smoothstep(t,50.54,53))
        walked=2.958*side+.995*forward
      }else if(t>=53&&t<61){
        walked=4.12*smoothstep(t,53,61)
        x=6.044-walked
        z=-3.57
        heading-=Math.PI/2
      }else if(u< -24){
        const move=smoothstep(t,61,65)
        x=1.924-.304*move
        z=-3.57+2.285*move
        heading=yaw-Math.PI*.5*(1-smoothstep(t,61,62))
        walked=2.305*move
      }else{
        const move=smoothstep(u,-6,-.2)
        x=1.62+(x-1.62)*move
        z=-1.285+1.34*move
        heading=yaw+1.21*(1-smoothstep(u,-2,0))
        walked=3.78*move
        if(u>=0)p.lead=.14*Math.sin(t*1.3)
      }
    }else if(!grip){
      const phase=t-start-5
      x-=1.034*smoothstep(phase,0,1.3)
      const move=smoothstep(phase,1.19,6)
      z+=4.62*move
      walked=1.034*smoothstep(phase,0,1.3)+4.62*move
      heading-=Math.PI*.5*Math.sin(Math.PI*smoothstep(phase,0,1.58))
    }
    place.set(x,1.265,z).applyMatrix4(dock)
    p.distance=place.distanceTo(eye)
    if(p.distance>48)return
    p.x=place.x;p.y=place.y;p.z=place.z;p.heading=heading
    p.clip=grip?carry:walk
    p.rest=grip?hold:t>=5&&t<20?tend:observe
    p.cycle=walked/(2*stepLength[p.clip])
    p.restCycle=clock*.21
    p.weight=t<20||t>65&&t<114?0:1
    crowd.pose(p)
    shade(p.x,p.y,p.z,.417,.43,heading)
  }
}
