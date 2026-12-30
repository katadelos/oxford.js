import * as T from 'three'
import {puntRoutes} from '../water/puntRoutes.js'
import {level} from '../water/channelLevels.js'
import {figures,nextInstance} from './figures.js'
import {character,punter} from './people/palette.js'
import {forearm,punt,puntSeat} from './people/rig.js'

// Taunt, Historic England CC73/01478 (Cherwell, 1890), Harris's Folly
// Bridge hire office (1907). Oxford convention: stand on the sloping
// floor opposite the till, with the passengers facing back towards you.
// See thames.me.uk/s01675.htm. Parties, liveries and circuits inferred.
const sides=[-1,1],tau=2*Math.PI
const oak=0x94552d,deal=0xd29b61,ink=0x282329
const colours=[0x244f47,0x903d36,0x314666,0x795368,0x88612b]

// A pair of thin crests running out from the bow and fading aft.
function wakes(group,count){
  const xyz=[],rgba=[],faces=[]
  for(const side of sides)for(let i=0;i<=14;i++){
    const t=i/14,n=xyz.length/3
    for(const edge of [-1,1]){
      xyz.push(side*(.6+1.42*t+edge*(.024+.066*t)),.018,3.25-9*t)
      rgba.push(.62,.74,.65,.34*(1-t))
    }
    if(i)faces.push(n-2,n-1,n,n,n-1,n+1)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
  geometry.setIndex(faces)
  const mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({
    vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false
  }),count)
  mesh.userData.level=true
  mesh.frustumCulled=false
  mesh.count=0
  mesh.visible=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  group.add(mesh)
  return mesh
}

export function puntRig(group,batches){
  const wake=wakes(group,8)
  const root=new T.Matrix4(),seat=new T.Matrix4()
  const {part,rod}=figures(batches,root)
  const box=(...args)=>part(root,3,...args)
  function hull(paint,close){
    box(oak,0,.038,0,1.19,.095,6.84)
    for(const s of sides){
      box(paint,s*.604,.114,0,.063,.365,6.92)
      box(deal,s*.604,.312,0,.085,.045,6.97)
      box(oak,0,.144,s*3.43,1.22,.328,.06)
      if(close){
        box(deal,s*.637,.215,0,.014,.038,6.9)
        for(let i=-4;i<=4;i++)box(oak,s*.561,.191,i*.71,.04,.231,.049)
      }
    }
    if(close)for(let i=-4;i<=4;i++)box(deal,i*.12,.099,0,.096,.032,6.64)
    box(oak,0,.315,2.99,1.16,.055,.91)
    box(paint,0,.199,2.53,1.13,.239,.054)
    seat.makeRotationX(.13).setPosition(0,.17,-2.76).premultiply(root)
    part(seat,3,deal,0,0,0,1.11,.05,1.33)
    for(const z of [-1.38,.32,2.04])box(oak,0,.28,z,1.14,.073,.178)
    box(paint,0,.199,1.562,1.07,.164,.736)
    box(paint,0,.455,1.94,1.07,.484,.12)
  }
  const crew=new Map()
  function hire(i){
    const worker=character(238+i,punter)
    worker.sit=0
    worker.clip=punt
    worker.weight=1
    // These are the same seated figures as in the railway, with feet
    // stretched forward on the low floor between the thwart and seat.
    const visitors=[0,3,5,8,13,24].map(id=>character(id))
    const passengers=Array.from({length:i%4===3?0:i%3===0?2:1},(_,j)=>{
      const p=visitors[(i+j*2)%visitors.length]
      p.scale=p.build=1
      p.rest=puntSeat
      return p
    })
    crew.set(i,{worker,passengers})
  }
  const platform=new T.Matrix4().makeRotationY(Math.PI/2).setPosition(.257,.165,-2.53)
  const inverse=new T.Matrix4(),axis=new T.Vector3(),shoe=new T.Vector3(),end=new T.Vector3()
  let grips
  function party(crowd,id,t,phase){
    if(!crew.has(id))hire(id)
    const {worker,passengers}=crew.get(id)
    grips??=sides.map((side,i)=>crowd.attachment(forearm+i,[.204*side,.694,.103]))
    worker.cycle=phase
    crowd.mounted(worker,root,platform,grips)
    inverse.copy(root).invert()
    const upper=grips[0].point.applyMatrix4(inverse),lower=grips[1].point.applyMatrix4(inverse)
    axis.subVectors(upper,lower).normalize()
    const bottom=-1.14+1.28*(T.MathUtils.smoothstep(phase,.5,.69)-T.MathUtils.smoothstep(phase,.89,1))
    shoe.copy(lower).addScaledVector(axis,(bottom-lower.y)/axis.y)
    end.copy(shoe).addScaledVector(axis,4.35)
    rod(deal,...shoe,...end,.022)
    rod(ink,...shoe,...end.copy(shoe).addScaledVector(axis,.17),.026)
    for(let j=0;j<passengers.length;j++){
      const p=passengers[j],x=passengers.length===1?0:(j?1:-1)*.259
      p.look=.18*Math.sin(.74*t+p.phase)
      p.restCycle=t*.141+p.phase
      seat.makeRotationY(Math.PI).setPosition(x,-.177,1.603)
      crowd.seated(p,root,seat)
    }
  }
  function draw(crowd,id,center,yaw,distance,t,phase){
    root.makeRotationY(yaw).setPosition(center)
    if(distance<145)wake.setMatrixAt(nextInstance(wake),root)
    root.multiply(seat.makeRotationZ(.011*Math.sin(tau*phase)))
    hull(colours[id%5],distance<65)
    party(crowd,id,t,phase)
  }
  function finish(){
    wake.visible=wake.count>0
    if(wake.visible)wake.instanceMatrix.needsUpdate=true
  }
  return {draw,finish,begin(){wake.count=0}}
}

export function punts(group,batches){
  const {routes}=puntRoutes(level)
  const rig=puntRig(group,batches)
  const bounds=new T.Sphere(new T.Vector3(),5),pose={center:bounds.center}
  return function afloat(time,eye,view,crowd){
    rig.begin()
    for(const route of routes){
      if(route.bounds.distanceToPoint(eye)>340)continue
      for(let i=0;i<route.count;i++){
        route.sample(i,time,pose)
        const distance=eye.distanceTo(bounds.center)
        if(distance>340||!view.intersectsSphere(bounds))continue
        const {t,phase,id,u}=pose
        rig.draw(crowd,id,bounds.center,route.heading(u),distance,t,phase)
      }
    }
    rig.finish()
  }
}
