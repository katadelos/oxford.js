import * as T from 'three'

// Street packets and local building plans share linear colours and material flags.
export function paintRecord(m){
  const {type,name,userData,defines,side,vertexColors,opacity,transparent,alphaTest,depthWrite,depthTest,
    polygonOffset,polygonOffsetFactor,polygonOffsetUnits,flatShading,roughness,metalness,shininess,fog,toneMapped,blending}=m
  return {type,name,userData,defines,side,vertexColors,opacity,transparent,alphaTest,depthWrite,depthTest,
    forceSinglePass:m.forceSinglePass,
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
