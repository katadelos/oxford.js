// Shared by the bootstrap and the viewer. Select before scheduling any
// textures. The input method, viewport and graphics preset are independent.
export function viewerCapacity(){
  const requested=new URLSearchParams(globalThis.location?.search).get('capacity')
  if(requested==='compact'||requested==='full')return requested
  const device=globalThis.navigator
  // WebKit on iOS does not expose deviceMemory, including in desktop mode.
  const limited=device?.deviceMemory?device.deviceMemory<=4:
    /iPhone|iPad|iPod|Android/.test(device?.userAgent)||globalThis.CSS?.supports('-webkit-touch-callout','none')
  return limited?'compact':'full'
}
