import {axis,arc,row} from './coachMetal.js'
import {bit,terret,traceEye,band} from './harness.js'
import {tramPaint} from './tramBody.js'

const {red,cream,iron,gold,oak,line,steel,leather,black,brass}=tramPaint
const sides=[-1,1],pi=Math.PI

// carfaxTram.js sets the working face 609.6 mm off centre. Put the
// polished table over the head of the rail, the thin flange in its slot.
// The wheel, nave and shaft turn together inside stationary axleboxes.
export function truckWheel(f){
  f.bar([0,0,-.829],[0,0,.829],.039,iron,16)
  for(const s of sides)f.placed(0,0,.635*s,s<0?pi:0,()=>{
    const c=[0,0,0]
    f.turn(c,axis.z,steel,[[-.052,.28,.48],[-.052,.322,.6],[-.049,.334],[-.043,.339],
      [-.034,.339],[-.029,.335],[-.026,.324],[-.022,.321],[.032,.319],[.039,.312],
      [.039,.285,.55],[.035,.281,.6],[-.052,.28,.48]],44)
    f.turn(c,axis.z,iron,[[-.035,.247],[-.035,.283],[.034,.283],[.034,.272],
      [.028,.266],[.026,.247],[-.035,.247]],40)
    f.turn(c,axis.z,iron,[[-.091,.038],[-.091,.066],[-.085,.072],[-.053,.074],
      [-.036,.09],[.035,.09],[.046,.08],[.049,.062],[.093,.057],[.093,.037]],24)
    f.turn(c,axis.z,steel,[[.071,.056],[.071,.062],[.085,.062],[.088,.056]],24)
    for(let i=0;i<10;i++){
      const a=pi*i/5,dx=Math.cos(a),dy=Math.sin(a)
      const sections=[[.076,.032,.028],[.103,.02,.023],[.192,.014,.021],
        [.23,.017,.023],[.256,.03,.025]]
      f.sheet(iron,sections.map(([r,w,b])=>arc(8,u=>[
        r*dx-w*dy*Math.cos(u),r*dy+w*dx*Math.cos(u),b*Math.sin(u)
      ])),true)
    }
  })
}

// Each shoe hangs from its own pin. The pull rods work the crossheads
// between the wheels, leaving the outside face free for the springs.
function runningGear(f){
  for(const x of [-1.81,-.74,0,.74,1.81])f.box(x,.584,0,.112,.104,1.767,iron)
  for(const k of sides)f.bar([k*.861,.264,-.684],[k*.861,.264,.684],.022,iron)
  for(const s of sides){
    const z=s*.814
    f.box(0,.571,z,4.2,.131,.069,iron)
    for(const y of [.513,.628])f.box(0,y,z,4.214,.019,.115,black)
    f.box(0,.602,.94*s,3.884,.081,.067,red)
    f.box(0,.62,.975*s,3.89,.009,.008,line)
    f.bar([-.876,.244,.47*s],[.876,.244,.47*s],.016,iron)
    f.box(0,.244,.47*s,.21,.049,.045,steel)
    for(const k of sides){
      const x=1.22*k
      f.box(x,.336,z,.174,.159,.176,black)
      f.box(x,.33,z+.087*s,.154,.135,.024,iron)
      f.turn([x,.334,z+.096*s],[0,0,s],steel,[[0,.061],[.015,.063],[.02,.056],
        [.02,.048,.48],[.027,.046,.62],[.036,.028],[.036,0]],16)
      f.box(x,.411,z+.074*s,.144,.027,.085,steel,0,0,-.17*s)
      f.box(x,.214,z,.308,.025,.093,iron)
      for(const d of sides){
        f.box(x+d*.108,.365,z,.037,.316,.129,iron)
        f.box(x+d*.108,.356,z+.071*s,.051,.286,.017,steel)
        f.beam(x+d*.122,.318,z,x+d*.312,.509,z,.031,iron)
        for(const y of [.229,.486,.567])
          f.bar([x+d*.109,y,z+.033*s],[x+d*.109,y,z+.089*s],.019,steel,6)
        // Graduated leaves dip under load, with a rolled eye at the shackle.
        for(let i=0;i<5;i++){
          const reach=.46-.062*i
          for(let j=0;j<4;j++){
            const u=reach*j/4,v=reach*(j+1)/4
            f.box(x+d*(u+v)/2,.477-.014*i+.147*(u*u+v*v),z,
              Math.hypot(v-u,.294*(v*v-u*u))+.001,.012,.113,steel,0,d*Math.atan(.294*(u+v)))
          }
        }
        const p=x+d*.457
        f.box(p,.545,z,.064,.123,.136,iron)
        f.bar([p,.541,z-.077],[p,.541,z+.077],.022,steel)
        f.bar([p,.541,z+.075*s],[p,.541,z+.088*s],.014,brass,6)
      }
      f.box(x,.453,z,.086,.085,.132,black)
      const shoe=row(10,t=>[x-k*.348*Math.cos(.76*t-.42),.336+.348*Math.sin(.76*t-.42),s*.635])
      f.pipe(shoe,.022,iron,8,10)
      f.beam(.808*k,.544,.694*s,.865*k,.249,.694*s,.036,steel)
      f.beam(.861*k,.265,.626*s,.808*k,.382,.626*s,.041,iron)
    }
  }
}

