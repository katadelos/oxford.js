// Line of the Schools passage, from the large-scale OS. The passage under
// Hawksmoor's press is on a raised pavement above the level of Broad Street.
const X=558.14,Z=64.3,angle=.246,c=Math.cos(angle),s=Math.sin(angle)
export const broadLevels=[]
const landing=44.3,going=.39,risers=8,halfFlight=6.09,southLip=25.987,southRise=.135
const tread=i=>broadLevels[0]+(broadLevels[1]-broadLevels[0])*i/risers
export function broadHeight(x,z,height){
  const u=(x-X)*c-(z-Z)*s,v=(x-X)*s+(z-Z)*c
  if(!broadLevels.length||v<=-landing-going*risers||v>going-southLip||Math.abs(u)>(v< -40.4?halfFlight:1.39))return height
  if(v> -southLip)return Math.max(height,broadLevels[0]-southRise)
  if(v< -landing)return Math.max(height,tread(1+Math.floor((-landing-v)/going)))
  return Math.max(height,broadLevels[0])
}

export {X,Z,angle,c,s,landing,going,risers,halfFlight,southLip,southRise,tread}
