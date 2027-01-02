import {geometry as native} from './geometry-packing.js'

// Only opaque unit boxes can prove that a piece is hidden from above.
// Pass the original affine columns and detail boundaries without forming
// individual world matrices on the drawing thread.
export function compileAerial(mesh,clusters){
  const {material,geometry,instanceMatrix}=mesh
  if(!material.defines?.BOX||material.transparent||material.alphaTest||!material.depthWrite||
      material.map||mesh.bindInstances||geometry.type!=='BoxGeometry'||
      geometry.parameters.width!==1||geometry.parameters.height!==1||geometry.parameters.depth!==1||
      clusters[6]<=380)return
  const frame=new Float64Array(17)
  frame.set(mesh.matrixWorld.elements)
  frame[16]=instanceMatrix.itemSize
  const result=native.aerial(frame,instanceMatrix.array,new Float64Array(clusters))
  if(result)return new Uint32Array(result)
}
