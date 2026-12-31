import {stPeterBailey} from './stPeterBailey.js'
import {wyaston} from './wyaston.js'
import {wesleyMemorial} from './wesleyMemorial.js'
import {hallStreet,schoolNeighbours} from './hallStreet.js'
import {hanningtonHall} from './hanningtonHall.js'
import {centralGirls} from './centralGirls.js'
import {schoolYards} from './schoolYards.js'
import {lintonSchool} from './lintonSchool.js'
import {baileyGardens} from './baileyGardens.js'
import {placed} from '../core/placement.js'

// East ends and party walls follow the 25-inch map. Surface minus terrain
// supplies the roof levels. Slender spires are lost in the one-metre DSM.
export function unionWest(s){
  const cream='#e3d4b6',stone='#c5af8a'
  const brick='#9f5741'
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
  baileyGardens(s)
  hanningtonHall(s)
  lintonSchool(s)
  schoolNeighbours(s)
  const school=line([161.44,286.74],[169.93,307.39])
  centralGirls(school)
  schoolYards(s,school)
  hallStreet(s)
  wall([166.17,242.78],[178.79,238.66],2.08,stone)
  wall([167.67,247.28],[179.55,243.51],2.12,brick)
  wall([158.95,250.49],[160.34,254.47],2.53,stone)
}
