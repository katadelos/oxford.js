import * as T from 'three'

// A shared paint has one identity even where the shader encodings differ.
// Canopies also carry TREE, grisaille also carries LEADED_GLASS.
const code=(webgpu,metal)=>({webgpu,metal})
const surfaces={
  PAVING:code(.5,5), QUARRY_FLOOR:code(.75,20), EARTH_BANK:code(.8125,21), STOCK_YARD:code(.875,22),
  DOOR:code(15,0), PANE:code(6,6), GRISAILLE:code(13,26), LEADED_GLASS:code(7,25), SHOP_PLATE:code(12,15),
  CANOPY:code(10,7), TREE:code(16,7), GROWTH:code(18,7), RIPARIAN:code(22,17)
}
const names=Object.keys(surfaces)
const finishes=Array.from({length:32},(_,i)=>code(i/64,32+i))
const plain=code(0,0)
const bonds={'-0.25':code(4,6),0:plain,1:code(1,1),1.25:code(1.25,14),2:code(2,2),3:code(3,3),4:code(5.5,4),5:code(5,13)}
export function surfaceCodes(d){
  if(!d)return plain
  if(d.FINISH)return finishes[d.FINISH]
  if(d.BOND!==undefined)return bonds[d.BOND]
  for(const name of names)if(d[name])return surfaces[name]
  return plain
}

// Street packets and local building plans share linear colours and material flags.
export function paintRecord(m){
  const {type,name,userData,defines,side,vertexColors,opacity,transparent,alphaTest,depthWrite,depthTest,
    polygonOffset,polygonOffsetFactor,polygonOffsetUnits,flatShading,roughness,metalness,shininess,fog,toneMapped,blending}=m
  return {type,name,userData,defines,side,vertexColors,opacity,transparent,alphaTest,depthWrite,depthTest,
    surface:surfaceCodes(defines),forceSinglePass:m.forceSinglePass,
    polygonOffset,polygonOffsetFactor,polygonOffsetUnits,flatShading,roughness,metalness,shininess,fog,toneMapped,blending,
    color:m.color.toArray(),emissive:m.emissive?.toArray(),specular:m.specular?.toArray()}
}

const materials={MeshLambertMaterial:T.MeshLambertMaterial,MeshBasicMaterial:T.MeshBasicMaterial,
  MeshPhongMaterial:T.MeshPhongMaterial,MeshStandardMaterial:T.MeshStandardMaterial}

export function archivePaint({type,color,emissive,specular,...properties}){
  const m=Object.assign(new materials[type](),properties)
  m.color.fromArray(color)
  if(emissive)m.emissive.fromArray(emissive)
  if(specular)m.specular.fromArray(specular)
  return m
}
