import * as T from 'three'
import {aerialScrew,deckHeight,topSpeed} from '../activity/aerialScrew.js'
import {controls} from '../activity/people/rig.js'
import {angle} from '../survey/southRoads.js'
import {heightAt,inTown,viewX,viewZ} from '../landscape/terrain.js'

const {clamp,damp,smoothstep}=T.MathUtils
const ceiling=450
// Walking footprints alone admit covered passages. Keep the actual bearings
// of roofs and walls so a diagonal terrace doesn't close the street below.
export function skyline(nearby){
  const matrix=new T.Matrix4()
  // Query the same district bounds used for visibility and perches.
  // Cache only the 48 m squares the aircraft actually visits.
  // Use signed coordinates so the western approaches never alias a city tile.
  const cache=new Map()
  // Each extreme of the transformed box is one corner. Choose it by
  // the signs of the three coefficients along that axis.
  function extreme(a,b,x,y,z){
    return x*(x<0?a.x:b.x)+y*(y<0?a.y:b.y)+z*(z<0?a.z:b.z)
  }
  function build(key,i,j){
    const values=[],cells=Array.from({length:16},()=>[])
    const x0=i*4,z0=j*4,cx=i*48+24,cz=j*48+24
    nearby(cx,cz,38,mesh=>{
      if(!mesh.isInstancedMesh||mesh.userData.rollingStock)return
      const {levels,level,plant}=mesh.userData
      const count=levels?.findLast(l=>l.range>=800)?.count??(plant&&mesh.name==='Tree crowns'?mesh.count:0)
      if(!count)return
      if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
      const {min,max}=mesh.geometry.boundingBox
      const rx=Math.max(-min.x,max.x),ry=Math.max(-min.y,max.y),rz=Math.max(-min.z,max.z)
      for(let i=0;i<count;i++){
        mesh.getMatrixAt(i,matrix)
        matrix.premultiply(mesh.matrixWorld)
        const m=matrix.elements,x=m[12],y=m[13],z=m[14]
        // Reject distant fittings before sampling terrain or computing
        // the oriented box. Include the same 3 m margin as the grid below.
        const reach=27+rx*(Math.abs(m[0])+Math.abs(m[2]))+
          ry*(Math.abs(m[4])+Math.abs(m[6]))+rz*(Math.abs(m[8])+Math.abs(m[10]))
        if(Math.abs(x-cx)>reach||Math.abs(z-cz)>reach)continue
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
        const offset=values.length
        values.push(top,a,b,c,s,w,d,plant||mesh.userData.field?0:1)
        for(let row=north;row<=south;row++)for(let col=left;col<=right;col++)cells[row*4+col].push(offset)
      }
    })
    const shapes=new Float32Array(values)
    const tile={shapes,cells,cx,cz}
    if(cache.size===32)cache.delete(cache.keys().next().value)
    cache.set(key,tile)
    return tile
  }
  function roof(x,z,r=2.85){
    let h=-Infinity
    const i=Math.floor(x/48),j=Math.floor(z/48),key=i+j*65536
    const {shapes,cells}=cache.get(key)??build(key,i,j)
    const nearby=cells[(Math.floor(z/12)&3)*4+(Math.floor(x/12)&3)]
    for(const i of nearby){
      const top=shapes[i]
      if(top<=h||!r&&!shapes[i+7])continue
      const dx=x-shapes[i+1],dz=z-shapes[i+2],c=shapes[i+3],s=shapes[i+4]
      if(Math.abs(c*dx+s*dz)<shapes[i+5]+r&&Math.abs(c*dz-s*dx)<shapes[i+6]+r)h=top
    }
    return h
  }
  // A streamed district can only affect tiles whose original query
  // would have visited it. Keep the aircraft's current square warm.
  roof.invalidate=({center,radius})=>{
    for(const [key,{cx,cz}] of cache)
      if((cx-center.x)**2+(cz-center.z)**2<=(38+radius)**2)cache.delete(key)
  }
  return roof
}

