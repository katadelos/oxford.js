import {grid,world} from '../../survey/southRoads.js'
import {heightAt,gradeTerrain} from '../../landscape/terrain.js'

const a=-15236.6,b=-3689.8,t=-.956,c=Math.cos(t),s=Math.sin(t)
const sides=[-1,1]
const ends=sides.map(k=>heightAt(...world(a+15*k*c,b+15*k*s)))
export {ends as witneyEnds}

// The 4 m terrain grid interpolates the banks through the road ends.
// Carry the surveyed street levels from beyond the cut to each abutment.
export function gradeBridge(){
  for(const k of sides)ends[Number(k>0)]=heightAt(...world(a+19*k*c,b+19*k*s))
  gradeTerrain(a-23,b-25,a+23,b+25,(u,v,h)=>{
    const [A,B]=grid(u,v)
    const x=(A-a)*c+(B-b)*s,z=(B-b)*c-(A-a)*s,r=Math.abs(x)
    const weight=Math.max(0,Math.min(1,(r-10)*2,(21-r)/3,(12-Math.abs(z))/3))
    return h+weight*(ends[Number(x>0)]-h)
  })
}
// OS SP3510SE, BM 273.7 ft on the parapet. EA SP3510 DSM reads
// about 82 m OD on the crown. Rise and profile estimated for c.1905.
function level(x){
  return 18.10+(ends[Number(x>0)]-18.10)*Math.pow(Math.abs(x)/15,1.6)
}
const kerb=3.92,edge=5.655
// Continue the flagged apron along the same frontage past the mill join.
const frontage=x=>6.77054+(x-5.1478)*.52132/7.98233
export const bridgeSpan={a,b,t,kerb,edge,frontage,level}
export function witneyDeck(A,B){
  const x=(A-a)*c+(B-b)*s,z=(B-b)*c-(A-a)*s
  if(Math.abs(x)>15||z< -edge||z>(x>=5.15?frontage(x):edge))return null
  return level(x)+(Math.abs(z)>kerb?.085:0)
}
