import {world} from '../../survey/southRoads.js'
import {bankSurface,bankHeight,shoreAt} from '../../water/bankSurface.js'
import {heightAt,carriagewayHeight} from '../terrain.js'
import {growthAt} from '../cover.js'
import {landUse} from '../ground.js'
import {habitat} from './habitat.js'
import {clearance} from './landUse.js'
import {soilNoise} from './groundRegion.js'
import {current} from './season.js'
import {random,treeSeed} from './random.js'

// Long new leaves rise through a spreading skirt of spent ones. Keep the
// actual stool narrow and below the bank, even when its tips overhang water.
export function sedgeForm(tri,rand){
  for(let i=0;i<32;i++){
    const a=i*2.4+.38*rand(),u=Math.cos(a),v=Math.sin(a)
    const old=rand()>.11+.69*current.growth
    const h=old?.18+.26*rand():.42+.38*rand()
    const reach=old?.32+.24*rand():.08+.31*rand()
    const w=.005+.008*rand()
    const tone=old?[1.22,.73,.39]:[.78+.26*rand(),.91+.19*rand(),.71]
    function point(t,s){
      const r=.026+reach*t*t
      const y=h*t*(1.52-(old?1.42:.38+reach)*t)
      return [u*r+s*v,t?y:-.105,v*r-s*u]
    }
    let p=point(0,-w),q=point(0,w)
    for(const t of [.38,.73]){
      const d=w*(1.1-.7*t),l=point(t,-d),r=point(t,d)
      tri(p,q,r,tone)
      tri(p,r,l,tone)
      p=l;q=r
    }
    tri(p,q,point(1,0),tone)
  }
  // The older seed stems hang on after leaf fall. Keep the drooping
  // spikes attached to the firm centre of the stool.
  if(current.day<104||current.day>145)for(let i=0;i<4;i++){
    const a=i*2.4,h=.55+.25*rand(),r=.08+.15*rand(),u=Math.cos(a),v=Math.sin(a)
    const at=(t,w=0)=>[u*r*t*t+v*w,h*t,v*r*t*t-u*w]
    const seed=current.day<104||current.day>214?[.73,.48,.19]:[.87,.72,.29]
    for(const t of [0,.5]){
      tri(at(t,-.0025),at(t,.0025),at(t+.5,.002),seed)
      tri(at(t,-.0025),at(t+.5,.002),at(t+.5,-.002),seed)
    }
    for(const t of [.79,.91,1]){
      const [x,y,z]=at(t)
      tri([x-.008*v,y,z+.008*u],[x+.008*v,y,z-.008*u],[x+.046*u,y-.094,z+.046*v],seed)
    }
  }
}

// The close, living edge of a bed. Grazed turf reaches the river in
// places (Taunt, Crawley Bridge, POX0091306). Infer broken colonies in
// the wetter, finer deposits. Leave stone, towing edges and livestock
// access bare. Surveyed beds carry the longer silhouette in sedges.js.
function colony(roots,a,b,rand,clear,scale=1){
  const shore=shoreAt(a,b)
  if(!shore||shore.distance<-.44||shore.distance>1.38)return
  const [x,z]=world(a,b),h=heightAt(x,z),bank=bankSurface(a,b,h,shore)
  if(!bank||bank.firm||bank.tread>.08||bank.moisture<.12||bank.height<bank.water-.16)return
  const cut=growthAt(a,b)
  if(cut===0||cut>.54||cut===undefined&&landUse(x,z,a,b))return
  // Leave the whole offside open between the mapped beds and moorings.
  if(shore.margin==='cut'&&!(cut>.22))return
  const s=habitat(a,b,h,heightAt)
  if(!s||s.walk<.4||s.wear>.47||s.use==='bed'||s.use==='walk'||s.use==='arable')return
  const space=Math.min(s.trunk,s.walk,clearance(a,b))
  if(space<.2||!clear(a,b,x,z,true))return
  const bed=soilNoise(.16*a+.09*b,.19*b-.07*a)
  const patch=soilNoise(.59*a-.17*b,.51*b+.21*a)
  const managed=cut<=.11||s.use==='garden'||s.use==='lawn'||s.use==='pasture'&&cut<=.15
  const hold=.52+.52*bed+.28*patch+.21*bank.moisture-.43*bank.gravel-.29*s.shade
  if(hold<.23||rand()>hold*(managed?.4:1))return
  const height=(.44+.53*hold)*(.61+.46*rand())*(managed?.34:1)
  const lip=Math.max(0,1-Math.abs(shore.distance-.27)/1.11)
  const size=scale*height*(.42+.39*lip+.29*bank.moisture)*(.69+.31*current.growth)
  const light=(.76+.31*rand())*(1-.47*s.shadow)
  const tint=current.growth<.5?0xaa915f:bed>.1?0x71813c:0x88924c
  const y=bankHeight(x,z,h,a,b,heightAt,carriagewayHeight)
  roots.push({a,b,x,z,y,size,turn:rand()*2*Math.PI,tint,light,space})
  // Rhizomes spread in the soft, wet band. Test every daughter against
  // the bank and access masks again, even within a handspan of the parent.
  if(scale===1&&!managed&&hold>.62&&lip>.35){
    const angle=rand()*2*Math.PI
    for(const side of [-1,1]){
      const r=side*(.21+.24*rand())
      colony(roots,a+r*Math.cos(angle),b+r*Math.sin(angle),rand,clear,.54+.34*rand())
    }
  }
}

// shoreAt reaches six metres beyond a bank. A five-metre square can
// therefore reject its entire contents with one centre query. Retain
// empty cells too, and only sample fresh ones as the walker moves.
export function wetMargin(radius,clear){
  let previous=new Map(),next=new Map()
  const visible=[]
  return (a,b,above,changed)=>{
    if(changed)previous.clear()
    visible.length=0
    if(above>=radius)return visible
    for(let i=5*Math.floor((a-radius)/5);i<a+radius;i+=5){
      for(let j=5*Math.floor((b-radius)/5);j<b+radius;j+=5){
        const key=i+65536*j
        let roots=previous.get(key)
        if(roots===undefined){
          const bank=shoreAt(i+2.5,j+2.5)
          roots=null
          if(bank&&bank.distance> -5.6){
            roots=[]
            for(let u=i;u<i+5;u++)for(let v=j;v<j+5;v++){
              const rand=random(treeSeed(u,v))
              colony(roots,u+rand(),v+rand(),rand,clear)
            }
          }
        }
        next.set(key,roots)
        if(roots)for(const root of roots){
          const d=Math.hypot(root.a-a,root.b-b,above)
          const fade=Math.min(1,(radius-d)*.19)
          if(fade<=.04)continue
          root.scale=root.size*fade
          visible.push(root)
        }
      }
    }
    previous.clear()
    const old=previous
    previous=next
    next=old
    return visible
  }
}
