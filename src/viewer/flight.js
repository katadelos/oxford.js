import * as T from 'three'
import {aerialScrew,deckHeight} from '../activity/aerialScrew.js'
import {angle} from '../survey/southRoads.js'
import {heightAt} from '../landscape/terrain.js'

const {clamp,damp,smoothstep}=T.MathUtils
const ceiling=450
// Walking footprints alone admit covered passages. Keep the actual bearings
// of roofs and walls so a diagonal terrace doesn't close the street below.
function skyline(scene){
  const matrix=new T.Matrix4()
  // Index loose horizontal bounds first. Only the blocks the aircraft
  // visits need exact roof bearings, terrain heights and landing tests.
  const width=270,starts=new Uint32Array(width*width+1)
  const block=x=>clamp(Math.floor(x/48)+width/2,0,width-1)
  const batches=[]
  let capacity=0
  scene.traverse(mesh=>{
    if(!mesh.isInstancedMesh||mesh.userData.rollingStock)return
    const {levels,level}=mesh.userData
    // Only original tree stands are fixed. Their visible draw buffers
    // contain a changing subset of those same crowns.
    const count=levels?.findLast(l=>l.range>=800)?.count??(mesh.userData.plant&&mesh.name==='Tree crowns'?mesh.count:0)
    if(!count)return
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
    batches.push({mesh,count,level,first:capacity,bounds:mesh.geometry.boundingBox})
    capacity+=count
  })
  const owners=batches.length<=65536?new Uint16Array(capacity):new Uint32Array(capacity)
  const spans=new Uint16Array(capacity*4)
  for(let id=0;id<batches.length;id++){
    const {mesh,count,first,bounds:{min,max}}=batches[id]
    const w=Math.max(-min.x,max.x),h=Math.max(-min.y,max.y),d=Math.max(-min.z,max.z)
    const m=mesh.matrixWorld.elements,a=matrix.elements
    const u=Math.abs(m[0])+Math.abs(m[2]),v=Math.abs(m[4])+Math.abs(m[6]),t=Math.abs(m[8])+Math.abs(m[10])
    owners.fill(id,first,first+count)
    for(let k=0,p=first*4;k<count;k++){
      mesh.getMatrixAt(k,matrix)
      const x=m[0]*a[12]+m[4]*a[13]+m[8]*a[14]+m[12]
      const z=m[2]*a[12]+m[6]*a[13]+m[10]*a[14]+m[14]
      // The sum of both horizontal extents encloses the footprint even
      // after fitting a rectangle along the local bearing and rotating back.
      const r=3+u*(Math.abs(a[0])*w+Math.abs(a[4])*h+Math.abs(a[8])*d)
        +v*(Math.abs(a[1])*w+Math.abs(a[5])*h+Math.abs(a[9])*d)
        +t*(Math.abs(a[2])*w+Math.abs(a[6])*h+Math.abs(a[10])*d)
      const left=block(x-r),right=block(x+r),north=block(z-r),south=block(z+r)
      spans[p++]=left
      spans[p++]=right
      spans[p++]=north
      spans[p++]=south
      for(let j=north;j<=south;j++)for(let i=left;i<=right;i++)starts[j*width+i]++
    }
  }
  // Prefix sums give exclusive ends. Filling backwards leaves the starts
  // in place and the last entry points just beyond the final block.
  for(let i=1;i<starts.length;i++)starts[i]+=starts[i-1]
  const indices=new Uint32Array(starts[starts.length-1])
  for(let k=0,p=0;k<capacity;k++,p+=4){
    for(let j=spans[p+2];j<=spans[p+3];j++)for(let i=spans[p];i<=spans[p+1];i++)
      indices[--starts[j*width+i]]=k
  }
  const cache=new Map()
  // Each extreme of the transformed box is one corner. Choose it by
  // the signs of the three coefficients along that axis.
  function extreme(a,b,x,y,z){
    return x*(x<0?a.x:b.x)+y*(y<0?a.y:b.y)+z*(z<0?a.z:b.z)
  }
  function build(key){
    const start=starts[key],end=starts[key+1]
    const shapes=new Float32Array((end-start)*7),cells=Array.from({length:16},()=>[])
    const x0=(key%width-width/2)*4,z0=(Math.floor(key/width)-width/2)*4
    let offset=0
    for(let j=start;j<end;j++){
      const index=indices[j],{mesh,first,level,bounds:{min,max}}=batches[owners[index]]
      mesh.getMatrixAt(index-first,matrix)
      matrix.premultiply(mesh.matrixWorld)
      const m=matrix.elements,x=m[12],y=m[13],z=m[14]
      // Use the instance's original datum, including rigid building levels.
      const ground=heightAt(x,z)
      const top=y+extreme(min,max,m[1],m[5],m[9])+(level?0:ground)
      if(top<ground+.65)continue
      const yaw=Math.atan2(m[2],m[0]),c=Math.cos(yaw),s=Math.sin(yaw)
      const ax=c*m[0]+s*m[2],ay=c*m[4]+s*m[6],az=c*m[8]+s*m[10]
      const bx=c*m[2]-s*m[0],by=c*m[6]-s*m[4],bz=c*m[10]-s*m[8]
      const lo=extreme(max,min,ax,ay,az),back=extreme(max,min,bx,by,bz)
      const w=(extreme(min,max,ax,ay,az)-lo)/2,d=(extreme(min,max,bx,by,bz)-back)/2
      const a=x+c*(lo+w)-s*(back+d),b=z+s*(lo+w)+c*(back+d)
      const u=Math.abs(c*w)+Math.abs(s*d)+3,v=Math.abs(s*w)+Math.abs(c*d)+3
      const left=Math.max(0,Math.floor((a-u)/12)-x0),right=Math.min(3,Math.floor((a+u)/12)-x0)
      const north=Math.max(0,Math.floor((b-v)/12)-z0),south=Math.min(3,Math.floor((b+v)/12)-z0)
      if(left>right||north>south)continue
      for(let row=north;row<=south;row++)for(let i=left;i<=right;i++)cells[row*4+i].push(offset)
      shapes[offset++]=top
      shapes[offset++]=a
      shapes[offset++]=b
      shapes[offset++]=c
      shapes[offset++]=s
      shapes[offset++]=w
      shapes[offset++]=d
    }
    const tile={shapes,cells}
    if(cache.size===32)cache.delete(cache.keys().next().value)
    cache.set(key,tile)
    return tile
  }
  return (x,z,r=2.85)=>{
    let h=-Infinity
    const key=block(z)*width+block(x)
    const {shapes,cells}=cache.get(key)??build(key)
    const nearby=cells[(Math.floor(z/12)&3)*4+(Math.floor(x/12)&3)]
    for(const i of nearby){
      const top=shapes[i]
      if(top<=h)continue
      const dx=x-shapes[i+1],dz=z-shapes[i+2],c=shapes[i+3],s=shapes[i+4]
      if(Math.abs(c*dx+s*dz)<shapes[i+5]+r&&Math.abs(c*dz-s*dx)<shapes[i+6]+r)h=top
    }
    return h
  }
}

