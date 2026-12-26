// Keep names on the original arrays until the model has projected them.
const sources=new WeakMap(),projected=new WeakMap()
export const errors=[]
function caller(deep=false){
  const frames=[]
  for(const line of new Error().stack.split('\n')){
    const match=line.match(/at (?:(.*?) \()?https?:\/\/[^/]+\/(src\/.*?\.js)(?:\?[^:]*)?:(\d+):\d+/)
    if(!match||match[2].startsWith('src/core/')||match[2].endsWith('/streetProfile.js'))continue
    const [,name,source,n]=match
    frames.push({source,line:+n,function:name||'<module>'})
  }
  // Retain both the district call and shared factory so changes to either
  // can locate affected plots. Rows in loops share a source location.
  const primary=frames.find(f=>!f.source.startsWith('src/architecture/')&&!['range','wall','shell','houses','terrace','works','row','south','Object.block'].includes(f.function))||frames[0]
  // A rear wing may be nested behind several placed() transforms.
  // Pay for a longer stack only when the normal trace ends in the core.
  if(!primary&&!deep){
    const limit=Error.stackTraceLimit
    try{
      Error.stackTraceLimit=32
      return caller(true)
    }finally{Error.stackTraceLimit=limit}
  }
  return primary?{...primary,frames:frames.slice(0,6)}:null
}
export function mark(item){sources.set(item,caller())}
export function record(target,item){
  mark(item)
  return target.push(item)
}
export function transfer(target,item,poly){
  projected.set(item,poly)
  sources.set(poly,sources.get(item))
  return target.push(poly)
}
export function projection(item){return projected.get(item)}
export function owner(item){return sources.get(item)??null}
export function check(shape,m,x,z){
  if(!Number.isFinite(m[0]+m[1]+m[2]+m[4]+m[5]+m[6]+m[8]+m[9]+m[10]+x+m[13]+z))
    errors.push({shape,x,z,owner:caller()})
}

// Store records on the workshop root so reloading a district retires its
// descriptions at the same time as its geometry, even for nested ranges.
const declarations=new Map()
export function declare(source,ids){
  for(const [id,loc] of declarations)if(loc.source===source)declarations.delete(id)
  for(const [id,line] of ids)declarations.set(id,{source,line})
}
export function describe(scene,item){
  item.owner=caller()
  const site=declarations.get(item.id)
  if(site){
    item.declaration=site
    item.owner?.frames.unshift({...site,function:'plot'})
  }
  const list=scene.userData.architecture??=[]
  list.push(item)
}

// Keep the closest declaration, even when another district spreads the
// entire array into its own road list. Profiled streets retain their call site.
export function roads(rows,source,line,name){
  for(const row of rows){
    const path=row?.[0]
    if(!Array.isArray(path?.[0])||sources.has(path))continue
    const frame={source,line,function:name}
    sources.set(path,{...frame,frames:[frame],scope:'collection'})
  }
}
