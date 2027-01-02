import * as T from 'three'
import {habits} from './stand.js'
import {random} from './random.js'
import {evergreenPart} from './ashmoleanEvergreen.js'
import {timber,sprays} from './treeGeometry.js'

export const pendant=(species,seed)=>species==='pollard'||species==='willow'&&seed>=2728

// Keep the fitted centre line and radius of each ring. A grove retains
// its cut heads, displaced forks and buried roots without sending the
// vertices, normals, colours and triangle indices of every bark segment.
export function treeWood(height,species){
  const points=[]
  function branch(path,radii,sides){
    points.push(path.length,sides)
    // One reduced stand can face either way on the bank. Turn the long
    // roots down with their run, leaving the shoulder visible on level
    // soil. The close tree follows the local earth surface instead.
    const root=path.at(-1).y<=0
    const shoulder=.81*height*habits[species].diameter
    for(let i=0;i<path.length;i++){
      const {x,y,z}=path[i]
      const drop=root?Math.max(.022*height*(i/(path.length-1))**2,
        .53*(Math.hypot(x,z)-shoulder)):0
      points.push(x,y-drop,z,radii[i])
    }
  }
  function finish(){
    return treeShape({kind:'wood',height,species},new Float64Array(points))
  }
  return {branch,finish}
}

function wood({height,species},points){
  const {sweep,limb,finish}=timber(true)
  for(let i=0;i<points.length;){
    const count=points[i++],sides=points[i++],path=[],radii=[]
    for(let j=0;j<count;j++){
      path.push(new T.Vector3().fromArray(points,i))
      radii.push(points[i+3])
      i+=4
    }
    if(count===2)limb(path[0],path[1],radii[0],radii[1],sides)
    else sweep(path,radii,sides)
  }
  const shape=finish().scale(1/height,1/height,1/height)
  // Keep the dark plates at the foot of a silver birch through the
  // change of tier. The grain follows each limb independently.
  const {position,normal}=shape.attributes,colors=[]
  const silver=species==='birch'
  for(let i=0;i<position.count;i++){
    const h=position.getY(i),a=Math.atan2(normal.getZ(i),normal.getX(i))
    const foot=1-T.MathUtils.smoothstep(h,0,silver?.19:.085)
    const stain=foot*(silver?.67:.35)*(.92+.36*Math.cos(3*a+h*22))
    const tone=1-stain
    colors.push(tone,tone+.17*stain,tone)
  }
  shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  return shape
}

// Pair of unequal branches, one continuing the leader, the other
// starting below its shoulder. Both turn outwards from the crown. Keep
// a strong ascending spray in ash, shallow tables in cedar and beech,
// and the long, lowered tips on a waterside pollard.
function crown(species,seed,detailed,pairs,groups,field=false){
  const h=habits[species],rand=random(seed)
  const rods=pendant(species,seed),silver=species==='birch'
  const shelf=species==='cedar'||species==='beech'
  const ascending=species==='ash'||species==='poplar'
  // A field fork carries a volume of twigs. Lift the side shoot into
  // the gap above the branch, otherwise both appear edge-on from the
  // path. Keep the lower tiers of beech and the hanging rods distinct.
  const lift=field&&!rods&&!silver&&species!=='cedar'
  return sprays(h.width,(1+h.low)*.5,add=>{
    groups((x,y,z,w,l,tone)=>{
      const level=(y-h.low)/(1-h.low)
      const turn=Math.atan2(z,x)+Math.PI*.5+(rand()-.5)*1.34
      const side=rand()<.5?1:-1
      const habit=rods?2.61+rand()*.45:silver?1.09+rand()*1.49:
        shelf?1.25+.51*rand():(ascending?.96:1.34)-.7*level+.58*rand()
      const pose=lift?habit-(ascending?.08:.31):habit
      // The centres come from clusters of terminal shoots. Step back
      // down the leader to put the heel of the spray against the wood.
      const above=Math.cos(pose),reach=Math.sin(pose)
      const joint={x:x-.68*l*Math.sin(turn)*reach,y:y-(lift?1.05:.79)*l*above,z:z+.68*l*Math.cos(turn)*reach}
      const tile=Math.floor(rand()*4)
      for(let k=0;k<2;k++){
        const axis=turn-.17*side
        const angle=k?turn+side*(.85+.97*rand()):axis
        const tilt=!k?pose:lift?.58*pose+.76*(rand()-.5):
          pose+(rods?-.46:shelf?-.62:.37)+.5*(rand()-.5)
        const size=k?.69+.31*rand():1.07
        const length=l*size,along=length*Math.sin(tilt)
        const depth=length*Math.cos(tilt)
        const shoulder=k?.31*l:0
        const root=k?{x:joint.x+shoulder*Math.sin(axis)*reach,
          y:joint.y+shoulder*above,z:joint.z-shoulder*Math.cos(axis)*reach}:joint
        add(root.x+along*Math.sin(angle),root.y+depth,root.z-along*Math.cos(angle),
          w*size,length,angle,tilt,tone*(k?.91:1.04),root,(tile+3*k)%4,k)
      }
    })
  },detailed,pairs)
}

function fieldCrown({species,seed,tier},points){
  const h=habits[species],rods=pendant(species,seed),stool=h.low<.1
  const spread=1.1-.26*h.width-.17*h.shade-(stool?.09:0)
  return crown(species,seed,tier===0,points.length/6,add=>{
    for(let j=0;j<points.length;j+=6){
      const r=points[j+3],t=points[j+4]
      const width=tier?r*spread:Math.min(.07,r*((stool?.94:.82)+.29*(h.shade-.6)))
      const rise=tier?(r+t)*.45*spread:Math.min(.074,t*(stool?.96:.82))
      add(points[j],points[j+1],points[j+2],width*(rods?.69:1),rise*(rods?1.17:1),points[j+5])
    }
  },true)
}

function clusterCrown({species,seed,radius},clusters){
  const h=habits[species],rods=pendant(species,seed)
  const shelf=species==='cedar'||species==='pine'
  const fine=species==='birch'||species==='ash'
  const leaves=crown(species,seed,radius<.04,clusters.length/5,add=>{
    for(let j=0;j<clusters.length;j+=5){
      const r=radius*Math.min(1.3,.74+.16*Math.sqrt(clusters[j+4]))
      const width=rods?.68:fine?.91:shelf?1.12:1
      const rise=rods?1.41:fine?1.06:1
      add(clusters[j],clusters[j+1],clusters[j+2],width*r,rise*r,clusters[j+3])
    }
  })
  const color=leaves.attributes.color,base=new T.Color(h.tint)
  if(species==='ash'&&seed>2174)base.setHex(0x618638)
  for(let i=0;i<color.count;i++)color.setXYZ(i,base.r*color.getX(i),base.g*color.getY(i),base.b*color.getZ(i))
  return leaves
}

// The compiler and the street viewer expand the same local controls.
// Sharing a form never repeats growth, competition or terrain sampling.
export function treeShape(form,points){
  let shape
  switch(form.kind){
    case 'wood':shape=wood(form,points);break
    case 'ashmolean':shape=evergreenPart(form);break
    case 'field':shape=fieldCrown(form,points);break
    case 'stand':shape=clusterCrown(form,points);break
    default:throw Error('Unknown tree shape '+form.kind)
  }
  if(import.meta.worldCompiler)shape.userData.treeShape={form,points}
  return shape
}
