import * as T from 'three'
import {C,S,world} from '../../survey/southRoads.js'
import {channelAt} from './channel.js'

const mix=(a,b,t)=>a+(b-a)*t
// Fair the two bank offsets separately. Limit the inward sweep so
// the rendered shore stays within the width of the graded margin.
function bankEnd(s,side){
  const r=side*s.mitre*s.width*.5
  return [s.a+s.dz*r,s.b-s.dx*r]
}
function bankPoint({s,e,length,slope},side,t){
  const [a,b]=bankEnd(s,side),[u,v]=bankEnd(e,side)
  let x=mix(a,u,t),z=mix(b,v,t)
  if(slope<.02){
    const h=Math.hypot(u-a,v-b)*.87
    const dx=t*(1-t)*((1-t)*(s.dx*h-(u-a))-t*(e.dx*h-(u-a)))
    const dz=t*(1-t)*((1-t)*(s.dz*h-(v-b))-t*(e.dz*h-(v-b)))
    const f=1/Math.max(1,Math.hypot(dx,dz)/.86)
    const station=s.station+length*t
    const drift=side*Math.sin(Math.PI*t)*(.21*Math.sin(station*.493+side)+.1*Math.cos(station*1.167))
    x+=f*dx+drift*mix(s.dz,e.dz,t)
    z+=f*dz-drift*mix(s.dx,e.dx,t)
  }
  return [x,z]
}

