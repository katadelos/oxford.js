import {streetDirectory} from '../../src/core/streetDirectory.js'
import * as T from 'three'
import {cityArchive} from '../../src/core/cityArchive.js'
import {reserveTerrain,heightAt} from '../../src/landscape/terrain.js'
import {world,angle} from '../../src/survey/southRoads.js'
import {setts} from '../../src/landscape/sett.js'
import {grainPixels} from '../../src/lighting/grain.js'

const [x,z]=world(384,309)
const yaw=57*Math.PI/180+angle
// Sampled from the High Street walk, including the kerb and shopfront stop.
const walk=[
  [0,-32.186,2.765,52.698],[2,-27.36,2.644,51],[3.5,-23.68,2.565,49.7],
  [5.2,-19.52,2.498,48.24],[6.2,-17.11,2.498,47.39],[6.3,-16.86,2.588,47.3],
  [8.8,-10.8,2.588,45.16],[8.9,-10.55,2.498,45.07],[9.25,-9.698,2.498,44.833]
]
export function pose(camera,seconds){
  // Back away along the same path so the final seconds still measure motion.
  const end=walk.at(-1)[0]
  if(seconds>end)seconds=2*end-seconds
  let i=1
  while(i<walk.length-1&&seconds>walk[i][0])i++
  const a=walk[i-1],b=walk[i],f=Math.min(1,(seconds-a[0])/(b[0]-a[0]))
  camera.position.set(a[1]+f*(b[1]-a[1]),a[2]+f*(b[2]-a[2]),a[3]+f*(b[3]-a[3]))
  camera.rotation.set(0,-yaw,0,'YXZ')
  camera.updateMatrixWorld()
}

const source=document.getElementById('terrain')
const packet=file=>new URL(file,source.href).href
async function read(name,options,columns){
  const unpack=cityArchive(name.endsWith('.bin')?packet(name):source.asset('desktop/'+name+'.bin').href,{
    columns:columns===undefined?undefined:packet(columns)
  })
  for(const pending of unpack(options))if(pending)await pending
}

