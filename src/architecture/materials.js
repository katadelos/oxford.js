import * as T from 'three'

// Keep the authoring description serialisable. All tints of a given bond
// share a single instanced draw and shader, including the panels of a cut.
const bonds={ashlar:1,weatheredAshlar:1.25,brick:2,rubble:3,render:4,flint:5,paint:0,wood:0,floorboard:0,leather:0,linen:0,polishedWood:0,ceramic:0,leaf:0,polishedBrass:0,glaze:0,iron:0,slate:0,cutSlate:0,brass:0,lead:0,tile:0,glass:-.25}
// 1–7 fit the three bits on rigid boxes. 8 belongs to paving. A cut
// piece carries the substance but no extra courses, laps or mortar.
export const surfaceIds={paint:1,wood:2,iron:3,slate:4,brass:5,lead:6,tile:7}
// 4 projects a field of coursed slates. 22 retains the same mineral
// grain on individually cut slates, without drawing a second set of seams.
// A polished metal surface colours its reflection. A clear fired or
// varnished skin uses the same dielectric response as coach enamel.
const cutIds={...surfaceIds,cutSlate:22,ashlar:9,rubble:10,brick:11,render:12,flint:13,weatheredAshlar:14,lead:15,tile:11,floorboard:19,polishedBrass:20,glaze:21,
  leather:23,linen:24,polishedWood:25,ceramic:26,leaf:27}
// Daylight adds terrain displacement to the material itself. Rigid parts
// such as a wagon side already travel at the surveyed rail height.
const terrainFabrics=new Map(),levelFabrics=new Map()

export function material(role,tint){
  if(!Object.hasOwn(bonds,role))throw Error('Unknown building material '+role)
  return {role,tint}
}

// Keep the finish when an ornament is shaded from a copy of its parent.
class ReliefColour extends T.Color {
  clone(){return reliefColour(this)}
}

// A sweep can still shade a return with Color.multiplyScalar etc.
// Keep the finish on the colour until the pen selects its batch.
export function reliefColour(c,role){
  const colour=new ReliefColour(c?.tint??c)
  colour.finishId=c?.finishId??cutIds[c?.role??role]
  if(c?.grain)colour.grain=c.grain
  return colour
}

// A cut timber can have any pitch, skew or chamfer. Keep its two
// coordinates in metres before the street cell loses the local frame.
// Finish 16 is reserved for the compact paving pass.
export function boardColour(c,grain){
  const paint=reliefColour(c,'wood')
  paint.finishId=paint.finishId===1?17:paint.finishId===25?28:18
  paint.grain=grain
  return paint
}

// Window bars have a measured section offset. Don't send their bevels
// through the box projection or lose JOINERY in a change of finish.
export function cutPaint(tint,role,joinery=false,level=false){
  const fabrics=level?levelFabrics:terrainFabrics
  const id=tint?.finishId??cutIds[tint?.role??role]
  const key=(joinery?'joinery/':'piece/')+id
  if(!fabrics.has(key)){
    const paint=new T.MeshLambertMaterial()
    paint.defines={FINISH:id}
    if(joinery)paint.defines.JOINERY=1
    fabrics.set(key,paint)
  }
  return fabrics.get(key)
}

export function fabric(role,profile=false,piece=false,level=false){
  const fabrics=level?levelFabrics:terrainFabrics
  const bond=piece&&role!=='glass'?0:bonds[role]
  // Packed boxes have per-instance finishes. Stock sections, gable
  // returns and the live workshop carry theirs on the material.
  // Only the seven rigid finishes travel in the instance word. Keep a
  // separate material batch for all other named finishes, even on a box.
  const packed=surfaceIds[role]
  const id=piece?cutIds[role]:bond?0:packed?(profile||!import.meta.worldCompiler?packed:0):cutIds[role]
  const key=(profile?'profile/':'')+(id?'finish/'+id:bond)
  if(!fabrics.has(key)){
    const paint=new T.MeshLambertMaterial()
    paint.defines={BOX:1,BOND:bond}
    if(id)paint.defines.FINISH=id
    if(role!=='glass')paint.defines.MASONRY=1
    if(profile)paint.defines.PROFILE=1
    fabrics.set(key,paint)
  }
  return fabrics.get(key)
}

export function masonry(s,x,y,z,w,h,d,col,a=0,style='rubble'){
  s.box(x,y,z,w,h,d,material(style,col),a)
}
