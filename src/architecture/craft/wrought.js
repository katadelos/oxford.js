import {material,reliefColour} from '../materials.js'
import {placed} from '../../core/placement.js'
import {face,sides,pi} from '../range.js'
import {mouldings} from '../nearby.js'
import {samples,sweep,loft,revolve,arcSteps} from '../geometry/surfaces.js'

const black='#2f3434',bronze=material('brass','#917141'),green='#415750'
const paint=c=>({ornament:c.tint??c,...(c.role?c:material('iron',c))})

// Centre lines are [x,y,z]. The flat strip is edge-on to local z.
// Scale and twist are evaluated by travelled distance, never knot index.
export function ironBar(f,path,{width=.024,depth=.027,colour=black,turns=0,up=[0,0,1],scale}={}){
  const w=width/2,d=depth/2
  return sweep(f,reliefColour(colour,'iron'),path,[[-w,-d],[w,-d],[w,d],[-w,d]],
    {up,closed:true,twist:t=>turns*2*pi*t,scale,caps:true,range:185})
}

export function twist(f,{x=0,y=0,z=0,height=.45,gauge=.024,turns=.75,colour=black}={}){
  ironBar(f,samples(Math.ceil(Math.abs(turns)*20)+1,t=>[x,y+height*t,z]),
    {width:gauge,depth:gauge,colour,turns})
}

// Start at the eye and unwind into a straight tangent or a shared joint.
export function scroll(f,{x=0,y=0,z=0,radius=.14,turns=1.17,start=0,hand=1,
    width=.019,depth=.026,colour=black,to}={}){
  const a=2*pi*turns
  const path=samples(arcSteps(radius,a,.0013),t=>{
    const angle=start+hand*a*(t-1),r=width*.51+t*(radius-width*.51)
    return [x+r*Math.cos(angle),y+r*Math.sin(angle),z]
  })
  if(to)path.push(to)
  ironBar(f,path,{width,depth,colour,scale:t=>.72+.28*t})
  return path
}

export function collar(f,{x=0,y=0,z=0,r=.029,colour=bronze}={}){
  const steps=[[-1,.86],[-.79,1],[-.57,.79],[.57,.79],[.79,1],[1,.86]]
  revolve(f,reliefColour(colour,'iron'),steps.map(([a,b])=>[y+a*r,r*b]),{x,z,steps:8,caps:true,range:125})
}

export function spear(f,{x=0,y=0,z=0,height=.154,colour=bronze}={}){
  const ring=(t,w)=>[[0,1],[1,0],[0,-1],[-1,0]].map(([u,v])=>[x+height*u*w,y+t*height,z+height*v*w*.43])
  loft(f,reliefColour(colour,'iron'),[ring(0,.064),ring(.156,.087),ring(.222,.276),ring(.426,.173),
    ring(1,.005)],{smooth:false,caps:true,range:185})
}

// The two halves meet on a projecting midrib, with the outer edge
// turning back under the tip. Angle measured from vertical in the plane.
export function castLeaf(f,{x=0,y=0,z=0,length=.173,width=.071,angle=0,colour=green}={}){
  const c=Math.cos(angle),s=Math.sin(angle)
  const rings=samples(12,t=>{
    const a=length*t,r=width*(.053+.46*Math.sin(pi*t)**.8*(.94+.06*Math.cos(8*pi*t)))
    const p=(b,h)=>[x+a*s+b*c,y+a*c-b*s,z+length*(.45*t*t-.31*t**5)+h]
    return [p(-r,0),p(0,r*.58),p(r,0),p(0,-.006)]
  })
  loft(f,reliefColour(colour,'iron'),rings,{smooth:false,caps:true,range:125})
}

export function picket(f,{x=0,y=0,z=0,height=1.12,colour=black,twisted=true,tip=.16}={}){
  const h=height-tip
  if(twisted){
    f.box(x,y+h*.148,z,.026,h*.296,.026,paint(colour))
    twist(f,{x,y:y+h*.295,z,height:h*.41,colour})
    f.box(x,y+h*.85,z,.026,h*.3,.026,paint(colour))
    for(const a of [.295,.704])collar(f,{x,y:y+h*a,z})
  }else f.box(x,y+h/2,z,.026,h,.026,paint(colour))
  collar(f,{x,y:y+h,z,r:.033})
  spear(f,{x,y:y+h,z,height:tip})
}

