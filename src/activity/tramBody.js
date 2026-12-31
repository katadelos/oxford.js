import {row,axis} from './coachMetal.js'
import {sides,black,iron,trim,gold,oak} from './coachGear.js'
import {leather,tan,panel} from './coachTrim.js'
import {moulding} from './cabinet.js'

// Taunt HWT 14758 (POX0103892), Cornmarket, 1907. A high light board
// over an open platform, stair to one side. J R Prentice, Tramway
// Postcard 132, records dark red and white and a mixed secondhand fleet.
// He tentatively identifies knifeboards on earlier double-deckers and
// longitudinal saloon seats on later cars. This combination is a
// reconstruction. Bay spacing, lining and trim are inferred.
const red='#77222b',cream='#f4e7cd',ruby='#942d33',dark='#5b1f24',ash='#bd874e'
export const tramPaint={red,cream,iron,gold,oak,line:'#c49042',steel:'#787974',leather,black,brass:trim}

const field=[[0,-.002],[.008,.008,dark],[.015,.015,ruby],[.026,.016,red],
  [.032,.016,gold],[.035,.013,red],[.041,.005,dark],[.05,.002,ruby],[.053,.002,trim]]
const sash=[[0,-.039],[0,.008,tan],[.005,.015,oak],[.014,.016,ash],[.019,.014,oak],
  [.024,.005,tan],[.028,.004,oak],[.031,-.005,black],[.03,-.038,oak],[0,-.039,tan]]

function light(f,k,face,a,b,low,high,r){
  moulding(f,k,face,a,b,low,high,r,sash)
  f.pane([[face(a+.024,low+.022,-.015),face(b-.024,low+.022,-.015)],
    [face(a+.024,high-.022,-.015),face(b-.024,high-.022,-.015)]])
}

// The raised panels follow the whole curve of the waist. A little
// hollow under the polished capping throws a shadow above the line.
function waist(f,k){
  const breadth=y=>.968-.171*(y-1.296)**2
  const face=(x,y,d)=>[x,y,k*(breadth(y)+d)]
  panel(f,0,1.126,0,3.799,.776,.073,red,(x,y,z)=>[x,y,k*(breadth(y+1.126)-.0365)+z])
  for(let i=-1;i<=1;i++){
    const a=1.25*i-.61,b=1.25*i+.61
    moulding(f,k,face,a,b,.831,1.432,.087,field)
    for(const x of [a+.08,b-.08])
      for(const y of [.916,1.35])
        f.turn(face(x,y,.002),[0,0,k],trim,[[0,.011],[.002,.011],[.005,0]],9)
  }
  for(const [y,h,d,c] of [[.775,.078,.018,dark],[.808,.019,.025,ruby],[.812,.006,.027,gold],
    [1.467,.007,.006,gold],[1.483,.014,.009,dark],[1.517,.041,.033,oak],[1.547,.021,.031,ash]]){
    const z=breadth(y)+d
    f.box(0,y,k*(z-.033),3.825,h,.066,c)
  }
  for(const y of [1.516,1.547])f.bar(face(-1.914,y,.03),face(1.914,y,.03),y===1.516?.012:.009,oak)
  // The dark trim runs behind the lower seats, protected by a high
  // varnished rail where the passengers' shoulders rest.
  for(let i=0;i<36;i++)f.box((i-17.5)*.102,1.183,k*.872,.099,.675,.032,i%3?oak:tan)
  f.box(0,1.518,k*.904,3.701,.068,.139,oak)
  f.bar([-1.844,1.52,k*.833],[1.844,1.52,k*.833],.02,ash)
}

