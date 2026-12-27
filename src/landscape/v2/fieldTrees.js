import {treeForm} from './treeForms.js'
import * as T from 'three'
import {competeFields,growthVariant,habits} from './stand.js'
import {evergreen} from './season.js'
import {specimen} from './specimen.js'
import {fieldSpray} from './leaves.js'
import {bark as trunkMaterial,canopyMaterial,timber,sprays} from './treeGeometry.js'
import {heightAt} from '../terrain.js'
import {world,angle as rotation} from '../../survey/southRoads.js'
import {recordTrees} from './groundRegion.js'

// The city visibility pass splits cells at the planted origins.
// Keep the main forks when leaves fall, even in the skyline. Foliage at
// each step is a coarser partition of exactly the same terminal shoots.
const profiles=[
  {axes:82,stem:12,rings:14,depth:9},
  {axes:9,stem:5,rings:4,depth:5},
  {axes:4,stem:3,rings:1,depth:3}
]

function branches(axes,height,species){
  // Score the length of wood presented to the eye, including an old
  // cut head even when its new leaders carry almost all of the leaves.
  const scored=axes.map(({path,radii})=>{
    const first=path[0],tip=path.at(-1)
    const stem=first.y<=0&&tip.y>0
    const root=tip.y<=0
    const length=first.distanceTo(tip)
    // Keep a high leader in the winter skyline, even on a wide oak.
    const lift=T.MathUtils.smoothstep(tip.y,.64*height,.92*height)
    const weight=radii[0]*Math.max(.07*height,length)*(1+lift*2)
    return {path,radii,stem,root,weight,length}
  }).sort((a,b)=>b.stem-a.stem||b.weight-a.weight)
  // A vigorous replacement rod can outscore the short old spur that
  // bears it. Draw its parent first, right back to the split scaffold.
  const bearer=new Map(),ordered=new Set(),ranked=[]
  // Curve samples can recreate the junction as a new point.
  const key=p=>Math.round(p.x*1000)+65536*Math.round(p.y*1000)+4294967296*Math.round(p.z*1000)
  for(const axis of scored)for(let i=1;i<axis.path.length;i++)bearer.set(key(axis.path[i]),axis)
  function keep(axis){
    if(!axis||ordered.has(axis))return
    ordered.add(axis)
    keep(bearer.get(key(axis.path[0])))
    ranked.push(axis)
  }
  for(const axis of scored)keep(axis)
  return profiles.map(({axes:limit,stem,rings},tier)=>{
    const {sweep,limb,finish}=timber(),lines=[]
    const joint=new T.Vector3(),test=new T.Vector3()
    let count=0
    for(const axis of ranked){
      if(count===limit)break
      const {path,radii,root}=axis
      if(tier&&root)continue
      const heavy=radii[0]>.009*height
      const sides=axis.stem?stem:tier?3:heavy?5:3
      const bends=Math.ceil(Math.min(8,2+12*axis.length/height))
      const segments=Math.min(path.length-1,axis.stem?rings:tier===2?1:tier===1?2:root?5:bends)
      const p=[],r=[]
      for(let i=0;i<=segments;i++){
        // On a long root retain the tight turn down the flare before
        // sampling the shallow run across the bank more sparingly.
        const t=i/segments
        const j=Math.round((root&&path.length>7?t**1.55:t)*(path.length-1))
        p.push(path[j].clone())
        r.push(radii[j])
        if(root)p[i].y-=.029*height*t*t
      }
      if(axis.stem){
        // Bury the flare on a sloping verge. Keep the stem above it
        // upright even when the bank falls steeply to the water.
        p[0].y=Math.min(p[0].y,-height*.053)
      }else{
        // Sampling a sinuous bough removes the exact attachment point
        // of many laterals. Seat each on the retained wood in this tier.
        let best=Infinity
        for(const line of lines){
          line.closestPointToPoint(p[0],true,test)
          const d=test.distanceToSquared(p[0])
          if(d<best){best=d;joint.copy(test)}
        }
        if(best>(height*(tier?.21:.077))**2)continue
        // Ease the offset out over the shoulder instead of leaving a
        // sharp kink where a young lateral springs from the older wood.
        joint.sub(p[0])
        for(let j=0;j<segments;j++)p[j].addScaledVector(joint,(1-j/segments)**3)
      }
      if(p[0].distanceToSquared(p[1])<1e-10)continue
      for(let j=1;j<p.length;j++)lines.push(new T.Line3(p[j-1],p[j]))
      if(segments===1)limb(p[0],p[1],r[0],r[1],sides)
      else sweep(p,r,sides)
      count++
    }
    const shape=finish().scale(1/height,1/height,1/height)
    const {position,uv}=shape.attributes,colors=[]
    const silver=species==='birch',smooth=species==='beech'
    for(let i=0;i<position.count;i++){
      const h=position.getY(i),a=uv.getX(i)*Math.PI*2
      const foot=1-T.MathUtils.smoothstep(h,0,silver?.19:.085)
      const shade=.99+(smooth?.04:.14)*Math.cos(5*a+h*12)
      const stain=foot*(silver?.67:.35)*(.92+.36*Math.cos(3*a+h*22))
      const tone=Math.max(.09,shade-stain)
      colors.push(tone,tone+.17*stain,tone)
    }
    shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    return shape
  })
}