// Freeze the street geometry once for both renderers. Keep the original
// indexed triangles, including the returns, backs and sides of each box.
export async function street(status){
  const shared={shapes:[],paints:[],textures:[]}
  const [directory,packets]=await Promise.all([source.payload('desktop/tiles.bin'),source.payload('desktop/packets.bin'),
    reserveTerrain(x,z),read('shared',{resources:shared})])
  const tiles=Array.from(streetDirectory(directory,packets))
  const ids=[]
  for(const [i,{bounds:[a,b,c,d]}] of tiles.entries()){
    if(a<x+245&&c>x-30&&b<z+95&&d>z-65)ids.push(i)
  }
  const libraries=new Set(ids.flatMap(i=>tiles[i].libraries??[]))
  await Promise.all([...libraries].map(id=>read('shapes-'+id,{resources:shared})))
  const batch=new T.Group()
  let cursor=0
  async function load(){
    while(cursor<ids.length){
      const i=ids[cursor++],group=new T.Group()
      status.textContent='Loading High Street · '+cursor+' / '+ids.length+' packets'
      await read(tiles[i].packet,{group,shared},tiles[i].columns)
      batch.add(group)
    }
  }
  await Promise.all([load(),load(),load()])
  batch.updateMatrixWorld(true)
  const camera=new T.PerspectiveCamera(74,Math.max(2,innerWidth/innerHeight),.05,260)
  pose(camera,0)
  const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const sphere=new T.Sphere(),matrix=new T.Matrix4(),normal=new T.Matrix3()
  const p=new T.Vector3(),n=new T.Vector3(),tint=new T.Color(),colour=new T.Color()
  const signs=document.createElement('canvas')
  signs.width=2048;signs.height=2048
  const ctx=signs.getContext('2d')
  let sign=0
  let vertices=new Float32Array(8*262144),indices=new Uint32Array(524288)
  let v=0,k=0
  function grow(a,size){
    if(size<=a.length)return a
    const next=new a.constructor(Math.max(a.length*2,size))
    next.set(a)
    return next
  }
  function emit(mesh,i){
    const {geometry:g,material:m,userData:data}=mesh
    if(!g.attributes.position)return
    if(!g.attributes.normal)g.computeVertexNormals()
    const {position,normal:normals,color,sectionOffset,uv}=g.attributes
    if(mesh.isInstancedMesh){
      mesh.getMatrixAt(i,matrix)
      matrix.premultiply(mesh.matrixWorld)
    }else matrix.copy(mesh.matrixWorld)
    if(!g.boundingSphere)g.computeBoundingSphere()
    sphere.copy(g.boundingSphere).applyMatrix4(matrix)
    if(!data.level)sphere.center.y+=heightAt(sphere.center.x,sphere.center.z)
    if(!frustum.intersectsSphere(sphere))return
    const d=Math.max(0,sphere.distanceToPoint(camera.position)-24)
    if(d>210||d>(data.maxRange??Infinity)*1.6)return
    if(data.levels&&d>0&&d>(data.levels.find(level=>i<level.count)?.range??Infinity)*1.6)return
    // Retain the street and roofline, without adjoining courtyards.
    if(sphere.center.z<z-40-sphere.radius||sphere.center.z>z+75+sphere.radius)return
    let kind=m.defines?.PANE||m.defines?.BOND===-.25?4:m.defines?.BOND===4?0:m.defines?.BOND??0
    if(data.lazyTexture?.[0]==='sign'&&sign<256){
      mesh.onBeforeRender()
      const {width,height,data:bytes}=m.map.image
      const source=document.createElement('canvas')
      source.width=width;source.height=height
      source.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(bytes),width,height),0,0)
      ctx.drawImage(source,sign%8*256,Math.floor(sign/8)*64,256,64)
      kind=16+sign++
    }
    if(mesh.instanceColor)mesh.getColorAt(i,tint)
    else tint.copy(m.color)
    normal.getNormalMatrix(matrix)
    const base=v/8
    vertices=grow(vertices,v+position.count*8)
    const e=matrix.elements
    const sx=sectionOffset?1/Math.hypot(e[0],e[1],e[2])-1/1.2:0
    const sy=sectionOffset?1/Math.hypot(e[4],e[5],e[6])-1/1.8:0
    for(let j=0;j<position.count;j++){
      p.fromBufferAttribute(position,j)
      n.fromBufferAttribute(normals,j)
      if(sectionOffset){
        p.x+=sectionOffset.getX(j)*sx
        p.y+=sectionOffset.getY(j)*sy
      }
      p.applyMatrix4(matrix)
      if(!data.level)p.y+=heightAt(p.x,p.z)
      let surface=kind
      if(mesh.finishes&&!kind&&Math.abs(n.y)<.1){
        surface=(mesh.finishes[i]>>(Math.abs(n.x)>.5?0:3))&7
      }
      n.applyNormalMatrix(normal)
      colour.copy(tint)
      if(color)colour.multiply(new T.Color().fromBufferAttribute(color,j))
      if(kind>=16)colour.setRGB(uv.getX(j),1-uv.getY(j),0)
      vertices[v++]=p.x;vertices[v++]=p.y;vertices[v++]=p.z
      vertices[v++]=surface
      vertices[v++]=colour.r;vertices[v++]=colour.g;vertices[v++]=colour.b
      // Octahedral face normals stored as two exact 12-bit integers.
      n.divideScalar(Math.abs(n.x)+Math.abs(n.y)+Math.abs(n.z)||1)
      const u=n.z<0?(1-Math.abs(n.y))*Math.sign(n.x||1):n.x
      const w=n.z<0?(1-Math.abs(n.x))*Math.sign(n.y||1):n.y
      vertices[v++]=Math.round((u+1)*2047.5)+4096*Math.round((w+1)*2047.5)
    }
    const index=g.index?.array,count=index?.length??position.count
    indices=grow(indices,k+count*(m.side===T.DoubleSide?2:1))
    for(let j=0;j<count;j+=3){
      const a=base+(index?index[j]:j),b=base+(index?index[j+1]:j+1),c=base+(index?index[j+2]:j+2)
      if(m.side!==T.BackSide){indices[k++]=a;indices[k++]=b;indices[k++]=c}
      if(m.side!==T.FrontSide){indices[k++]=c;indices[k++]=b;indices[k++]=a}
    }
  }
  batch.traverseVisible(o=>{
    if(!o.isMesh||o.material.transparent||o.userData.proxy||o.userData.plant||o.userData.field)return
    for(let i=0;i<(o.isInstancedMesh?o.count:1);i++)emit(o,i)
  })
  const ground=new T.PlaneGeometry(512,512,256,256).rotateX(-Math.PI/2)
  const road=new T.Mesh(ground,new T.MeshBasicMaterial({color:0xffffff}))
  road.material.defines={BOND:8}
  road.position.set(x+100,0,z+16)
  road.updateMatrixWorld()
  emit(road,0)
  return {vertices:vertices.subarray(0,v),indices:indices.subarray(0,k),signs,
    mineral:grainPixels(),stone:setts().image.data,centre:new T.Vector3(x+30,0,z-10)}
}
