// Sections shared by the west Cornmarket shops. Distances are from the
// local face so the same cut can follow a splayed light and its returns.
import {Color} from 'three'
import {archPath,section} from '../../architecture/profiles.js'
import {profile} from '../../architecture/geometry/moulding.js'
import {mouldings} from '../../architecture/nearby.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {carving,flower} from '../../architecture/ornament/relief.js'
import {retain} from '../../core/placement.js'
import {iron,pi} from '../../architecture/range.js'

export const string=profile(-.012,-.095).projection(.057).fillet(.032).ovolo(.05,.05)
  .projection(.036).drip(.029,.013).projection(.039).fillet(.087).weather(.201,.047).points
export const cornice=profile(-.01,-.178).projection(.092).astragal(.021).fillet(.024)
  .cymaRecta(.083,.096).projection(.109).drip(.042,.016).projection(.039)
  .fillet(.093).projection(.031).fillet(.051).weather(.38,.056).points

export function casework(f,id,shop,setback=.526,x=0,width=f.w){
  return recessedShop(f,{id,x,width,setback,base:-1.04,shop:{id:'case',...shop}})
}

// Cut the leading edge backwards and under, so the nosing throws a thin
// shadow even at the haunches. The paths run from left to right.
export function trimPath(f,path,c,size=1,z=0){
  const draw=mouldings(f,420),paint=new Color(c)
  const order=[[0,-.018],[0,.044],[.016,.074],[.045,.074],[.061,.042],
    [.081,.042],[.108,.075],[.125,.104],[.142,.11],[.142,.138],[.178,.138],[.178,-.018]]
  section(path,order.map(([d,t])=>[size*d,z+size*t]),(...points)=>draw(paint,...points))
}
export function hood(f,x,spring,r,rise,c,size=1,pointed=false,z=0){
  trimPath(f,archPath(x,spring,r,rise,pointed,16),c,size,z)
}
export function canopy(f,x,y,w,h,c){
  f.gable(x,y,.061,.164,h,w,c,pi/2)
  trimPath(f,[[x-w/2-.046,y],[x,y+h+.036],[x+w/2+.046,y]],c,.74,.115)
  f.box(x,y-.016,.113,w+.198,.092,.31,c)
  f.box(x,y-.079,.061,w+.113,.041,.217,c)
}

// A hopper takes the pipe below the outfall. Each socket stands on the
// wall straps, with clearance to the projecting cill and parapet.
export function hopper(f,x,foot,top,c=iron,z=.141){
  f=retain(f,'downpipe')
  f.cyl(x,(foot+top)/2,z,.052,.052,top-foot,c,12)
  const n=Math.ceil((top-foot)/2.141)
  for(let i=0;i<n;i++){
    const y=foot+.119+i*(top-foot-.28)/n
    f.cyl(x,y,z,.076,.063,.128,c,12)
    f.cyl(x,y+.06,z,.082,.082,.026,c,12)
    f.box(x,y,z/2,.229,.047,z,c)
  }
  f.cyl(x,top+.087,z,.157,.061,.185,c,8)
  f.box(x,top+.225,z/2+.068,.32,.117,z+.174,c)
  f.box(x,top+.296,z/2+.083,.369,.048,z+.212,c)
  f.box(x,top+.231,z+.154,.152,.068,.026,c)
}
export function rosette(f,x,y,z,r,c,leaves=6){
  flower(carving(f,{x,y,z,size:r*2,colour:c}),leaves)
}
