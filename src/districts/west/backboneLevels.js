import {stream,ditch} from '../../survey/westStreetSurvey.js'

function span([[x,z,y],[X,Z]],width,bays){
  const length=Math.hypot(x-X,z-Z)
  return {a:(X+x)/2,b:(Z+z)/2,y,c:(x-X)/length,t:(Z-z)/length,length,width,bays}
}
const crossing=span(stream,2.19,5)
const bridges=[crossing,span(ditch,1.98,3)]
export function backboneDeck(a,b){
  if(a<48||a>196||b<2039||b>2181)return null
  for(const p of bridges){
    const x=a-p.a,z=b-p.b
    if(Math.abs(x*p.c-z*p.t)<=p.length/2+.13&&Math.abs(z*p.c+x*p.t)<=p.width/2)return p.y
  }
  return null
}

export {crossing,bridges}
