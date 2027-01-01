import {EdgesGeometry,Matrix4,Vector3} from 'three'
import {heightAt} from '../src/landscape/terrain.js'
import {grid,C,S} from '../src/survey/southRoads.js'

// Bespoke masonry and domes are often a single indexed mesh. Preserve
// their creases, without drawing the diagonals of coplanar triangles.
function customEdges(mesh,edges){
  const source=mesh.geometry
  if(!source.attributes.position||mesh.userData.sign||!mesh.userData.level||
      mesh.material.name==='Oxford ground')return
  if(!source.boundingSphere)source.computeBoundingSphere()
  const centre=source.boundingSphere.center.clone().applyMatrix4(mesh.matrixWorld)
  const h=heightAt(centre.x,centre.z)
  const geometry=new EdgesGeometry(source,4)
  const vertices=geometry.attributes.position
  const p=new Vector3(),q=new Vector3()
  for(let i=0;i<vertices.count;i+=2){
    p.fromBufferAttribute(vertices,i).applyMatrix4(mesh.matrixWorld)
    q.fromBufferAttribute(vertices,i+1).applyMatrix4(mesh.matrixWorld)
    if(!(p.distanceToSquared(q)>.64))continue
    if(!Number.isFinite(h)||Math.max(p.y,q.y)-h<.6)continue
    edges.push([...grid(p.x,p.z),p.y-h,...grid(q.x,q.z),q.y-h])
  }
  geometry.dispose()
}

// Count modelled pieces once, before the camera applies detail culling.
// Exclude fields, vegetation and horizontal paving from architectural detail.
export function complexity(scene,packed=false){
  const wire=packed?floats(13):[],edges=packed?floats(6):[],cells=new Map(),matrix=new Matrix4()
  scene.updateMatrixWorld(true)
  scene.traverse(mesh=>{
    if(!mesh.isMesh||mesh.userData.plant||mesh.userData.field)return
    if(!mesh.isInstancedMesh)return customEdges(mesh,edges)
    if(!mesh.userData.levels)return
    const type=mesh.geometry.type
    const cylinder=type==='CylinderGeometry'
    const shape=type==='BoxGeometry'?0:type==='ExtrudeGeometry'?1:cylinder?2:-1
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix)
      const m=matrix.premultiply(mesh.matrixWorld).elements
      const w=Math.hypot(m[0],m[1],m[2]),h=Math.hypot(m[4],m[5],m[6]),d=Math.hypot(m[8],m[9],m[10])
      if(Math.abs(m[1])+Math.abs(m[5])+Math.abs(m[9])<.2&&Math.min(w,d)>.25)continue
      const [a,b]=grid(m[12],m[14]),x=Math.floor(a/25),z=Math.floor(b/25)
      if(!Number.isFinite(x+z+w+h+d))continue
      // Retain structural elements, pitched roofs and larger openings.
      // Store the three affine axes in survey space so the plan and the
      // wireframe share a datum even for tilted and rotated instances.
      const size=Math.max(w*h,w*d,h*d)
      if(shape>=0&&size>=(cylinder?1.5:3)&&Number.isFinite(m[13])){
        const y=m[13]-(mesh.userData.level?heightAt(m[12],m[14]):0)
        const top=y+(Math.abs(m[1])+Math.abs(m[5])+Math.abs(m[9]))/2
        if(top>.6){
          const row=[a,b,y,shape]
          for(const i of [0,4,8])row.push(C*m[i]+S*m[i+2],-S*m[i]+C*m[i+2],m[i+1])
          if(cylinder){
            const p=mesh.geometry.parameters
            row[3]=2+Math.round(100*p.radiusTop)*101+Math.round(100*p.radiusBottom)
          }
          wire.push(row)
        }
      }
      const key=x+z*65536
      let cell=cells.get(key)
      if(!cell)cells.set(key,cell={x,z,count:0,forms:new Set()})
      cell.count++
      // Decimetre bins stop tiny variations in repeated parts inflating variety.
      cell.forms.add([mesh.geometry.type,Math.round(w*10),Math.round(h*10),Math.round(d*10)].join(','))
    }
  })
  return {cells:[...cells.values()].map(c=>[c.x,c.z,c.count,c.forms.size]),
    wire:packed?wire.bytes():wire,edges:packed?edges.bytes():edges}
}

// The atlas uses float32 throughout. Avoid retaining a JS array per row
// and converting millions of coordinates to decimal and back.
function floats(columns){
  let values=new Float32Array(columns*16384),used=0
  return {
    push(row){
      if(used===values.length){
        const next=new Float32Array(2*used)
        next.set(values)
        values=next
      }
      values.set(row,used)
      used+=columns
    },
    bytes:()=>import.meta.nodeCompiler?Buffer.from(values.buffer,0,used*4).toString('base64'):
      new Uint8Array(values.buffer,0,used*4).toBase64()
  }
}
