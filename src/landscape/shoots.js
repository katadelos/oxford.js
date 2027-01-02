import * as T from 'three'
import {nearby} from '../architecture/nearby.js'
import {ivySprays} from './ivyTexture.js'
import {ivyGeometry,addIvy} from './ivyGeometry.js'

function runners(){
  const map=new T.CanvasTexture(ivySprays())
  map.userData.spray='runner'
  map.anisotropy=4
  return map
}

let climber
// Half spans describe the spread of the colony. Each 256-unit drawing
// covers about 40 cm of wall, keeping blades around 3–7 cm across even
// on a very tall pier. A narrow runner loses side growth before height.
export function ivy(f,patches){
  const batch=nearby(f,'ivy',data=>{
    const geo=ivyGeometry(new Float64Array(data.ivy.values),data.ivy.count)
    climber??=new T.MeshLambertMaterial({map:runners(),vertexColors:true,side:T.DoubleSide,alphaTest:.34})
    const mesh=new T.Mesh(geo,climber)
    mesh.userData.maxRange=270
    return mesh
  })
  addIvy(batch.ivy,batch.pose,patches)
}
