import {BufferGeometry,BufferAttribute,Color,MeshLambertMaterial,Mesh} from 'three'
import {indexedSurface} from '../core/indexedSurface.js'

// The survey sets out the bed including its joints. Each arris is dressed
// inside that bed, which reaches its neighbour even on a narrow mitre.
export const pavingPaint=new MeshLambertMaterial({vertexColors:true})
pavingPaint.defines={PAVING:1}
export const flags=['#b5ac99','#baaf99','#a69e91','#b6ab98','#b6afa1','#beb39f','#afa491','#afa699']
export const kerb='#bdb4a1',channel='#877e72'
const pebbles=['#a6957d','#918779','#aaa194','#9c9382','#988e7b','#8e8376','#b4a289','#aca69c','#a39582']
export const pavingColours=[...flags,kerb,channel]
export const firstPebble=pavingColours.length
const palette=[...pavingColours,...pebbles].map(tint=>new Color(tint))

// Stations round a stone. Bed u,v in plan, then inset x,z, joint depth
// and face depth, all in mm. Positive z goes towards the building. The
// tops keep a quiet centre on fresh stone. Feet hollow the walking line
// without lowering the sheltered corners or putting a bevel on a drawing
// of a crack. Profiles, wear and individual stone dimensions inferred.
const plain={
  centre:[.57,.42,1],
  edge:[[0,0,10,12,7,1],[.61,0,0,8,6,0],[1,0,-8,9,6,-1],
    [1,1,-7,-7,6,0],[.35,1,0,-9,6,-1],[0,1,8,-8,6,0]]
}
const worn={
  centre:[.46,.53,5],
  edge:[[0,0,12,15,9,1],[.31,0,0,9,7,0],[1,0,-10,10,8,0],
    [1,.55,-23,0,11,3],[1,1,-9,-9,7,-1],[.64,1,0,-10,7,0],
    [0,1,11,-12,7,1],[0,.47,18,0,10,2]]
}
// One lamina has flaked off the right corner. Keep the toe of the
// fracture in the bed and let its two broken faces meet below the lip.
const spall={
  centre:[.62,.39,3],
  edge:[[0,0,11,10,7,0],[.82,0,0,10,8,1],[.914,0,0,16,10,0],
    [.966,0,-8,39,15,2],[1,0,-21,48,18,1],[1,.093,-10,0,10,0],
    [1,1,-8,-10,7,0],[0,1,11,-7,6,-1]]
}
const edging={
  centre:[.47,.32,0],
  edge:[[0,0,9,26,21,2],[.54,0,0,19,17,0],[1,0,-10,28,23,2],
    [1,1,-9,-7,6,0],[0,1,10,-8,6,0]]
}
const struck={
  centre:[.32,.55,2],
  edge:[[0,0,12,32,25,3],[.17,0,0,22,19,0],[.29,0,0,37,27,2],
    [.37,0,0,53,38,6],[.46,0,0,41,28,5],[.53,0,0,21,20,1],
    [1,0,-12,27,21,1],[1,1,-7,-7,6,0],[0,1,9,-8,7,1]]
}
// Setts dish across the run. Continue the low line to the next joint.
const drain={
  centre:[.51,.61,6],
  edge:[[0,0,7,7,5,0],[1,0,-8,8,5,0],[1,.61,-6,0,9,5],
    [1,1,-9,-6,6,0],[0,1,7,-7,6,0],[0,.61,7,0,9,5]]
}
const bar={
  centre:[.5,.5,0],
  edge:[[0,0,2,2,2,0],[1,0,-2,2,2,0],[1,1,-2,-2,2,0],[0,1,2,-2,2,0]]
}
const shapes={flag:plain,worn,spall,kerb:edging,struck,channel:drain}

