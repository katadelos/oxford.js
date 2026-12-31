import {Vector3} from 'three'

// Approximate diffuse sky access for one growing season. Live ends
// intercept five inclined skylight paths. Quantise in specimen space,
// independent of the camera, render shadows and chosen time of day.
export function skylight(nodes){
  const origin=nodes[0].p,cell=.72,size=64
  const opacity=new Float32Array(size**3)
  const directions=[new Vector3(0,1,0),new Vector3(1,1,0),new Vector3(-1,1,0),
    new Vector3(0,1,1),new Vector3(0,1,-1)]
  const steps=directions.map(d=>d.x+size*(1+size*d.z))
  const cells=new Map(),sources=[]
  function index(p){
    return 32+Math.round((p.x-origin.x)/cell)+size*(12+Math.round((p.y-origin.y)/cell)+
      size*(32+Math.round((p.z-origin.z)/cell)))
  }
  return ()=>{
    // The scaffold is stationary. New nodes append in growth order,
    // and only an extension can turn a live end into an interior node.
    if(sources.length===nodes.length)return
    for(let i=sources.length;i<nodes.length;i++){
      const n=nodes[i]
      n.cell=index(n.p)
      const source=cells.get(n.cell)
      if(!source)cells.set(n.cell,n)
      sources.push(source)
    }
    for(const n of nodes){
      if(!n.children.length&&n.parent)opacity[n.cell]+=.31
    }
    for(let j=0;j<nodes.length;j++){
      const n=nodes[j],source=sources[j]
      // All shoots in one cell trace the same rays. The first shoot
      // has already evaluated them against this iteration's live ends.
      if(source){
        n.light=source.light
        n.sky.copy(source.sky)
        continue
      }
      n.light=0
      n.sky.set(0,0,0)
      for(let i=0;i<steps.length;i++){
        let depth=0,k=n.cell
        for(let j=0;j<14;j++){
          k+=steps[i]
          depth+=opacity[k]
        }
        const flux=Math.exp(-depth)
        n.light+=flux/steps.length
        n.sky.addScaledVector(directions[i],flux)
      }
      n.sky.normalize()
    }
    for(const cell of cells.keys())opacity[cell]=0
  }
}

// A simplified Borchert–Honda allocation inspired by Palubicki et al.
// Sum light demand towards the base, then send vigour back to growing
// sites. A continuation has a modest advantage over a competing lateral.
export function allocate(nodes,capacity){
  let total=0
  for(let i=nodes.length-1;i>=0;i--){
    const n=nodes[i]
    n.demand=n.bud?n.light:0
    n.weight=n.demand*(n.children.length ? .84 : 1)
    for(const child of n.children){
      n.demand+=child.demand
      n.weight+=child.demand*child.priority
    }
    if(!n.parent)total+=n.demand
  }
  if(!total)return
  const supply=Math.min(capacity,total*1.22)
  for(const n of nodes){
    if(!n.demand)continue
    n.supply=n.parent?n.parent.share*n.priority*n.demand:supply*n.demand/total
    n.share=n.supply/n.weight
    if(n.bud)n.vigour=n.share*n.light*(n.children.length ? .84 : 1)
  }
}