// One cross-section defines the bed, the shoals and the shading stream.
// UV = downstream velocity in world metres/sec. RGB = depth, turbulence,
// channel marker. The shared lock chamber material has no channel marker.
export function channelSurface({segments},material){
  const position=[],uv=[],colour=[],index=[]
  const fractions=[-1,-.88,-.64,-.3,0,.3,.64,.88,1],n=fractions.length
  for(const segment of segments){
    const {s,e,length,slope}=segment
    const rows=Math.max(3,Math.ceil(length/2))
    for(let i=position.length?1:0;i<=rows;i++){
      const t=i/rows
      const [a,b]=bankPoint(segment,-1,t),[u,v]=bankPoint(segment,1,t)
      const dx=mix(s.dx,e.dx,t),dz=mix(s.dz,e.dz,t)
      const speed=mix(s.speed,e.speed,t),bend=mix(s.bend,e.bend,t)
      const agitation=slope>.02?1:mix(s.turbulence,e.turbulence,t)
      for(const f of fractions){
        const h=(1+f)*.5
        const [x,z]=world(mix(a,u,h),mix(b,v,h))
        const flow=speed*(1.22-.75*f*f)
        const depth=mix(s.depth,e.depth,t)*(1-f*f)*(1+.29*bend*f)
        const k=position.length/3
        position.push(x,mix(s.y,e.y,t),z)
        uv.push((dx*C-dz*S)*flow,(dx*S+dz*C)*flow)
        colour.push(depth,agitation,-1)
        if(k>=n&&k%n)index.push(k-n-1,k-n,k-1,k-1,k-n,k)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(colour,3))
  geo.setIndex(index)
  const mesh=new T.Mesh(geo,material)
  mesh.name='River · current and shoals'
  return mesh
}

// New Mill. The banks of the bywash start behind the masonry returns.
// On the main stream take a separate bite out of the bank at the inlet.
function inSluice(x,z){
  if(Math.abs(x+16806.25)>10||Math.abs(z+4541)>10)return false
  const a=x+16806.25,b=z+4541,w=Math.hypot(5.5,10)
  const u=(5.5*a+10*b)/w,v=(5.5*b-10*a)/w
  return v> -3.3&&v<2.25&&(Math.abs(u)<5.24||v< -2.19&&Math.abs(u)<6.1)
}

// Follow bends continuously. Drop the lip where a second channel cuts
// through it. The innermost vertex is below the pool even on dry turns.
function fringe(segment,material){
  const {s,e,length}=segment
  const position=[],colour=[],index=[]
  const turb=s.turbulence
  const slices=Math.ceil(length/.45)
  const origin=world(s.a,s.b)
  function vertex(a,b,y,c,light){
    const [x,z]=world(a,b)
    position.push(x-origin[0],y,z-origin[1])
    colour.push(c.r*light,c.g*light,c.b*light)
  }
  const turf=new T.Color(0x768143),gravel=new T.Color(0xb5a482)
  const loam=new T.Color(0x715337),wet=new T.Color(0x574431)
  const rush=new T.Color(0x819047),straw=new T.Color(0xb69a50)
  let seed=Math.floor((s.a*31+s.b*7)*100)
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  for(const side of [-1,1]){
    let prev=-1
    for(let i=0;i<=slices;i++){
      const t=i/slices,[x,z]=bankPoint(segment,side,t),y=mix(s.y,e.y,t)
      const v=side*mix(s.dz,e.dz,t),w=-side*mix(s.dx,e.dx,t)
      const station=mix(s.station,e.station,t)
      const near=channelAt(x,z)
      if(!near||near.distance< -1.18||Math.abs(near.y-y)>.19||inSluice(x,z)){prev=-1;continue}
      const ledge=.12*Math.sin(station*1.56)+.13*Math.sin(station*.48)+.08*Math.sin(station*5.2)
      const light=.82+.19*Math.sin(station*3.2)+.12*Math.sin(station*.56)
      const k=position.length/3
      const bar=side*mix(s.bend,e.bend,t)<-.17
      // Carry the turf back down into the coarse ground, not a vertical
      // ribbon standing proud of the meadow. Low bars widen into fans.
      const roll=Math.sin(station*.42+side),shelf=.17*Math.cos(station*.76)+.11*roll
      const ht=(bar?.135:.28)+.086*roll+.046*Math.cos(station*4.71)
      for(const [d,h,c] of [[-.67,-.21,wet],[-.18+ledge,.026,wet],
        [.11+ledge,ht*.62,bar?gravel:loam],[.46+ledge+shelf*.6,ht,bar?gravel:turf],
        [1.09+shelf,ht+.014,turf],[1.71+shelf,ht-.16,turf],[2.28+shelf,-.61,loam]]){
        vertex(x+v*d,z+w*d,y+h,c,light)
      }
      if(prev!==-1)for(let j=1;j<7;j++){
        const l=prev+j,r=k+j
        if(side===-1)index.push(l-1,l,r-1,r-1,l,r)
        else index.push(l-1,r-1,l,r-1,r,l)
      }
      prev=k
      // Keep reed beds out of cutwaters and approaches. Patches of
      // shingle interrupt the tall rushes on the inside of a bend.
      if(x< -17012||z> -4585&&x> -16862&&!(z< -4543&&x< -16809)||turb>.46)continue
      const cover=Math.sin(station*.21+side)+.46*Math.sin(station*.84)+.28*Math.sin(station*3.)
      if(bar||cover<-.55){
        for(let j=0;j<4;j++){
          const r=.023+.084*rand(),d=rand()*.21+ledge
          const u=x+v*d+w*.32*(rand()-.5),l=z+w*d+v*.32*(rand()-.5)
          const base=y+.046+Math.max(0,d-ledge+.16)*.27,p=position.length/3
          vertex(u,l,base+r*.65,gravel,light*.85)
          for(let k=0;k<5;k++){
            const a=k*1.256637
            vertex(u+Math.cos(a)*r,l+Math.sin(a)*r*.7,base-r*.34,gravel,light*(.45+.47*rand()))
            index.push(p,p+1+(k+1)%5,p+1+k)
          }
        }
        if(cover<-.75)continue
      }
      const tall=cover>.21&&(!bar||cover>.92)
      const h=tall?.57+.58*rand():.16+.26*rand()
      for(let j=0;j<(tall?18:9);j++){
        const angle=j*2.4,dx=Math.cos(angle),dz=Math.sin(angle)
        const off=tall?-.46+.59*rand():.36+.51*rand()
        const u=x+.24*dx+off*v,r=z+.24*dz+off*w
        const base=y+(tall?-.14:ht-.13)
        const size=h*(.52+.53*rand()),p=position.length/3,leaf=rand()<.16?straw:rush
        const spread=tall?.018:.026
        vertex(u-dz*spread,r+dx*spread,base,leaf,.51)
        vertex(u+dz*spread,r-dx*spread,base,leaf,.63)
        vertex(u+dx*.1-dz*spread*.61,r+dz*.1+dx*spread*.61,base+size*.61,leaf,.89)
        vertex(u+dx*.1+dz*spread*.61,r+dz*.1-dx*spread*.61,base+size*.61,leaf,.91)
        vertex(u+dx*.31+s.dx*.11,r+dz*.31+s.dz*.11,base+size,leaf,1.15)
        index.push(p,p+1,p+2,p+2,p+1,p+3,p+2,p+3,p+4)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colour,3))
  g.setIndex(index)
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,material)
  mesh.name='River · drawdown, shingle and rushes'
  mesh.position.set(origin[0],0,origin[1])
  mesh.receiveShadow=mesh.userData.level=true
  return mesh
}

export function channelMargins(scene,reaches){
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const groups=[]
  for(const reach of reaches)for(const segment of reach.segments){
    const {s,e,length}=segment
    const [x,z]=world((s.a+e.a)/2,(s.b+e.b)/2)
    groups.push({segment,x,z,r:length*.5+10})
  }
  let px=Infinity,pz=Infinity
  return eye=>{
    if(Math.abs(px-eye.x)+Math.abs(pz-eye.z)<8)return
    px=eye.x;pz=eye.z
    for(const g of groups){
      const distance=Math.hypot(g.x-px,g.z-pz)-g.r
      if(!g.mesh&&distance<175){
        g.mesh=fringe(g.segment,material)
        scene.add(g.mesh)
        // sceneDetail freezes the city's parent transforms before the
        // first walk. A margin streamed afterwards must publish its own.
        g.mesh.updateMatrixWorld(true)
      }else if(g.mesh&&distance>210){
        scene.remove(g.mesh)
        g.mesh.geometry.dispose()
        g.mesh=null
      }
    }
  }
}
