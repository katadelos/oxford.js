// Survey lines run through the masonry. The side points from the wall
// into the retained land, left (+1) or right (-1) looking along the line.
import {gardenBank} from './botanicSurvey.js'
import {summertownCut,quaySide} from './canalBanks.js'
import {canalLevel} from './lockSites.js'
import {level} from '../water/channelLevels.js'

// OS SP49/50, Summertown brick works. Use the hard landing already set
// out from the measured canal width. End before the separate Hayfield
// frontage. The yard width and gravel finish are inferred.
function works(){
  const out=[]
  for(let i=1;i<summertownCut.length;i++){
    const p=summertownCut[i-1],q=summertownCut[i],b=(p[1]+q[1])/2
    if(b> -1510||quaySide(b)!==-1)continue
    const dx=q[0]-p[0],dz=q[1]-p[1],span=Math.hypot(dx,dz)
    for(const [a,b,width] of [p,q]){
      const point=[a+dz*width/(2*span),b-dx*width/(2*span)]
      if(out.length&&a===p[0]&&b===p[1]){
        // The two brick runs lap beneath the same projecting coping.
        const last=out.at(-1)
        last[0]=(last[0]+point[0])/2;last[1]=(last[1]+point[1])/2
      }else out.push(point)
    }
  }
  return out
}
export const brickworks={id:'summertown/brickworks',line:works(),side:1,water:canalLevel,
  thickness:.36,crest:canalLevel+.49,flat:2.4,blend:5.5,finish:'gravel'}
// OS plot 1916 and POX0560742 (1904). The lawn tucks 45 mm inside
// the rear face, below the coping. Flat width and inland fall inferred.
export const gardenWall={id:'botanic/cherwell',line:gardenBank,side:-1,water:level,
  thickness:.59,crest:level+1.38,flat:2.7,blend:5.5,finish:'turf'}
export const retainedBanks=[gardenWall,brickworks]
