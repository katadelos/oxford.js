// Store the recipe name with the mesh. A source workshop draws it
// directly. The archive reader imports the same painters by name.
export function lazyTexture(name,attach){
  function draw(mesh,...args){
    mesh.userData.lazyTexture=[name,...args]
    attach(mesh,...args)
  }
  return Object.assign(draw,{texture:name,attach})
}

export function textureReader(recipes){
  const textures=new Map(recipes.map(draw=>[draw.texture,draw.attach]))
  if(textures.size!==recipes.length)throw Error('Duplicate texture recipe')
  return mesh=>{
    const [name,...args]=mesh.userData.lazyTexture
    const attach=textures.get(name)
    if(!attach)throw Error('Unknown archived texture '+name)
    attach(mesh,...args)
  }
}
