import * as T from 'three'
import {compete,habits} from './stand.js'
import {evergreen} from './season.js'
import {timber,sprays} from '../trees.js'
import {heightAt} from '../terrain.js'
import {world,angle as rotation} from '../../survey/southRoads.js'
import {specimen} from './specimen.js'
import {random} from './wood.js'

const tau=2*Math.PI
export {compete}

// Project the same leaf blades used within reach into small groups for
// middle distance. Each cluster is positioned on actual terminal shoots.
function clusterMap(blade,seed,species){
  const rand=random(seed),canvas=document.createElement('canvas')
  canvas.width=canvas.height=192
  const g=canvas.getContext('2d')
  const narrow=species==='pollard'||species==='willow'
  const needles=species==='pine'||species==='yew'
  for(let i=0;i<9;i++){
    g.save()
    g.translate(96+rand()*15-7.5,96+rand()*15-7.5)
    g.rotate(2.4*i+.36*rand())
    const l=39+rand()*30
    g.beginPath();g.moveTo(0,0);g.lineTo(0,l);g.strokeStyle='white';g.lineWidth=1.35;g.stroke()
    for(let k=0;k<11;k++){
      g.save()
      g.translate(0,l*(.06+.94*k/12))
      g.rotate((.41+rand())*(k%2?1:-1))
      const h=14+rand()*14,w=h*(narrow?.34:needles?.87:.71)
      g.drawImage(blade.image,k%2*512,(k>>1)%2*512,512,512,-w*.5,0,w,h)
      g.restore()
    }
    g.restore()
  }
  g.globalCompositeOperation='source-in'
  g.fillStyle='white'
  g.fillRect(0,0,192,192)
  return new T.CanvasTexture(canvas)
}
// Two crossing sprays grow from each cluster. Keep the cluster centres
// and the seed so the viewer can draw the same eight vertices per shoot.
export function clusterCrown({species,seed,radius},clusters){
  const h=habits[species],rand=random(seed)
  const leaves=sprays(h.width,(1+h.low)/2,add=>{
    for(let j=0;j<clusters.length;j+=5){
      const r=radius*Math.min(1.28,.76+.14*Math.sqrt(clusters[j+4]))*(.85+.27*rand())
      const a=rand()*tau
      for(let i=0;i<2;i++)add(clusters[j],clusters[j+1],clusters[j+2],r,r,a+i*1.57,rand()*1.62-.81,clusters[j+3])
    }
  },false)
  const color=leaves.attributes.color,base=new T.Color(h.tint)
  for(let i=0;i<color.count;i++)color.setXYZ(i,base.r*color.getX(i),base.g*color.getY(i),base.b*color.getZ(i))
  return leaves
}

function reduce(tree,species,seed){
  const axes=[],buds=[]
  let height=0,blade
  for(const m of tree.children){
    if(m.axes)axes.push(...m.axes)
    if(!m.isInstancedMesh)continue
    blade=m.material.map
    const matrix=m.instanceMatrix.array,col=m.instanceColor
    for(let i=0;i<m.count;i++){
      const j=i*16
      const x=matrix[j+12]+.12*matrix[j+4],y=matrix[j+13]+.12*matrix[j+5],z=matrix[j+14]+.12*matrix[j+6]
      height=Math.max(y,height)
      buds.push({x,y,z,t:col.getY(i)})
    }
  }
  if(!height||!axes.length)throw Error('Empty tree '+species)
  const h=habits[species]
  // A conifer atlas tile is a shoot of widely spaced needles. Preserve
  // its projected cover as the gaps between needles drop below a pixel.
  const nearRadius=species==='yew'?.035:species==='pine'?.029:.0205
  const farRadius=species==='yew'?.057:species==='pine'?.051:.041
  const wood=new T.MeshLambertMaterial({color:h.bark})
  const green=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:clusterMap(blade,seed,species),alphaTest:.27})
  green.defines={CANOPY:1,LANDSCAPE_V2:1,DECIDUOUS:Number(!evergreen(species))}
  function tier(far){
    const {sweep,finish}=timber(),group=new T.Group()
    for(const {path,radii} of axes){
      if(radii[0]<(far?.0028:.0013)*height)continue
      const p=[],r=[]
      const step=Math.max(1,Math.floor(path.length/(far?3:8)))
      for(let j=0;j<path.length;j++)if(j%step===0||j===path.length-1){
        p.push(path[j]);r.push(radii[j])
      }
      sweep(p,r,far?4:radii[0]>.16?10:5)
    }
    const size=height*(far?.072:.027),cloud=new Map()
    for(const {x,y,z,t} of buds){
      const key=Math.floor(x/size)+256*Math.floor(y/size)+65536*Math.floor(z/size)
      if(!cloud.has(key))cloud.set(key,{x:0,y:0,z:0,t:0,n:0})
      const cell=cloud.get(key)
      cell.x+=x;cell.y+=y;cell.z+=z;cell.t+=t;cell.n++
    }
    const crown={species,seed,radius:far?farRadius:nearRadius}
    const clusters=new Float64Array(cloud.size*5)
    let j=0
    for(const {x,y,z,t,n} of cloud.values()){
      clusters.set([x/n/height,y/n/height,z/n/height,Math.min(1.08,.42+1.59*t/n),n],j)
      j+=5
    }
    const leaves=clusterCrown(crown,clusters)
    if(import.meta.worldCompiler)leaves.userData.crown={...crown,clusters}
    group.add(new T.Mesh(finish().scale(1/height,1/height,1/height),wood),new T.Mesh(leaves,green))
    for(const mesh of group.children){
      mesh.userData.level=mesh.userData.specimenPart=true
      mesh.castShadow=mesh.receiveShadow=true
    }
    return group
  }
  return {medium:tier(false),far:tier(true),height}
}

const shapes=new Map()
export function plantStand(scene,records,{worldSpace=false}={}){
  const stand=compete(records)
  for(const stem of stand){
    const {a,b,species,seed,angle,height,lean,radius,aspect}=stem
    const h=habits[species],scale=radius/h.width
    const variant=species==='oak'?0:species==='orchard'||species==='willow'||species==='pollard'?seed%3:seed%2
    const key=species+variant,formSeed=1897+variant*277
    if(!shapes.has(key)){
      const tree=specimen(species,formSeed,new T.Texture())
      shapes.set(key,reduce(tree,species,formSeed))
    }
    const form=shapes.get(key),lod=new T.LOD()
    lod.name='Tree · '+species
    lod.userData.specimen={species,seed:formSeed,id:seed,height:form.height,a,b}
    const [x,z]=world(a,b),u=worldSpace?x:a,v=worldSpace?z:b
    lod.position.set(u,heightAt(x,z),v)
    lod.rotation.set(0,-angle-(worldSpace?rotation:0),-lean,'YXZ')
    lod.scale.set(scale,height,scale*aspect)
    lod.addLevel(new T.Group(),0)
    lod.addLevel(form.medium.clone(),Math.min(33,14+height*1.6),.12)
    lod.addLevel(form.far.clone(),65+height*4,.1)
    scene.add(lod)
    if(!['holly','hazel','blackthorn'].includes(species)){
      const diameter=height*h.diameter
      scene.block(u,v,diameter,diameter,false)
    }
  }
  return stand
}
