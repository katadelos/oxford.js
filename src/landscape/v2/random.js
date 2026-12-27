// Survey stocking and crown construction use independent streams of
// the same sequence. Keep the placement planner independent of meshes.
export function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
