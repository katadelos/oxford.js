import {Color} from 'three'
import {retain} from '../core/placement.js'
import {site} from '../core/site.js'
import {face,pi,sides} from '../architecture/range.js'
import {loft,sweep,samples} from '../architecture/geometry/surfaces.js'
import {material} from '../architecture/materials.js'
import {schoolsPoint as p,schoolsAngle} from '../survey/radcliffeSurvey.js'
import {world,angle} from '../survey/southRoads.js'
import {layFlag} from '../survey/streetProfile.js'
import {gravel,parcel} from '../landscape/cover.js'
import {broadleaf} from '../landscape/trees.js'
import {landmarkTree} from '../landscape/v2/trees.js'
import {flags} from '../districts/central/pavement.js'

const iron='#35332e',stone=material('ashlar','#b7a482'),dress=new Color('#c9b793')
const axis=18.65,centre=-25.25
const flagstone=['#b9b09e','#c7baa1','#bcb19b','#c3b7a0','#bbae96','#c1b6a2']

// RCHME Oxford ground plan, Cornell 15/5/3090.00899 (albumen,
// c.1865–85) and Clark, Guide (1906), pp.7,21. Four courses run up
// to the Great Gate. Paved margins follow the steps in the gravel
// beds at each stair. Give the crossing to a single set of flags.
export function schoolWalks(s){
  const rect=(x,z,X,Z,alongX,rows=4)=>{
    const w=(alongX?Z-z:X-x)/rows,length=alongX?X-x:Z-z
    const yaw=schoolsAngle-angle+(alongX?0:-pi/2),start=p(x,z)
    const n=Math.max(1,Math.round(length/.98))
    for(let j=0;j<rows;j++){
      const u=(j+.5)*w,shift=j%2&&n>1?.5:0
      for(let i=0;i<n+shift;i++){
        const a=Math.max(0,i-shift)*length/n,b=Math.min(n,i+1-shift)*length/n
        const v=(a+b)/2,l=b-a-.012
        const [A,B]=world(...p(x+(alongX?v:u),z+(alongX?u:v)))
        layFlag(A,B,yaw,l,w,0,start)
        s.box(A,-.055,B,l,.25,w-.012,flagstone[(i+2*j)%flagstone.length],yaw)
      }
    }
  }
  const west=axis-1.22,east=axis+1.22
  const north=centre-1.22,south=centre+1.22
  rect(1.51,north,35,south,true)
  rect(35,centre-1.95,44.5,centre+1.95,true,6)
  // The Gate-Hall widens under the central vault. At the north-west
  // corner a single square stone carries the splayed stair threshold.
  rect(36.45,centre+1.95,43.05,centre+3.3,true,2)
  rect(37.41,centre-3.3,43.05,centre-1.95,true,2)
  rect(36.45,centre-2.34,37.41,centre-1.95,true,1)
  const [X,Z]=world(...p(36.93,centre-2.82))
  s.box(X,-.055,Z,.948,.25,.948,flagstone[2],schoolsAngle-angle)
  rect(west,-50.5,east,north,false)
  rect(west,south,east,0,false)
  parcel([[1.51,-40.5],[35,-40.5],[35,-10],[1.51,-10]].map(q=>p(...q)),
    {...gravel,colour:'#ae9979'})
  const tower=site(0,0,...p(35,centre),-schoolsAngle)
  const projection=1.03,post=3.285,width=1.798
  for(const k of sides){
    const margin=(l,r,a,b,h,n)=>rect(l,centre+Math.min(k*a,k*b),r,centre+Math.max(k*a,k*b),h,n)
    // The Arts End plinth stands proud of the face by 244 mm.
    margin(1.754,4,1.22,7.85,false)
    // Run two courses past the Tuscan pedestals. Shorten the other
    // two to the returns of the shared die (fiveOrdersColumns).
    tower.obstacle(-projection/2,k*post,projection,width)
    margin(32.55,35-projection,1.22,7.85,false,2)
    margin(35-projection,35,1.22,post-width/2,false,2)
    margin(35-projection,35,post+width/2,7.85,false,2)
    margin(1.754,7.344,7.85,10.081,true)
    margin(7.344,9.55,7.85,10.325,true)
    margin(27.6,35,7.85,10.325,true)
    margin(7.52,9.55,10.325,12.81,false,3)
    margin(27.6,30.03,10.325,12.81,false)
    margin(7.52,west,12.81,15.25,true)
    margin(east,30.03,12.81,15.25,true)
    // The first landing owns the middle of the western threshold.
    margin(7.344,7.52,10.325,11.52,false,1)
    margin(7.344,7.52,13.32,15.25,false,1)
  }
  // OS 25-inch, north sheet. Hawksmoor's passage is 5 cm off the
  // Schools axis. Meet the two shallow south risers at their foot.
  flags(s,p(18.6,-76.08),p(axis,-50.5),2.26)
  // The Sheldonian's east wall is at x=-6.66. Meet its four steps
  // at their foot. The second branch turns to the stair door.
  flags(s,p(-5.29,-67.16),p(17.49,-66.33),1.81)
  flags(s,p(19.8,-66.33),p(40.15,-66.33),1.81)
  flags(s,p(-6.26,-56.07),p(2.3,-53.57),1.92)
  flags(s,p(2.3,-53.57),p(5.62,-57.3),1.92)
  flags(s,p(5.62,-57.3),p(9.88,-54.39),1.92)
  flags(s,p(9.88,-54.39),p(17.48,-55.07),1.92)
  flags(s,p(19.8,-55.35),p(39.83,-61.1),1.92)
  // North margin ends at the return pier of the Catte Street screen.
  flags(s,p(.41,-51.68),p(17.5,-51.60),1.42)
  flags(s,p(19.78,-51.59),p(39.89,-51.48),1.42)
  flags(s,p(-19.1,-31.26),p(-18.76,-49.58),2.01)
  flags(s,p(-6.1,-35.93),p(-10.3,-35.93),1.83)
}

