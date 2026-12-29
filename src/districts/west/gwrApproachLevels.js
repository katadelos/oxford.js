import {railLevel} from '../../rail/line.js'
// Planked strip under the brackets in Taunt CC73/636 (POX0089686).
// The four risers and width of boards are deductions from the levels.
const booking=143.5,walkTop=.13,tread=.354,landing=.82,rise=(.77-walkTop)/4
const front=k=>k>0?22.4:19.1
export const shelter={u:39.77,v:149.6,bay:1.12,floor:.1165}
export function bookingHeight(u,v){
  if(u>=shelter.u-.129&&u<=shelter.u+2*shelter.bay&&Math.abs(v-shelter.v)<2*shelter.bay)
    return railLevel+shelter.floor
  const x=Math.abs(u)-front(Math.sign(u)),d=Math.abs(v-booking)
  if(Math.abs(u)<14.55||v<109||v>174||x>2.71)return
  if(d<2.25&&x<landing+3*tread)
    return railLevel+.77-rise*Math.max(0,1+Math.floor((x-landing)/tread))
  if(x>=0)return railLevel+walkTop
}

export {booking,tread,landing,rise,front}
