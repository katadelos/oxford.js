import {carving} from '../architecture/ornament/relief.js'
import {Color} from 'three'
import {run,face,sides,pi} from '../architecture/range.js'
import {revolve} from '../architecture/geometry/surfaces.js'
import {shrub,broadleaf} from '../landscape/trees.js'
import {parcel,path,surround,lawn} from '../landscape/cover.js'
import {layFlag} from '../survey/streetProfile.js'
import {world,angle} from '../survey/southRoads.js'
import {hallFrom,hallTo,porchX,orielApproach} from '../survey/orielPorch.js'
import {orielCourts} from './orielCourts.js'
import {orielGate} from './orielGate.js'
import {orielHall} from './orielHall.js'
import {orielService} from './orielService.js'
import {orielLibrary} from './orielLibrary.js'

// c.1900, with the 1897 porch and St Mary Hall still independent.
// OS city sheet XXXIII.15.23 and 25-inch plan. The two rounded grass
// plots follow the gate-to-hall axis, not the Merton Street alignment.
function grass(g,x,z,w,d,r){
  const points=[]
  for(let j=0;j<4;j++){
    const a=(j+.5)*pi/2,u=x+Math.sign(Math.cos(a))*(w/2-r),v=z+Math.sign(Math.sin(a))*(d/2-r)
    for(let i=0;i<=6;i++){
      const t=(j+i/6)*pi/2
      points.push(g.survey(u+r*Math.cos(t),v+r*Math.sin(t)))
    }
  }
  parcel(points,lawn)
}

// Vary the bond by half a flag on alternate courses. Geometry and
// walking heights share the exact boundary at the foot of the steps.
function paving(g,p,q,width,rows){
  const dx=q[0]-p[0],dz=q[1]-p[1],length=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx)
  const n=Math.ceil(length/1.04),step=length/n,d=width/rows
  const shades=['#b5aa98','#c4b39b','#caba9e','#bcae9b','#c5baa5']
  for(let i=0;i<rows;i++){
    const v=(i+.5-rows/2)*d
    for(let j=0;j<n+i%2;j++){
      const l=Math.max(0,(j-.5*(i%2))*step),r=Math.min(length,(j+1-.5*(i%2))*step)
      const u=(l+r)/2,a=p[0]+(u*dx-v*dz)/length,b=p[1]+(u*dz+v*dx)/length
      layFlag(...world(a,b),yaw-angle,r-l-.009,d-.009,0,p)
      g.box(a,-.055,b,r-l-.009,.25,d-.009,shades[(i*3+j*7)%5],yaw)
    }
  }
}

// OHC POX0064458 (1900–10) shows individual pots up the flights and
// two groups at the foot. Species, flower colour and pots are inferred.
function pot(f,x,y,z,r){
  revolve(f,new Color('#ab6747'),[[0,.63],[.12,.69],[1.19,.93],[1.22,1],[1.49,1],[1.51,.853],[1.33,.82]]
    .map(([a,b])=>[y+a*r,b*r]),{x,z,steps:16,creases:[1,2,3,4,5],range:180,caps:true})
  const leaves=['#445734','#526731','#678039'].map(colour=>carving(f,{colour,range:100}))
  const petals=['#cf6045','#efe8d7'].map(colour=>carving(f,{colour,range:100}))
  for(let i=0;i<16;i++){
    const a=i*2.4,h=r*(1.73+i*.068),u=x+r*Math.cos(a),v=z+r*Math.sin(a)
    leaves[i%3].oval(u,y+h,v,r*.68,r*.82,r*.65,6)
    petals[i%3?0:1].oval(u,y+h+r*.73,v,.041,.048,.038,5)
  }
  f.ball(x,y+2.66*r,z,1.05*r,1.14*r,1.05*r,'#50662f')
}
function hallGarden(g){
  const f=face(run(...hallFrom,...hallTo),porchX,0),a=orielApproach
  for(const k of sides){
    for(let i=0;i<7;i+=2){
      const z=a.front-.15-i*.30
      pot(f,k*2.61,a.floor(0,z),z,.134)
    }
    for(const [x,z,r] of [[2.42,5.12,.248],[2.91,5.29,.183],[3.29,5.06,.147]]){
      pot(f,k*x,0,z,r)
      f.obstacle(k*x,z,2*r,2*r)
    }
    for(const [x,z,h] of [[3.64,2.3,2.15],[4.5,1.86,1.52],[5.61,1.14,1.74],[6.62,.91,1.03],[7.32,.87,.91]])
      shrub(g,...f.survey(k*x,z),h)
  }
}

function gardens(g){
  parcel([[601.83,370.84],[635.92,370.74],[636.26,401.04],[601.39,402.95]],surround)
  const axis=run(602.31,387.45,630.86,386.29)
  for(const k of sides)grass(axis,1.07,k*5.59,20.14,8.18,2.04)
  paving(g,[594.23,387.51],[602.31,387.45],3.55,6)
  paving(g,[602.31,387.45],[630.86,386.29],2.58,4)
  paving(g,[626.63,372.83],[626.56,362.04],1.27,2)
  parcel([[602.38,326.23],[631.67,324.99],[632.07,364.27],[602.38,364.37]],surround)
  grass(run(603.48,346.24,630.67,344.94),.24,0,17.64,28.63,2.35)
  path([[626.57,363.29],[627.99,359.47],[627.49,329.23],[628.2,325.2]],1.39)
  path([[606.42,326.1],[606.37,344.27],[605.62,358.72],[607.63,361.32],[625.86,361.29]],1.42)
  for(const [k,x,z] of [[-1,604.44,345.96],[1,630.95,350.14]]){
    for(const h of sides)shrub(g,x-k*1.15,z+h*1.51,2.05)
    for(let i=0;i<17;i++){
      const b=336.75+i*1.35
      if(Math.abs(b-z)>2.03)shrub(g,x+(b-z)*(k===1?.055:-.101)-k*.794,b,.82+.311*Math.sin(i*3.64))
    }
  }
  for(const [x,h] of [[609,1.24],[611.24,1.03],[614,1.16],[617.33,.87],[620.62,1.12],[623.09,1.34],[628.28,.94]])
    shrub(g,x,360.26,h)
  broadleaf(g,604.04,330.22,8.71)
  broadleaf(g,630.7,331.13,8.21)
  for(const [x,z,h] of [[637.86,406.48,1.51],[638.23,405.1,1.29],[638.87,404.31,.84],
    [639.65,404.21,.96],[641.89,404.07,1.07],[643.64,404.17,1.15]])
    shrub(g,x,z,h)
  hallGarden(g)
}

export function oriel(g){
  orielGate()
  orielCourts()
  orielHall()
  orielLibrary()
  orielService()
  gardens(g)
}
