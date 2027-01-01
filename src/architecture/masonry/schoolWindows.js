import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {face,sides} from '../range.js'
import {stoneTrace} from '../stoneTrace.js'
import {section} from '../profiles.js'
import {mouldings} from '../nearby.js'
import {glassFaces} from './deepOpening.js'
import {samples} from '../geometry/surfaces.js'
import {course} from '../geometry/moulding.js'
import {material,reliefColour} from '../materials.js'

const paint=material('paint','#ded6bd'),fillet=material('paint','#f1e8d1')
const oak=material('wood','#887559'),sand=material('ashlar','#c5b08f')
const putty=reliefColour('#e6d9bc','paint')
const amber=material('brass','#9b8053')

// The opening and both sides of its masonry ring come from a single
// compass centre. Clip the bars against the inner rebate, including
// the two shorter ones in the upper corners of a coupled sash.
export function schoolWindow(f,{id,x,width,base=1.42,spring=4.31,rise=.316,
  lights=2,rows=3,ring=.186,panes=2,stone=sand,sill=true}){
  const height=spring+rise-base
  f.opening({id,kind:'segmental',x,y:base+height/2,width,height,rise,lights,rows,
    bars:0,trim:paint,sill:false,chamber:{station:f.survey(x,0),use:'classroom'}},(_,wall)=>{
    const g=face(f,x,0),box=retain(g,'classroom-joinery')
    const draw=mouldings(g,380),glass=stoneTrace(glassFaces(g,380))
    const r=width/2,R=(r*r+rise*rise)/(2*rise),cy=spring+rise-R
    const edge=(u,d=0)=>cy+Math.sqrt((R+d)**2-u*u)
    const arch=samples(41,t=>[r*(2*t-1),edge(r*(2*t-1))])
    for(let i=1;i<arch.length;i++){
      const [u,y]=arch[i-1],[v,h]=arch[i]
      const p=[u,y,0],q=[v,h,0]
      draw(reliefColour(wall),p,q,[v,spring+rise,0],[u,spring+rise,0])
    }
    const arc=[[ -r,base],...arch,[r,base]]
    section(arc,[[0,-.148],[0,-.009],[.006,0],[.011,0]],
      (...p)=>draw(reliefColour(wall),...p))
    // Rolled arris of the hood and thin mortar joints cut on radii.
    const a=Math.asin(r/R),n=2*Math.floor(a*R/.206)+1
    const point=(u,d,z)=>[(R+d)*Math.sin(u),cy+(R+d)*Math.cos(u),z]
    const stoneFace=reliefColour(stone)
    for(let i=0;i<n;i++){
      const u=-a+2*a*i/n,v=u+2*a/n
      const seg=samples(6,t=>point(u+.002/R+t*(v-u-.004/R),0,0).slice(0,2))
      section(seg,[[0,-.017],[0,.024],[.007,.033],[ring-.007,.033],[ring,.024],[ring,-.019]],
        (...p)=>draw(stoneFace,...p))
      if(i)draw(new Color('#917963'),point(u-.002/R,0,.021),point(u+.002/R,0,.021),
        point(u+.002/R,ring,.021),point(u-.002/R,ring,.021))
    }
    const y=spring-.189,z=-.104,a0=r-.055
    section(arc,[[0,-.144],[0,-.052],[-.013,-.052],[-.017,-.057],[-.044,-.057],
      [-.049,-.064],[-.049,-.087],[-.058,-.094],[-.058,-.14]],(...p)=>draw(putty,...p))
    const line=(u,v,w,d,depth=0)=>{
      box.box(u,v,z+depth+.018,w,d,.045,paint)
      box.box(u,v,z+depth+.043,w-.009,d-.009,.009,fillet)
    }
    line(0,y,width-.091,.093,.015)
    line(0,base+.047,width,.094,.012)
    const open=(2*a0-(lights-1)*.088)/lights
    for(let i=0;i<lights;i++){
      const a=-a0+i*(open+.088),b=a+open,u=(a+b)/2
      if(i){
        const e=edge(a-.044,-.041)
        line(a-.044,(e+base)/2,.088,e-base,.007)
      }
      const tint=new Color(i%2?'#596467':'#505e62')
      const points=samples(12,t=>[a+t*open,edge(a+t*open,-.052)])
      glass.plane(tint,z,[[a,base+.057],...points,[b,base+.057]])
      for(let j=1;j<panes;j++){
        const p=a+open*j/panes,h=edge(p,-.04)
        line(p,(h+base+.06)/2,.021,h-base-.06)
      }
      for(let j=1;j<rows;j++){
        const v=base+.085+(y-base-.117)*j/rows
        line(u,v,open,j===rows-1?.061:.021,j===rows-1?.007:0)
      }
      for(const k of sides){
        line(u+k*(open/2-.018),(y+base)/2,.036,y-base-.054,.003)
        const p=u+k*open*.29
        box.box(p,y+.057,-.032,.075,.034,.014,amber)
        box.cyl(p,y+.078,-.025,.009,.009,.092,amber,10,Math.PI/2)
      }
      box.box(u,y-.067,-.042,.15,.047,.012,oak)
      box.box(u,y-.062,-.03,.087,.013,.019,amber)
    }
    if(sill)course(g,stone,[[-r-.07,base,0],[r+.07,base,0]],
      [[-.144,-.099],[.069,-.099],[.074,-.092],[.083,-.092],[.088,-.099],
        [.111,-.099],[.119,-.092],[.119,-.041],[-.051,0],[-.144,0]],{caps:true})
  })
}
