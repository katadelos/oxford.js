import * as T from 'three'
import {placed} from '../../core/placement.js'
import {cameraGallery,galleryDeck} from './cameraRoomGallery.js'
import {workshop} from '../../core/scene.js'
import {cameraStore,cameraCases} from './cameraRoomStore.js'
import {cameraStairs,galleryStair} from './cameraRoomStairs.js'
import {cameraReading} from './cameraRoomReading.js'
import {reading,stepRadius,aisle} from './cameraFloor.js'

// One local batch for the cut masonry and paving behind each distance switch.
function interior(m,build,distance,y=0){
  const room=new T.Group(),batch=workshop(room,true,{compact:false})
  // Centre the 26 m room inside one workshop cell. Otherwise every set
  // of fittings splits four ways at the origin. Keep measured points in
  // room coordinates for the shared book atlas and moulding profiles.
  const offset=16,f=placed(batch,offset,offset,0,0)
  f.survey=(x,z)=>[x,z]
  const positions=[],tints=[],indices=[],color=new T.Color()
  function face(paint,...points){
    const i=positions.length/3
    color.set(paint)
    for(const p of points){
      positions.push(...p)
      tints.push(color.r,color.g,color.b)
    }
    indices.push(i,i+1,i+2)
    if(points.length===4)indices.push(i,i+2,i+3)
  }
  f.quad=f.tri=face
  build(f)
  batch.finish()
  if(indices.length){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(tints,3))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    const stone=new T.Mesh(geometry,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
    stone.receiveShadow=true
    f.add(stone)
  }
  // V2 mouldings share a material across the city. Isolate the indoor flag.
  const paints=new Map()
  room.traverse(o=>{
    if(!o.isMesh)return
    const paint=o.material
    if(o.userData.relief){
      if(!paints.has(paint))paints.set(paint,paint.clone())
      o.material=paints.get(paint)
    }
    o.material.defines={...paint.defines,AUDITORIUM:1}
  })
  const lod=new T.LOD()
  lod.position.y=y
  room.position.set(-offset,-y,-offset)
  lod.addLevel(room,0)
  lod.addLevel(new T.Group(),distance)
  m.add(lod)
}
// Gibbs III & XVI. Two colours of stone in the middle, with concentric
// chequers cut to a plain border. The joints of the raised wainscot run
// towards the centre. Exposure of the original pavement in 1905 uncertain.
const pi=Math.PI
function pavement(f){
  const red='#ae6a54',white='#e0d1b8',bed='#bca689'
  const p=(a,r,y=reading)=>[r*Math.sin(a),y,r*Math.cos(a)]
  for(let i=-105;i<105;i++){
    const a=i*pi/120,b=(i+1)*pi/120
    const timber=['#956641','#a16e48','#996941','#9a6942','#a8754d'][Math.abs(i)%5]
    f.quad(timber,p(a,stepRadius,aisle),p(b,stepRadius,aisle),p(b,13.1,aisle),p(a,13.1,aisle))
    f.quad('#75452b',p(a,stepRadius,aisle),p(b,stepRadius,aisle),p(b,stepRadius),p(a,stepRadius))
  }
  function band(inner,outer,n,rows){
    const pos=(i,j)=>p(i*pi/n,inner+(outer-inner)*j/rows)
    for(let j=0;j<=rows;j++)for(let i=j%2;i<2*n;i+=2){
      const c=j%2?red:white
      if(!j)f.tri(c,pos(i-1,j),pos(i+1,j),pos(i,j+1))
      else if(j===rows)f.tri(c,pos(i-1,j),pos(i+1,j),pos(i,j-1))
      else f.quad(c,pos(i-1,j),pos(i,j+1),pos(i+1,j),pos(i,j-1))
    }
  }
  band(.39,1.44,12,6)
  band(1.55,3.23,24,6)
  band(3.51,6.63,48,10)
  for(const [l,r,n] of [[0,.39,24],[1.44,1.55,48],[3.23,3.51,96],[6.63,stepRadius,96]]){
    for(let j=0;j<n;j++){
      const a=j*2*pi/n,b=(j+1)*2*pi/n
      f.quad(l?j%2?'#dcc9ae':'#d9c7ab':red,p(a,l),p(b,l),p(b,r),p(a,r))
    }
  }
  f.cyl(0,reading-.166,0,stepRadius,stepRadius,.32,bed,96)
}
export function cameraRooms(m){
  // Fast mode halves these distances. Retain the actual vaults and piers
  // behind the seven glazed gates long after the casework drops out.
  // The first turn silhouettes against the bookstack from the north gate.
  interior(m,cameraStairs,58,3)
  interior(m,f=>{
    // The lining closes the upper treads and carries the level guard.
    // Keep all three on the same distance switch and centre.
    const layout=galleryDeck()
    pavement(f)
    galleryStair(f,layout)
    cameraGallery(f,layout)
  },42,10)
  interior(m,cameraReading,28,11)
  interior(m,cameraStore,58,3)
  interior(m,cameraCases,28,2)
}
