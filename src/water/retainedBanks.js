import {retainedBanks} from '../survey/retainedBanks.js'
import {retainedGround} from '../landscape/retainedGround.js'
import {spatialIndex} from '../core/spatial.js'
import {world,grid} from '../survey/southRoads.js'

const index=spatialIndex(24)
export const retained=retainedBanks.map(plan=>{
  const edge=retainedGround(plan)
  index.add(edge,...edge.bounds)
  return edge
})
export function gradeRetained(grade){
  for(const edge of retained)grade(...edge.bounds,(x,z,h)=>edge.grade(...grid(x,z),h))
}
export function retainedAt(a,b){
  for(const edge of index.at(a,b)??[]){
    const p=edge.locate(a,b)
    if(p&&p.station>=0&&p.station<=edge.length&&p.d> -2&&p.d<edge.span)return edge
  }
}

// Grading and streaming can replace a survey under a retained strip.
// Every consumer of that revision shares exactly the same section rows.
const profiles=new WeakMap()
export function retainedRows(edge,terrain,revision){
  const cached=profiles.get(edge)
  if(cached?.revision===revision&&cached.terrain===terrain)return cached.rows
  const rows=edge.rows((a,b)=>terrain(...world(a,b)))
  profiles.set(edge,{rows,revision,terrain})
  return rows
}
