import {grid,world} from '../../survey/southRoads.js'
import {heightAt,gradeTerrain} from '../../landscape/terrain.js'

// SP3408, BM 276.9 ft at the road bridge. Infer crown below parapet,
// taper approach banks into the EA surface beyond the mapped hachures.
const turn=1.23,c=Math.cos(turn),s=Math.sin(turn),A=-15917,B=-2359
const top=20.94
export const roadSpan={turn,A,B,top}
const ends=[]
export {ends as duckRoadEnds}
export function crown(x){
  const t=Math.max(0,(Math.abs(x)-7)/66)
  return top+((x<0?ends[0]:ends[1])-top)*t
}
export function duckRoadDeck(a,b){
  if(Math.abs(a-A)>31||Math.abs(b-B)>74)return null
  const x=(a-A)*c+(b-B)*s,z=(b-B)*c-(a-A)*s
  if(Math.abs(x)>73||Math.abs(z)>3.93)return null
  return crown(x)
}
export function gradeDuckRoad(){
  for(const k of [-1,1])ends.push(heightAt(...world(A+73*c*k,B+73*s*k)))
  gradeTerrain(A-49,B-78,A+49,B+78,(X,Z,h)=>{
    const [a,b]=grid(X,Z),x=(a-A)*c+(b-B)*s,z=(b-B)*c-(a-A)*s
    if(Math.abs(x)>73||Math.abs(x)<6)return h
    const mix=Math.min(1,(Math.abs(x)-6)/6,Math.max(0,(14-Math.abs(z))/10))
    return h+mix*Math.max(0,crown(x)-.23-h)
  })
}
