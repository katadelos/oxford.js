import {inReach} from './v2/habitat.js'
import {yarntonFields} from '../survey/yarntonFields.js'
import {approachFields,approachTrees} from '../survey/yarntonApproach.js'
import {woodstockFields,woodstockTrees} from '../survey/woodstockApproach.js'
import {eynshamFields,eynshamTrees} from '../survey/eynshamApproach.js'
import {witneyFields,witneyTrees} from '../survey/witneyApproach.js'
import {turnpikeFields,turnpikeTrees} from '../survey/barnardGateFields.js'
import {northFields,northTrees} from '../survey/oxfordNorthFields.js'
import {westFields,westTrees} from '../survey/oxfordWestFields.js'
import {eastFields,eastTrees} from '../survey/oxfordEastFields.js'
import {southFields,southTrees} from '../survey/oxfordSouthFields.js'
import {abFields} from '../survey/abFields.js'
import {kidlingtonFields} from '../survey/kidlingtonFields.js'
import {hanboroughFields} from '../survey/hanboroughFields.js'
import {wolvercotFields,wolvercotTrees,openMead} from '../survey/wolvercotFields.js'
import {wolvercotTree} from '../districts/north/wolvercotTrees.js'
import {valeBoundaries} from '../data/valeBoundaries.js'
import {windrushBoundaries} from '../data/windrushBoundaries.js'
import {burfordFields} from '../survey/burfordFields.js'
import {thruppFields} from '../survey/thruppFields.js'
import * as T from 'three'
import {boundaries} from '../data/fields.js'
import {onRailway} from '../rail/line.js'
import {streets} from '../survey/plan.js'
import {world,angle} from '../survey/southRoads.js'
import {spatialIndex} from '../core/spatial.js'
import {inValleyWater,nearestBank} from '../water/valley.js'
import {fieldTree} from './trees.js'
import {heightAt} from './terrain.js'
import {extent} from '../data/heights.js'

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

