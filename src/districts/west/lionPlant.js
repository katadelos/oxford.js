// 1907. The passage under the glazed transfer gallery in Taunt HT181
// leaves no room for posts. Carry the timber floor at the same height
// on each side. The stair positions and exposed framing are inferred.
import {placed,retain} from '../../core/placement.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {floorboards} from '../../architecture/millFloor.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {sides,pi} from '../../architecture/range.js'
import {storey,steps,going,length,tunAxis} from '../../survey/lionPlant.js'
import {brewing,racking,fermentation} from './lionMachinery.js'
import {commonRoof,trussSeats,finishes,toolBoard} from './lionInterior.js'
import {union} from './lionFittings.js'
import {slab} from './lionShell.js'

const iron=material('iron','#393b38'),green=material('paint','#485841')
const brass=material('brass','#c89c52'),oak=material('wood','#604331')
const step=material('floorboard','#9b7b57'),cream=material('paint','#e5d7ac')

// Split rails at the landing. The lower post receives the descending
// rail and the upper guard continues south over the foot of the stair.
function flight(f){
  const g=retain(f,'lion-stair')
  const edge=material('brass','#c5a070')
  const rise=storey/steps
  for(let i=0;i<steps;i++){
    const h=(i+1)*rise,z=-(i+.5)*going
    g.box(0,h-.031,z,1.468,.062,going+.022,step)
    g.box(0,h-.062-rise/2,z+going/2-.029,1.414,rise,.031,oak)
    g.box(0,h-.017,z+going/2+.009,1.486,.032,.022,brass)
    for(const k of sides){
      for(const u of [.126,.29,.636]){
        g.cyl(k*u,h+.001,z+.115,.008,.008,.004,iron,10)
        g.box(k*u,h+.004,z+.115,.013,.002,.002,edge,pi/4)
      }
      g.box(.732*k,h-.122,z,.137,.116,.207,green)
      for(const v of [-.053,.054])g.cyl(.806*k,h-.126,z+v,.018,.018,.026,brass,6,pi/2)
      g.cyl(.73*k,h+.412,z,.018,.019,.943,iron,9)
      g.cyl(.73*k,h+.031,z,.038,.038,.062,green,10)
      g.cyl(.73*k,h+.616,z,.026,.027,.107,green,10)
    }
  }
  for(const k of sides){
    const x=k*.734
    for(const y of [-.11,.018,.486,.942])
      g.beam(x,y,0,x,y+storey,-length,y<.1?.122:y<.7?.033:.077,y<.7?iron:oak)
    for(const t of [0,length]){
      const y=t?storey:0
      g.box(x,y+.449,-t,.088,1.089,.088,iron)
      g.ball(x,y+1.016,-t,.062,.062,.062,brass)
      for(const a of [.039,.136,.866,.954])g.box(x,y+a,-t,.128,.032,.123,green)
      g.cyl(x,y+.974,-t,.05,.067,.032,brass,16)
      g.box(x,y+.085,-t,.107,.084,.107,iron)
    }
    g.box(k*.844,storey-.157,-length/2,.105,.314,length+.185,oak)
    for(const y of [.46,.94]){
      g.box(k*.837,storey+y,-length/2,.059,.067,length,y>.5?oak:iron)
      if(k===1)g.box(0,storey+y,.022,1.675,.067,.059,y>.5?oak:iron)
    }
    for(let i=0;i<=7;i++){
      const z=-length*i/7
      g.box(k*.838,storey+.452,z,.056,1.012,.056,green)
      g.box(k*.838,storey+.012,z,.109,.105,.109,iron)
      g.cyl(k*.838,storey+.894,z,.044,.043,.028,brass,12)
      g.box(k*.885,storey-.143,z,.024,.231,.103,green)
      for(const a of [-.072,-.201])g.cyl(k*.907,storey+a,z,.018,.018,.034,brass,6,pi/2)
    }
  }
}