// Catte Street screen, NHLE 1047148. BLB photos 92728–9 establish
// the six flat tops and deep necks. Match the return to the Clarendon
// (POX0119224, 1890–1900). Rail profiles and scrolls are interpreted.
function gatePier(x,z){
  const g=site(0,0,...p(x,z),-schoolsAngle)
  g.box(0,.264,0,1.084,1.77,1.084,stone)
  g.box(0,1.862,0,.93,1.444,.93,stone)
  const ring=(y,d)=>[[-d,y,d],[d,y,d],[d,y,-d],[-d,y,-d]]
  const band=(...levels)=>loft(g,dress,levels.map(([h,r])=>ring(h,r)),{smooth:false,range:380})
  band([1.024,.536],[1.118,.558],[1.19,.558],[1.231,.493],[1.289,.465])
  band([2.487,.464],[2.542,.526],[2.587,.54],[2.628,.608],[2.71,.608],[2.726,.487])
  g.box(0,2.966,0,.98,.51,.98,stone)
  band([3.15,.489],[3.198,.552],[3.256,.566],[3.279,.622],[3.354,.622],[3.40,.518])
  g.box(0,3.469,0,1.04,.147,1.04,'#978873')
  g.obstacle(0,0,1.1,1.1)
}

function rail(frame,w,bottom,top,gate=false){
  const f=retain(frame,'catte-screen')
  const n=Math.round(w/.155),step=w/n
  for(const y of [bottom+.067,top-.12])f.box(0,y,0,w,.046,.06,iron)
  for(let i=0;i<n;i++){
    const x=-w/2+(i+.5)*step
    const wide=i%11===0?.044:.026
    f.box(x,(top+bottom)/2,0,wide,top-bottom,wide,iron)
    if(!gate){
      f.cyl(x,top,0,.035,.018,.072,iron,4)
      f.cyl(x,top+.098,0,.001,.041,.143,iron,4)
    }else{
      f.box(x,bottom+.42,0,.028,.064,.064,iron,0,pi/4)
    }
  }
  if(gate){
    for(const k of sides)f.box(k*w/2,(bottom+top)/2,0,.06,top-bottom,.078,iron)
    f.box(0,bottom+.42,0,w,.045,.065,iron)
    f.obstacle(0,0,w,.11)
  }
}

// The scrolls spring directly from the tie between the two cornices.
// Work back from the central staff with diminishing pairs of C scrolls.
function overthrow(frame,r){
  const g=retain(frame,'catte-overthrow')
  const bar=new Color(iron)
  const strip=(path,t=.014)=>sweep(g,bar,path,[[-t,-.021],[t,-.021],[t,.021],[-t,.021]],{
    up:[0,0,1],closed:true,caps:true,range:185})
  g.box(0,2.474,0,2*r+.12,.065,.092,iron)
  for(const k of sides){
    const scroll=(x,y,u,v)=>strip(samples(22,t=>{
      const angle=pi+t*pi*2.36,h=1-.82*t
      return [k*(x+u*Math.cos(angle)*h),y+v*Math.sin(angle)*h,.014]
    }),.013)
    strip(samples(16,t=>[k*r*t,2.507+1.364*(1-t)**1.65,0]),.019)
    for(const [x,y,w,h] of [[.335,2.91,.324,.395],[.951,2.693,.292,.18],[1.476,2.59,.233,.082],
      [.189,3.433,.17,.166],[.702,2.996,.145,.106]]){
      scroll(x,y,w,h)
      strip([[k*(x-w),2.505,0],[k*(x-w),y,0],[k*(x-.81*w),y+h*.56,0]])
      scroll(x-.48*w,y-.36*h,-w*.3,-h*.29)
      strip([[k*(x-w),y,0],[k*(x-.58*w),y-.35*h,0],[k*(x-.18*w),y-.36*h,0]],.011)
    }
    for(const t of [.132,.293,.467,.63]){
      const x=r*t,y=2.507+1.364*(1-t)**1.65,d=.12*(1-t)
      strip([[x*k,y,0],[(x-.27*d)*k,y+1.87*d,0],[(x+.46*d)*k,y+2.62*d,0],
        [(x+1.13*d)*k,y+2.45*d,0],[(x+1.1*d)*k,y+1.9*d,0],[(x+.67*d)*k,y+1.94*d,0]])
      scroll(x+d,y+.46*d,d,d)
    }
    strip([[0,3.29,0],[.132*k,3.56,0],[.157*k,3.89,0],[.102*k,4.024,0],[0,4.09,0]])
    g.ball(k*.153,3.87,0,.044,.077,.041,iron)
  }
  g.cyl(0,3.348,0,.029,.035,1.714,iron,8)
  for(const y of [3.2,3.82,4.106])g.cyl(0,y,0,.073,.067,.066,iron,8)
  g.cyl(0,4.284,0,.004,.073,.26,iron,4)
}

