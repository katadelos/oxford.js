import {laneIndex} from '../src/landscape/carriageway.js'
import {laneWidth} from '../src/landscape/wheelways.js'
import {graniteCourses} from '../src/landscape/sett.js'
import {carfaxTram} from '../src/survey/carfaxTram.js'
import {survey as floors} from '../src/survey/levels.js'
import {grid} from '../src/survey/southRoads.js'
import {mm,survey,axis} from './survey-units.js'

// Find the limits of a spanning floor on the actual carriageway. The
// contact tiles also cover the approaches and the water below the deck.
// Infer a narrow joint square to the lane at each change of support.
function spans(p,surfaces,runs){
  const [a,b]=grid(p.a,p.b),[x,z]=grid(p.a+p.u,p.b+p.v)
  const near=surfaces.filter(s=>s.west<=Math.max(a,x)&&s.east>=Math.min(a,x)&&
    s.north<=Math.max(b,z)&&s.south>=Math.min(b,z))
  if(!near.length)return
  function onDeck(d){
    const u=a+(x-a)*d/p.length,v=b+(z-b)*d/p.length
    return near.some(s=>u>=s.west&&u<=s.east&&v>=s.north&&v<=s.south&&Number.isFinite(s.sample(u,v)))
  }
  function add(from,to,face){
    if(mm(to-from)<1)return
    const width=side=>[from,to].map(d=>mm(laneWidth(p,d,side)))
    runs.push({face,start:survey(p.a+p.c*from,p.b+p.t*from),axis:axis(p.c,p.t),
      length:mm(to-from),left:width(-1),right:width(1)})
  }
  const steps=Math.ceil(p.length*2)
  let deck=onDeck(-.001),from=0
  for(let i=1;i<=steps;i++){
    let lo=p.length*(i-1)/steps,hi=p.length*i/steps
    if(onDeck(hi-.001)===deck)continue
    for(let j=0;j<10;j++){
      const mid=(lo+hi)/2
      if(onDeck(mid)===deck)lo=mid
      else hi=mid
    }
    if(deck)add(from,hi,'Bridge')
    add(hi-.075,hi+.075,'Joint')
    from=hi
    deck=!deck
  }
  if(deck)add(from,p.length,'Bridge')
}

export function pavement(){
  const runs=[],surfaces=[...floors.bounds()].filter(p=>p.water||p.bridge)
  for(const p of laneIndex().values().sort((a,b)=>a.order-b.order)){
    if(p.length<.001||p.radius<=1.12)continue
    const width=side=>[0,p.length].map(d=>mm(laneWidth(p,d,side)))
    const face=p.tram?'Tram':p.centre?'Centre':p.finish===128?'Cobbles':p.finish>=128?'Setts':
      p.access==='yard'?'Yard':p.access==='cart'?'Cart':p.finish===24?'Earth':'Metal'
    runs.push({face,start:survey(p.a,p.b),axis:axis(p.c,p.t),length:mm(p.length),
      left:width(-1),right:width(1),station:mm(p.station),seed:p.seed,
      skew:[mm(p.start),mm(p.end)]})
    spans(p,surfaces,runs)
  }
  // Read the running tables themselves, including the two passing roads,
  // the mitres, curves and flange gaps. Ignore the buried seats and lips.
  carfaxTram({profileMatrix(key,geometry,matrix){
    if(key!=='stock/tram-head')return
    const m=matrix.elements,u=m[0],v=m[2],length=Math.hypot(u,v)
    if(mm(length)<1)return
    const start=survey(m[12]-u/2,m[14]-v/2),dir=axis(u/length,v/length)
    // Coalesce collinear subdivisions made only to follow a change of grade.
    const last=runs.at(-1)
    if(last.face==='Rail'&&last.axis[0]===dir[0]&&last.axis[1]===dir[1]&&
      Math.hypot(...start.map((d,i)=>d-last.start[i]-last.length*dir[i]/1e6))<2){
      last.length=Math.round((start[0]-last.start[0])*dir[0]/1e6+(start[1]-last.start[1])*dir[1]/1e6+length*1000)
    }else runs.push({face:'Rail',start,axis:dir,length:mm(length),left:[65,65],right:[65,65]})
  }})
  return {runs,courses:graniteCourses().map(row=>mm(row.end))}
}
