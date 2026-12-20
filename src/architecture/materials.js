import * as T from 'three'

// Shared materials carry the bond through the city archive. The lighting
// pass lays courses across the whole elevation, including cut panels.
const fabrics=new Map()
export function masonry(s,x,y,z,w,h,d,col,a=0,style='rubble'){
  if(!fabrics.has(style)){
    const material=new T.MeshLambertMaterial()
    material.defines={BOX:1,MASONRY:1,BOND:style==='brick'?2:style==='ashlar'?1:3}
    fabrics.set(style,material)
  }
  s.box(x,y,z,w,h,d,{fabric:fabrics.get(style),tint:col},a)
}
