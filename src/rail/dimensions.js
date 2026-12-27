// Distances from the timetable datum to the running gear and buffers.
// A motor changes driving ends. The tank runs round its coaches instead.
export const coachLength=16.8,bogieOffset=5.41
export const engineLength=10.668,enginePivot=4.09 // 31 ft 6 in frames and two 21 in buffers
export const motorOffset=2.76,motorLength=22.32,motorPivot=8
export const coachCount=kind=>kind==='motor'?1:kind==='local'?2:3

export function trainEnds(kind,dir){
  if(kind==='motor')return [motorLength/2+dir*motorOffset,motorLength/2-dir*motorOffset]
  const rake=coachCount(kind)*coachLength
  return [rake/2+engineLength,rake/2]
}
