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
  view('Bodleian south staircase',5.91,11.22,180,12,stairBase),
  view('Bodleian north staircase',5.91,-11.22,0,12,stairBase)
]

// Index the very same rectangles used to draw each tread and landing.
// Stair wells are open in plan. A reader can only step one riser at a time.
const steps=[]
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
}
export function libraryFloor(x,z,feet,snap=false){
  if(!nearLibrary(x,z))return
  const a=(x-X)*c-(z-Z)*s,d=(x-X)*s+(z-Z)*c,b=Math.abs(d)
  const tolerance=snap?.78:.24
  if(Math.abs(feet-datum-libraryLevel)<tolerance){
    const arts=a>=-5.06&&a<=.18&&b<13.08
    const hall=a>=-32.1&&a< -6.1&&b<4.54
    const selden=a>=-40.78&&a< -32.96&&b<13.38
    const passage=(a>=-6.1&&a< -5.06&&b<2.27)||(a>=-32.96&&a< -32.1&&b<1.21)
    if((arts||hall||selden||passage)&&clear(a,d))return datum+libraryLevel
  }
  if(a>0||a< -28){
    for(const [l,n,r,m,y] of steps){
      if(a>=l&&a<=r&&d>=n&&d<=m&&Math.abs(feet-y)<tolerance)return y
    }
  }
  if(feet>datum+.49)return null
}
