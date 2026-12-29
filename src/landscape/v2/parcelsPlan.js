// Farm boundaries are physical objects, not a stroke repeated around each
// coloured face. Index half-edges by surveyed endpoints (either direction).
// A wet margin or a lane may separate faces, leaving an edge with one owner.
const key=([a,b],[x,z])=>a<x||a===x&&b<z?[a,b,x,z].join():[x,z,a,b].join()

// Full width and height above the root line, in metres. The laid section
// includes the binding and carries another season's growth above it.
// In the Crawley survey SP3411, 119 separates the road from wet pasture.
// Neither it nor the open grazing by the Horseshoe (Taunt, POX0091306,
// 1900) needs thorn.
export const hedgeHeight={trimmed:1.72,laid:1.68,overgrown:2.51}
const sizes={
  laid:[.88,hedgeHeight.laid],trimmed:[1.13,hedgeHeight.trimmed],overgrown:[1.72,hedgeHeight.overgrown],formal:[.34,.78],
  wall:[.66,1.24],mortared:[.48,1.56],fence:[.18,1.18],bank:[2.42,.44],ditch:[3.36,.24]
}
const treatment=({kind,management})=>kind&&kind!=='hedge'?kind:management??'trimmed'
export function boundaryRun(line){
  const management=treatment(line)
  if(management==='open')return
  const size=sizes[management]
  if(!size)throw Error('Unknown boundary '+management)
  const width=line.width??size[0],height=line.height??size[1]
  if(!(width>0&&height>0))throw Error('Invalid boundary size '+line.id)
  return {...line,management,width,height,brush:line.brush<0?-1:1}
}

export function division(parcels,boundaries){
  const edges=new Map(),fields=new Map()
  for(const parcel of parcels){
    const {id,points}=parcel
    if(fields.has(id))throw Error('Repeated field '+id)
    const field={...parcel,edges:[],neighbours:new Set()}
    fields.set(id,field)
    for(let j=0;j<points.length;j++){
      const a=points[j],b=points[(j+1)%points.length],k=key(a,b)
      const edge=edges.get(k)??{points:[a,b],owners:[]}
      if(edge.owners.length>=2)throw Error('Too many fields at '+k)
      for(const owner of edge.owners){
        field.neighbours.add(owner)
        fields.get(owner).neighbours.add(id)
      }
      edge.owners.push(id)
      edges.set(k,edge)
      field.edges.push(edge)
    }
  }
  const runs=[],gates=[]
  for(const boundary of boundaries){
    const {points,gaps=[],id}=boundary
    const kind=treatment(boundary)
    let length=0
    const distances=[0]
    for(let j=1;j<points.length;j++){
      const [a,b]=points[j-1],[x,z]=points[j],d=Math.hypot(x-a,z-b)
      if(!d)throw Error('Empty boundary segment '+id)
      length+=d
      distances.push(length)
      const edge=edges.get(key(points[j-1],points[j]))
      if(edge)edge.boundary=id
    }
    function at(s){
      const j=Math.max(1,distances.findIndex(d=>d>=s))
      const t=(s-distances[j-1])/(distances[j]-distances[j-1])
      return points[j-1].map((u,i)=>u+(points[j][i]-u)*t)
    }
    // Cut once by station so hedge, bank, collision and gate share the
    // same ends even when the opening straddles a change of bearing.
    const gated=boundary.gate!==false&&kind!=='ditch'&&kind!=='bank'&&kind!=='open'
    let previousGate
    function part(a,b){
      if(b<=a)return
      const line=points.filter((p,i)=>a<distances[i]&&distances[i]<b)
      const section=[at(a),...line,at(b)]
      runs.push({...boundary,points:section,gateStart:gated&&a>0,gateEnd:gated&&b<length})
      if(previousGate)previousGate.after=section[1]
      return section.at(-2)
    }
    let start=0
    for(const [centre,w] of gaps){
      const a=centre-w/2,b=centre+w/2
      if(a<start||b>length||w<=0)throw Error('Bad opening at '+id+' station '+centre)
      const before=part(start,a)
      if(gated){
        previousGate={from:at(a),to:at(b),before,boundary,id}
        gates.push(previousGate)
      }
      start=b
    }
    part(start,length)
  }
  return {fields,edges,runs,gates}
}
