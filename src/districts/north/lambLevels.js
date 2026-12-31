import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'
import {passageSections} from './lambPassagePlan.js'

export const rise=.15,paving=.044,covered=6.12,jamb=1.20,end=4.43
export const tap=5.43,porch=9.06,stepOut=.251
const width=Math.hypot(.9,9.35),centre=world(208.42,-281.125)
const c=.9/width,s=9.35/width
export const lambThresholds=[['door',tap,1.25,2.21],['porch',porch,1.21,2.06]].map(([id,d,width,height])=>({
  id,d,width,height,kind:'st-giles/east/12/lane/'+id,normal:[c,s],
  at:[208.42+c*jamb+s*d,-281.125+s*jamb-c*d],level:()=>heightAt(...centre)+rise
}))
const boundary=[...passageSections.map(p=>p[0]),...passageSections.map(p=>p[1]).reverse()]

function inLane(a,b){
  let inside=false
  for(let i=0,j=boundary.length-1;i<boundary.length;j=i++){
    const [x,y]=boundary[i],[u,v]=boundary[j]
    if((b<y)!==(b<v)&&a<x+(u-x)*(b-y)/(v-y))inside=!inside
  }
  return inside
}

// Resolve the east edge of the St Giles flags into the inn frame.
// The last full course diverges north of the coachway. Only the
// northern end needs cut stones between that course and the wall.
export const apronEnd=-.07
export const flagEdge=x=>.675-.145*x
export const apronTop=.111
export function coachRise(d,x){
  if(d<0)return .086+.034*d/flagEdge(x)
  return paving+(.086-paving)*Math.min(1,Math.max(0,1-d/.85))
}

export function lambFloor(a,b){
  if(a<206||a>264||b< -289||b> -274)return
  const e=a-208.42,n=b+281.125
  const x=(.9*e+9.35*n)/width,d=(9.35*e-.9*n)/width
  if(d<0&&-d<=flagEdge(x)){
    if(x>=-width/2&&x<=apronEnd)return heightAt(...world(a,b))+apronTop
    if(x>=jamb&&x<=end)return heightAt(...world(a,b))+coachRise(d,x)
  }
  if(d>=0&&d<=10.15&&x>=-width/2){
    if(x<=jamb||x<=jamb+stepOut&&(Math.abs(d-tap)<=.625||Math.abs(d-porch)<=.605))
      return heightAt(...centre)+rise
    if(d<=covered&&x<=end)return heightAt(...world(a,b))+coachRise(d,x)
  }
  if(d>10.15&&d<=18.55&&x>=-4.30&&x<=.34)return heightAt(...centre)+rise
  if(inLane(a,b))return heightAt(...world(a,b))+paving
}
