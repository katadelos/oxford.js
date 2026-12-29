import {dressCanopy,current} from './v2/season.js'
import {dressCollection} from './v2/collections.js'
import * as THREE from 'three'
import {standRecords} from './standRecords.js'
import {foliage,hedgeUv} from './v2/hedgeLeaves.js'
import {groundRange,heightAt} from './terrain.js'
import {clipSphere} from '../core/visible.js'
import {random,treeSeed} from './v2/random.js'
import {habits} from './v2/stand.js'
import {districtTree} from './v2/fieldTrees.js'
import {bark} from './v2/treeMaterials.js'
import {sprays,timber} from './v2/treeGeometry.js'

const V=THREE.Vector3,tau=Math.PI*2
const pick=(a,sample)=>a[Math.floor(sample()*a.length)]

// Register the bole immediately. Later buildings, paths and planting in
// the same workshop must see it before the stand competes for light.
function plant(s,stem,diameter=.051){
  if(diameter)s.block(stem.a,stem.b,stem.height*diameter,stem.height*diameter)
  districtTree(s,stem)
}

export function standard(s,x,z,height,species,{spread=1,diameter,tint}={}){
  const id=treeSeed(x,z)
  const width=2*height*habits[species].width*spread*(.92+.16*((id>>>8)&255)/255)
  plant(s,{a:x,b:z,height,species,seed:id,width,tint},diameter)
}

// Where only an outline survives, pair the inferred species with its
// growing space. Diameters are fractions of height before competition.
const mixed=[['beech',.61],['oak',.73],['birch',.47],['ash',.55],['elm',.46],['lime',.62]]
function deciduous(a,b,height,seed,rand,spreading){
  const [species,width]=mixed[Math.floor(rand()*(spreading?2:mixed.length))]
  return {a,b,height,species,seed,width:width*height*(spreading?1.26:1)*(.85+.28*rand())}
}
export function mixedTree(a,b,height,planting=0,conifer=false){
  const seed=treeSeed(a,b)^planting,rand=random(seed)
  if(conifer||rand()<.09)return {a,b,height,species:'pine',seed,width:height*(.32+.18*rand())}
  return deciduous(a,b,height,seed,rand,false)
}
export function tree(s,x,z,height,planting=0,conifer=false){
  plant(s,mixedTree(x,z,height,planting,conifer))
}
export function broadleaf(s,x,z,height,spreading=false){
  const id=treeSeed(x,z)
  plant(s,deciduous(x,z,height,id,random(id),spreading))
}
export function willow(s,x,z,height){
  standard(s,x,z,height,'pollard',{diameter:.117,spread:.86})
}
export function gardenTree(s,x,z,height,tint){
  const id=treeSeed(x,z),rand=random(id)
  const species=pick(height>7?['maple','lime','beech']:['maple','lime','orchard'],rand)
  plant(s,{a:x,b:z,height,species,seed:id,width:height*(.57+.17*rand()),tint})
}

const trunks=[0x746147,0x675d4c,0x65513e,0x5a503e,0x8a826b]
const greens=[0x70803c,0x859143,0x647d37,0x729437,0x9f9d49,0x5d793c,0x537235,0x758336]

