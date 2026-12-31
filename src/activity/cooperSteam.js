import {Group} from 'three'
import {steamPuff} from '../rail/exhaust.js'

// The operator's stance, paddle and boiling surface share one pose.
// Thin curls rise inside the lip, entrain cool air and disperse well
// below the roof. Mirror the parcel motion in Exhaust.swift.
export function cooperSteam(scene){
  const mist=new Group()
  scene.add(mist)
  function stir(camera,time,x,y,z,u,v){
    if(Math.hypot(x-camera.position.x,y-camera.position.y,z-camera.position.z)>32)return
    if(!mist.children.length)for(let i=0;i<12;i++){
      const p=steamPuff(i)
      p.material.color.set('#fff6e6')
      p.userData.level=true
      mist.add(p)
    }
    mist.visible=true
    mist.position.set(x+1.02*u,y+.9,z+1.02*v)
    for(const [i,p] of mist.children.entries()){
      const seed=i*2.39996,t=(time*.34+i/12)%1,r=.31+.79*t
      p.position.set(.27*Math.sin(seed+2*t),.09+1.93*t,.27*Math.cos(seed-3*t))
      p.quaternion.copy(camera.quaternion)
      p.rotateZ(seed+t*(2+Math.sin(seed)))
      p.scale.set(r,r*(1.21+.235*Math.sin(seed)),1)
      p.material.opacity=Math.min(1,t*12)*.26*(1-t)**1.66
    }
    mist.updateMatrixWorld(true)
  }
  return {mist,stir}
}
