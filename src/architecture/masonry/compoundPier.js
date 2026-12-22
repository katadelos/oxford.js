import {Color} from 'three'
import {mouldings} from '../nearby.js'
import {cap,loft} from '../geometry/surfaces.js'
import {course,profile,changingCourse,runMoulding} from '../geometry/moulding.js'
import {datums} from '../geometry/datums.js'

// Trace the exposed plan left to right, including both short returns.
// A rear chord closes an engaged pier. For an isolated pier include all
// faces in the plan and run the mouldings round the closing edge as well.
export function compoundPier(f,{plan,stages,courses=[],free=false,colour='#d1bd96',range=900}){
  const lift=(plan,y)=>plan.map(([x,z])=>[x,y,z])
  if(stages.length<2||stages.some(({y},i)=>!Number.isFinite(y)||i&&y<=stages[i-1].y))
    throw Error('Pier stages must rise from the bearing')
  let last=stages[0].plan??plan
  const segments=[]
  const rings=[lift(last,stages[0].y)]
  for(const stage of stages.slice(1)){
    const next=stage.plan??last,top=lift(next,stage.y)
    segments.push(loft(f,new Color(stage.colour??colour),[rings.at(-1),top],{range,smooth:false}))
    rings.push(top)
    last=next
  }
  const draw=mouldings(f,range)
  cap(draw,new Color(colour),rings[0].slice().reverse())
  cap(draw,new Color(stages.at(-1).colour??colour),rings.at(-1))
  const bands=courses.map(({y,section,colour:tint=colour})=>{
    const i=stages.findIndex(s=>s.y>=y)
    if(i<0||y<stages[0].y)throw Error('Course outside pier')
    let rail=rings[i]
    if(stages[i].y!==y){
      const [a,b]=segments[i-1],t=(y-stages[i-1].y)/(stages[i].y-stages[i-1].y)
      rail=b.map((p,j)=>p.map((v,k)=>a[j][k]+t*(v-a[j][k])))
    }
    return course(f,new Color(tint),rail,section,{loop:free,caps:!free,range})
  })
  return {rings,bands}
}

export function junction(f,{style='pier',width=2.8,height=4.8,projection=.32,colour='#cfb895',
    section=[[-.02,0],[.06,0],[.06,.045],[.108,.078],[.108,.122],[-.02,.158]],
    plan=[[-1.4,0],[-1.4,.32],[-.85,.32],[-.85,.53],[.85,.53],[.85,.32],[1.4,.32],[1.4,0]],
    path=[[-2,2,0],[-1.35,2,0],[0,2,.53],[1.35,2,0],[2,2,0]]}={}){
  const w=width/2
  if(style==='rake'){
    runMoulding(f,{colour,section,plane:'elevation',path:[[-w,.2,0],[-w,height*.64,0],[-.72*w,height*.64,0],
      [0,height,0],[.72*w,height*.64,0],[w,height*.64,0],[w,.2,0]]})
    return
  }
  if(style==='transition'){
    const ogee=profile(0,0).projection(.156).fillet(.059).cymaRecta(projection,.243).fillet(.046).projection(-projection-.156)
    changingCourse(f,{colour,path,sections:path.map((_,i)=>i===Math.floor(path.length/2)?ogee.points:section)})
    return
  }
  const l=datums({foot:0,bed:height*.16,spring:height*.65,cap:height-.22,head:height})
  const pier=compoundPier(f,{plan,colour,stages:[{y:l.foot},{y:l.bed},{y:l.bed+.2,plan:plan.map(([x,z])=>[x*.9,z*.82])},
    {y:l.cap},{y:l.head,plan}],courses:[l.bed-.19,l.spring,l.cap].map(y=>({y,section}))})
  runMoulding(f,{path:[[-w-.6,l.head,0],[w+.6,l.head,0]],section,colour,returns:[projection,projection]})
  return pier
}
