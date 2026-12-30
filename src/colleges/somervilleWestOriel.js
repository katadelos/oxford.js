import {face,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {costs} from '../core/inspection.js'

const dress=material('ashlar','#cdb996'),stone=reliefColour(dress)
const brick=material('brick','#985441'),paint=material('paint','#e1d3b8')
const lead=material('lead','#736c62')

// June 1918 Somerville Section album, no. 11, and the surviving pair on
// Walton Street. The first beds project much less than the sill. Carry the
// front and side arrises down to the narrow foot on successive setbacks.
// The depth of the hollow and 6 mm drip in the top bed are choices.
export function apron(sill){
  const stations=[
    [[-.54,.19,.055],[-.509,.19,.055]],
    [[-.495,.26,.15],[-.488,.28,.18]],
    [[-.477,.28,.18]], [[-.465,.32,.22]],
    [[-.43,.41,.34],[-.399,.49,.42],[-.38,.565,.55]],
    [[-.36,.565,.55]], [[-.356,.55,.53],[-.348,.55,.53]],
    [[-.329,.64,.63],[-.318,.694,.676],[-.311,.747,.739]],
    [[-.297,.747,.739]], [[-.297,.785,.77]],
    [[-.27,.79,.779],[-.243,.81,.804],[-.221,.847,.87],[-.213,.913,.935]],
    [[-.184,.913,.935]], [[-.184,1.003,1.018]], [[-.178,1.008,1.021]],
    [[-.178,1.016,1.027],[-.184,1.02,1.03]], [[-.184,1.047,1.061]],
    [[-.177,1.053,1.071],[-.149,1.053,1.071]], [[-.14,1.046,1.059]],
    [[-.128,1,1]], [[-.11,1,1]]]
  return {strips:stations.map(strip=>strip.map(([y,w,d])=>[sill+y,w,d]))}
}

// The shallow segment over each sash is set into the head itself.
// Keep the recessed piece dark. Its material is unclear in the view.
function lintel(p,x,y,width,h,span,recess){
  const trace=stoneTrace(mouldings(p,640))
  const opening=(w,b,t)=>{
    const arch=Array.from({length:13},(_,i)=>{
      const u=i/6-1
      return [x+w*u,y+t-.056*u*u]
    })
    return [[x-w,y+b],...arch,[x+w,y+b]]
  }
  const a=span/2,w=width/2-.018
  const face=[[-a,y],[-a,y+h],[a,y+h],[a,y]]
  const outer=opening(w,.012,.107),inner=opening(w-.013,.021,.094)
  trace.plane(stone,0,face,[outer])
  trace.bevel(stone,outer,0,inner,-.014)
  trace.bevel(stone,inner,-.014,inner,-recess)
  trace.plane(reliefColour('#594d40','wood'),-recess,inner)
}

// Walton Street, March 2026, checked against the paired late phase of
// NHLE 1369711. Each gable carries a single light on each of three faces
// at both levels, brick between tiers and a shallow metal cap. Sash
// subdivision, rebate and covers are inferred from the surviving work.
export function waltonOriel(f,x,id='oriel'){
  const g=face(costs?costs.part(f,id):f,x,0)
  const roof={y:9.63,out:.075,ridge:[[-.22,9.84,0],[.22,9.84,0]],
    colour:lead,lining:'#594839',hip:{width:.034,material:lead}}
  const tiers=[{y:5.31,height:1.98},{y:8.54,height:1.74,
    apron:{base:6.422,top:7.56,wall:brick}}]
  f.bay({id,x,width:2.18,projection:.725,frontWidth:.87,
    lights:1,columns:2,returnColumns:2,rows:4,tiers,
    head:{height:.122,recess:.052,draw:lintel},
    base:4.21,top:9.572,surround:dress,trim:paint,support:apron(4.32),roof,
    compose(bay){
      for(const y of [6.474,7.502])
        bay.band(y,brick,[[0,-.036],[.032,-.036],[.039,-.028],[.039,.012],[0,.036]])
      bay.band(9.57,dress,profile(0,-.04).ovolo(.049,.023).fillet(.014)
        .projection(.019).fillet(.023).projection(-.068).points)
      bay.band(9.624,lead,[[.068,-.048],[.078,-.048],[.082,-.044],[.082,.006],[.053,.013]])
      // Only the lower tier has the projecting stone across its
      // meeting rails. The upper sash has the plain timber check.
      const bar=profile(-.048,-.036).projection(.106).drip(.012,.005)
        .line(.004,.004).fillet(.042).weather(.096,.029).projection(-.026).points
      for(const {plane,width} of bay.facets){
        const a=width/2-.093
        course(plane,stone,[[-a,tiers[0].y,0],[a,tiers[0].y,0]],bar)
      }
    }})
  for(const k of sides)for(const {y,height} of tiers){
    for(const t of [-1,0,1]){
      const w=t===1?.34:.232
      g.box(k*(1.09+w/2-.027),y+t*height/2,.006,w,t===1?.28:.144,.077,dress)
    }
  }
  for(const [y,w] of [[9.81,1.68],[10.05,.57]])g.box(0,y,.014,w,.234,.086,dress)
}
