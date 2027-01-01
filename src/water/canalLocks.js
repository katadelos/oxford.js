import {copings,bollard,quadrant,gateLeaf,paddleStand,headPaddle,tailPaddle} from './lockJoinery.js'
import {frames,hingeOffset} from './lockLevels.js'
import * as T from 'three'
import {workshop} from '../core/scene.js'
import {placed} from '../core/placement.js'
import {grid,world,angle} from '../survey/southRoads.js'
import {gradeTerrain} from '../landscape/terrain.js'
import {locks} from '../survey/canalNavigation.js'
import {halfLength,halfWidth} from '../survey/lockSites.js'
import {apronFlags} from './canalPaving.js'
import {masonry,material} from '../architecture/materials.js'

// Oxford Canal Conservation Area Appraisal (Cherwell, 2012), §§6.16–28:
// single gates at both ends south of Banbury, ground paddles at the
// head, gate paddles at the tail. NHLE 1370051 for the stop lock's
// brick sides, stone kerbs, winch and second set of recesses. The beam
// colours, ironwork and position of the bollards are interpretations.
const stone='#c1ae91',brick='#854f38',tar='#39352d',iron='#323733'
const sides=[-1,1],rackX=-halfLength-.753,headSill=-.983
const gravel=material('rubble','#97876f')
export function gradeLocks(){
  // Avoid ridges between the four-metre samples under the moving water.
  for(const p of frames)gradeTerrain(p.a-24,p.b-24,p.a+24,p.b+24,(X,Z,h)=>{
    const [a,b]=grid(X,Z),u=a-p.a,v=b-p.b
    const x=u*p.c+v*p.s,z=Math.abs(v*p.c-u*p.s)
    const d=Math.max(0,Math.abs(x)-15,z-3)
    if(d>=3.6)return h
    const bed=x< -halfLength-3?p.high-1.12:p.low-1.12
    const datum=bed+(p.high+.33-bed)*T.MathUtils.smoothstep(z,2.6,4.7)
    return Math.min(h,datum+(h-datum)*d/3.6)
  })
}
export function lockBanks(s){
  for(const lock of locks){
    const base=s.level(lock.a,lock.b)
    const f=placed(base,lock.a,lock.b,-lock.angle,lock.high-base.height)
    const depth=lock.high-lock.low+1.8
    for(const k of sides){
      function wall(x,X,recess){
        const r=halfWidth+(recess?.4:0),d=3.45-r
        const z=k*(r+d/2),w=X-x
        // The chamber drains to the tail, leaving a dark band of
        // saturated brickwork under a paler course at the head mark.
        const draw=lock.high-lock.low
        masonry(f,x+w/2,-draw-.881,z,w,1.218,d,'#493c31',0,'brick')
        masonry(f,x+w/2,-draw/2-.112,z,w,draw+.32,d,'#694537',0,'brick')
        masonry(f,x+w/2,.179,z,w,.262,d,brick,0,'brick')
        f.box(x+w/2,.39,z+k*.27,w,.16,d-.54,gravel)
        // Flags along the lower walk, compacted ground on the beam
        // side. Keep the flag edge flush with the dressed stones.
        if(k<0)apronFlags(f,w,d-.57,(u,v)=>[x+u,.48,z-.285+v])
        else for(let j=0,n=Math.ceil(w/.765);j<n;j++)
          f.box(x+(j+.5)*w/n,.437,3.391,w/n-.007,.092,.117,j%3?brick:'#794534')
        copings(f,x,X,k,r,recess)
        f.box(x+w/2,-.049,k*(r-.006),w,.1,.028,'#635940')
      }
      // The leaf folds upstream, clear of the passing hull.
      const breaks=[-16.3,-15.54,-12.87,10.26,12.93,16.3]
      if(k<0)wall(-16.3,16.3,false)
      else for(let i=1;i<breaks.length;i++)wall(breaks[i-1],breaks[i],i%2===0)
      for(const x of [-8.65,-2.9,5.37,9.25])bollard(f,x,k*1.73)
      for(const end of sides){
        const x=end*halfLength
        f.box(x,.259,k*1.54,.47,.424,.69,stone)
        if(k<0)continue
        f.cyl(x,.487,hingeOffset,.184,.184,.025,iron,22)
        f.box(x,.488,1.631,.159,.023,.542,iron)
        for(const a of [-.147,.147])f.cyl(x+a,.503,1.483,.026,.026,.025,iron,6)
        quadrant(f,x,hingeOffset)
      }
    }
    f.box(-halfLength+.36,headSill-.23,0,.85,.42,halfWidth*2,stone)
    // Put the winding posts upstream of the heel. A post on the
    // chamber side would stand in the sweep of the balance beam.
    for(const k of sides)paddleStand(f,rackX-.162,k*1.85)
    // A projecting timber sill holds the upper water away from the
    // chamber when it is empty. Stop planks sit below the lower gate.
    f.box(-halfLength,(headSill-depth)/2,0,.31,depth+headSill,2.28,tar)
    f.box(halfLength,-depth+.632,0,.34,.4,2.28,tar)
  }
}

function fittings(parent,x,y,z,build){
  const group=new T.Group()
  group.position.set(x,y,z)
  const f=workshop(group,true,{compact:false})
  build(f)
  f.finish()
  parent.add(group)
  return group
}
// These objects must remain live in both the city archive and the
// source viewer. Each pivot keeps its own rigid coordinate frame.
export function workingLock(scene,lock,material){
  const {site:p}=lock,[x,z]=world(p.a,p.b)
  const group=new T.Group()
  group.position.set(x,p.high,z)
  group.rotation.y=-angle-p.angle
  scene.add(group)
  const pond=new T.Mesh(new T.PlaneGeometry(2*halfLength+.04,2*halfWidth+.12),material)
  pond.rotation.x=-Math.PI/2
  group.add(pond)
  // The chamber remains visible from the air. Its moving ironwork and
  // narrow gate leaves become subpixel long before the water disappears.
  const detail=new T.LOD(),gates=new T.Group()
  detail.addLevel(gates,0)
  detail.addLevel(new T.Group(),1600)
  group.add(detail)
  const head=fittings(gates,-halfLength,0,hingeOffset,f=>gateLeaf(f,.72-headSill,false))
  const tail=fittings(gates,halfLength,0,hingeOffset,f=>gateLeaf(f,1.77+p.high-p.low,true))
  const racks=fittings(gates,rackX,0,0,f=>{
    for(const k of sides)headPaddle(f,k*1.85)
  })
  const paddles=fittings(tail,0,0,0,tailPaddle)
  // A stationary chamber needs no matrix walk. Read the actual
  // mechanism, including changes made while skipping to the next boat.
  let water
  return ()=>{
    const upper=lock.gates[0]*Math.PI/2,lower=lock.gates[1]*Math.PI/2
    const rack=.63*lock.paddles[0],paddle=.51*lock.paddles[1]
    if(water===lock.water&&head.rotation.y===upper&&tail.rotation.y===lower&&
       racks.position.y===rack&&paddles.position.y===paddle)return
    head.rotation.y=upper
    tail.rotation.y=lower
    racks.position.y=rack
    paddles.position.y=paddle
    water=lock.water
    pond.position.y=water-p.high
    group.updateMatrixWorld(true)
  }
}
