// Flat came strips share the glass coordinates. Clip the quarry grid
// against the central device rather than crossing the clear medallion.
// Captive iron guards stand forward of both lead and saddle bars.
import {reliefColour} from '../materials.js'
import {DoubleSide,MeshLambertMaterial} from 'three'
import {mouldings} from '../nearby.js'
import {samples} from '../geometry/surfaces.js'
import {ironBar} from './wrought.js'

// Keep the artwork and its vertex tints in the same reflection pass as
// clear sheets. Each painted light may carry its own grisaille setting.
export function leadedGlass(map=null){
  const material=new MeshLambertMaterial({map,side:DoubleSide,vertexColors:true})
  material.defines={LEADED_GLASS:1}
  return material
}

const metal=reliefColour('#424342','lead'),black=reliefColour('#272924','iron')
const tau=2*Math.PI

export function leadedLight(f,contour,{z,device='roundel',guard=false,pitch=.214,range=100}){
  const [[a,b],[,spring]]=contour,c=contour.at(-1)[0],x=(a+c)/2,w=c-a
  const draw=mouldings(f,range)
  function strip([u,v],[s,t],gauge=.015,depth=z+.016,colour=metal){
    const d=Math.hypot(s-u,t-v)
    if(d<.0001)return
    const i=(t-v)*gauge/(2*d),j=(u-s)*gauge/(2*d)
    draw(colour,[u-i,v-j,depth],[s-i,t-j,depth],[s+i,t+j,depth],[u+i,v+j,depth])
  }
  function path(points,gauge,depth,colour){
    for(let i=1;i<points.length;i++)strip(points[i-1],points[i],gauge,depth,colour)
  }
  const diamond=device==='diamond',r=w*(diamond?.296:.245)
  const y=b+(spring-b)*(diamond?.639:guard?.39:.574)
  const ry=diamond?1.42*r:r
  // Two nested curves with four concave sides for the lozenge. Use
  // the same parametrisation for the ends of the surrounding quarry bars.
  function offset(t){
    return t>=1?0:diamond?(1-t**.8)**1.25:Math.sqrt(1-t*t)
  }
  for(let j=1;j<=3;j++){
    const u=a+w*j/4,d=ry*offset(Math.abs(u-x)/r)
    strip([u,b],[u,y-d])
    strip([u,y+d],[u,spring])
  }
  for(let j=Math.ceil((b-y)/pitch);j<=(spring-y)/pitch;j++){
    const v=y+j*pitch,d=r*offset(Math.abs(v-y)/ry)
    strip([a,v],[x-d,v])
    strip([x+d,v],[c,v])
  }
  for(const k of [1,.743])path(samples(diamond?16:20,t=>{
    const u=Math.cos(tau*t),v=Math.sin(tau*t)
    return [x+k*r*(diamond?u*Math.abs(u)**1.5:u),y+k*ry*(diamond?v*Math.abs(v)**1.5:v)]
  }))
  for(let i=0;i<8;i++){
    const theta=i*tau/8,d=diamond&&i%2?.595:1
    const p=k=>[x+k*d*r*Math.cos(theta),y+k*d*ry*Math.sin(theta)]
    strip(p(.743),p(1))
  }
  if(contour.length>4){
    strip([a,spring],[c,spring],.036,z+.024,black)
    const h=Math.max(...contour.map(p=>p[1]))-spring
    for(const k of [-1,0,1]){
      const u=x+k*w*.236
      path(samples(8,t=>[u-w*.124*Math.cos(Math.PI*t),spring+h*(k?.59:.851)*Math.sin(Math.PI*t)]))
    }
    if(!guard){
      const saddle=b+(spring-b)*(diamond?.368:.738)
      strip([a,saddle],[c,saddle],.032,z+.024,black)
    }
  }
  if(!guard)return
  const depth=z+.092,rail=spring-.235
  for(const v of [b+.121,rail,spring])ironBar(f,[[a,v,depth],[c,v,depth]],{width:.034})
  for(const k of [-1,1]){
    const u=x+k*w*.298
    ironBar(f,[[u,b,depth],[u,spring,depth]],{width:.023})
    for(const sign of [-1,1]){
      const eye=x+k*w*.235+sign*w*.104
      path(samples(14,t=>{
        const d=.012+t*.061,theta=t*tau*1.23
        return [eye+sign*d*Math.cos(theta),spring-.115+d*Math.sin(theta)]
      }),.02,depth,black)
      strip([eye,rail],[eye,spring-.176],.019,depth,black)
    }
  }
}

// Intersect each diagonal with the actual arched opening. Pair crossings
// along the came so a concave outline can split it into separate lengths.
export function diamondQuarries(f,outline,{z,pitch=.16,gauge=.012,range=120}){
  const draw=mouldings(f,range)
  for(const sign of [-1,1]){
    const levels=outline.map(([x,y])=>y-sign*x)
    for(let i=Math.ceil(Math.min(...levels)/pitch);i*pitch<Math.max(...levels);i++){
      const h=i*pitch,cuts=[]
      for(let j=0;j<outline.length;j++){
        const m=(j+1)%outline.length,a=levels[j],b=levels[m]
        if((a>h)===(b>h))continue
        const x=outline[j][0]+(outline[m][0]-outline[j][0])*(h-a)/(b-a)
        cuts.push(x)
      }
      cuts.sort((a,b)=>a-b)
      const point=(x,k)=>[x,h+sign*x+k*gauge*.707,z]
      for(let j=0;j<cuts.length;j+=2){
        const a=cuts[j],b=cuts[j+1]
        if(b-a>.001)draw(metal,point(a,-1),point(a,1),point(b,1),point(b,-1))
      }
    }
  }
}
