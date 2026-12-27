import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {burfordLevel} from '../../survey/burfordRiver.js'

// Minster Lovell Bridge, NHLE 1300869 and OS BM 295.5. The three
// arches carry the main river. The fourth spans the mill leat to the
// north. EA SP3111 surface heights suggest a gentle fall to the north.
// Arch spacing, intrados levels and joints estimated. The two timber
// footbridges east of the Hall follow the F.B. marks in 132 and 134.
export const spans=[
  [-19195.5,-4619,1,-2,29.75,5.85],
  [-18482,-4839,1,.45,8.5,1.72],
  [-18254,-4783,1,.7,12.5,1.84],
].map(([a,b,u,v,r,w])=>{
  const l=Math.hypot(u,v),c=u/l,s=v/l
  return {a,b,c,s,r,w}
})

// Sample the landing only on the approach. Terrain is graded in the
// scene builder after the module loads, including both meadows.
export function deck(p,x){
  const {a,b,c,s,r}=p,stone=p===spans[0],limit=stone?18.5:r-4
  const t=Math.max(0,(Math.abs(x)-limit)/(r-limit))
  const top=burfordLevel(b,a)+(stone?2.42-.026*Math.min(12,Math.max(-10,x))-.023*Math.min(8.5,Math.max(0,-10-x)):1)
  if(t===0)return top
  const u=Math.sign(x)*r,end=heightAt(...world(a+u*c,b+u*s))
  return top+t*(end+.044-top)
}
export function minsterLovellDeck(a,b){
  if(a< -19212||a> -18240||b< -4847||b> -4591)return null
  for(const p of spans){
    const u=a-p.a,v=b-p.b,x=p.c*u+p.s*v
    if(Math.abs(x)<=p.r&&Math.abs(v*p.c-u*p.s)<halfWidth(p,x))return deck(p,x)
  }
  return null
}

// The parapets open into the banks over the two final lengths.
// Carry the full walking surface out to the wings at either end.
export function halfWidth(p,x){
  return p.w/2+(p===spans[0]?1.08*Math.max(0,Math.abs(x)-18.5)/(p.r-18.5):0)
}
