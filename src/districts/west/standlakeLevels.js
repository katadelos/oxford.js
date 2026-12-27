import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {rackWalk} from '../../survey/standlake.js'

// OS 25-inch SP 39 03 and 40 03, Broad Bridges (BM 219.4), Church
// End and the upper mill stream. Decks measured between the dotted
// edges, stone rings and the plank crossing by Lincott conjectural.
// F.B. crossings to the north of Underdown and Cutmill use the
// same graded bearings as the bridges, with handrails on wood piles.
export const crossings=[
  [-11576,2062,-.99,1.59,5.02,4.51],
  [-10541,2211,.28,1.55,4.59,3.42],
  [-11442,2373.71,-.31,5.4,5,4.77],
  [-11160,2898,-.55,4.55,5.2,3.29],
  [-10722,2569,-.65,2.2,7.4,3.56],
  [-10595,3559,.488,5.46,8.2,2.87],
  // Land before the acute turn to Gaunthouse Mill. The longer
  // western approach on the island takes the full 11.2 m run.
  [-10528,3592,.45,5.25,8.4,2.67,6.9]
].map(([a,b,angle,w,r,y,east=11.2])=>({a,b,angle,w,r,y,c:Math.cos(angle),s:Math.sin(angle),
  west:r+11.2,east:r+east}))

export function level({a,b,c,s,r,west,east,y},x){
  if(Math.abs(x)<=r)return y
  const length=x<0?west:east,end=Math.sign(x)*length,t=(Math.abs(x)-r)/(length-r)
  return y+(heightAt(...world(a+end*c,b+end*s))+.048-y)*t
}

function bridgeDeck(u,v){
  if(u< -11598||u> -10501||v<2040||v>3620)return null
  for(const f of crossings){
    const a=u-f.a,b=v-f.b,x=a*f.c+b*f.s,z=b*f.c-a*f.s
    if(x>=-f.west&&x<=f.east&&Math.abs(z)<=f.w/2+.04)return Math.max(level(f,x),heightAt(...world(u,v)))
  }
  return wheelDeck(u,v)
}

export const origin=[-11349.3,2681.3],angle=-.486,c=Math.cos(angle),s=Math.sin(angle)
export const at=(x,z)=>[origin[0]+x*c-z*s,origin[1]+x*s+z*c]
export const height=(x,z)=>heightAt(...world(...at(x,z)))
export const floor=()=>Math.max(3.429,height(7.19,1.37)+.074)
const grade=(x,x0,x1,y0,y1)=>y0+(y1-y0)*(x-x0)/(x1-x0)

// A narrow walk crosses the exit from the wheel pit. Both landing
// levels sample the dry bank. The walling stops at the channel.
function wheelDeck(a,b){
  if(a< -11345||a> -11323||b<2661||b>2685)return null
  const u=a-origin[0],v=b-origin[1],x=u*c+v*s,z=v*c-u*s
  if(x<7.19||x>25.68||z>2.79||z< -5.68)return null
  const y=floor()
  if(z<0)return x>=10.83&&x<17.518?y:null
  if(x<11.39)return grade(x,7.19,11.39,height(7.19,1.37)+.033,y)
  if(x>22.93)return grade(x,22.93,25.68,y,height(25.68,1.37)+.033)
  return y
}

// Small crossing of the mill bypass, OS SP4003 F.B. The sill follows
// the two dry ends. Span, rail form and distance between piles inferred.
export const [,west,east]=rackWalk
const dx=east[0]-west[0],dz=east[1]-west[1],span=Math.hypot(dx,dz)
export const half=span/2,rackCos=dx/span,rackSin=dz/span
// The bypass is below the impounded mill channel. The two DTM
// landings are at 1.19 and 1.56 m. Keep the plank top about .7 m
// above the bypass, with the longer western rise below one in ten.
export const top=1.93
export function rackLevel(x){
  if(Math.abs(x)<=6.3)return top
  const h=heightAt(...world(...(x<0?west:east)))+.034
  return top+(h-top)*(Math.abs(x)-6.3)/(half-6.3)
}
function rackDeck(a,b){
  if(a< -10626||a> -10596||b<3439||b>3453)return null
  const u=a-west[0],v=b-west[1],x=rackCos*u+rackSin*v-half,z=rackCos*v-rackSin*u
  return Math.abs(x)<=half&&Math.abs(z)<1.02?Math.max(rackLevel(x),heightAt(...world(a,b))):null
}

export function standlakeDeck(a,b){
  return bridgeDeck(a,b)??rackDeck(a,b)
}
