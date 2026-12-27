// Survey stocking and crown construction use independent streams of
// the same sequence. Keep the placement planner independent of meshes.
export function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

// Infill in one wood shouldn't change trees in every other village.
export function treeSeed(x,z){
  return Math.imul(Math.round(x*40),73856093)^Math.imul(Math.round(z*40),19349663)
}
