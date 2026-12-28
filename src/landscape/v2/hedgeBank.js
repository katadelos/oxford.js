import {random} from './random.js'

// Cross-sections in fractions of full width and rise. Positive Z is
// the rough side. The grass root and the drawn bank share the section.
export const bankWidth=w=>Math.max(2.42,w+1.02)
export const bankRise=.2
export const quickset=[
  [-.5,-.67,0x767e46],[-.33,.51,0x737b3c],[-.2,.76,0x61582f],
  [0,.8,0x53462b],[.16,.88,0x646338],[.32,.61,0x757f42],[.5,-.67,0x797e43]
]

// The bank tapers to the tread at a gate. All levels retain its feet.
export function earthRows(profile,detail,ends){
  const near=detail==='near',far=detail==='horizon',n=near?15:far?1:4
  const rand=random(profile[0][0]<0?8327:156)
  const stations=Array.from({length:n+1},(_,i)=>10.8*i/n-5.4)
  if(!far&&ends&1)stations.splice(1,0,.36-5.4)
  if(!far&&ends&2)stations.splice(-1,0,5.4-.36)
  return stations.map((x,i)=>{
    const inside=i>0&&i<stations.length-1
    const rise=inside?.88+.18*rand():1
    const taper=far?1:Math.min(1,ends&1?(x+5.4)/.81:1,ends&2?(5.4-x)/.81:1)
    const row=profile.map(([z,y])=>[x,y>0?taper*rise*y-(1-taper)*.46:y,
      z+(inside&&y>0?.042*(rand()-.5):0)])
    return {row,light:profile.map(()=>near?.935+.12*rand():1)}
  })
}
