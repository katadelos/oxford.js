import {world,angle} from '../survey/southRoads.js'
import {schoolsPoint,schoolsAngle} from '../survey/radcliffeSurvey.js'

// Local metres east and south of the Proscholium axis, as in divinitySchool.js.
// The gallery decks and both sets of well stairs overlap the ground plan.
export const libraryLevel=8, galleryLevel=3.22, stairBase=-.16
const datum=.46,[X,Z]=world(...schoolsPoint(0,-25.25))
const yaw=schoolsAngle-angle,c=Math.cos(yaw),s=Math.sin(yaw)
const view=(name,x,z,h,p,y=libraryLevel)=>[name,X+c*x+s*z,Z+c*z-s*x,h-yaw*180/Math.PI,datum+y,p]
export const libraryViews=[
  view('Duke Humfrey’s Library',-28.48,0,90,11),
  view('Duke Humfrey’s reading stalls',-16.54,0,127,4),
  view('Duke Humfrey’s ceiling',-19.1,0,90,69),
  view('Arts End reading room',-2.26,10.08,0,15),
  view('Selden End stairs',-30.365,2.05,270,39),
  view('Selden End',-35.42,-1.1,212,13),
  view('Selden End gallery',-33.97,10.91,335,-13,libraryLevel+galleryLevel),
  view('Bodleian south staircase',6.14,11.63,266,10,stairBase),
  view('Bodleian north staircase',6.14,-11.63,274,10,0)
]

// Index the very same rectangles used to draw each tread and landing.
// Stair wells are open in plan. A reader can only step one riser at a time.
const steps=[],cells=new Map()
export {steps as librarySteps}
export function deck(x,z,u,v,y){
  steps.push([Math.min(x,u),Math.min(z,v),Math.max(x,u),Math.max(z,v),y+datum])
}
export function nearLibrary(x,z){
  return x>X-43&&x<X+9&&Math.abs(z-Z)<17
}
let clear
export let libraryBlocks
export function libraryAisles(workshop){
  clear=workshop.free
  libraryBlocks=workshop.blocks
  // Built here on both the live and compiled paths. A reader walking down
  // the centre aisle never needs to test either tower or the end galleries.
  cells.clear()
  for(const step of steps){
    const [l,n,r,m]=step
    for(let i=Math.floor(l);i<=r;i++)for(let j=Math.floor(n);j<=m;j++){
      const key=i*64+j
      if(!cells.has(key))cells.set(key,[])
      cells.get(key).push(step)
    }
  }
}
export function libraryFloor(x,z,feet,snap=false){
  if(!nearLibrary(x,z))return
  const a=(x-X)*c-(z-Z)*s,d=(x-X)*s+(z-Z)*c,b=Math.abs(d)
  const tolerance=snap?.78:.24
  if(Math.abs(feet-datum-libraryLevel)<tolerance){
    const arts=a>=-4.81&&a<=.14&&b<13.08
    const hall=a>=-32.1&&a< -6.1&&b<4.54
    const selden=a>=-40.78&&a< -32.96&&b<13.38
    const passage=(a>=-6.1&&a< -4.81&&b<2.27)||(a>=-32.96&&a< -32.1&&b<1.21)
    if((arts||hall||selden||passage)&&clear(a,d))return datum+libraryLevel
  }
  const nearby=cells.get(Math.floor(a)*64+Math.floor(d))
  if(nearby){
    for(const [l,n,r,m,y] of nearby){
      if(a>=l&&a<=r&&d>=n&&d<=m&&Math.abs(feet-y)<tolerance)return y
    }
  }
  if(feet>datum+.49)return null
}
