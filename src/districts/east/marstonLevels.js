import {MathUtils} from 'three'
import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'

// OS centre and half breadth. EA LiDAR water samples along this reach
// are 55.93–55.94 m OD. Preserve the rise to the old inn on the east bank.
export const ferryChannel=[
  [533,-2810,11],[568,-2785,11.7],[618,-2766,10.9],[653,-2750,10],
  [691,-2741,10.6],[711,-2726,9.1],[733,-2700,9.4],[768,-2669,8.9],
  [802,-2612,9.8],[835,-2587,10.1],[886,-2548,10.4],[928,-2513,11.4],
  [942,-2498,12.2],[948,-2480,13.8],[946,-2469,12.5],[944,-2455,10.9],
  [945,-2440,10.8],[955,-2420,9.7],[957,-2401,9.4],[950,-2388,10.7],
  [951,-2362,11],[943,-2325,11.2],[924,-2283,10.1],[900,-2233,11.3],
  [886,-2197,11.3],[854,-2133,11],[836,-2080,11],[811,-2018,10.1]
]
export const ferryLevel=55.94-64

// OS 25-inch SP 518 090, F.B. at the corner of parcel 155. This is
// a plank crossing of a field drain, separate from the ferry. Use the
// bank levels at either end rather than following the channel bottom.
export function plankHeight(x){
  const h=heightAt(...world(800.5,-2483)),H=heightAt(...world(806.9,-2483))
  const t=(x-800.5)/6.4
  return MathUtils.lerp(h,H,t)+.028+.24*t*(1-t)
}

export function landingHeight(x,z){
  if(Math.abs(x-803.7)<=3.200001&&Math.abs(z+2483)<=1.06)return plankHeight(x)
  const u=Math.abs(x-946)-11.82
  if(Math.abs(z+2469)>1.12||u< -2.12||u>6.5)return null
  const top=ferryLevel+.455+Math.max(0,Math.min(1.91,u-2))*.051
  if(u<3.91)return top
  return MathUtils.lerp(top,heightAt(...world(x,z)),MathUtils.smoothstep(u,3.91,6.5))
}
