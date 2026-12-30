import * as T from 'three'
import {C,S,world} from '../../survey/southRoads.js'
import {bankPoint,channelDepth} from './channel.js'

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
      const speed=mix(s.speed,e.speed,t)
      const agitation=slope>.02?1:mix(s.turbulence,e.turbulence,t)
      for(const f of fractions){
        const h=(1+f)*.5+(Math.abs(f)===1?f*under:0)
        const [x,z]=world(mix(a,u,h),mix(b,v,h))
        const flow=speed*(1.22-.75*f*f)
        const depth=channelDepth(segment,t,f)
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
