import {BufferGeometry,BufferAttribute,Color,MeshLambertMaterial} from 'three'
import {indexedSurface} from '../core/indexedSurface.js'

// The survey sets out the bed including its joints. Rebate the face to
// meet the dark bedding at the outside of the stone. The bed itself
// reaches its neighbour, even at a mitre or in a thin closing course.
export const pavingPaint=new MeshLambertMaterial({vertexColors:true})
pavingPaint.defines={PAVING:1}
export const flags=['#b5ac99','#baaf99','#a69e91','#b6ab98','#b6afa1','#beb39f','#afa491','#afa699']
export const kerb='#bdb4a1',channel='#877e72'
export const pavingColours=[...flags,kerb,channel]
const palette=pavingColours.map(tint=>new Color(tint))

function stoneMesh(count){
  // Allocate a tile once, including the four separate side normals.
  const n=count*21
  const positions=new Float32Array(3*n),rgb=new Uint8Array(3*n),uv=new Uint8Array(2*n)
  const indices=n<65536?new Uint16Array(84*count):new Uint32Array(84*count)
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
  function face(point,colour,part,length,width){
    const base=id
    // Depths and dressing inferred. The outer arris of a kerb takes
    // the brunt of wheel strikes, the sheltered rear stays square.
    const kerb=part==='kerb',sett=part==='channel'
    const end=Math.min(.17,(sett?.007:.009)/length)
    const side=Math.min(.17,(kerb?.023:.009)/width)
    const back=Math.min(.17,.007/width)
    const bevel=sett?.005:.006
    const corners=[[0,0],[1,0],[1,1],[0,1]]
    const inside=[[end,side],[1-end,side],[1-end,1-back],[end,1-back]]
    const outer=v=>kerb&&!v?.018:bevel
    for(const [u,v] of corners)point(u,v,outer(v),colour,kerb&&!v?183:sett?83:91)
    // A steep first cut opens into a long rolled shoulder on the
    // carriageway side. Keep the bedding continuous around each end.
    for(let i=0;i<4;i++){
      const [u,v]=corners[i],[x,z]=inside[i],lip=kerb&&!v
      point(u+.34*(x-u),v+.34*(z-v),lip?.0055:bevel*.31,colour,lip?246:204)
    }
    for(const [u,v] of inside)point(u,v,0,colour,255)
    point(.5,sett?.64:.5,sett?.005:kerb?0:.002,colour,sett?185:249)
    // Separate the vertical reveal from the rounded bed. A joint has
    // its own thickness, without an imprinted grid over the whole flag.
    for(const [u,v] of corners)point(u,v,outer(v),colour,kerb?216:139)
    for(const [u,v] of corners)point(u,v,.16,colour,75)
    for(let j=0;j<4;j++){
      const a=base+j,b=base+(j+1)%4
      indices.set([a,a+4,b+4,a,b+4,b,a+4,a+8,b+8,a+4,b+8,b+4,a+8,base+12,b+8,
        a+13,b+13,b+17,a+13,b+17,a+17],offset)
      offset+=21
    }
  }
  function cut(data,i){
    const code=data[i+12],tint=pavingColours[code]
    const part=tint===kerb?'kerb':tint===channel?'channel':'flag'
    const span=(a,b)=>Math.hypot(data[i+a]-data[i+b],data[i+a+2]-data[i+b+2])
    function point(u,v,drop,colour,value){
      function at(k){return (data[k]*(1-u)+data[k+3]*u)*(1-v)+(data[k+9]*(1-u)+data[k+6]*u)*v}
      vertex(at(i),at(i+1)-drop,at(i+2),u,v,colour,value)
    }
    face(point,palette[code],part,(span(0,3)+span(6,9))/2,(span(0,9)+span(3,6))/2)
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
  const mesh=stoneMesh(data.length/13)
  for(let i=0;i<data.length;i+=13)mesh.cut(data,i)
  const geometry=mesh.finish()
  if(import.meta.worldCompiler)geometry.userData.paving=data
  return geometry
}

// Three short setts in the run of a single channel stone. Share this
// section through the whole city. Units are scaled by the bed matrix.
export function pavingProfile(part){
  const gauged=part==='channel'||part==='grating'
  const count=gauged?3:1
  const mesh=stoneMesh(part==='grating'?12:count)
  for(let i=0;i<count;i++){
    const tint=1-(gauged?[.038,0,.062][i]:0)
    function piece(x,z,w,d,colour){
      mesh.face((u,v,drop,c,value)=>{
        mesh.vertex((i+x+w*u)/count-.5,.5-drop/.16,z+d*v-.5,u,v,c,value)
      },colour,gauged?'channel':part,w*(gauged?.38:1.1),d*(gauged?.218:part==='kerb'?.19:.86))
    }
    if(part==='grating'&&i===1){
      // One channel block replaced with an iron rim and transverse
      // bars. Recess the throat, keeping the road beneath the openings.
      const iron={r:.21,g:.24,b:.27}
      piece(0,0,1,.117,iron)
      piece(0,.883,1,.117,iron)
      for(let j=0;j<=7;j++)piece(.134*j,.117,.062,.766,iron)
    }else piece(0,0,1,1,{r:tint,g:tint,b:tint})
  }
  return mesh.finish()
}
