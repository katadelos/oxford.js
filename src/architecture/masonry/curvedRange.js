import {reliefColour} from '../materials.js'
import {Color} from 'three'
import {arcSteps,samples,stations,sweep} from '../geometry/surfaces.js'
import {mouldings} from '../nearby.js'
import {course,profile} from '../geometry/moulding.js'
import {archPath} from '../profiles.js'
import {glassFaces} from './deepOpening.js'

const tau=2*Math.PI,stone=reliefColour('#bfab8c','ashlar'),dress=reliefColour('#ddc9a7','ashlar'),shade=reliefColour('#95816b','ashlar')
const slate=reliefColour('#54555a','slate'),glass=new Color('#768d93')

// Wall paths are [x,z] in walking order, with the exterior to the
// right when viewed from above (+z outside for a path along +x).
// Explicit back and crown paths retain the same surveyed vertices.
export function wallPath(plan,{closed=false,thickness=.54,back,crown=plan}={}){
  const n=plan.length
  if(n<(closed?3:2)||crown.length!==n||(back&&back.length!==n)||!(thickness>0))
    throw Error('Expected matching wall plans and positive thickness')
  const path=stations(plan.map(([x,z])=>[x,0,z]),closed)
  function inner(points){
    const normals=points.map(([x,z],i)=>{
      const [a,b]=points[(i+1)%n],d=Math.hypot(a-x,b-z)
      if(!d)throw Error('Repeated vertex on range')
      return [(b-z)/d,(x-a)/d]
    })
    return points.map(([x,z],i)=>{
      const a=normals[i===0&&!closed?0:(i+n-1)%n],b=normals[i===n-1&&!closed?i-1:i]
      const m=1+a[0]*b[0]+a[1]*b[1]
      if(m<.05)throw Error('Reversing wall mitre')
      return [x+thickness*(a[0]+b[0])/m,z+thickness*(a[1]+b[1])/m]
    })
  }
  back??=inner(plan)
  const inside=crown.map(([x,z],i)=>[x+back[i][0]-plan[i][0],z+back[i][1]-plan[i][1]])
  const {distances,length}=path
  for(let i=1;i<distances.length;i++){
    const a=i-1,b=i%n
    for(const row of [back,crown,inside]){
      const dot=(row[b][0]-row[a][0])*(plan[b][0]-plan[a][0])+(row[b][1]-row[a][1])*(plan[b][1]-plan[a][1])
      if(!(dot>0))throw Error('Wall thickness folds a return')
    }
  }
  // t is the fraction of the wall height, d the fraction through
  // the wall from its street face. Negative d projects a moulding.
  function point(s,t,d=0){
    if(!(s>=-1e-7&&s<=length+1e-7))throw Error('Opening outside range')
    let j=1
    while(j<distances.length-1&&distances[j]<s)j++
    const k=j-1,q=(s-distances[k])/(distances[j]-distances[k])
    return [0,1].map(axis=>{
      const at=i=>plan[i][axis]+(crown[i][axis]-plan[i][axis])*t+(back[i][axis]-plan[i][axis])*d
      return (1-q)*at(k)+q*at(j%n)
    })
  }
  return {point,distances,length,closed}
}

export function arcPlan(radius,angle,{sides,tolerance=.012,concave=false,centre=[0,0]}={}){
  if(!(radius>0&&angle>0&&angle<=tau))throw Error('Expected positive radius and arc up to one turn')
  const closed=angle===tau
  if(sides!=null&&!(Number.isInteger(sides)&&sides>angle/Math.PI))throw Error('Invalid arc divisions')
  return samples(sides??arcSteps(radius,angle,tolerance),t=>{
    const a=(t-.5)*angle
    return [centre[0]+radius*Math.sin(a),centre[1]+(concave?-1:1)*radius*Math.cos(a)]
  },closed)
}

