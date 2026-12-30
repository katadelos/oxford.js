import {angle} from '../src/survey/southRoads.js'

// A saved survey pose uses compass degrees. A fixed datum can be a walking
// deck, a photographic tripod reference or the plane of an orthographic cut.
export function aim(camera,x,z,ground,{heading,pitch,above,datum}){
  const rad=Math.PI/180
  camera.position.set(x,(datum??ground)+above,z)
  camera.rotation.set(pitch*rad,-(heading*rad+angle),0,'YXZ')
}
