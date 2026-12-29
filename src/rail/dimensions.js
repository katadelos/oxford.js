// Metres from the timetable datum. A motor changes driving ends. The
// tank runs round its coaches, leaving the passenger datum stationary.
export const driverRadius=kind=>kind==='local'?.7874:kind==='motor'?.6096:.70485
export const coachLength=16.8,bogieOffset=5.41
export const coachCount=kind=>kind==='motor'?1:kind==='local'?2:3
const prairie={length:10.668,pivot:4.09},branch={length:8.65,pivot:2.3622}
export const locomotiveDimensions=kind=>kind==='local'?branch:prairie

// Harris, Great Western Coaches from 1890, pp.145–7. Q1 is 59 ft 6 in
// against 70 ft for Q and R. Keep the same end overhang and buffer
// projection. Pivot centres and the offset of the stopping mark inferred.
export const motorOffset=2.76,motorLength=22.32
function motor(half){
  return {half,length:2*(half+.492),pivot:half-2.668,datum:motorOffset}
}
const longMotor=motor(motorLength/2-.492),shortMotor=motor(59.5*.3048/2)
export const motorDimensions=number=>number==='82'?shortMotor:longMotor

export function trainEnds({kind,number},dir){
  if(kind==='motor'){
    const {length,datum}=motorDimensions(number)
    return [length/2+dir*datum,length/2-dir*datum]
  }
  const rake=coachCount(kind)*coachLength
  return [rake/2+locomotiveDimensions(kind).length,rake/2]
}