// Cut both wall leaves on the same stations, including any corners
// between jambs. Multiple storeys can share a run. An opening's 'at'
// is the distance in metres from the first plan point. A traced head
// runs left to right as [offset from centre, height above datum].
export function pathWall(f,{plan,closed,thickness,back,crown,base=0,top,openings=[],
    courses=[],edge,wall=stone,reveal=shade,range=1600}){
  if(!(top>base))throw Error('Invalid wall levels')
  const rail=wallPath(plan,{closed,thickness,back,crown}),draw=mouldings(f,range)
  const {length,distances}=rail
  const pos=(s,y,d=0)=>{
    const [x,z]=rail.point(s,(y-base)/(top-base),d)
    return [x,y,z]
  }
  const cuts=[],pane=openings.some(o=>o.glazing)&&glassFaces(f,range)
  for(const {at,width,sill,head,rise=0,pointed=false,glazing=null,id,trace,joinery} of openings){
    const left=at-width/2,right=at+width/2
    if(!(width>0&&left>0&&right<length&&sill>=base&&head<top&&head>sill+rise&&rise>=0))
      throw Error('Invalid opening at '+at)
    if(cuts.some(c=>left<c.right&&right>c.left&&sill<c.peak&&head>c.sill))throw Error('Overlapping path openings')
    const arc=trace?trace.map(([x,y])=>[x+at,y]):rise?
      archPath(at,head-rise,width/2,rise,pointed,arcSteps(Math.max(width/2,rise),Math.PI/2,.009)):
      [[left,head],[right,head]]
    if(arc.length<2||Math.abs(arc[0][0]-left)>1e-7||Math.abs(arc.at(-1)[0]-right)>1e-7||
      arc.some(([x,y],i)=>!(y>sill&&y<=head+1e-7&&(!i||x>arc[i-1][0]))))throw Error('Invalid opening head')
    const height=s=>{
      let j=1
      while(j<arc.length-1&&arc[j][0]<s)j++
      const [a,y]=arc[j-1],[b,v]=arc[j]
      return y+(v-y)*(s-a)/(b-a)
    }
    cuts.push({left,right,sill,height,peak:head,arc,glazing,joinery})
    const [x,y,z]=pos(at,(sill+head)/2)
    if(id)f.part(id,{kind:'path-opening',station:at,width,height:head-sill,sill,head,arc,x,y,z})
  }
  const knots=[...distances,...cuts.flatMap(c=>c.arc.map(p=>p[0]))].sort((a,b)=>a-b)
    .filter((x,i,a)=>!i||x-a[i-1]>1e-7)
  function end(x,b,t){
    draw(reveal,pos(x,b),pos(x,t),pos(x,t,1),pos(x,b,1))
  }
  for(const c of cuts)for(const x of [c.left,c.right])end(x,c.sill,c.height(x))
  if(!closed)for(const s of [0,length])end(s,base,top)
  for(let j=1;j<knots.length;j++){
    const a=knots[j-1],b=knots[j],mid=(a+b)/2
    const stack=cuts.filter(c=>mid>c.left&&mid<c.right).sort((u,v)=>u.sill-v.sill)
    const bed=(l,r)=>draw(reveal,pos(a,l),pos(b,r),pos(b,r,1),pos(a,l,1))
    let y=base,v=base
    function band(l,r){
      if(y===l&&v===r)return
      for(const d of [0,1])draw(wall,pos(a,y,d),pos(b,v,d),pos(b,r,d),pos(a,l,d))
    }
    if(stack[0]?.sill!==base)bed(base,base)
    for(const c of stack){
      band(c.sill,c.sill)
      if(c.sill>base)bed(c.sill,c.sill)
      y=c.height(a);v=c.height(b)
      bed(y,v)
      if(c.glazing)pane(c.glazing,pos(a,c.sill,.6),pos(b,c.sill,.6),pos(b,v,.6),pos(a,y,.6))
    }
    band(top,top)
    bed(top,top)
  }
  // Map the frame through the same depth and batter as the glass.
  // Transoms follow every surveyed turn, including a corner within a light.
  for(const {left,right,height,sill,joinery} of cuts){
    if(!joinery)continue
    const {lights=2,transoms=[],colour=dress,gauge=.054}=joinery
    const stops=knots.filter(s=>s>=left-1e-7&&s<=right+1e-7)
    const point=(s,y)=>pos(s,y,.6)
    const d=gauge/2,section=[[-d,-d],[d,-d],[d,d],[.58*d,1.45*d],[-.58*d,1.45*d],[-d,d]]
    const bar=(path,up)=>sweep(f,colour,path,section,{up,closed:true,range:380})
    for(let i=0;i<=lights;i++){
      const s=left+d+(right-left-2*d)*i/lights
      const a=point(s-d,sill),b=point(s+d,sill)
      bar([point(s,sill),point(s,height(s))],[b[2]-a[2],0,a[0]-b[0]])
    }
    bar(stops.map(s=>point(s,height(s))),[0,1,0])
    for(const y of [sill,...transoms]){
      if(stops.some(s=>y<sill||y>height(s)))throw Error('Transom outside opening')
      bar(stops.map(s=>point(s,y)),[0,1,0])
    }
  }
  for(const {y,section,colour=dress} of [...courses,...(edge?[edge]:[])]){
    const a=y+Math.min(...section.map(p=>p[1])),b=y+Math.max(...section.map(p=>p[1]))
    const gaps=cuts.filter(c=>c.peak>a&&c.sill<b).sort((p,q)=>p.left-q.left)
    let start=0
    const runs=[]
    for(const gap of [...gaps,{left:length}]){
      const end=gap.left
      if(end>start){
        const loop=closed&&!gaps.length
        const stops=[start,...distances.filter(s=>s>start&&s<end)]
        if(!loop)stops.push(end)
        runs.push(stops)
      }
      start=Math.max(start,gap.right)
    }
    if(closed&&runs.length>1)runs[0]=[...runs.pop().slice(0,-1),...runs[0]]
    for(const run of runs)course(f,colour,run.map(s=>pos(s,y)),section,{loop:closed&&!gaps.length,range})
  }
  return {...rail,pos,knots,cuts}
}

