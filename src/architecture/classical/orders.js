import {Color} from 'three'
import {mobile} from '../../core/device.js'
import {face,sides} from '../range.js'
import {arcSteps,loft,revolve,samples,sweep} from '../geometry/surfaces.js'
import {profile} from '../geometry/moulding.js'
import {patch} from '../nearby.js'

const tau=Math.PI*2
const stone=tint=>tint.isColor?tint:new Color(tint.tint??tint)
const capitalHeight={tuscan:.92,doric:1.02,ionic:1.18,corinthian:2.12,composite:2.22,gothic:1.45}

function square(y,r){
  return [[-r,y,r],[r,y,r],[r,y,-r],[-r,y,-r]]
}
function plinth(f,c,b,r,levels){
  loft(f,c,levels.map(([y,k])=>square(b+y*r,r*k)),{smooth:false,caps:true})
}

// Turn a moulding section around the shaft, keeping lands sharp. Radius
// changes are dimensionless multiples of the measured lower shaft radius.
function segments(r,limit){
  return Math.min(limit,Math.max(8,arcSteps(r,tau,mobile?.005:.002)))
}
function turn(f,c,b,r,points,options={}){
  const creases=[]
  for(let i=1;i<points.length-1;i++){
    const [x,y]=points[i],[u,v]=points[i-1],[w,h]=points[i+1]
    if((x-u)*(w-x)+(y-v)*(h-y)<.7*Math.hypot(x-u,y-v)*Math.hypot(w-x,h-y))creases.push(i)
  }
  revolve(f,c,points.map(([d,y])=>[b+y*r,d*r]),{steps:segments(r*1.4,mobile?20:32),creases,...options})
}

export function columnBase(f,{y=0,radius:r=.5,order='ionic',colour='#d2be99'}={}){
  const c=stone(colour)
  plinth(f,c,y,r,[[0,1.43],[.25,1.43],[.31,1.36]])
  const p=profile(1.18,.31,.01)
  if(order==='tuscan'||order==='doric')p.torus(.145,.34).line(-.18,.18).fillet(.17)
  else p.torus(.167,.205).line(-.05,.035).fillet(.044).scotia(.125,.17)
    .fillet(.034).torus(.103,.135).line(-.13,.067)
  turn(f,c,y,r,p.points)
}

export function shaft(f,{bottom,top,radius:r,ratio=.82,entasis=.028,flutes=0,
    fillet=.15,fluteDepth=.046,trace,colour='#c8b491',engaged=0,pilaster=false}){
  if(!(top>bottom&&r>0&&engaged>=0&&engaged<1))throw Error('Invalid shaft dimensions')
  const rows=trace??samples(5,t=>[bottom+t*(top-bottom),r*(1+(ratio-1)*t+entasis*Math.sin(Math.PI*t))])
  if(pilaster)return loft(f,stone(colour),rows.map(([y,d])=>square(y,d)),{smooth:false})
  // The visible arc of an engaged shaft ends on its embedding plane.
  const c=stone(colour),a=Math.PI*(1-engaged)
  if(!flutes)return revolve(f,c,rows,{start:-a,angle:2*a,steps:segments(r,mobile?24:36)})
  if(!Number.isInteger(flutes)||flutes<3||fillet<0||fillet>=1)throw Error('Invalid fluting')
  const draw=patch(f),pitch=tau/flutes,n=mobile?4:7
  for(let j=-Math.ceil(flutes/2);j<Math.ceil(flutes/2);j++){
    const start=j*pitch,end=(j+1)*pitch,channel=end-pitch*fillet
    function strip(l,h,count,depth){
      const left=Math.max(-a,l),right=Math.min(a,h)
      if(left>=right)return
      draw(c,rows.map(([y,d])=>samples(count,t=>{
        const theta=left+(right-left)*t,u=(theta-l)/(h-l)
        const inset=depth*Math.sqrt(Math.max(0,4*u*(1-u)))
        const k=d*(1-inset)
        return [k*Math.sin(theta),y,k*Math.cos(theta)]
      })))
    }
    strip(start,channel,n,fluteDepth)
    strip(channel,end,1,0)
  }
}

// The rolled eye is mirrored across the capital and continues as a
// cushion between front and back. Use a diminishing swept bead on both ends.
function volutes(f,c,y,r,span){
  for(const sign of sides){
    const x=sign*span*r
    f.cyl(x,y,0,.336*r,.336*r,1.96*r,c,16,0,Math.PI/2)
    for(const end of sides){
      const path=samples(mobile?24:40,t=>{
        const a=t*tau*1.72,d=r*(.337-.301*t)
        return [x+sign*Math.sin(a)*d,y+Math.cos(a)*d,end*r*.986]
      })
      sweep(f,c,path,[[0,-.043*r],[.061*r,0],[0,.043*r]],{
        up:[0,0,end],scale:t=>1-.57*t,range:185,mitre:false})
      f.cyl(x,y,end*r,.054*r,.054*r,.103*r,c,10,0,Math.PI/2)
    }
  }
}

