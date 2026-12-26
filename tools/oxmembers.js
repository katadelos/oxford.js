// Both checks work in survey metres. Keep local shape and placement
// distinct: a shared batch can hold dozens of unrelated windows.
import {Box3,Matrix4,Vector3} from 'three'
import {heightAt} from '/src/landscape/terrain.js'
import {world,angle} from '/src/survey/southRoads.js'
import {sourceMeshes} from './oxgeometry.js'
import {members} from './oxbuildingcost.js'

const [x,z]=world(0,0)
const grid=new Matrix4().makeRotationY(-angle).setPosition(x,0,z).invert()
export const mm=m=>Math.round(m*1000)
export const metres=m=>mm(m)/1000

// A declared assembly may be drawn with ordinary primitives outside
// opening(). Associate its fittings by containment only when exactly
// one named part on this elevation fits. Never infer a glazing owner.
function insidePart(face,p){
  if(!face)return
  const x=p.x-face.origin[0],z=p.z-face.origin[1],c=Math.cos(face.yaw),s=Math.sin(face.yaw)
  let part
  for(const a of face.parts){
    if(a.leaf||!(a.width>0&&a.height>0)||!Number.isFinite(a.x+a.y))continue
    if(Math.abs(x*c-z*s-a.x)>a.width/2||Math.abs(p.y-face.datum-a.y)>a.height/2||
      Math.abs(x*s+z*c-(a.z??0))>Math.max(.32,a.projection??0))continue
    if(part)return
    part=a.id
  }
  return part
}

export function* pieces(units,{drape=false}={}){
  for(const unit of units){
    const builder=unit.file&&{source:unit.file,function:unit.key}
    const models=new Map(unit.models.map(b=>[b.id,b]))
    for(const {mesh,g,count,matrix} of sourceMeshes(unit.root)){
      const {index,attributes:{position,sectionOffset}}=g
      if(!position)continue
      const paint=mesh.material?.defines
      const glass=!!(paint?.PANE||paint?.LEADED_GLASS||paint?.SHOP_PLATE||paint?.BOND<0||g.type==='WindowGlass')
      const parent=grid.clone().multiply(matrix)
      const followGround=drape&&!mesh.userData.level
      for(const {tag,key,i,start,end,range} of members(mesh,g,count)){
        const pose=new Matrix4()
        if(mesh.isInstancedMesh)mesh.getMatrixAt(i,pose)
        const scale=new Vector3().setFromMatrixScale(pose)
        pose.premultiply(parent)
        let groundClearance=Infinity
        function point(j,p){
          const k=index?index.getX(j):j
          p.fromBufferAttribute(position,k)
          // Measured frames have constant-thickness members (daylight.js).
          if(sectionOffset){
            p.x+=sectionOffset.getX(k)*(1/scale.x-1/1.2)
            p.y+=sectionOffset.getY(k)*(1/scale.y-1/1.8)
          }
          p.applyMatrix4(pose)
          if(followGround){
            groundClearance=Math.min(groundClearance,p.y)
            p.y+=heightAt(...world(p.x,p.z))
          }
          return p
        }
        const bounds=new Box3(),p=new Vector3()
        if(!followGround&&!sectionOffset&&start===0&&end===(index?.count??position.count)){
          if(!g.boundingBox)g.computeBoundingBox()
          bounds.copy(g.boundingBox).applyMatrix4(pose)
        }else for(let j=start;j<end;j++)bounds.expandByPoint(point(j,p))
        const centre=bounds.getCenter(p)
        if(!Number.isFinite(centre.x+centre.y+centre.z))continue
        const building=tag?.id??tag?.centre
        let model=models.get(building)
        if(!model){
          // Some emitters build on an unlabelled parent before declaring
          // the range. Keep ambiguous membership out of a named result.
          for(const b of models.values()){
            const x=centre.x-b.origin[0],z=centre.z-b.origin[1],c=Math.cos(b.yaw),s=Math.sin(b.yaw)
            if(Math.abs(c*x-s*z)>b.width/2+.6||Math.abs(s*x+c*z+b.depth/2)>b.depth/2+.6)continue
            if(model){model=null;break}
            model=b
          }
        }
        const name=model?.id??building,stack=tag?.stack
        const elevation=tag?.elevation
        const label={building:name,elevation,part:tag?.part}
        if(tag?.assembly)Object.assign(label,{assembly:tag.assembly,minimum_m:tag.minimum})
        if(model&&!building)label.inferred=true
        if(stack){
          label.stack=stack.kind+'@'+metres(stack.x)+','+metres(stack.z)
          label.part??=label.stack
        }else if(!label.part&&elevation){
          label.part=insidePart(model?.elevations.find(f=>f.id===elevation),centre)
          if(label.part)label.inferredPart=true
        }
        const shape=mesh.userData.sign?'Sign':g.type
        yield {label,model,followGround,groundClearance,owner:stack?.owner??model?.owner??builder,point,pose,start,end,bounds,centre,shape,range,glass,
          profile:key??shape,flue:mesh.userData.flues?.includes(i)??false}
      }
    }
  }
}

