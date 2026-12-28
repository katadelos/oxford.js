import {reliefColour} from '../materials.js'
import {costs} from '../../core/inspection.js'
import {mobile} from '../../core/device.js'
import {face,sides} from '../range.js'
import {arcSteps,loft,revolve,samples,sweep} from '../geometry/surfaces.js'
import {profile} from '../geometry/moulding.js'
import {patch,mouldings,repeatRelief} from '../nearby.js'
import {reliefForm} from '../forms.js'
import {shaft} from './shaft.js'
export {shaft}

const tau=Math.PI*2
const stone=tint=>reliefColour(tint,'ashlar')
const capitalHeight={tuscan:.92,doric:1.02,ionic:1.18,corinthian:2.12,composite:2.22,gothic:1.45,'stiff-leaf':1.45,waterleaf:1.45}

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

export const plinthRadius=radius=>1.43*radius

export function columnBase(f,{y=0,radius:r=.5,order='ionic',colour='#d2be99',squareFoot=false}={}){
  const c=stone(colour)
  costs?.joints.load(f,'column',0,y,0,plinthRadius(r))
  plinth(f,c,y,r,[[0,plinthRadius(1)],[.25,plinthRadius(1)],[.31,1.36]])
  const p=profile(1.18,.31,.01)
  if(order==='tuscan'||order==='doric')p.torus(.145,.34).line(-.18,.18).fillet(.17)
  else p.torus(.167,.205).line(-.05,.035).fillet(.044).scotia(.125,.17)
    .fillet(.034).torus(.103,.135).line(-.13,.067)
  if(squareFoot)plinth(f,c,y,r,p.points.map(([d,h])=>[h,d]))
  else turn(f,c,y,r,p.points,{caps:true})
}

// A cushion runs between the two scrolls on an Ionic flank. On the
// returning face of a corner capital turn the outer eye through 45°.
function eye(f,c,y,r,sign,x,z,scale=1){
  const q=r*scale
  const ring=(d,k)=>samples(mobile?16:24,t=>[x+q*k*Math.sin(t*tau),y+q*k*Math.cos(t*tau),z+d*q],true)
  loft(f,c,[ring(-.54,.246),ring(-.28,.304),ring(-.032,.36),ring(0,.34)],{caps:true})
  const path=samples(mobile?23:36,t=>{
    const a=t*tau*1.72,d=q*(.334-.301*t)
    return [x+sign*Math.sin(a)*d,y+Math.cos(a)*d,z+.008*q]
  })
  sweep(f,c,[[x-.4*q*sign,y+.332*q,z],...path],[[0,-.043*q],[.061*q,0],[0,.043*q]],{
    up:[0,0,1],scale:t=>1-.57*t,range:185,mitre:false})
  loft(f,c,[ring(0,.054),ring(.064,.043)],{caps:true,range:185})
}

function volutes(f,c,y,r,mode){
  for(const sign of sides){
    if(mode==='diagonal'||mode==='corner'&&sign>0){
      for(const end of sides){
        const g=face(f,0,0,(end===1?1:3)*sign*Math.PI/4)
        eye(g,c,y,r,sign*end,0,1.51*r)
      }
      continue
    }
    const x=sign*1.08*r
    const rows=[[-.77,.31],[-.46,.286],[-.09,.208],[0,.246],[.09,.208],[.46,.286],[.77,.31]]
    loft(f,c,rows.map(([z,d])=>samples(16,t=>[x+d*r*Math.sin(t*tau),y+d*r*Math.cos(t*tau),z*r],true)))
    for(const end of sides)eye(face(f,0,0,end===1?0:Math.PI),c,y,r,sign*end,x*end,r)
  }
}

// Normalised [height, half-width, projection] stations. The returning
// tip can drop below the crest. Supply leafTrace from the rectified
// silhouette and a side view when a particular carving survives.
const acanthusTrace=[[0,.26,-.045],[.24,.79,.023],[.32,.56,.035],[.54,1,.069],
  [.59,.72,.076],[.81,.9,.133],[1,.48,.27],[.91,.23,.41]]
const waterleaf=[[0,.45,-.049],[.25,.93,.032],[.52,1,.085],[.78,.81,.171],[1,.25,.36],[.963,.09,.452]]
const stiff=[[0,.18,-.05],[.43,.22,.027],[.66,.43,.115],[.74,1,.174],[.8,.57,.195],
  [.91,.9,.256],[1,.64,.37],[.894,.37,.493],[.82,.18,.44]]

