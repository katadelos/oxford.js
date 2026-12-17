import * as T from 'three'
import {aerialScrew,deckHeight} from '../activity/aerialScrew.js'
import {angle} from '../survey/southRoads.js'
import {heightAt} from '../landscape/terrain.js'
import {spatialIndex} from '../core/spatial.js'

const {clamp,damp,smoothstep}=T.MathUtils
// Walking footprints alone admit covered passages. Keep the actual bearings
// of roofs and walls so a diagonal terrace doesn't close the street below.
function skyline(scene){
  const index=spatialIndex(12),matrix=new T.Matrix4(),rotate=new T.Matrix4(),box=new T.Box3()
  scene.traverse(mesh=>{
    if(!mesh.isInstancedMesh)return
    const {levels,level}=mesh.userData
    const count=levels?.findLast(l=>l.range>=800)?.count??(mesh.name==='Tree crowns'?mesh.count:0)
    if(!count)return
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
    for(let k=0;k<count;k++){
      mesh.getMatrixAt(k,matrix)
      matrix.premultiply(mesh.matrixWorld)
      const m=matrix.elements,x=m[12],y=m[13],z=m[14]
      const yaw=Math.atan2(m[2],m[0]),c=Math.cos(yaw),s=Math.sin(yaw)
      matrix.setPosition(0,0,0).premultiply(rotate.makeRotationY(yaw))
      box.copy(mesh.geometry.boundingBox).applyMatrix4(matrix)
      const {min,max}=box
      // Use the instance's original datum, including rigid building levels.
      const ground=heightAt(x,z)
      const top=y+max.y+(level?0:ground)
      if(top<ground+.65)continue
      const w=(max.x-min.x)/2,d=(max.z-min.z)/2
      const a=x+c*(min.x+w)-s*(min.z+d),b=z+s*(min.x+w)+c*(min.z+d)
      const u=Math.abs(c*w)+Math.abs(s*d)+3,v=Math.abs(s*w)+Math.abs(c*d)+3
      index.add({a,b,c,s,w,d,top},a-u,b-v,a+u,b+v)
    }
  })
  return (x,z,r=2.85)=>{
    let h=-Infinity
    const nearby=index.at(x,z)
    if(nearby)for(const {a,b,c,s,w,d,top} of nearby){
      if(top<=h)continue
      const dx=x-a,dz=z-b
      if(Math.abs(c*dx+s*dz)<w+r&&Math.abs(c*dz-s*dx)<d+r)h=top
    }
    return h
  }
}

