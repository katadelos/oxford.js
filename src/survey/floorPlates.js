// Every outline is in the floor's own metre frame. Adjoining rooms
// share a boundary. An opening through every layer leaves the land
// intact, while a cellar below a stair well still removes the land.
import {line,combine,contains,regions} from '../architecture/geometry/sketch.js'

export const rectangle=(x,z,u,v)=>[[x,z],[u,z],[u,v],[x,v]]
export const perimeter=points=>points.map((p,i)=>line(p,points[(i+1)%points.length]))
function join(outlines){
  return outlines.reduce((loops,p)=>combine(loops,[perimeter(p)]),[])
}

// Resolve straight runs round stair and flue openings, keeping the
// room joints. Only split bands touched by a cut. Callback order is
// left, right, back, front in the same frame as the measured room.
function bays(rooms,openings,visit){
  for(const room of [...rooms,...openings]){
    const [[x,z],,[u,v]]=room
    if(room.length!==4||x>=u||z>=v||room[1][0]!==u||room[1][1]!==z||room[3][0]!==x||room[3][1]!==v)
      throw Error('Straight floor bays require ordered rectangles')
  }
  for(const [[x,z],,[u,v]] of rooms){
    let spans=[[x,u,z,v]]
    for(const [[a,b],,[c,d]] of openings){
      const next=[]
      for(const [l,r,s,t] of spans){
        if(a>=r||c<=l||b>=t||d<=s){next.push([l,r,s,t]);continue}
        if(l<a)next.push([l,a,s,t])
        if(r>c)next.push([c,r,s,t])
        if(s<b)next.push([Math.max(l,a),Math.min(r,c),s,b])
        if(t>d)next.push([Math.max(l,a),Math.min(r,c),d,t])
      }
      spans=next
    }
    for(const span of spans)visit(...span)
  }
}

export function floorPlate(rooms,openings=[]){
  const slab=join(rooms)
  const loops=openings.length?combine(slab,join(openings),'difference'):slab
  return {
    loops,
    bays:visit=>bays(rooms,openings,visit),
    contains:(x,z)=>contains(loops,[x,z]),
    cut:points=>regions(combine([perimeter(points)],loops,'difference')),
    project:point=>loops.map(path=>perimeter(path.map(edge=>point(...edge.a))))
  }
}

// Merge the solid projections, never the extents of a whole property.
// Retain internal courtyards and the open passage under a bridging room.
export function foundation(point,...plates){
  return plates.reduce((loops,p)=>combine(loops,p.project(point)),[])
}