function lamp(f,x,z,top,drop){
  const g=placed(f,x,z,0,top-drop)
  g.cyl(0,drop/2,0,.014,.014,drop,iron,8)
  g.cyl(0,drop-.037,0,.096,.031,.074,green,20)
  g.cyl(0,drop-.008,0,.121,.121,.016,iron,20)
  for(const k of sides)g.cyl(.096*k,drop-.021,0,.011,.011,.017,brass,6)
  for(const y of [.218,.113,drop-.093])g.cyl(0,y,0,.037,.037,.021,brass,12)
  g.cyl(0,.262,0,.021,.021,.095,brass,12,pi/2)
  g.box(-.058,.262,0,.029,.062,.017,brass)
  g.cyl(0,.147,0,.054,.036,.128,brass,12)
  revolve(g,reliefColour(cream),[[.127,.052],[.112,.092],[.037,.168],[.012,.229],[0,.231],
    [-.006,.218],[.031,.162],[.104,.077],[.113,.047]],{steps:24,range:90})
  g.ball(0,-.066,0,.089,.141,.089,{gas:'#ffedc3',burner:3})
  for(const k of sides)g.beam(k*.111,.064,0,k*.085,-.214,0,.009,iron)
  g.cyl(0,-.208,0,.091,.068,.026,brass,12)
}

// Keep every tie seated on the inner arris of its own divergent wall.
// The square heads stop short of the slates. Rods secure the lower shoe.
function trusses(room,h,rise){
  const {s,bed:[a,b,c,d]}=room
  const count=Math.ceil(-c[1]/4.54)
  commonRoof(room,h,rise,count)
  for(let j=0;j<count;j++){
    const t=(j+.5)/count,left=a[0]+(d[0]-a[0])*t,right=b[0]+(c[0]-b[0])*t
    const z=(c[1]+d[1])/2*t,w=right-left,x=(left+right)/2
    const g=retain(placed(s,x,z,0,h-.136),'lion-truss')
    trussSeats(g,w,rise)
    g.box(0,-.075,0,w,.174,.149,oak)
    g.box(0,rise/2-.16,0,.159,rise-.015,.147,oak)
    for(const k of sides){
      g.beam(k*(w/2-.087),-.024,0,0,rise-.128,0,.145,oak)
      g.beam(0,.008,0,k*w*.249,rise*.48-.112,0,.096,oak)
      g.cyl(k*w*.251,rise*.225-.071,0,.016,.016,rise*.5+.041,iron,8)
      g.cyl(k*w*.251,-.182,0,.049,.049,.055,iron,6)
      for(const j of sides){
        g.box(k*(w/2-.407),-.065,j*.08,.548,.18,.016,iron)
        for(const u of [.254,.476])g.cyl(k*(w/2-u),-.06,j*.097,.023,.023,.027,brass,6,0,pi/2)
      }
    }
    if(j%2===0)lamp(s,x,z,h-.287,.65)
  }
}

// Flanges run from the seats in the brick to the stair trimmer, leaving
// the full length of the well clear. The two end plates turn down over
// the limewash at the pockets. Set the shorter joists out from the same
// station, rather than clipping them against the splayed gable.
function beams({s,bed:[a,b,c,d],floor,local},stair){
  const h=floor+storey-.185,span=Math.min(b[1]-c[1],a[1]-d[1])
  const g=retain(s,'lion-bearers'),n=Math.ceil(span/3.606)
  const ends=stair?.well.map(local)
  const edges=ends&&[Math.min(...ends.map(p=>p[1]))-.18,Math.max(...ends.map(p=>p[1]))+.18]
  const station=(x,y,z)=>x[0]+(z-x[1])*(y[0]-x[0])/(y[1]-x[1])
  // Break the joints over successive joists. Only trim the last
  // plank to the cheek of the well, leaving the outer margin intact.
  const rows=Math.floor(span/.207),pitch=span/rows
  for(let i=0;i<rows;i++){
    const z=b[1]-(i+.5)*pitch,left=station(a,d,z),right=station(b,c,z)
    const cut=edges&&z>edges[0]&&z<edges[1]
    const [u,v]=cut?[station(ends[0],ends[1],z),station(ends[3],ends[2],z)].sort((l,r)=>l-r):[]
    for(const [l,r] of cut?[[left,u-.049],[v+.049,right]]:[[left,right]]){
      for(let start=l,j=0;start<r;j++){
        const end=Math.min(start+(j?4.728:2.349+i%3*1.121),r)
        if(end-start>.015)g.box((start+end)/2,floor+storey-.024,z,end-start-.003,.048,pitch-.002,
          floorboards[(i+j)%floorboards.length])
        start=end
      }
    }
  }
  for(let i=1;i<4*n;i++){
    const z=b[1]-i*span/(4*n),left=station(a,d,z),right=station(b,c,z)
    const w=right-left,x=(left+right)/2
    const cut=edges&&z>edges[0]&&z<edges[1]
    const [u,v]=cut?[station(ends[0],ends[1],z),station(ends[3],ends[2],z)].sort((l,r)=>l-r):[]
    const bays=cut?[[left,u-.07],[v+.07,right]]:[[left,right]]
    for(const [l,r] of bays){
      if(r-l<.015)continue
      const m=(l+r)/2
      if(i%4){
        g.box(m,h-.062,z,r-l,.124,.089,oak)
      }else{
        g.box(m,h-.168,z,r-l,.33,.036,green)
        for(const y of [h-.022,h-.331])g.box(m,y,z,r-l,.044,.226,green)
        for(const k of sides){
          const j=k<0?l+.25:r-.25
          g.box(j,h-.168,z,.364,.294,.054,iron)
          for(const dx of [-.094,.094])for(const dy of [-.09,.09])
            g.cyl(j+dx,h-.168+dy,z,.018,.018,.076,brass,6,0,pi/2)
        }
      }
    }
    if(i%4===0)for(const k of sides){
      const u=x+k*(w/2-.222)
      g.box(u,h-.439,z,.193,.328,.287,green)
      g.beam(u,h-.603,z,u-k*.346,h-.322,z,.097,iron)
    }
  }
}

