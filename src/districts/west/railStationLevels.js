import {rampFraction} from '../../survey/bridgeGrade.js'
import {centre,railLevel} from '../../rail/line.js'
import {rewleyHeight} from './rewleyLevels.js'
import {bookingHeight} from './gwrApproachLevels.js'
import {stairHeight} from './gwrSubwayLevels.js'
import {botleyWalk} from '../../survey/canalSurvey.js'

const angle=Math.atan(.196),along=Math.cos(angle)
const roadAngle=Math.atan(.052),co=Math.cos(roadAngle),si=Math.sin(roadAngle)
const walkLevel=-3.41
const waltonAngle=-.172,waltonTop=-.48
// Walton Well Road, OS Jericho. Keep the high railway deck and ease
// the two falls over different lengths, past the end of the brick arches
// on the east, where the road continues over Castle Mill Stream.
const waltonLanding=81,waltonEast=-2.6
function crossingHeight(u){
  const t=(Math.abs(u)-16)/(u<0?36:waltonLanding-16)
  return waltonTop+((u<0?-3.54:waltonEast)-waltonTop)*rampFraction(t,.13)
}
export function waltonDeck(a,b){
  const x=a+704,z=b+838,c=Math.cos(waltonAngle),t=Math.sin(waltonAngle)
  const u=x*c-z*t
  if(Math.abs(z*c+x*t)<=3&&u>=-52&&u<=waltonLanding)return crossingHeight(u)
}

// Osney 25-inch inset, F.B. across the goods lines, inline flight at
// the end of Osney Lane. Infer the east stair on the same axis. Retain
// the 7.835 m deck above the lane, rising from two different street beds.
export const osneyStair={a:-472.5,b:467,angle:.17,head:17.75,pitch:.26,count:41,top:1.715}
export function osneyHeight(x){
  const {head,pitch,count,top}=osneyStair
  const i=Math.max(0,Math.ceil((Math.abs(x)-head)/pitch))
  return top+((x<0?-6.41:-6.04)-top)*i/(count+1)
}
export function osneyFootbridge(a,b){
  const {angle,head,pitch,count}=osneyStair
  const x=a-osneyStair.a,z=b-osneyStair.b,c=Math.cos(angle),t=Math.sin(angle),u=x*c-z*t
  if(Math.abs(u)<=head+pitch*count&&Math.abs(x*t+z*c)<=1.12)return osneyHeight(u)
}

// The timber way on the Port Meadow side of Aristotle Lane. Carry the
// two banks separately to the last board, 4 m DTM heights in scene metres.
export const meadow={a:-759.8,b:-1339.9,angle:.19,top:-.065}
export function meadowHeight(x){
  const t=(Math.abs(x)-22.5)/56
  return meadow.top+((x<0?-6.08:-5.10)-meadow.top)*rampFraction(t)
}
export function meadowDeck(a,b){
  const x=a-meadow.a,z=b-meadow.b,c=Math.cos(meadow.angle),s=Math.sin(meadow.angle)
  const u=x*c-z*s
  if(Math.abs(u)<=78.5&&Math.abs(x*s+z*c)<=1.42)return meadowHeight(u)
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
  if(a< -610||a> -360||b< -15||b>282)return h
  if(b>229){
    const [x,z]=roadCoordinates(a,b)
    if(Math.abs(x)<=52&&Math.abs(z-pathCentre(x))<1.36){
      const t=Math.max(0,(Math.abs(x)-48)/4)
      return (railLevel+pathLevel(x))*(1-t)+h*t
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

export {angle,along,roadAngle,walkLevel,waltonAngle,waltonTop,waltonLanding,crossingHeight,roadCoordinates,pathLevel,pathCentre}
