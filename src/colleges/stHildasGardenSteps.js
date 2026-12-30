import {material,reliefColour} from '../architecture/materials.js'
import {course} from '../architecture/geometry/moulding.js'
import {loft} from '../architecture/geometry/surfaces.js'
import {masonryFaces} from '../architecture/mitredRange.js'
import {groundLevel,sides} from '../architecture/range.js'

const stone=material('ashlar','#c6b497'),bed=material('ashlar','#a4927a')
const tread=reliefColour('#d2c4aa','ashlar'),joint=reliefColour('#95836c','ashlar')

// Taunt POX0150673 (1911), College history fig 6 (1923). The full-width
// porch stair and the little garden flight both have solid raking cheeks.
// Runs fitted to the 1876 plan, risers divided against the local lawn.
// The tread profile, flags and bed joints are construction estimates.
export function gardenSteps(f,start,top,width,count,run){
  const half=width/2,landing=start+.46,foot=landing+run
  const low=Math.max(...[-half,0,half].map(x=>groundLevel(f,x,foot)))
  const rise=(top-low)/count,going=run/count
  f.part('steps',{kind:'steps',x:0,y:(top+low)/2,z:(start+foot)/2,width:width+.61,
    height:top-low,depth:foot-start,count,rise,going})
  const foundation=Math.min(-1,low-.35)
  const core=(x,z,w,d,y,colour)=>f.box(x,(y+foundation)/2,z,w,y-foundation,d,colour)
  // One extra going on the top landing. The nosing covers the bed below
  // it, including the bond across the width of the broader flight.
  const divisions=Math.ceil(width/1.6)
  for(let i=0;i<count;i++){
    const y=top-i*rise,back=i?landing+i*going:start,front=landing+(i+1)*going
    const length=front-back
    core(0,(front+back)/2,width,length,y-.079,bed)
    const profile=[[-length,-.079],[.012,-.079],[.014,-.071],[.021,-.071],[.023,-.079],
      [.03,-.079],[.036,-.073],[.036,-.018],[.033,-.011],[.024,-.007],[-length,0]]
    for(let j=0;j<divisions;j++){
      const a=width*(j/divisions-.5),b=a+width/divisions
      course(f,tread,[[a+.002,y,front],[b-.002,y,front]],profile)
      if(j)f.box(a,y-.044,front-length/2,.004,.061,length+.016,bed)
    }
  }
  // Both skins bear on the same unbroken ramp. Cut the coping stones
  // vertically at their joints so the beds can turn level at the piers.
  const lay=masonryFaces(f,bed)
  for(const k of sides){
    const x=k*(half+.145),heel=landing+.088,toe=foot-.174
    const level=z=>top+.586-(z-heel)*(top-low)/(toe-heel)
    for(const sign of sides){
      const u=x+sign*.145
      const side=[[u,foundation,heel],[u,foundation,toe],[u,level(toe),toe],[u,level(heel),heel]]
      lay(...(sign<0?side:side.reverse()))
    }
    const n=Math.ceil((toe-heel)/.74)
    const cap=z=>{
      const h=level(z)
      // Twin throats just behind the eased edges, with a shallow crown.
      return [[-.18,.015],[-.174,0],[-.161,0],[-.159,.008],[-.152,.008],[-.15,0],
        [.15,0],[.152,.008],[.159,.008],[.161,0],[.174,0],[.18,.015],
        [.18,.119],[.172,.13],[0,.147],[-.172,.13],[-.18,.119]].map(([u,v])=>[x+u,h+v,z])
    }
    for(let i=0;i<n;i++){
      const a=heel+i*(toe-heel)/n,b=heel+(i+1)*(toe-heel)/n
      loft(f,tread,[cap(a),cap(b-.005)],{smooth:false,caps:true})
      loft(f,joint,[cap(b-.005),cap(b)],{smooth:false})
    }
    for(const [a,b,h,w] of [[start,heel,top,.32],[toe,foot+.18,low,.36]]){
      const z=(a+b)/2,d=b-a
      core(x,z,w,d,h+.586,stone)
      const rings=[[.586,0],[.603,.022],[.624,.022],[.624,.039],
        [.715,.039],[.725,.032],[.739,-.017]].map(([v,out])=>{
        const r=w/2+out,end=a===toe?b+out:b
        return [[x-r,h+v,a],[x+r,h+v,a],[x+r,h+v,end],[x-r,h+v,end]]
      })
      loft(f,tread,rings,{smooth:false,caps:true})
    }
  }
  f.obstacle(0,(start+foot)/2,width+.61,foot-start)
}