function windows(f,k){
  const face=(x,y,d)=>[x,y,k*(.965+d)]
  f.box(0,2.641,k*.94,3.818,.236,.108,cream)
  f.box(0,2.648,k*.872,3.733,.171,.035,oak)
  for(const [y,c,r] of [[2.54,dark,.012],[2.566,trim,.005],[2.726,red,.006]]){
    f.bar([-1.932,y,k*.993],[1.932,y,k*.993],r,c)
  }
  for(let i=-3;i<=3;i++){
    const x=i*.625
    f.box(x,2.045,k*.928,.065,1.009,.099,cream)
    f.box(x,2.043,k*.87,.059,1.014,.033,oak)
    for(const j of sides)
      f.bar([x+j*.023,1.562,k*.979],[x+j*.023,2.506,k*.979],.006,ash)
    f.box(x,1.582,k*.937,.085,.055,.118,cream)
    f.box(x,2.502,k*.934,.104,.049,.128,cream)
    f.box(x,2.54,k*.948,.118,.021,.119,red)
    if(i===3)continue
    const a=x+.03,b=x+.595,u=x+.3125
    light(f,k,face,a,b,1.554,2.315,.038)
    light(f,k,face,a,b,2.321,2.533,.074)
    f.box(u,2.32,k*.934,b-a,.029,.087,cream)
    f.bar([a,2.323,k*.98],[b,2.323,k*.98],.006,trim)
    // A small top light on two pivot catches and a rising sash below.
    for(const d of sides){
      const p=u+.163*d
      f.box(p,2.339,k*.976,.076,.018,.011,trim)
      f.bar([p-.025,2.329,k*.984],[p+.025,2.329,k*.984],.007,gold)
      f.box(u+.044*d,1.578,k*.919,.022,.034,.014,trim)
      f.bar([u+.044*d,1.578,k*.916],[u+.044*d,1.598,k*.875],.006,gold)
    }
    f.bar([u-.049,1.599,k*.875],[u+.049,1.599,k*.875],.006,gold)
  }
}

// Through gangway. Both platform screens stop short of the doors.
// Mount the narrow stops inside the jamb, leaving the aisle clear.
function bulkhead(f,d){
  const face=(z,y,r)=>[d*(1.912+r),y,z]
  for(const k of sides){
    const z=k*.62
    f.box(d*1.873,1.127,z,.078,.779,.632,red)
    const a=k>0?.323:-.915,b=k>0?.915:-.323
    moulding(f,-d,face,a,b,.828,1.452,.068,field)
    f.box(d*1.877,1.525,z,.127,.051,.67,oak)
    light(f,-d,face,a,b,1.55,2.522,.084)
    for(const u of [.304,.916]){
      f.box(d*1.872,2.052,k*u,.084,1.007,.063,cream)
      f.box(d*1.827,2.058,k*u,.021,1.019,.034,oak)
    }
    f.box(d*1.883,1.409,k*.299,.111,1.341,.046,oak)
    for(const y of [1.121,1.873]){
      f.turn([d*1.934,y,k*.326],[d,0,0],trim,[[-.01,.027],[.007,.026],[.013,.01],[.068,.01]],12)
    }
    f.bar([2.001*d,1.115,k*.326],[2.001*d,1.879,k*.326],.013,gold)
    f.box(1.864*d,2.652,z,.099,.243,.646,cream)
    f.box(1.913*d,2.542,z,.031,.027,.646,red)
    for(let i=0;i<4;i++)
      f.box(1.918*d,2.597+.031*i,z,.021,.022,.403,oak,0,d*.53)
    // Gussets under the platform roof carry its projecting corners.
    // Leave the aft stair clear where there is no overhang.
    if(d<0&&k>0)continue
    f.pipe([[1.9*d,2.417,k*.922],[1.946*d,2.554,k*.922],[2.043*d,2.678,k*.922],
      [2.315*d,2.756,k*.922]],.025,cream,10,16)
    f.ring([2.006*d,2.665,k*.923],axis.z,.082,.01,trim,22,7)
  }
  f.box(1.872*d,2.655,0,.104,.228,.595,cream)
  f.box(1.872*d,2.529,0,.115,.057,.621,oak)
  f.box(1.877*d,.747,0,.116,.014,.56,trim)
  for(const z of [-.149,0,.149])f.ball(1.877*d,.754,z,.009,.004,.009,black)
}