// Low garden stools and cut hedges keep their own sections.
function openCrown(){
  const {limb,sweep,finish}=timber(),sample=random(287)
  const foot=new V(0,-.08,0),width=.49,low=.09
  const leaves=sprays(width,.36,add=>{
    const n=7
    for(let i=0;i<n;i++){
      const a=2.4*i,t=i/(n-1),r=width*(.74+.21*sample())*(1-t*t*.85)
      const start=foot
      const tip=new V(r*Math.cos(a),low+.15+(.67-low)*t+.061*sample(),r*Math.sin(a))
      const elbow=start.clone().lerp(tip,.53)
      elbow.x+=.056*Math.sin(a)
      elbow.y-=.057
      const heel=start.clone().lerp(elbow,.31)
      heel.y=.021
      sweep([start,heel,elbow],[.026,.019,.008],5)
      for(const k of [-1,1]){
        const end=tip.clone()
        end.x+=k*.064*Math.sin(a)
        end.z-=k*.064*Math.cos(a)
        end.y+=k*.042
        limb(elbow,end,.007,.002,3)
        // Short side shoots branch both ways from each cut stem.
        for(let j=0;j<4;j++){
          const turn=a+j*1.67+sample(),lean=.15+(j<2?1.16:2.14)*sample()
          const h=.22*(.72+.4*sample()),w=h*(.79+.41*sample())
          const p=elbow.clone().lerp(end,.32+.21*j)
          add(p.x,p.y,p.z,w,h,turn,lean,1.02+.36*sample())
        }
      }
    }
  })
  const {position:p,twigOffset:d,uv}=leaves.attributes
  for(let i=0;i<p.count;i++)hedgeUv(uv,i,p.getX(i)-d.getX(i),p.getY(i)-d.getY(i),p.getZ(i)-d.getZ(i))
  return {wood:finish(),leaves,material:foliage('mixed'),species:'mixed',stool:true}
}

let coppice
export function shrub(s,x,z,height,{diameter=0,level=false}={}){
  if(diameter)s.block(x,z,height*diameter,height*diameter)
  const rand=random(treeSeed(x,z)),w=height*(.85+.28*rand())
  const matrix=new THREE.Matrix4().compose(new V(x,0,z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler((rand()-.5)*.14,rand()*tau,(rand()-.5)*.1,'YXZ')),
    new V(w,height,w*(.83+.32*rand())))
  plantForm(s,x,z,height,coppice??=openCrown(),matrix,new THREE.Color(pick(trunks,rand)),
    new THREE.Color(pick(greens,rand)).multiplyScalar(.88+.24*rand()),level)
}

const patches=new WeakMap()
export function plantForm(s,x,z,height,form,matrix,wood,leaves,level=false){
  if(!patches.has(s))patches.set(s,new Map())
  const patchesForSite=patches.get(s)
  const size=form.patchSize??180
  const i=Math.floor(x/size),j=Math.floor(z/size),key=size+':'+i+':'+j+':'+Number(level)
  let patch=patchesForSite.get(key)
  if(!patch||patch.count===64){
    const lod=new THREE.LOD(),near=new THREE.Group(),far=new THREE.Group()
    lod.position.set((i+.5)*size,0,(j+.5)*size)
    near.position.copy(lod.position).negate()
    far.position.copy(near.position)
    lod.addLevel(near,0)
    lod.addLevel(far,form.farDistance??320,.08)
    s.add(lod)
    patch={near,far,meshes:new Map(),count:0}
    patchesForSite.set(key,patch)
  }
  patch.count++
  function add(group,geo,mat,tint){
    let mesh=patch.meshes.get(geo)
    if(!mesh||mesh.count===mesh.instanceMatrix.count){
      mesh=new THREE.InstancedMesh(geo,mat,group===patch.far?64:16)
      mesh.count=0
      mesh.name=mat.defines.CANOPY?'Tree crowns':'Trunks and boughs'
      mesh.userData.plant=true
      if(mat.defines.CANOPY&&form.species)mesh.userData.species=form.species
      if(level)mesh.userData.level=true
      if(form.stool)mesh.userData.maxRange=175
      mesh.castShadow=mesh.receiveShadow=true
      mesh.boundingSphere=new THREE.Sphere()
      patch.meshes.set(geo,mesh)
      group.add(mesh)
    }
    mesh.setMatrixAt(mesh.count,matrix)
    mesh.setColorAt(mesh.count++,tint)
    mesh.boundingSphere.union(new THREE.Sphere(new V(x,height*.5,z),height*.9+18))
  }
  add(patch.near,form.wood,form.bark??bark,wood)
  add(patch.near,form.leaves,form.material,leaves)
  // A hedge keeps its surveyed section at distance. Its entire line,
  // including openings, has one obstacle record per unbroken span.
  if(form.distant){
    add(patch.far,form.distant.wood,form.bark??bark,wood)
    add(patch.far,form.distant.leaves,form.farMaterial,leaves)
  }
}

