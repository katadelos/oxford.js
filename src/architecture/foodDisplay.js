// Table stock inferred. Keep the board, tray and scale feet on the same
// plane as the cuts, including in the shallower edge stalls.
import {Color} from 'three'
import {mouldings} from './nearby.js'
import {loft,revolve,samples} from './geometry/surfaces.js'
import {pi,sides} from './range.js'

const crust=new Color('#b16a31'),flour=new Color('#ebc48b'),board={ornament:'#9d7046'}
const belly=new Color('#bfc0aa'),skin=new Color('#647b78'),eye={ornament:'#282822'}
const salt=new Color('#ecceaa'),red=new Color('#954537'),cord=new Color('#d0b387')
const range=95

export function bread(f,x,y,n){
  f.box(x,y+.017,.35,.433,.034,.317,board)
  const base=y+.034
  if(n%3===1){
    // Split rolls. Fold both ends over, opening and flouring the seam.
    for(const i of [-1,0,1])for(const k of sides){
      const u=x+i*.126,z=.35+k*.074
      const point=(t,a,r)=>{
        const q=1-.23*t**4
        return [u+.054*q*Math.sin(a),base+.037+r*q*Math.cos(a),z+.065*t]
      }
      loft(f,k>0?crust:new Color('#d39851'),[-1,-.79,-.45,.46,.79,1].map(t=>
        samples(10,j=>point(t,j*2*pi,.037),true)),{range,caps:true})
      loft(f,flour,[-.06,.06].map(d=>samples(4,j=>point(.65*(2*j-1),d+.25*(j-.5),.039))),{range,closed:false})
    }
    return
  }
  if(n%3===0){
    // Cottage loaf. A smaller round pressed into the top of the first.
    for(const [h,r] of [[0,.138],[.109,.088]]){
      revolve(f,crust,[[0,.7],[.24,.99],[.62,1],[.87,.81],[.98,.42],[.85,.16]]
        .map(([v,d])=>[base+h+r*v,r*d]),{x,z:.35,range,steps:14,caps:true})
    }
    return
  }
  for(const k of sides){
    const z=.35+k*.074,w=k===1?.178:.157
    const point=(t,a,add=0)=>{
      const r=.066*(1-.38*t**4)+add
      return [x+w*t,base+.057+Math.max(-.057,r*Math.cos(a)),z+r*Math.sin(a)]
    }
    loft(f,k>0?crust:new Color('#ce914d'),[-1,-.86,-.6,0,.6,.86,1].map(t=>
      samples(12,s=>point(t,s*2*pi),true)),{range,caps:true})
    for(const u of [-.5,0,.5]){
      loft(f,flour,[-.055,.055].map(d=>samples(5,t=>point(u+.22*t+d,t*1.8-.9,.002))),{range,closed:false})
    }
  }
}

export function fish(f,x,y,n){
  const z=.352
  f.box(x,y+.019,z,.462,.038,.311,{ornament:'#ddd4b7'})
  for(const k of sides){
    f.box(x,y+.045,z+k*.151,.462,.023,.009,{ornament:'#89968a'})
    const v=z+k*.066,hand=n%2===0&&k===1?-1:1
    const point=(u,r,a)=>[x+hand*u,y+.082+r*.043*Math.cos(a),v+r*.058*Math.sin(a)]
    const shape=[[-.141,.26],[-.071,.69],[.017,1],[.095,.9],[.148,.67],[.201,.09]]
    for(const d of sides){
      loft(f,d<0?skin:belly,shape.map(([u,r])=>samples(6,t=>point(u,r,d*pi*t))),{range,closed:false})
    }
    const draw=mouldings(f,range)
    for(const d of sides)draw(skin,point(-.118,.32,d*1.57),point(-.218,.93,d*1.57),point(-.195,0,0),point(-.118,.32,-d*1.57))
    for(const [u,r] of [[.039,1],[-.074,.66]])draw(skin,point(u-.018,r,-1.1),point(u+.029,r,-1.2),
      point(u-.046,r+.53,-1.57),point(u-.072,r+.36,-1.57))
    const gill=new Color('#87655b')
    for(let j=0;j<3;j++){
      const a=.101+j*.009
      draw(gill,point(a,.93,-.1),point(a+.004,.925,-.1),point(a-.011,.97,.97),point(a-.02,.98,.96))
    }
    f.cyl(x+hand*.134,y+.117,v,.011,.009,.007,eye,8)
    f.cyl(x+hand*.136,y+.122,v,.003,.003,.003,{ornament:'#f6efd8'},6)
  }
}

