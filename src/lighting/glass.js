import * as T from 'three'

// Keep the original glass meshes for frustum checks and sorting. Once
// sorted, consecutive panes of the same glass can use one index range.
// A streak of rain, lamp halo or different pane always ends the range.
export function glazing(cells,forward,quad){
  const positions=[],normals=[],panes=new Map()
  const point=new T.Vector3(),normal=new T.Matrix3(),basis=new T.Matrix4()
  let total=0
  for(const cell of cells.values())for(const {mesh} of cell.items){
    const {material:m,geometry:g,matrixWorld}=mesh
    if(!m.transparent||m.depthWrite||m.map||mesh.isInstancedMesh||!mesh.userData.level||
      !(m.isMeshBasicMaterial||m.isMeshPhongMaterial)||g.type!=='PlaneGeometry')continue
    const base=positions.length/3
    const {position,normal:axis}=g.attributes
    // Quantise the transform as in the original modelMatrix uniform.
    for(let i=0;i<16;i++)basis.elements[i]=Math.fround(matrixWorld.elements[i])
    normal.getNormalMatrix(matrixWorld)
    for(let i=0;i<position.count;i++){
      point.fromBufferAttribute(position,i).applyMatrix4(basis).toArray(positions,positions.length)
      point.fromBufferAttribute(axis,i).applyNormalMatrix(normal).toArray(normals,normals.length)
    }
    const indices=Uint32Array.from(g.index.array,i=>i+base)
    panes.set(mesh,{indices,start:0,count:0,frame:-1})
    total+=indices.length
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  const index=new T.BufferAttribute(new Uint32Array(total),1).setUsage(T.DynamicDrawUsage)
  geometry.setIndex(index)
  // Register the shared vertex buffers without drawing them independently.
  const glass=new T.Mesh(geometry,new T.MeshBasicMaterial({visible:false}))
  glass.frustumCulled=false
  forward.children.push(glass)
  // The resolve quad is the first opaque draw in this top-level pass.
  // Three has sorted its list and will bind the index on the glass draw.
  let frame=0
  quad.onBeforeRender=(renderer,scene)=>{
    if(scene!==forward)return
    const list=renderer.renderLists.get(forward,0).transparent
    frame++
    let n=0,end=0,previous,dirty=false
    for(const item of list){
      const pane=panes.get(item.object)
      if(pane){
        if(pane.frame!==frame-1||pane.start!==end){
          index.array.set(pane.indices,end)
          dirty=true
        }
        pane.frame=frame
        pane.start=end
        end+=pane.indices.length
        if(previous?.object===glass&&previous.material===item.material){
          previous.group.count+=pane.indices.length
          continue
        }
        pane.count=pane.indices.length
        item.group=pane
        item.object=glass
        item.geometry=geometry
      }
      list[n++]=previous=item
    }
    list.length=n
    if(dirty){
      index.addUpdateRange(0,end)
      index.needsUpdate=true
    }
  }
}
