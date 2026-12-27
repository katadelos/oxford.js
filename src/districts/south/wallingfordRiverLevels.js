import {landingLevel,stairLevel} from './wallingfordLandingLevels.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'

const width=8.2
// OS SU6089/6189, BM 160.0 and 155.9, assumed ~0.9 m above road. HE 1368917 and Taunt POX0119821
// (1890) for the five balustraded river openings. Flood arches as in
// POX0009749, spacing estimated from cutwaters and the toll house.
const stations=[[9956,17014,null],[9984,17024,-16.75],[10040,17043.8,-16.13],
  [10173,17090,-17.38],[10195,17099,null]]
const sections=stations.slice(1).map(([A,B,Y],i)=>{
  const [a,b,y]=stations[i],length=Math.hypot(A-a,B-b)
  return {a,b,c:(A-a)/length,s:(B-b)/length,length,
    level(x){
      const l=y??heightAt(...world(a,b))+.06,r=Y??heightAt(...world(A,B))+.06
      return l+(r-l)*x/length
    }}
})
// OS SU6089SE footbridge at the mouth of Lower Wharf. Span and
// direction from the banks, timber framing and rail sections inferred.
const foot=[9891.48,17545.6,9889.36,17557.2]
const span=Math.hypot(foot[2]-foot[0],foot[3]-foot[1])
const dx=(foot[2]-foot[0])/span,dz=(foot[3]-foot[1])/span
function wharfLevel(t){
  const north=heightAt(...world(foot[0],foot[1]))
  const south=heightAt(...world(foot[2],foot[3]))
  return north+(south-north)*t/span+.045+.67*Math.sin(Math.PI*t/span)
}
export function wallingfordDeck(a,b){
  if(a>9887&&a<9893&&b>17544&&b<17559){
    const u=a-foot[0],v=b-foot[1],t=u*dx+v*dz
    if(t>=0&&t<=span&&Math.abs(v*dx-u*dz)<.92)return wharfLevel(t)
  }
  if(a>=9970&&a<=10017&&b>=16977&&b<=17020){
    const p=sections[0],u=a-p.a,v=b-p.b
    const deck=stairLevel(u*p.c+v*p.s,v*p.c-u*p.s,p.level)??landingLevel(a,b)
    if(deck!==null)return deck
  }
  if(a<9954||a>10197||b<17009||b>17104)return null
  for(const p of sections){
    const u=a-p.a,v=b-p.b,x=u*p.c+v*p.s
    if(x>=-.22&&x<=p.length+.22&&Math.abs(v*p.c-u*p.s)<=width/2)
      return p.level(x)+(Math.abs(v*p.c-u*p.s)>2.51?.078:0)
  }
  return null
}

export {width,sections,foot,span,dx,dz,wharfLevel}
