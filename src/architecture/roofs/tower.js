// The stage radius is measured to the flats. Each stage has an absolute
// sill, head, bearing and top course. This keeps the individual storeys
// measurable when a square base changes to an octagon above the arcade.
import {Color} from 'three'
import {face} from '../range.js'
import {mouldings,repeatRelief} from '../nearby.js'
import {stoneTrace} from '../stoneTrace.js'
import {glassFaces,openingContour} from '../masonry/deepOpening.js'
import {diamondQuarries} from '../craft/leaded.js'
import {samples,sweep,loft,revolve} from '../geometry/surfaces.js'
import {finial,vane} from './crowns.js'
import {roofFootprint} from './roofPlanes.js'

const edge=new Color('#948d79'),lead=new Color('#545557'),glass=new Color('#8f9998')
const tau=2*Math.PI

function lanternFace(f,{width:w,y,top,mode,rows=2}){
  const rise=Math.min(.4*w,.29*(top-y)),sill=y+.12
  const outside=[[-w/2,y],[-w/2,top],[w/2,top],[w/2,y]]
  const light=openingContour({width:.79*w,sill,head:top-.116,rise,steps:10})
  const frame=stoneTrace(mouldings(f,950))
  frame.plane(lead,0,outside,[light])
  frame.plane(lead,-.112,outside,[light])
  frame.bevel(edge,light,0,light,-.112)
  if(mode==='blind')frame.plane(lead,-.109,light)
  if(mode==='glass'){
    stoneTrace(glassFaces(f,950)).plane(glass,-.088,light)
    diamondQuarries(f,light,{z:-.061,pitch:.111,gauge:.011})
    for(let i=1;i<=rows;i++)f.box(0,sill+(top-.116-rise-sill)*i/rows,-.031,.8*w,.024,.037,lead)
  }
  f.box(-w/2,(y+top)/2,-.022,.126,top-y,.173,edge)
  for(const v of [y,top-.126])f.box(-w/2,v+.063,-.025,.172,.126,.21,edge)
}

function scrollBracket(g){
  const scroll=samples(38,t=>{
    const a=2.62*Math.PI*t,r=.016+.126*t
    return [0,.198+r*Math.sin(a),.124+r*Math.cos(a)]
  })
  scroll.push([0,.401,.056],[0,.512,.038],[0,.604,.071],[0,.631,.131],[0,.612,.167])
  sweep(g,edge,scroll,[[-.032,-.019],[.032,-.019],[.032,.019],[-.032,.019]],
    {closed:true,caps:true,smooth:true,up:[1,0,0],range:185})
  loft(g,lead,[[0,.085],[.066,.132],[.102,.132]].map(([y,w])=>
    [[-w,y,-.031],[-w,y,1.6*w],[w,y,1.6*w],[w,y,-.031]]),{smooth:false,caps:true})
}

function polygon(g,sides,section,colour,options={}){
  const factor=1/Math.cos(Math.PI/sides)
  return revolve(g,colour,section.map(([h,r])=>[h,r*factor]),
    {steps:sides,start:-Math.PI/sides,faceted:true,range:1600,...options})
}

// The final course returns to the true plan of the next stage. A swept
// meridian can run along the corners or the middle of each lead sheet.
export function stagedTower(f,{x=0,z=0,yaw=0,stages,curb,crown,terminal='vane'}){
  if(!stages?.length)throw Error('A tower needs a stage')
  const g=face(f,x,z,yaw)
  const {radius,sides=8,y}=stages[0]
  const phase0=stages[0].phase??0
  const aperture=roofFootprint({x,z,yaw:yaw+phase0,radius,sides})
  if(curb){
    polygon(face(g,0,0,phase0),sides,curb.section??[[curb.bottom,radius],[y,radius]],curb.colour??lead,
      {caps:true})
  }
  for(const [i,s] of stages.entries()){
    const {y,top,radius:r,sides:n=8,mode='open',panel=lanternFace,brackets,phase=0}=s
    if(!(top>y&&r>0&&Number.isInteger(n)&&n>=3))throw Error('Invalid tower stage')
    const next=stages[i+1],k=face(g,0,0,phase)
    const width=2*r*Math.tan(Math.PI/n)
    const angles=samples(n,t=>tau*t,true)
    for(const a of angles){
      const b=face(k,r*Math.sin(a),r*Math.cos(a),a)
      panel(b,{...s,width,mode,bearing:a})
    }
    if(brackets)repeatRelief(k,angles.map(a=>{
      const yaw=a+Math.PI/n,d=r/Math.cos(Math.PI/n)
      return {x:d*Math.sin(yaw),z:d*Math.cos(yaw),y,yaw}
    }),brackets===true?scrollBracket:brackets)
    const h=(next?.y??crown.section[0][0])-top
    if(!(h>0))throw Error('Tower cornice requires positive clearance')
    const lip=s.cornice??[[0,0],[.14,.042],[.32,.042],[.63,.101],[.82,.101],[1,.075]]
    const section=lip.map(([u,d])=>[top+u*h,r+d])
    const target=next?.radius??crown.section[0][1]
    const count=next?(next.sides??8):(crown.sides??n),angle=next?.phase??0
    if(n!==count||phase!==angle){
      // Carry each arris across the sloping weathering of a change in plan.
      const source=section.at(-1)
      source[0]=Math.min(source[0],top+.91*h)
      const ring=(radius,sides,yaw,y)=>roofFootprint({radius,sides,yaw}).map(([u,w])=>[u,y,w])
      loft(g,s.colour??lead,[ring(source[1],n,phase,source[0]),ring(target,count,angle,top+h)],
        {smooth:false,range:1600})
    }else if(section.at(-1)[0]!==top+h||target!==section.at(-1)[1]){
      section.push([top+h,target])
    }
    polygon(k,n,section,s.colour??lead)
    if(s.fillet)polygon(k,n,s.fillet.map(([u,d])=>[top+h*u,r+d]),edge)
  }
  const {section,sides:n=stages.at(-1).sides??8,colour=lead,ribs=true,seams=0,
    rib=[[-.021,0],[-.021,.018],[0,.035],[.021,.018],[.021,0]],seamColour=edge}=crown
  polygon(g,n,section,colour,{caps:true})
  for(let i=0;i<n;i++){
    const b=face(g,0,0,tau*i/n)
    for(let j=0;j<=seams;j++){
      if(!j&&!ribs)continue
      const offset=Math.tan(Math.PI/n)*(1-2*j/(1+seams))
      const path=section.map(([v,d])=>[offset*d,v,d])
      sweep(b,seamColour,path,j?[[-.009,0],[-.008,.012],[.008,.012],[.009,0]]:rib,
        {up:[1,0,0],range:j?185:640,mitre:false})
    }
  }
  const top=section.at(-1)[0]
  if(typeof terminal==='function')terminal(g,top)
  else if(terminal==='vane')vane(g,{y:top})
  else if(terminal==='finial')finial(g,{y:top})
  return {plan:aperture,top}
}
