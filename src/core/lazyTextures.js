// Store a drawing recipe with the mesh. Both freshly built and unpacked
// streets can then create their textures only when they enter the view.
const textures=new Map()
export function lazyTexture(name,attach){
  textures.set(name,attach)
  return (mesh,...args)=>{
    mesh.userData.lazyTexture=[name,...args]
    attach(mesh,...args)
  }
}

export function restoreTexture(mesh){
  const [name,...args]=mesh.userData.lazyTexture
  textures.get(name)(mesh,...args)
}
