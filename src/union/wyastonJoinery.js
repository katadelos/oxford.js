import {placed,retain} from '../core/placement.js'
import {face,sides,pi} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {archPath} from '../architecture/profiles.js'
import {course} from '../architecture/geometry/moulding.js'
import {samples,loft} from '../architecture/geometry/surfaces.js'
import {mouldings} from '../architecture/nearby.js'
import {clearPane} from '../architecture/plateGlass.js'
import {ironBar} from '../architecture/craft/wrought.js'
import {archOrder} from './woodward.js'

export const wall=material('ashlar','#d7c6aa'),trim=material('ashlar','#ebdbbc')
export const ash=material('weatheredAshlar','#cab99d'),brass=material('brass','#c7a568')
const paint=material('paint','#eedfc2'),shade=material('paint','#c8b698')
const green=material('paint','#28483c'),edge=material('paint','#42624f')
const room=['#373939','#2e2c2b','#3d3935','#414849'].map(c=>material('render',c))

function curtain(p,k,r,h){
  // The two thicknesses return towards the rail behind the sash box.
  // Unequal gathering leaves a view into the darker middle of the room.
  const folds=samples(13,t=>samples(18,u=>[
    k*(r-.031-(.164+.091*(2*t-1)**2)*u),.017+t*(h-.063),
    -.326+.021*Math.cos(6*pi*u+t*.68)]))
  loft(p,material('render','#a2917b'),folds,{closed:false,range:185})
}

// Ground-floor fan heads. The lower crown rises from the continuation
// of the inner two bars. Radial spokes meet the second, linked arc.
function fan(p,r,h,colour){
  const q=retain(placed(p,0,-.168,0,h),'fan')
  const e=r-.052
  const loop=radius=>archPath(0,0,radius,radius,false)
  const arc=(radius,width)=>archOrder(q,loop(radius),[[-width,-.027],[-width,.009],[-width*.67,.022],
    [width*.67,.022],[width,.009],[width,-.028]],colour)
  arc(e,.024)
  arc(e/3,.016)
  for(let i=1;i<6;i++){
    const a=pi*i/6,c=Math.cos(a),s=Math.sin(a)
    ironBar(q,[[c*e/3,s*e/3,.011],[c*e,s*e,.011]],{colour,width:.019,depth:.024})
  }
  for(const k of sides){
    const path=samples(16,t=>[k*e*(.338+.658*t*t),e*(1.816*t*(1-t)),.014])
    ironBar(q,path,{width:.014,depth:.016,colour})
  }
  q.box(0,0,0,2*r,.053,.085,colour)
}

function recessedArch(p,r,h,door){
  const trace=stoneTrace(mouldings(p,640))
  const arch=archPath(0,h,r,r,false,18)
  const ring=archPath(0,h,r-.108,r-.108,false,18)
  const profile=[[-r,0],...arch,[r,0]]
  const inside=[[-r+.108,0],...ring,[r-.108,0]]
  const corners=[[-r,h+r],[r,h+r]]
  for(const k of sides){
    const half=arch.filter(([x])=>k*x>=0)
    const cheek=[...half,corners[k<0?0:1]]
    trace.plane(wall,0,cheek)
    trace.plane(wall,-.377,cheek)
  }
  trace.bevel(ash,profile,0,profile,-.072)
  trace.plane(trim,-.074,[...profile,...inside.slice().reverse()])
  trace.bevel(wall,inside,-.074,inside,-.198)
  // Voussoir joints and wedge taper back together through the first
  // rebate. Stop the stone band short of the sill.
  for(let j=-5;j<=5;j++){
    const a=j*pi/11
    const block=([lo,hi])=>[[lo,r],[lo,r+.18],[hi,r+.18],[hi,r]].map(([u,d])=>[Math.sin(u)*d,h+Math.cos(u)*d])
    const wedge=block([a-.139,a+.139])
    trace.plane(j===0?trim:wall,.013,wedge)
    trace.bevel(ash,wedge,.013,wedge,-.006)
  }
  for(const k of sides)p.box(k*(r+.089),h-.068,.008,.179,.156,.014,wall)
  if(door){
    archOrder(p,profile,[[-.008,.002],[.017,.048],[.036,.056],[.056,.051],[.069,.017],
      [.124,.017],[.158,.048],[.184,.063],[.196,.004]],trim)
    for(const k of sides){
      p.box(k*(r+.108),h-.061,.036,.289,.128,.287,trim)
      p.box(k*(r+.108),.186,.018,.24,.376,.178,ash)
    }
  }
  return r-.108
}

