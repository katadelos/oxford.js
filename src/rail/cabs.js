import {coachFloor} from './coachLayout.js'

// The same footplate dimensions position the crew in the workshop and
// constrain the passenger in the train's moving frame on both clients.
const cabFloor=1.5
function cabFree(x,z){
  if(Math.abs(x)>1.03||z< -3.87||z> -2.4)return false
  if(Math.abs(x)>.49&&z< -3.61)return false // open gate leaves
  if(x<-.47&&z> -3.29)return false // driver
  return x>.794||z< -2.94 // regulator and firebox
}
export const prairieCab={x:.9,z:-3.47,floor:cabFloor,free:cabFree}

export const branchDeck=1.3716
// The fireman can stand beside the boiler or cross behind the driver.
function branchFree(x,z){
  if(Math.abs(x)>.942||z< -2.726||z> -1.669)return false
  if(x<-.48&&z> -2.46||Math.abs(x)>.53&&z< -2.618)return false
  return x>.736||z< -2.148
}

export const branchCab={x:.839,z:-2.418,floor:branchDeck+.03,free:branchFree}

export function motorCab(sign,{half,pivot}){
  const power=sign===1
  function free(x,z){
    if(Math.abs(x)>1.042||z>-.507)return false
    if(!power)return z>-.773
    if(z< -4.38||z< -3.651&&x>-.246)return false
    return Math.hypot(x,z+half-pivot)>.92
  }
  return {x:power?-.75:.604,z:power?-1.067:-.611,floor:coachFloor,free}
}
