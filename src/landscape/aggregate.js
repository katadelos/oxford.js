import * as T from 'three'
import {grid} from '../survey/southRoads.js'
import {stockRise} from '../survey/stockYard.js'
import {heightAt,terrainRevision,carriagewayHeight} from './terrain.js'
import {growthAt} from './cover.js'
import {landRevision} from './ground.js'
import {roadPlanRevision} from './roadPlan.js'
import {habitatRevision} from './v2/groundRegion.js'
import {vergeAt} from './v2/landUse.js'
import {laneIndex} from './carriageway.js'
import {coachYard,yardGrade,wheelProfile,laneWidth} from './wheelways.js'
import {bankSurface,shoreAt} from '../water/bankSurface.js'
import {roadStones} from './roadStones.js'

// The outline at the binder, a broken arris and the exposed cleavage.
// Original profiles in millimetres. The pale beds flake across their
// thickness; the flint breaks to a steep dark face under a chalky rind.
// Side and top facets share positions but not normals.
const pieces=[
  {name:'Oolitic spall',tint:'#b7a586',
    belt:[[-13,0,-4],[-4,1,-10],[10,-1,-6],[15,0,-2],[9,1,6],[3,0,7],[-9,0,6]],
    lip:[[-12,3,-3],[-3,4,-8],[8,2,-6],[14,2,-1],[8,4,5],[4,4,6],[-7,5,5]],
    ridge:[[-6,6,2],[7,5,-1]],cut:[1,5]},
  {name:'Flint chip',tint:'#70675b',
    belt:[[-10,0,-3],[-3,0,-9],[4,0,-7],[11,0,3],[5,-1,7],[-6,1,7],[-9,0,4]],
    lip:[[-7,2,-2],[-2,3,-8],[3,5,-5],[8,3,2],[3,4,6],[-4,7,4],[-7,6,3]],
    ridge:[[-3,8,1],[1,9,1]],cut:[1,5]},
  {name:'Worn gravel',tint:'#a18a70',
    belt:[[-10,0,1],[-9,0,-4],[-4,0,-7],[4,0,-7],[9,0,-2],[8,0,3],[5,0,6],[-3,0,7],[-7,0,5]],
    lip:[[-8,3,0],[-6,4,-3],[-4,4,-5],[2,5,-5],[6,4,-2],[6,4,2],[3,4,4],[-2,4,5],[-6,3,4]],
    ridge:[[-3,6,0],[3,6,-1]],cut:[2,6]}
]
function stone({belt,lip,ridge,cut:[a,b]}){
  const positions=[],colour=[]
  function facet(p,q,r,tone){
    for(const v of [p,q,r]){
      positions.push(...v)
      colour.push(tone,tone,tone)
    }
  }
  const n=belt.length
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    const low=([x,,z])=>[x*.83,-6,z*.83]
    facet(low(belt[i]),belt[i],belt[j],.61)
    facet(low(belt[i]),belt[j],low(belt[j]),.58)
    facet(belt[i],lip[i],belt[j],.75)
    facet(lip[i],lip[j],belt[j],.88)
    facet(lip[i],ridge[Number(i>=a&&i<b)],lip[j],1+(i%3-1)*.11)
  }
  facet(lip[a],ridge[0],ridge[1],1.16)
  facet(lip[b],ridge[1],ridge[0],1.04)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colour,3))
  geo.computeVertexNormals()
  return geo
}

const clamp=t=>Math.max(0,Math.min(1,t))
function metal(x,z){
  const near=laneIndex().at(x,z)
  if(!near)return
  let best=0,recipe
  for(const p of near){
    const dx=x-p.a,dz=z-p.b,along=dx*p.c+dz*p.t
    const d=Math.max(0,Math.min(p.length,along)),cross=dz*p.c-dx*p.t
    if(Math.abs(cross)>=p.radius||Math.abs(along-d)>p.radius)continue
    const r=laneWidth(p,d,cross)
    const depth=r-Math.hypot(along-d,cross)
    if(depth<=best)continue
    best=depth
    const kerb=depth<.42
    const pitched=p.tram?Math.abs(cross)<1.21:p.finish>=128
    const wear=wheelProfile(p,cross,d)?.rut??0
    // Keep the gully pots and rail groove open. The fine fraction
    // stays in the bed. Loose screenings collect beyond the tyre.
    if(p.flat||pitched||kerb)recipe=null
    else{
      const verge=clamp(1-Math.abs(depth-.46)/.37)
      const loose=p.access==='cart'?.91:p.finish===24?.73:.31
      recipe={load:(loose+.87*verge)*(1-.86*wear),size:.78+.38*verge,roll:.32+.43*wear}
    }
  }
  if(best)return recipe
}

