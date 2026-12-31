// Oxfordshire Gardens Trust, Wellington Square (2023), pp.3–5. The
// first OS sheets give two entrances. Keep the walk and the tree belt
// from the north inset rather than the uninterrupted modern lawn.
// The Wellingtonia and limes use younger forms of surviving plantings.
// Heights, bed depths, species mix and the lost rail pattern inferred.
import {squareRim as rim} from '../../survey/gilesSurvey.js'
import {site} from '../../core/site.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {run,face,groundLevel,sides,pi} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {pillarBox} from '../../architecture/letterBoxes.js'
import {gasStandard} from '../../architecture/lampStandards.js'
import {parcel,lawn,gravel,path,oval} from '../../landscape/cover.js'
import {landmarkTree} from '../../landscape/v2/trees.js'
import {standard,shrub} from '../../landscape/trees.js'
import {border} from './beaumontBorders.js'
import {pavedApron} from '../../survey/pavedApron.js'

const stock=material('brick','#bba17c'),iron=material('iron','#2e3530')
const cap=stockSection('wellington-blue-header',[[-.5,-.5],[.5,-.5],[.5,-.121],[.48,.123],[.4,.32],
  [.218,.448],[.03,.5],[-.22,.449],[-.4,.32],[-.48,.123],[-.5,-.121]])(material('brick','#585652'))
const soil={colour:'#5e513b',height:0,priority:11}

