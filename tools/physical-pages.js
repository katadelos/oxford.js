import {world} from '../src/survey/southRoads.js'

// Attribute each record once. Use its real extent for admission, so a
// skew wall or long platform still loads from the far side of a seam.
export function physicalPages(state,panels,western,fittings){
  const pages=new Map()
  // A rural square can contain a single gate. At Carfax the same area
  // contains thousands of flags and fittings. Count once before emission
  // so a subdivision never changes original panel or fitting indices.
  const density=new Map()
  const cell=(x,z)=>Math.floor((x+256)/512)+65536*Math.floor((z+256)/512)
  function count(x,z){
    const k=cell(x,z)
    density.set(k,(density.get(k)??0)+1)
  }
  if(!western){
    for(const rows of [state.yards,state.sites])for(const [a,b] of rows)count(...world(a,b))
    for(let i=0;i<panels.length;i+=10)count(panels[i],panels[i+1])
    if(fittings)for(let i=0;i<fittings.length;i+=6)count(fittings[i],fittings[i+1])
  }
  function locate(x,z,left,top,right,bottom){
    // The valley fits in one packet. Both the regional viewer and a
    // journey from Oxford use its complete survey, in the original order.
    const parent=cell(x,z),rows=density.get(parent)
    const step=rows>16000?128:rows>4000?256:512
    const key=western?'western':step===512?parent:
      parent+'-'+Math.floor((x+256)/step)+'-'+Math.floor((z+256)/step)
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
    const [a,b,c,d,e,f,g,h]=panels.slice(i,i+8)
    const left=Math.min(a,c,e,g),top=Math.min(b,d,f,h)
    const right=Math.max(a,c,e,g),bottom=Math.max(b,d,f,h)
    const page=locate((left+right)/2,(top+bottom)/2,left,top,right,bottom)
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