// Keep the ladder rest and four corner stiles against the sky in
// the compact model too. Infer the burner inside the lantern.
function lantern(x,z){
  const g=retain(site(0,0,...p(x,z),-schoolsAngle),'catte-lantern')
  g.cyl(0,.16,0,.132,.185,1.06,iron)
  g.cyl(0,1.95,0,.048,.083,2.82,iron)
  for(const y of [.7,.77,2.99,3.28])g.cyl(0,y,0,.112,.112,.064,iron)
  g.box(0,2.92,0,.046,.044,.772,iron)
  for(const k of sides)g.ball(0,2.92,k*.387,.045,.048,.045,iron)
  g.cyl(0,3.62,0,.308,.19,.64,{gas:'#e3dabc'},4)
  for(let j=0;j<4;j++){
    const a=j*pi/2,c=Math.cos(a),t=Math.sin(a)
    g.beam(.19*c,3.3,.19*t,.32*c,3.94,.32*t,.034,iron)
    for(const [y,w] of [[3.3,.194],[3.94,.328]])
      g.beam(c*w,y,t*w,-t*w,y,c*w,.028,iron)
  }
  g.cyl(0,4.022,0,.095,.39,.164,iron,4)
  g.cyl(0,4.152,0,.099,.097,.102,iron,8)
  g.ball(0,4.24,0,.052,.074,.052,iron)
  g.obstacle(0,0,.36,.36)
}
function screen(){
  const x=40.45,z=-61.13,d=2.61,r=d-.465
  function fixed(a,b){
    const [X,Z]=a,[u,v]=b,len=Math.hypot(X-u,Z-v)
    const g=site(0,0,...p((X+u)/2,(Z+v)/2),Math.atan2(v-Z,u-X)-schoolsAngle)
    g.box(0,.196,0,len,1.183,.486,stone)
    g.box(0,.807,0,len,.165,.594,'#bcae94')
    g.obstacle(0,0,len,.51)
    rail(g,len,.89,2.384)
  }
  const g=site(0,0,...p(x,z),-schoolsAngle)
  for(const k of sides){
    const stop=z+k*d
    gatePier(x,stop)
    const end=k<0?-75.38:-52.06
    gatePier(x,end)
    fixed([x,stop+.516*k],[x,end-.516*k])
    // The end bays turn back to the two buildings, leaving an open
    // strip for the Catte Street pavement in front of the dwarf walls.
    const X=k<0?37.42:42.64
    gatePier(X,end)
    fixed([x-.503*k,end],[X+.503*k,end])
    if(k<0)fixed([36.89,end],[35.48,-77.62])
    else fixed([X,end+.51],[X,-50.5])
    lantern(x+.53,stop+k*1.055)
    rail(face(g,-r/2,stop-z-k*.54),r,.151,2.394,true)
  }
  overthrow(face(g,0,0,pi/2),r)
  // Four broad stones. The terrain already includes the fall towards
  // the street, so keep the exposed nosings low on the public way.
  for(let i=0;i<4;i++)g.box(.087+i*.332,-.023-.031*i,0,.329,.317,4.21,flagstone[3-i])
}

// Exeter garden, POX0119119 (1890–1900). Keep the lawn and curving
// path free. Clark p.6 identifies the chestnut hanging over the high
// wall by the SW corner. Use the horse chestnut described in Oxford
// Heritage Walks 2, p.27. The inferred stem stands 3.83 m from the
// Schools range. Let the crown clear the garden wall to the south.
export function schoolApproaches(s){
  screen()
  landmarkTree(s,...p(-3.83,-3.09),13.2,'chestnut',{worldSpace:true,spread:.6})
  for(const [x,z,h] of [[-46,-11.9,8],[-33,-5,6.9],[-8.6,-10.43,6.1],[-17.3,-12.45,3.6]])
    broadleaf(s,...world(...p(x,z)),h)
}
