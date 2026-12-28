// Register the resolved plan before opening a site. The compiler can
// supply an isolated workshop for this building or reuse its products.
// Source views and modelling tools draw the same plan in their own scene.
let compile
export function setUnitCompiler(fn){compile=fn}
export function constructionUnit(plan,build){
  if(import.meta.worldCompiler&&compile)return compile(plan,build)
  return build()
}
