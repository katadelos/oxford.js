// Overall reductions (crankshaft turns per road wheel turn), from low
// to high. The quoted maximum is a road speed in top on the level.
// Where the model notes only give top, the intermediate and reverse
// reductions are estimates. Shift points, clutch slip and pull are
// driving choices, not period test figures.
export const mph=.44704,kmh=1/3.6

// The driver holds a lower gear for longer under load. Leave a gap
// between the two changes so a steady pedal won't hunt between gears.
export function gearAt({gears,top},speed,gear,throttle=0){
  const limit=top*gears.at(-1)
  while(gear>0&&speed*gears[gear-1]<.51*limit)gear--
  while(gear+1<gears.length&&speed*gears[gear]>(.68+.21*throttle)*limit)gear++
  return gear
}

export function engineRPM({drive,radius},speed,gear,throttle=0){
  const ratio=speed<0?drive.reverse:drive.gears[gear]
  const turns=60/(2*Math.PI*radius)
  const idle=Math.max(310,drive.top*drive.gears.at(-1)*turns*.21)
  return Math.max(idle*(1+.55*throttle),Math.abs(speed)*ratio*turns)
}

export function transmission(spec){
  const {drive}=spec,{top,gears,reverse}=drive
  const high=gears.at(-1)
  let gear=0,shift=0,rpm=engineRPM(spec,0,0)
  function advance(speed,pedal,brake,dt){
    const stopping=brake||speed*pedal<0
    const throttle=stopping?0:Math.abs(pedal)
    const next=gearAt(drive,speed,gear,throttle)
    if(!speed)shift=0
    else if(next!==gear)shift=.26
    gear=next
    const backwards=pedal<0
    const target=stopping?0:pedal*top*(backwards?high/reverse:1)
    // Tractive effort follows the reduction. Allow for road resistance
    // at speed and a moment off the power while the clutch is out.
    const v=Math.abs(speed),ratio=backwards?reverse:gears[gear]
    const pull=Math.min(2.6,(.47+.00094*top*top)*ratio/high)
    const coast=.48+.002*v*v
    const accelerating=Math.abs(target)>v
    let rate=stopping?5.73:coast
    if(accelerating)rate=shift>0?0:pull*(1-.8*(v/top)**2)
    speed+=Math.sign(target-speed)*Math.min(Math.abs(target-speed),dt*rate)
    shift=Math.max(0,shift-dt)
    const running=engineRPM(spec,speed,gear,shift?0:throttle)
    rpm+=(running-rpm)*(1-Math.exp(-8*dt))
    return speed
  }
  return {advance,get gear(){return gear+1},get rpm(){return rpm}}
}
