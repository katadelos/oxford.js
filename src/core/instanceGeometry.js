import * as T from 'three'

// Visibility streams and illuminated windows wrap a shared shape. Only
// the instance attribute belongs to the wrapper, not the vertex buffers.
export function disposeInstanceShape(shape){
  shape.setIndex(null)
  for(const name in shape.attributes)if(name!=='fixture')shape.deleteAttribute(name)
  shape.dispose()
}

export function unitBox(){
  // Positive faces first. The street shader can select the visible
  // member of each opposing pair without submitting the other three.
  const shape=new T.BoxGeometry(),index=shape.index.array
  const faces=[0,2,4,1,3,5]
  shape.setIndex(faces.flatMap(i=>Array.from(index.subarray(i*6,i*6+6))))
  return shape
}

// Static workshop transforms have a constant last row. Three divides
// itemSize across the four matrix locations, so each column uploads xyz.
// Restore the row for bounds, lighting and flight collision queries.
export class AffineInstances extends T.InstancedMesh{
  constructor(geometry,material,count){
    super(geometry,material,0)
    this.count=count
    this.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(12*count),12)
  }
  getMatrixAt(index,matrix){
    readAffine(this.instanceMatrix.array,index,matrix)
  }
}

export function readAffine(source,index,matrix){
  const m=matrix.elements
  for(let i=index*12,j=0;j<16;i+=3,j+=4){
    m[j]=source[i];m[j+1]=source[i+1];m[j+2]=source[i+2]
    m[j+3]=j===12?1:0
  }
}