// Choose the prototype before supplying surveyed paths and schedules.
// Curved terraces use true circular stations rather than a series of
// independent straight houses. A tower's first station falls between bays.
export function curvedRange(f,{style='bow',...spec}={}){
  const closed=style==='tower',concave=style==='concave'
  const [r,a,n]=({bow:[5.4,1.53,5],terrace:[7.8,1.06,6],apse:[3.55,Math.PI,5],
    chancel:[3.55,Math.PI,5],tower:[3.22,tau,9],concave:[5.4,1.53,5],taper:[3.6,2.76,5],
    irregular:[0,0,4]})[style]
  const plan=style==='irregular'?[[-3.8,-2],[-2.65,-.58],[-.42,0],[1.94,-.32],[3.7,-1.68]]:
    arcPlan(r,a,{sides:style==='chancel'?5:undefined,concave,centre:[0,concave?r*Math.cos(a/2):-r]})
  const thickness=.51,base=0,top=4.57
  const {length}=wallPath(plan,{closed,thickness})
  const openings=Array.from({length:n},(_,i)=>({at:length*(i+.5)/n,width:1.03,sill:.87,head:3.9,
    rise:style==='terrace'?0:.76,pointed:style==='chancel'||style==='apse',glazing:glass,
    joinery:style==='terrace'?{lights:3,transoms:[1.62,2.39,3.15],gauge:.034}:{lights:2,transoms:[2.31]}}))
  if(style==='terrace')for(let i=0;i<n;i+=3)Object.assign(openings[i],{sill:0,glazing:null,joinery:null,rise:.46})
  const section=profile(-.018,0).projection(.112).ovolo(.051,.064).fillet(.051).weather(.142,.057).points
  const crown=style==='taper'?plan.map(([x,z])=>[.79*x,.79*(z+r)-r]):plan
  return pathWall(f,{plan,closed,crown,thickness,base,top,openings,courses:[{y:.621,section},{y:4.08,section}],
    edge:{y:top,section:[[-.61,0],[.19,0],[.19,.089],[.089,.19],[-.61,.21]],colour:slate},...spec})
}
