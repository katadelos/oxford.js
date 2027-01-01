// Clock these assemblies from the displayed civil time on both hosts.
// A shift always ends with the transmission in its final position,
// including when seeking directly to a closed works.
import {Group,Vector3} from 'three'
import {world,angle} from '../survey/southRoads.js'
import {lionMachines} from './lionMachines.js'
import {hanleyMachines} from './hanleyMachines.js'

export function breweryMachines(){
  return [...lionMachines(),...hanleyMachines()].map(({at:[e,h,s],yaw,axis,mesh,name,rpm,start,end,linkage,gauge})=>{
    const [x,z]=world(e,s)
    return {name,mesh,at:[x,h,z],yaw:yaw-angle,axis,rpm,start:start*60,end:end*60,linkage,gauge}
  })
}

export function runBreweries(scene,shadeActor){
  const parts=breweryMachines()
  for(const part of parts){
    const {mesh,at,yaw,axis}=part
    const frame=new Group()
    frame.position.set(...at)
    frame.rotation.y=yaw
    frame.add(mesh)
    mesh.traverse(o=>{
      if(!o.isMesh)return
      o.userData.level=true
      o.receiveShadow=true
      shadeActor(o)
    })
    scene.add(frame)
    part.direction=new Vector3(...axis)
  }
  return seconds=>{
    const t=seconds%86400
    for(const {mesh,start,end,rpm,direction,linkage,gauge} of parts){
      const a=(Math.min(end,Math.max(start,t))-start)*rpm*Math.PI/30
      if(gauge){
        const load=Math.max(0,Math.min(1,(t-start)/60,(end-t)/60))
        const reading=(gauge.reading+gauge.ripple*Math.sin(a))*load
        mesh.rotation.z=(30-reading)*Math.PI/40
      }else if(linkage){
        const {throw:r,length,part}=linkage
        const y=r*Math.cos(a),z=r*Math.sin(a)
        if(part==='rod'){
          mesh.position.set(0,y,z)
          mesh.rotation.x=Math.asin(y/length)
        }else mesh.position.z=z+Math.sqrt(length*length-y*y)
      }else mesh.quaternion.setFromAxisAngle(direction,a)
      mesh.updateWorldMatrix(true,true)
    }
  }
}