// A near-side paraffin lamp at each end, seen both from inside the
// saloon and through the end light. Placement after the comparable
// Milnes car of 1897 (Picture the Past DCHQ002700, Chesterfield).
function saloonLamp(f,d){
  const x=d*1.716,z=-d*.637,y=2.326,p=[x,y,z]
  f.box(d*1.818,2.588,z,.022,.119,.126,oak)
  for(const k of sides){
    const u=z+.042*k
    f.bar([1.832*d,2.621,u],[x,2.621,u],.01,iron)
    f.bar([x,2.621,u],[x,2.523,u],.009,trim)
    f.ball(d*1.803,2.559,u,.004,.008,.008,gold)
    f.pipe([[x,y-.119,z+k*.043],[x,y-.097,z+k*.1],
      [x,y+.076,z+k*.1],[x,y+.111,z+k*.061]],.006,trim,7,12)
  }
  const lathe=(c,section)=>f.turn(p,axis.y,c,section,20)
  lathe(iron,[[.089,.017],[.092,.102],[.112,.106],[.155,.047],[.188,.044],
    [.195,.058],[.209,.059],[.22,.043],[.224,0]])
  lathe(black,[[-.166,0],[-.163,.037],[-.144,.057],[-.132,.094],[-.113,.095],
    [-.097,.084],[-.094,0]])
  for(const h of [-.109,.087])
    lathe(gold,[[h,.078],[h+.003,.091],[h+.01,.091],[h+.016,.077]])
  lathe(trim,[[-.1,.056],[-.078,.044],[-.073,.025],[-.052,.017],[-.048,.026],
    [-.037,.022],[-.037,0]])
  lathe(leather,[[-.04,.007],[-.024,.005],[-.023,0]])
  f.lens(p,axis.y,[[-.1,.051],[-.082,.073],[-.053,.079],[.018,.078],[.054,.062],
    [.099,.057]],24)
}

function saloon(f){
  f.box(0,.673,0,3.82,.07,1.86,dark)
  for(let j=-9;j<=9;j++)f.box(0,.724,j*.096,3.82,.04,.094,j%4?oak:tan)
  for(let j=-4;j<=4;j++)f.box(0,.751,j*.079,3.628,.014,.046,tan)
  for(const k of sides){
    waist(f,k)
    windows(f,k)
    bulkhead(f,k)
    saloonLamp(f,k)
    f.box(0,.924,k*.674,3.643,.34,.331,oak)
    f.box(0,.914,k*.499,3.634,.247,.022,tan)
    for(let i=-2;i<=2;i++){
      const x=i*.709
      f.box(x,.914,k*.484,.051,.287,.016,oak)
      f.box(x,1.087,k*.677,.068,.074,.441,dark)
    }
    for(let i=0;i<6;i++)
      f.box(0,1.124,k*(.489+i*.065),3.634,.046,.062,ash)
    f.bar([-1.816,1.127,k*.456],[1.816,1.127,k*.456],.024,oak)
    for(const d of sides){
      f.placed(.911*d,0,k*.657,0,()=>{
        f.box(0,1.154,0,1.812,.046,.414,leather)
        for(const z of [-.206,.206])f.bar([-.901,1.163,z],[.901,1.163,z],.009,tan)
      })
    }
    // Ceiling grip rail with leather straps beside the gangway.
    f.bar([-1.84,2.551,k*.386],[1.84,2.551,k*.386],.016,gold)
    for(let i=-2;i<=2;i++){
      const x=i*.68,z=.386*k
      f.turn([x,2.552,z],axis.y,trim,[[0,.016],[.032,.018],[.043,.009],
        [.164,.01],[.177,.028],[.224,.031]],12)
      f.pipe([[x-.049,2.566,z],[x-.054,2.505,z],[x-.079,2.359,z],[x,2.331,z],
        [x+.079,2.359,z],[x+.054,2.505,z],[x+.049,2.566,z]],.013,leather,7,23)
      f.bar([x-.052,2.561,z],[x+.052,2.561,z],.014,tan)
      f.bar([x-.061,2.34,z],[x+.061,2.34,z],.015,ash)
    }
  }
}

