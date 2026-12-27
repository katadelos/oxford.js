import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'

const a=-2726,b=-9444,turn=.72,c=Math.cos(turn),s=Math.sin(turn)
const top=1.23,ends=[top,top]
function level(x){
  return top+(ends[Number(x>0)]-top)*Math.max(0,Math.abs(x)-3.2)/6
}

export function thruppDeck(A,B){
  if(Math.abs(A+2979)<24&&Math.abs(B+8917)<13){
    const x=(A+2979)*east-(B+8917)*north,z=(B+8917)*east+(A+2979)*north
    if(Math.abs(x)<=approach&&Math.abs(z)<=1.42)return Math.max(archLevel(x),heightAt(...world(A,B)))
  }
  if(Math.abs(A-a)>10||Math.abs(B-b)>10)return null
  const x=(A-a)*c+(B-b)*s,z=(B-b)*c-(A-a)*s
  if(Math.abs(x)>9.2||Math.abs(z)>1.65)return null
  return Math.max(level(x),heightAt(...world(A,B)))
}

const angle=.45,east=Math.cos(angle),north=Math.sin(angle)
const banks=[0,0],approach=23
export {banks as sparrowgapBanks,ends as thruppEnds}
function archLevel(x){
  // Ease the crest and the foot of the ramp into the towpath grade.
  const t=Math.abs(x)/approach
  return 3.52+(banks[Number(x>0)]-3.52)*t*t*(3-2*t)
}

export {a,b,turn,top,ends,level,angle,banks,approach,archLevel}