// River cobbles set on edge, with the broad face upwards. The outer
// eight points meet in the surrounding mortar. Only the head is exposed.
const heads=[
  [[.19,.24,6],[.46,.08,5],[.74,.12,4],[.91,.39,4],[.85,.71,3],[.52,.91,4],[.23,.79,5],[.10,.51,6],[.61,.47,0]],
  [[.21,.19,4],[.48,.13,3],[.74,.24,6],[.92,.55,7],[.77,.83,8],[.55,.87,6],[.14,.75,4],[.08,.45,3],[.35,.43,-2]],
  [[.13,.27,4],[.49,.15,5],[.81,.25,6],[.88,.53,8],[.68,.73,9],[.45,.84,6],[.16,.81,4],[.09,.52,4],[.48,.52,2]]
]
const bed=[[0,0],[.5,0],[1,0],[1,.5],[1,1],[.5,1],[0,1],[0,.5]]

function stoneMesh(count,stations,headsCount=0){
  const n=9*(count-headsCount)+5*stations+17*headsCount
  const positions=new Float32Array(3*n),rgb=new Uint8Array(3*n),uv=new Uint8Array(2*n)
  const indices=new (n<65536?Uint16Array:Uint32Array)(21*stations+72*headsCount)
  let id=0,offset=0
  function vertex(x,y,z,u,v,colour,value){
    const k=3*id
    positions[k]=x;positions[k+1]=y;positions[k+2]=z
    rgb[k]=Math.round(colour.r*value)
    rgb[k+1]=Math.round(colour.g*value)
    rgb[k+2]=Math.round(colour.b*value)
    uv[2*id]=Math.round(255*u);uv[2*id+1]=Math.round(255*v)
    id++
  }
  function pebble(point,colour,head){
    const base=id
    for(const [u,v] of bed)point(u,v,.015,colour,94)
    for(const [u,v,y] of head)point(u,v,y*.001,colour,250-y*4)
    for(let i=0;i<8;i++){
      const a=base+i,b=base+(i+1)%8
      indices.set([a,a+8,b+8,a,b+8,b,a+8,id-1,b+8],offset)
      offset+=9
    }
  }
  function face(point,colour,shape,length,width){
    const {edge,centre}=shape,base=id,n=edge.length
    const lip=shape===edging||shape===struck,iron=shape===bar
    const inset=(mm,span)=>Math.sign(mm)*Math.min(.061,.001*Math.abs(mm)/Math.max(.001,span))
    for(const [u,v,dx,dz,bed,top] of edge){
      const x=inset(dx,length),z=Math.sign(dz)*Math.min(lip?.31:.067,.001*Math.abs(dz)/Math.max(.001,width))
      const roll=lip&&!v
      // Ease a cart wheel over the long roll. A cleft leaves a more
      // abrupt shoulder and a dull lower facet sheltered from wear.
      const cut=bed>12&&!roll?.63:.32
      point(u,v,.001*bed,colour,roll?186:iron?196:89)
      point(u+.36*x,v+.36*z,.001*(top+(bed-top)*cut),colour,roll?241:cut>.5?162:207)
      point(u+x,v+z,.001*top,colour,255)
    }
    const middle=id
    point(centre[0],centre[1],centre[2]*.001,colour,shape===drain?193:249)
    // Share normals along each upright side, never round a square
    // return. On an exposed back the end used to shade across the face.
    function side([u,v,,,bed]){
      point(u,v,.001*bed,colour,lip?218:iron?130:145)
      point(u,v,.16,colour,76)
    }
    for(let j=0;j<n;j++){
      const k=(j+1)%n,a=base+j*3,b=base+k*3
      const [u,v]=edge[j]
      if((u===0||u===1)&&(v===0||v===1))side(edge[j])
      const s=id-2
      side(edge[k])
      indices.set([a,a+1,b+1,a,b+1,b,a+1,a+2,b+2,a+1,b+2,b+1,a+2,middle,b+2,
        s,s+2,s+3,s,s+3,s+1],offset)
      offset+=21
    }
  }
  function cut(data,i,shape){
    const span=(a,b)=>Math.hypot(data[i+a]-data[i+b],data[i+a+2]-data[i+b+2])
    function point(u,v,drop,colour,value){
      function at(k){return (data[k]*(1-u)+data[k+3]*u)*(1-v)+(data[k+9]*(1-u)+data[k+6]*u)*v}
      vertex(at(i),at(i+1)-drop,at(i+2),u,v,colour,value)
    }
    const code=data[i+12]
    if(code>=firstPebble)pebble(point,palette[code],heads[code%heads.length])
    else face(point,palette[code],shape,(span(0,3)+span(6,9))/2,(span(0,9)+span(3,6))/2)
  }
  function finish(){
    const geometry=new BufferGeometry()
    geometry.setAttribute('position',new BufferAttribute(positions,3))
    geometry.setAttribute('color',new BufferAttribute(rgb,3,true))
    geometry.setAttribute('uv',new BufferAttribute(uv,2,true))
    geometry.setIndex(new BufferAttribute(indices,1))
    indexedSurface(geometry)
    return geometry
  }
  return {cut,face,finish,vertex}
}

