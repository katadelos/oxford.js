import {Vector3} from 'three'
import {random} from './random.js'
import {sprays,timber} from './treeGeometry.js'
import {hedgeUv} from './hedgeLeaves.js'
import {samples} from '../../architecture/geometry/surfaces.js'

const {cos,sin,PI}=Math

// POX0594278, undated postcard. A short clear bole, a broad skirt a little
// above the balustrade, a nearly straight taper above it. POX0109909
// and POX0110097 show the two specimens. Interpret as evergreen. Neither
// the species nor the exact height in 1898 is recoverable from the plates.
export function evergreen(far){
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
  const pair={leaves,wood:finish()}
  if(import.meta.worldCompiler)for(const [part,shape] of Object.entries(pair)){
    shape.userData.treeShape={form:{kind:'ashmolean',far,part},points:new Uint8Array()}
  }
  return pair
}

// Boughs and sprays follow the same random sequence. The archive stores
// them in separate geometry slots. Keep only the unclaimed half between
// those reads, letting the street library release both on departure.
let pair
export function evergreenPart({far,part}){
  if(!pair?.[part]||pair.far!==far)pair={far,...evergreen(far)}
  const shape=pair[part]
  pair[part]=null
  return shape
}
