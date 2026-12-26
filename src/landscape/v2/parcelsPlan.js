// Farm boundaries are physical objects, not a stroke repeated around each
// coloured face. Index half-edges by surveyed endpoints (either direction).
// A wet margin or a lane may separate faces, leaving an edge with one owner.
const key=([a,b],[x,z])=>a<x||a===x&&b<z?[a,b,x,z].join():[x,z,a,b].join()
export function division(parcels,boundaries){
  const edges=new Map(),fields=new Map()
  for(const {id,use,points} of parcels){
    if(fields.has(id))throw Error('Repeated field '+id)
    const field={id,use,points,edges:[],neighbours:new Set()}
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
    const {points,gaps,id}=boundary
    let length=0
    const distances=[0],uses=new Set()
    for(let j=1;j<points.length;j++){
      const [a,b]=points[j-1],[x,z]=points[j],d=Math.hypot(x-a,z-b)
      if(!d)throw Error('Empty boundary segment '+id)
      length+=d
      distances.push(length)
      const edge=edges.get(key(points[j-1],points[j]))
      if(edge){
        edge.boundary=id
        for(const owner of edge.owners)uses.add(fields.get(owner).use)
      }
    }
    function at(s){
      const j=Math.max(1,distances.findIndex(d=>d>=s))
      const t=(s-distances[j-1])/(distances[j]-distances[j-1])
      return points[j-1].map((u,i)=>u+(points[j][i]-u)*t)
    }
    // Cut once by station so hedge, bank, collision and gate share the
    // same ends even when the opening straddles a change of bearing.
    function part(a,b){
      if(b<=a)return
      const line=points.filter((p,i)=>a<distances[i]&&distances[i]<b)
      runs.push({...boundary,points:[at(a),...line,at(b)],uses})
    }
    let start=0
    for(const [centre,w] of gaps){
      const a=centre-w/2,b=centre+w/2
      if(a<start||b>length||w<=0)throw Error('Bad opening at '+id+' station '+centre)
      part(start,a)
      if(boundary.kind!=='ditch')gates.push({from:at(a),to:at(b)})
      start=b
    }
    part(start,length)
  }
  return {fields,edges,runs,gates}
}