// One swinging leaf. The pivot is its jamb, with the meeting stile at
// +/-width. Keep the same yaw for the crest, straps and railing.
export function gate(f,{width=3.24,height=2.41,open=0,spacing=.164,colour=black}={}){
  const half=width/2,n=Math.ceil(half/spacing)
  for(const k of sides){
    const g=face(f,k*half,0,k*open)
    const end=height-.46
    g.box(0,end*.5,0,.071,end,.078,colour)
    for(const y of [.246,end-.13])collar(g,{y,r:.064})
    for(let i=1;i<=n;i++){
      const t=i/n
      picket(g,{x:-k*t*(half-.031),y:.067,height:end-.067+.46*t*t,colour,twisted:i%3===0})
      if(i%2){
        const x=-k*(i-.02)*(half-.031)/n
        for(const hand of sides)scroll(g,{x:x+hand*.078,y:.523,radius:.064,hand,start:hand>0?pi:0,to:[x,.389,0],colour})
      }
    }
    for(const y of [.143,.374])g.box(-k*half/2,y,0,half,.059,.057,paint(colour))
    for(const h of [end-.49,end-.237])
      ironBar(g,samples(16,t=>[-k*half*t,h+.46*t*t,.015]),{colour,width:.056,depth:.043})
  }
}

export function bracket(f,{width=.79,height=.8,colour=black}={}){
  f.box(.021,height/2,0,.042,height,.061,paint(colour))
  f.box(width/2,height,0,width,.042,.073,paint(colour))
  ironBar(f,samples(12,t=>[width*t,height*(1-(1-t)**1.75),0]),{width:.037,depth:.049,colour})
  scroll(f,{x:width*.247,y:height*.766,radius:width*.162,start:0,to:[width*.56,height*(1-.44**1.75),0],colour})
  scroll(f,{x:width*.711,y:height*.633,radius:width*.178,start:pi,hand:-1,to:[width*.428,height*.628,0],colour})
  for(const k of sides)castLeaf(f,{x:.035,y:height*.206,z:k*.014,angle:.27+k*.281})
}

export function hinge(f,{length=.76,y=.184,colour=black}={}){
  f.cyl(.022,y,0,.031,.031,.238,paint(colour),10)
  for(const h of [-.093,.093])collar(f,{x:.022,y:y+h,r:.041,colour})
  ironBar(f,[[.018,y,0],[length,y,0]],{width:.088,depth:.026,colour,scale:t=>1-.67*t})
  for(const k of sides)scroll(f,{x:length*.646,y:y+.088*k,radius:.069,start:pi*k/2,hand:k,
    to:[length*.353,y,0],colour})
  for(const t of [.117,.31,.56,.94])f.cyl(length*t,y,.016,.018,.026,.019,paint(bronze),8,0,pi/2)
  castLeaf(f,{x:length-.046,y,length:.104,angle:pi/2,colour})
}

// The brackets are built in their working plane, rotated out of the wall.
function supports(f,width,depth,y,colour){
  for(const k of sides)bracket(face(f,k*width*.419,0,-pi/2),{width:depth,height:y,colour})
}
export function balcony(f,{width=2.7,depth=.93,base=-.61,height=1.066,colour=black}={}){
  const g=face(f,0,depth)
  supports(placed(f,0,0,0,base),width,depth,-base,colour)
  f.box(0,-.034,depth/2,width+.083,.094,depth+.082,colour)
  function rail(p,w,returns=false){
    for(const h of [.099,height])p.box(0,h,0,w,.048,.063,paint(colour))
    const n=Math.ceil(w/.183)
    for(let i=0;i<=n-(returns?1:0);i++){
      const x=w*(i/n-.5)
      twist(p,{x,height,gauge:.023,turns:.5,colour})
      if(i%2===0)collar(p,{x,y:.523*height})
    }
  }
  rail(g,width)
  for(const k of sides)rail(face(f,k*width/2,depth/2,-pi/2),depth,true)
}