export function roast(f,x,y,z,n){
  const h=n%2?.126:.105
  const ring=(d,r)=>samples(14,t=>{
    const a=2*pi*t
    return [x+Math.sin(a)*.104*r,y+h*(1-Math.cos(a)*r),z+d]
  },true)
  const rows=[[-.162,.69],[-.128,.95],[-.052,1],[.03,1],[.101,.98],[.134,.86]]
  loft(f,n%2?red:new Color('#773831'),rows.map(([d,r])=>ring(d,r)),{range,caps:true})
  loft(f,salt,rows.map(([d,r])=>ring(d,r*1.02).slice(4,10)),{range,closed:false})
  for(const d of [-.083,.014,.08])loft(f,cord,[ring(d,.994),ring(d+.005,1.015)],{range})
  const draw=mouldings(f,range)
  const cross=(a,b)=>[x+a,y+h+b,z+.135]
  draw(salt,cross(-.066,-.027),cross(-.024,.011),cross(.049,.024),cross(-.021,.002))
  draw(salt,cross(.048,.024),cross(.067,.047),cross(.056,.009))
}

export function links(f,x,y,z){
  const casing=new Color('#b7755a')
  // Each twist follows the last. The ends of the links narrow where
  // the casing turns, with the outside of the coil resting on the slab.
  for(const k of sides)for(let j=0;j<4;j++){
    const l=j*pi/2
    loft(f,casing,[0,.1,.27,.5,.73,.9,1].map(t=>{
      const a=l+t*pi/2,r=.009+.021*Math.min(1,7*t,7*(1-t))
      return samples(8,u=>[x+k*.182+(.123+r*Math.cos(2*pi*u))*Math.sin(a),
        y+.03+r*Math.sin(2*pi*u),z+(.123+r*Math.cos(2*pi*u))*Math.cos(a)],true)
    }),{range})
  }
}

export function produce(f,x,y,z,n,leafy,tint){
  const N=leafy?3:5,step=.406/N,r=step*.47
  f.box(x,y+.014,z,.481,.028,.456,board)
  for(const k of sides){
    f.box(x+k*.223,y+.063,z,.024,.087,.456,board)
    for(const t of [.038,.084])f.box(x,y+t,z+k*.219,.426,.033,.018,board)
  }
  const colour=new Color(tint),stalk={ornament:'#604329'},draw=mouldings(f,range)
  for(let l=0;l<(n%3?2:1);l++){
    const count=N-l
    for(let i=0;i<count;i++)for(let j=0;j<count;j++){
      if(l&&n%3===1&&i+j<count-1)continue
      const a=x+(i-(count-1)/2)*step,b=z+(j-(count-1)/2)*step
      const h=y+.028+r+1.32*r*l
      const c=colour.clone().multiplyScalar(.71+.11*((i+2*j)%4))
      f.ball(a,h,b,r,r,r,{ornament:c})
      if(leafy){
        for(const k of sides){
          draw(c,[a,h-r,b],[a+k*r,h,b+r*.32],[a+k*r*.78,h+r,b],[a,h+r*.76,b-r*.64])
          const leaf=c.clone().multiplyScalar(1.36)
          draw(leaf,[a,h-r,b],[a+k*r*.78,h,b+r*.71],[a+k*r*.59,h+.86*r,b+r*.51],[a,h+r*.61,b+r*.85])
          draw(c,[a,h-r,b],[a,h+.76*r,b+r*.98],[a+k*r*.52,h+.86*r,b+r*.51])
        }
      }else if(l||count===N&&n%3===0){
        f.beam(a,h+r*.85,b,a+.008,h+r+.014,b,.005,stalk)
        if((i+j)%5===1)draw(new Color('#557137'),[a,h+r,b],[a+.018,h+r+.015,b-.018],
          [a+.038,h+r+.013,b-.005],[a+.019,h+r+.006,b+.005])
      }
    }
  }
}
