import * as T from 'three'
import {spatialIndex} from '../../core/spatial.js'
import {timber,sprays} from '../trees.js'
import {heightAt} from '../terrain.js'
import {world} from '../../survey/southRoads.js'
import {specimen} from './specimen.js'
import {random} from './wood.js'

const tau=2*Math.PI,clamp=T.MathUtils.clamp
// Reconstruction choices, in fractions of mature height. Pollard denotes
// cut willow and orchard denotes a trained fruit standard.
// Avoid a single spherical crown scaled to stand in for every species.
const habits={
  oak:    {width:.48,low:.19,diameter:.072,bark:0x74614c,tint:0x758435},
  ash:    {width:.34,low:.31,diameter:.048,bark:0x908575,tint:0x809344},
  beech:  {width:.41,low:.18,diameter:.055,bark:0xaaa498,tint:0x608038},
  alder:  {width:.31,low:.22,diameter:.048,bark:0x665549,tint:0x5b7638},
  willow: {width:.46,low:.21,diameter:.068,bark:0x76624e,tint:0x94a265},
  pollard:{width:.41,low:.29,diameter:.11,bark:0x665943,tint:0x8e9b61},
  birch:  {width:.25,low:.23,diameter:.035,bark:0xd2cbbd,tint:0x8e9f45},
  orchard:{width:.54,low:.23,diameter:.064,bark:0x756353,tint:0x779149},
  hazel:  {width:.42,low:.05,diameter:.024,bark:0x74654b,tint:0x798e39},
  holly:  {width:.33,low:.06,diameter:.042,bark:0x847c6b,tint:0x35592c},
  elm:    {width:.36,low:.25,diameter:.058,bark:0x6c5742,tint:0x657634},
  maple:  {width:.41,low:.18,diameter:.052,bark:0x766449,tint:0x799344},
  lime:   {width:.33,low:.14,diameter:.047,bark:0x776958,tint:0x82953b},
  blackthorn:{width:.52,low:.03,diameter:.029,bark:0x554136,tint:0x647632}
}

// Directional competition in the planted stand. Integrate sky occlusion
// over twelve sectors at the crown shoulder. A tall neighbour suppresses
// lateral extension, but the open side can still fan out over the stream.
export function compete(records){
  const index=spatialIndex(16)
  const stems=records.map(record=>{
    const {a,b,height,species}=record,form=habits[species]
    if(!form||!(height>0)||!Number.isFinite(a+b+height))throw Error('Invalid tree '+JSON.stringify(record))
    const radius=height*form.width,reach=radius+.64*height
    const stem={...record,radius}
    index.add(stem,a-reach,b-reach,a+reach,b+reach)
    return stem
  })
  return stems.map(stem=>{
    const {a,b,radius,height,seed}=stem
    const sky=new Float32Array(12).fill(1)
    for(const other of index.at(a,b)){
      if(stem===other)continue
      const x=other.a-a,z=other.b-b,d=Math.hypot(x,z)
      const overlap=(radius+other.radius-d)/(radius+other.radius)
      if(overlap<=0||other.height<height*.39)continue
      const pressure=clamp(2*overlap*(other.height/height-.39),0,.94)
      const heading=Math.atan2(z,x)
      for(let i=0;i<sky.length;i++){
        const gain=Math.cos(i*tau/sky.length-heading)
        if(gain>0)sky[i]*=1-pressure*gain
      }
    }
    let openness=0,x=0,z=0
    for(let i=0;i<sky.length;i++){
      const a=i*tau/sky.length
      openness+=sky[i]
      x+=sky[i]*Math.cos(a)
      z+=sky[i]*Math.sin(a)
    }
    const rand=random(seed^0xa413706),asymmetry=Math.hypot(x,z)/sky.length
    const angle=asymmetry>.018?Math.atan2(z,x):rand()*tau
    const light=clamp((stem.light??1)*openness/sky.length,0,1)
    const width=radius*(.68+.32*light)*(.93+.14*rand())
    return {...stem,light,radius:width,angle,
      lean:Math.min(.103,asymmetry*.56)+rand()*.022,aspect:.88+.24*rand()}
  })
}

