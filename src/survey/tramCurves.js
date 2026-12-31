import {cubicPath} from '../architecture/geometry/curves.js'
import {cowley} from './plainSurvey.js'
import {lowerWalton,northRoads} from './castleSurvey.js'

const distance=([x,z],[X,Z])=>Math.hypot(X-x,Z-z)
const towards=([x,z],[X,Z],t)=>[x+t*(X-x),z+t*(Z-z)]

// The two straight surveys at Carfax end several metres apart.
// Keep a tangent through the diamond, easing the approach to the bank
// and the turn under the tower. See Taunt POX0103584 (1907) and
// POX0066232. The exact tongue and crossing stations are conjectural.
export function easements(line){
  const path=[line[0]]
  for(let i=1;i<line.length-1;i++){
    const a=line[i-1],b=line[i],c=line[i+1]
    const l=distance(a,b),r=distance(b,c),cut=Math.min(.46*l,.46*r,7)
    const p=towards(b,a,cut/l),q=towards(b,c,cut/r)
    path.push(...cubicPath(p,[[towards(p,b,2/3),towards(q,b,2/3),q]],.0015))
  }
  path.push(line.at(-1))
  return path
}

// Kingston Road branch via Beaumont (Oxford History, Kingston Road).
// Taunt POX0101274, POX0101219, POX0104064 show the curved turn,
// single road and central strip of pitching. The lengths of the two
// bends are inferred. Join the existing Walton and Cornmarket rails
// on the straight, with the same four-foot gauge through each turn.
export function beaumontTrack(){
  const west=lowerWalton[0].slice(1).reverse(),middle=northRoads[13][0].slice(1,-1)
  const east=northRoads[14][0].slice(0,-1).reverse()
  const curve=(a,b,c,d)=>cubicPath(a,[[b,c,d]],.0015).slice(1)
  return [...easements(west),
    ...curve(west.at(-1),[-45.63,-11.12],[-42.84,-6.54],middle[0]),
    ...easements(middle).slice(1),
    ...curve(middle.at(-1),[217.18,-38.73],[222.23,-36.08],east[0]),
    ...easements(east).slice(1)]
}

// The two rails bend twice between the bridge and the Cape (POX0066453,
// 1897). Keep the pitching normal to the rails through the open square.
const yard=cowley[0].findIndex(([x,z])=>x===1362.65&&z===589.6)
export const plainTrack=easements(cowley[0].slice(0,yard+1))
export const cowleyTrack=[...plainTrack,...cowley[0].slice(yard+1)]