// Sweep the front boards and their beading round the corner together.
// Each path runs from the left return towards the right as seen by the
// driver. The stair occupies the omitted return at the other end.
function dashboard(f,front){
  const bend=s=>row(9,t=>{
    const a=pi*(s<0?1-t:t)/2
    return [2.53+.214*Math.cos(a),s*(.718+.214*Math.sin(a)),Math.cos(a),s*Math.sin(a)]
  })
  const path=front?[...bend(-1),...row(18,t=>[2.744,.718*(2*t-1),1,0]).slice(1,-1),...bend(1)]
    :[...row(5,t=>[2.744,.344+t*.374,1,0]).slice(0,-1),...bend(1)]
  function stripe(y,h,d,D,tint){
    const profile=[[d,y],[d,y+h],[D,y+h],[D,y]]
    f.sheet(tint,profile.map(([r,b])=>path.map(([x,z,u,v])=>[x+r*u,b,z+r*v])),false,true)
  }
  stripe(.634,.114,-.058,.033,iron)
  stripe(.677,.056,.034,.04,red)
  stripe(.742,.766,-.023,.021,red)
  stripe(.746,.046,-.027,.029,black)
  stripe(1.459,.058,-.036,.035,oak)
  for(const y of [.812,1.428])stripe(y,.011,.02,.024,gold)
  for(const y of [.836,1.41])stripe(y,.004,.02,.024,line)
  for(const z of front?[-.699,.699]:[.363,.699]){
    f.box(2.768,1.123,z,.006,.614,.011,gold)
    for(const y of [.869,1.37])f.ball(2.771,y,z,.007,.012,.012,brass)
  }
  for(const y of [.751,1.49,1.523])
    f.pipe(path.map(([x,z,u,v])=>[x+(y===1.523?0:.029)*u,y,z+(y===1.523?0:.029)*v]),
      y===1.523?.022:.009,y===1.523?leather:brass,8,path.length*2)
}

function stanchion(f,x,z){
  f.turn([x,0,z],axis.y,iron,[[.724,.045],[.792,.045],[.806,.028],[.89,.022],
    [1.466,.019],[1.546,.024],[1.585,.02],[2.612,.018],[2.7,.029],[2.72,.044],[2.76,.044]],12)
  for(const y of [.796,1.52,1.572,2.697])
    f.turn([x,y,z],axis.y,brass,[[-.012,.023],[-.01,.033],[.009,.033],[.013,.023]],12)
  f.turn([x,0,z],axis.y,brass,[[.908,.019],[.925,.024],[1.439,.024],[1.457,.019]],14)
}

function platform(f,front){
  f.box(2.222,.678,0,.624,.08,1.894,iron)
  f.box(2.61,.678,0,.186,.08,front?1.434:1.66,iron)
  for(let i=0;i<14;i++){
    const z=(i-6.5)*.134
    const r=Math.max(0,Math.abs(z)+.064-.714)
    const x=2.52+Math.sqrt(.226**2-r*r)
    f.box((x+1.91)/2,.729,z,x-1.91,.03,.13,oak)
  }
  dashboard(f,front)
  for(const s of sides){
    f.beam(1.664,.552,s*.757,2.653,.62,s*.701,.094,iron)
    if(!front&&s<0)continue
    const z=.932*s
    stanchion(f,2.562,z)
    f.box(2.288,.691,z,.76,.097,.042,red)
    f.box(2.288,.728,z,.759,.028,.05,brass)
    f.box(2.29,.401,1.073*s,.706,.052,.264,iron)
    for(let i=0;i<4;i++)f.box(2.29,.428,(.976+i*.064)*s,.69,.02,.059,oak)
    f.box(2.29,.415,1.202*s,.707,.044,.017,steel)
    for(const x of [2.023,2.557]){
      f.pipe([[x,.651,.804*s],[x,.631,.912*s],[x,.466,.966*s],
        [x,.385,1.019*s],[x,.38,1.18*s]],.023,iron)
      f.beam(x,.612,.867*s,x,.38,1.127*s,.022,iron)
      for(const h of [.416,.689])f.bar([x,h,(h>.5?.94:1.205)*s],[x,h,(h>.5?.963:1.222)*s],.013,brass,6)
    }
    f.pipe([[1.91,.819,.917*s],[1.982,.921,.974*s],[1.982,1.552,.974*s],
      [1.91,1.674,.917*s]],.016,brass)
    for(const y of [.819,1.674])f.bar([1.874,y,.917*s],[1.926,y,.917*s],.031,iron)
  }
}

