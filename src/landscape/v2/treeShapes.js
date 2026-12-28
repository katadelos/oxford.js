import * as T from 'three'
import {habits} from './stand.js'
import {random} from './random.js'
import {timber,sprays} from './treeGeometry.js'

const tau=2*Math.PI
export const pendant=(species,seed)=>species==='pollard'||species==='willow'&&seed>=2728

// Keep the fitted centre line and radius of each ring. A grove retains
// its cut heads, displaced forks and buried roots without sending the
// vertices, normals, colours and triangle indices of every bark segment.
export function treeWood(height,species){
  const points=[]
  function branch(path,radii,sides){
    points.push(path.length,sides)
    for(let i=0;i<path.length;i++){
      const {x,y,z}=path[i]
      points.push(x,y,z,radii[i])
    }
  }
  function finish(){
    return treeShape({kind:'wood',height,species},new Float64Array(points))
  }
  return {branch,finish}
}

function wood({height,species},points){
  const {sweep,limb,finish}=timber()
  for(let i=0;i<points.length;){
    const count=points[i++],sides=points[i++],path=[],radii=[]
    for(let j=0;j<count;j++){
      path.push(new T.Vector3().fromArray(points,i))
      radii.push(points[i+3])
      i+=4
    }
    if(species&&count===2)limb(path[0],path[1],radii[0],radii[1],sides)
    else sweep(path,radii,sides)
  }
  const shape=finish().scale(1/height,1/height,1/height)
  // Close specimens use a single bark paint. The field tiers carry
  // individual shading around the bole as a vertex colour.
  if(species){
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
  }
  return shape
}

function fieldCrown({species,seed,tier},points){
  const h=habits[species]
  const rods=pendant(species,seed),stool=h.low<.1
  // The envelope is taken from all the buds, including isolated tips.
  // Two crossed fans at full radius widen it again at each change of
  // scale. Fold them in towards the group, most on wide, dense trees.
  const spread=1.15-.26*h.width-.17*h.shade-(stool?.12:0)
  return sprays(h.width,(1+h.low)*.5,add=>{
    for(let j=0,i=0;j<points.length;j+=6,i++){
      const x=points[j],y=points[j+1],z=points[j+2],r=points[j+3],t=points[j+4],tone=points[j+5]
      const a=i*2.4+seed
      if(tier===0){
        // Keep isolated outer sprays small. A distant outlying twig
        // must not stretch one fan across the gap between two boughs.
        const size=(stool?.99:.84)+.31*(h.shade-.6)
        const w=Math.min(.075,r*size),l=Math.min(.077,t*size)
        // Keep the two ends of a spreading fork distinct in silhouette.
        // They shade one another below and turn independently above.
        if(rods){
          // Thin pendulous sprays follow the old poles to their ends.
          add(x,y,z,w*.64,l*1.07,a,.42*Math.sin(a),tone)
          if(i%3!==0)add(x,y,z,w*.68,l*1.04,a+1.57,.58*Math.cos(a),tone*.95)
        }else if(w>.062||l>.064){
          const u=.39*w*Math.cos(a),v=.39*w*Math.sin(a)
          add(x-u,y-l*.13,z-v,w*.79,l*.81,a-.42,.97*Math.sin(a),tone*.93)
          add(x+u,y+l*.15,z+v,w*.76,l*.85,a+.74,1.18*Math.cos(a),tone*1.04)
        }else{
          add(x,y,z,w,l,a,1.22*Math.sin(a),tone)
          if(i%3===0)add(x,y,z,w*.91,l*.93,a+1.57,1.13*Math.cos(a),tone)
        }
      }else{
        const w=r*spread,l=t*spread
        const lean=rods?.52:.85
        add(x,y,z,w,l,a,.44*Math.sin(a),tone*.96)
        add(x,y,z,w,.5*(w+l),a+1.57,lean+.38*Math.cos(a),tone*1.04)
      }
    }
  },tier===0,true)
}

// Each pair shares a growing point. Keep the hanging rods tight while
// the fans along a cedar branch spread nearly level, one above another.
function clusterCrown({species,seed,radius},clusters){
  const h=habits[species],rand=random(seed)
  const rods=pendant(species,seed)
  const shelf=species==='cedar'||species==='pine'
  const fine=species==='birch'||species==='ash'
  const leaves=sprays(h.width,(1+h.low)/2,add=>{
    for(let j=0;j<clusters.length;j+=5){
      const r=radius*Math.min(1.28,.76+.14*Math.sqrt(clusters[j+4]))*(.85+.27*rand())
      const a=rand()*tau
      for(let i=0;i<2;i++){
        const tilt=shelf?1.16+.63*rand():(rand()-.5)*(rods?.67:fine?2.13:1.62)
        const width=rods?.65:fine?.86:shelf?1.12:1
        const rise=rods?1.47:fine?1.07:1
        add(clusters[j],clusters[j+1],clusters[j+2],width*r,rise*r,a+i*1.57,tilt,clusters[j+3])
      }
    }
  },radius<.04,true)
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
    case 'field':shape=fieldCrown(form,points);break
    case 'stand':shape=clusterCrown(form,points);break
    default:throw Error('Unknown tree shape '+form.kind)
  }
  if(import.meta.worldCompiler)shape.userData.treeShape={form,points}
  return shape
}
