import {monumentalPlan} from '../architecture/circulation/approach.js'
import {heightAt} from '../landscape/terrain.js'
import {world} from '../survey/southRoads.js'

export const origin=[167.66,-57.6],bearing=.239
const c=Math.cos(bearing),s=Math.sin(bearing)
function level(x,z){
  return heightAt(...world(origin[0]+x*c+z*s,origin[1]-x*s+z*c))
}

// Use the Beaumont footway as datum. The terrain dips under the vestibule.
// The first riser lies between the gate piers and the cross walk is clear
// beyond the top tread. Rise and going estimated from the rustication.
export const front=-3.6,terrace=1.42,gate=21.42
// The court paving butts against the inner face of the retaining
// wall. Its outer face is the back of the Beaumont pavement. A level
// continued through the wall picks up the street at the skew joints.
export const terraceEdge=gate-.837
export const beaumontStair=monumentalPlan({width:8.74,rise:1.87,landing:0,
  flights:[{length:3.85,steps:11}]})
export const head=gate-beaumontStair.run
export const museumDatum=()=>level(0,gate+.16)+.12+beaumontStair.rise-terrace

// The north pavement of Beaumont starts at z=23.0–23.1 across the
// stair. Drain the last strip of flags to that skew edge. Each slab is
// split on the same diagonal as the physical paving in the court.
export const apronWidth=9.2,apronBays=8
export const streetEdge=x=>23.16-.016*x
export function apronLevel(x,z){
  const t=(x/apronWidth+.5)*apronBays,i=Math.min(Math.floor(t),apronBays-1)
  const dx=apronWidth/apronBays,a=i*dx-apronWidth/2,b=a+dx,u=t-i
  const h=museumDatum()+terrace-beaumontStair.rise
  const v=Math.min(u,(z-gate)/(streetEdge(b)-gate))
  const w=(z-gate-v*(streetEdge(b)-gate))/(streetEdge(a)-gate)
  return h*(1-v-w)+v*(level(b,streetEdge(b))+.132)+w*(level(a,streetEdge(a))+.132)
}

// Through passage inside the Taylorian. Its street opening is at grade.
// Tie the rise to both pavement levels even on the tiled terrain.
let stair
export function taylorStair(){
  const rise=museumDatum()+terrace-level(41.13,3.6)-.12
  if(stair?.rise!==rise)stair=monumentalPlan({width:2.68,rise,landing:10.17,
    flights:[{length:4,steps:14}]})
  return stair
}

export function museumFloor(a,b){
  if(a<143||a>211||b< -68||b> -30)return
  const u=a-origin[0],v=b-origin[1],x=u*c-v*s,z=u*s+v*c
  if(x>23.93){
    if(x>41.13||Math.abs(z-3.6)>1.34)return
    const plan=taylorStair()
    return museumDatum()+terrace-plan.rise+(plan.floor(3.6-z,x-(23.93+plan.landing))??0)
  }
  if(x< -23.93||z<front)return
  const climb=beaumontStair.floor(x,z-head)
  if(climb!==null)return museumDatum()+terrace-beaumontStair.rise+climb
  if(z<=terraceEdge)return museumDatum()+terrace
  if(Math.abs(x)<=apronWidth/2&&z>=gate&&z<=streetEdge(x))return apronLevel(x,z)
}
