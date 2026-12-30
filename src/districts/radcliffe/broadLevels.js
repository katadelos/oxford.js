// Line of the Schools passage, from the large-scale OS. The passage under
// Hawksmoor's press is on a raised pavement above the level of Broad Street.
const X=558.14,Z=64.3,angle=.246,c=Math.cos(angle),s=Math.sin(angle)
export const broadLevels=[]
const landing=43.38,going=.335,risers=8,halfFlight=6.09,southLip=25.987,southRise=.135
// POX0066153, c.1900–10. The first three treads down pass between
// the plinths. Five continuous treads return around the feet of the order.
const split=3
const tread=i=>broadLevels[0]+(broadLevels[1]-broadLevels[0])*i/risers
const stairWidth=i=>halfFlight+Math.max(0,i-split)*.186
export function broadHeight(x,z,height){
  const u=(x-X)*c-(z-Z)*s,v=(x-X)*s+(z-Z)*c
  if(!broadLevels.length||v<=-landing-going*risers||v>2*going-southLip)return height
  const step=Math.max(0,Math.floor((-landing-v)/going))
  if(Math.abs(u)>(v< -40.42?stairWidth(step):1.38))return height
  return Math.max(height,v> -southLip?broadLevels[0]-southRise*(v>going-southLip?2:1):tread(step))
}

export {X,Z,angle,c,s,landing,going,risers,split,halfFlight,stairWidth,southLip,southRise,tread}
