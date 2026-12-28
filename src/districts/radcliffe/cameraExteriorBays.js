import {pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {course} from '../../architecture/geometry/moulding.js'
import {sweep} from '../../architecture/geometry/surfaces.js'
import {stonework,ash,stone,lip,soffit,colour,pediment,pane} from './cameraExteriorStone.js'
import {niche} from './cameraExteriorBasement.js'

// Gibbs III–VII. The continuous wall in section VII is well behind the
// shaft axes. Only the dressings, consoles and pediments advance.
// POX0110019, POX0119058 and south panorama jq7IISveE7Z2HMlbx9R5ow
// (2018) distinguish the two rows of sashes from hollow niches.
const face=13.78,inner=13.1
const depth=x=>Math.sqrt(face*face-x*x)
const jamb=.706
// Five courses between the lower head and the gallery sill, the long
// beds continuing behind each engaged shaft (east view, August 2024).
// Use the actual arc of the skin for the ashlar, no raised joint lines.
const courses=[7.794,8.083,8.37,8.67,8.97,9.31,9.68,10.018,10.37,
  10.692,11.014,11.341,11.617,11.894,12.18,12.522,12.828,13.14,13.492,
  13.823,14.127,14.47,14.758,15.06,15.424,15.801,16.12,16.524,16.91]
const lime=['#d4b888','#ddc398','#d2b585','#d9bd91','#cfb285','#d7be93']
const joint='#b09773',oak=material('wood','#574331')
function skin(s,w,upper,far){
  const end=face*Math.sin(pi/16)
  function panel(l,r,y,h,n){
    const xAt=i=>l+(r-l)*i/n
    const point=(x,y,k=1)=>[x*k,y,depth(x)*k]
    if(far)return s.strip(ash,2,t=>[point(xAt(n*t),y),point(xAt(n*t),h)])
    // Estimated half joint and weathering. Sink the bed radially so
    // adjacent bays meet on their common radius. Keep every chord end
    // on the original grid, including the ones halfway along a stone.
    const k=1-.005/face
    for(let i=1;i<courses.length;i++){
      const low=Math.max(y,courses[i-1]),top=Math.min(h,courses[i])
      if(low>=top)continue
      const d=Math.min(.006,(top-low)/4)
      let a=0
      while(a<n){
        const b=Math.min(n,a+(a===0&&i%2?1:2))
        const c=lime[(i*5+a+(r<=0?2:0))%lime.length]
        const X=t=>xAt(a+(b-a)*t),inset=t=>X(t)+d*(1-2*t)
        s.strip(c,b-a,t=>[point(inset(t),low+d),point(inset(t),top-d)])
        for(const [h,v] of [[low,low+d],[top,top-d]])
          s.strip(joint,b-a,t=>[point(X(t),h,k),point(inset(t),v)])
        for(const t of [0,1])s.plane(joint,point(X(t),low,k),point(X(t),top,k),
          point(inset(t),top-d),point(inset(t),low+d))
        a=b
      }
    }
  }
  panel(-end,-w,7.794,16.91,5)
  panel(w,end,7.794,16.91,5)
  panel(-w,w,7.794,8.97,4)
  panel(-w,w,10.37,12.18,4)
  panel(-w,w,upper,16.91,4)
  for(const [low,high] of [[8.97,10.37],[12.18,upper]]){
    for(const k of sides)s.plane(soffit,[k*w,low,inner],[k*w,high,inner],
      [k*w,high,depth(w)],[k*w,low,depth(w)])
    for(const y of [low,high])s.plane(stone,[-w,y,inner],[w,y,inner],[w,y,face],[-w,y,face])
  }
}

// The shoulders of the lower opening step twice, those of the upper
// turn up again round the broad central tablet, as in VII.
function surround(s,w,low,high,tall){
  const a=w+.17,b=w+.245,y=high+.196,t=low-.14
  const rail=tall?[[a,low],[a,y],[.49,y],[.49,y+.213],[-.49,y+.213],[-.49,y],[-a,y],[-a,low]]:
    [[-b,t],[b,t],[b,t+.23],[a,t+.23],[a,y-.235],[b,y-.235],[b,y],
      [.56,y],[.56,y+.072],[-.56,y+.072],[-.56,y],[-b,y],[-b,y-.235],
      [-a,y-.235],[-a,t+.23],[-b,t+.23]]
  for(const k of sides)s.block(stone,k*w,k*a,low,high,13.53,13.818)
  s.block(stone,-a,a,high,y,13.61,13.82)
  const top=tall?.49:.56
  s.block(stone,-top,top,y,y+(tall?.213:.072),13.7,13.82)
  if(!tall){
    s.block(stone,-b,b,t,low,13.655,13.82)
    for(const k of sides)for(const Y of [t,y-.235])
      s.block(stone,k*(a-.003),k*b,Y,Y+.231,13.68,13.818)
  }
  sweep(s.f,colour(lip),rail.map(([x,y])=>[x,y,13.82]),
    [[-.035,-.025],[-.035,.014],[0,.014],[.018,.041],[.045,.041],[.045,-.121]],
    {up:[0,0,1],loop:!tall})
}

// Lower sash on the room side. The two meeting rails lap in depth,
// with a sheet in each sash rather than a pane through the joint.
const tracks=[13.446,13.516]
export function glazeSashes(f,low,high,w=jamb){
  const y=(low+high)/2
  pane(f,tracks[0],w,low,y)
  pane(f,tracks[1],w,y,high)
}
function sash(s,w,low,high,nx,ny){
  const h=(high-low)/ny
  for(const [i,z] of tracks.entries()){
    const b=low+i*ny*h/2,t=b+ny*h/2
    for(let j=0;j<=nx;j++){
      const u=w*(2*j/nx-1),d=j===0||j===nx?.054:.017
      s.block(oak,u-d,u+d,b,t,z-.034,z+.034)
    }
    for(let j=0;j<=ny/2;j++){
      const y=b+h*j,d=j===i*ny/2?.051:j===0||j===ny/2?.037:.017
      s.block(oak,-w,w,y-d,y+d,z-.036,z+.038)
    }
  }
}

function gallery(s){
  surround(s,jamb,12.18,15.06,true)
  sash(s,jamb,12.18,15.06,3,6)
  for(const k of sides){
    // Two reversed scrolls under the bed of the little pediment.
    const x=k*1.008
    s.block(stone,x-.098,x+.098,14.94,15.58,13.676,13.914)
    for(const [y,r,z] of [[15.384,.126,13.954],[15.005,.055,13.916]]){
      const point=(t,u)=>{
        const a=2*pi*t,d=r*(1-.82*t)
        return [x+u,y+d*Math.cos(a),z+d*Math.sin(a)]
      }
      s.strip(lip,11,t=>[point(t,-.081),point(t,.081)])
      for(const d of sides)s.strip(stone,11,t=>[[x+d*.081,y,z],point(t,d*.081)])
    }
    s.block(ash,k*.688,k*1.083,11.757,12.083,13.595,13.928)
    s.block(lip,k*.675,k*1.096,11.973,12.081,13.59,14.025)
  }
  pediment(s,15.584,13.608,2.52,.51,.529)
}

function blind(s,w,spiral){
  const r=spiral?.205:0
  for(const k of sides)s.block(soffit,k*r,k*w,8.97,10.37,13.3,13.5)
  if(spiral){
    for(const [a,b] of [[8.97,9.37],[10.05,10.37]])s.block(soffit,-r,r,a,b,13.3,13.5)
    sash(s,r,9.37,10.05,1,2)
  }
  for(const k of sides){
    s.block(stone,k*w,k*.686,12.18,14.47,13.647,13.862)
    for(const y of [12.18,14.287])s.block(lip,k*w,k*.772,y,y+.245,13.635,13.907)
  }
  niche(s,14.47,12.18,w,13.719,.432,spiral?.19:0)
  s.arch(stone,14.47,[[w,13.719],[w,13.862],[.638,13.862],[.662,13.904],[.695,13.904],[.695,13.63]])
  s.strip(ash,16,t=>{
    const x=w*Math.sin((t-.5)*pi)
    return [[x,14.47+w*Math.sin(pi*t),13.752],[x,15.03,13.752]]
  })
  s.block(stone,-.211,.211,15.045,15.183,13.684,13.898)
}

export function libraryBay(f,window,spiral=false,far=false){
  const s=stonework(f),w=window?jamb:.553
  skin(s,w,window?15.06:15.03,far)
  if(far){
    if(!window)for(const [y,h] of [[8.97,10.37],[12.18,15.03]])s.face(soffit,-w,w,y,h,13.33)
    return
  }
  surround(s,w,8.97,10.37,false)
  if(window){
    sash(s,w,8.97,10.37,3,2)
    gallery(s)
  }else blind(s,w,spiral)
  const x=window?1.18:.851
  course(f,colour(stone),[[-x,12.18,13.693],[x,12.18,13.693]],
    [[-.115,-.146],[.315,-.146],[.315,-.073],[.384,-.045],[.384,0],[-.115,0]])
}
