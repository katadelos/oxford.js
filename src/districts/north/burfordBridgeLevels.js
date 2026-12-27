import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'

// OS SP2512, benchmark 339.8 ft on parapet. Oxon HER MOX7125 and
// Taunt HT00959 catalogue. Four unequal segmental arches and pointed
// cutwaters. Omit the post-war balustrade. Springing and ring sizes
// inferred. EA 1 m DSM gives the crown at 102.86 m OD.
export const bridges=[
  [-25822.4,-6010,-25815.6,-5975,5.51,38.86],
  [-25971.7,-5968,-25971.1,-5951,1.39,37.29],
  [-25785.8,-6007.5,-25784.1,-6020.6,1.56,37.14],
  [-25758.1,-6003.5,-25757.8,-5986.5,1.54,36.98],
  [-25719.6,-6030.1,-25726,-6035.9,1.38,36.98],
  [-25644,-5760.7,-25619,-5770.4,1.77,36.81]
].map(([a,b,A,B,w,top],i)=>{
  const length=Math.hypot(A-a,B-b),half=length/2
  const left=heightAt(...world(a,b))+.059,right=heightAt(...world(A,B))+.059
  // The leat joins the river obliquely at the mill F.B. The stone
  // landings must carry both ends clear of the water at the fork.
  const landing=i===4?1.62:0
  const bank=k=>heightAt(...world((a+A)/2+k*(half+landing)*(A-a)/length,
    (b+B)/2+k*(half+landing)*(B-b)/length))+.059
  const approach=landing&&bank(-1),exit=landing&&bank(1)
  function y(x){
    if(landing&&Math.abs(x)>half){
      const end=x<0?left:right
      return end+((x<0?approach:exit)-end)*(Math.abs(x)-half)/landing
    }
    const t=Math.abs(x)/half
    return top+((x<0?left:right)-top)*(i?Math.max(0,t*2-1):t**1.72)
  }
  return {a:(a+A)/2,b:(b+B)/2,c:(A-a)/length,s:(B-b)/length,half,y,w,landing}
})

export function burfordDeck(a,b){
  if(a< -25974||a> -25616||b< -6038||b> -5757)return null
  for(const p of bridges){
    const u=a-p.a,v=b-p.b,x=u*p.c+v*p.s
    if(Math.abs(x)<=p.half+p.landing&&Math.abs(v*p.c-u*p.s)<=p.w/2)return p.y(x)
  }
  return null
}