// Taunt, Cornmarket 1907, POX0103892 shows the open stair climbing
// round the dash on the right of the rear platform. The winders, rise
// and carrying irons here are a reconstruction. Lay out both the tread
// and the two helical strings from the same walking line.
function stair(f){
  const rise=(2.933-.744)/11
  function point(u,y,r){
    const a=Math.max(0,Math.min(1,(u-2)/7))*pi
    const run=Math.max(0,2-u,u-9)*.175
    return [-2.877+run-r*Math.sin(a),y,.31-r*Math.cos(a)]
  }
  // A skirt returns below the treads, leaving the bottom step open.
  const sweep=row(32,t=>1.25+t*9.75)
  function edge(colour,profile){
    f.sheet(colour,profile.reverse().map(([r,y])=>sweep.map(u=>point(u,y,r))),false,true)
  }
  edge(red,[[.635,.664],[.635,1.466],[.656,1.466],[.656,.664]])
  edge(iron,[[.628,.628],[.628,.756],[.663,.756],[.663,.628]])
  edge(oak,[[.626,1.455],[.626,1.511],[.665,1.511],[.665,1.455]])
  for(const y of [.803,1.415])edge(gold,[[.655,y],[.655,y+.012],[.659,y+.012],[.659,y]])
  f.pipe(sweep.map(u=>point(u,1.515,.646)),.019,leather,8,36)
  for(const z of [-.224,.628]){
    f.beam(-1.859,.531,z,-3.239,.692,z,.094,iron)
    f.beam(-2.073,.433,z,-3.093,.658,z,.037,iron)
  }
  f.box(-2.05,.497,.202,.075,.229,1.245,iron)
  f.sheet(iron,[[0,.647],[.644,.647],[.644,.726],[0,.726]]
    .map(([r,y])=>row(32,t=>point(1.25+t*9.75,y,r))),false,true)
  // A spare hitch under the trailing dash. The horses would be
  // changed round to this end to make the return journey.
  f.box(-3.273,.599,.31,.498,.085,.14,iron)
  f.box(-3.52,.606,.31,.076,.154,.223,iron)
  f.ring([-3.571,.591,.31],axis.y,.061,.014,steel,18,6)
  for(const z of [.225,.395])f.bar([-3.551,.607,z],[-3.569,.607,z],.014,brass,6)
  for(const r of [.088,.597]){
    const p=[[r-.012,.652],[r+.012,.652],[r+.012,.757],[r-.012,.757]]
    f.sheet(iron,p.map(([d,y])=>row(38,t=>point(11*t,y+rise*11*t,d))),false,true)
  }
  // Plank ends radiate from the newel. Preserve full tread depth at
  // the outside and carry the non-slip strip round the nosing.
  for(let i=0;i<11;i++){
    const h=.744+(i+1)*rise
    const board=(d,D,y,Y,tint)=>f.sheet(tint,[[.624,y],[.624,Y],[.057,Y],[.057,y]]
      .map(([r,v])=>row(5,t=>point(i+d+(D-d)*t,v,r))),false,true)
    board(0,.99,h-.044,h,oak)
    board(0,.075,h-.017,h+.001,brass)
    for(const r of [.093,.594]){
      const a=point(i+.03,h-.242,r),b=point(i+.03,h-.023,r)
      f.bar(a,b,.017,iron)
      f.ball(...b,.026,.018,.026,steel)
    }
    const a=point(i,h-.042,.059),b=point(i,h-.042,.62)
    f.beam(...a,...b,.046,oak)
  }
  for(const z of [.421,.928])
    f.beam(-1.891,2.657,z,-2.451,2.87,z,.042,iron)
  f.box(-2.221,2.885,.671,.622,.055,.592,iron)
  f.box(-2.22,2.941,.958,.626,.171,.051,red)
  f.box(-2.22,3.027,.958,.626,.013,.056,oak)
  for(let i=0;i<5;i++)f.box(-2.22,2.921,.432+i*.119,.621,.024,.115,oak)
  for(const outer of [false,true]){
    const r=outer?.613:.083
    const last=outer?11:10,levels=outer?[.522,.924]:[.924]
    for(const offset of levels){
      const rail=row(27,t=>point(last*t,.744+offset+rise*last*t,r))
      rail.unshift(point(0,1.298,r))
      rail.push([outer?-1.91:-2.676,2.933+offset,outer?.956:.38])
      f.pipe(rail,offset>.6?.022:.012,offset>.6?brass:iron,9,54)
    }
    for(let i=0;i<=last;i++){
      const y=.744+i*rise+.924
      const a=point(i,y-.943,r),b=point(i,y-.013,r)
      f.bar(a,b,i?.012:.021,iron)
      if(!(i%2))f.ball(...b,.026,.026,.026,brass)
    }
  }
  f.bar([-2.889,.681,.31],[-2.889,3.619,.31],.043,iron)
  f.bar([-2.889,3.619,.31],[-2.676,3.857,.38],.019,brass)
  for(const y of [1.005,2.827,3.612])f.ring([-2.889,y,.31],axis.y,.047,.009,brass,12,6)
}

