// The turns are cut into the two square posts. Carry the ramped rail on
// the long side of each fan. The landing rail returns on the trimmer,
// leaving a clear exit on the east and a dogleg back to chamber 58.
import {eastTreads,eastSection,stairRise,well} from '../../survey/goldenCross.js'
import {hotelFloor,bedFloor} from '../../survey/goldenNorth.js'
import {material,boardColour,reliefColour} from '../../architecture/materials.js'
import {timber} from '../../architecture/craft/timber.js'
import {loft,revolve,sweep} from '../../architecture/geometry/surfaces.js'
import {profile,course} from '../../architecture/geometry/moulding.js'
import {handrail} from '../../architecture/circulation/stairs.js'
import {face} from '../../architecture/range.js'

const oak=material('wood','#896042'),cream=material('paint','#dccfb2')
const walnut={role:'polishedWood',tint:'#583320'}
const upright=boardColour(walnut,([x,y,z])=>[y,x+z])
const bead=profile(-.003,-.033,.00025).projection(.012).ovolo(.012,.012)
  .fillet(.009).cavetto(-.012,.012).projection(-.012).points
const rail=[[-.043,-.031],[-.043,-.023],[-.034,-.02],[-.031,-.011],[-.04,-.002],
  [-.041,.011],[-.037,.02],[-.027,.027],[-.014,.031],[0,.032]]
rail.push(...rail.slice(0,-1).reverse().map(([x,y])=>[-x,y]))
function post(f,x,z,base,top){
  timber(f,[x,base,z],[x,top+.038,z],{width:.14,depth:.14,chamfer:.013,stop:.168,colour:walnut})
  for(const [y,w] of [[top+.021,.159],[top+.047,.148],[base+.129,.149]])
    f.box(x,y,z,w,.024,w,oak)
  revolve(f,upright,[[.055,.059],[.075,.063],[.088,.041],[.107,.036],[.13,.058],
    [.161,.068],[.185,.064],[.212,.042],[.224,.021],[.229,.002]].map(([h,r])=>[h+top,r]),
    {x,z,steps:28,creases:[1,3],caps:true})
}
function spindle(f,x,z,y,h){
  const c=reliefColour(cream)
  for(const v of [y+.076,y+h-.051])f.box(x,v,z,.036,.151,.036,cream)
  revolve(f,c,[[0,.017],[.012,.019],[.018,.014],[.024,.015],[.043,.021],[.055,.019],
    [.085,.013],[.17,.019],[.21,.017],[.238,.009],[.251,.014],[.266,.011],
    [h-.342,.009],[h-.312,.017],[h-.296,.019],[h-.281,.014],[h-.262,.019]]
    .map(([a,r])=>[y+.149+a,r]),{x,z,steps:18,creases:[1,2,5,9,10,13,14]})
}
function guard(f,points,y){
  handrail(f,points.map(([x,z])=>[x,y+.924,z]),{section:rail,colour:reliefColour(walnut)})
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(u-x,v-z)/.126)
    timber(f,[x,y+.034,z],[u,y+.034,v],{width:.073,depth:.068,chamfer:.005,colour:oak})
    for(let j=1;j<n;j++)spindle(f,x+(u-x)*j/n,z+(v-z)*j/n,y+.063,.861)
  }
  for(const [x,z] of points)post(f,x,z,y-.244,y+.924)
}

export function galleryFlight(f){
  const {west:l,east:r,north:a,south:b}=well
  for(const {i,ring,y} of eastTreads){
    const [x,z]=eastSection(i,0),[u,v]=eastSection(i,1.04),yaw=Math.atan2(z-v,u-x)
    const front=face(f,x,z,yaw)
    const grain=boardColour(oak,([x,h,z])=>[x*Math.cos(yaw)-z*Math.sin(yaw),x*Math.sin(yaw)+z*Math.cos(yaw)+h])
    loft(f,grain,[y-.033,y].map(h=>ring.map(([x,z])=>[x,h,z])),{caps:true,smooth:false})
    front.box(.52,y-(stairRise+.033)/2,-.011,1.04,stairRise-.032,.022,cream)
    course(front,boardColour(oak,([x,h,z])=>[x,h+z]),[[0,y,0],[1.04,y,0]],bead)
    for(const j of [.079,.961])front.cyl(j,y-.069,.002,.004,.004,.004,oak,12,0,Math.PI/2)
  }
  const y=t=>hotelFloor+(t+.5)*stairRise
  const at=(t,d,h)=>{const [x,z]=eastSection(t,d);return [x,y(t)+h,z]}
  // The strings follow the tread ends, including the square outside
  // corners halfway through winders six and fifteen.
  for(const [i,j,d] of [[0,13,.04],[0,4,1],[7,18,1],[16,18,.04]]){
    const path=Array.from({length:2*(j-i)+1},(_,n)=>at(i+n/2,d,0))
    sweep(f,reliefColour(oak),path,[[-.039,-.263],[.039,-.263],[.039,.112],[.034,.119],
      [-.034,.119],[-.039,.112]],{closed:true,caps:true})
  }
  for(const [i,j,d] of [[0,13,.056],[7,18,.984]]){
    const path=Array.from({length:2*(j-i)+1},(_,n)=>at(i+n/2,d,.889))
    handrail(f,path,{section:rail,colour:reliefColour(walnut)})
    for(let n=i;n<j;n++){
      const [x,z]=eastSection(n,d),[u,v]=eastSection(n+1,d)
      const count=Math.ceil((Math.abs(u-x)+Math.abs(v-z))/.127)
      for(let k=0;k<count;k++){
        const t=n+(k+.5)/count,[a,b]=eastSection(t,d)
        spindle(f,a,b,y(t)+.096,.793)
      }
    }
  }
  post(f,l,a+1.11,hotelFloor,y(7)+.889)
  post(f,l+1.18,b-1.11,hotelFloor,y(16)+.889)
  post(f,35.33,a+.056,hotelFloor,y(0)+.889)
  post(f,r,b-.984,bedFloor-.244,y(18)+.889)
  for(const [x,z,w,d] of [[l-.059,(a+b)/2,.118,b-a],[r+.059,(a+b)/2,.118,b-a],
    [(l+r)/2,b+.059,r-l+.236,.118],[(l+r)/2,a-.043,r-l+.236,.086]])
    f.box(x,bedFloor-.135,z,w,.271,d,oak)
  guard(f,[[l-.05,a],[l-.05,b+.05],[r,b+.05]],bedFloor)
  guard(f,[[r+.049,a],[r+.049,b-1.11]],bedFloor)
  // Lime on laths under the gallery, enclosed press on the south.
  for(const [x,z,w,d] of [[l+1.18,(a+b-1.11)/2,.13,b-a-1.11],
    [(l+r)/2,b+.059,r-l,.118],[l-.059,(a+b+1.11)/2,.118,b-a-1.11]]){
    f.box(x,1.624,z,w,2.95,d,cream)
    f.obstacle(x,z,w,d)
  }
}