// One record per bespoke stone. Both the source workshop and the
// streamed city start from the same four corners and palette entry.
export function cutPaving(data){
  let stations=0,cobbles=0
  const pieces=[]
  for(let i=0;i<data.length;i+=13){
    if(data[i+12]>=firstPebble){
      cobbles++
      pieces.push(null)
      continue
    }
    const tint=pavingColours[data[i+12]]
    const span=Math.hypot(data[i+3]-data[i],data[i+5]-data[i+2])
    const width=Math.hypot(data[i+9]-data[i],data[i+11]-data[i+2])
    const lot=Math.floor(Math.abs(73*data[i]+47*data[i+2]))
    const shape=tint===channel?drain:tint===kerb?(span>.6&&lot%11===0?struck:edging):
      span<.54||width<.34?plain:lot%17===0?spall:lot%4===0?worn:plain
    pieces.push(shape)
    stations+=shape.edge.length
  }
  const mesh=stoneMesh(pieces.length,stations,cobbles)
  for(let i=0;i<pieces.length;i++)mesh.cut(data,i*13,pieces[i])
  const geometry=mesh.finish()
  if(import.meta.worldCompiler)geometry.userData.paving=data
  return geometry
}

export function layPaving(frame,data){
  const mesh=new Mesh(cutPaving(new Float32Array(data)),pavingPaint)
  mesh.receiveShadow=true
  frame.add(mesh)
}

// Three short setts occupy one course of channel. The gully casting
// replaces the middle block. Its rebated frame wraps round all four sides
// and the seven loose bars stand below the rubbing edge on the two rails.
export function pavingProfile(part){
  const grate=part==='grating',gauged=part==='channel'||grate
  const shape=gauged?drain:shapes[part],count=gauged?3:1
  const mesh=grate?stoneMesh(13,2*drain.edge.length+11*bar.edge.length):stoneMesh(count,count*shape.edge.length)
  for(let i=0;i<count;i++){
    const tint=1-(gauged?[.038,0,.062][i]:0)
    function piece(x,z,w,d,colour,profile=shape,sink=0){
      mesh.face((u,v,drop,c,value)=>{
        mesh.vertex((i+x+w*u)/count-.5,.5-(drop+sink)/.16,z+d*v-.5,u,v,c,value)
      },colour,profile,w*(gauged?.38:1.1),d*(gauged?.218:shape===edging||shape===struck?.19:.86))
    }
    if(grate&&i===1){
      const iron={r:.21,g:.24,b:.27}
      for(const z of [0,.897])piece(0,z,1,.103,iron,bar)
      for(const x of [0,.94])piece(x,.103,.06,.794,iron,bar)
      for(let j=0;j<7;j++)piece(.119+j*.118,.103,.054,.794,iron,bar,.002)
    }else piece(0,0,1,1,{r:tint,g:tint,b:tint})
  }
  return mesh.finish()
}
