import * as T from 'three'
import {boundaries} from '../data/fields.js'
import {onRailway} from '../rail/line.js'
import {streets} from '../survey/plan.js'
import {world,angle} from '../survey/southRoads.js'
import {spatialIndex} from '../core/spatial.js'
import {inValleyWater} from '../water/valley.js'
import {fieldTree} from './trees.js'
import {heightAt} from './terrain.js'

// NLS OS 25-inch mosaic, via prepare_fields.py. A mapped division can
// also be a ditch or fence. Hedge species, gaps and standards are inferred.
function lanes(){
  const index=spatialIndex(32)
  for(const [line,width,,sections] of streets)for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i],dx=a-x,dz=b-z
    const r=(sections?Math.max(sections[i-1].width,sections[i].width):width)/2+2
    index.add({x,z,dx,dz,r},Math.min(x,a)-r,Math.min(z,b)-r,Math.max(x,a)+r,Math.max(z,b)+r)
  }
  return (a,b)=>index.at(a,b)?.some(({x,z,dx,dz,r})=>{
    const t=T.MathUtils.clamp(((a-x)*dx+(b-z)*dz)/(dx*dx+dz*dz||1),0,1)
    return (a-x-t*dx)**2+(b-z-t*dz)**2<r*r
  })
}

// Overlap six differently shaded bushes along a unit length of hedge.
// Bury the lower edge to follow the grade between terrain samples.
function hedge(rand){
  const positions=[],colors=[],normals=[],indices=[],points=new T.IcosahedronGeometry(1).attributes.position
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.165,z=rand()*.36-.18,h=1.12+rand()*.36,d=.91+rand()*.34,tint=.78+.26*rand()
    // Reuse the twelve corners of each crown across its twenty faces.
    const corners=new Map()
    for(let k=0;k<points.count;k++){
      const key=points.getX(k)+','+points.getY(k)+','+points.getZ(k)
      if(corners.has(key)){indices.push(corners.get(key));continue}
      corners.set(key,positions.length/3)
      indices.push(positions.length/3)
      const v=points.getY(k),light=tint*(.77+.23*v)
      positions.push(x+.19*points.getX(k),.58+h*v,z+d*points.getZ(k))
      colors.push(light,light,light)
      normals.push(points.getX(k),v,points.getZ(k))
    }
  }
  return geometry(positions,colors,normals).setIndex(indices)
}

function geometry(positions,colors,normals){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  if(normals)geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  else geo.computeVertexNormals()
  return geo
}

export function* farmland(scene,clear){
  let seed=1906
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const road=lanes(),tiles=new Map()
  const material=new T.MeshLambertMaterial({vertexColors:true})
  const bush=hedge(rand)
  const {crown,trunk,foliage,bark}=fieldTree
  const available=(a,b)=>!road(a,b)&&!onRailway(a,b)&&!inValleyWater(a,b)&&clear(a,b)
  function plant(tree,x,y,z,yaw,length,h,d){
    const key=Math.floor(x/560)+100*Math.floor(z/560)
    if(!tiles.has(key))tiles.set(key,[[],[]])
    tiles.get(key)[tree].push(x,y,z,yaw,length,h,d)
  }
  let lines=0
  for(const line of boundaries){
    if(++lines%64===0)yield
    const size=.62+rand()*.52
    let next=15+rand()*95
    for(let i=2;i<line.length;i+=2){
      const a=line[i-2],b=line[i-1],da=line[i]-a,db=line[i+1]-b
      const length=Math.hypot(da,db),n=Math.ceil(length/13),step=length/n
      const yaw=-angle-Math.atan2(db,da)
      for(let j=0;j<n;j++){
        const u=a+da*(j+.5)/n,v=b+db*(j+.5)/n
        const [x,z]=world(u,v)
        if(x< -6200||x>5800||z< -5600||z>6400)continue
        next-=step
        if(!available(u,v)||!available(u-.39*da/n,v-.39*db/n)||!available(u+.39*da/n,v+.39*db/n))continue
        const y=heightAt(x,z)
        if(next<=0){
          const h=7+rand()*8,w=h*(.8+rand()*.45)
          plant(1,x,y,z,rand()*6,w,h,w)
          next=28+rand()**2*180
        }
        if(rand()>.035)plant(0,x,y,z,yaw,step,size*(.89+rand()*.22),size+.15)
      }
    }
  }
  const pose=new T.Object3D(),color=new T.Color()
  function stand(data,kind){
    if(!data.length)return
    const mesh=new T.InstancedMesh(kind?crown:bush,kind?foliage:material,data.length/7)
    for(let i=0;i<data.length;i+=7){
      pose.position.fromArray(data,i)
      pose.rotation.y=data[i+3]
      pose.scale.fromArray(data,i+4)
      if(!kind){
        const {x,z}=pose.position,half=pose.scale.x/2
        const dx=half*Math.cos(pose.rotation.y),dz=-half*Math.sin(pose.rotation.y)
        const rise=heightAt(x+dx,z+dz)-heightAt(x-dx,z-dz)
        pose.rotation.z=Math.atan2(rise,pose.scale.x)
        pose.scale.x=Math.hypot(pose.scale.x,rise)
      }else pose.rotation.z=0
      pose.updateMatrix()
      mesh.setMatrixAt(i/7,pose.matrix)
      mesh.setColorAt(i/7,color.setHex(kind?0x799143:0x697c3d).multiplyScalar(.67+.48*rand()))
    }
    mesh.userData.level=true
    mesh.userData.field=true
    mesh.userData.levels=[{range:kind?2700:1700,count:mesh.count}]
    mesh.computeBoundingSphere()
    mesh.castShadow=mesh.receiveShadow=true
    scene.add(mesh)
    if(kind){
      const stems=new T.InstancedMesh(trunk,bark,mesh.count)
      stems.instanceMatrix=mesh.instanceMatrix
      stems.userData.level=true
      stems.userData.field=true
      stems.userData.levels=mesh.userData.levels
      stems.boundingSphere=mesh.boundingSphere
      stems.castShadow=stems.receiveShadow=true
      for(let i=0;i<stems.count;i++)stems.setColorAt(i,color.setHex(0x635136))
      scene.add(stems)
    }
  }
  for(const groups of tiles.values()){
    groups.forEach(stand)
    yield
  }
  tiles.clear()
}
