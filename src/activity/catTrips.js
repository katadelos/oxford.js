import {roadMargin} from '../landscape/carriageway.js'

// One family at most in each neighbourhood. Start the search for a
// sheltered home on a connected walk, favouring courts and passages.
export function homeWalk(nodes){
  let best=-Infinity,site
  for(const p of nodes){
    if(!p.kind||!p.edges.length||p.width<.4||p.kind==='platform')continue
    const seed=p.x*.38+p.z*.63
    const score=Math.sin(3*seed)+(p.kind==='street'?0:1.6)+(p.doors.length?.5:0)
    if(score>best&&roadMargin(p.x,p.z)>=.15){
      site={x:p.x,z:p.z,seed}
      best=score
    }
  }
  return site
}
