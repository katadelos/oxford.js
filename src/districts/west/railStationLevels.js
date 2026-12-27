import * as T from 'three'
import {centre,railLevel} from '../../rail/line.js'
import {rewleyHeight} from './rewleyLevels.js'
import {bookingHeight} from './gwrApproachLevels.js'
import {stairHeight} from './gwrSubwayLevels.js'
import {botleyWalk} from '../../survey/canalSurvey.js'

const angle=Math.atan(.196),along=Math.cos(angle)
const roadAngle=Math.atan(.052),co=Math.cos(roadAngle),si=Math.sin(roadAngle)
const walkLevel=-3.41
const waltonAngle=-.172,waltonTop=-.48
function waltonHeight(u){
  const d=Math.abs(u)-20
  return waltonTop-Math.max(0,d)*(u<0?.093:.046)
}
// OS Jericho sheet, Walton Bridge. Continue the railway approach over
// the next channel to the EA east bank at 61.4 m. The intermediate
// DTM samples follow the bed. The precise deck construction is inferred.
const waltonLanding=81,waltonEast=-2.6
function crossingHeight(u){
  if(u<=44)return waltonHeight(u)
  return T.MathUtils.lerp(waltonHeight(44),waltonEast,(u-44)/(waltonLanding-44))
}
function roadCoordinates(a,b){
  const dx=a-centre(248),dz=b-248
  return [dx*co-dz*si,dx*si+dz*co]
}
const pathLevel=x=>walkLevel+Math.max(0,Math.abs(x)-10)*(x<0?.021:.027)
// Project the actual transition to the Osney walk. A single tangent
// through the western wing puts a parapet across the final two metres.
const footPoints=[roadCoordinates(-580,261.8),roadCoordinates(-559,258.45),
  [-10,6.54],[10,6.54],...botleyWalk.slice(2).map(q=>roadCoordinates(...q))]
function pathCentre(x){
  let i=1
  while(i<footPoints.length-1&&x>footPoints[i][0])i++
  const [a,b]=footPoints[i-1],[A,B]=footPoints[i]
  return b+(B-b)*(x-a)/(A-a)
}
// Invert the rigid station frames. A point on Botley Road or the raised
// footway must stay at street level below the bridge, even on the rail axis.
export function railHeight(a,b,h){
  if(b> -853&&b< -819&&a> -760&&a< -620){
    const x=a+704,z=b+838,c=Math.cos(waltonAngle),t=Math.sin(waltonAngle)
    const u=x*c-z*t
    if(Math.abs(z*c+x*t)<=2.96&&u>=-52&&u<=waltonLanding)return Math.max(h,crossingHeight(u))
  }
  if(a< -610||a> -360||b< -15||b>282)return h
  if(b>229){
    const [x,z]=roadCoordinates(a,b)
    if(Math.abs(x)<=52&&Math.abs(z-pathCentre(x))<1.36){
      const t=Math.max(0,(Math.abs(x)-48)/4)
      return T.MathUtils.lerp(railLevel+pathLevel(x),h,t)
    }
    return h
  }
  const signed=(a-centre(b))*along,u=Math.abs(signed)
  const v=(a-centre(0))*Math.sin(angle)+b*along
  const hall=bookingHeight(signed,v)
  if(hall!=null)return hall
  const step=stairHeight(u,v)
  if(step!=null)return railLevel+step
  if(u>7.15&&u<15.86&&v>=-12&&v<=218){
    const t=Math.min(1,(v+12)/6,(218-v)/6)
    return railLevel+t*(u<7.56?.864:.77)
  }
  if(u<7.15&&v>=-12&&v<=218)return railLevel+.156
  return rewleyHeight(a,b,h)
}

export {angle,along,roadAngle,walkLevel,waltonAngle,waltonTop,waltonLanding,waltonEast,waltonHeight,crossingHeight,roadCoordinates,pathLevel,pathCentre}
