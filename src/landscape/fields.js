import * as T from 'three'
import {boundaries,cereals} from '../data/fields.js'
import {onRailway} from '../rail/line.js'
import {streets} from '../survey/plan.js'
import {world,grid,angle} from '../survey/southRoads.js'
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
  // The corn callback keeps the road and terrain tests alive. Drop the
  // staging coordinates once the static hedge and trunk matrices own them.
  tiles.clear()
  return standingCorn(scene,available,rand)
}

// One square metre of drill rows. Thin folded leaves and ears near the
// eye give way to broader sheaves, then to the same rows in the ground map.
function stems(close,rand){
  const p=[],c=[]
  function point(x,y,z,light){
    p.push(x,y,z)
    c.push(light,light*(1.07-.15*y),light*.78)
  }
  for(let row=0;row<4;row++)for(let i=0;i<6;i++){
    const x=(row-1.5)*.25+rand()*.1-.05,z=(i+rand())/6-.5
    const h=.78+rand()*.31,bend=.03+rand()*.12
    const w=close?.014:.088
    point(x-w,-.08,z-w,.35);point(x+w,-.08,z+w,.4);point(x+bend,h,z,.99)
    point(x,-.08,z+w,.32);point(x+bend,h,z-w,.86);point(x+bend+w,h,z,1)
    if(!close)continue
    for(const sign of [-1,1]){
      point(x+bend*.4,h*.32,z,.42)
      point(x+bend*.48,h*.55,z+sign*.06,.75)
      point(x+sign*.16,h*.72,z+sign*.21,.86)
      point(x+bend,h-.06,z,.84)
      point(x+bend+.026,h+.13,z,1.36)
      point(x+bend+sign*.026,h+.035,z+.022,1.19)
    }
  }
  return geometry(p,c)
}

function standingCorn(scene,available,rand){
  const index=spatialIndex(96)
  for(const [tone,direction,...line] of cereals){
    const points=[]
    for(let i=0;i<line.length;i+=2)points.push(new T.Vector2(line[i],line[i+1]))
    const {min,max}=new T.Box2().setFromPoints(points)
    const bearing=direction*Math.PI/255
    const color=new T.Color(0x93a440).lerp(new T.Color(0xe1b359),(tone-130)/70)
    index.add({points,color,bearing},min.x-70,min.y-70,max.x+70,max.y+70)
  }
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  material.defines={CEREAL:1}
  const batches=[true,false].map(close=>{
    const mesh=new T.InstancedMesh(stems(close,rand),material,close?1200:4200)
    mesh.userData.level=true
    mesh.frustumCulled=false
    mesh.count=0
    mesh.receiveShadow=true
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    scene.add(mesh)
    return mesh
  })
  const pose=new T.Object3D(),tint=new T.Color()
  const last=new T.Vector3(Infinity,0,0)
  return camera=>{
    const {x,y,z}=camera.position
    const [a,b]=grid(x,z)
    const nearby=index.at(a,b)
    if(!nearby||y-heightAt(x,z)>75){
      for(const mesh of batches)mesh.count=0
      last.x=Infinity
      return
    }
    if(camera.position.distanceToSquared(last)<4)return
    last.copy(camera.position)
    for(const mesh of batches)mesh.count=0
    for(const {points,bearing,color} of nearby){
      const cos=Math.cos(bearing),sin=Math.sin(bearing)
      const u=a*cos+b*sin,v=b*cos-a*sin
      pose.rotation.y=-bearing-angle
      // Clip rows to each enclosure. Keep a headland at the hedge.
      for(const step of [1,2]){
        const fine=step===1,radius=fine?17:67,mesh=batches[fine?0:1]
        for(let i=Math.floor((u-radius)/step)*step;i<=u+radius;i+=step){
          const cuts=[]
          let prev=points.at(-1),s=prev.x*cos+prev.y*sin
          for(const pt of points){
            const t=pt.x*cos+pt.y*sin
            if((s<i)!==(t<i)){
              const mix=(i-s)/(t-s)
              cuts.push((prev.y+mix*(pt.y-prev.y))*cos-(prev.x+mix*(pt.x-prev.x))*sin)
            }
            prev=pt;s=t
          }
          cuts.sort((a,b)=>a-b)
          for(let k=1;k<cuts.length;k+=2){
            const start=Math.ceil(Math.max(v-radius,cuts[k-1]+1)/step)*step
            for(let j=start;j<=Math.min(v+radius,cuts[k]-1);j+=step){
              const d=(i-u)**2+(j-v)**2
              if(d>radius*radius||!fine&&d<16*16)continue
              const east=i*cos-j*sin,south=i*sin+j*cos
              if(!available(east,south)||mesh.count>=mesh.instanceMatrix.count)continue
              const [px,pz]=world(east,south)
              const variation=Math.sin(i*73+j*17)
              pose.position.set(px,heightAt(px,pz),pz)
              const fade=T.MathUtils.smoothstep(d+(y-pose.position.y)**2,1050,4489)
              if(fade>=1)continue
              pose.scale.set(step,(1+.06*variation)*(1-fade),step)
              pose.updateMatrix()
              mesh.setMatrixAt(mesh.count,pose.matrix)
              mesh.setColorAt(mesh.count++,tint.copy(color).multiplyScalar(.93+.09*variation))
            }
          }
        }
      }
    }
    for(const mesh of batches)if(mesh.count){
      mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
    }
  }
}
