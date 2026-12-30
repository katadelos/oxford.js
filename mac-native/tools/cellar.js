// The private stair has its own coordinate frame, camera and four fixed lamps.
// Preserve the room builder's actual meshes, fabric canvases and moving groups.
import {Matrix3,Vector3} from 'three'
import {cellar as room} from '../../src/districts/central/cellar.js'
import {threshold,outside,chairs,depth,floor,run,steps} from '../../src/districts/central/cellarPlan.js'

export async function cellar(write,{elevation}){
  const top=elevation(...outside)+.025
  const {scene,keys,hammer}=room(top)
  scene.updateMatrixWorld(true)
  const keycaps=document.createElement('canvas')
  keycaps.width=keycaps.height=384
  const bank=keycaps.getContext('2d')
  const moving=new Map([[hammer,3]])
  for(const [letter,cap] of keys){
    const id=letter.charCodeAt(0)
    moving.set(cap,id|(Math.round(-cap.matrixWorld.elements[13]*1e5)<<8))
  }

  const images=[keycaps],lamps=[],shadows=[],parts=[]
  let pages=0,vertices=0
  scene.traverse(mesh=>{
    if(mesh.isPointLight)lamps.push([...mesh.position,mesh.intensity])
    if(!mesh.isMesh)return
    const {geometry,material}=mesh
    const {map,color}=material
    const image=map?.image
    if(material.transparent&&image){
      shadows.push([mesh.position.x,mesh.position.z,geometry.parameters.width,geometry.parameters.height])
      return
    }
    let kind=0
    if(image){
      if(image.width===768){
        kind=16+pages
        moving.set(mesh.parent,++pages)
      }else if(image.width===64){
        const id=(moving.get(mesh.parent)&255),i=id<65?id-48:id-65+10
        bank.drawImage(image,i%6*64,Math.floor(i/6)*64)
        kind=32+i
      }else{
        kind=({128:8,256:9,512:10,900:11})[image.width]
        if(!kind)throw Error('Unknown cellar material')
        images[kind-7]=image
      }
    }else if(material.transparent)kind=15
    else if(material.isMeshBasicMaterial)kind=2
    else if(material.metalness>0)kind=1
    else{
      const hex=color.getHexString()
      if(['91502e','60321d','753d21','234338','173834'].includes(hex))kind=3
      if(['923736','af5140','b34d40'].includes(hex))kind=4
      if(hex==='bc6338')kind=5
      if(hex==='161b20')kind=6
      if(hex==='236046')kind=7
    }
    // Keep the bulb and the closed drum around the desk bulb out of its
    // own depth map. Everything else, including the leads, casts shadows.
    const order=kind===15?2:kind===2||kind===7?1:0
    parts.push({mesh,kind,order})
    vertices+=geometry.attributes.position.count
  })
  if(pages!==2||lamps.length!==4||shadows.length!==3||images.length!==5)throw Error('Incomplete cellar')
  const data=new Float32Array(vertices*10),bits=new Uint32Array(data.buffer)
  const indices=[],counts=[0,0,0]
  const v=new Vector3(),normal=new Matrix3()
  let base=0
  // The roll meshes precede their sheets in scene traversal. Resolve each
  // transform group only after finding both sheets.
  for(const {mesh,kind,order} of parts.sort((a,b)=>a.order-b.order)){
    const {geometry,material,matrixWorld}=mesh
    const {position,uv,normal:n}=geometry.attributes
    const paint=material.color.getHex()|(kind<<24)
    const bone=moving.get(mesh)??moving.get(mesh.parent)??0
    normal.getNormalMatrix(matrixWorld)
    for(let i=0;i<position.count;i++){
      const j=(base+i)*10
      v.fromBufferAttribute(position,i).applyMatrix4(matrixWorld).toArray(data,j)
      v.fromBufferAttribute(n,i).applyNormalMatrix(normal).toArray(data,j+3)
      data[j+6]=uv.getX(i)*(material.map?.repeat.x??1)
      data[j+7]=(1-uv.getY(i))*(material.map?.repeat.y??1)
      bits[j+8]=paint
      bits[j+9]=bone
    }
    const index=geometry.index?.array
    const count=index?.length??position.count
    for(let i=0;i<count;i++)indices.push(base+(index?index[i]:i))
    counts[order]+=count
    base+=position.count
  }
  await write('cellar.json',JSON.stringify({threshold,outside,chairs,depth,floor,run,steps,top,
    lamps,shadows,hammer:new Vector3().setFromMatrixPosition(hammer.matrixWorld).toArray(),
    vertices,counts,sizes:images.map(c=>[c.width,c.height])}))
  await write('cellar.bin',data)
  await write('cellar.bin',new Uint32Array(indices))
  for(const image of images)await write('cellar.bin',image.getContext('2d').getImageData(0,0,image.width,image.height).data)
}