// Shared by the whole-patch selection (including shadows) and the
// per-stem split. A road can approach a single tree or an entire copse.
export const treeRange=165,fieldHorizon=900

// Keep shadow casters and each patch's LOD switch intact. In the colour
// pass draw the surviving trees together by shape, material and survey frame.
export function visiblePlants(scene){
  const records=import.meta.webgpu&&standRecords()
  const streams=new Map(),sources=new WeakMap(),updated=new Set(),active=[]
  const switches=[],centre=new THREE.Vector3()
  const matrix=new THREE.Matrix4(),box=new THREE.Box3(),patch=new THREE.Box3()
  function register(source){
    if(!source.userData.plant&&!source.userData.field)return
    if(source.userData.collection)dressCollection(source,current)
    else dressCanopy(source,source.userData.species)
    // The tree builder reserves 16 or 64 slots per species in a stand.
    // Trim unused space before either the shadow or colour pass uploads it.
    if(source.userData.plant&&source.count<source.instanceMatrix.count){
      for(const attr of [source.instanceMatrix,source.instanceColor]){
        attr.array=attr.array.slice(0,source.count*attr.itemSize)
        attr.count=source.count
      }
    }
    // Keep a separate destination per shape. Neighbouring patches often
    // straddle the silhouette threshold even with a stationary camera.
    const {nearShape,horizonShape}=source.userData
    const middle=destination(source,source.geometry)
    const near=nearShape&&destination(source,nearShape)
    const far=horizonShape&&destination(source,horizonShape)
    sources.set(source,{near,middle,far,shape:source.geometry})
  }
  function destination(source,geometry){
    const key=geometry.id+':'+source.material.id+':'+source.matrixWorld.elements.join(',')
    let stream=streams.get(key)
    if(!stream){
      stream={key,geometry,members:0,capacity:0,order:[],first:Infinity,end:0}
      streams.set(key,stream)
    }
    // A field shape can occur more than 100,000 times across the valley.
    // Reserve space for the local stands and retain whole draws beyond it.
    stream.capacity=Math.min(8192,stream.capacity+source.count)
    stream.members++
    return stream
  }
  function remove(source){
    const pair=sources.get(source)
    if(!pair)return
    if(pair.start!==undefined)records.release(source,pair.start)
    sources.delete(source)
    for(const stream of [pair.near,pair.middle,pair.far]){
      if(!stream||--stream.members)continue
      streams.delete(stream.key)
      stream.mesh?.removeFromParent()
      stream.mesh?.dispose()
    }
  }
  scene.traverse(register)
  function allocate(source,{geometry,capacity}){
    const mesh=new THREE.InstancedMesh(geometry,source.material,records?0:capacity)
    if(records){
      mesh.stands=records.pool
      mesh.slots=new Uint32Array(8192)
    }
    mesh.name=source.name
    mesh.userData.level=source.userData.level
    mesh.visible=false
    mesh.count=0
    mesh.matrixAutoUpdate=false
    mesh.matrix.copy(source.matrixWorld)
    mesh.updateMatrixWorld(true)
    mesh.frustumCulled=false
    mesh.receiveShadow=true
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    mesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(3*capacity),3).setUsage(THREE.DynamicDrawUsage)
    scene.add(mesh)
    return mesh
  }
  // Flights can expose over 200,000 plant instances. Store their spheres,
  // height limits and occlusion revisions in one array per stand. The
  // 4 mm margin covers single-precision rounding at the grid limits.
  const groupSize=12,stride=7,groupStride=(groupSize+1)*stride
  const sphere=new THREE.Sphere()
  let nextPlant=0
  function store(data,k,box){
    box.getBoundingSphere(sphere)
    sphere.center.toArray(data,k)
    data[k+3]=sphere.radius+.004
    data[k+4]=box.min.y-.004
    data[k+5]=box.max.y+.004
  }
  function bounds(source){
    const {geometry}=source
    if(!geometry.boundingBox)geometry.computeBoundingBox()
    const shape=geometry.boundingBox.clone()
    // One set of per-instance clip tests survives a descent from the
    // skyline to the outermost twig and back, in either shadow or colour.
    for(const alternate of [source.userData.nearShape,source.userData.horizonShape,sources.get(source).shape]){
      if(!alternate||alternate===geometry)continue
      if(!alternate.boundingBox)alternate.computeBoundingBox()
      shape.union(alternate.boundingBox)
    }
    const {count}=source,base=nextPlant
    nextPlant+=count
    // Each group of up to twelve plants starts with its common bounds.
    const data=new Float32Array(stride*(count+Math.ceil(count/groupSize)))
    for(let first=0,k=0;first<count;first+=groupSize,k+=groupStride){
      patch.makeEmpty()
      for(let i=first;i<Math.min(first+groupSize,count);i++){
        source.getMatrixAt(i,matrix)
        matrix.premultiply(source.matrixWorld)
        box.copy(shape).applyMatrix4(matrix)
        if(!source.userData.level){
          const [low,high]=groundRange(box.getBoundingSphere(sphere))
          box.min.y+=low
          box.max.y+=high
        }
        patch.union(box)
        store(data,k+(i-first+1)*stride,box)
      }
      store(data,k,patch)
    }
    return {base,data}
  }
  function clip(data,k,view,edges,walls,eye){
    sphere.center.fromArray(data,k)
    sphere.radius=data[k+3]
    if(edges)edges=clipSphere(view,sphere,edges)
    if(edges<0||!walls)return edges
    sphere.horizon=data[k+6]
    const hidden=walls.hidden(eye,sphere,data[k+4],data[k+5])
    data[k+6]=sphere.horizon
    return hidden?-1:edges
  }
  // Only revisit stands whose LOD switch intersects the cached camera
  // movement. Let Three apply the same hysteresis as in lod.update().
  function covers(eye,zoom){
    for(const lod of switches){
      const d=eye.distanceTo(centre.setFromMatrixPosition(lod.matrixWorld))
      if(!lod.getObjectForDistance(d/zoom).visible)return false
    }
    return true
  }
  function prepare(stream,source,pair){
    // Later districts can extend a stand already on screen. Keep one
    // draw per survey frame, growing only when the visible trees need it.
    const mesh=stream.mesh??=allocate(source,stream)
    if(records)pair.start??=records.reserve(source)
    else if(mesh.count+source.count>mesh.instanceMatrix.count){
      const capacity=Math.min(stream.capacity,Math.max(mesh.count+source.count,mesh.instanceMatrix.count*2))
      mesh.dispose()
      for(const key of ['instanceMatrix','instanceColor']){
        const {array,itemSize}=mesh[key]
        const data=new Float32Array(capacity*itemSize)
        data.set(array)
        mesh[key]=new THREE.InstancedBufferAttribute(data,itemSize).setUsage(THREE.DynamicDrawUsage)
      }
    }
    return mesh
  }
  function room(stream,count){
    return count+(stream.mesh?.count??0)<=stream.capacity
  }
  function add(item,camera,view,walls,radius,eye,landScale){
    const source=item.mesh,pair=sources.get(source)
    // A bare tree needs only its wood. Avoid reserving native slots or
    // streaming a whole winter crown just to reject every fragment.
    if(source.userData.field&&(!source.material.visible||source.material.alphaTest>1)){
      source.visible=false
      return
    }
    const {near,middle,far}=pair
    const primary=source.geometry===source.userData.horizonShape?far:
      source.geometry===source.userData.nearShape?near:middle
    if(primary.capacity===1)return
    if(!room(primary,source.count)){
      // An overflowing draw stays on its source mesh. Never send every
      // section of a wide field cell through the close profile at once.
      if(primary===near)source.geometry=pair.shape
      return
    }
    // A long hedgerow can cross both boundaries in the same draw. Cull
    // on the union of all shapes, then use the planted origin shared by
    // timber and leaf meshes to select each pair's resolution together.
    let split=false,close2=0,distant2=Infinity
    if(near&&primary!==far&&source.count>1){
      const limit=eye.distanceTo(item.sphere.center)+item.sphere.radius
      const close=(source.userData.nearRange??treeRange)/landScale,distant=fieldHorizon/landScale
      if(primary===near&&limit>=close){
        if(!room(middle,source.count)){
          source.geometry=pair.shape
          return
        }
        close2=close*close
        split=true
      }
      if(far&&limit>=distant&&room(far,source.count)){
        distant2=distant*distant
        split=true
      }
    }
    source.visible=false
    if(source.userData.plant){
      const group=source.parent,lod=group.parent
      if(!updated.has(lod)){
        lod.update(camera)
        updated.add(lod)
        if(radius){
          const d=eye.distanceTo(centre.setFromMatrixPosition(lod.matrixWorld))
          if(lod.getObjectForDistance((d-radius)/camera.zoom)!==lod.getObjectForDistance((d+radius)/camera.zoom))
            switches.push(lod)
        }
      }
      if(!group.visible)return
    }
    if(!split&&!item.edges&&!walls){
      const stream=primary,mesh=prepare(stream,source,pair)
      const j=mesh.count
      if(!j)active.push(stream)
      mesh.count+=source.count
      if(records){
        for(let i=0;i<source.count;i++)mesh.slots[j+i]=pair.start+i
        return
      }
      // Every source has one fixed instance count. Remember intact runs
      // so an orbit can retain a whole stand without a CPU or GPU copy.
      if(stream.order[j]===-source.id)return
      stream.order.fill(null,j+1,mesh.count)
      stream.order[j]=-source.id
      stream.first=Math.min(stream.first,j)
      stream.end=mesh.count
      mesh.instanceMatrix.array.set(source.instanceMatrix.array.subarray(0,source.count*16),j*16)
      mesh.instanceColor.array.set(source.instanceColor.array.subarray(0,source.count*3),j*3)
      return
    }
    // Reserve one set of native slots regardless of how the patch is
    // divided. The WebGL streams grow independently as tiles arrive.
    prepare(primary,source,pair)
    if(split){
      if(primary!==middle)prepare(middle,source,pair)
      if(distant2<Infinity)prepare(far,source,pair)
    }
    const {base,data}=item.plants??=bounds(source)
    for(let first=0,k=0;first<source.count;first+=groupSize,k+=groupStride){
      const edges=clip(data,k,view,item.edges,walls,eye)
      if(edges<0)continue
      const end=Math.min(first+groupSize,source.count)
      for(let i=first;i<end;i++){
        if((edges||walls)&&clip(data,k+(i-first+1)*stride,view,edges,walls,eye)<0)continue
        let stream=primary
        if(split){
          centre.fromArray(source.instanceMatrix.array,16*i+12).applyMatrix4(source.matrixWorld)
          // District trees are planted relative to the terrain. A stand
          // high on a hill still needs its close branches at road level.
          if(!source.userData.level)centre.y+=heightAt(centre.x,centre.z)
          const d=centre.distanceToSquared(eye)
          stream=d>=distant2?far:d<close2?near:middle
        }
        const mesh=stream.mesh
        const plant=base+i
        const j=mesh.count++
        if(!j)active.push(stream)
        if(records){mesh.slots[j]=pair.start+i;continue}
        if(stream.order[j]===plant)continue
        stream.order[j]=plant
        stream.first=Math.min(stream.first,j)
        stream.end=j+1
        const matrices=source.instanceMatrix.array,colors=source.instanceColor.array
        for(let k=0;k<16;k++)mesh.instanceMatrix.array[j*16+k]=matrices[i*16+k]
        for(let k=0;k<3;k++)mesh.instanceColor.array[j*3+k]=colors[i*3+k]
      }
    }
  }
  function clear(){
    updated.clear()
    switches.length=0
    for(const stream of active){
      stream.first=Infinity
      stream.end=0
      stream.mesh.visible=false
      stream.mesh.count=0
    }
    active.length=0
  }
  function finish(){
    for(const stream of active){
      const {mesh,first,end}=stream
      mesh.visible=true
      if(!end)continue
      for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
        attr.clearUpdateRanges()
        attr.addUpdateRange(first*attr.itemSize,(end-first)*attr.itemSize)
        attr.needsUpdate=true
      }
      stream.first=Infinity
      stream.end=0
    }
  }
  return {add,clear,finish,covers,register,remove}
}
