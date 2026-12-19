import {run,pitch,stack,opening,door,oak,iron,sides} from '../central/highSouthStone.js'
import {placed} from '../../core/placement.js'
import {lowerPool} from '../../survey/godstow.js'
import {range,barn,rubble,stoneSlate,tile} from './wolvercotHouses.js'

// OS 25-inch Berkshire, Wytham Mill detail inset, Wytham Mill (Corn), BM 197.3
// and plot 25. Interpret the stepped range as mill and dwelling, the
// long shaded rectangle and two smaller ones as yard buildings. Heights,
// fabric, doors and loft loading gear are conjectural.
export function wythamMill(){
  const f=range(-3365,-2941,-3351,-2956,6,6.2,2.5,rubble,stoneSlate)
  door(f,-6.9,1.08,2.14,oak)
  for(const x of [-7,-3.6,0,7.1]){
    if(x!==-7)opening(f,x,1.5,1.26,1.39,2,1)
    opening(f,x,4.55,1.19,1.26,2,1)
  }
  for(const y of [1.21,4.46]){
    for(const k of sides){
      f.box(3.55+k*.49,y,.05,.966,2.43,.105,oak)
      for(const dy of [-.81,.81])f.box(3.55+k*.6,y+dy,.115,.7,.072,.05,iron)
    }
    f.box(3.55,y+1.24,.09,2.36,.18,.21,oak)
  }
  f.box(3.55,5.91,.88,.19,.2,1.94,oak)
  f.beam(3.55,5.92,1.6,3.55,5.53,1.6,.046,iron)
  // Return towards the lane. Leave the junction with the mill blind.
  const wing=range(-3367.1,-2947.4,-3359.6,-2955.45,5.45,4.85,2.16,rubble,stoneSlate)
  door(wing.back,.65,.96,2.05,oak)
  for(const x of [-3.6,3.5]){
    opening(wing.back,x,1.32,1.24,1.19,2,1)
    opening(wing.back,x,3.69,1.12,1.03,2,1)
  }
  stack(wing,4.51,6.9,-2.72,2,rubble)
  for(const y of [1.53,4.52])opening(f.back,-7.12,y,1.18,1.31,2,1)

  barn(-3365,-2969,-3357,-2962,4.6)
  barn(-3369,-2926.75,-3346.25,-2912.25,6.6,3.84,stoneSlate)
  barn(-3371,-2920,-3378,-2913,3.25,2.45)
  barn(-3358,-2910,-3364,-2903,3.7,2.7)

  // The mapped shed ends at the leat. Extend its framing over the
  // simplified bend to carry the east sill clear of the water.
  // The run centres sit over the bed. Set the timberwork from the
  // water level, independent of the terrain cut through the channel.
  const span=run(-3343,-2959,-3324,-2955)
  const s=placed(span,0,0,0,lowerPool+1.13-span.height)
  s.w=span.w
  s.footprint(0,-2.8,s.w,5.6)
  for(const k of sides){
    const x=k*(s.w/2-.4),z=-2.8+k*2.5
    for(const end of [-.3,-5.3]){
      s.box(x,-.64,end,.44,4.26,.44,oak)
      s.obstacle(x,end,.44,.44)
      s.beam(x,.21,end,x-k*1.35,1.24,end,.23,oak)
    }
    s.box(0,1.31,z,s.w,.48,.37,oak)
    for(const post of [-9.1,-4.6,0,4.6,9.1])s.box(post,2.73,z+k*.3,.17,2.51,.16,oak)
  }
  s.box(0,2.73,-2.8,s.w,2.51,5.6,'#76634e')
  pitch(s,0,3.98,-2.8,s.w,5.6,2.13,tile,oak)
  for(const x of [-6.85,-2.3,2.3,6.85])opening(s,x,2.84,.86,.93,2,1,oak)

  // Sluice mark downstream on the inset. The board lift and its
  // timber framing are inferred. Align across the modelled race.
  const sill=run(-3326.8,-2937.8,-3317.8,-2942.2)
  const gate=placed(sill,0,0,0,lowerPool-sill.height)
  gate.obstacle(0,0,8.75,.34)
  for(const k of sides){
    gate.box(k*4.2,.12,0,.32,4.45,.34,oak)
    gate.box(k*2.6,1.06,0,.087,2.76,.11,iron)
    gate.box(k*2.6,2.43,0,.58,.08,.09,iron)
    gate.box(k*2.6,.18,.11,.19,1.56,.07,iron)
  }
  gate.box(0,2.06,0,9,.28,.38,oak)
  for(let i=0;i<6;i++)gate.box(0,.49-i*.246,0,8.1,.232,.16,'#675441')
}
