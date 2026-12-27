// OS 25-inch SP4314 plots 279–86, SP4308 plots 113–17. EA 1 m DTM
// through the surviving cutting. At Eynsham interpolate under the later
// bypass from the adjacent fields and BM 210.0 at the station house.
const hand={a:-7689,b:-7699,angle:.576,base:12.09,start:-395,end:485,tracks:[-1.83,1.83],
  platforms:[[-35,61,-3.57,-10.4],[-35,61,3.57,8.45]]}
const eyn={a:-8004,b:-2340.5,angle:-.018,base:-.52,start:-360,end:290,tracks:[0],
  // The east ramp runs out just short of the Station Road gate.
  platforms:[[-32,34.5,-1.74,-8.5]]}
const clamp=t=>Math.min(1,Math.max(0,t))
export function villageStationDeck(a,b){
  for(const p of [hand,eyn]){
    if(Math.abs(a-p.a)>72||Math.abs(b-p.b)>50)continue
    const c=Math.cos(p.angle),s=Math.sin(p.angle),x=(a-p.a)*c+(b-p.b)*s,z=(b-p.b)*c-(a-p.a)*s
    for(const [start,end,edge,back] of p.platforms){
      if(x>=start-7&&x<=end+7&&(z-edge)*(z-back)<=0)
        return p.base+1.12*clamp(1+Math.min(x-start,end-x,0)/7)
    }
  }
  return null
}

export {hand,eyn,clamp}
