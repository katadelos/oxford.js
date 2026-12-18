// The rigid model looks from the rear axle to the horse, even on a bend.
// Cover the two wheels, shafts and horse separately so opposing horses
// can pass in a narrower gap than the coachwork.
const offsets=[-.48,.5,1.38,2.36,3.25,4.08]
const radii=[1.12,1.17,1.08,.75,.68,.56]

function body(cart,advance=0){
  const {route,start,travel}=cart
  const at=cart.backing?start-travel-advance:start+travel+advance
  const rear=route.at(at%route.length),horse=route.at((at+2.91)%route.length)
  const dx=horse.x-rear.x,dz=horse.z-rear.z,l=Math.hypot(dx,dz)
  return {rear,horse,x:rear.x,z:rear.z,u:dx/l,v:dz/l}
}

function overlap(a,b){
  const dx=a.x-b.x,dz=a.z-b.z
  if(dx*dx+dz*dz>10*10)return false
  for(let i=0;i<offsets.length;i++){
    const x=dx+offsets[i]*a.u,z=dz+offsets[i]*a.v
    for(let j=0;j<offsets.length;j++){
      const r=radii[i]+radii[j]
      if((x-offsets[j]*b.u)**2+(z-offsets[j]*b.v)**2<r*r)return true
    }
  }
  return false
}

export function clearOfCab(b,x,z){
  const dx=x-b.x,dz=z-b.z
  const along=dx*b.u+dz*b.v,side=Math.abs(dx*b.v-dz*b.u)
  return along<=-1.54||along>=4.7||side>=(along<1.94?1.29:.72)
}

export function clearStart(carts,cart,eye){
  const entry=body(cart)
  if(eye&&!clearOfCab(entry,eye.x,eye.z))return false
  return !carts.some(c=>c!==cart&&c.body&&!c.away&&overlap(entry,c.body))
}

const homeDistance=c=>(c.backing?c.start:c.route.length-5)-c.travel

// Check every active round, including vehicles outside the camera radius.
// A queue must still exist when the viewer turns or the hired cab catches up.
export function advanceTraffic(carts,cabs,elevation,dt,eye,night,walking){
  const active=[],joining=[]
  for(const [i,c] of carts.entries()){
    const hired=c===cabs.vehicle
    if(c.home&&homeDistance(c)<=.0001){
      Object.assign(c,c.home)
      c.home=null
      c.backing=false
      c.body=null
      c.pace=0
    }
    if(hired?!c.active:c.away||!c.parked&&!c.home&&night&&i%3){
      c.body=null
      if(!hired&&!c.away)c.travel+=dt*c.speed
      continue
    }
    if(c.body)active.push(c)
    else if(hired||c.parked||c.home)joining.unshift(c)
    else joining.push(c)
  }
  // Daylight can bring a whole round back into view. Only rejoin in a
  // clear space, giving the standing rank and the hired cab first claim.
  for(const c of joining){
    if(clearStart(active,c)){
      c.body=body(c)
      active.push(c)
    }else if(c!==cabs.vehicle&&!c.home)c.travel+=dt*c.speed
  }

  // Reserve the stretch the hired driver needs to cross a junction.
  // Let traffic already in the box finish crossing before it pulls in.
  const reservations=[]
  for(const c of active){
    const hired=c===cabs.vehicle
    if(hired?!cabs.moving:!c.home)continue
    const ahead=[]
    const remaining=hired?cabs.remaining:homeDistance(c)
    const reach=c.travel<12?14:9
    for(let i=.5;i<=Math.min(reach,remaining);i+=.5)ahead.push(body(c,i))
    reservations.push({driver:c,ahead})
  }
  const nearby=[]
  for(const c of active){
    const hired=c===cabs.vehicle
    if(c.parked||hired&&!cabs.moving)continue
    const {x,z,u,v}=c.body
    nearby.length=0
    for(const other of active){
      if(other===c)continue
      const b=other.body
      if(Math.abs(b.x-x)<15&&Math.abs(b.z-z)<15)nearby.push(b)
    }
    // Do not swing into the path of a team already crossing our turn.
    if(hired||c.home){
      const {ahead}=reservations.find(r=>r.driver===c)
      for(const other of active){
        const b=other.body
        if(c===other||other.parked||u*b.u+v*b.v>.8||Math.abs(b.x-x)>18||Math.abs(b.z-z)>18)continue
        if(!ahead.some(p=>overlap(p,b)))continue
        const crossing=[]
        for(let d=.6;d<=8;d+=.6)crossing.push(body(other,d))
        if(!crossing.some(p=>overlap(p,c.body)))nearby.push(...crossing)
      }
    }
    if(!hired)for(const {driver,ahead} of reservations){
      if(c===driver)break
      if(Math.abs(driver.body.x-x)<25&&Math.abs(driver.body.z-z)<25&&
          !ahead.some(b=>overlap(c.body,b)))nearby.push(...ahead)
    }
    let room=hired?cabs.remaining:c.home?homeDistance(c):Infinity
    if(!hired&&!c.backing&&walking){
      const dx=eye.x-x,dz=eye.z-z,ahead=dx*u+dz*v
      if(ahead>3&&ahead<8&&Math.abs(dx*v-dz*u)<1.24&&Math.abs(eye.y-elevation(x,z))<3)
        room=Math.max(0,ahead-5)
    }
    // Look along the route rather than comparing start indices. Brake
    // for a queue or a broadside crossing and never step into occupied space.
    if(nearby.length)for(let d=.6;d<=Math.min(5,room);d+=.6){
      const future=body(c,d)
      if(nearby.some(b=>overlap(future,b))){
        room=d-.6
        break
      }
    }
    c.pace=Math.min(c.speed,c.pace+dt*1.16,Math.sqrt(3.6*room))
    const step=Math.min(room,c.pace*dt)
    if(!step)continue
    const next=body(c,step)
    if(nearby.some(b=>overlap(next,b)))c.pace=0
    else{
      c.travel+=step
      c.odometer+=step
      c.body=next
    }
  }
  cabs.arrive()
}
