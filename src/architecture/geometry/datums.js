// Metres above the site's rigid datum. Each dependent course is specified
// once as [bearing, offset]. A function can interpolate several bearings.
export function datums(schedule,overrides={}){
  for(const key of Object.keys(overrides))
    if(!Object.hasOwn(schedule,key))throw Error('Unknown datum '+key)
  const definitions={...schedule,...overrides},levels={},active=new Set()
  function at(key){
    if(Object.hasOwn(levels,key))return levels[key]
    if(!Object.hasOwn(definitions,key))throw Error('Missing bearing '+key)
    if(active.has(key))throw Error('Circular bearing '+[...active,key].join(' → '))
    active.add(key)
    const d=definitions[key]
    const y=Array.isArray(d)?at(d[0])+d[1]:typeof d==='function'?d(at):d
    if(!Number.isFinite(y))throw Error('Invalid dimension '+key)
    active.delete(key)
    return levels[key]=y
  }
  for(const key of Object.keys(definitions))at(key)
  return Object.freeze(levels)
}