// Project the same leaf blades used within reach into small groups for
// middle distance. Each cluster is positioned on actual terminal shoots.
function clusterMap(blade,seed,species){
  const rand=random(seed),canvas=document.createElement('canvas')
  canvas.width=canvas.height=192
  const g=canvas.getContext('2d')
  const narrow=species==='pollard'||species==='willow'
  for(let i=0;i<9;i++){
    g.save()
    g.translate(96,96)
    g.rotate(2.4*i)
    const l=38+rand()*38
    g.beginPath();g.moveTo(0,0);g.lineTo(0,l);g.strokeStyle='white';g.lineWidth=1.35;g.stroke()
    for(let k=0;k<11;k++){
      g.save()
      g.translate(0,l*(.06+.94*k/12))
      g.rotate((.41+rand())*(k%2?1:-1))
      const h=13+rand()*17,w=h*(narrow?.34:.71)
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
  const wood=new T.MeshLambertMaterial({color:h.bark})
  const green=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:clusterMap(blade,seed,species),alphaTest:.27})
  green.defines={CANOPY:1,LANDSCAPE_V2:1,DECIDUOUS:Number(species!=='holly')}
  function tier(far){
    const {sweep,finish}=timber(),rand=random(seed),group=new T.Group()
    for(const {path,radii} of axes){
      if(radii[0]<(far?.0028:.0013)*height)continue
      const p=[],r=[]
      const step=Math.max(1,Math.floor(path.length/(far?3:8)))
      for(let j=0;j<path.length;j++)if(j%step===0||j===path.length-1){
        p.push(path[j]);r.push(radii[j])
      }
      sweep(p,r,far?4:radii[0]>.16?10:5)
    }
    const size=height*(far?.096:.027),cloud=new Map()
    for(const {x,y,z,t} of buds){
      const key=Math.floor(x/size)+256*Math.floor(y/size)+65536*Math.floor(z/size)
      if(!cloud.has(key))cloud.set(key,{x:0,y:0,z:0,t:0,n:0})
      const cell=cloud.get(key)
      cell.x+=x;cell.y+=y;cell.z+=z;cell.t+=t;cell.n++
    }
    const leaves=sprays(h.width,(1+h.low)/2,add=>{
      for(const {x,y,z,t,n} of cloud.values()){
        const r=(far?.063:.0205)*Math.min(1.28,.76+.14*Math.sqrt(n))*(.85+.27*rand())
        const tone=Math.min(1.08,.42+1.59*t/n)
        const a=rand()*tau
        for(let i=0;i<2;i++)add(x/n/height,y/n/height,z/n/height,r,r,a+i*1.57,rand()*1.62-.81,tone)
      }
    },false)
    const color=leaves.attributes.color,base=new T.Color(h.tint)
    for(let i=0;i<color.count;i++)color.setXYZ(i,base.r*color.getX(i),base.g*color.getY(i),base.b*color.getZ(i))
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
export function plantStand(scene,records){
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
    lod.name='Windrush · '+species
    lod.userData.specimen={species,seed:formSeed,height:form.height,a,b}
    lod.position.set(a,heightAt(...world(a,b)),b)
    lod.rotation.set(0,-angle,-lean,'YXZ')
    lod.scale.set(scale,height,scale*aspect)
    lod.addLevel(new T.Group(),0)
    lod.addLevel(form.medium.clone(),Math.min(33,14+height*1.6),.12)
    lod.addLevel(form.far.clone(),65+height*4,.1)
    scene.add(lod)
    if(!['holly','hazel','blackthorn'].includes(species)){
      const diameter=height*h.diameter
      scene.block(a,b,diameter,diameter)
    }
  }
  return stand
}
