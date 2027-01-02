// Carry the mantel's back and cheeks through every occupied storey.
// Set the offset in the direction of the breast's projection. The same
// upper shaft determines the roof trimming, flashing, cap and smoke.
import {face} from '../range.js'
import {reliefColour} from '../materials.js'
import {loft} from '../geometry/surfaces.js'
import {stackHead} from './chimney.js'
import {roofFootprint} from './roofPlanes.js'

export function hearthStack(f,{x,z,yaw=0,start,shoulder,level,flues,plaster,brick,
    breastWidth,breastDepth,projection,shaftDepth=.65,offset=.095}){
  const p=face(f,x,z,yaw),width=flues*.388+.17
  const centre=projection-breastDepth/2,mid=centre+offset
  const change=Math.max(.363,Math.abs(breastWidth-width)*.55,Math.abs(offset)*1.8)
  if(!(start<shoulder-change&&shoulder<level+.95&&flues>=1))throw Error('No room for chimney gathering')
  const top=level+.977
  const ring=(y,w,d,v)=>roofFootprint({width:w,depth:d,z:v}).map(([u,t])=>[u,y,t])
  const seat=shoulder-change
  p.box(0,(start+seat)/2,centre,breastWidth,seat-start,breastDepth,plaster)
  loft(p,reliefColour(plaster),[ring(seat,breastWidth,breastDepth,centre),ring(shoulder,width,shaftDepth,mid)],
    {smooth:false})
  p.box(0,(shoulder+top)/2,mid,width,top-shoulder,shaftDepth,brick)
  stackHead(p,0,level,mid,flues,brick)
  p.flue(((flues-1)%2)*.193,level+2.0705,mid)
  return {plan:roofFootprint({width,depth:shaftDepth,z:mid}).map(a=>p.point(...a)),
    apron:.124,upstand:.144}
}
