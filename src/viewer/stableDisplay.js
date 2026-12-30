// The station duty shares one set of bodies between the yard and the road.
// Keep the same hand, coat and gait through the instant the shafts go on.
import {stableBoxes} from '../activity/stableYard.js'
import {stationHorse} from '../engine/simulation/traffic.js'
import {world,C,S} from '../survey/southRoads.js'

const horseID=2600000000,handID=horseID+10
const tasks=['walk','lead','hold','brush','feed','tugs','traces','girth','reins','raise','inspect','step','climb']

export function stableDisplay(elevation){
  const horses=stableBoxes(elevation),hands=[]
  const crew=horses.map(({id})=>({id:40200+(id===6?7:id)}))
  const fares=new Map()
  function outfit(cart){
    const base=stationHorse(cart.model)
    if(!base)return
    const coachman=crew[3+base.id/2]
    Object.assign(coachman,{role:'driver',id:cart.driver.id,driver:cart.driver,cart})
    cart.duty=true
    cart.coachman=coachman
  }

  // Interest queries can return a team, a bare cab or only its horse.
  // Decode the yard first so a horse can't appear twice on a changeover.
  function sample(poses){
    for(const h of horses)h.away=true
    hands.length=0
    fares.clear()
    for(const p of poses){
      if(p.kind===22){
        fares.set(p.parent,p)
        continue
      }
      if(p.kind!==20&&p.kind!==21)continue
      const [x,z]=world(p.x*.001,p.z*.001)
      const u=C*p.dx-S*p.dz,v=S*p.dx+C*p.dz
      if(p.kind===20){
        const h=horses[p.id-horseID]
        h.away=!!p.parent
        h.x=x;h.z=z;h.yaw=Math.atan2(-v,u)
        h.odometer=p.travel*.001
        h.pace=Math.abs(p.speed)*.001
        h.harness=(p.flags&1023)*.001
        h.hitch=((p.flags>>>10)&1023)*.001
        h.feed=((p.flags>>>20)&1023)*.001
        h.tie=p.flags&0x40000000?h.ring:null
        h.backing=!!(p.flags&0x80000000)
        h.turn=(p.action>>16)*.001
        h.drink=h.tie?0:(p.action&65535)*.001
        h.rest=h.tie?p.action&65535:0
      }else{
        const w=crew[p.id-handID]
        w.x=x;w.z=z;w.heading=Math.atan2(u,v)
        w.horse=horses[p.parent-horseID]
        w.distance=p.travel*.001
        w.pace=p.speed*.001
        w.action=tasks[p.flags&255]
        w.lift=(p.flags>>16)*.001
        w.progress=(p.action&65535)*.001
        w.moving=(p.action>>>16)*.001
        hands.push(w)
      }
    }
  }
  function team(cart,p){
    cart.seated=!!(p.action&256)
    cart.lift=(p.action>>16)*.001
    cart.mount=horses[p.parent-horseID]
    cart.attached=!!cart.mount
    cart.strideOffset=cart.attached?cart.mount.odometer-cart.odometer:0
    const party=fares.get(p.id)
    if(party){
      const fare=cart.passenger??={id:party.id-(horseID+20)}
      fare.board=party.action*.001
      fare.side=party.flags?-1:1
    }else cart.passenger=null
  }
  return {horses,hands,outfit,sample,team}
}
