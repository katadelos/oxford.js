import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'

// Plot 24. The F.B. immediately below the ford is set across the
// existing eight-metre channel. The two timber landings climb to
// 0.94 m over the interpolated summer level at SP 36992 06849.
export const ford=[-14016,-345.23,-13999,-353.59],span=Math.hypot(17,8.36)
const c=17/span,s=-8.36/span
export function fordHeight(x){
  const t=Math.max(0,(Math.abs(x)-5.85)/(span/2-5.85))
  if(!t)return 11.2
  const end=Math.sign(x)*span/2
  const y=heightAt(...world(-14007.5+c*end,-349.41+s*end))
  return 11.2+(y+.056-11.2)*t
}
export function hardwickDeck(a,b){
  if(a< -14017||a> -13998||b< -355||b> -344)return null
  const u=a+14007.5,v=b+349.41,x=c*u+s*v
  return Math.abs(x)<=span/2&&Math.abs(c*v-s*u)<.86?fordHeight(x):null
}
