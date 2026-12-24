import {world,angle} from '../../survey/southRoads.js'
import {marketAngle,marketGrid} from '../../survey/marketSurvey.js'
import {flight,upperShops,shopDepth} from './marketPlan.js'

const {base,rise,count,run,width,centre}=flight
const c=Math.cos(angle+marketAngle),s=Math.sin(angle+marketAngle)
const rooms=upperShops.map(({x,z,d,len})=>{
  const [X,Z]=world(...marketGrid(x+2.5*d,z))
  return {X,Z,d,half:len/2,back:shopDepth(x,d)}
})
const [cx,cz]=world(...marketGrid(upperShops[0].x,12))
export const nearMarketRooms=(x,z)=>Math.abs(x-cx)<10&&Math.abs(z-cz)<14

// Ground-floor fittings remain in the ordinary collision index. The
// only transitions between storeys are at the ends of the cut flight.
export function marketLevel(x,z,feet,datum,snap=false){
  const y=feet-datum-base,lip=run/2
  for(const {X,Z,d,half,back} of rooms){
    const u=d*((z-Z)*c-(x-X)*s),v=d*((x-X)*c+(z-Z)*s)
    if(Math.abs(u)>half||v<0||v>back)continue
    const along=lip-u,across=Math.abs(v-centre)
    if(along>=0&&along<run&&across<width/2-.18){
      const step=(1+Math.floor(along*count/run))*rise/count
      return snap||Math.abs(step-y)<.25?datum+base+step:null
    }
    if(y>rise-.25){
      if(Math.abs(u)>half-.34||v<.52||v>back-.76||Math.abs(u)<1.13&&v<.97)return null
      if(across<width/2+.19&&u> -lip&&u<lip+.21)return null
      return datum+base+rise
    }
    if(!snap&&y>.25)return null
    if(across<width/2+.19&&u> -lip-.19&&u<lip)return null
    return
  }
}
