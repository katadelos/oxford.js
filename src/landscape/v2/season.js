// A fixed phenological date for the whole visit. Northern lowland growing
// season, representative timing only. Weather and solar time are independent.
function ramp(d,a,b){
  const t=Math.max(0,Math.min(1,(d-a)/(b-a)))
  return t*t*(3-2*t)
}
export function season(day){
  const bud=ramp(day,91,133),bronze=ramp(day,249,303),drop=ramp(day,272,331)
  return {day,leaf:bud*(1-drop),bronze,fall:4*drop*(1-drop),
    bloom:ramp(day,95,142)*(1-ramp(day,181,237)),
    grain:ramp(day,117,186)*(1-ramp(day,218,246)),
    growth:.24+.76*ramp(day,67,146)*(1-ramp(day,258,331))}
}
const date=Number(new URLSearchParams(globalThis.location?.search).get('day'))
export const current=season(date>=1&&date<=366?date:180)
// Approximate relative timing in lowland Oxfordshire. Day of initial
// flush, colour onset, complete leaf fall. Broadleaves in a mixed stand
// admit spring light at different dates. Conifers and holly hold cover.
const dates={
  ash:[119,248,302],beech:[102,267,334],birch:[92,239,308],oak:[111,276,346],
  plane:[115,269,340],maple:[99,251,314],lime:[101,246,311],elm:[98,255,315],
  alder:[91,268,335],willow:[80,265,339],pollard:[80,265,339],
  hazel:[88,250,319],orchard:[91,259,325],blackthorn:[101,245,314]
}
export const evergreen=species=>species==='holly'||species==='yew'||species==='pine'
const states=new Map(),persistent={leaf:1,bronze:0,fall:0}
export function phenology(species){
  if(states.has(species))return states.get(species)
  if(evergreen(species))return persistent
  if(!dates[species])return current
  const [bud,tint,bare]=dates[species],d=current.day,drop=ramp(d,tint+18,bare)
  const phase={leaf:ramp(d,bud,bud+29)*(1-drop),bronze:ramp(d,tint,bare-13),fall:4*drop*(1-drop)}
  states.set(species,phase)
  return phase
}
const changed=new WeakSet()
export function dressCanopy(mesh,species){
  const state=phenology(species)
  const material=mesh.material
  if(!material?.defines?.LANDSCAPE_V2||!material.defines.DECIDUOUS)return
  if(!changed.has(material)){
    changed.add(material)
    if(!mesh.instanceColor){
      const t=state.bronze
      material.color.setRGB(1+2.1*t,1-.51*t,1-.71*t)
    }
    if(!material.map?.userData.leafOptics)material.alphaTest+=(1-state.leaf)*(1.01-material.alphaTest)
  }
  const c=mesh.instanceColor
  if(!c||changed.has(c))return
  changed.add(c)
  const shoots=material.map?.userData.leafOptics
  let kept=0
  for(let i=0;i<mesh.count;i++){
    // Shed complete shoots, preserving the edges of surviving leaves.
    if(shoots&&i*.61803398875%1>=state.leaf)continue
    const t=state.bronze*(.83+.17*Math.sin(i*37+c.getY(i)*400))
    if(kept!==i)mesh.instanceMatrix.array.copyWithin(16*kept,16*i,16*i+16)
    c.setXYZ(kept++,Math.min(1,c.getX(i)*(1+2.2*t)),c.getY(i)*(1-.52*t),c.getZ(i)*(1-.63*t))
  }
  mesh.count=kept
  mesh.instanceMatrix.needsUpdate=true
  c.needsUpdate=true
}