// The platform ceiling continues the cambered saloon ceiling. Its
// soffit rises in the centre, the walking deck above stays level.
// Carry the drip bead round the stair well as well as both eaves.
function canopy(f){
  const skin=(x,z)=>[x,2.794-.042*z*z,z]
  for(const [a,b,L,R] of [[-1.91,2.765,-.989,.989],[-2.765,-1.91,-.989,.38]]){
    const count=Math.ceil((R-L)/.083)
    f.box((a+b)/2,2.844,(L+R)/2,b-a,.1,R-L,oak)
    for(let i=0;i<count;i++){
      const z=L+(R-L)*i/count,Z=L+(R-L)*(i+1)/count
      const section=x=>[[x,2.81,z],skin(x,z+.003),skin(x,Z-.003),[x,2.81,Z]]
      f.sheet(i%3?cream:'#edddb9',[section(b),section(a)],true)
    }
    for(let i=0;i<count;i++){
      const w=(R-L)/count,z=L+(i+.5)*w
      f.box((a+b)/2,2.912,z,b-a,.042,w-.003,i%3?oak:tan)
    }
  }
  // Ceiling ribs springing from the saloon posts.
  for(let i=-4;i<=4;i++){
    const x=i*.625
    const z=i===-4?.358:.973
    const rib=row(20,t=>{
      const p=skin(x,-.973+t*(z+.973))
      p[1]-=.005
      return p
    })
    f.pipe(rib,.023,oak,9,22)
    for(const d of sides){
      const p=rib[d<0?0:20]
      f.box(x,p[1],p[2],.094,.053,.056,dark)
    }
  }
  // Fascia and drip. The butt ends are mitred underneath the
  // independent corner upright of the top deck.
  function cornice(a,b,k,along){
    const u=(a+b)/2
    for(const [h,t,w,c] of [[2.766,.029,.043,cream],[2.792,.024,.065,ruby],
      [2.843,.085,.05,red],[2.816,.006,.056,gold],[2.871,.006,.056,trim],
      [2.9,.033,.065,dark],[2.917,.014,.071,oak]]){
      if(along)f.box(u,h,k,b-a,t,w,c)
      else f.box(k,h,u,w,t,b-a,c)
    }
  }
  cornice(-2.774,2.774,-.989,true)
  cornice(-1.91,2.774,.989,true)
  cornice(-.974,.974,2.744,false)
  cornice(-.974,.38,-2.744,false)
  cornice(.38,.989,-1.901,false)
  cornice(-2.774,-1.91,.368,true)
  f.box(-2.339,2.934,.353,.856,.009,.059,trim)
  f.box(-1.88,2.934,.687,.058,.009,.621,trim)
}

// Steam-bent slats painted on their edges with the exposed timber
// polished by use. The two banks share one frame. End irons and open
// cast brackets leave daylight visible between floor and seat.
function knifeboard(f){
  const a=-2.093,b=2.197,mid=(a+b)/2
  f.box(mid,3.06,0,b-a,.226,.075,dark)
  f.bar([a,3.848,0],[b,3.848,0],.045,oak,18)
  for(const k of sides){
    f.box(mid,3.241,k*.36,b-a,.109,.047,red)
    f.box(mid,3.219,k*.385,b-a,.008,.004,trim)
    for(let i=0;i<7;i++){
      const z=.044+.056*i
      f.box(mid,3.336,k*z,b-a,.034,.051,i%3?oak:ash)
    }
    f.bar([a,3.325,.411*k],[b,3.325,.411*k],.025,ash)
    for(let i=0;i<6;i++){
      const y=3.387+i*.078,z=.08-i*.009
      f.box(mid,y,k*z,b-a,.07,.026,i%3?oak:ash,0,0,-k*.114)
    }
    for(let i=0;i<=6;i++){
      const x=a+.027+(b-a-.054)*i/6
      f.box(x,3.292,k*.216,.048,.054,.371,iron)
      f.box(x,2.959,k*.075,.116,.052,.12,red)
      f.pipe([[x,2.97,k*.096],[x,3.107,k*.12],[x,3.249,k*.113],
        [x,3.342,k*.06],[x,3.81,k*.014]],.018,iron,9,20)
      f.pipe([[x,3.044,k*.106],[x,3.157,k*.138],[x,3.235,k*.247],[x,3.267,k*.378]],.015,iron,8,14)
      f.ring([x,3.203,k*.172],axis.x,.052,.01,red,18,6)
      for(const z of [.077,.369])f.ball(x,3.354,k*z,.008,.003,.008,trim)
      for(const j of [0,2,5]){
        const y=3.387+j*.078
        f.turn([x,y,k*(.09-j*.009)],[0,0,k],trim,[[0,.006],[.004,.006],[.006,0]],7)
      }
    }
  }
  for(const x of [a,b]){
    f.box(x,3.24,0,.061,.091,.776,red)
    f.box(x,3.582,0,.048,.473,.103,oak)
    f.pipe([[x,3.326,-.404],[x,3.481,-.4],[x,3.536,-.328],[x,3.579,-.092],
      [x,3.599,0],[x,3.579,.092],[x,3.536,.328],[x,3.481,.4],[x,3.326,.404]],.019,iron,10,36)
    f.turn([x,3.846,0],axis.x,trim,[[-.018,.039],[-.017,.048],[.017,.048],[.018,.039]],16)
  }
}

