import {Color,Matrix4,Vector3} from 'three'
import {placed} from '../core/placement.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {cap,samples} from '../architecture/geometry/surfaces.js'
import {random,treeSeed} from '../landscape/v2/random.js'
import {plantForm,shrub} from '../landscape/trees.js'
import {evergreen} from '../landscape/v2/ashmoleanEvergreen.js'
import {foliage} from '../landscape/v2/hedgeLeaves.js'
import {terrace} from './ashmoleanLevels.js'

const {cos,sin,PI}=Math,tau=2*PI,grass=terrace+.034
const green=['#728444','#83904d','#92994e','#859146','#748342','#687a38','#919b53'].map(c=>new Color(c))

export function courtTrees(f){
  const soil=placed(f,0,0,0,grass),material=foliage('yew')
  const form={...evergreen(false),material,species:'yew',distant:evergreen(true),farMaterial:material,farDistance:71}
  for(const [x,z,h,tint] of [[-8.24,15.58,6.814,0x3f633a],[8.09,15.703,6.426,0x47693d]]){
    const matrix=new Matrix4().makeRotationY(x)
    matrix.scale(new Vector3(h,h,h*.967)).setPosition(x,0,z)
    plantForm(soil,x,z,h,form,matrix,new Color('#644f3c'),new Color(tint))
    f.obstacle(x,z,.352,.352)
    const draw=mouldings(f,90)
    cap(draw,new Color('#524633'),samples(28,t=>[x+cos(t*tau)*1.013,grass+.006,z+sin(t*tau)*.981],true))
    for(let i=0;i<13;i++){
      const a=i*tau/13
      shrub(soil,x+.814*sin(a),z+.789*cos(a),.306+.117*sin(2.4*i))
    }
  }
}

// The turf is up on the building's terrace, clear of the ground atlas.
// Keep the straight lines of the mower. The edge is cut by hand round
// the two sweeps, with a few longer blades in the lee of the coping.
export function turf(f,k,inner,outer,z){
  const rand=random(treeSeed(inner,k*z)),places=[]
  const draw=mouldings(f,120),edge=mouldings(f,44)
  const cut=inner+1.32
  // Both arcs terminate on the last mower pass. At each tangent
  // the remaining chord is zero to within floating point roundoff.
  function station(v){
    const y=grass+.002
    const chord=r=>Math.sqrt(Math.max(0,r*r-Math.max(0,Math.abs(v-z)-(5.49-r))**2))
    const a=[k*(cut-chord(1.32)),y,v],b=[k*(outer-.29+chord(.29)),y,v]
    return k>0?[b,a]:[a,b]
  }
  let [a,b]=station(z-5.49)
  for(let i=0;i<14;i++){
    const n=i<2||i>=12?10:1
    for(let j=1;j<=n;j++){
      const [u,v]=station(z-5.49+10.98*(i+j/n)/14)
      draw(green[i%2===0?1:3],a,b,v,u)
      a=u
      b=v
    }
  }
  for(let i=0;i<1406;i++){
    const x=inner+.157+rand()*(outer-inner-.314),v=z+(rand()-.5)*10.54
    if(Math.hypot(Math.max(0,cut-x),Math.max(0,Math.abs(v-z)-4.17))>1.135)continue
    if(Math.hypot(x-8.16,v-15.65)<1.07)continue
    places.push({x:x*k,y:grass,z:v,yaw:tau*rand()})
  }
  repeatRelief(f,places,g=>{
    const pen=mouldings(g,32)
    for(let i=0;i<13;i++){
      const a=2.4*i,x=.108*cos(a)*rand(),v=.104*sin(a)*rand()
      const h=.012+.021*rand(),r=.016+.024*rand(),u=.003*cos(a),w=.003*sin(a)
      pen(green[i%7],[x-u,0,v-w],[x+u,0,v+w],[x+r*sin(a),h,v-r*cos(a)])
    }
  })
  for(let i=0;i<793;i++){
    const x=inner+.056+rand()*.037,v=z+(rand()-.5)*8.281
    const height=.04+.063*rand()
    edge(green[i%7],[k*x,grass,v-.004],[k*x,grass,v+.004],[k*(x-.044),grass+height,v+.012])
  }
}
