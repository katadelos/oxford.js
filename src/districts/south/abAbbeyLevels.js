import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'

// The Abbey Mill card posted 21 Jan 1908 shows a shallow masonry arch
// with a solid parapet. Grade from the two EA banks at either end.
const decks=[
  {a:-1038.5,b:9502.5,angle:Math.atan2(5.8,3.1),r:6.6,w:2.17},
  {a:-988.3,b:9473,angle:Math.atan2(7.9,4.7),r:8.1,w:1.24}
]
function level(p,x){
  const bank=k=>heightAt(...world(p.a+k*p.r*Math.cos(p.angle),p.b+k*p.r*Math.sin(p.angle)))+.08
  return (bank(-1)*(p.r-x)+bank(1)*(p.r+x))/(2*p.r)
}
export function abbeyDeck(a,b){
  for(const p of decks){
    const u=a-p.a,v=b-p.b
    if(Math.abs(u)>10||Math.abs(v)>10)continue
    const c=Math.cos(p.angle),s=Math.sin(p.angle),x=c*u+s*v,z=c*v-s*u
    if(Math.abs(z)<=p.w&&Math.abs(x)<=p.r)return Math.max(level(p,x),heightAt(...world(a,b)))
  }
  return null
}

export {decks,level}