function scatter(x,z,clear){
  const [a,b]=grid(x,z)
  if(!clear(a,b,x,z))return
  const yard=coachYard(x,z)
  if(yard){
    const side=Math.abs(yard.v)
    if(side<1.81||side>3.48)return
    const {rut}=yardGrade(yard)
    return {load:(1.28+.83*clamp(side-2.4))*(1-.87*rut),size:1.19,roll:.23+.53*rut}
  }
  const stock=stockRise(a,b)
  if(stock>.012){
    const packed=clamp((.044-stock)/.021)
    return {load:.85-.63*packed,size:.94,roll:.31+.43*packed}
  }
  const road=metal(x,z)
  if(road===null)return
  const base=heightAt(x,z)
  if(carriagewayHeight.separate?.(x,z,base)!==base)return
  if(road)return road
  const bank=shoreAt(a,b)
  const surface=bankSurface(a,b,base,bank??null)
  if(surface?.tread>.25){
    // Fragments thrown aside by the passing team accumulate on the
    // rough shoulder of the path. Leave a smoother tread in the middle.
    const tread=surface.tread
    return {load:2.18-1.28*tread,size:1.3-.24*tread,roll:.16+.21*tread}
  }
  if(surface||bank?.distance<0)return
  if(growthAt(a,b)!==0)return
  const verge=vergeAt(a,b)
  if(verge.bed||verge.bottom<.27||verge.wall<.12||verge.ditch<.12)return
  // Taunt POX0117058, 1898: an even rolled finish below the loading
  // dray at Early's. Keep the paths coarser than the packed yard.
  const path=verge.walk<=0
  return {load:path?1.08:.61,size:path?1.1:.93,roll:path?.29:.48}
}

const material=new T.MeshLambertMaterial({vertexColors:true})
const shapes=pieces.map(stone),colours=pieces.map(piece=>new T.Color(piece.tint))
function chips(x,z,level,seed,{load,size,roll}){
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const count=Math.floor(load*(1+rand()**2*14)+rand()),stones=[]
  for(let n=0;n<count;n++){
    const bearing=rand()*6.283,dist=rand()**.68*.19
    const u=x+Math.cos(bearing)*dist,v=z+Math.sin(bearing)*dist
    const y=level(u,v)
    const k=rand()<.19?1:rand()<.5?2:0
    const scale=size*(.21+1.29*rand()**2),width=.001*scale
    const angle=bearing+rand()*4,depth=width*(.6+.6*rand())
    const c=Math.cos(angle),s=Math.sin(angle),height=width*(1-roll)*(.8+.47*rand())
    const tint=colours[k].clone().multiplyScalar(.78+.46*rand())
    stones.push({k,x:u,y:y-.38*height,z:v,c,s,width,height,depth,tint})
  }
  return stones
}

const pose=new T.Matrix4()
function place(mesh,item,fade){
  const {x,y,z,width,height,depth,c,s,tint}=item
  pose.set(c*width,0,-s*depth,x,0,height,0,y-9*height*(1-fade),s*width,0,c*depth,z,0,0,0,1)
  mesh.setMatrixAt(mesh.count,pose)
  mesh.setColorAt(mesh.count++,tint)
}

// Keep a ring in world coordinates. A step reveals a few new pockets,
// without resampling all the stones already on the ground.
export function aggregate(scene,clear,elevation){
  const last=new T.Vector3(Infinity,0,0)
  const setts=roadStones(scene,carriagewayHeight)
  const meshes=shapes.map((shape,i)=>{
    const mesh=new T.InstancedMesh(shape,material,2600)
    mesh.name='Ground · '+pieces[i].name
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.setColorAt(0,colours[i])
    mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    mesh.userData.level=mesh.receiveShadow=true
    mesh.frustumCulled=mesh.visible=false
    scene.add(mesh)
    return mesh
  })
  let previous=new Map(),active=new Map(),stamp
  return camera=>{
    const eye=camera.position,epoch=terrainRevision+habitatRevision+landRevision+roadPlanRevision
    if(epoch===stamp&&eye.distanceToSquared(last)<.09)return
    const above=eye.y-heightAt(eye.x,eye.z)
    setts(eye,epoch!==stamp,above)
    if(epoch!==stamp)previous.clear()
    last.copy(eye)
    stamp=epoch
    for(const m of meshes){m.count=0;m.visible=false}
    if(above>19)return
    const step=.54,r=11
    active.clear()
    for(let i=Math.floor((eye.x-r)/step);i*step<=eye.x+r;i++)
      for(let j=Math.floor((eye.z-r)/step);j*step<=eye.z+r;j++){
        const key=j*131072+i
        const seed=Math.imul(i,73856093)^Math.imul(j,19349663)
        const x=step*(i+((seed>>>8)&255)/256),z=step*(j+((seed>>>20)&255)/256)
        const d=(x-eye.x)**2+(z-eye.z)**2
        if(d>r*r)continue
        let patch=previous.get(key)
        if(patch===undefined){
          const recipe=scatter(x,z,clear)
          patch=recipe?chips(x,z,elevation,seed,recipe):null
        }
        active.set(key,patch)
        if(!patch)continue
        for(const item of patch){
          const mesh=meshes[item.k]
          if(mesh.count===mesh.instanceMatrix.count)continue
          // Screenings disappear into the binder before larger pieces.
          const reach=Math.min(r,2+item.width*9000)
          const fade=clamp(2*(1-(d+(eye.y-item.y)**2)/(reach*reach)))
          if(fade)place(mesh,item,fade)
        }
      }
    const old=previous
    previous=active
    active=old
    for(const mesh of meshes)if(mesh.count){
      mesh.visible=true
      mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
    }
  }
}