// The kerb is high enough to retain a sliding shoe. Fix the rail
// through the kerb into the floor crosspieces. The top bend sweeps
// round the platform corner without a projecting finial.
function post(f,x,z){
  const p=[x,2.93,z]
  f.turn(p,axis.y,iron,[[0,.043],[.029,.044],[.041,.034],[.1,.024],[.127,.016],
    [.508,.013],[.85,.013],[.901,.02],[.924,.019]],12)
  for(const h of [.096,.521,.882]){
    f.turn([x,2.93+h,z],axis.y,trim,[[0,.017],[.004,.022],[.011,.022],[.016,.017]],11)
  }
}

function topRail(f){
  for(const k of sides){
    const a=k>0?-1.91:-2.533,b=2.533,z=.956*k
    f.box((a+b)/2,2.979,z,b-a,.101,.051,red)
    f.box((a+b)/2,3.027,z,b-a,.013,.056,ash)
    post(f,a,z)
    post(f,b,z)
    if(k<0)post(f,-1.91,z)
    for(let i=-2;i<=3;i++)post(f,i*.625,z)
    // Lower diagonal braces bolt through alternate sockets.
    for(let i=-3;i<3;i++){
      const x=i===-3?-1.91:i*.625
      f.bar([x,3.073,k*.945],[(i+1)*.625,3.44,k*.945],.009,iron,7)
    }
    for(const h of [3.455,3.856]){
      f.bar([a,h,z],[b,h,z],h>3.5?.022:.014,h>3.5?oak:iron,12)
      for(let i=-3;i<=3;i++){
        const x=i===-3?-1.91:i*.625
        f.turn([x,h,z],axis.x,h>3.5?trim:iron,[[-.024,.019],[-.023,.025],[.023,.025],[.024,.019]],12)
      }
    }
  }
  for(const d of sides){
    const x=2.676*d,a=-.813,b=d<0?.38:.813
    f.box(x,2.979,(a+b)/2,.052,.101,b-a,red)
    f.box(x,3.027,(a+b)/2,.056,.013,b-a,ash)
    for(const z of [a,-.286,b])post(f,x,z)
    if(d>0)post(f,x,.286)
    for(const k of sides){
      if(d<0&&k>0)continue
      const bend=(y,r)=>row(10,t=>{
        const angle=t*Math.PI/2
        return [d*(2.533+r*Math.sin(angle)),y,k*(.813+r*Math.cos(angle))]
      })
      const corner=[bend(2.932,.117),bend(3.028,.117),bend(3.028,.169),bend(2.932,.169)]
      f.sheet(red,k*d>0?corner.reverse():corner,false,true)
      f.pipe(bend(3.027,.143),.013,ash,7,10)
      for(const h of [3.455,3.856])
        f.pipe(bend(h,.143),h>3.5?.022:.014,h>3.5?oak:iron,12,14)
    }
    for(const h of [3.455,3.856])
      f.bar([x,h,a],[x,h,b],h>3.5?.022:.014,h>3.5?oak:iron,12)
  }
}

// Independent signboards, with the type applied to the flat face
// inside the painted frame. Clamp the backs to the railing uprights.
function boards(f){
  const border=[[0,-.022],[0,.003,dark],[.008,.012,ruby],[.022,.012,red],
    [.026,.012,gold],[.03,.003,red],[.034,0,dark]]
  for(const k of sides){
    const z=k<0?-.236:0
    f.box(2.73*k,3.489,z,.036,.542,1.038,cream)
    moulding(f,-k,(u,y,d)=>[k*(2.748+d),y,u],z-.52,z+.52,3.218,3.76,.041,border)
    for(const u of [z-.382,z+.382]){
      f.box(k*2.703,3.493,u,.034,.505,.039,oak)
      f.box(k*2.675,3.452,u,.044,.047,.11,iron)
    }
    f.box(0,3.247,k*.986,3.63,.318,.024,cream)
    moulding(f,k,(x,y,d)=>[x,y,k*(.998+d)],-1.815,1.815,3.088,3.406,.04,border)
    for(let i=-2;i<=2;i++)
      f.box(i*.625,3.242,k*.961,.056,.114,.033,iron)
  }
}

export function tramBody(f){
  saloon(f)
  canopy(f)
  knifeboard(f)
  topRail(f)
  boards(f)
}