export function flight(scene,camera,free,elevation,touch){
  const roof=skyline(scene)
  const {frame,head,card,animate}=aerialScrew()
  frame.visible=false
  scene.add(frame)
  const position=frame.position,velocity=new T.Vector3(),thrust=new T.Vector3()
  const eye=new T.Vector3(-.62,1.615,-.155)
  const readout=document.querySelector('#instruments'),view=document.querySelector('#viewpoint')
  const action=document.querySelector('#mode')
  const motion={spin:0,phase:0,travel:0,pilot:false}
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
    view.querySelector('span').textContent=on?'Chase view':'Pilot view'
    view.title=on?'Chase view (C)':'Pilot view (C)'
    view.setAttribute('aria-label',view.title)
    if(approach)approach.follow=false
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
  function disengage(keepLeft=false){
    approach=null
    touch.mode('flight',keepLeft)
  }
  function land(){
    if(approach)return disengage()
    notice=0
    const {x,z}=position
    const target=site(x,z)
    if(!target){notice=3;return}
    route(target)
  }
  function travelTo(x,z,bearing,height){
    const landing=height<6&&site(x,z)
    const target=landing||{x,z}
    // An elevated viewpoint, or a destination with no landing site, ends
    // in a hover above the actual skyline.
    const hover=landing?0:clamp(Math.max(height,roof(x,z)+5-elevation(x,z)),8,ceiling)
    route(target,bearing,hover)
  }
  function route(target,bearing,hover=0){
    const trip=bearing!==undefined
    const {x,z}=position
    const dx=target.x-x,dz=target.z-z,n=Math.ceil(Math.hypot(dx,dz))
    let y=-Infinity
    // Lift clear of the whole corridor before travelling horizontally.
    for(let i=0;i<n;i++){
      const a=x+dx*i/n,b=z+dz*i/n
      y=Math.max(y,elevation(a,b)+(trip?24:4),roof(a,b)+(trip?7:2))
    }
    approach={...target,y,trip,bearing,hover,follow:trip&&!inside,speed:trip?clamp(n/8,18,85):10}
    notice=turn=0
    grounded=false
    velocity.setScalar(0)
    touch.mode('auto')
  }
  function faceNorth(){heading=angle;look=turn=0}
  function drag(dx,dy){
    if(approach)approach.follow=false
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
        // The sightline spans the sail near the mast and narrows at the lens.
        const margin=1-smoothstep(d,3,distance*.8)
        const top=Math.max(roof(x,z,.4+2*margin)+2.2*margin,heightAt(x,z))+.6
        const above=Math.atan2(position.y+2.66-top,d)
        const inFront=-Math.acos((d-.6)/distance)
        pitch=Math.min(pitch,Math.max(inFront,above))
      }
      camera.rotation.set(pitch,-yaw,0,'YXZ')
      camera.position.set(0,0,distance).applyQuaternion(camera.quaternion).add(position)
      camera.position.y+=2.66
    }
  }

  function guide(dt,height){
    const {x,z,y,bearing,hover,speed,trip,follow}=approach
    const dx=x-position.x,dz=z-position.z,d=Math.hypot(dx,dz)
    if(trip){
      const aim=d>1?Math.atan2(dx,-dz):bearing
      const delta=aim-heading
      heading+=clamp(Math.atan2(Math.sin(delta),Math.cos(delta))*3,-1.5,1.5)*dt
      if(follow){
        look=damp(Math.atan2(Math.sin(look),Math.cos(look)),0,2,dt)
        tilt=damp(tilt,-.28,2,dt)
      }
    }
    if(d<.05){
      position.x=x;position.z=z
      velocity.x=velocity.z=0
      thrust.y=hover?clamp((hover-height)*1.4,-30,24):-clamp(height,5,30)
      if(hover&&Math.abs(hover-height)<.1){
        velocity.y=thrust.y=0
        disengage()
      }
    }else if(position.y<y-.01){
      thrust.y=Math.min(16,(y-position.y)*4)
    }else{
      const scale=Math.min(speed,Math.sqrt(38*d),2.6*d)/d
      thrust.set(dx*scale,0,dz*scale)
    }
  }
  function fly(dt,time,forward,steer,rise,fast){
    const {left,right}=touch
    if(approach){
      if(right.x||right.y)drag(right.x*dt*340,right.y*dt*240)
      if(touch.takeover(time))disengage(true)
      else if(forward||steer||rise)disengage()
    }
    const ground=elevation(position.x,position.z)+deckHeight
    const height=position.y-ground
    thrust.setScalar(0)
    if(approach)guide(dt,height)
    else{
      rise+=left.y
      forward=clamp(forward+right.y,-1,1)
      if(rise>0)grounded=false
      turn=damp(turn,clamp(steer+left.x,-1,1)*1.36,6,dt)
      heading+=turn*dt
      const speed=(fast?36:16)*smoothstep(height,.45,6)/Math.max(1,Math.hypot(forward,right.x))
      const s=Math.sin(heading),c=Math.cos(heading)
      thrust.set((s*forward+c*right.x)*speed,clamp(rise,-1,1)*(fast?19:9),(s*right.x-c*forward)*speed)
    }
    // Ease off the descent near the skids. Keep the craft in a hover over
    // unsuitable surfaces, including water and roofs.
    const supported=grounded||height<4&&clear(position.x,position.z)
    const floor=supported?ground:Math.max(ground+1.5,roof(position.x,position.z)+1)
    if(!approach&&height>5&&(thrust.x||thrust.z)){
      for(let t=.25;t<=2;t+=.25){
        const h=roof(position.x+velocity.x*t,position.z+velocity.z*t)
        if(h+2>position.y)thrust.y=Math.max(thrust.y,Math.min(17,(h+2-position.y)/t))
      }
    }
    velocity.lerp(thrust,1-Math.exp(-4*dt))
    velocity.y=Math.max(velocity.y,-Math.max(.55,1.5*(position.y-floor)))
    position.y=clamp(position.y+velocity.y*dt,floor,ground+ceiling)
    if(position.y<=floor&&velocity.y<=0){
      velocity.y=0
      if(supported){
        grounded=true
        if(approach)disengage()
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
    motion.spin=animate(dt,time,travel,velocity.y,grounded,altitude)
    motion.phase+=dt*motion.spin
    motion.travel=travel
    motion.pilot=inside
    updateCamera()
    notice-=dt
    let label=Math.ceil(altitude)+' m · '+Math.round(travel*3.6)+' km/h'
    if(grounded)label='Grounded'
    else if(notice>0)label='No clear site nearby'
    else if(approach){
      const remaining=Math.ceil(Math.hypot(approach.x-position.x,approach.z-position.z))
      if(approach.trip&&remaining)label='Autopilot · '+remaining+' m to go'
      else label=(approach.hover?'Autopilot':'Landing')+' · '+Math.ceil(altitude)+' m'
    }else if(rise<0&&position.y<=floor)label='Find open ground'
    const button=grounded?'Walk':approach?'Cancel':'Land'
    if(action.textContent!==button)action.textContent=button
    if(readout.textContent!==label)readout.textContent=label
    return heading
  }
  return {motion,board,land,travelTo,get grounded(){return grounded},fly,drag,zoom,position,faceNorth,toggle:()=>changeView(!inside),
    hide(){approach=null;frame.visible=false}}
}