// Divide the cloud along the widest axis. The near tier can keep the
// air between the two halves of an old fruit tree, the skyline the
// unequal heights of its arms. Pair a vertical fan with an inclined one
// so the spread survives sightlines from the river and from above.
function canopy(tree,species,seed){
  const h=habits[species],buds=[]
  let blade
  for(const m of tree.children)if(m.isInstancedMesh){
    blade=m.material.map
    const poses=m.instanceMatrix.array
    for(let i=0;i<m.count;i++){
      const j=i*16
      buds.push({x:poses[j+12]+.12*poses[j+4],y:poses[j+13]+.12*poses[j+5],
        z:poses[j+14]+.12*poses[j+6],tone:m.instanceColor.getY(i)})
    }
  }
  const all=new T.Box3().setFromPoints(buds)
  const height=all.max.y,span=all.getSize(new T.Vector3())
  const width=(span.x+span.z)/(2*height)
  const clusters=profiles.map(()=>[])
  function divide(shoots,depth){
    const {min,max}=new T.Box3().setFromPoints(shoots)
    const x=max.x-min.x,y=max.y-min.y,z=max.z-min.z
    const last=depth===profiles[0].depth||shoots.length<2
    for(let i=0;i<profiles.length;i++){
      if(depth!==profiles[i].depth&&!(last&&depth<profiles[i].depth))continue
      const centre=new T.Vector3()
      let tone=0
      for(const p of shoots){centre.add(p);tone+=p.tone}
      centre.multiplyScalar(1/(shoots.length*height))
      const across=(x+z)*.5/height,rise=y/height
      const r=.017+.62*across+.12*rise,t=.017+.19*across+.57*rise
      clusters[i].push({centre,r,t,tone:Math.min(1.19,.54+1.63*tone/shoots.length)})
    }
    if(last)return
    const axis=x>y&&x>z?'x':y>z?'y':'z',cut=(min[axis]+max[axis])*.5
    const left=[],right=[]
    for(const p of shoots)(p[axis]<cut?left:right).push(p)
    if(left.length)divide(left,depth+1)
    if(right.length)divide(right,depth+1)
  }
  divide(buds,0)
  const shapes=clusters.map((groups,tier)=>sprays(h.width,(1+h.low)*.5,add=>{
    for(const [i,{centre:{x,y,z},r,t,tone}] of groups.entries()){
      const a=i*2.4+seed
      if(tier===0){
        // Keep isolated outer sprays small. A distant outlying twig
        // must not stretch one fan across the gap between two boughs.
        const size=.84+.31*(h.shade-.6)
        const w=Math.min(.082,r*size),l=Math.min(.086,t*size)
        add(x,y,z,w,l,a,1.32*Math.sin(a),tone)
        if(i%3===0)add(x,y,z,w,l,a+1.57,1.25*Math.cos(a),tone)
      }else{
        add(x,y,z,r,t,a,.38*Math.sin(a),tone)
        add(x,y,z,r,.5*(r+t),a+1.57,1.08+.35*Math.cos(a),tone)
      }
    }
  },false))
  const map=paints.has(species)?null:fieldSpray(blade,1904+species.length,species)
  return {shapes,map,height,width}
}

const forms=new Map(),paints=new Map()
const bark=trunkMaterial.clone()
bark.vertexColors=true

function formFor(stem,slot){
  const {species}=stem,variant=growthVariant(stem,slot),key=species+variant
  if(!forms.has(key)){
    const formSeed=1897+277*variant
    // The first variant of a species supplies the shared spray image.
    const first=!paints.has(species)
    const id='field/'+species+'/'+formSeed+(first?'/spray':'')
    const {height,width,shapes,map}=treeForm(id,()=>{
      const tree=specimen(species,formSeed,new T.Texture(),true)
      const leaves=canopy(tree,species,formSeed)
      const axes=tree.children.flatMap(m=>m.axes??[])
      return {...leaves,shapes:[...leaves.shapes,...branches(axes,leaves.height,species)]}
    })
    if(first){
      const green=evergreen(species)
      paints.set(species,canopyMaterial(map,!green,green?.2:.31))
    }
    const leaves={height,width,shapes:shapes.slice(0,3),material:paints.get(species)}
    const wood=shapes.slice(3)
    const box=new T.Box3()
    for(const g of shapes){
      g.computeBoundingBox()
      box.union(g.boundingBox)
    }
    forms.set(key,{species,leaves,wood,box})
  }
  return forms.get(key)
}

function batch(scene,{species,leaves,wood,box},stems,frame){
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