export function acanthus(f,{y=0,radius:r=.5,angle=0,height:riser=.52,width=.27,colour='#d0ba90',
    leafTrace=acanthusTrace,twist=0}={}){
  const draw=patch(f,185),tint=stone(colour)
  const rows=leafTrace.map(([h,w,d])=>{
    const a=angle+twist*h,s=Math.sin(a),c=Math.cos(a)
    return [-1,-.28,0,.28,1].map(t=>{
      const u=t*w*width/2,v=r+riser*(d+(t===0?.072:Math.abs(t)===1?.044:0))
      return [s*v+c*u,y+h*riser,c*v-s*u]
    })
  })
  draw(tint,rows)
  if(r>.23&&riser>.24){
    const rib=rows.map(row=>row[2])
    sweep(f,tint,rib,[[0,-.019*riser],[.024*riser,0],[0,.019*riser]],{
      up:[Math.cos(angle),0,-Math.sin(angle)],range:185,mitre:false,scale:t=>1-.64*t})
  }
  const back=rows.map(row=>[row.at(-1),row[2],row[0]].map(([x,y,z])=>
    [x-.062*riser*Math.sin(angle),y-.026*riser,z-.062*riser*Math.cos(angle)]))
  draw(tint,back)
  for(const i of [0,2])draw(tint,rows.map((row,j)=>[row[i*2],back[j][2-i]]))
  const close=mouldings(f,185),lip=rows.at(-1),under=back.at(-1)
  for(let i=0;i<2;i++){
    close(tint,lip[2*i],lip[2*i+1],under[2-i])
    close(tint,lip[2*i+1],lip[2*i+2],under[1-i],under[2-i])
  }
}

function foliage(f,c,y,r,h,order,trace){
  const leafTrace=trace??(order==='waterleaf'?waterleaf:order==='stiff-leaf'?stiff:acanthusTrace)
  const ranks=order==='waterleaf'?1:2
  for(let row=0;row<ranks;row++)for(let i=0;i<8;i++){
    const outer=!row
    acanthus(f,{y:y+h*(outer?.086:.265),radius:r*(outer?.861:.873),
      angle:tau*(i+row*.5)/8,height:h*(ranks===1?.754:outer?.432:.522),
      width:r*(outer?.784:.948),colour:c,leafTrace,twist:(i%2?1:-1)*.052})
  }
}

export function capital(f,{y=0,radius:r=.5,order='ionic',colour='#dcc7a1',height,
    neckRatio=.82,volutes:mode,leafTrace,bellTrace,abacusTrace}={}){
  const c=stone(colour),h=height??capitalHeight[order]*r
  if(!(h>0&&capitalHeight[order]))throw Error('Unknown order or invalid capital height')
  const top=y+h,neckY=y+.147*r
  turn(f,c,y,r,profile(neckRatio,0,.008).astragal(.055).fillet(.037).points,{caps:true})
  const gothic=order==='gothic'||order==='waterleaf'||order==='stiff-leaf'
  const ornate=order==='corinthian'||order==='composite'
  const bed=top-(gothic?.3:.235)*r
  if(ornate||gothic){
    const profile=bellTrace??[[0,neckRatio],[.36,.879],[.73,.973],[.88,1.12],[.96,1.256],[1,1.28]]
    revolve(f,c,profile.map(([t,d])=>[neckY+t*(bed-neckY),d*r]),{steps:24})
    foliage(f,c,y,r,h,order,leafTrace)
    if(order==='corinthian')for(let i=0;i<4;i++){
      const g=face(f,0,0,Math.PI*(.25+i*.5))
      const front=face(f,0,0,i*Math.PI/2)
      acanthus(front,{y:bed-.713*r,radius:1.063*r,height:.687*r,width:.477*r,colour:c,
        leafTrace:[[0,.27,-.148],[.32,.63,-.047],[.57,1,.14],[.72,.51,.227],[.88,.85,.361],[.757,.346,.455]]})
      const curve=samples(16,t=>{
        const a=t*1.32*tau,d=.296-.244*t
        return [0,bed+r*(-.246+d*Math.sin(a)),r*(1.43-d*Math.cos(a))]
      })
      sweep(g,c,[[0,bed-.86*r,.9*r],[0,bed-.61*r,1.098*r],...curve],
        [[-.087*r,-.048*r],[0,.07*r],[.087*r,-.048*r]],{up:[1,0,0],range:185})
      for(const sign of sides){
        const curl=samples(12,t=>{
          const a=t*tau*1.14,d=.178-.15*t
          return [r*sign*(.72+d*Math.cos(a)),bed+r*(-.172+d*Math.sin(a)),1.176*r]
        })
        sweep(front,c,[[.49*r*sign,bed-.63*r,.72*r],
          [.79*r*sign,bed-.44*r,1.026*r],...curl],
          [[0,-.066*r],[.074*r,0],[0,.066*r]],{up:[0,0,1],range:185})
      }
    }
  }else{
    const curve=bellTrace??samples(6,t=>[t,neckRatio+(1.23-neckRatio)*Math.sin(t*Math.PI/2)])
    revolve(f,c,curve.map(([t,d])=>[neckY+t*(bed-neckY),r*d]),{steps:24})
    if(order==='doric')for(const t of [.22,.33,.44]){
      const d=neckRatio+(1.23-neckRatio)*Math.sin(t*Math.PI/2)
      turn(f,c,neckY+t*(bed-neckY),r,profile(d,0,.008).astragal(.035).points)
    }
  }
  if(order==='ionic'||order==='composite')volutes(f,c,bed-.322*r,r,mode??'axial')
  if(gothic){
    const rows=abacusTrace??[[0,1.275],[.25,1.372],[.42,1.35],[.67,1.45],[1,1.45]]
    revolve(f,c,rows.map(([u,d])=>[bed+u*(top-bed),d*r]),{steps:8,faceted:true,caps:true})
  }else if(ornate){
    const ring=(v,k)=>samples(24,(t,i)=>{
      const a=Math.floor(i/6)*Math.PI/2,u=i%6/3-1
      const x=u*1.37*r*k,z=(1.14+.23*u*u)*r*k
      return [x*Math.cos(a)+z*Math.sin(a),v,z*Math.cos(a)-x*Math.sin(a)]
    },true)
    const rows=abacusTrace??[[0,.936],[.18,.977],[.31,.958],[.66,1],[1,1]]
    loft(f,c,rows.map(([u,k])=>ring(bed+u*(top-bed),k)),{caps:true,smooth:false})
  }else{
    const rows=abacusTrace??[[0,1.23],[.31,1.412],[1,1.412]]
    plinth(f,c,bed,r,rows.map(([u,k])=>[u*(top-bed)/r,k]))
  }
}