// Screw brake, pawl and handle. The crank sits to the driver's left,
// with the drawbar running underneath the platform to the brake gear.
function brake(f){
  const x=2.57,z=-.409
  f.turn([x,0,z],axis.y,iron,[[.435,.028],[.722,.028],[.731,.093],[.773,.093],
    [.801,.056],[.819,.048],[1.527,.038],[1.549,.046],[1.571,.046],[1.583,.034],
    [1.777,.031],[1.801,.036],[1.829,.036],[1.829,0]],18)
  f.box(2.643,1.473,z,.16,.055,.083,iron)
  f.turn([x,0,z],axis.y,brass,[[1.434,.038],[1.442,.05],[1.512,.05],[1.524,.038]],16)
  f.turn([x,0,z],axis.y,steel,[[1.567,.024],[1.567,.092],[1.6,.092],[1.6,.024]],20)
  for(let i=0;i<15;i++){
    const a=i*pi*2/15
    f.box(x+.093*Math.cos(a),1.584,z+.093*Math.sin(a),.014,.034,.02,steel,-a+.34)
  }
  f.beam(2.711,1.585,-.54,2.616,1.585,-.495,.027,brass)
  f.beam(x,1.79,z,2.433,1.79,-.553,.038,steel)
  f.turn([2.433,1.79,-.553],axis.y,oak,[[-.022,0],[-.022,.021],[.02,.027],[.038,.023],
    [.131,.032],[.165,.026],[.17,0]],14)
  for(const h of [1.809,1.949])f.cyl(2.433,h,-.553,.028,.028,.014,brass,12)
  f.bar([x,.431,z],[2.307,.346,z],.028,steel)
  f.bar([2.307,.346,z],[.861,.265,-.47],.014,iron)
  f.bar([.861,.264,-.47],[.798,.241,-.47],.034,steel)
  // Foot striker, reachable with both hands occupied. The bell
  // hangs mouth down below the boards.
  f.turn([2.49,0,.251],axis.y,brass,[[.444,.105],[.437,.119],[.449,.127],
    [.458,.125],[.493,.092],[.541,.084],[.571,.065],[.579,.022]],20)
  f.bar([2.49,.479,.251],[2.49,.769,.251],.014,steel)
  f.cyl(2.49,.772,.251,.036,.044,.026,iron,12)
  f.ball(2.49,.457,.251,.029,.029,.029,iron)
}

// Oil lamp, with vented chimney over the burner and an annular reflector
// recessed into the face. Keep the rear light clear of the winders.
function lamp(f,x,y,z,tail){
  f.placed(x,y,z,tail?pi:0,()=>{
    f.box(-.073,0,0,.118,.085,.045,iron)
    f.turn([0,0,0],axis.y,iron,[[-.149,0],[-.149,.076],[-.132,.086],
      [-.112,.086],[-.09,.073],[.092,.073],[.117,.098],[.159,.045],
      [.203,.045],[.209,.064],[.218,.062],[.242,.018],[.242,0]],16)
    for(const h of [-.122,.118,.202])f.ring([0,h,0],axis.y,h<0?.086:h>.18?.053:.095,.006,brass,18,6)
    const origin=[0,0,0]
    f.turn(origin,axis.x,brass,[[0,.086],[.08,.096],[.093,.096],[.099,.086],
      [.097,.077],[.076,.074],[.057,.051],[.056,0]],22)
    f.turn(origin,axis.x,tail?red:cream,[[.076,.069,.65],[.083,.052],[.086,0]],20)
  })
  f.lens([x,y,z],[tail?-1:1,0,0],[[.093,.079],[.1,.072],[.114,.047],[.119,0]],20)
}

