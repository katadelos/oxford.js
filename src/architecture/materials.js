import * as T from 'three'

// Keep the authoring description serialisable. All tints of a given bond
// share a single instanced draw and shader, including the panels of a cut.
const bonds={ashlar:1,weatheredAshlar:1.25,brick:2,rubble:3,render:4,flint:5,paint:0,wood:0,iron:0,slate:0,brass:0,lead:0,tile:0,glass:-.25}
const fabrics=new Map()

export function material(role,tint){
  if(!Object.hasOwn(bonds,role))throw Error('Unknown building material '+role)
  return {role,tint}
}

export function fabric(role,profile=false){
  const bond=bonds[role]
  const key=profile?'profile/'+bond:bond
  if(!fabrics.has(key)){
    const paint=new T.MeshLambertMaterial()
    paint.defines={BOX:1,BOND:bond}
    if(role!=='glass')paint.defines.MASONRY=1
    if(profile)paint.defines.PROFILE=1
    fabrics.set(key,paint)
  }
  return fabrics.get(key)
}

export function masonry(s,x,y,z,w,h,d,col,a=0,style='rubble'){
  s.box(x,y,z,w,h,d,material(style,col),a)
}
