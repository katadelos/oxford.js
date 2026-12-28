import * as T from 'three'
import {C,S,world} from '../../survey/southRoads.js'
import {bankPoint,bankRows} from './channel.js'

const mix=(a,b,t)=>a+(b-a)*t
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

// Follow bends continuously. Drop the lip where a second channel cuts
// through it. The innermost vertex is below the pool even on dry turns.
function fringe(segment,material){
  const {s}=segment
  const position=[],colour=[],index=[]
  const turb=s.turbulence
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
    for(const row of bankRows(segment,side)){
      if(!row){prev=-1;continue}
      const {x,z,y,v,w,station,bar,ledge,ht,points}=row
      const light=.82+.19*Math.sin(station*3.2)+.12*Math.sin(station*.56)
      const k=position.length/3
      const tints=[wet,wet,bar?gravel:loam,wet,bar?gravel:loam,bar?gravel:turf,turf,turf,loam]
      for(let j=0;j<points.length;j++){
        const [a,b,h]=points[j]
        vertex(a,b,h,tints[j],light)
      }
      if(prev!==-1)for(let j=1;j<points.length;j++){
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
          // Bed each stone in the lip it actually rests on.
          const base=mix(points[2][2],points[3][2],(d-ledge+.02)/.24)-.014,p=position.length/3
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
