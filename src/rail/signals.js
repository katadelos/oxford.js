import {Group} from 'three'
import {world,angle} from '../survey/southRoads.js'
import {heightAt,terrainRevision} from '../landscape/terrain.js'
import {trainEnds,locomotiveDimensions} from './dimensions.js'
import {centre,railLevel} from './line.js'
import {crossings} from './crossings.js'
import {semaphoreShop} from './semaphore.js'

// Lower quadrant signals, c.1912. The timetable owns the path and
// authority. Derive the indications from that same movement, including
// the detached engine at the loop, rather than a second signal clock.
export function signals(scene,fleet,dusk){
  const posts=[],shop=semaphoreShop()
  let southStarter,revision
  function build({x,y,z},heading,type='stop',height=5.6){
    const group=new Group()
    group.position.set(x,y,z)
    group.rotation.y=heading
    shop.mount(group,type,height)
    const arms=[false]
    if(type==='junction')arms.push(true)
    const heads=arms.map(branch=>({move:shop.fit(group,type,height,branch),calls:[]}))
    group.traverse(o=>{o.castShadow=false;o.userData.rollingStock=true})
    group.visible=false
    scene.add(group)
    const post={group,heads}
    posts.push(post)
    return post
  }
  function standing(road,s,dir,offset,type,height){
    const p=road.sample(s,dir*offset),q=road.sample(s+dir,dir*offset)
    const heading=Math.atan2(q.x-p.x,q.z-p.z)
    const known=posts.find(({group})=>Math.hypot(group.position.x-p.x,group.position.z-p.z)<.99
      &&Math.cos(group.rotation.y-heading)>.96)
    if(known)return known
    p.y-=.273
    return build(p,heading,type,height)
  }
  // A shared starter has a single arm per route. Don't release the
  // train before a run-round has finished or a crossing is shut. Hold
  // the signal off until the last vehicle has passed its actual post.
  function route(train,leg,s,post,branch=false,gate){
    const [front,rear]=trainEnds(train.service,leg.dir)
    const crossing=gate&&leg.trip.road.nearest(gate.a,gate.b)
    post.heads[+branch].calls.push(()=>{
      const state=train.state
      if(state.leg!==leg||state.since<leg.turn||state.wait>=7)return false
      const d=(s-state.s)*leg.dir
      // At both stations the Up starter stands beyond the gates.
      // They can reopen after the tail has cleared the road while
      // the train is still approaching that starter.
      if(gate&&gate.progress<1&&(state.s-crossing)*leg.dir<rear+gate.width/2)return false
      return d<front+405&&d> -rear-2
    })
  }
  const roadGate=name=>crossings.find(p=>p.id===(name==='Eynsham'?'eynsham':'leigh'))
  // OS 25-inch SP4314 and SP4308. Fit the mast and ladder already
  // standing at Handborough and Eynsham. Keep their platform datum.
  for(const train of fleet)for(const leg of train.service.schedule){
    const {stop,next,trip,dir}=leg,{road}=trip
    if(next.name==='Handborough'){
      const s=next.s-110,p=road.sample(s,4.81)
      p.y=next.y-.273
      route(train,leg,s,build(p,next.angle,'existing'))
    }
    if(next.name==='Eynsham'||next.name==='South Leigh'){
      // Protect the east end road crossing on the descending mileage
      // toward Witney. Fishtails stand at caution for the station stop.
      const s=next.s-dir*123
      if(dir>0)route(train,leg,s,standing(road,s,dir,3.2,'stop'),false,roadGate(next.name))
      standing(road,s-dir*516,dir,3.16,'distant')
    }
    if(leg.turn&&stop.name!=='Oxford'){
      // Short shunt arms clear just for the initial light-engine move
      // out of the platform road. No backing discs on this date.
      const s=stop.s+(stop.name==='Witney'?94:69)
      const post=standing(road,s,1,2.55,'shunt',.753)
      const tail=locomotiveDimensions(train.service.kind).length/2
      post.heads[0].calls.push(()=>train.state.leg===leg&&train.state.since<trip.loop.clear
        &&train.power.s<s+tail+1)
    }
    const south=stop.name==='Oxford'&&Math.cos(stop.angle)>0
    let distance,offset=3.2,type='stop',gate
    switch(stop.name){
      case 'Oxford': distance=south?176:136;break
      case 'Yarnton':
        // The Engineer, 27 Aug 1909 pp.214–15: power-operated signals,
        // split bracket with the taller doll over the post. Indicate
        // Worcester on the right, Witney on the lower left-hand arm.
        distance=dir>0?66:90
        type=dir>0?'junction':'electric'
        break
      case 'Kidlington': distance=dir>0?87:105;break
      case 'Blenheim & Woodstock': distance=112;break
      case 'Witney': distance=115;break
      case 'Littlemore': distance=49;break
      case 'South Leigh': distance=dir>0?80:96;break
      case 'Radley': distance=93;offset=dir*3.2;break
      case 'Abingdon': distance=248;break
      case 'Eynsham':
        distance=dir>0?38:82;offset=dir>0?3.42:3.32;type='existing'
        break
      case 'Handborough':
        distance=76;offset=14.26;type='existing'
        break
      default: continue
    }
    if(dir<0&&(stop.name==='Eynsham'||stop.name==='South Leigh'))gate=roadGate(stop.name)
    const s=stop.s+dir*distance
    let post
    if(south){
      const [x,z]=world(-506.9,275)
      post=southStarter??=build({x,y:heightAt(x,z),z},Math.atan(.196)-angle,'stop',8.57)
    }else if(type==='existing'){
      const p=road.sample(s,dir*offset),q=road.sample(s+dir,dir*offset)
      p.y=stop.y-.273
      post=build(p,Math.atan2(q.x-p.x,q.z-p.z),type)
    }else post=standing(road,s,dir,offset,type,type==='junction'?6.327:5.6)
    route(train,leg,s,post,type==='junction'&&train.service.destination==='Witney',gate)
  }
  // S.P. marks on the Oxford & Birmingham main at Thrupp, OS SP 483
  // 159. The Woodstock car is on the single line alongside. No main
  // line authority from it. Interpret the southern post as a distant.
  for(const [a,b,y,yaw,k] of [[-2600,-9585,2.755,-.054491,-1],
    [-2600,-9585,2.755,-.054491,1],[-2648.3,-8967,1.856,-.099669,-1]]){
    const [x,z]=world(a+4.37*k*Math.cos(yaw),b-4.37*k*Math.sin(yaw))
    build({x,y,z},yaw-angle+(k<0?Math.PI:0),b===-8967?'distant':'stop',5.86)
  }
  // Oxford, short ground arms in the six-foot on either side of the
  // shunting crossover. The off-centre mount keeps the tips clear of
  // running boards on the adjacent road. Locations are interpretive.
  const yardYaw=Math.atan(.196),c=Math.cos(yardYaw),s=Math.sin(yardYaw)
  function ground(u,v,south,authority){
    const [x,z]=world(centre(0)+u*c+v*s,v*c-u*s)
    const post=build({x,y:railLevel,z},yardYaw-angle+(south?0:Math.PI),'shunt',.695)
    post.heads[0].calls.push(authority)
  }
  ground(3.56,-56,true,p=>p&&p.speed<0&&p.z< -47)
  ground(-3.56,7,false,p=>p&&p.diverging&&p.speed>0&&p.z> -15)
  ground(.14,7,false,p=>p&&!p.diverging&&p.speed>0&&p.z> -15&&p.z<78)
  return (camera,visible,dt,yard)=>{
    if(revision!==terrainRevision&&southStarter){
      const p=southStarter.group.position
      p.y=heightAt(p.x,p.z)
      revision=terrainRevision
    }
    const night=dusk.value
    shop.light(night)
    for(const {group,heads} of posts){
      const showing=group.visible
      group.visible=visible&&camera.position.distanceToSquared(group.position)<550**2
      if(!group.visible)continue
      let taken=false
      for(const {move,calls} of heads){
        const clear=!taken&&calls.some(released=>released(yard))
        move(clear,showing?dt:0,night)
        taken||=clear
      }
      group.updateMatrixWorld(true)
    }
  }
}
