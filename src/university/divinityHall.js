import {mobile} from '../core/device.js'
import {retain} from '../core/placement.js'
import {Color} from 'three'
import {face,pi,sides} from '../architecture/range.js'
import {masonry} from '../architecture/materials.js'
import {course} from '../architecture/geometry/moulding.js'
import {loft,revolve} from '../architecture/geometry/surfaces.js'
import {repeatRelief} from '../architecture/nearby.js'
import {ash,honey,pale,shade,oak,dark} from './schoolsFabric.js'
import {arcade,blindEnd,head,light,order,string,limestone,panel} from './divinityStone.js'
import {divinityNiches,divinityPlinth,divinityWindows} from './divinityLights.js'
import {divinityVault} from './divinityVault.js'
import {roof} from './divinityEnds.js'

// The four great offsets on the north elevation. Clark 1906 pp 27–28,
// pl VII, POX0119119 and Potter's transverse section distinguish the plain
// south additions of 1700–02 from the panelled medieval buttresses.
const right=pi/2,wood=new Color('#583423'),lip=new Color('#805336')
const square=(w,d,y)=>[[-w/2,y,-.006],[-w/2,y,d],[w/2,y,d],[w/2,y,-.006]]
function weather(f,y,w,d,next,drop){
  course(f,limestone,[[-w/2,y,0],[-w/2,y,d],[w/2,y,d],[w/2,y,0]],
    [[-.024,-.132],[.06,-.093],[.081,-.031],[.081,.015],[-.019,.062]],{range:185})
  loft(f,limestone,[square(w,d,y),square(w-.055,next,y+drop)],{smooth:false,range:380})
}

function pier(f,north){
  const depth=north?1.59:3.61
  f.block(0,depth/2,.96,depth)
  const turns=(w,d,draw)=>{
    draw(face(f,0,d),w)
    for(const k of sides)draw(face(f,k*w/2,d/2,k*right),d)
  }
  if(north)turns(.96,depth,divinityPlinth)
  const stages=north?[[1.59,4.06,.273],[1.38,7.12,.365],[1.105,10.28,.388],[.633,13.71,.606]]:
    [[3.61,4.624,1.464],[2.035,7.552,.602],[1.266,10.437,.547],[.626,13.69,.633]]
  let base=-.874
  for(const [i,[d,y,drop]] of stages.entries()){
    const w=.96-i*.067,high=y-base,next=stages[i+1]?.[0]??.384
    masonry(f,0,(base+y)/2,d/2,w,high,d,ash,0,'ashlar')
    weather(f,y,w,d,next,drop)
    if(north&&i<3){
      const b=i?base:1.082
      turns(w,d,(g,span)=>arcade(g,0,b,.006,span-.039,y-b-.12,Math.round(span/.406)))
    }
    base=y+drop
  }
  if(north){
    for(const k of sides){
      const cheek=face(f,k*.438,.694,k*right)
      order(cheek,[[-k*.616,4.302],[k*.605,5.294]],.068,.084,.041)
    }
  }
  f.box(0,14.391,.148,.704,.712,.45,honey)
  // Slender panelled square stem and crocketed stone spire beyond
  // the parapet. Six pairs of out-turned leaves step up the arrises.
  const axis=.083
  f=retain(f,'divinity-pinnacle')
  f.box(0,15.917,axis,.653,3.159,.653,honey)
  for(let j=0;j<4;j++)arcade(face(face(f,0,axis,j*right),0,.327),0,14.748,0,.602,2.659,2)
  f.box(0,17.462,axis,.78,.141,.78,pale)
  f.cyl(0,18.721,axis,.067,.446,2.439,honey,4,0,0,pi/4)
  for(let j=0;j<6;j++){
    const y=17.618+j*.378,r=.33-.043*j
    for(const k of sides)for(const i of sides){
      f.beam(k*r*.78,y,axis+i*r*.78,k*(r+.097),y+.094,axis+i*(r+.097),.09,honey)
      f.cyl(k*(r+.096),y+.116,axis+i*(r+.096),.076,.054,.117,pale,5)
    }
  }
  f.cyl(0,19.98,axis,.142,.068,.224,honey,6)
  f.cyl(0,20.162,axis,.025,.136,.159,pale,6)
}

function readingPair(f,gate){
  for(const k of sides)f.box(k*2.3625,11.08,-.36,.475,6.84,.72,ash)
  f.box(0,11.08,-.36,.95,6.84,.72,ash)
  const b=gate?8.659:8.293
  f.box(0,(13.786+b)/2,.093,.364,13.786-b,.246,honey)
  f.box(0,(10.232+b)/2,.239,.47,10.232-b,.124,ash)
  for(const y of [10.234,13.789])string(f,-.241,.241,y,.161)
  for(const k of sides){
    const l=gate?.528:0
    string(f,k>0?l:-2.27,k>0?2.27:-l,8.299)
    f.box(k*1.288,8.638,.077,1.728,.494,.184,ash)
    // Exposed tie ends seen against the narrow wall over each arch.
    f.box(k*.847,7.835,.026,.114,.114,.066,'#4e483c',0,pi/4)
  }
}

