// Distances from the saddle. The man at the head walks on the near
// side. The second man can reach the shaft from the opposite side.
const stations={
  lead:[1.09,.82],hold:[1.09,.82],feed:[1.31,.75],brush:[.064,.857],
  tugs:[.183,.956],traces:[-1.656,1.104],girth:[.121,.942],
  reins:[.436,.831],raise:[.34,.861],inspect:[-2.58,1.33],step:[-3.95,.99]
}

const {atan2,sin,cos,hypot,PI,exp,min}=Math
export function stationing(worker,horse,dt){
  const {action,side=-1}=worker
  let [along,across]=stations[action]
  const c=cos(horse.yaw),s=sin(horse.yaw)
  if(horse.ring&&(action==='hold'||action==='lead'||action==='feed')){
    // Clear the end of the manger until the horse has backed away.
    const r=hypot(horse.ring.x-horse.x,horse.ring.z-horse.z)
    across+=(.99-across)*min(1,Math.max(0,(2.18-r)/.58))
  }
  if((action==='step'||action==='raise')&&worker.x!==undefined){
    // The line from the rear climbing irons to the shaft fouls the
    // rim. Walk outside the wheel before coming in behind it.
    const x=(worker.x-horse.x)*c-(worker.z-horse.z)*s+2.91
    const step=action==='step'
    if(step?x>-.92:x<.89){
      const guide=step?x>.93?.92:-.93:x<-.94?-.93:.9
      along=guide-2.91
      across=1.25
    }
  }
  const x=horse.x+c*along+s*across*side,z=horse.z-s*along+c*across*side
  const forward=horse.yaw+PI/2
  const heading=action==='lead'?forward:action==='hold'?forward+side*.88:forward+side*PI/2
  worker.distance??=0
  if(worker.x===undefined){
    worker.x=x;worker.z=z;worker.heading=heading
  }
  const dx=x-worker.x,dz=z-worker.z,range=hypot(dx,dz)
  const step=min(range,(action==='lead'?2.15:1.24)*dt)
  // Follow the horse backwards at the put-to. When changing stations,
  // turn and walk alongside the flank, then face the fastening.
  const backing=action==='lead'&&dx*c-dz*s<0
  const facing=range-step>.115&&action!=='lead'?atan2(dx,dz):heading
  const delta=facing-worker.heading
  worker.heading+=atan2(sin(delta),cos(delta))*(1-exp(-8*dt))
  if(step){
    worker.x+=dx*step/range
    worker.z+=dz*step/range
    worker.distance+=backing?-step:step
  }
  worker.pace=dt?step/dt:0
  const previous=exp(-12*dt)
  worker.moving=(worker.moving??0)*previous+min(1,worker.pace/.49)*(1-previous)
  return worker
}
