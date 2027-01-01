import {Color} from 'three'
import {retain} from '../core/placement.js'
import {stockSection} from './geometry/stock.js'
import {material} from './materials.js'
import {mouldings} from './nearby.js'
import {gradedSill,iron,pi,sides} from './range.js'

// Cast half-round with a rolled lip on the street side. The inside
// follows the outside back up to the fascia. Dimensions are inferred.
const casting=material('paint','#393936')
const trough=stockSection('half-round-eaves',[
  [-.5,.5],[-.5,.08],[-.46,-.14],[-.36,-.33],[-.19,-.46],[0,-.5],
  [.19,-.46],[.36,-.33],[.46,-.14],[.48,.18],[.5,.23],[.5,.38],
  [.47,.43],[.42,.43],[.385,.38],[.385,.25],[.421,.19],[.411,-.11],
  [.32,-.27],[.16,-.385],[0,-.42],[-.16,-.385],[-.32,-.27],
  [-.41,-.11],[-.451,.09],[-.451,.5]
])(casting)
const nose=stockSection('doorstep-wash',[
  [-.5,-.5],[.476,-.5],[.5,-.44],[.5,.344],[.495,.395],[.479,.423],[-.5,.5]
])(material('ashlar','#bba98c'))

export function rainwater(f,y,left,right,outlets){
  const w=right-left,x=(left+right)/2,n=Math.max(1,Math.round(w/1.829))
  f.box(x,y-.109,.05,w,.157,.122,'#4a3d31')
  f.box(x,y-.079,.176,w,.119,.154,trough)
  for(let i=0;i<=n;i++){
    const end=i===0||i===n,u=left+.012+(w-.024)*i/n
    f.box(u,y-.08,.176,end?.023:.067,.129,.167,trough)
    if(!end){
      f.box(u,y-.138,.12,.035,.024,.161,casting)
      f.box(u,y-.101,.114,.035,.098,.015,casting)
    }
  }
  for(const x of outlets){
    const foot=gradedSill(f,x,.18,.09),head=y-.149
    f.cyl(x,(head+foot)/2,.134,.045,.045,head-foot,casting,12)
    f.cyl(x,head-.027,.146,.072,.048,.132,casting,12)
    const d=retain(f,'pipe-sockets')
    for(const h of [foot+.31,(foot+head)/2,head-.322]){
      d.box(x,h,.073,.196,.039,.075,casting)
      d.cyl(x,h,.134,.055,.055,.07,casting,12)
      for(const k of sides){
        d.cyl(x,h+k*.035,.134,.059,.059,.009,casting,12)
        d.cyl(x+k*.083,h,.114,.009,.009,.012,'#726657',6,0,pi/2)
      }
    }
    // The shoe is bored on the rake. Leave its mouth dark inside the rim.
    const a=-.89
    d.cyl(x,foot+.041,.181,.049,.051,.135,casting,12,0,a)
    d.cyl(x,foot-.001,.233,.058,.058,.02,casting,12,0,a)
    d.cyl(x,foot-.009,.242,.041,.041,.004,'#211e1a',12,0,a)
  }
}

export function doorstep(f,x,y,w,hand,scraper=false){
  f.box(x,y-.139,.113,w+.265,.278,.49,nose)
  if(!scraper)return
  // Offset the iron to the hinge jamb, out of the line of the door.
  const a=x+hand*(w/2+.012),shoe=retain(f,'boot-scraper')
  for(const k of sides){
    shoe.cyl(a+k*.103,y+.067,.203,.011,.014,.151,iron,8)
    shoe.cyl(a+k*.103,y+.008,.203,.022,.026,.022,'#665a4b',10)
    shoe.ball(a+k*.103,y+.143,.203,.032,.031,.032,iron)
  }
  shoe.box(a,y+.116,.203,.206,.046,.007,iron)
  shoe.box(a,y+.139,.203,.197,.005,.012,'#716a5d')
}

// A gauged head set out between two beds. Joints fan out from the
// springing, leaving a broad centre stone. A low rise bends the soffit
// over a square sash. With a straight rake it becomes a two-piece hood.
export function dressHead(f,x,y,w,{body='#e2d8bf',key=body,ring=.212,rise=0,splay=.089,
    n=7,pointed=false,joint=.005,bearing=.052}={}){
  const draw=mouldings(f,380),l=w/2+bearing
  const a=new Color(body),b=new Color(key),bed=new Color('#826f5c')
  const shadow=a.clone().multiplyScalar(.63)
  const lift=t=>rise*(1-(pointed?Math.abs(t):t*t))
  const at=(t,u,z)=>[x+(l+splay*u)*t,y+lift(t)+u*ring,z]
  const inc=joint/(2*l)
  for(let i=0;i<n;i++){
    const t=2*i/n-1,v=2*(i+1)/n-1
    const p=t+inc,q=v-inc,central=2*i+1===n
    const z=central?.042:.032,h=central&&n===7?1.087:1
    draw(bed,at(t,0,.022),at(v,0,.022),at(v,1,.022),at(t,1,.022))
    draw(central||i%2?b:a,at(p,0,z),at(q,0,z),at(q,h,z),at(p,h,z))
    draw(shadow,at(p,0,z),at(q,0,z),at(q,0,-.04),at(p,0,-.04))
    draw(a,at(p,h,z),at(q,h,z),at(q,h,0),at(p,h,0))
    for(const u of [p,q])draw(shadow,at(u,0,0),at(u,0,z),at(u,h,z),at(u,h,0))
    if(rise)draw(a,[x+l*t,y,.01],[x+l*v,y,.01],at(v,0,.01),at(t,0,.01))
  }
}

// The vents sit in the plinth below a suspended floor. A dark back
// and the bottom returns of the slots remain visible from below.
export function airBrick(f,x,y,z=.05){
  const d=retain(f,'air-brick'),clay='#804731'
  d.box(x,y,z,.235,.149,.017,'#332c28')
  for(let i=-1;i<=1;i++)d.box(x,y+i*.068,z+.01,.235,.013,.025,clay)
  for(let i=-4;i<=4;i++)d.box(x+i*.028,y,z+.011,.011,.131,.023,clay)
}