function spear(f,x,y,h,post){
  const w=post?.042:.019
  f.box(x,y+h/2,0,w,h,w,iron)
  f.box(x,y+h-.06,0,w+.017,.029,w+.017,iron)
  f.cyl(x,y+h-.015,0,.031,w,.034,iron,8)
  if(post)f.ball(x,y+h+.043,0,.061,.068,.061,iron)
  else f.cyl(x,y+h+.058,0,.003,.039,.129,iron,4)
}
function grille(f,start,w,y,height,gate=false){
  for(const b of [.107,height-.179])f.box(start+w/2,y+b,0,w,.032,.052,iron)
  const n=Math.max(3,Math.round(w/.142))
  for(let j=0;j<n;j++)spear(f,start+w*j/n,y,gate?height:height+(j===0?.064:0),!j)
  if(gate)spear(f,start+w,y,height,true)
}
function fence(f){
  // Six courses, rounded blue headers laid across the wall. Adjust
  // the bed at each stay to follow the fall towards the letter box.
  const n=Math.ceil(f.w/2.12),w=f.w/n
  for(let j=0;j<n;j++){
    const x=(j+.5)*w-f.w/2,y=groundLevel(f,x,0),m=Math.round(w/.113)
    f.box(x,y+.019,0,w+.019,.85,.31,stock)
    for(let i=0;i<m;i++)f.box(x+(i+.5-m/2)*w/m,y+.492,0,w/m-.006,.108,.342,cap)
    grille(f,x-w/2,w,y+.512,1.087)
    f.beam(x-w/2,y+.51,.152,x-w/2,y+1.109,.013,.029,iron)
  }
  f.obstacle(0,0,f.w,.317)
}
function gate(f){
  pavedApron(f,-f.w/2,-.39,f.w,.78,4,2,.034,.035)
  for(const k of sides){
    const x=k*(f.w/2-.067),y=groundLevel(f,x,0)
    const h=1.787
    f.box(x,y+.773,0,.129,2.02,.129,iron)
    for(const [b,w,d] of [[.199,.198,.553],[.511,.214,.068],[1.566,.167,.056],[1.777,.219,.049]])
      f.box(x,y+b,0,w,d,w,iron)
    f.ball(x,y+h+.107,0,.103,.126,.103,iron)
    const leaf=face(f,x-k*.108,.088,k*pi/2)
    const w=f.w/2-.197
    grille(leaf,-w/2-k*w/2,w,y+.09,1.491,true)
    for(const v of [y+.244,y+1.43]){
      f.cyl(x-k*.108,v,.088,.028,.028,.154,iron,12)
      f.box(x-k*.073,v,.072,.112,.051,.049,iron)
      leaf.box(-k*w*.24,v,.029,w*.53,.056,.013,iron)
      for(const t of [.14,.29,.451])leaf.ball(-k*w*t,v,.041,.013,.013,.008,iron)
    }
    leaf.beam(-k*.04,y+.19,0,-k*(w-.03),y+1.407,0,.029,iron)
    leaf.obstacle(-k*w/2,0,w,.079)
    f.obstacle(x,0,.166,.166)
  }
}
const circle=t=>[11.76+14.5*Math.cos(t)+6.67*Math.sin(t),-304.53-6.17*Math.cos(t)+15.97*Math.sin(t)]
const join=i=>circle(i*pi/36)
const drive={...gravel,colour:'#bba986'}
export function wellingtonGarden(s){
  parcel(rim,lawn)
  for(let i=0;i<rim.length;i++){
    const f=run(...rim[i],...rim[(i+1)%rim.length])
    if(i===12||i===rim.length-1)gate(f)
    else fence(f)
  }
  const loop=Array.from({length:73},(_,i)=>join(i))
  path(loop,1.58,drive)
  path([[-10.48,-299.55],[-6.38,-300.39],join(37)],1.69,drive)
  path([[29.9,-314.025],[27.48,-312.7],join(69)],1.69,drive)
  // Five banks, each curving away from the path. Leave open grass
  // in front of both gates and between the groups of limes.
  for(const [a,b] of [[1,6],[7,11],[13,16],[17,20],[21,23]]){
    const outer=rim.slice(a,b+1)
    const back=outer.map(([x,z],j)=>{
      const t=.086+.067*Math.sin(j*pi/(b-a))
      return [x+t*(11.76-x),z-t*(304.53+z)]
    })
    parcel([...outer,...back.slice().reverse()],soil)
    for(let j=1;j<back.length;j++){
      const [x,z]=back[j-1],[u,v]=back[j]
      border(s,[x,z],[u,v],-1,.92)
      const n=Math.ceil(Math.hypot(x-u,z-v)/1.28)
      for(let k=0;k<n;k++){
        const t=(k+.5)/n
        shrub(s,x+(u-x)*t+.61*(outer[j][0]-u),z+(v-z)*t+.61*(outer[j][1]-v),
          .72+.625*Math.sin(.87*k+j+a)**2)
      }
    }
  }
  // Keep the Wellingtonia's single leader and low whorls visible
  // over the gate. Its present height would dominate the roofline.
  landmarkTree(s,21.46,-325.48,15.72,'sequoia')
  oval(21.46,-325.48,.96,.84,.08,soil)
  for(const [x,z,h,t,spread=1] of [
    [-6.1,-318.33,9.72,'yew',.73],[.82,-324.2,10.27,'lime'],[10.4,-327.12,12.6,'beech'],
    [25.24,-319.26,6.67,'yew',.57],
    [31.66,-304.1,8.72,'lime'],[32.04,-296.36,10.46,'beech'],[22.13,-288.5,8.11,'yew',.67],
    [14.7,-283.85,10.87,'lime'],[5.04,-286.37,11.52,'elm'],[-6.72,-295.93,12.45,'maple'],
    [11.78,-305.21,11.35,'lime'],[2.05,-307.43,8.41,'lime'],[13.75,-314.6,8.31,'lime'],
    [21.67,-302.47,9.72,'lime'],[10.41,-295.09,8.63,'lime']
  ]){
    standard(s,x,z,h,t,{spread})
    oval(x,z,.73,.61,.08,soil)
  }
  for(const [x,z] of [[-11.81,-301.56],[29.9,-316.16],[6.51,-277.32],[11.68,-331.5],[37.65,-289.8]]){
    const f=site(0,0,x,z)
    gasStandard(f,{post:'#292c2c'})
    f.obstacle(0,0,.378,.378)
  }
  // OS L.B. Assume the cylindrical pattern in use before George V.
  const box=site(0,0,6.93,-276.22)
  pillarBox(box,.262)
  box.obstacle(0,0,.58,.58)
}