// The two swingletrees pivot on the evener. Traces belong to the
// animated horse, so locate the hooks by its existing harness points.
function draught(f){
  const origin=4.68-2.91,x=origin+traceEye[0],y=traceEye[1]
  f.box(2.48,.557,0,.542,.116,.236,iron)
  f.box(2.685,.563,0,.089,.148,.307,steel)
  f.beam(2.441,.534,0,5.552,1.044,0,.079,oak)
  f.beam(2.748,.585,0,3.266,.671,0,.092,iron)
  f.box(2.844,.649,0,.086,.092,1.188,iron)
  f.bar([2.844,.556,0],[2.844,.724,0],.041,steel)
  f.cyl(2.844,.728,0,.044,.044,.025,brass,6)
  f.ring([5.539,1.042,0],axis.y,.059,.013,iron,14,6)
  for(const s of sides){
    const z=.52*s
    f.beam(2.54,.558,z,2.844,.631,z,.059,iron)
    f.box(x-.097,y,z,.079,.068,.872,oak)
    f.box(x-.097,y,z,.097,.083,.117,iron)
    f.bar([x-.097,.61,z],[x-.097,.774,z],.027,steel)
    f.cyl(x-.097,.777,z,.027,.027,.014,brass,8)
    for(const d of sides){
      const u=z+d*traceEye[2]
      f.box(x-.097,y,u,.086,.076,.047,iron)
      f.ring([x-.034,y,u],axis.z,.039,.011,iron,14,6)
      f.bar([x,y-.019,u-.016],[x,y-.019,u+.016],.017,steel)
      f.bar([x-.098,y+.034,u],[x-.098,y+.043,u],.012,brass,6)
    }
    const tip=[5.539,1.042,.051*s]
    f.surface(band([tip,[5.577,1.048,.204*s],[5.551,1.043,.394*s],[5.502,1.039,z]],
      axis.y,.039,.017),leather)
    f.ring([5.572,1.041,.243*s],axis.x,.023,.005,brass,12,5)
    // Each line divides beyond the driver's hand. The coupling rein
    // crosses over to the inner cheek of the other horse.
    const fork=[4.155,1.809,s*.517]
    f.surface(band([[2.662,1.787,-.076+s*.008],[3.17,1.739,s*.17-.046],fork],
      axis.y,.02,.009),leather)
    f.box(fork[0],fork[1],fork[2],.041,.033,.022,brass,-s*.29)
    for(const k of sides){
      const guide=[origin+terret[0],terret[1],z*k+s*terret[2]]
      const end=[origin+bit[0]-.027,bit[1],z*k+s*bit[2]]
      f.surface(band([fork,[4.723,1.749+k*.015,(guide[2]+fork[2])*.5],guide,
        [5.524,1.692,(guide[2]+end[2])*.5],end],axis.y,.019,.009),leather)
    }
  }
  f.surface(band([[2.662,1.787,-.076],[2.505,1.614,-.16],[2.55,1.38,-.226],
    [2.65,1.426,-.133],[2.65,1.785,-.076]],axis.z,.021,.01),leather)
  // Ash whip, leather grip and the slack thong, clear of the team's ears.
  f.bar([2.603,1.729,.082],[2.751,1.914,.136],.015,leather)
  f.pipe([[2.743,1.903,.135],[3.014,2.199,.231],[3.468,2.596,.404],
    [3.788,2.779,.461],[4.003,2.818,.478]],.009,oak)
  f.pipe([[4.003,2.818,.478],[4.16,2.796,.487],[4.283,2.648,.49],
    [4.248,2.341,.468],[4.132,2.089,.435]],.004,leather)
}

export function tramTruck(f){
  runningGear(f)
  platform(f,true)
  f.placed(0,0,0,pi,()=>platform(f,false))
  stair(f)
  brake(f)
  lamp(f,2.867,1.144,0,false)
  lamp(f,-2.867,1.144,-.555,true)
  draught(f)
}
