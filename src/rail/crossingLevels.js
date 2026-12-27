import {MathUtils} from 'three'
import {heightAt} from '../landscape/terrain.js'
import {crossingLocal,nearCrossing} from './crossings.js'

export function crossingHeight(x,z){
  const p=nearCrossing(x,z)
  if(!p||p.foot)return null
  const [u,v]=crossingLocal(p,x,z)
  if(Math.abs(v)>p.width/2||Math.abs(u)>p.deck+2)return null
  const y=p.head-.04
  if(Math.abs(u)<=p.deck)return y
  const end=Math.sign(u)*(p.deck+2)
  const h=heightAt(p.x+p.c*end-p.s*v,p.z+p.s*end+p.c*v)+.012
  return y+(h-y)*MathUtils.smoothstep(Math.abs(u)-p.deck,0,2)
}