export function fitShed(q,kind,stair){
  const {s,floor,bed,local}=q
  slab(s,bed,floor+storey-.009,.176,step,stair?.well.map(local))
  beams(q,stair)
  finishes(q,kind)
  const frame=placed(s,...local([0,0]),-s.yaw,floor)
  if(stair)flight(placed(frame,stair.x,stair.z,stair.angle,0))
  if(kind==='brew'){
    toolBoard(q.left,4.872,floor)
    toolBoard(q.rear,1.224,floor+storey,true)
    brewing(frame)
    trusses(q,7.251,2.83)
    for(const z of [379.3,384.6,389.38,394.36,398.77])lamp(frame,-162.19,z,storey-.183,.65)
  }else if(kind==='rack'){
    toolBoard(q.rear,-.165,floor)
    toolBoard(q.rear,-.165,floor+storey,true)
    racking(frame)
    trusses(q,6.786,2.356)
    for(const z of [380,385.82,391.48,397.6])lamp(frame,-172.61,z,storey-.183,.71)
  }else{
    toolBoard(q.right,-2.294,floor)
    fermentation(frame)
    trusses(q,8.52,2.91)
    for(const z of [367.9,373.31,378.87,385.17,390.16])lamp(frame,tunAxis(z),z,storey-.183,.69)
  }
}

// One bank each side. Smaller service pipes below the product line.
// The cross-clamps and their hangers stay out of the headroom.
export function transferPipes(f,h,width,depth){
  const g=retain(f,'lion-gallery')
  for(const k of sides){
    const z=-depth/2+k*.842
    for(const j of sides){
      const y=h+2.291+j*.104
      g.cyl(0,y,z,j>0?.071:.045,j>0?.071:.045,width,brass,14,pi/2)
      for(let i=-2;i<=2;i++){
        const x=i*2.38
        union(g,x,y,z,'x',j>0?.067:.043)
      }
    }
    for(let i=-2;i<=2;i++){
      const x=i*2.38+.287
      g.box(x,h+2.107,z,.056,.051,.256,iron)
      for(const t of sides)g.box(x,h+2.51,z+t*.112,.046,.814,.034,iron)
      g.box(x,h+2.85,z,.193,.095,.398,oak)
      for(const t of sides){
        g.cyl(x,h+2.079,z+t*.109,.023,.023,.041,brass,6)
        g.cyl(x,h+2.729,z+t*.112,.046,.046,.059,iron,12,pi/2)
        g.cyl(x,h+2.729,z+t*.112,.019,.019,.079,brass,6,pi/2)
      }
    }
  }
  for(const x of [-4.76,-2.38,0,2.38,4.76])g.box(x+.287,h+2.864,-depth/2,.125,.14,depth,oak)
  for(const x of [-2.1,2.67])lamp(f,x,-depth/2,h+2.795,.421)
}