// A leaf has a folded central vein, scalloped sides and an outward curl.
export function acanthus(f,{y=0,radius:r=.5,angle=0,height:riser=.52,width=.27,colour='#d0ba90'}={}){
  const s=Math.sin(angle),c=Math.cos(angle)
  const outline=[[0,.26,0],[.24,.79,.023],[.32,.56,.035],[.54,1,.069],
    [.59,.72,.076],[.81,.9,.133],[1,.48,.27],[.91,.23,.41]]
  const rows=outline.map(([h,w,d])=>[-1,-.22,0,.22,1].map(t=>{
    const u=t*w*width/2,v=r+riser*(d+(t===0?.084:Math.abs(t)===1?.047:0))
    return [s*v+c*u,y+h*riser,c*v-s*u]
  }))
  patch(f,185)(stone(colour),rows)
}

export function capital(f,{y=0,radius:r=.5,order='ionic',colour='#dcc7a1',height}={}){
  const c=stone(colour),h=height??capitalHeight[order]*r
  if(!(h>0))throw Error('Unknown order or invalid capital height')
  const top=y+h,neck=.83*r
  turn(f,c,y,r,profile(.814,0,.008).astragal(.065).fillet(.044).points)
  if(order==='gothic'){
    turn(f,c,y,h/1.45,[[neck*1.45/h,.17],[.89,.32],[.926,.68],[1.12,1.03],[1.31,1.17]])
    revolve(f,c,[[top-.3*r,1.32*r],[top-.2*r,1.45*r],[top,1.45*r]],{steps:8,faceted:true,caps:true})
    return
  }
  const ornate=order==='corinthian'||order==='composite'
  const ionic=order==='ionic'||order==='composite'
  const bed=top-.235*r
  if(ornate){
    revolve(f,c,[[y+.14*r,neck],[y+h*.43,.9*r],[bed-.3*r,1.06*r],[bed,1.31*r]],{steps:24})
    for(let row=0;row<2;row++)for(let i=0;i<8;i++)
      acanthus(f,{y:y+r*.13+row*h*.244,radius:r*(.84+.08*row),
        angle:tau*(i+row*.5)/8,height:h*(row?.44:.386),width:r*(row?.77:.665),colour:c})
    if(!ionic)for(let i=0;i<4;i++){
      const g=face(f,0,0,Math.PI*(.25+i*.5))
      const curve=samples(16,t=>{
        const a=t*1.32*tau,d=.296-.244*t
        return [0,bed+r*(-.246+d*Math.sin(a)),r*(1.43-d*Math.cos(a))]
      })
      sweep(g,c,curve,[[-.087*r,-.048*r],[0,.07*r],[.087*r,-.048*r]],{up:[1,0,0],range:185})
    }
  }else{
    const neckY=y+.17*r
    revolve(f,c,samples(6,t=>[neckY+t*(bed-neckY),neck+.41*r*Math.sin(t*Math.PI/2)]),{steps:24})
    if(order==='doric')for(let i=0;i<3;i++)
      turn(f,c,y+i*.06*r,r,profile(.967+.07*i,.276,.01).astragal(.026).points)
  }
  if(ionic)volutes(f,c,bed-.305*r,r,1.085)
  if(ornate){
    // Each side of the abacus is concave between its projecting horns.
    const ring=(v,k)=>samples(24,(t,i)=>{
      const a=Math.floor(i/6)*Math.PI/2,u=i%6/3-1
      const x=u*1.37*r*k,z=(1.14+.23*u*u)*r*k
      return [x*Math.cos(a)+z*Math.sin(a),v,z*Math.cos(a)-x*Math.sin(a)]
    },true)
    loft(f,c,[ring(bed,.936),ring(top-.088*r,1),ring(top,1)],{caps:true,smooth:false})
  }else plinth(f,c,bed,r,[[0,1.23],[.074,1.412],[.235,1.412]])
}

export function column(f,{x=0,z=0,y=0,height=8,radius=.5,order='ionic',colour='#cbb896',
    trim='#ddcaa6',cluster=0,distant=false,...options}={}){
  const g=face(f,x,z),top=y+height,bed=top-radius*capitalHeight[order]
  if(!(bed>y+radius))throw Error('Column too short for '+order+' base and capital')
  if(distant){
    const r=radius,ratio=options.ratio??.82
    revolve(g,stone(colour),[[y,1.34*r],[y+r*.53,1.34*r],[y+r,r],
      [bed,ratio*r],[top-.24*r,1.36*r],[top,1.39*r]],{steps:10,range:640,caps:true})
    return
  }
  columnBase(g,{y,radius,order,colour:trim})
  shaft(g,{bottom:y+radius,top:bed+.012,radius,colour,...options})
  if(cluster)for(let j=0;j<cluster;j++){
    const a=j*tau/cluster
    const s=face(g,.86*radius*Math.sin(a),.86*radius*Math.cos(a))
    shaft(s,{bottom:y+.95*radius,top:bed+.22*radius,radius:.226*radius,ratio:.96,colour:trim})
  }
  capital(g,{y:bed,radius,order,colour:trim})
}
