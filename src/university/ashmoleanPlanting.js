import {Color,Matrix4,Vector3} from 'three'
import {placed} from '../core/placement.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {cap,samples} from '../architecture/geometry/surfaces.js'
import {random,treeSeed} from '../landscape/v2/random.js'
import {plantForm,shrub} from '../landscape/trees.js'
import {sprays,timber} from '../landscape/v2/treeGeometry.js'
import {foliage,hedgeUv} from '../landscape/v2/hedgeLeaves.js'
import {terrace} from './ashmoleanLevels.js'

const {cos,sin,PI}=Math,tau=2*PI,grass=terrace+.034
const green=['#728444','#83904d','#92994e','#859146','#748342','#687a38','#919b53'].map(c=>new Color(c))

// POX0594278, undated postcard. A short clear bole, a broad skirt a little
// above the balustrade, a nearly straight taper above it. POX0109909
// and POX0110097 show the two specimens. Interpret as evergreen. Neither
// the species nor the exact height in 1898 is recoverable from the plates.
function evergreen(far){
  const rand=random(594278),{sweep,limb,finish}=timber()
  const point=(a,h,r)=>new Vector3(r*cos(a),h,r*sin(a))
  const axis=h=>point(h*7,h,.017*h)
  const y=[-.04,.009,.034,.134,.37,.71,.88,.989]
  sweep(y.map(axis),[.041,.029,.022,.018,.014,.009,.005,.001],far?7:14)
  for(let i=0;i<8;i++){
    const a=i*2.414
    sweep([axis(.054),point(a,.014,.039),point(a,-.008,.093)],[.012,.01,.003],5)
  }
  const leaves=sprays(.33,.44,add=>{
    // A fan of short, rising sprays off each long secondary. Let the
    // older, low limbs sag under the weight and turn up at their tips.
    for(let j=0;j<127;j++){
      const t=(j+.42*rand())/127,h=.158+.807*t,a=j*2.4+.162*rand()
      const r=(.256+.069*rand())*(1-.94*t**1.04),bend=.36*rand()-.18
      const rise=.027+.037*rand(),drop=r*(.218+.116*rand())
      const p=samples(5,u=>axis(h).add(point(a+bend*u,rise*u*u-drop*u*(1-.23*u),r*u)))
      const d=.0065*(1-.87*t)
      sweep(p,p.map((v,i)=>d*(1-.18*i)),far?3:5)
      for(let i=1;i<=5;i++)for(const side of [-1,1]){
        const b=a+side*(.417+(5-i)*.184)+.18*rand()
        const length=(.042+.051*rand())*(1-.72*t)
        const end=p[i].clone().add(point(b,length*(.353+.693*rand()),length))
        if(!far)limb(p[i],end,.004*(1-.81*t),.00054,4)
        for(let k=0;k<5;k++){
          if(far&&k%2)continue
          const az=PI/2+b+1.52*(rand()-.5),lean=.173+1.75*rand()
          const w=(far?1.36:1)*(.012+.018*rand())*(1-.54*t),height=w*(.95+.54*rand())
          const u=p[i].clone().lerp(end,(k+.6)/5),R=height*sin(lean)
          add(u.x+R*sin(az),u.y+height*cos(lean),u.z-R*cos(az),w,height,az,lean,.742+.577*rand(),u)
        }
      }
    }
  },!far)
  const {position:p,twigOffset:d,uv}=leaves.attributes
  for(let i=0;i<p.count;i++)hedgeUv(uv,i,p.getX(i)-d.getX(i),p.getY(i)-d.getY(i),p.getZ(i)-d.getZ(i))
  return {leaves,wood:finish()}
}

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