export function hallWalls(m){
  roof(m,26,10.94,14.56,1.18)
  divinityWindows(m)
  const pairs=sides.flatMap(k=>Array.from({length:10},(_,i)=>({x:(i-4.5)*2.6,z:k*5.47,yaw:k>0?0:pi})))
  light(m,{w:1.65,sill:8.94,top:13.62,n:2,ceiling:14.5,d:.72,rise:.632,bar:11.109},pairs)
  for(const k of sides){
    const g=face(m,0,k*5.47,k>0?0:pi)
    for(let i=-2;i<=2;i++)readingPair(face(g,5.2*i,0),k<0&&i===0)
    for(let i=0;i<6;i++){
      const x=(i-2.5)*5.2
      // Half a pier dies into each end wall. Only the four freestanding
      // buttresses project. Keep the re-entrants by the yard doors clear.
      const end=i===0||i===5,w=end?.48:.96,u=end?x-Math.sign(x)*.24:x
      g.box(u,3.38,-.36,w,8.56,.72,ash)
      g.block(u,-.36,w,.72)
      if(!end)pier(face(g,x,0),k<0)
    }
    g.box(0,14.519,-.2,26,.231,.713,ash)
    string(g,-13,13,14.421,.043)
    g.box(0,15.017,-.086,26,.953,.401,ash)
    for(let i=-9;i<=9;i++){
      const x=i*1.335
      g.box(x,15.755,-.087,.666,.58,.376,honey)
      g.box(x,16.043,-.086,.719,.075,.424,pale)
      if(i%2===0){
        g.box(x,14.408,.186,.236,.208,.255,shade)
        g.cyl(x,14.38,.337,.106,.059,.169,honey,6)
      }
    }
  }
}

// St John Hope, Archaeological Journal 71 (1914) pl I. The panelled
// platforms occupy only the western two bays. The front bench projects
// below the balusters. The free-standing forms have much lighter feet.
function baluster(f){
  revolve(f,wood,[[.746,.045],[.796,.045],[.818,.023],[.886,.041],[.94,.026],
    [1.021,.066],[1.081,.031],[1.147,.054],[1.204,.025],[1.273,.044],[1.312,.044]],
    {steps:mobile?5:7,range:48})
}

function bank(f,w){
  f.box(0,.425,-.267,w,.622,.66,oak)
  f.box(0,.593,.19,w,.107,.491,'#704324')
  f.box(0,.704,.01,w,.089,.162,dark)
  f.box(0,1.318,.01,w,.089,.162,oak)
  course(f,lip,[[-w/2,1.341,.01],[w/2,1.341,.01]],
    [[-.131,-.02],[.093,-.02],[.122,.03],[.113,.061],[-.131,.061]],{range:48})
  const posts=Math.ceil(w/1.94),bay=w/posts
  const turns=[]
  for(let i=0;i<=posts;i++){
    const x=i*bay-w/2
    f.box(x,.768,0,.152,1.23,.158,oak)
    f.box(x,1.31,.009,.206,.124,.211,dark)
    f.box(x,.468,.203,.093,.572,.366,dark)
    if(i===posts)continue
    const u=x+bay/2,n=Math.max(4,Math.round(bay/.176))
    f.box(u,.336,.067,bay-.176,.346,.034,dark)
    f.box(u,.343,.09,bay-.246,.26,.034,'#67422e')
    for(let j=0;j<n;j++)turns.push({x:x+.121+(bay-.242)*(j+.5)/n,z:.012})
  }
  repeatRelief(f,turns,baluster)
}

function rostrum(m,k){
  const f=face(m,-3.292,k*3.458,right)
  // Three faces, set forward of the end of each platform. The top
  // moulding turns a mitred corner instead of three overlapping caps.
  const plan=[[-.69,-.818],[-.69,.397],[.69,.397],[.69,-.818]]
  for(let i=0;i<3;i++){
    const [x,z]=plan[i],[u,v]=plan[i+1],w=Math.hypot(u-x,v-z)
    const g=face(f,(x+u)/2,(z+v)/2,Math.atan2(z-v,u-x))
    g.box(0,.823,-.019,w,1.391,.106,oak)
    for(const y of [.575,1.183]){
      g.box(0,y,.045,w-.192,.499,.049,dark)
      g.box(0,y,.079,w-.301,.399,.061,'#67402a')
      g.box(0,y,.114,w-.409,.312,.045,oak)
    }
    g.box(-w/2,.813,.037,.106,1.386,.112,dark)
  }
  course(f,lip,plan.map(([x,z])=>[x,1.507,z]),[[-.124,-.1],[.037,-.1],[.076,-.053],
    [.121,-.047],[.121,.013],[.158,.021],[.149,.064],[-.124,.064]],{range:48})
}

