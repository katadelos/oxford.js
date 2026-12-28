import {material,reliefColour} from '../../architecture/materials.js'
import {DoubleSide,Mesh,BufferGeometry,Float32BufferAttribute,MeshLambertMaterial,Vector3} from 'three'
import {mouldings,nearby,patch} from '../../architecture/nearby.js'
import {course} from '../../architecture/geometry/moulding.js'
import {samples} from '../../architecture/geometry/surfaces.js'

export const ash='#d4b888',stone='#dfc99c',lip='#ebd5a9',soffit='#bba079'
export const lead=material('lead','#747b80'),iron=material('iron','#252522')
const tints=new Map()
export function colour(c){
  if(!tints.has(c))tints.set(c,reliefColour(c,'ashlar'))
  return tints.get(c)
}

// The order and basement are independent repeatRelief patterns. Keep
// the long profile runs indexed, split normals only at an actual arris.
export function stonework(f,range=640){
  const draw=mouldings(f,range),surface=patch(f,range)
  const plane=(c,...p)=>draw(colour(c),...p)
  function strip(c,n,section){
    surface(colour(c),samples(n,section))
  }
  function face(c,l,r,b,t,z){
    plane(c,[l,b,z],[r,b,z],[r,t,z],[l,t,z])
  }
  function block(c,l,r,b,t,v,z){
    face(c,l,r,b,t,z)
    face(c,r,l,b,t,v)
    for(const x of [l,r])plane(c,[x,b,v],[x,b,z],[x,t,z],[x,t,v])
    for(const y of [b,t])plane(c,[l,y,v],[r,y,v],[r,y,z],[l,y,z])
  }
  function arch(c,y,profile,n=22,start=-Math.PI/2,end=Math.PI/2){
    for(let j=1;j<profile.length;j++)strip(c,n,t=>{
      const a=start+(end-start)*t
      const point=([r,z])=>[r*Math.sin(a),y+r*Math.cos(a),z]
      return [point(profile[j-1]),point(profile[j])]
    })
  }
  return {f,plane,strip,face,block,arch}
}

// Horizontal soffit, weathered lead cap and raking courses all return
// into the wall. The small window head carries the same shadow lines.
export function pediment(s,y,v,w,h,depth){
  const k=w/6.39,z=v+depth
  s.plane(ash,[-w/2,y,z],[w/2,y,z],[0,y+h,z])
  for(const d of [-1,1])s.plane(stone,[0,y+h,v],[0,y+h,z],[d*w/2,y,z],[d*w/2,y,v])
  const trace=[[-depth,-.086*k],[.10*k,-.086*k],[.13*k,-.035*k],[.23*k,-.035*k],
    [.23*k,.062*k],[.255*k,.091*k],[.255*k,.12*k],[-depth,.12*k]]
  course(s.f,colour(stone),[[-w/2,y,z],[w/2,y,z]],trace)
  const rake=[[-w/2,y+.043*k,z],[0,y+h+.043*k,z],[w/2,y+.043*k,z]]
  course(s.f,colour(lip),rake,trace)
  course(s.f,colour(lead),rake,[[-depth,.12*k],[.286*k,.12*k],[.286*k,.15*k],[-depth,.15*k]])
}

// One sheet per opening, with no opaque or shadow-casting pane behind it.
const glass=new MeshLambertMaterial({color:'#b8c7c9',transparent:true,opacity:.32,depthWrite:false,side:DoubleSide})
glass.forceSinglePass=true
glass.userData.transmit=true
export function panes({vertices,indices}){
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(vertices,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const mesh=new Mesh(g,glass)
  mesh.userData.maxRange=185
  return mesh
}
export function pane(f,z,r,low,high,round=false){
  const {vertices,indices,pose}=nearby(f,'Camera lights',panes)
  const p=new Vector3(),base=vertices.length/3
  function point(x,y){
    p.set(x,y,z).applyMatrix4(pose).toArray(vertices,vertices.length)
    const i=vertices.length/3-1
    if(i>=base+2)indices.push(base,i-1,i)
  }
  if(low<high){point(-r,low);point(r,low)}
  if(round){
    for(let i=0;i<=24;i++)point(r*Math.cos(i*Math.PI/24),high+r*Math.sin(i*Math.PI/24))
  }else{point(r,high);point(-r,high)}
}
