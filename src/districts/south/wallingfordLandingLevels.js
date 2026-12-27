import {wallingfordPool} from '../../survey/wallingfordRiver.js'

// OS SU6089SE Landing Stage. Taunt POX0119819, POX0119827 and
// POX0064365 (1903): bridge stair, upper stone quay, central steps,
// low piled stages and boat slip. Deck widths, levels and skiffs
// estimated. The modern curved stairs and restaurant are much later.
const bearing=Math.atan2(-40,29),c=Math.cos(bearing),s=Math.sin(bearing)
const quay=-18.42,stage=wallingfordPool+.46
const steps=15,tread=.31,slip=9.7,edge=1.7
const platforms=[
  [1,24,edge+steps*tread,edge+steps*tread+2.2],
  [1,10,edge+.56,edge+steps*tread],
  [19,24,edge+.56,edge+steps*tread],
  [22,24,edge+steps*tread+2.2,edge+slip+2],
  [24,36,edge+slip,edge+slip+2],
  [32,36,edge+.56,edge+slip]
]
function down(y,Y,t,n){
  return y+(Y-y)*Math.min(n,1+Math.floor(t*n))/(n+1)
}
export function landingLevel(a,b){
  const u=a-9981,v=b-17013,x=u*c+v*s,z=v*c-u*s
  if(x>=-1.8&&x<=36&&z>=-7.6&&z<=edge)return quay
  if(x>=12&&x<=15&&z>=edge&&z<=edge+steps*tread)
    return down(quay,stage,(z-edge)/(steps*tread),steps)
  if(x>=25&&x<=31&&z>=edge&&z<=edge+slip)return quay+(stage-quay)*(z-edge)/slip
  for(const [l,r,back,front] of platforms)if(x>=l&&x<=r&&z>=back&&z<=front)return stage
  return null
}

// Measured along the west abutment from the foot of High Street.
export const stair=[22.1,24.9]
export function stairLevel(x,z,level){
  if(x>=stair[0]&&x<=stair[1]&&z<=-4.1&&z>=-9.55)
    return down(level(23.5)+.08,quay,(-z-4.1)/5.45,13)
  return null
}

export {bearing,quay,stage,steps,tread,slip,edge,platforms,down}
