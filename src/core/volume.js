import {RedFormat} from 'three'

// All streamed volumes use tightly packed, unflipped R8 or RGBA8 rows.
// They have already been allocated by Three. Bind through its state
// cache so a later sampler sees the right texture. Whole rows need no
// unpack skips or stride changes, and no synchronous GL state queries.
export function uploadVolume(renderer,texture,data,x,y,z,width,height,depth){
  const gl=renderer.getContext(),state=renderer.state
  const target=texture.isDataArrayTexture?gl.TEXTURE_2D_ARRAY:gl.TEXTURE_3D
  if(!renderer.properties.has(texture))renderer.initTexture(texture)
  state.activeTexture(gl.TEXTURE0)
  state.bindTexture(target,renderer.properties.get(texture).__webglTexture,gl.TEXTURE0)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,1)
  gl.texSubImage3D(target,0,x,y,z,width,height,depth,
    texture.format===RedFormat?gl.RED:gl.RGBA,gl.UNSIGNED_BYTE,data)
  state.unbindTexture()
}
