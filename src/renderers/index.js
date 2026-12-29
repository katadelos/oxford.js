// The bootstrap selects one viewer bundle before loading the city. Keep
// the WGSL module graph out of both WebGL and the unbundled workshop.
export async function createRenderer(canvas,scene,onLost){
  const {createBackend}=import.meta.webgpu?await import('./webgpu/viewer.js'):await import('./webgl/viewer.js')
  const backend=await createBackend(canvas,scene,onLost)
  let animation
  backend.animate=draw=>{
    function frame(time){
      animation=requestAnimationFrame(frame)
      draw(time)
    }
    animation=requestAnimationFrame(frame)
  }
  // Release the device before WebKit starts loading a replacement city.
  // Preserve the session while Back can still resume it.
  addEventListener('pagehide',event=>{
    if(event.persisted)return
    cancelAnimationFrame(animation)
    backend.dispose()
  })
  return backend
}