export function* farmland(scene,clear,western=false){
  let seed=1906
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const road=lanes(),tiles=new Map()
  const material=new T.MeshLambertMaterial({vertexColors:true})
  const bush=hedge(rand)
  // One long crown replaces the six overlapping bushes at field distance.
  // Keep the grade, planted width, tint and buried skirt of each segment.
  const ridge=new T.IcosahedronGeometry(1)
  ridge.scale(.69,1.4,1.22).translate(0,.58,0)
  const tones=[]
  for(let i=0;i<ridge.attributes.position.count;i++){
    const light=.77+.23*ridge.attributes.normal.getY(i)
    tones.push(light,light,light)
  }
  ridge.setAttribute('color',new T.Float32BufferAttribute(tones,3))
  const {crown,horizonCrown,trunk,foliage,bark}=fieldTree
  const shapes=[{crown:bush,tints:[0x697c3d]},{crown,trunk,tints:[0x799143],bark:0x635136}]
  const available=(a,b)=>!road(a,b)&&!onRailway(a,b)&&!inValleyWater(a,b)&&clear(a,b)
  function plant(tree,x,y,z,yaw,length,h,d){
    const key=Math.floor(x/560)+100*Math.floor(z/560)
    if(!tiles.has(key))tiles.set(key,[[],[]])
    const groups=tiles.get(key)
    groups[tree]??=[]
    groups[tree].push(x,y,z,yaw,length,h,d)
  }
  let lines=0
  // Hand traces fill gaps in the automatic trace. Index only the planted
  // runs in the Oxford approaches, so a crossing hedge can still join one.
  const planted=spatialIndex(24),infill=spatialIndex(64)
  const approaches=western?[witneyFields,turnpikeFields]:
    [northFields,westFields,eastFields,southFields,approachFields,woodstockFields,eynshamFields]
  for(const sheet of approaches)for(const line of sheet){
    for(let i=2;i<line.length;i+=2){
      const a=line[i-2],b=line[i-1],x=line[i],z=line[i+1]
      infill.add(true,Math.min(a,x)-9,Math.min(b,z)-9,Math.max(a,x)+9,Math.max(b,z)+9)
    }
  }
  const sheets=western?[[windrushBoundaries,-14400],[burfordFields,-13380]]:[
    [boundaries,-5600],[thruppFields,-14400],[hanboroughFields,-14400],[wolvercotFields,-5600],[kidlingtonFields,-14400],[abFields,1900],
    [valeBoundaries,-1500],[yarntonFields,-14400]
  ]
  for(const sheet of approaches)sheets.push([sheet,-14400])
  for(const [survey,north] of sheets)for(const line of survey){
    if(++lines%8===0)yield
    const size=.62+rand()*.52
    // The smaller Wolvercot gardens have separately mapped trees.
    let next=survey===wolvercotFields?Infinity:15+rand()*95
    for(let i=2;i<line.length;i+=2){
      const a=line[i-2],b=line[i-1],da=line[i]-a,db=line[i+1]-b
      const length=Math.hypot(da,db),n=Math.ceil(length/13),step=length/n
      const yaw=-angle-Math.atan2(db,da)
      for(let j=0;j<n;j++){
        const u=a+da*(j+.5)/n,v=b+db*(j+.5)/n
        const [x,z]=world(u,v)
        if(x<extent[0]||x>9200||z<north||z>12000)continue
        next-=step
        if(!available(u,v)||!available(u-.39*da/n,v-.39*db/n)||!available(u+.39*da/n,v+.39*db/n))continue
        if(approaches.includes(survey)&&planted.at(u,v)?.some(p=>
          (p.u-u)**2+(p.v-v)**2<81&&Math.abs(Math.sin(p.yaw-yaw))<.5))continue
        // Omit false boundaries without moving the random sequence for
        // all the hedgerows that follow on other sheets.
        const y=heightAt(x,z),skip=survey===boundaries&&openMead(u,v)||western&&inReach(u,v)
        if(next<=0){
          const h=7+rand()*8,w=h*(.8+rand()*.45),turn=rand()*6
          if(!skip)plant(1,x,y,z,turn,w,h,w)
          next=28+rand()**2*180
        }
        if(rand()>.035){
          const h=size*(.89+rand()*.22)
          if(!skip){
            plant(0,x,y,z,yaw,step,h,size+.15)
            if(infill.at(u,v))
              planted.add({u,v,yaw},u-9,v-9,u+9,v+9)
          }
        }
      }
    }
  }
  const pose=new T.Object3D(),color=new T.Color()
  function stand(data,kind){
    if(!data.length)return
    const form=shapes[kind]
    const mesh=new T.InstancedMesh(form.crown,kind?foliage:material,data.length/7)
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
      const tint=form.tints[i/7%form.tints.length]
      mesh.setColorAt(i/7,color.setHex(tint).multiplyScalar(.67+.48*rand()))
    }
    mesh.userData.level=true
    mesh.userData.field=true
    mesh.userData.horizonShape=kind?horizonCrown:ridge
    mesh.userData.levels=[{range:kind?2700:1700,count:mesh.count}]
    mesh.computeBoundingSphere()
    mesh.castShadow=mesh.receiveShadow=true
    scene.add(mesh)
    if(kind){
      const stems=new T.InstancedMesh(form.trunk,bark,mesh.count)
      if(kind>1)stems.userData.horizonShape=trunk
      stems.instanceMatrix=mesh.instanceMatrix
      stems.userData.level=true
      stems.userData.field=true
      stems.userData.levels=mesh.userData.levels
      stems.boundingSphere=mesh.boundingSphere
      stems.castShadow=stems.receiveShadow=true
      for(let i=0;i<stems.count;i++)stems.setColorAt(i,color.setHex(form.bark))
      scene.add(stems)
    }
  }
  function* draw(){
    for(const groups of tiles.values()){
      groups.forEach(stand)
      groups.length=0
      yield
    }
    tiles.clear()
  }
  yield* draw()
  seed=1905
  const form={wood:1,orchard:2,pollard:3}
  shapes.push(wolvercotTree(false),wolvercotTree(true))
  const plantations=western?[witneyTrees,turnpikeTrees]:
    [wolvercotTrees,northTrees,westTrees,eastTrees,southTrees,approachTrees,woodstockTrees,eynshamTrees]
  for(const trees of plantations){
    for(const [type,a,b,h,w] of trees(rand)){
      if(western&&inReach(a,b)||!available(a,b)||nearestBank(a,b)?.distance<1)continue
      const [x,z]=world(a,b)
      plant(form[type],x,heightAt(x,z),z,rand()*6,w,h,w*(.81+rand()*.36))
    }
  }
  yield* draw()
}
