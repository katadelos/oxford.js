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
