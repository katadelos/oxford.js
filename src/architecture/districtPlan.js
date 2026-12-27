// A district drawing can use surveyed positions but cannot read the city.
// Keep the direct authoring path for the source viewer and workshop.
let place
export function useDistrictPlans(fn){place=fn}
export function districtPlan(s,id,draw){
  if(import.meta.worldCompiler)place(s,id)
  else draw(s)
}