function doubleHung(f,width,height,rows,blind){
  const p=retain(f,'double-hung')
  const stile=.058,rail=.052
  for(const k of sides){
    const x=k*(width/2-.037)
    p.box(x,height/2,-.19,.074,height,.142,shade)
    p.box(x,height/2,-.116,.029,height,.016,paint)
  }
  const w=width-.135
  for(let s=0;s<2;s++){
    const z=-.151-.045*s,lo=(s*height)/2,h=height/2
    const leaf=face(p,0,z)
    if(blind&&s===1){
      leaf.box(0,lo+h/2,0,w,h,.04,ash)
      continue
    }
    for(const k of sides){
      leaf.box(k*(w-stile)/2,lo+h/2,0,stile,h,.049,paint)
      leaf.box(k*(w/2-stile),lo+h/2,.013,.019,h,.043,shade)
    }
    for(const y of [lo+rail/2,lo+h-rail/2])leaf.box(0,y,0,w,rail,.055,paint)
    for(const k of sides){
      const x=k*(w-2*stile)/6
      leaf.box(x,lo+h/2,-.006,.028,h-.068,.041,paint)
      leaf.box(x,lo+h/2,.019,.015,h-.075,.017,paint)
    }
    for(let j=1;j<rows;j++){
      const y=lo+rail+(h-rail*2)*j/rows
      leaf.box(0,y,-.004,w-2*stile,.024,.042,paint)
      leaf.box(0,y,.015,w-2*stile,.014,.017,paint)
    }
    clearPane(face(leaf,0,.107),0,lo+h/2,w-.091,h-.058)
  }
  p.box(0,.036,-.126,w,.078,.058,paint)
  p.box(0,height-.036,-.146,w,.072,.097,paint)
  p.box(0,height/2,-.115,w,.029,.028,shade)
}

export function sash(f,id,x,width,base,head,{rows=2,round=false,blind=false,drape=false,tone=0}={}){
  f.opening({id,x,width,y:(base+head)/2,height:head-base,kind:round?'fan':'sash',rows:2*rows,
    lights:3,rise:round?width/2:0},()=>{})
  const p=placed(f,x,0,0,base)
  let r=width/2
  const h=head-base-(round?r:0)
  if(round){
    r=recessedArch(p,r,h,false)
    fan(p,r,h,paint)
    clearPane(face(p,0,-.097),0,h+r/2,2*r,r)
  }
  p.box(0,(head-base)/2,-.379,width-.01,head-base,.047,room[tone])
  if(drape)for(const k of sides)curtain(p,k,r,h)
  doubleHung(p,2*r,h,rows,blind)
  const a=width/2+.062
  course(p,trim,[[-a,0,-.227],[-a,0,0],[a,0,0],[a,0,-.227]],
    [[-.034,-.111],[.046,-.111],[.056,-.087],[.118,-.087],[.118,-.033],[.043,-.011],[-.034,.016]])
  p.box(0,-.033,-.122,width,.073,.286,ash)
}

function panel(f,x,base,w,h){
  const p=placed(f,x,0,0,base)
  const field=(inset,z)=>[[-w/2+inset,inset,z],[-w/2+inset,h-inset,z],[w/2-inset,h-inset,z],[w/2-inset,inset,z]]
  loft(p,edge,[field(0,.019),field(.011,.039),field(.023,.042),field(.035,.036),field(.044,.015)],{smooth:false,range:185})
  loft(p,green,[field(.045,.011),field(.071,.021),field(.099,.052),field(.111,.055)],{smooth:false,caps:true,range:185})
}

export function door(f,id,x,width,base,head){
  const h=head-base-width/2
  const y=(base+head)/2,height=head-base
  const depth=f.cut(x,y,width,height)
  f.part(id,{kind:'entrance',x,y,z:-.223,width,height,depth,sill:base,leafHeight:h,leaf:'panelled',fanHeight:width/2})
  const p=retain(placed(f,x,0,0,base),'rectory-door')
  const r=recessedArch(p,width/2,h,true)
  p.box(0,h+r/2,-.331,width,r,.041,room[0])
  fan(p,r,h,green)
  clearPane(face(p,0,-.104),0,h+r/2,r*2,r)
  const leaf=face(p,0,-.223)
  leaf.box(0,h/2,0,2*r,h,.049,green)
  for(const k of sides){
    leaf.box(k*(r-.053),h/2,.054,.106,h,.097,edge)
    leaf.box(k*(r-.101),h/2,.095,.032,h,.041,green)
    panel(leaf,k*(r-.089)/2,.148,r-.215,h*.278)
    panel(leaf,k*(r-.089)/2,h*.387,r-.215,h*.363)
    panel(leaf,k*(r-.089)/2,h*.793,r-.215,h*.157)
  }
  leaf.box(0,h-.026,.061,2*r,.11,.135,green)
  leaf.box(0,h*.357,.043,.301,.085,.037,brass)
  leaf.box(0,h*.357,.064,.253,.039,.017,room[1])
  leaf.ball(0,h*.582,.073,.063,.084,.02,brass)
  ironBar(leaf,samples(24,t=>[.067*Math.sin(t*2*pi),h*.549+.079*Math.cos(t*2*pi),.107+.052*Math.sin(pi*t)]),
    {width:.022,depth:.029,colour:brass})
  leaf.ball(.088,.967,.067,.036,.036,.078,brass)
  leaf.box(0,.038,.026,2*r-.205,.062,.026,brass)
  for(let j=0;j<3;j++){
    const w=width+.46+.195*j,z=.027+.281*j,y=-.038-.102*j
    p.box(0,y-.176,z,w,.337,.444,ash)
    p.box(0,y,z,w+.049,.072,.473,trim)
  }
}
