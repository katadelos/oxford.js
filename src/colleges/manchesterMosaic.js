import {face,groundLevel,pi,sides} from '../architecture/range.js'
import {floor,jamb,front,back} from './manchesterFrame.js'
import {reliefColour} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {world,angle} from '../survey/southRoads.js'
import {laidFlags,recordFlag} from '../survey/streetProfile.js'

// Appendix E records a mosaic floor and the two side arches. The
// double border, lozenges, colour and continuation into the walks are
// inferred. Share a bed through the vestibule, hall and library turn.
const ochre=reliefColour('#804a35'),dark=reliefColour('#413934'),pale=reliefColour('#c3ae89')
const courses=[[.191,.042,ochre],[.246,.03,dark]]

// Register as raised paving. The feet in the clearance survey need
// the level of each tread, well above an ordinary street kerb. Sample
// across the width at short intervals along the walk so the level floor
// does not inherit the fall of the ground from one end to the other.
function landing(p,l,r,a,b,y=floor){
  const z=(a+b)/2,yaw=p.yaw-angle,n=Math.ceil(r-l),w=(r-l)/n,d=b-a
  const line=[p.survey(l,z),p.survey(r,z)]
  for(let i=0;i<n;i++){
    const x=l+(i+.5)*w,[u,v]=world(...p.survey(x,z))
    const rise=y-groundLevel(p,x,a),end=y-groundLevel(p,x,b)
    laidFlags.push([u,v,Math.cos(yaw),Math.sin(yaw),w/2+.01,d/2,0,rise,end])
    recordFlag?.(u,v,yaw,w,d,0,line,true,rise,end)
  }
}

export function tread(f,z,y){
  landing(face(f,0,z,pi/2),0,.3,-jamb,jamb,y)
}

function bed(p,l,r,a,b){
  p.box((l+r)/2,floor-.253,(a+b)/2,r-l,.5,b-a,'#c3ae89')
  if(b-a>r-l)landing(face(p,0,0,pi/2),-b,-a,l,r)
  else landing(p,l,r,a,b)
}

// Three millimetre joint between tesserae. Take the cuts at the
// inside corners on the short runs, keeping the long bands straight.
function border(draw,w,c){
  return (x,z,u,v)=>{
    const l=Math.hypot(x-u,z-v),n=Math.round(l/.05)
    const a=(u-x)/l,b=(v-z)/l
    const point=(t,s,y=floor)=>[x+a*t+b*s,y,z+b*t-a*s]
    for(let i=0;i<n;i++){
      const left=i*l/n+.0015,right=(i+1)*l/n-.0015
      const corners=[point(left,-w/2),point(left,w/2),point(right,w/2),point(right,-w/2)]
      draw(c,...corners)
      draw(c,corners[0],corners[1],point(left,w/2,floor-.003),point(left,-w/2,floor-.003))
    }
  }
}

export function hallFloor(p){
  const draw=mouldings(p,185),centre=(front+back)/2
  bed(p,-jamb,jamb,-8.41,-.3)
  bed(p,-7.08,-jamb,back,front)
  bed(p,jamb,21.86,back,front)
  for(const [d,w,c] of courses){
    const line=border(draw,w,c),r=jamb-d,stop=-7.08+d
    for(const s of sides){
      line(s*r,-.302,s*r,front-d+w/2)
      line(s*r,-8.408,s*r,back+d-w/2)
      for(const z of [front-d,back+d])line(s*(r-w/2),z,s<0?stop+w/2:21.86,z)
    }
    line(stop,back+d-w/2,stop,front-d+w/2)
  }
  for(const z of [-.96,-1.97,-2.98,-3.99,-5,centre]){
    const r=z===centre?.279:.148
    for(const [size,colour] of [[r,dark],[r-.04,pale],[r-.08,ochre]]){
      const count=Math.max(2,Math.round((size-.018)*Math.SQRT2/.041))
      for(const k of sides)for(const j of sides){
        const point=(r,t)=>[k*r*t,floor,z+j*r*(1-t)]
        for(let i=0;i<count;i++){
          const a=(i+.022)/count,b=(i+.978)/count
          draw(colour,point(size,a),point(size,b),point(size-.037,b),point(size-.037,a))
        }
      }
    }
  }
}

export function libraryFloor(p){
  const draw=mouldings(p,185)
  bed(p,21.86,24.207,-8.515,front)
  bed(p,24.207,26.55,-11.44,front)
  bed(p,24.31,26.55,-27.94,-11.44)
  for(const [d,w,c] of courses){
    const line=border(draw,w,c),heel=24.31+d,end=26.55-d,z=-27.94+d
    line(21.86,front-d,end+w/2,front-d)
    line(21.86,back+d,heel+w/2,back+d)
    line(heel,back+d-w/2,heel,z+w/2)
    line(end,front-d-w/2,end,z+w/2)
    line(heel-w/2,z,end+w/2,z)
  }
}
