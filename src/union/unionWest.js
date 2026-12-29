import {stPeterBailey} from './stPeterBailey.js'
import {wyaston} from './wyaston.js'
import {wesleyMemorial} from './wesleyMemorial.js'
import {hallStreet,schoolNeighbours} from './hallStreet.js'
import {hanningtonHall} from './hanningtonHall.js'
import {centralGirls} from './centralGirls.js'
import {shrub,tree} from '../landscape/trees.js'
import {placed} from '../core/placement.js'

// East ends and party walls follow the 25-inch map. Surface minus terrain
// supplies the roof levels. Slender spires are lost in the one-metre DSM.
export function unionWest(s){
  const cream='#e3d4b6',stone='#c5af8a',ash='#b49e7c'
  const brick='#9f5741',iron='#344039'
  function origin(x,z,yaw){return placed(s.level(x,z),x,z,yaw,0)}
  function length(A,B){return Math.hypot(B[0]-A[0],B[1]-A[1])}
  function line([x,z],[X,Z]){return origin((x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))}
  function wall(A,B,h,col,d=.47){
    const f=line(A,B),w=length(A,B)
    f.box(0,h/2-.47,0,w,h+.94,d,col)
    f.block(0,0,w,d)
    f.box(0,h,0,w+.09,.17,d+.15,cream)
  }
  wesleyMemorial()
  stPeterBailey(s)
  wyaston(s)
  function railing(A,B){
    const f=line(A,B),w=length(A,B),n=Math.ceil(w/.185)
    f.box(0,-.14,0,w,1.04,.46,ash)
    f.block(0,0,w,.44)
    for(const y of [.52,1.51])f.box(0,y,0,w,.056,.061,iron)
    for(let i=0;i<=n;i++){
      const x=w*(i/n-.5)
      f.cyl(x,.99,0,.021,.023,1.4,iron,5)
      f.cyl(x,1.72,0,.001,.048,.155,iron,5)
    }
  }
  // Two open plots beside St Peter's. Retain the perimeter walks
  // shown on the town plan and keep the porch approach open.
  for(const edge of [
    [[95,235],[115.7,226.1]],[[115.7,226.1],[125.6,247.7]],
    [[97.6,253.9],[106,249.6]],[[106,249.6],[111.6,260.9]],
    [[119.8,297.4],[145.5,287.35]],[[145.5,287.35],[139.3,271.6]],
    [[139.3,271.6],[149,267.5]]
  ])wall(...edge,1.73,stone,.38)
  for(const [x,z,h] of [[102,241,8.3],[113,231,7.45],[119.6,244,5.63],[125.6,290.8,6.83],[135.9,279,5.27],[139.6,285.7,7.5]]){
    tree(s,x,z,h)
    for(let j=0;j<9;j++){
      const t=j*2.4
      shrub(s,x+1.087*Math.cos(t),z+1.087*Math.sin(t),.791+.145*(j%3))
    }
  }
  hanningtonHall(s)
  schoolNeighbours(s)
  centralGirls(line([161.44,286.74],[169.93,307.39]))
  wall([180.88,332.91],[163.64,339.38],1.82,ash)
  railing([180.88,332.91],[187.96,352.18])
  hallStreet(s)
  wall([166.17,242.78],[178.79,238.66],2.08,stone)
  wall([167.67,247.28],[179.55,243.51],2.12,brick)
  wall([158.95,250.49],[160.34,254.47],2.53,stone)
}