export function lamp(f,{height=2.66,colour=black}={}){
  const y=height-.688
  revolve(f,reliefColour(colour,'iron'),[[0,.168],[.083,.168],[.121,.134],[.174,.117],[.542,.097],[.629,.063],
    [y-.23,.038],[y-.089,.053],[y,.16]],{steps:12,caps:true,range:250})
  for(const h of [.172,.573,y-.172])collar(f,{y:h,r:h<.5?.15:h<.8?.111:.064})
  const ring=(h,r)=>sides.flatMap(k=>[[k*r,y+h,k*r],[k*r,y+h,-k*r]])
  const bottom=ring(0,.134),top=ring(.419,.205)
  // The four-sided gas light uses circumradii. Place its corners on the
  // same diagonals as the stiles so the panes meet the roof at night.
  f.cyl(0,y+.419/2,0,.205*Math.SQRT2,.134*Math.SQRT2,.419,{gas:'#f4d38e'},4,0,0,pi/4)
  for(let i=0;i<4;i++)ironBar(f,[bottom[i],top[i]],{colour,up:[1,0,0]})
  loft(f,reliefColour(colour,'iron'),[ring(-.035,.15),ring(.019,.15)],{smooth:false,caps:true,range:250})
  loft(f,reliefColour(colour,'iron'),[ring(.419,.232),ring(.468,.232),ring(.617,.061)],{smooth:false,caps:true,range:250})
  collar(f,{y:y+.627,r:.051})
}

export function scraper(f,{width=.59,height=.344,colour=black}={}){
  f.box(0,.035,0,width,.067,.296,'#847761')
  for(const k of sides){
    f.box(.293*k*width,.184,0,.041,.252,.046,paint(colour))
    scroll(f,{x:.373*k*width,y:height-.058,radius:.051,start:k<0?0:pi,hand:k,to:[.293*k*width,.143,0],colour})
  }
  f.box(0,.23,0,width*.59,.08,.019,paint(colour))
}

export function vane(f,{yaw=0,colour=bronze}={}){
  f.cyl(0,.626,0,.012,.029,1.252,paint(black),8)
  for(const y of [.263,.79,1.176])collar(f,{y,r:.077,colour})
  for(const a of [0,pi/2])face(f,0,0,a).box(0,.581,0,.987,.027,.023,paint(black))
  const g=face(f,0,0,yaw)
  g.box(0,.993,0,1.08,.032,.021,paint(colour))
  const q=mouldings(g),c=reliefColour(colour,'iron')
  q(c,[.421,.889,0],[.632,.993,0],[.421,1.102,0])
  for(const k of sides)q(c,[-.526,.993,0],[-.591,.993+.132*k,0],[-.273,.993+.095*k,0],[-.179,.993,0])
}

export function cresting(f,{width=2.27,height=.457,colour=black}={}){
  const n=Math.ceil(width/.32),step=width/n
  f.box(0,.032,0,width,.064,.078,paint(colour))
  for(let i=0;i<n;i++){
    const x=step*(i+.5-n/2)
    for(const k of sides)scroll(f,{x:x+k*step*.241,y:.179,radius:step*.217,
      start:k<0?pi:0,hand:k,to:[x,.054,0],colour})
    f.box(x,.173,0,.025,.28,.025,paint(colour))
    spear(f,{x,y:.295,height:height-.295,colour})
  }
}
export function canopy(f,{width=3,depth=1.24,height=1.34,colour=green}={}){
  const h=height-.326
  supports(f,width,depth,h-.106,colour)
  for(const k of sides){
    const x=k*width*.419
    ironBar(f,[[x,h+.091,0],[x,h-.103,depth]],{up:[1,0,0],width:.062,depth:.052,colour})
    f.box(x,h-.012,.03,.051,.224,.055,paint(colour))
  }
  f.box(0,h,depth/2,width,.043,depth,colour,0,0,.16)
  for(const k of sides)f.box(k*(width/2-.034),h+.043,depth/2,.071,.111,depth,colour,0,0,.16)
  f.box(0,h-.117,depth,width,.106,.091,paint(colour))
  cresting(placed(f,0,depth,0,h-.076),{width,height:.398,colour})
}

export function ironAssembly(f,{style,...options}){
  const emit={gate,balcony,bracket,lamp,scraper,vane,cresting,canopy,hinge,picket}[style]
  if(!emit)throw Error('Unknown ironwork')
  const x=style==='bracket'?-.5*(options.width??.79):style==='hinge'?-.5*(options.length??.76):0
  emit(face(f,x,0),options)
}
