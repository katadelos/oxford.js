// A plan owns local construction only. The caller owns the frame, the
// approach and every decision which depends on the surrounding ground.
let compile
export function useHousePlans(build){compile=build}
export function housePlan(frame,name,inputs,draw){
  if(import.meta.worldCompiler&&compile)compile(frame,name,inputs,draw)
  else draw(frame,...inputs)
}