export function column(f,{x=0,z=0,y=0,height=8,radius=.5,order='ionic',colour='#cbb896',
    trim='#ddcaa6',cluster=0,distant=false,pair=0,capitalOptions={},...options}={}){
  if(pair){
    if(!(pair>=2*radius))throw Error('Paired shafts intersect')
    return sides.map(k=>column(f,{x:x+k*pair/2,z,y,height,radius,order,colour,trim,cluster,distant,capitalOptions,...options}))
  }
  const g=face(f,x,z),top=y+height,bed=top-(capitalOptions.height??radius*capitalHeight[order])
  if(!(bed>y+radius))throw Error('Column too short for '+order+' base and capital')
  if(distant){
    const r=radius,ratio=options.ratio??.82
    if(options.pilaster){
      const foot=plinthRadius(r)
      loft(g,stone(colour),[square(y,foot),square(y+r*.53,foot),square(y+r,r),
        square(bed,ratio*r),square(top-.24*r,1.36*r),square(top,1.37*r)],{smooth:false,caps:true})
      return
    }
    revolve(g,stone(colour),[[y,1.34*r],[y+r*.53,1.34*r],[y+r,r],
      [bed,ratio*r],[top-.24*r,1.36*r],[top,1.39*r]],{steps:10,range:640,caps:true})
    return
  }
  const squareFoot=(options.sections?.[0].shape??(options.pilaster?'square':'round'))==='square'
  columnBase(g,{y,radius,order,colour:trim,squareFoot})
  shaft(g,{bottom:y+radius,top:bed,radius,colour,...options})
  if(cluster)for(let j=0;j<cluster;j++){
    const a=j*tau/cluster
    const s=face(g,.86*radius*Math.sin(a),.86*radius*Math.cos(a))
    shaft(s,{bottom:y+.95*radius,top:bed+.22*radius,radius:.226*radius,ratio:.96,colour:trim})
  }
  const neckRatio=options.profile?.at(-1)[1]??(options.trace?options.trace.at(-1)[1]/radius:options.ratio??.82)
  capital(g,{y:bed,radius,order,colour:trim,neckRatio,...capitalOptions})
}

// A row shares its whole local section, including flute stops, drum
// beds, leaf traces and colours. Keep the surveyed axes on the host.
// Shopfronts with no distant replacement retain just their near sheet.
export function repeatColumn(f,places,{horizon=true,...spec}){
  const form=import.meta.worldCompiler&&reliefForm('architecture/classical/orders#column',[mobile,horizon,spec])
  repeatRelief(f,places,g=>column(g,spec),horizon?g=>column(g,{...spec,distant:true}):undefined,form)
}