export function flight(scene,camera,free,elevation){
  const roof=skyline(scene)
  const {frame,head,card,animate}=aerialScrew()
  frame.visible=false
  scene.add(frame)
  const position=frame.position,velocity=new T.Vector3(),thrust=new T.Vector3()
  const eye=new T.Vector3(-.62,1.615,-.155)
  const readout=document.querySelector('#instruments'),view=document.querySelector('#viewpoint')
  const action=document.querySelector('#mode')
  let heading,turn,look,tilt,inside,range,grounded,approach,notice=0

  function clear(x,z){
    if(!free(x,z))return false
    const y=elevation(x,z)
    if(roof(x,z)>y+.4)return false
    for(let i=0;i<12;i++){
      const a=x+1.45*Math.cos(i*Math.PI/6),b=z+1.45*Math.sin(i*Math.PI/6)
      if(!free(a,b)||Math.abs(elevation(a,b)-y)>.055)return false
    }
    return true
  }
  function site(x,z){
    if(clear(x,z))return {x,z}
    for(let r=1;r<=80;r+=1.5){
      for(let a=0;a<Math.PI*2;a+=1.6/r){
        const u=x+r*Math.cos(a),v=z+r*Math.sin(a)
        if(clear(u,v))return {x:u,z:v}
      }
    }
  }
  function changeView(on){
    inside=on
    camera.fov=inside?82:54
    camera.near=inside?.045:.23
    camera.updateProjectionMatrix()
    head.visible=!on
    view.textContent=on?'Chase view':'Pilot view'
    look=0
    tilt=on?-.39:-.16
  }
  function board(x,z,bearing,view){
    const start=site(x,z)
    if(!start)return false
    turn=notice=0
    velocity.setScalar(0)
    grounded=true
    approach=null
    position.set(start.x,elevation(start.x,start.z)+deckHeight,start.z)
    frame.visible=true
    range=10.6
    changeView(false)
    if(view){
      look=view.look
      tilt=view.tilt
    }
    heading=bearing-look
    return true
  }
  function land(){
    if(approach){approach=null;return}
    notice=0
    const {x,z}=position
    const target=site(x,z)
    if(!target){notice=3;return}
    // Clear the whole approach before moving sideways across a roof.
    const dx=target.x-x,dz=target.z-z,n=Math.ceil(Math.hypot(dx,dz))
    let y=position.y
    for(let i=0;i<n;i++){
      const a=x+dx*i/n,b=z+dz*i/n
      y=Math.max(y,elevation(a,b)+4,roof(a,b)+2)
    }
    approach={...target,y}
    velocity.setScalar(0)
  }
  function faceNorth(){heading=angle;look=turn=0}
  function drag(dx,dy){
    look+=dx*.005
    if(inside)look=clamp(look,-1.65,1.65)
    tilt=clamp(tilt+dy*.005,inside?-1.3:-1.48,inside?.88:.34)
  }
  function zoom(by){
    if(inside)changeView(false)
    range=clamp(range*by,7,16)
  }

  function updateCamera(){
    if(inside){
      camera.position.copy(eye).applyMatrix4(frame.matrixWorld)
      camera.rotation.set(tilt,-look,0,'YXZ')
      camera.quaternion.premultiply(frame.quaternion)
    }else{
      // Swing the chase camera up if the street behind us is too narrow.
      const distance=range/Math.min(1,camera.aspect*1.45)
      const yaw=heading+look
      let pitch=tilt
      for(let d=1;d<=distance*Math.cos(pitch)+.5;d+=.5){
        const x=position.x-Math.sin(yaw)*d,z=position.z+Math.cos(yaw)*d
        const top=Math.max(roof(x,z,.4),heightAt(x,z))+.6
        const above=Math.atan2(position.y+2.66-top,d)
        const inFront=-Math.acos((d-.6)/distance)
        pitch=Math.min(pitch,Math.max(inFront,above))
      }
      camera.rotation.set(pitch,-yaw,0,'YXZ')
      camera.position.set(0,0,distance).applyQuaternion(camera.quaternion).add(position)
      camera.position.y+=2.66
    }
  }

  function fly(dt,time,forward,steer,rise,fast){
    if(forward||steer||rise)approach=null
    if(rise>0)grounded=false
    turn=damp(turn,clamp(steer,-1,1)*1.36,6,dt)
    heading+=turn*dt
    const ground=elevation(position.x,position.z)+deckHeight
    const height=position.y-ground
    const speed=clamp(forward,-1,1)*(fast?36:16)*smoothstep(height,.45,6)
    thrust.set(Math.sin(heading)*speed,clamp(rise,-1,1)*(fast?19:9),-Math.cos(heading)*speed)
    if(approach){
      const dx=approach.x-position.x,dz=approach.z-position.z,d=Math.hypot(dx,dz)
      if(d<.05){
        position.x=approach.x;position.z=approach.z
        velocity.x=velocity.z=0
        thrust.y=-clamp(height,5,30)
      }else if(position.y<approach.y-.01){
        thrust.y=Math.min(12,(approach.y-position.y)*5)
      }else{
        const scale=Math.min(10/d,3)
        thrust.set(dx*scale,0,dz*scale)
      }
    }
    // Ease off the descent near the skids. Keep the craft in a hover over
    // unsuitable surfaces, including water and roofs.
    const supported=grounded||height<4&&clear(position.x,position.z)
    const floor=supported?ground:Math.max(ground+1.5,roof(position.x,position.z)+1)
    if(!approach&&height>5&&speed){
      for(let t=.25;t<=2;t+=.25){
        const h=roof(position.x+velocity.x*t,position.z+velocity.z*t)
        if(h+2>position.y)thrust.y=Math.max(thrust.y,Math.min(17,(h+2-position.y)/t))
      }
    }
    velocity.lerp(thrust,1-Math.exp(-4*dt))
    velocity.y=Math.max(velocity.y,-Math.max(.55,1.5*(position.y-floor)))
    position.y=clamp(position.y+velocity.y*dt,floor,ground+450)
    if(position.y<=floor&&velocity.y<=0){
      velocity.y=0
      if(supported){
        grounded=true
        approach=null
        velocity.setScalar(0)
      }
    }
    const x=clamp(position.x+velocity.x*dt,-6100,5700),z=clamp(position.z+velocity.z*dt,-5500,6300)
    if(position.y>=Math.max(roof(x,z)+1,elevation(x,z)+deckHeight+1.5)){
      position.x=x;position.z=z
    }else velocity.x=velocity.z=0

    const altitude=Math.max(0,position.y-elevation(position.x,position.z)-deckHeight)
    const travel=Math.hypot(velocity.x,velocity.z)
    const pitch=(Math.cos(heading)*velocity.z-Math.sin(heading)*velocity.x)*.003
    const bank=smoothstep(altitude,0,2)
    frame.rotation.set(bank*(pitch+.012*Math.sin(time*1.7)),-heading,-bank*turn*(.036+travel*.003),'YXZ')
    card.rotation.z=heading-angle
    animate(dt,time,travel,velocity.y,grounded,altitude)
    updateCamera()
    notice-=dt
    let label=Math.ceil(altitude)+' m · '+Math.round(travel*3.6)+' km/h'
    if(grounded)label='Grounded'
    else if(notice>0)label='No clear site nearby'
    else if(approach)label='Landing · '+Math.ceil(altitude)+' m'
    else if(rise<0&&position.y<=floor)label='Find open ground'
    const button=grounded?'Walk':approach?'Cancel':'Land'
    if(action.textContent!==button)action.textContent=button
    if(readout.textContent!==label)readout.textContent=label
    return heading
  }
  return {board,land,get grounded(){return grounded},fly,drag,zoom,position,faceNorth,toggle:()=>changeView(!inside),hide:()=>frame.visible=false}
}
