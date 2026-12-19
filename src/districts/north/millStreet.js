import {run,face,door,shell,stack,pitch,opening,sides,pi,slate,trim,brick,iron} from '../central/highSouthStone.js'
import {facade} from '../../core/facade.js'
import {framedSash} from '../../core/sash.js'
import {path,gravel} from '../../landscape/cover.js'

const ash='#bfad8c',wash='#ddd9c9',tile='#857667',oak='#4d3d31',pine='#27433d'

// WODC, Witney & Cogges appraisal (2013), §1.6.15 fig.18, looking
// east along the south side. SP3510SE divisions and outshuts. Model
// this end of the street c.1913. The precise building date and the
// treatment of the narrow central break are uncertain.
function millRow(){
  const f=run(-15289.81,-3681.49,-15349.35,-3699.75)
  const back=shell(f,8.42,5.47,3.17,ash,tile)
  const upper=face(f,0,.16)
  upper.cut=facade(upper,f.w,5.47,2.72,wash)
  f.box(0,2.72,.109,f.w,.14,.22,oak)
  // Single casement above the wide ground-floor lights. Red-brick
  // flues rise in pairs. Keep the gutter and fascia continuous.
  const divisions=[0,6.52,13.63,18.79,24.74,29.87,35.42,40.77,45.6,50.26,54.42,58.26,f.w]
  for(let i=0;i<divisions.length-1;i++){
    const w=divisions[i+1]-divisions[i],x=(divisions[i]+w/2)-f.w/2,k=i%2?1:-1
    const u=x+k*w*.246,v=x-k*w*.172
    door(f,u,.91,2.17,i%3?pine:'#71382b')
    opening(f,v,1.46,Math.min(2.05,w*.46),1.48,4,3,trim)
    const bay=face(upper,v,0)
    opening(bay,0,4.13,1.18,1.31,3,2,trim)
    for(const j of sides)bay.beam(j*.36,3.11,-.14,j*.36,3.44,.21,.079,oak)
    opening(back,-v,4,1.08,1.34,2,2)
    if(i%2===0){
      stack(f,x+w/2,8.23,-4.21,4,brick)
      f.cyl(x-w/2+.09,2.64,.193,.067,.067,5.59,iron,7)
    }
    const lean=face(back,-u,2.52)
    lean.w=w*.46
    shell(lean,2.52,2.54,.97,ash,slate)
    door(lean,0,.83,2.09,oak)
  }
  for(const k of sides){
    const bay=face(f,k*2.41+1.46,.362)
    bay.box(0,4.1,-.103,4.76,2.83,.31,'#77624a')
    pitch(face(bay,0,-1.75,pi/2),0,5.43,0,3.79,4.86,2.13,tile,oak)
    opening(bay,0,4.12,2.42,1.43,4,3,trim)
    for(const j of sides)bay.box(j*2.18,4.12,.027,.11,2.78,.13,oak)
  }
  path([f.point(-f.w/2,-11.93),f.point(f.w/2,-11.93)],1.39,gravel)
}

// Riverside House and Cottage, 1–4 Mill Street. NHLE 1213529,
// SP35735 10197. Early 20th-century restoration. Six-window stucco
// front, paired sashes and two overlit doors, the right with Tuscan
// pilasters. Exact positions, knockers and rear-wing fittings inferred.
function riverside(){
  const f=run(-15291.52,-3693.58,-15263.73,-3687.11)
  const rear=shell(f,6.14,6.08,2.82,ash,tile)
  const stucco=face(f,0,.16)
  stucco.cut=facade(stucco,f.w,6.08,-.44,wash)
  f.box(0,5.92,.096,f.w+.17,.23,.33,trim)
  const glass='#3e4849'
  for(const x of [-11.51,-7.33,-3.02,1.91,6.42,11.16]){
    const paired=Math.abs(x)<4
    for(const y of [1.64,4.48]){
      if(y<2&&(x===-7.33||x===6.42))continue
      for(const u of paired?[-.61,.61]:[0]){
        const w=paired?.99:1.37
        const reveal=stucco.cut(x+u,y,w,1.76)
        framedSash(stucco.box,x+u,y,0,w,1.76,glass,trim,trim,paired?2:3,2,1,reveal)
      }
    }
    opening(rear,-x,4.47,1.32,1.5,3,1)
  }
  for(const x of [-7.33,6.42]){
    const entry=face(stucco,x,0)
    door(entry,0,1.28,2.16,x>0?pine:oak)
    opening(entry,0,2.55,1.29,.47,3,0)
    entry.box(0,2.99,.123,2.14,.18,.47,trim)
    if(x>0){
      for(const k of sides){
        entry.box(k*.86,1.36,.13,.235,2.94,.23,trim)
        for(const y of [.24,2.74])entry.box(k*.86,y,.16,.36,.17,.32,trim)
      }
      for(let i=-6;i<=6;i++)entry.box(i*.153,2.861,.295,.077,.12,.128,trim)
    }
    entry.ball(0,1.51,.242,.099,.121,.053,'#ae9359')
  }
  for(const x of [-13.45,-3.79,5.24,13.39]){
    f.box(x,8.41,-3.07,1.28,2.31,.82,ash)
    f.box(x,9.39,-3.07,1.48,.19,1.07,trim)
    for(const k of sides)f.box(x+k*.33,9.93,-3.07,.44,1.03,.44,brick,pi/4)
  }
  const wing=face(rear,-9.86,14.12)
  wing.w=7.92
  shell(wing,14.12,5.66,2.64,ash,tile)
  // Deepen the footing on the side of the river.
  wing.box(0,-1.86,-3.36,wing.w,1.12,6.77,ash)
  const flank=face(wing,-3.96,-7.06,-pi/2)
  for(const x of [-4.62,0,4.62]){
    pitch(face(flank,x,-1.94,pi/2),0,5.65,0,4.09,4.45,2.11,tile,ash)
    for(const y of [1.61,4.19])opening(flank,x,y,2.12,1.63,4,2,trim)
  }
  for(const y of [1.64,4.22])opening(wing,0,y,1.91,1.54,3,2,trim)
  stack(wing,0,7.72,-.58,3,ash)
}

export function lowerMillStreet(){
  millRow()
  riverside()
}