function form(m,x,z,w){
  m.box(x,.584,z,w,.076,.278,'#795038')
  m.box(x,.512,z,w-.137,.089,.134,oak)
  const count=Math.ceil(w/1.58)
  for(let i=0;i<=count;i++){
    const u=x+(w-.25)*(i/count-.5)
    for(const k of sides)m.beam(u,.548,z+k*.069,u,.118,z+k*.166,.061,oak)
    m.box(u,.27,z,.056,.065,.293,dark)
  }
  m.box(x,.281,z,w-.218,.054,.056,oak)
}

export function furnishings(m){
  for(const k of sides){
    bank(face(m,-7.729,k*3.018,k<0?0:pi),8.953)
    bank(face(m,-11.742,k*2.277,right),1.542)
    rostrum(m,k)
    // Front gallery and returned screen. The plain oak steps up to
    // the closed door stop at the same obstruction as the west wall.
    m.box(-7.826,.287,k*3.67,10.275,.349,1.657,oak)
    m.box(-12.344,.279,k*2.218,1.27,.336,1.6,oak)
    m.box(-7.861,.651,k*4.057,9.168,.112,.512,'#71482f')
    for(const x of [-12.29,-10.42,-7.831,-5.22,-3.565])m.box(x,.551,k*4.061,.089,.229,.484,dark)
    form(m,-7.33,k*1.98,3.93)
    form(m,6.592,k*4.065,7.279)
    for(const x of [-8.297,-5.897]){
      m.box(x,.902,k*3.133,.092,.722,.437,dark)
      m.beam(x,1.211,k*3.098,x,1.022,k*2.641,.095,oak)
      m.cyl(x,.818,k*2.641,.039,.052,.459,oak,7)
    }
  }
  for(let i=0;i<3;i++)m.box(-12.849+i*.296,.118+(3-i)*.068,0,.306,(3-i)*.136,2.936,dark)
}

export function seatsPlan(m){
  for(const k of sides){
    m.block(-7.826,k*3.565,10.275,1.942,false)
    m.obstacle(-12.065,k*2.148,1.857,1.629)
    m.obstacle(-3.292,k*3.458,1.026,1.38)
    m.obstacle(-7.33,k*1.98,3.93,.316)
    m.obstacle(6.592,k*4.065,7.279,.322)
  }
  m.obstacle(-12.555,0,.885,2.946)
}

// The threshold of Convocation House is closed in this reconstruction.
// The shaft, first head and window recess on the two ends share their
// axes. The central niche on the east side is empty.
function doors(m){
  for(const k of sides){
    const end=face(m,k*13,0,-k*right)
    for(const j of sides){
      blindEnd(end,j*2.956,2.29,.289,5.466,3)
      string(end,j*2.956-1.159,j*2.956+1.159,1.121,.076)
    }
    blindEnd(end,0,2.16,3.436,5.088,4)
    divinityNiches(end,k<0)
    if(k>0)continue
    const crown=head(1.08,2.216,1.195,.39)
    order(end,[[-1.08,.357],...crown,[1.08,.357]],.076,.131,.073)
    for(const j of sides){
      const x=.491*j
      end.box(x,1.39,.058,.971,1.903,.076,dark)
      for(const y of [.963,1.913]){
        end.box(x,y,.086,.844,.877,.073,oak)
        end.box(x,y,.121,.722,.764,.047,'#482e24')
      }
      end.box(j*.936,.895,.142,.203,.062,.061,'#372f26')
    }
    panel(end,[[-1.08,.418],...crown,[1.08,.418]],[],.048,.078,new Color(dark))
    for(const j of sides){
      order(end,[[j*1.092,2.224],[j*1.073,2.708],[j*1.132,2.979],[j*1.223,3.154]],.173,.064,.051)
      order(end,[[j*1.07,2.3],[j*.933,2.791],[j*.542,3.138],[0,3.381]],.125,.061,.06)
      for(const x of [.257,.757]){
        const top=x<.5?3.09:2.706
        end.box(x*j,(top+2.361)/2,.087,.405,top-2.361,.046,oak)
      }
    }
    end.box(.134,1.276,.18,.101,.239,.056,'#81603c')
    end.ball(.134,1.264,.245,.057,.061,.073,'#9d7c46')
  }
}

export function hallInterior(m){
  divinityVault(m)
  furnishings(m)
  doors(m)
  // Retain the hall's dusk lights. The lamp brackets are interpreted.
  for(const k of sides)for(const x of [-7.8,-2.6,2.6,7.8]){
    const f=face(m,x,4.75*k,k>0?pi:0)
    f.box(0,3.41,.44,.081,.064,.79,dark)
    f.beam(0,3.133,.328,0,3.408,.681,.039,dark)
    f.cyl(0,3.61,.77,.185,.135,.321,{gas:'#ffd89a'},8)
    f.cyl(0,3.436,.77,.146,.101,.069,dark,8)
  }
}
