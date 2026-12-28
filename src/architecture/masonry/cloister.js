import {reliefColour} from '../materials.js'
import {face} from '../range.js'
import {stoneTrace} from '../stoneTrace.js'
import {mouldings,repeatRelief} from '../nearby.js'
import {vault} from '../gothic/vaults.js'
import {samples,sweep} from '../geometry/surfaces.js'
import {parcel,path} from '../../landscape/cover.js'
import {downpipe} from '../roofs/rainwater.js'
import {walkPlan} from './walkPlan.js'

function repeated(f,items,key,emit){
  const sets=new Map()
  for(const item of items){
    const id=key(item).map(x=>Math.round(x*1e6)).join('/')
    if(!sets.has(id))sets.set(id,[])
    sets.get(id).push(item)
  }
  for(const group of sets.values())repeatRelief(f,group,g=>emit(g,group[0]))
}

// Grid lines are the edges of the clear vault. The arcade projects
// outwards, the respond sits against an existing wall on the line.
export function vaultedWalk(f,{pier,leaf,top,colour,trim,respond=.16,base=-.7,
    edge=()=> 'arcade',paving,threshold,drain,...grid}){
  const plan=walkPlan(grid),{cells,edges,corners}=plan
  if(!(pier>0&&leaf>0&&respond>0&&grid.rise>0&&corners.every(p=>p.y>base&&top>p.y+grid.rise)))
    throw Error('Invalid cloister dimensions')
  const stones=reliefColour(colour,'ashlar'),dress=reliefColour(trim,'ashlar')
  const arcs=[],supports=new Map()
  for(const e of edges){
    const {a,b,k,yaw,width}=e,kind=edge(e)
    const line=[f.survey(a.x,a.z),f.survey(b.x,b.z)]
    if(kind==='threshold'&&threshold)path(line,threshold.width,threshold.material)
    if(kind==='open'||kind==='threshold')continue
    if(!['wall','arcade'].includes(kind)||width<=pier)throw Error('Invalid walk edge '+kind)
    if(kind==='arcade')arcs.push({a,b,x:(a.x+b.x)/2,z:(a.z+b.z)/2,yaw,width,left:a.y,right:b.y})
    for(const p of [a,b]){
      const prior=supports.get(p)
      if(!prior||kind==='arcade'&&prior.kind==='wall')supports.set(p,{kind,yaw,k,end:p===b})
      else if(kind===prior.kind&&prior.k!==k){
        const turn=((prior.end?k-prior.k:prior.k-k)+4)%4
        if(turn!==1&&turn!==3)throw Error('Disjoint walks touching at '+p.id)
        prior.turn=turn===1?1:-1
        prior.other=yaw
      }
    }
  }
  for(const p of corners){
    const support=supports.get(p)
    if(!support&&p.boundary)continue
    const {kind,yaw,turn,other}=support??{kind:'pier',yaw:0}
    const wall=kind==='wall',corner=turn&&!wall
    const width=corner?leaf+pier/2:pier,d=wall?respond:corner?width:kind==='pier'?pier:leaf
    // At an inside turn both leaves lie in the same quadrant. Keep the
    // clear vault corner free, with half a pier beyond each outer arris.
    const shift=wall?-d/2:kind==='pier'?0:turn===1?(leaf-pier/2)/2:d/2
    const x=p.x+shift*(Math.sin(yaw)+(corner?Math.sin(other):0))
    const z=p.z+shift*(Math.cos(yaw)+(corner?Math.cos(other):0))
    const g=face(f,x,z,yaw)
    g.box(0,(p.y+base)/2,0,width,p.y-base,d,colour)
    if(!wall)g.obstacle(0,0,width+.16,d+.16)
    for(const [y,h,t] of [[.31,.62,.06],[.69,.14,.096],[p.y-.105,.21,.095]])
      g.box(0,y,0,width+2*t,h,d+2*t,trim)
    if(!wall&&f.part)f.part('pier-'+p.id,{kind:'pier',x,width,depth:d,z,y:p.y/2,height:p.y,yaw})
    if(drain&&drain.at(p))downpipe(g,{path:drain.path(p,d)})
  }
  for(const arc of arcs){
    arc.start=supports.get(arc.a).turn??0
    arc.end=supports.get(arc.b).turn??0
    arc.l=-arc.width/2+pier/2+(arc.start<0?leaf:0)
    arc.r=arc.width/2-pier/2-(arc.end<0?leaf:0)
    if(arc.r<=arc.l)throw Error('Arcade too narrow at return')
  }
  repeated(f,arcs,a=>[a.width,a.left,a.right,a.start,a.end],(g,{width,left,right,start,end,l,r})=>{
    const draw=mouldings(g,900),trace=stoneTrace(draw)
    const arc=samples(28,t=>{
      const x=(r+l-(r-l)*Math.cos(Math.PI*t))/2
      return [x,left+(right-left)*t+grid.rise*Math.sin(Math.PI*t)]
    })
    // Both spandrels meet at the same outer arris, including inside turns.
    for(const z of [leaf,0]){
      const a=-width/2-start*z,b=width/2+end*z
      trace.plane(stones,z,[[a,left],...arc,[b,right],[b,top],[a,top]])
    }
    for(let i=1;i<arc.length;i++){
      const a=arc[i-1],b=arc[i]
      draw(dress,[...a,leaf],[...b,leaf],[...b,0],[...a,0])
    }
    sweep(g,dress,arc.map(p=>[...p,leaf]),[[0,0],[0,.046],[-.046,.068],[-.09,.068],
      [-.11,.053],[-.154,.088],[-.179,.088],[-.179,0]],{up:[0,0,1],caps:true})
  })
  if(paving)for(const {points} of cells)parcel(points.map(p=>f.survey(p.x,p.z)),paving)
  repeated(f,cells,c=>[c.width,c.depth,...c.points.map(p=>p.y)],(g,{width,depth,points,rise})=>
    vault(g,{style:'groin',width,depth,springCorners:points.map(p=>p.y),rise,colour:dress}))
  return {...plan,arcs}
}

export function cloister(f,{from,to,count,depth,leaf,...spec}){
  if(!(Number.isInteger(count)&&count>0&&depth>leaf))throw Error('Invalid cloister run')
  const stations=samples(count,t=>from+(to-from)*t),pitch=(to-from)/count
  const plan=vaultedWalk(f,{...spec,leaf,xs:stations,zs:[-depth,-leaf],
    runs:[{from:[0,0],to:[count-1,0]}],edge:({k})=>['arcade','threshold','wall','threshold'][k]})
  return {stations,pitch,span:pitch-spec.pier,bays:plan.cells.map(({x})=>({x})),plan}
}
