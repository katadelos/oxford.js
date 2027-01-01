import {Kind,Entity,GroomTask,Bits,Unit} from '../engine/simulation/protocol.js'
// The station duty shares one set of bodies between the yard and the road.
// Keep the same hand, coat and gait through the instant the shafts go on.
import {stableBoxes} from '../activity/stableYard.js'
import {stationHorse} from '../activity/cabs.js'
import {world,C,S} from '../survey/southRoads.js'

const horseID=Entity.HORSE,handID=Entity.GROOM
const tasks=Object.fromEntries(Object.entries(GroomTask).map(([task,id])=>[id,task.toLowerCase()]))

export function stableDisplay(elevation,rig){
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
      if(p.kind===Kind.FARE){
        fares.set(p.parent,p)
        continue
      }
      if(p.kind!==Kind.HORSE&&p.kind!==Kind.GROOM)continue
      const [x,z]=world(p.x/Unit.MM,p.z/Unit.MM)
      const u=C*p.dx-S*p.dz,v=S*p.dx+C*p.dz
      if(p.kind===Kind.HORSE){
        const h=horses[p.id-horseID]
        h.away=!!p.parent
        h.x=x;h.z=z;h.yaw=Math.atan2(-v,u)
        h.odometer=p.travel/Unit.MM
        h.pace=Math.abs(p.speed)/Unit.MM
        h.harness=Bits.harness(p.flags)/Unit.PER_MILLE
        h.tack=rig.tack(p.flags)
        h.feed=Bits.feed(p.flags)/Unit.PER_MILLE
        if(!h.ring){
          const c=Math.cos(h.yaw),s=Math.sin(h.yaw)
          h.ring={x:x+.99*c-.65*s,z:z-.99*s-.65*c,y:p.y/Unit.MM+1.04}
        }
        h.tie=Bits.tied(p.flags)?h.ring:null
        h.backing=!!Bits.backing(p.flags)
        h.turn=Bits.turn(p.action)/Unit.MILLIRADIAN
        h.drink=h.tie?0:Bits.drinkOrRest(p.action)/Unit.PER_MILLE
        h.rest=h.tie?Bits.drinkOrRest(p.action):0
      }else{
        const w=crew[p.id-handID]
        w.x=x;w.z=z;w.heading=Math.atan2(u,v)
        w.horse=horses[p.parent-horseID]
        w.distance=p.travel/Unit.MM
        w.pace=p.speed/Unit.MM
        w.action=tasks[Bits.task(p.flags)]
        w.lift=Bits.lift(p.flags)/Unit.MM
        w.progress=Bits.progress(p.action)/Unit.PER_MILLE
        w.moving=Bits.moving(p.action)/Unit.PER_MILLE
        hands.push(w)
      }
    }
  }
  function team(cart,p){
    cart.seated=!!Bits.seated(p.action)
    cart.lift=Bits.driverLift(p.action)/Unit.MM
    cart.mount=horses[p.parent-horseID]
    cart.attached=!!cart.mount
    cart.strideOffset=cart.attached?cart.mount.odometer-cart.odometer:0
    const party=fares.get(p.id)
    if(party){
      const fare=cart.passenger??={id:party.id-Entity.FARE}
      fare.board=party.action/Unit.PER_MILLE
      fare.side=party.flags?-1:1
    }else cart.passenger=null
  }
  return {horses,hands,outfit,sample,team}
}
