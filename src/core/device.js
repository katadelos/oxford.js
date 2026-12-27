// An iPad can have a desktop-sized viewport and a connected trackpad.
// Choose the asset budget before any district starts allocating meshes.
export const mobile=matchMedia('(pointer:coarse), (hover:none)').matches||
  navigator.maxTouchPoints>1&&/iPad|iPhone|Macintosh/.test(navigator.userAgent)
