import {frames} from './lockLevels.js'
import * as T from 'three'
import {workshop} from '../core/scene.js'
import {placed} from '../core/placement.js'
import {grid,world,angle} from '../survey/southRoads.js'
import {gradeTerrain} from '../landscape/terrain.js'
import {locks} from '../survey/canalNavigation.js'
import {halfLength,halfWidth} from '../survey/lockSites.js'
import {masonry} from '../architecture/materials.js'

// Oxford Canal Conservation Area Appraisal (Cherwell, 2012), §§6.16–28:
// single gates at both ends south of Banbury, ground paddles at the
// head, gate paddles at the tail. NHLE 1370051 for the stop lock's
// brick sides, stone kerbs, winch and second set of recesses. The beam
// colours, ironwork and position of the bollards are interpretations.
const stone='#c1ae91',brick='#854f38',tar='#39352d',iron='#323733',paint='#e3d9c3'
const sides=[-1,1]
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
        f.box(x+w/2,.39,z+k*.27,w,.16,d-.54,'#a99370')
        const count=Math.ceil(w/1.25)
        for(let j=0;j<count;j++){
          const u=x+w*(j+.5)/count
          f.box(u,.39,k*(r+.245),w/count-.012,.18,.596,j%3===0?'#b4a487':stone)
        }
        f.box(x+w/2,-.049,k*(r-.006),w,.1,.028,'#635940')
      }
      // The leaf folds upstream, clear of the passing hull.
      const breaks=[-16.3,-15.54,-12.87,10.26,12.93,16.3]
      if(k<0)wall(-16.3,16.3,false)
      else for(let i=1;i<breaks.length;i++)wall(breaks[i-1],breaks[i],i%2===0)
      for(const x of [-8.65,-2.9,5.37,9.25]){
        f.cyl(x,.664,k*1.73,.1,.134,.38,iron,10)
        f.cyl(x,.854,k*1.73,.161,.15,.075,tar,10)
        f.obstacle(x,k*1.73,.21,.21)
      }
      for(const end of sides){
        const x=end*halfLength
        f.box(x,.268,k*1.51,.47,.42,.69,stone)
        if(k<0)continue
        for(let i=0;i<9;i++){
          const t=i*Math.PI/19
          f.box(x+2.03*Math.sin(t),.504,1.32+2.03*Math.cos(t),.255,.06,.42,brick,t)
        }
      }
    }
    f.box(-halfLength+.36,-1.25,0,.85,.42,halfWidth*2,stone)
    // Ground paddle frames stand on the bank, independent of the leaf.
    for(const k of sides){
      f.box(-11.86,.95,k*1.85,.31,.95,.32,tar)
      f.cyl(-11.86,1.43,k*1.85,.192,.192,.33,iron,12,0,Math.PI/2)
      f.cyl(-11.86,1.43,k*2.13,.054,.054,.29,iron,7,0,Math.PI/2)
      f.obstacle(-11.86,k*1.85,.32,.32)
    }
    // A projecting timber sill holds the upper water away from the
    // chamber when it is empty. Stop planks sit below the lower gate.
    f.box(-halfLength,-depth/2-.52,0,.31,depth-1.04,2.28,tar)
    f.box(halfLength,-depth+1,0,.34,.4,2.28,tar)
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
function leaf(group,x,depth,tail){
  const gate=fittings(group,x,0,1.32,f=>{
    for(let i=0;i<13;i++)f.box(0,.72-depth/2,-.098-i*.189,.157,depth,.187,i%2?tar:'#514436')
    for(const z of [-.083,-2.35])f.box(0,.829-depth/2,z,.225,depth+.25,.18,tar)
    for(const y of [.603,.13,.92-depth]){
      f.box(.117,y,-1.23,.12,.163,2.41,'#554437')
      for(let j=0;j<6;j++)f.cyl(.18,y,-.14-j*.43,.026,.026,.031,iron,7,Math.PI/2)
    }
    f.beam(.127,.52,-.16,.127,.98-depth,-2.26,.13,tar)
    f.cyl(0,.84,0,.128,.124,.53,iron,12)
    f.box(0,1.074,.476,.226,.238,5.8,tar)
    f.box(0,1.074,2.92,.236,.247,.92,paint)
    f.box(0,1.074,-2.26,.24,.249,.36,paint)
    for(const z of [-2.02,-.38,.25,.49])f.box(0,1.074,z,.243,.25,.066,iron)
    if(tail)for(const z of [-.69,-1.72]){
      f.box(.149,.988,z,.115,.812,.105,iron)
      f.cyl(.19,1.38,z,.147,.147,.13,iron,12,Math.PI/2)
      f.cyl(.29,1.38,z,.044,.044,.19,'#a4916e',8,Math.PI/2)
    }
  })
  return gate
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
  const head=leaf(gates,-halfLength,1.51,false)
  const tail=leaf(gates,halfLength,1.77+p.high-p.low,true)
  const racks=fittings(gates,-11.62,0,0,f=>{
    for(const k of sides){
      f.box(0,.99,k*1.85,.075,1.18,.092,iron)
      for(let i=0;i<8;i++)f.box(-.046,1.11+i*.06,k*1.85,.042,.024,.086,stone)
    }
  })
  const paddles=fittings(tail,0,0,0,f=>{
    for(const u of [-.69,-1.72]){
      f.box(.205,.88,u,.077,1.33,.05,iron)
      f.box(.208,.12,u,.055,.47,.51,tar)
    }
  })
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
