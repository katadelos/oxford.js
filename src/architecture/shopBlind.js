import {Color} from 'three'
import {mouldings} from './nearby.js'
import {material} from './materials.js'
import {samples,sweep,loft} from './geometry/surfaces.js'
import {face,pi,sides} from './range.js'
import {retain} from '../core/placement.js'

const canvas=new Color('#eadfbe'),iron=material('iron','#433f38')
const brass=material('brass','#bb9659'),roller=material('wood','#634a32')

// A blind pivots at the two iron shoes. Each fork embraces its arm
// around a through pin, with a nut outboard. The cheek of the case
// carries the spindle immediately below the weathering board.
function fittings(f,k,head,rail,pivot,seat){
  f=retain(f,'blind-fittings')
  const [top,back]=head,[y,z]=rail,[pin,mount]=pivot
  const hung=mount+.054
  if(seat!==undefined)f.box(0,pin,(mount+seat)/2,.076,.202,mount-seat,iron)
  f.box(0,pin,mount,.084,.237,.063,iron)
  for(const s of sides){
    f.box(.025*s,pin,hung-.027,.012,.069,.094,iron)
    f.cyl(0,pin+s*.09,mount+.036,.009,.009,.012,brass,8,0,pi/2)
  }
  f.beam(0,pin,hung,0,y-.026,z-.017,.034,iron)
  // A turned eye at either end. The narrow brass collar separates
  // the moving arm from the fixed cheek.
  for(const [h,d] of [[pin,hung],[y-.026,z-.017]]){
    const eye=face(f,0,d,k*pi/2)
    eye.cyl(0,h,0,.038,.038,.039,iron,16,0,pi/2)
    eye.cyl(0,h,0,.013,.013,.077,iron,10,0,pi/2)
    eye.cyl(0,h,.034,.022,.022,.006,brass,12,0,pi/2)
    eye.cyl(0,h,.042,.013,.013,.011,iron,6,0,pi/2)
  }
  f.box(.046*k,top,back-.017,.017,.142,.161,iron)
  face(f,0,back,k*pi/2).cyl(0,top,.062,.027,.027,.018,brass,12,0,pi/2)
}

function roundRail(f,path,r,c){
  sweep(f,c,path,samples(12,t=>[r*Math.cos(2*pi*t),r*Math.sin(2*pi*t)],true),
    {closed:true,smooth:true,caps:true,range:185})
}

// Oxford History, Covered Market, 1904 detail and Matthison c.1903.
// Pale canvas falls from a boxed roller. A sewn breadth loses more
// tension at its middle than at the seam. Carry the same section round
// a shop corner, cutting gores to allow for the longer outer rail.
// Coordinates are [height, projection]. Stripe pitch is a full repeat.
export function shopBlind(f,{id,x=0,width:w,tint,striped,stripePitch=.42,head=[2.972,.814],
  rail=[2.54,2.04],pivot=[2.103,.707],drop=.177,corner}){
  const [top,back]=head,[y,z]=rail
  const quad=mouldings(f),sag=Math.min(.12,.04+.058*(top-y))
  const dye=tint?new Color(tint).lerp(canvas,.13):new Color('#bbaa89')
  const binding=striped?dye.clone().multiplyScalar(.66):new Color('#b19a75')
  if(id)f.part(id,{kind:'awning',x,y:(top+.083+y-drop)/2,width:w,height:top-y+drop+.083,projection:z+.035})
  function cloth(point,length,bend){
    const repeats=Math.max(1,Math.round(length/stripePitch))
    const seams=striped?Math.max(1,Math.round(.72/stripePitch)):1
    const n=striped?2*repeats:4*Math.ceil(length/.72)
    function rib(i){
      const u=i/n,phase=i*pi/(striped?seams:2)
      const dip=sag*(1-.072*Math.cos(phase)),flutter=.014*Math.sin(phase)+.006*Math.sin(3*phase/2)
      const edge=point(u)
      const points=samples(7,t=>edge(top+(y-top)*t-4*dip*t*(1-t),back+(z-back)*t))
      // Canvas turns over the rail and hangs free of the supporting arms.
      return [...points,edge(y-.008,z+.021),edge(y-.026,z+.03),
        edge(y-drop+.019+flutter*.31,z+.035+flutter),
        edge(y-drop+.015+flutter*.31,z+.038+flutter),
        edge(y-drop+flutter*.31,z+.04+flutter)]
    }
    let a=rib(0)
    for(let i=0;i<n;i++){
      const b=rib(i+1),colour=striped&&i%2?dye:canvas
      for(let j=1;j<a.length;j++)
        quad(j>=a.length-2?binding:colour,a[j-1],a[j],b[j],b[j-1])
      a=b
    }
    // Flattened sewn tapes over the selvedges. Keep the two layers
    // of the seam in register with the cut line of the adjoining panel.
    for(let i=0;i<=n;i+=striped?2*seams:4){
      const joint=rib(i).slice(0,8)
      sweep(f,binding,joint,[[-.003,0],[-.002,.002],[.002,.002],[.003,0]],
        {range:48,up:[0,1,0]})
    }
    const positions=bend?Math.max(n,24):1
    roundRail(f,samples(positions,t=>point(t)(top,back)),.051,roller)
    roundRail(f,samples(positions,t=>point(t)(y-.026,z)),.025,iron)
    loft(f,iron,samples(positions,t=>{
      const p=point(t)
      return [p(top-.054,back-.093),p(top+.083,back-.093),
        p(top+.072,back+.077),p(top+.054,back+.077),p(top+.054,back-.073),p(top-.054,back-.073)]
    }),{smooth:false,caps:true,range:185})
  }
  cloth(t=>(h,d)=>[x+(t-.5)*w,h,d],w,false)
  for(const k of sides)fittings(face(f,x+k*(w/2-.095),0),k,head,rail,pivot)
  if(!corner)return
  const {radius:r,side:k,cheekAngle}=corner,u=x+k*w/2
  f.part(corner.id,{kind:'awning',x:u,y:(top+.083+y-drop)/2,width:r*2,height:top-y+drop+.083,projection:z+.04})
  const axis=t=>k*t*pi/2
  const bend=t=>(h,d)=>[u+(r+d)*Math.sin(axis(t)),h,-r+(r+d)*Math.cos(axis(t))]
  cloth(bend,(r+(z+back)/2)*pi/2,true)
  // Tangent arms seat midway across each of the solid cheeks. Allow
  // for the depth between a radial blind and the chord of the wall.
  const fraction=cheekAngle/pi,seat=r*(Math.cos(cheekAngle/2)-1)-.015
  for(const t of [fraction,1-fraction]){
    const [a,,b]=bend(t)(0,0)
    fittings(face(f,a,b,axis(t)),k,head,rail,pivot,seat)
  }
}
