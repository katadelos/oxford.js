import {world} from '../src/survey/southRoads.js'

// Attribute each record once. Use its real extent for admission, so a
// skew wall or long platform still loads from the far side of a seam.
export function physicalPages(state,panels,western,fittings){
  const pages=new Map()
  // A rural square can contain a single gate. At Carfax the same area
  // contains thousands of flags and fittings. Count once before emission
  // so a subdivision never changes original panel or fitting indices.
  const density=[new Map(),new Map(),new Map()]
  const cell=(x,z,step)=>Math.floor((x+256)/step)+65536*Math.floor((z+256)/step)
  function count(x,z){
    for(let level=0;level<density.length;level++){
      const cells=density[level],k=cell(x,z,512>>level)
      cells.set(k,(cells.get(k)??0)+1)
    }
  }
  // A dense shopping frontage can share a parent with a nearly empty
  // meadow. Split only the occupied branches that exceed the row budget.
  function address(x,z){
    if(western)return 'western'
    for(let level=0;level<density.length;level++){
      const k=cell(x,z,512>>level)
      if(density[level].get(k)<=2400)return level?level+'-'+k:k
    }
    return '3-'+cell(x,z,64)
  }
  function panelCentre(i){
    const x=panels[i],z=panels[i+1],a=panels[i+2],b=panels[i+3]
    const c=panels[i+4],d=panels[i+5],e=panels[i+6],f=panels[i+7]
    const l=Math.min(x,a,c,e),t=Math.min(z,b,d,f),r=Math.max(x,a,c,e),s=Math.max(z,b,d,f)
    return [(l+r)/2,(t+s)/2,l,t,r,s]
  }
  if(!western){
    for(const rows of [state.yards,state.sites])for(const [a,b] of rows)count(...world(a,b))
    for(let i=0;i<panels.length;i+=10)count(...panelCentre(i))
    if(fittings)for(let i=0;i<fittings.length;i+=6)count(fittings[i],fittings[i+1])
  }
  function locate(x,z,left,top,right,bottom){
    // The valley fits in one packet. Both the regional viewer and a
    // journey from Oxford use its complete survey, in the original order.
    const key=address(x,z)
    let p=pages.get(key)
    if(!p)pages.set(key,p={key,bounds:[left,top,right,bottom],yards:[],sites:[],panels:[],order:[],fittings:[],ids:[]})
    const b=p.bounds
    b[0]=Math.min(b[0],left);b[1]=Math.min(b[1],top)
    b[2]=Math.max(b[2],right);b[3]=Math.max(b[3],bottom)
    return p
  }
  for(const key of ['yards','sites']){
    for(const [a,b,w,d,c=1,t=0] of state[key]){
      const [x,z]=world(a,b),r=Math.hypot(w,d)
      locate(x,z,x-r,z-r,x+r,z+r)[key].push(a,b,c,t,w,d)
    }
    delete state[key]
  }
  for(let i=0;i<panels.length;i+=10){
    const page=locate(...panelCentre(i))
    page.panels.push(...panels.slice(i,i+10))
    // The valley was laid before any central panels. Equal priorities
    // retain insertion order, even if the Oxford page arrived first.
    page.order.push(western?-1:i/10)
  }
  if(fittings)for(let i=0;i<fittings.length;i+=6){
    const x=fittings[i],z=fittings[i+1],c=fittings[i+2],s=fittings[i+3],w=fittings[i+4],d=fittings[i+5]
    const u=Math.abs(c*w)+Math.abs(s*d),v=Math.abs(s*w)+Math.abs(c*d)
    const page=locate(x,z,x-u,z-v,x+u,z+v)
    page.fittings.push(x,z,c,s,w,d)
    page.ids.push(i/6)
  }
  return [...pages.values()]
}
