import {doorcase} from '../architecture/doorcase.js'
import {course} from '../architecture/geometry/moulding.js'
import {loft,samples,sweep} from '../architecture/geometry/surfaces.js'
import {material,reliefColour} from '../architecture/materials.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {face,sides} from '../architecture/range.js'
import {retain} from '../core/placement.js'

const oak=material('wood','#534436'),edge=material('wood','#665241')
const brass=material('brass','#bd9054'),bronze=material('brass','#805634')
const dark=material('iron','#2b2825'),glass=reliefColour('#3e5058')

// Garden stair, College history fig 6. The top light runs above the
// doors, with glass below it well down towards the landing. The meeting
// stile, lower fields and fittings in the shadow of the hood are inferred.
export function gardenDoor(f,sill){
  const id='garden-door',width=1.29,height=2.33,fanHeight=.52,z=-.059
  const total=height+fanHeight,y=sill+total/2
  const depth=f.cut(0,y,width,total)
  f.part(id,{kind:'entrance',x:0,y,z,width,height:total,sill,leafHeight:height,depth,
    paint:oak.tint,trim:oak.tint,leaf:'glazed',paired:true,fanlight:'plain',fanHeight})
  doorcase(f,{x:0,z,width,height,sill,trim:oak,fanlight:'plain',fanHeight})
  const g=retain(f,'garden-leaves')
  const glazed=glassFaces(f,640)
  const plate=(l,b,r,t,v)=>[[l,b,v],[r,b,v],[r,t,v],[l,t,v]]
  for(const k of sides){
    const x=k*width/4,w=width/2-.007
    const l=x-w/2+.079,r=x+w/2-.079,b=sill+.005,t=sill+height-.004
    for(const u of [x-w/2+.0395,x+w/2-.0395])g.box(u,(b+t)/2,z,.079,t-b,.056,oak)
    for(const [bottom,top] of [[b,b+.158],[b+.682,b+.811],[t-.096,t]])
      g.box(x,(bottom+top)/2,z,r-l,top-bottom,.056,oak)
    // The grooves and putty meet on the diagonals, including at the
    // sharp inside corner above the lock rail. Depths from the leaf face.
    const ring=(a,h)=>plate(l,a,r,h,z+.028).reverse()
    const trim=(a,h,profile)=>sweep(g,edge,ring(a,h),profile,
      {loop:true,closed:true,up:[0,0,1],range:380})
    trim(b+.811,t-.096,[[0,-.034],[-.004,-.034],[-.004,.003],[0,.007],[.005,.007],
      [.009,.004],[.009,-.004],[.013,-.004],[.013,-.009],[.026,-.027],[.026,-.034]])
    glazed(glass,...plate(l+.023,b+.834,r-.023,t-.119,z))
    trim(b+.158,b+.682,[[0,-.039],[0,.002],[.004,.007],[.009,.007],[.014,0],
      [.014,-.004],[.02,-.004],[.024,-.027],[.031,-.027],[.059,-.009],
      [.062,-.009],[.062,-.039]])
    g.box(x,b+.42,z-.003,r-l-.122,.402,.044,oak)
    // Splayed water board, a throating cut 6 mm up into its underside.
    course(g,oak,[[x-w/2+.014,b,z],[x+w/2-.014,b,z]],
      [[.027,.021],[.071,.021],[.073,.027],[.08,.027],[.082,.021],
        [.093,.021],[.097,.027],[.097,.048],[.092,.055],[.027,.089]])
    for(const v of [b+.235,b+1.13,t-.216]){
      const u=k*(width/2-.003)
      for(let i=-1;i<=1;i++)g.cyl(u,v+.036*i,z+.029,.009,.009,.035,bronze,10)
      g.cyl(u,v+.057,z+.029,.011,.011,.006,brass,12)
    }
  }
  // Only the active leaf takes the lock. The rebated astragal covers
  // the 7 mm daylight between the two stiles.
  const meeting=[[0,sill+.013,0],[0,sill+height-.007,0]]
  sweep(g,edge,meeting,[[-.021,z+.026],[.021,z+.026],[.021,z+.034],[.017,z+.038],
    [.01,z+.038],[.007,z+.043],[0,z+.046],[-.007,z+.043],[-.01,z+.038],
    [-.017,z+.038],[-.021,z+.034]],{closed:true,caps:true,up:[0,0,1]})
  const lock=face(g,.052,z+.028)
  const at=sill+1.012
  g.box(.052,at-.039,z+.03,.046,.171,.006,bronze)
  for(const dh of [-.113,.036]){
    lock.cyl(0,at+dh,.006,.0045,.0045,.003,brass,10,0,Math.PI/2)
    lock.box(0,at+dh,.0075,.006,.001,.001,dark)
  }
  for(const [d,r,h] of [[.008,.021,.006],[.013,.018,.004],[.029,.01,.03],[.046,.015,.006]])
    lock.cyl(0,at,d,r,r,h,brass,16,0,Math.PI/2)
  // Turn the grip on the spindle. Leave a narrow flat and a 3 mm
  // shoulder between the neck and the swelling part of the knob.
  const grip=[[.048,.012],[.05,.015],[.052,.015],[.052,.018],[.055,.022],
    [.06,.026],[.066,.028],[.074,.028],[.08,.026],[.085,.022],[.089,.016],
    [.091,.01],[.092,.005]]
  loft(lock,brass,grip.map(([z,r])=>samples(28,t=>{
    const a=t*2*Math.PI
    return [r*Math.cos(a),at+r*Math.sin(a),z]
  },true)),{caps:true})
  lock.cyl(0,at-.068,.006,.006,.006,.002,dark,12,0,Math.PI/2)
  lock.box(0,at-.078,.006,.006,.014,.002,dark)
}