export function flight(scene,camera,free,elevation,touch,roof,crowded){
  const machine=aerialScrew()
  const {frame,card,animate}=machine
  frame.visible=false
  scene.add(frame)
  const position=frame.position,velocity=new T.Vector3(),thrust=new T.Vector3()
  const eye=new T.Vector3(controls.centre,1.59,-.173)
  // Halfway from the skids (-.52) to the finial (5.58), in the
  // aircraft's own frame so the chase target banks with the mast.
  const centre=new T.Vector3()
  const readout=document.querySelector('#instruments'),view=document.querySelector('#viewpoint')
  const action=document.querySelector('#mode')
  const motion={spin:0,phase:0,travel:0,pilot:false}
  let heading,turn,look,tilt,inside,range,grounded,approach,notice=0

  function clear(x,z){
    if(!free(x,z)||crowded(x,z))return false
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
    view.querySelector('span').textContent=on?'Chase view':'Pilot view'
    view.title=on?'Chase view (C)':'Pilot view · The Patron (C)'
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
    range=1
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
  function destination(x,z,height){
    const landing=height<6&&site(x,z)
    // An elevated viewpoint, or a destination with no landing site, ends
    // in a hover above the actual skyline.
    return landing?{...landing,hover:0}:{x,z,hover:clamp(Math.max(height,roof(x,z)+5-elevation(x,z)),8,ceiling)}
  }
  function travelTo(x,z,bearing,height,preparation){
    if(!preparation)return route(destination(x,z,height),bearing)
    // Fly the requested bearing at survey clearance. Only the choice of
    // landing spot depends on the finished streets, roofs and pedestrians.
    route({x,z},bearing)
    const leg=approach
    leg.pending=true
    preparation.then(ok=>{
      if(approach!==leg)return
      if(ok===false)return disengage()
      Object.assign(leg,destination(x,z,height))
      leg.y=Math.max(leg.y,roof(leg.x,leg.z)+8)
      leg.pending=false
    })
  }
  function route(target,bearing){
    const trip=bearing!==undefined
    const {x,z}=position
    const dx=target.x-x,dz=target.z-z,n=Math.ceil(Math.hypot(dx,dz))
    const crossCountry=trip&&n>900
    // A continuous flight cannot cross the gap between the two grids.
    // Climb over the departure site, then resume on the destination grid
    // once its streets and landing site are ready.
    const transfer=trip&&inTown(z)!==inTown(target.z)
    let y=-Infinity
    if(transfer){
      y=Math.max(elevation(x,z)+80,roof(x,z)+8)
    }else if(crossCountry){
      // Follow the 4 m grid, leaving headroom for spires and for newly
      // refined terrain. Avoid indexing every roof along a 16 km flight.
      for(let i=0;i<n;i+=4)y=Math.max(y,heightAt(x+dx*i/n,z+dz*i/n)+80)
      y=Math.max(y,roof(x,z)+8,roof(target.x,target.z)+8,elevation(target.x,target.z)+80)
    }else{
      for(let i=0;i<=n;i++){
        const t=n?i/n:0,a=x+dx*t,b=z+dz*t
        y=Math.max(y,elevation(a,b)+(trip?24:4),roof(a,b)+(trip?7:2))
      }
    }
    approach={hover:0,...target,y,trip,transfer,bearing,follow:trip&&!inside,length:n,
      speed:trip?clamp(n/8,18,topSpeed):10,cruise:trip?clamp(n/28,topSpeed,600):10}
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
    range=clamp(range*by,.85,1.5)
  }

  function updateCamera(){
    if(inside){
      camera.position.copy(eye).applyMatrix4(frame.matrixWorld)
      camera.rotation.set(tilt,-look,0,'YXZ')
      camera.quaternion.premultiply(frame.quaternion)
    }else{
      // The skids, finial and swept sail fit a 3.36 m sphere. Bound
      // the closest view by its tangent to the narrower viewport edge.
      // Reserve a little more clearance vertically for the instruments.
      centre.set(0,2.53,0).applyMatrix4(frame.matrixWorld)
      const tangent=Math.tan(T.MathUtils.degToRad(camera.fov/2))*Math.min(.8,.94*camera.aspect)
      const distance=range*Math.max(10.6,3.36*Math.hypot(1,1/tangent)/.85)
      const yaw=heading+look
      let pitch=tilt
      // Swing the chase camera up if the street behind us is too narrow.
      for(let d=1;d<=distance*Math.cos(pitch)+.5;d+=.5){
        const x=centre.x-Math.sin(yaw)*d,z=centre.z+Math.cos(yaw)*d
        // The sightline spans the sail near the mast and narrows at the lens.
        const margin=1-smoothstep(d,3,distance*.8)
        const top=Math.max(roof(x,z,.4+2*margin)+2.2*margin,heightAt(x,z))+.6
        const above=Math.atan2(centre.y-top,d)
        const inFront=-Math.acos((d-.6)/distance)
        pitch=Math.min(pitch,Math.max(inFront,above))
      }
      camera.rotation.set(pitch,-yaw,0,'YXZ')
      camera.position.set(0,0,distance).applyQuaternion(camera.quaternion).add(centre)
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
    if(approach.transfer){
      thrust.y=clamp((y-position.y)*4,-30,28)
      return
    }
    if(d<.05){
      position.x=x;position.z=z
      velocity.x=velocity.z=0
      // A slow or interrupted survey must never authorise a blind descent.
      if(approach.pending){
        thrust.y=clamp((y-position.y)*4,-30,28)
        return
      }
      // After a long trip the landing may be occupied or the local
      // terrain may have changed. Hold clear rather than descend into it.
      if(!hover&&(!approach.checked||height<5)&&!clear(x,z)){
        approach.hover=Math.max(8,roof(x,z)+5-elevation(x,z))
        return
      }
      approach.checked=true
      thrust.y=hover?clamp((hover-height)*1.4,-30,24):-clamp(height,5,30)
      if(hover&&Math.abs(hover-height)<.1){
        velocity.y=thrust.y=0
        disengage()
      }
    }else if(position.y<y-.01){
      thrust.y=Math.min(approach.length>900?28:16,(y-position.y)*4)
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
    if(approach?.transfer&&!approach.pending&&position.y>=approach.y-.01){
      const {x,z,bearing,hover}=approach
      const a=viewX(x-150*Math.sin(bearing),z),b=viewZ(z+150*Math.cos(bearing))
      position.set(a,Math.max(elevation(a,b)+80,roof(a,b)+8),b)
      route({x,z,hover},bearing)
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
      const speed=(fast?topSpeed:16)*smoothstep(height,.45,6)/Math.max(1,Math.hypot(forward,right.x))
      const s=Math.sin(heading),c=Math.cos(heading)
      thrust.set((s*forward+c*right.x)*speed,clamp(rise,-1,1)*(fast?19:9),(s*right.x-c*forward)*speed)
    }
    // Ease off the descent near the skids. Keep the craft in a hover over
    // unsuitable surfaces, including water and roofs.
    const supported=grounded||height<4&&clear(position.x,position.z)
    const occupied=!grounded&&height<5&&crowded(position.x,position.z)
    const floor=supported?ground:Math.max(ground+(occupied?3:1.5),roof(position.x,position.z)+1)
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
    // Compress cruise time only, easing back to real time near either
    // end. Velocity remains physical for the sail, bank, sound and manual
    // takeover. Sweep the accelerated leg so a new roof can't be skipped.
    let travelTime=dt
    if(approach?.trip){
      const {x,z,length,speed,cruise}=approach
      const d=Math.hypot(x-position.x,z-position.z)
      const edge=Math.min(d,length-d)
      travelTime*=1+(cruise/speed-1)*smoothstep(edge,45,300)
      const horizontal=Math.hypot(velocity.x,velocity.z)
      if(horizontal)travelTime=Math.min(travelTime,d/horizontal)
    }
    const steps=Math.max(1,Math.ceil(Math.hypot(velocity.x,velocity.z)*travelTime/2))
    for(let i=0;i<steps;i++){
      const x=viewX(position.x+velocity.x*travelTime/steps,position.z)
      const z=viewZ(position.z+velocity.z*travelTime/steps)
      const bottom=Math.max(roof(x,z)+1,elevation(x,z)+deckHeight+(height<5&&crowded(x,z)?3:1.5))
      if(position.y<bottom){
        if(approach&&Math.hypot(approach.x-position.x,approach.z-position.z)>.05)
          approach.y=Math.max(approach.y,bottom+6)
        velocity.x=velocity.z=0
        break
      }
      position.x=x;position.z=z
    }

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
      else if(approach.pending)label='Checking landing site…'
      else label=(approach.hover?'Autopilot':'Landing')+' · '+Math.ceil(altitude)+' m'
    }else if(rise<0&&position.y<=floor)label='Find open ground'
    const button=grounded?'Walk':approach?'Cancel':'Land'
    if(action.textContent!==button)action.textContent=button
    if(readout.textContent!==label)readout.textContent=label
    return heading
  }
  return {machine,motion,board,land,travelTo,get grounded(){return grounded},get travelling(){return !!approach?.trip},
    fly,drag,zoom,position,faceNorth,toggle:()=>changeView(!inside),
    hide(){approach=null;frame.visible=false}}
}
