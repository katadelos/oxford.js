import * as T from 'three'
import {part} from './engine.js'
import {world,angle} from '../survey/southRoads.js'
import {heightAt} from '../landscape/terrain.js'

// Lower-quadrant stop signals. Keep the existing posts at Oxford South,
// Handborough and Eynsham (OS 25-inch SP4314 and SP4308). The other
// starter positions and release times illustrate the service pattern.
// A shared starter has one arm even where several trains use that road.
export function signals(scene,fleet){
  const posts=[]
  let southStarter
  const white='#ebe1cb',iron='#373538'
  const mast=new T.Group(),arm=new T.Group()
  part(mast,f=>{
    f.box(0,3.26,0,.22,6.95,.21,white)
    f.box(0,.61,0,.26,1.47,.27,iron)
    f.cyl(0,6.84,0,.03,.19,.32,white,6)
    for(const k of [-1,1])f.beam(k*.19,0,.9,k*.19,6,.19,.047,iron)
    for(let i=1;i<=18;i++)f.box(0,i*.31,.9-i*.037,.43,.041,.042,iron)
  })
  part(arm,f=>{
    f.box(.77,0,0,1.74,.39,.07,'#a33728')
    f.box(1.16,0,0,.27,.4,.086,white)
    f.ball(-.22,0,0,.31,.36,.095,iron)
    f.cyl(0,0,0,.061,.061,.136,iron,10,0,Math.PI/2)
  })
  const glass=new T.CircleGeometry(.115,16)
  const red=new T.MeshBasicMaterial({color:'#ff3524'}),green=new T.MeshBasicMaterial({color:'#5dfea9'})
  function build({x,y,z},heading,height=5.6,existing=false){
    const group=existing?new T.Group():mast.clone()
    group.position.set(x,y,z)
    group.rotation.y=heading
    const blade=arm.clone()
    blade.position.set(0,height,-.18)
    const lamp=new T.Mesh(glass,red)
    lamp.rotation.y=Math.PI
    lamp.position.set(-.21,height+.07,-.292)
    group.add(blade,lamp)
    group.traverse(o=>{o.castShadow=false;o.userData.rollingStock=true})
    scene.add(group)
    posts.push({group,blade,lamp,working:[]})
    return posts.at(-1)
  }
  for(const train of fleet)for(const leg of train.service.schedule){
    const {stop,trip,dir}=leg
    const south=stop.name==='Oxford'&&Math.cos(stop.angle)>0
    let distance,offset=3.2,existing=false
    switch(stop.name){
      case 'Oxford': distance=south?176:136;break
      case 'Yarnton': distance=dir>0?66:90;break
      case 'Kidlington': distance=dir>0?87:105;break
      case 'Blenheim & Woodstock': distance=112;break
      case 'Witney': distance=115;break
      case 'Littlemore': distance=49;break
      case 'South Leigh': distance=dir>0?80:96;break
      case 'Radley': distance=93;offset=dir*3.2;break
      case 'Abingdon': distance=248;break
      case 'Eynsham':
        distance=dir>0?38:82;offset=dir>0?3.42:3.32;existing=true
        break
      case 'Handborough':
        distance=76;offset=14.26;existing=true
        break
      default: continue
    }
    const s=stop.s+dir*distance
    const p=trip.road.sample(s,dir*offset),q=trip.road.sample(s+dir,dir*offset)
    let post=posts.find(({group})=>Math.hypot(group.position.x-p.x,group.position.z-p.z)<1)
    if(south){
      const [x,z]=world(-506.9,275)
      post=southStarter??=build({x,y:heightAt(x,z),z},Math.atan(.196)-angle,8.57,true)
    }else if(!post){
      p.y=(existing?stop.y:p.y)-.273
      post=build(p,Math.atan2(q.x-p.x,q.z-p.z),5.6,existing)
    }
    post.working.push({train,leg,s})
  }
  // Up starter and Down home share Handborough's station limits.
  const hand=fleet.find(f=>f.service.destination==='Handborough')
  const leg=hand.service.schedule.find(l=>l.next.name==='Handborough')
  const s=leg.next.s-110,p=leg.trip.road.sample(s,4.81)
  p.y=leg.next.y-.273
  build(p,leg.next.angle,5.6,true).working.push({train:hand,leg,s})
  return (camera,visible,dt)=>{
    for(const {group,lamp,blade,working} of posts){
      group.visible=visible&&camera.position.distanceToSquared(group.position)<550**2
      if(!group.visible)continue
      const clear=working.some(({train,leg,s})=>{
        const state=train.state
        const d=(s-state.s)*leg.dir
        return state.leg===leg&&state.wait<7&&d<420&&d>-(train.service.kind==='motor'?14:29)
      })
      const target=clear?-Math.PI/4:0
      blade.rotation.z=dt?blade.rotation.z+T.MathUtils.clamp(target-blade.rotation.z,-dt*1.72,dt*1.72):target
      lamp.material=blade.rotation.z<-.53?green:red
      group.updateMatrixWorld(true)
    }
  }
}
