import {Color} from 'three'
import {face,pi,sides} from '../../architecture/range.js'
import {gableFace} from '../../architecture/gable.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {patch} from '../../architecture/nearby.js'
import {samples} from '../../architecture/geometry/surfaces.js'
import {stone,slab,oak} from './minsterVillage.js'

const straw=new Color('#968060'),butt=new Color('#806a4f')
function attic(front,x,id,eaves,width,lights,rise,projection){
  const g=face(front,x,projection),base=eaves-.65
  gableFace(g,{width,base,eaves:eaves+.74,rise,wall:stone})
  const f=front.elevation(id,g,{width,base,top:eaves+.74+rise,wall:stone})
  f.opening({id:'light',kind:'casement',x:0,y:eaves+.035,width:width-.43,height:1.04,lights,rows:2})
  f.box(0,eaves+.632,.042,width-.19,.148,.181,oak)
  front.aperture({x,width:width-.08,base,top:eaves,part:id})
  for(const k of sides)g.box(k*(width/2-.083),eaves+.02,-.482,.166,1.39,.964,stone)
  return g
}

export function dormers(xs,broad=false){
  return (frame,{width,depth,eaves,rise,front})=>{
    const wings=[{width:width+.14,depth:depth+.27,z:-depth/2,y:eaves,rise}]
    for(const [i,x] of xs.entries()){
      const w=broad?3.11:1.92,r=broad?1.81:.99
      const g=attic(front,x,'gable-'+i,eaves,w,3,r,.24)
      const length=depth/2+.32
      wings.push({x,y:eaves+.74,z:.32-length/2,width:length,depth:w+.14,rise:r,yaw:pi/2})
      for(const k of sides)g.beam(k*w/2,eaves+.722,.046,0,eaves+.74+r,.046,.113,slab)
    }
    roofPlanes(frame,{wings,colour:slab,thickness:.127})
  }
}

// 'Minster Lovell in 1900', Catesby DAS p.12. The eave swings up
// over the casements, losing the lift by the upper third of the roof.
export function swept(xs,hip=0){
  return (f,{width,depth,eaves,rise,front})=>{
    const a=width/2+.15,b=depth/2+.36,top=eaves+rise
    const stations=[-a,a]
    for(const [i,x] of xs.entries()){
      attic(front,x,'sweep-'+i,eaves,1.35,2,.17,.18)
      for(const u of [-1.84,-1.39,-1.07,-.83,-.62,0,.62,.83,1.07,1.39,1.84])
        if(Math.abs(x+u)<a)stations.push(x+u)
    }
    stations.sort((x,y)=>x-y)
    const draw=patch(f,1400)
    const lift=x=>xs.reduce((m,c)=>{
      const t=Math.min(1,Math.max(0,(Math.abs(x-c)-.54)/1.3))
      return Math.max(m,1.334*(1-t*t*(3-2*t)))
    },0)
    for(const k of sides){
      const slope=samples(7,t=>stations.map(x=>{
        const u=x+hip*t*2.26*Math.max(0,1-(x+a)/3)
        return [u,eaves+.068+rise*t+(k>0?lift(x)*(1-t)**2:0),-depth/2+k*b*(1-t)]
      }))
      draw(straw,slope)
      draw(butt,[[0,0],[-.064,.044],[-.322,.014],[-.408,-.093],[-.4,-.386]].map(([v,d])=>
        slope[0].map(([x,y,z])=>[x,y+v,z+k*d])))
      draw(new Color('#aa936e'),slope.slice(-2).map(row=>row.map(([x,y,z])=>[x,y+.094,z])))
      for(const j of sides){
        const edge=slope.map(row=>row.at(j<0?0:-1))
        draw(butt,[edge,edge.map(([x,y,z])=>[x,y-.25,z])])
      }
    }
    if(hip){
      draw(straw,[[[-a,eaves+.068,.36],[-a,eaves+.068,-depth-.36]],
        [[-a+2.26,top+.068,-depth/2+.003],[-a+2.26,top+.068,-depth/2-.003]]])
      f.box(-a+.06,eaves-.13,-depth/2,.32,.398,depth+.73,'#846c48')
    }
    const l=-a+hip*2.26
    f.box((l+a)/2,top+.13,-depth/2,a-l+.096,.274,.485,'#ac956d')
  }
}
