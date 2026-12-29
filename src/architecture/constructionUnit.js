// Register the resolved plan before opening a site. The compiler can
// supply an isolated workshop for this building or reuse its products.
// Source views and modelling tools draw the same plan in their own scene.
let compile
export function setUnitCompiler(fn){compile=fn}
export function constructionUnit(plan,build){
  if(import.meta.worldCompiler&&compile)return compile(plan,build)
  return build()
}

// A surveyed district owns its drawing, but contributes to the caller's
// collision and footprint lists at the point it is placed.
export function districtUnit(s,id,draw){
  if(import.meta.worldCompiler&&compile)
    return compile({id:'district/'+id},(_,builder)=>draw(builder),s)
  return draw(s)
}
