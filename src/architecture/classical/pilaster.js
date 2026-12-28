// Engaged pilaster with hollow flutes on the face. The flutes die out in
// rounded heads beneath the capital. Depth is measured from the wall.
import {reliefColour} from '../materials.js'
import {loft,samples} from '../geometry/surfaces.js'
import {flute} from './shaft.js'
import {carving,blade} from '../ornament/relief.js'

export function ionicPilaster(f,{width:w=.3,height:h=2,depth:d=.156,flutes=5,colour='#d4bd97'}={}){
  if(!(w>0&&d>0&&h>w&&flutes>=1&&Number.isInteger(flutes)))throw Error('Invalid Ionic pilaster')
  const c=reliefColour(colour,'ashlar'),pitch=w*.88/flutes,r=pitch*.385,top=h-.54*w
  const g=carving(f,{colour,range:640})
  const stop=r/(top-.08*w)
  const section=t=>{
    const y=.08*w+(top-.08*w)*t
    return [[-w/2,y,0],[-w/2,y,d],
    ...Array.from({length:flutes},(_,i)=>samples(5,u=>[
      pitch*(i+.5-flutes/2)-r*Math.cos(u*Math.PI),y,d+.76*r*flute(-Math.cos(u*Math.PI),t,stop,0,false)])).flat(),
    [w/2,y,d],[w/2,y,0]]
  }
  const rows=[0,stop*.34,stop,1-stop,1-stop*.34,1].map(section)
  const shadow=c.clone().multiplyScalar(.72)
  for(let i=0;i<rows[0].length;i++){
    const j=(i+1)%rows[0].length,channel=i>=2&&i<2+6*flutes&&[1,2,3].includes((i-2)%6)
    loft(f,channel?shadow:c,rows.map(row=>[row[i],row[j]]),{closed:false,smooth:false})
  }
  g.block(0,.06*w,0,1.119*w,.123*w,d+.063*w,.014*w)
  g.block(0,top+.042*w,0,w*1.087,.089*w,d+.062*w,.018*w)
  g.block(0,h-.253*w,0,1.024*w,.347*w,d+.024*w,.019*w)
  g.block(0,h-.057*w,0,1.197*w,.118*w,d+.136*w,.024*w)
  const cap=carving(f,{y:h-.27*w,z:d+.023*w,size:w,colour,range:120}).child(0,0,0,1,0,.68)
  for(const k of [-1,1]){
    const path=samples(20,t=>{
      const a=t*Math.PI*3.16,r=.159*(1-.91*t)
      return [k*(.421+r*Math.sin(a)),r*Math.cos(a),.046+t*.033]
    })
    cap.tube([[0,.113,.031],[.227*k,.105,.044],...path],.03,{steps:5})
    blade(cap.child(0,-.161,.012,.294,-k*.68),{veins:false,lobes:2})
  }
}

// A rectilinear respond with continuous fluting on the exposed returns.
// Cabled lower thirds have convex rods where the upper channels are hollow.
export function flutedRespond(f,{width:w,depth:d,height:h,flutes=8,colour='#d5bf9b',cable=.307,reeded=false,
    joints=[],frontOnly=false}){
  const c=reliefColour(colour,'ashlar'),r=w/2
  if(!(w>0&&d>0&&h>0&&flutes>0&&Number.isInteger(flutes)&&cable>=0&&cable<1))
    throw Error('Invalid fluted respond')
  const stop=Math.min(.12,.412*w/(flutes*h))
  const rows=[0,.35*stop,stop,1-stop,1-.35*stop,1]
  if(cable&&!reeded)rows.push(cable,cable+.72*stop,cable+stop)
  for(const v of joints)rows.push(v-.003/h,v,v+.003/h)
  const levels=[...new Set(rows)].filter(v=>v>=0&&v<=1).sort((a,b)=>a-b)
  loft(f,c,levels.map(v=>{
    const bed=joints.includes(v)?.004:0,a=r-bed,b=d-bed
    const corners=[[-a,0],[-a,b],[a,b],[a,0]]
    const ring=[]
    for(let j=0;j<3;j++){
      const [x,z]=corners[j],[u,t]=corners[j+1],dx=u-x,dz=t-z
      const n=frontOnly&&j!==1?0:Math.round(flutes*Math.hypot(dx,dz)/w)
      ring.push([x,v*h,z])
      for(let i=0;i<n;i++)for(let a=0;a<=5;a++){
        const q=.044+.912*(i+.086+.828*a/5)/n
        const inset=.229*flute(-Math.cos(Math.PI*a/5),v,stop,cable,reeded)/n
        ring.push([x+q*dx-dz*inset,v*h,z+q*dz+dx*inset])
      }
    }
    ring.push([a,v*h,0])
    return ring
  }),{smooth:false,caps:true})
}
