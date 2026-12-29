import {MathUtils,Vector3,Frustum,Matrix4,Sphere,Euler} from 'three'

export function carriage(cabs,camera,free,air){
  const {clamp}=MathUtils,$=id=>document.getElementById(id)
  const panel=$('cab'),hail=$('hail'),info=$('cabInfo')
  const map=$('cabMap'),route=$('cabRoute'),view=$('cabView'),exit=$('cabLeave')
  let look=0,tilt=0,position
  const target=new Vector3(),bank=new Euler(0,0,0,'YXZ')
  function offer(pos,kind){
    const view=new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const team=new Sphere(new Vector3(),6)
    return cabs.hail(pos,kind,(x,y,z)=>{
      team.center.set(x,y,z)
      return view.intersectsSphere(team)
    })
  }
  function controls(walking,waiting){
    if(cabs.covered){
      const p=cabs.pose()
      air.cabFrame.value.set(p.x,p.y,p.z,p.heading)
    }else air.cabFrame.value.y=-1000
    panel.hidden=(!walking&&!cabs.busy)||!$('blend').hidden
    if(panel.hidden)return
    hail.hidden=cabs.busy
    info.hidden=exit.hidden=!cabs.busy
    view.hidden=!cabs.riding
    map.hidden=route.hidden=!cabs.busy||!!cabs.destination
    if(!cabs.busy){
      const action=waiting?'Hire a waiting cab':'Hail a carriage'
      if(hail.textContent!==action)hail.textContent=action
      return
    }
    const yards=Math.ceil(cabs.distanceLeft/.9144)
    const distance=yards+(yards===1?' yard':' yards')
    const label=cabs.riding?cabs.destination.name+' · '+(cabs.state==='arrived'?'Arrived':distance)
      :cabs.name+' · '+(cabs.state==='waiting'?'At your service':distance+' off')
    if(info.value!==label)info.value=label
    const action=cabs.riding?'Alight':'Cancel'
    if(exit.textContent!==action)exit.textContent=action
    const cameraLabel=cabs.outside?'Inside':'Outside'
    if(view.textContent!==cameraLabel)view.textContent=cameraLabel
    if(!route.hidden)route.title=cabs.routeName
  }
  function reset(){
    look=cabs.outside?.35:cabs.look
    tilt=cabs.outside?-.28:-.09
  }
  function drag(dx,dy){
    look+=dx*.004
    tilt=clamp(tilt+dy*.004,-1.23,cabs.outside?-.12:1.25)
  }
  function ride(pos,patron){
    const p=cabs.pose(),s=Math.sin(p.heading),c=Math.cos(p.heading)
    position=p
    const yaw=Math.PI-p.heading+look
    camera.rotation.set(tilt,-yaw,0,'YXZ')
    const [x,y,z]=cabs.seat
    camera.position.set(-z,y,x).applyEuler(bank.set(-p.grade,p.heading,p.roll)).add(p)
    patron.ride(camera.position,p.heading,!cabs.outside,true,p.grade,0,p)
    if(cabs.outside){
      target.set(p.x+1.32*s,p.y+1.39,p.z+1.32*c)
      const range=6.9/Math.min(1,camera.aspect*1.52)
      camera.position.set(0,0,range).applyQuaternion(camera.quaternion).add(target)
      // Keep the chase lens on the street when looking broadside in a lane.
      for(let t=2;t<range;t+=.4){
        const u=t/range
        if(!free(target.x+(camera.position.x-target.x)*u,target.z+(camera.position.z-target.z)*u)){
          camera.position.lerp(target,1-(t-.4)/range)
          break
        }
      }
    }
    pos.copy(camera.position)
    return yaw
  }
  function alight(pos,clear){
    const p=cabs.pose(),s=Math.sin(p.heading),c=Math.cos(p.heading)
    for(const r of [2.1,2.8,3.5,4.3,5,6,8,10,14]){
      for(const k of [1,-1])for(const u of [0,-1,1,-2,2]){
        const x=p.x+k*r*c+u*s,z=p.z-k*r*s+u*c
        if(free(x,z)&&clear(x,z,.35)){
          pos.set(x,1.65,z)
          return Math.atan2(-k*c,-k*s)
        }
      }
    }
    pos.set(p.x-2*s,1.65,p.z-2*c)
    return Math.PI-p.heading
  }
  return {offer,controls,ride,reset,drag,alight,
    get car(){return cabs.riding?position:null},get speed(){return cabs.vehicle.pace}}
}
