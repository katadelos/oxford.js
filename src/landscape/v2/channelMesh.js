import * as T from 'three'
import {C,S,world} from '../../survey/southRoads.js'
import {bankPoint,bankRows} from './channel.js'
import {deposits} from '../../water/bankDeposits.js'
import {indexedSurface} from '../../core/indexedSurface.js'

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
      // Extend just under the outer edge of the cut. The vertical
      // waterline can recede from the surveyed curve at a scour pocket.
      const under=slope<.02?.46/Math.hypot(u-a,v-b):0
      const dx=mix(s.dx,e.dx,t),dz=mix(s.dz,e.dz,t)
      const speed=mix(s.speed,e.speed,t),bend=mix(s.bend,e.bend,t)
      const agitation=slope>.02?1:mix(s.turbulence,e.turbulence,t)
      for(const f of fractions){
        const h=(1+f)*.5+(Math.abs(f)===1?f*under:0)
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
export function fringe(segment,material,stones){
  const {s}=segment
  const position=[],colour=[],index=[],uv=[]
  const origin=world(s.a,s.b)
  const washed=deposits(position,colour,uv,index,null,...origin,stones)
  const turf=new T.Color(0x768143),gravel=new T.Color(0xb5a482)
  const loam=new T.Color(0x805d3d),wet=new T.Color(0x654f39),tint=new T.Color()
  function triangle(a,b,c){
    index.push(a,b,c)
    washed(a,b,c)
  }
  for(const side of [-1,1]){
    let prev=-1
    for(const row of bankRows(segment,side)){
      if(!row){prev=-1;continue}
      const {station,points,y}=row
      const light=.92+.09*Math.sin(station*3.2)+.07*Math.sin(station*.56)
      const k=position.length/3
      for(const [a,b,h,d,g,grass] of points){
        const [x,z]=world(a,b)
        const shade=light*(d<0?.73:1)
        tint.copy(wet).lerp(loam,T.MathUtils.smoothstep(h-y,.012,.24))
          .lerp(gravel,g).lerp(turf,grass)
        position.push(x-origin[0],h,z-origin[1])
        colour.push(tint.r*shade,tint.g*shade,tint.b*shade)
        uv.push(h-y,g)
      }
      if(prev!==-1)for(let j=1;j<points.length;j++){
        const l=prev+j,r=k+j
        if(side===-1){
          triangle(l-1,l,r-1)
          triangle(r-1,l,r)
        }else{
          triangle(l-1,r-1,l)
          triangle(r-1,r,l)
        }
      }
      prev=k
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colour,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index)
  indexedSurface(g)
  const mesh=new T.Mesh(g,material)
  mesh.name='River · drawdown, shingle and turf'
  mesh.position.set(origin[0],0,origin[1])
  mesh.receiveShadow=mesh.userData.level=true
  return mesh
}

export function channelMargins(scene,reaches,material){
  const groups=[]
  for(const reach of reaches)for(const segment of reach.segments){
    const {s,e,length}=segment
    const [x,z]=world((s.a+e.a)/2,(s.b+e.b)/2)
    groups.push({segment,x,z,r:length*.5+10})
  }
  const waiting=[]
  let px=Infinity,pz=Infinity
  return eye=>{
    if(Math.abs(px-eye.x)+Math.abs(pz-eye.z)>=8){
      px=eye.x;pz=eye.z
      waiting.length=0
      for(const g of groups){
        g.distance=Math.hypot(g.x-px,g.z-pz)-g.r
        if(!g.mesh&&g.distance<175)waiting.push(g)
        else if(g.mesh&&g.distance>210){
          scene.remove(g.mesh)
          g.mesh.geometry.dispose()
          g.mesh=null
        }
      }
      waiting.sort((a,b)=>b.distance-a.distance)
    }
    if(!waiting.length)return
    const start=performance.now()
    while(waiting.length){
      const g=waiting.pop()
      g.mesh=fringe(g.segment,material)
      scene.add(g.mesh)
      // sceneDetail freezes the city's parent transforms before the
      // first walk. A margin streamed afterwards must publish its own.
      g.mesh.updateMatrixWorld(true)
      if(performance.now()-start>2.5)break
    }
  }
}