// Whole units straddle the boundary of a street inspection. Keep the
// same scope on both devices, independent of camera and distance bands.
export function inside(bounds,x,z){
  return !bounds||x>=bounds[0]&&x<=bounds[2]&&z>=bounds[1]&&z<=bounds[3]
}
export function selected(o,id,detail){
  const {building,elevation,part}=o.label
  return (!id||building===id)&&(!detail||detail.assembly||part===detail.part&&
    (elevation===detail.elevation||!elevation&&!!o.label.assembly))
}
export function address(o){
  const {x,y,z}=o.centre
  return {...o.label,owner:o.owner,shape:o.shape,profile:o.profile,
    at:[metres(x),metres(z)],level:metres(y)}
}

// Compare positioned geometry, independent of changing batch order,
// tessellation storage, colours, matrix packing and draw calls. A desktop
// plane and its touch replacement need not have the same vertex indices.
export function inventory(unit,id,detail,scope){
  const tags=[],tagIds=new Map(),rows=[],p=new Vector3()
  const a=new Vector3(),b=new Vector3(),cross=new Vector3(),moment=new Vector3(),projection=new Vector3()
  let unassigned=0
  for(const o of pieces(Array.isArray(unit)?unit:[unit],{drape:true})){
    if(!inside(scope,o.centre.x,o.centre.z))continue
    if(!o.label.building)unassigned++
    if(!selected(o,id,detail))continue
    const key=JSON.stringify([o.label,o.profile,o.label.building?null:o.owner])
    if(!tagIds.has(key)){
      tagIds.set(key,tags.length)
      tags.push({...o.label,owner:o.owner,shape:o.shape,profile:o.profile})
    }
    let code=2166136261
    const bounds=new Box3()
    // Curved custom geometry is often tessellated to different resolutions.
    // Surface moments and unsigned projections distinguish those alternatives
    // from another mesh coincident with the same box (e.g. a flat backing).
    const curved=o.shape==='BufferGeometry'&&o.end-o.start>=48
    let area=0
    moment.setScalar(0)
    projection.setScalar(0)
    for(let j=o.start;j<o.end;j++){
      o.point(j,p)
      bounds.expandByPoint(p)
      if(curved){
        if((j-o.start)%3===0)a.copy(p)
        else if((j-o.start)%3===1)b.copy(p)
        else{
          cross.crossVectors(a.sub(p),b.sub(p))
          const weight=cross.length()
          area+=weight
          moment.addScaledVector(p,weight).addScaledVector(a.add(b),weight/3)
          projection.set(projection.x+Math.abs(cross.x),projection.y+Math.abs(cross.y),projection.z+Math.abs(cross.z))
        }
      }
      code=Math.imul(code^mm(p.x),16777619)
      code=Math.imul(code^mm(p.y),16777619)
      code=Math.imul(code^mm(p.z),16777619)
    }
    const centre=bounds.getCenter(new Vector3()),size=bounds.getSize(p)
    const row=[tagIds.get(key),code>>>0,(o.end-o.start)/3,o.range??null,
      mm(centre.x),mm(centre.y),mm(centre.z),mm(size.x),mm(size.y),mm(size.z)]
    if(area>0){
      const sum=v=>Math.round(v*5e5) // half cross product, in mm²
      row.push(sum(area),...projection.toArray().map(sum),...moment.divideScalar(area).toArray().map(mm))
    }
    rows.push(row)
  }
  return {tags,rows,unassigned}
}
