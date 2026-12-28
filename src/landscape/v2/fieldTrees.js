import {fieldForm} from './fieldForm.js'
import * as T from 'three'
import {competeFields,growthVariant,habits} from './stand.js'
import {evergreen} from './season.js'
import {fieldBark,canopyMaterial} from './treeMaterials.js'
import {heightAt} from '../terrain.js'
import {world,grid,angle as rotation} from '../../survey/southRoads.js'
import {recordTrees} from './groundRegion.js'

const forms=new Map(),paints=new Map()

function formFor(stem,slot){
  const {species}=stem,variant=growthVariant(stem,slot),key=species+variant
  if(!forms.has(key)){
    const formSeed=1897+277*variant
    const first=!paints.has(species)
    const {height,width,shapes,map}=fieldForm(species,formSeed,first)
    if(first){
      const green=evergreen(species)
      const bark=new T.MeshLambertMaterial({map:fieldBark(species),vertexColors:true})
      bark.defines={TREE:1}
      paints.set(species,{bark,foliage:canopyMaterial(map,!green,green?.2:.31)})
    }
    const {bark,foliage}=paints.get(species)
    const leaves={height,width,shapes:shapes.slice(0,3),material:foliage}
    const wood=shapes.slice(3)
    const box=new T.Box3()
    for(const g of shapes){
      g.computeBoundingBox()
      box.union(g.boundingBox)
    }
    forms.set(key,{species,leaves,wood,bark,box})
  }
  return forms.get(key)
}

function batch(scene,{species,leaves,wood,bark,box},stems,frame){
  const count=stems.length,h=habits[species]
  const worldSpace=frame==='world',local=frame==='local'
  const branch=new T.InstancedMesh(wood[1],bark,count)
  const crown=new T.InstancedMesh(leaves.shapes[1],leaves.material,0)
  crown.instanceMatrix=branch.instanceMatrix
  crown.count=count
  const pose=new T.Object3D(),tone=new T.Color(),bounds=new T.Box3(),part=new T.Box3()
  for(let i=0;i<count;i++){
    const {a,b,height,width,angle,lean,aspect,light,seed,tint}=stems[i]
    const scale=width/leaves.width
    if(local)pose.position.set(a,0,b)
    else{
      const [x,z]=world(a,b)
      pose.position.set(worldSpace?x:a,heightAt(x,z),worldSpace?z:b)
    }
    pose.rotation.set(0,-angle-(worldSpace?rotation:0),-lean,'YXZ')
    pose.scale.set(scale,height,scale*aspect)
    pose.updateMatrix()
    branch.setMatrixAt(i,pose.matrix)
    branch.setColorAt(i,tone.setHex(h.bark).multiplyScalar(.83+.28*((seed>>>8)&255)/255))
    crown.setColorAt(i,tone.set(tint??h.tint).multiplyScalar(.59+.32*light+.27*(seed&255)/255))
    bounds.union(part.copy(box).applyMatrix4(pose.matrix))
  }
  const sphere=bounds.getBoundingSphere(new T.Sphere())
  sphere.radius+=.005
  function add(mesh,shapes){
    mesh.userData={level:!local,field:true,levels:[{range:2700,count}],
      nearShape:shapes[0],horizonShape:shapes[2]}
    if(mesh===crown)mesh.userData.species=species
    mesh.boundingSphere=sphere
    mesh.castShadow=mesh.receiveShadow=true
    scene.add(mesh)
  }
  add(branch,wood)
  add(crown,leaves.shapes)
  // A district can be built directly in the High Street frame, inside
  // a rotated survey group, or in a garden turned within that group.
  // Read the final horizontal transform once. Elevated terraces have
  // their own soil, and must not shed leaves on the ground below them.
  if(local&&!branch.userData.level){
    branch.updateWorldMatrix(true,false)
    const m=branch.matrixWorld.elements,turn=Math.atan2(m[2],m[0])-rotation
    recordTrees(stems.map(t=>{
      const [a,b]=grid(m[0]*t.a+m[8]*t.b+m[12],m[2]*t.a+m[10]*t.b+m[14])
      return {...t,a,b,angle:t.angle+turn}
    }))
  }
}

// A whole enclosure can have only two or three oaks. Keep those in
// one stream source. Subdivide a dense copse along its long axis so a
// nearby corner cannot bring a whole wood into its finest tier.
function plot(scene,form,stems,frame){
  if(stems.length>96){
    let west=Infinity,north=Infinity,east=-Infinity,south=-Infinity
    for(const {a,b} of stems){
      west=Math.min(west,a);east=Math.max(east,a)
      north=Math.min(north,b);south=Math.max(south,b)
    }
    if(Math.max(east-west,south-north)>160){
      const axis=east-west>south-north?'a':'b',mid=stems.length>>1
      stems.sort((p,q)=>p[axis]-q[axis])
      plot(scene,form,stems.slice(0,mid),frame)
      plot(scene,form,stems.slice(mid),frame)
      return
    }
  }
  batch(scene,form,stems,frame)
}

function draw(scene,stand,frame){
  const size=frame==='local'?180:960
  const plots=new Map()
  for(const stem of stand){
    const key=Math.floor(stem.a/size)+4096*Math.floor(stem.b/size)
    let cell=plots.get(key)
    if(!cell)plots.set(key,cell=new Map())
    // Vary the forks along district avenues. Keep established field forms.
    const form=formFor(stem,frame==='local'?(stem.seed>>>12)&1:0)
    let group=cell.get(form)
    if(!group)cell.set(form,group=[])
    group.push(stem)
  }
  for(const cell of plots.values())for(const [form,stems] of cell)
    plot(scene,form,stems,frame)
}

// Survey positions remain east/south even for a world-space scene.
// Neighbours shade the edge of a field cell without being planted a
// second time. District workshops already carry the High Street rotation.
export function fieldTrees(scene,records,neighbours=[],{worldSpace=true}={}){
  const stand=competeFields(records,neighbours)
  recordTrees(stand)
  draw(scene,stand,worldSpace?'world':'survey')
  return stand
}

// A caller may be on the ground, in a rotated yard or on a raised lawn.
// Compete in that frame, then let its workshop apply the transform and
// elevation once. Local ordinates must never enter the survey soil atlas.
const workshops=new WeakMap()
export function districtTree(scene,stem){
  let trees=workshops.get(scene)
  if(!trees){
    workshops.set(scene,trees=[])
    scene.beforeBatch(()=>{
      workshops.delete(scene)
      draw(scene,competeFields(trees),'local')
    })
  }
  trees.push(stem)
}
