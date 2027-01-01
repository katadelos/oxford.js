// Pembroke Street, 1914. Drinkwater, CEDBP 1373 (21 July 1888),
// reproduced in Woolley, Oxoniensia 75 fig. 13, p.83 and n.85. Three
// pairs of grilles below the store, a central pair of doors, three
// first-floor lights and two little hoods in the gable. Retain the
// basement plan's Lucy column grid. Only its street vents are visible.
// The surveyed party lines govern the depth and the skew at the tower.
import {placed,retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {face,pi,sides} from '../../architecture/range.js'
import {gableFace} from '../../architecture/gable.js'
import {mouldings,patch} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {gaugedHead} from '../../architecture/masonry/gaugedHead.js'
import {clearPane,bottleGlass} from '../../architecture/plateGlass.js'
import {stockLoft} from '../../architecture/geometry/stock.js'
import {samples,loft,revolve,sweep} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {tiles} from '../../architecture/roofs/rainwater.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {gasPendant} from '../../architecture/sittingRoom.js'
import {pipe,turned} from '../north/lambCabinet.js'
import {front,squareDatum,width,bearing,north,door,opening,stair,floors,bents,post,rows,side,lip}
  from '../../survey/hanleySquares.js'

const brick=material('brick','#9f5942'),rubber=material('brick','#923c2a')
const stone=material('ashlar','#c5ad8c'),lime=material('render','#d2c4a6')
const iron=material('iron','#383b37'),bolt=material('iron','#756b5a'),brass=material('brass','#ba8244')
const green=material('paint','#30473f'),oak=material('wood','#6e432e'),elm=material('wood','#a26e43')
const slab=material('cutSlate','#555758'),cover=material('slate','#545960')
const half=width/2,eaves=9.38,peak=13.96,thick=.34,base=-.96
const [store,vats]=floors
const copper=material('brass','#bd683b'),gunmetal=material('brass','#896039')
const bright=material('brass','#e5ba71'),steel=material('iron','#8a938e')
const japanned=material('paint','#742d1f'),porcelain=material('paint','#efe1b8')
const endgrain=material('wood','#c79254'),rubberSeat=material('paint','#352d26')
const tube=samples(10,t=>[Math.sin(2*pi*t),Math.cos(2*pi*t)],true)
function rim(f,path,r,colour,up){
  sweep(f,reliefColour(colour),path,tube,{scale:()=>r,up,closed:true,loop:true,smooth:true,range:90})
}
function hoop(f,x,y,z,r,d,col){
  rim(f,samples(36,t=>[x+r*Math.sin(2*pi*t),y,z+r*Math.cos(2*pi*t)],true),d,col,[0,1,0])
}

// Flanges normal to the run. Keep a thin packing ring visible between
// the two faces, the heads on one side and the nuts on the other.
function union(f,x,y,z,r,col=gunmetal){
  f.cyl(x,y,z,r*.915,r*.915,.008,rubberSeat,20)
  for(const k of sides){
    f.cyl(x,y+.012*k,z,r,r,.017,col,24)
    f.cyl(x,y+.025*k,z,r*.707,r*.707,.008,col,20)
    for(let i=0;i<6;i++){
      const a=(i+.5)*pi/3,u=x+r*.803*Math.sin(a),v=z+r*.803*Math.cos(a)
      f.cyl(u,y+k*.023,v,r*.103,r*.103,.005,bolt,12)
      f.cyl(u,y+.031*k,v,r*.085,r*.085,.011,steel,6)
      if(k>0)f.cyl(u,y+.039,v,r*.053,r*.053,.006,bolt,10)
    }
  }
}

function wheel(f,x,y,z,r){
  rim(f,samples(36,t=>[x+r*Math.sin(t*2*pi),y+r*Math.cos(t*2*pi),z],true),
    .011,japanned,[0,0,1])
  for(let i=0;i<5;i++){
    const a=2*pi*i/5
    f.beam(x,y,z-.018,x+r*Math.sin(a),y+r*Math.cos(a),z,.014,japanned)
  }
  f.cyl(x,y,z-.009,.033,.029,.051,japanned,18,0,pi/2)
  f.cyl(x,y,z+.023,.018,.018,.018,brass,6,0,pi/2)
  f.cyl(x,y,z+.034,.01,.01,.01,steel,12,0,pi/2)
}

// Preserve the croze inside the higher chime. A single stock shape
// carries the changing stave bevel on the standing and laid casks.
const radius=d=>.313-.054*(d/.395)**2
const staves=stockLoft('hanley-staves',samples(10,t=>{
  const d=(t-.5)*.928,r=radius(.79*d)/.626
  return samples(72,(u,i)=>{
    const a=(Math.floor(i/3)+[0,.032,.968][i%3])*pi/12
    const edge=i%3?r:r-.009
    return [edge*Math.sin(a),d,edge*Math.cos(a)]
  },true)
}))
const chime=stockLoft('hanley-chime',samples(24,t=>[
  [.397,.262],[.352,.268],[.352,.234],[.394,.234]].map(([d,r])=>
    [r*Math.sin(2*pi*t)/.626,d/.79-.475,r*Math.cos(2*pi*t)/.626]),true),true)
const stavePaint=staves(elm),edgePaint=chime(elm)
export function cask(f,lying=false){
  const tilt=lying?pi/2:0
  f.box(0,0,0,.626,.79,.626,stavePaint,0,0,tilt)
  const ring=(d,r,R,w,col)=>f.cyl(0,lying?0:d,lying?d:0,r,R,w,col,24,0,tilt)
  for(const k of sides){
    for(const u of [.098,.246,.363]){
      const d=k*u
      ring(d,radius(d+.016)+.006,radius(d-.016)+.006,.032,iron)
      // Lapped ends, with two rivets. Shift the laps around the bilge
      // to leave the outer ends of the bung stave clear.
      const a=(u===.098?.79:u===.246?2.36:.26)*k
      const r=radius(d)+.006,b=r*Math.sin(a),v=r*Math.cos(a)
      f.box(b,lying?-v:d,lying?d:v,.061,.031,.005,bolt,lying?0:a,lying?a:0,tilt)
      for(const i of sides){
        const ang=a+i*.058,h=(r+.004)*Math.cos(ang)
        f.ball((r+.004)*Math.sin(ang),lying?-h:d,lying?d:h,.005,.005,.005,iron)
      }
    }
    const d=.475*.79*k
    f.box(0,lying?0:d,lying?d:0,.626,.79,.626,edgePaint,0,0,tilt+(k<0?pi:0))
    ring(k*.366,.235,.235,.012,oak)
    ring(k*.374,.232,.232,.004,elm)
    for(let i=-3;i<=2;i++){
      const v=(i+.5)*.083
      f.box(v,lying?0:k*.376,lying?k*.376:0,.003,.002,2*Math.sqrt(.232**2-v*v),oak,0,0,tilt)
    }
  }
  // Pegged tap-hole in the head, distinct from the bung stave.
  const head=(offset,r,h,col)=>f.cyl(.024,lying?-.147:offset,lying?offset:.147,r,r,h,col,18,0,tilt)
  head(.378,.034,.007,oak)
  head(.382,.027,.006,endgrain)
  head(.387,.011,.012,oak)
  const bung=(d,r,R,h,col)=>f.cyl(0,lying?d:0,lying?0:d,r,R,h,col,20,0,lying?0:pi/2)
  bung(.313,.041,.046,.008,gunmetal)
  bung(.318,.036,.036,.008,'#ddd0a7')
  bung(.325,.029,.033,.014,endgrain)
  bung(.335,.007,.009,.009,oak)
}

const head=gaugedHead('hanley-flat-arch',19,t=>[[t*.439,-.5],[t*.5,.5]])
function worksLight(f,id,x,b,w,h,cols=4,rows=5){
  const y=b+h/2
  f.opening({id,kind:'fixed',x,y,width:w,height:h,lights:cols,rows,trim:iron,sill:stone},()=>{
    const p=face(f,x,0)
    clearPane(p,0,y,w,h)
    clearPane(face(p,0,-.265,pi),0,y,w,h)
    const bar=retain(p,'iron-light')
    for(const k of sides){
      bar.box(k*(w/2-.028),y,-.128,.056,h,.094,green)
      bar.box(k*(w/2-.063),y,-.11,.016,h-.09,.033,iron)
      bar.box(0,y+k*(h/2-.027),-.124,w-.099,.054,.098,green)
    }
    for(let i=1;i<cols;i++){
      const u=(i/cols-.5)*(w-.116)
      bar.box(u,y,-.124,i===cols/2?.044:.018,h-.09,.049,iron)
      bar.box(u,y,-.098,.012,h-.09,.013,bolt)
    }
    for(let j=1;j<rows;j++){
      const v=b+.05+j*(h-.1)/rows
      bar.box(0,v,-.122,w-.11,j===rows-2?.041:.019,.042,iron)
      bar.box(0,v,-.097,w-.11,.01,.01,bolt)
    }
    p.box(0,b+h+.124,-.063,w/.878,.248,.192,head(rubber))
    course(p,reliefColour(stone),[[-w/2-.095,b,0],[w/2+.095,b,0]],
      profile(-.31,-.126).projection(.362).drip(.018,.009).projection(.024)
        .fillet(.09).weather(.204,.036).points)
    p.box(0,b-.036,-.248,w+.099,.072,.223,stone)
  })
}

// The grilles sit below the inner store floor. Recesses and the
// closed street leaves keep the route to the drays on the yard side.
function frontage(model,f){
  const p=face(f,0,0)
  gableFace(p,{width,base,eaves,rise:peak-eaves,wall:brick,thickness:thick})
  const g=model.elevation('pembroke',p,{top:peak})
  for(const i of [-1,0,1]){
    const x=3.42*i
    worksLight(g,'square-room-'+i,x,5.31,1.636,2.044,5,6)
    if(i)worksLight(g,'store-'+i,x,1.478,1.606,1.549)
    for(const k of sides){
      const u=x+k*.524
      g.aperture({x:u,width:.888,base:-.395,top:.078})
      g.box(u,-.16,-.288,.888,.476,.097,iron)
      for(let j=-4;j<=4;j++)g.box(u+j*.094,-.156,-.088,.026,.481,.042,bolt)
      g.box(u,-.132,-.072,.89,.026,.021,iron)
    }
  }
  g.aperture({x:0,width:1.606,base:.467,top:3.027,part:'street-doors'})
  g.box(0,3.151,-.063,1.606/.878,.248,.192,head(rubber))
  g.box(0,.385,-.095,1.786,.16,.479,stone)
  for(const k of sides){
    g.box(.766*k,1.753,-.122,.077,2.567,.157,oak)
    g.box(.361*k,1.749,-.177,.719,2.559,.091,green)
    for(const y of [.564,1.478,2.914])g.box(k*.369,y,-.113,.711,.128,.055,green)
    for(const u of [.055,.68])g.box(u*k,1.744,-.114,.087,2.557,.054,green)
    for(let i=0;i<4;i++)g.box((.16+i*.14)*k,1.746,-.129,.008,2.284,.01,oak)
    g.cyl(k*.126,1.543,-.061,.046,.054,.032,brass,16,0,pi/2)
    for(const y of [.614,1.484,2.916])g.box(k*.366,y,-.251,.717,.121,.061,oak)
    g.box(k*.354,1.5,-.298,.077,.14,.072,iron)
    for(const y of [.585,2.927]){
      g.box(.55*k,y,-.076,.46,.049,.018,iron)
      g.cyl(.718*k,y,-.057,.022,.022,.181,iron,12)
      for(const j of [.373,.645])g.cyl(j*k,y,-.06,.012,.012,.014,bolt,8,0,pi/2)
    }
    const x=k*1.227
    worksLight(g,'roof-'+k,x,9.703,1.026,1.058,3,3)
    for(const j of sides){
      g.beam(x+j*.64,10.815,.043,x,11.453,.043,.095,rubber)
      g.beam(x+j*.697,10.849,.076,x,11.565,.076,.055,stone)
    }
    g.beam(k*half,9.424,-.062,0,14.066,-.062,.198,rubber)
    g.beam(k*(half+.071),9.499,-.062,0,14.231,-.062,.113,stone)
    g.beam(k*half,9.428,.062,0,14.016,.062,.078,rubber)
  }
  for(const [y,h,z,paint] of [[.161,.162,.06,stone],[1.32,.119,.045,rubber],[3.354,.141,.052,rubber],
    [5.102,.178,.056,rubber],[7.697,.14,.061,rubber],[7.914,.248,.073,brick],
    [8.096,.099,.096,stone],[9.222,.213,.088,rubber],[9.38,.102,.122,stone]]){
    g.course({y,height:h,depth:2*z+.04,z:-.02,material:paint})
  }
  g.box(0,1.494,-.315,.885,.067,.034,bolt)
  // Cut right through the gable. The ventilator blades turn down to
  // the rain and leave a little stripe of daylight between them.
  const reveal=stoneTrace(mouldings(g,640)),y=12.46
  const ring=samples(48,u=>[.331*Math.cos(2*pi*u),y+.331*Math.sin(2*pi*u)],true)
  const field=[[-.35,y-.35],[.35,y-.35],[.35,y+.35],[-.35,y+.35]]
  g.aperture({x:0,width:.7,base:y-.35,top:y+.35,part:'vent'})
  reveal.plane(rubber,0,field,[ring])
  reveal.bevel(rubber,ring,0,ring,-thick)
  reveal.plane(rubber,-thick,field.slice().reverse(),[ring])
  for(let i=-3;i<=3;i++)
    g.box(0,y+.082*i,-.166,2*Math.sqrt(.338**2-(.082*i)**2),.026,.099,green,0,0,.49)
  for(let i=0;i<24;i++){
    const t=i*pi/12
    g.box(.412*Math.cos(t),12.46+.412*Math.sin(t),.046,.162,.1,.131,rubber,0,t)
  }
  wallPiers(g,thick)
}

function returns(model,f){
  for(const k of sides){
    const end=north(k*half),length=-end-thick
    const centre=(end-thick)/2
    const side=face(f,k*half,centre,k*pi/2)
    const p=model.elevation(k<0?'yard':'east',side,{width:length,skin:true})
    const station=z=>k*(centre-z)
    if(k<0){
      const x=station(door)
      p.aperture({x,width:opening,base:store,top:3.492,through:true,part:'yard-doors'})
      p.box(x,3.634,0,opening+.48,.284,.404,stone)
      p.box(x,3.435,-.176,opening,.114,.162,oak)
      p.box(x,store-.053,.01,opening,.106,.707,stone)
      for(const j of sides){
        p.box(x+j*(opening/2-.063),1.818,-.185,.126,3.324,.156,oak)
        const leaf=face(p,x+j*(opening*.75-.039),.099)
        for(let i=-4;i<=4;i++)leaf.box(i*.122,1.801,0,.119,3.165,.058,green)
        for(const y of [.444,1.702,3.148]){
          leaf.box(0,y,.042,1.099,.131,.054,oak)
          leaf.box(-j*.148,y,.078,.805,.065,.019,iron)
          leaf.cyl(-j*.537,y,-.027,.029,.029,.241,iron,12)
          for(const u of [-.411,-.174,.153])leaf.cyl(u*j,y,.096,.016,.016,.023,bolt,6,0,pi/2)
        }
        for(const y of [.517,1.778])leaf.beam(-j*.506,y,.041,j*.506,y+1.076,.041,.078,oak)
      }
      for(const z of [-10,-14])worksLight(p,'cellar'+z,station(z),1.676,1.722,1.751)
    }
    for(const z of [-10,-14,-17.62,-21.4])worksLight(p,'vat'+z,station(z),5.929,1.716,1.836)
    lineWall(p,{base,top:eaves,depth:thick-.16,material:lime})
    wallPiers(p,thick)
    eavesGutter(p,length,9.176,.174)
    if(k<0)fallPipe(p,station(-12.11),9.176,0,.174)
  }
}

function roof(f){
  // The ridge dies on the skew. Cutting the end square would bury
  // the west foot of the slates in the tower and open a gap at the east.
  const ring=d=>[[-half,base],[half,base],[half,eaves],[0,peak],[-half,eaves]]
    .map(([x,y])=>[x,y,north(x)+d])
  loft(f,reliefColour(brick),[ring(0),ring(thick)],{caps:true,smooth:false,range:1600})
  const dz=north(half)-north(-half)
  f.obstacle(0,north(0)+thick/2,Math.hypot(width,dz),thick,Math.atan2(-dz,width))
  const edge=x=>peak-Math.abs(x)*(peak-eaves)/half
  const faces=sides.map(k=>{
    const x=k*(half+.135)
    return [[0,peak,-.139],[0,peak,north(0)],[x,edge(x),north(x)],[x,edge(x),-.139]]
  })
  roofPlanes(f,{faces,colour:cover,thickness:.117,seams:false})
  tiles(f,{path:[[0,peak,-.178],[0,peak,north(0)+.068]],radius:.143})
  for(const k of sides)for(const x of [1.125,2.862,4.593]){
    const z=north(k*x)
    f.box(k*x,edge(x)-.247,z/2,.168,.226,-z-.48,oak,0,-k*.695)
  }
  for(const z of [...bents,-20.03]){
    f.box(0,8.934,z,width-.528,.238,.171,oak)
    f.cyl(0,11.286,z,.027,.027,4.912,iron,12)
    f.box(0,8.779,z,.235,.066,.226,iron)
    for(const k of sides){
      f.beam(0,13.563,z,5.18*k,9.164,z,.196,oak)
      f.beam(0,9.086,z,k*2.587,11.296,z,.144,oak)
      f.box(k*4.993,9.061,z,.44,.474,.234,oak)
      f.cyl(k*4.998,9.129,z,.058,.058,.27,bolt,8,0,pi/2)
    }
  }
}

// Straight stair across the last bay. Support the cut floor at both
// margins. The raking strings, rail and walking surface share a going.
function floorsAndStair(f){
  const {run,rise,going,steps,z}=stair,r=run/2,w=stair.width/2
  const rear=z-w,ahead=z+w
  const slabEnd=(bottom,top,end,colour)=>{
    const shape=[[-half+.17,end],[half-.17,end],[half-.17,north(half-.17)+.17],
      [-half+.17,north(.17-half)+.17]]
    loft(f,reliefColour(colour),[bottom,top].map(y=>shape.map(([x,b])=>[x,y,b])),
      {caps:true,smooth:false,range:640})
  }
  slabEnd(base,store,-.181,stone)
  slabEnd(vats-.244,vats,rear,stone)
  f.box(0,vats-.122,(ahead-.18)/2,width-.34,.244,-ahead-.18,stone)
  for(const k of sides){
    const span=half-r-.17
    f.box(k*(r+span/2),vats-.122,z,span,.244,stair.width,stone)
    f.box(k*(r+.086),vats-.317,z,.172,.186,stair.width,iron)
    const sideZ=z+k*(w-.055)
    f.beam(-r,store-.062,sideZ,r,vats-.062,sideZ,.145,oak)
    f.beam(-r,store+.924,sideZ,r,vats+.924,sideZ,.066,oak)
    f.beam(-r,store+.506,sideZ,r,vats+.506,sideZ,.033,iron)
    for(let i=0;i<=steps;i+=2){
      const x=i*going-r,t=store+i*rise
      f.cyl(x,t+.45,sideZ,.021,.021,.941,iron,10)
      f.cyl(x,t+.89,sideZ,.04,.039,.054,bolt,10)
    }
    const edge=z+k*(w+.072)
    f.box(0,vats-.304,edge,width-.45,.191,.145,iron)
    for(let j=-4;j<=4;j++)f.cyl(j*r/4,vats+.47,edge,.021,.021,.983,iron,12)
    for(const y of [.478,.96])f.cyl(0,vats+y,edge,.026,.026,run+.035,iron,12,pi/2)
  }
  for(let i=0;i<steps;i++){
    const x=going*i-r,y=store+(i+1)*rise
    f.box(x+(going+.038)/2,y-.023,z,going-.038,.046,w*2,oak)
    f.box(x+.008,y-.019,z,.06,.038,w*2,elm)
    f.box(x+.019,y-rise/2,z,.038,rise-.005,2*w-.109,oak)
    for(const k of sides)f.cyl(x+.016,y+.001,z+k*(w-.125),.008,.008,.004,bolt,8)
  }
  f.obstacle(0,z,run-.126,2*w)
}

function storeStructure(f){
  // A flange, four holding-down bolts and a square bed between the
  // capital and girder. The short haunches stop clear of the cask heads.
  for(const z of bents){
    for(const x of [-post,post]){
      f.obstacle(x,z,.313,.313)
      f.box(x,store+.056,z,.42,.112,.42,stone)
      f.box(x,store+.127,z,.34,.03,.34,iron)
      for(const k of sides)for(const j of sides)
        f.cyl(x+k*.133,store+.153,z+j*.133,.019,.021,.031,bolt,6)
      turned(f,x,store+.142,z,iron,[[0,.144],[.067,.144],[.081,.121],[.21,.121],[.234,.096],
        [.282,.096],[.301,.113],[.326,.113],[.343,.096],[3.704,.085],[3.732,.118],
        [3.765,.118],[3.791,.102],[3.843,.102],[3.942,.177],[3.987,.177]],20)
      f.box(x,4.31,z,.424,.048,.391,iron)
      for(const k of sides)f.beam(x,4.023,z,x+k*.397,4.327,z,.047,iron)
    }
    f.box(0,4.458,z,width-.56,.248,.066,iron)
    for(const y of [4.346,4.568])f.box(0,y,z,width-.56,.032,.237,iron)
  }
  for(const k of sides)for(const x of [post,3.933])f.box(k*x,4.439,-10.902,.14,.21,21.352,oak)
  // Street end landing behind the two raised doors. Cask skids can
  // bridge the short drop onto the lower work floor.
  f.box(0,.313,-1.109,width-.622,.308,1.693,stone)
  f.obstacle(0,-1.111,width-.62,1.695)
  for(const x of [-3.42,3.42])for(let i=-2;i<=2;i++)cask(placed(f,x+i*.646,-1.227,0,.862))
}

// Plug cock, gland and removable key. The stem, washer and cotter
// are on the line between the racker's hands and the plug.
function valve(f,x,y,z){
  const p=placed(f,x,z,0,y)
  turned(p,0,0,0,brass,[[-.082,.039],[-.063,.052],[-.051,.054],[-.047,.051],
    [-.039,.052],[-.022,.061],[.016,.062],[.038,.052],[.044,.051],
    [.047,.057],[.057,.057],[.061,.051],[.071,.04]],22)
  for(const k of sides)p.cyl(0,k*.076,0,.047,.047,.019,gunmetal,8)
  for(const [d,r,h,col,n] of [[.056,.047,.041,copper,20],[.076,.049,.009,bright,20],
    [.087,.039,.019,gunmetal,6],[.106,.021,.026,steel,14],[.119,.031,.031,brass,18],
    [.139,.019,.009,bright,18],[.147,.013,.013,iron,6]])p.cyl(0,0,d,r,r,h,col,n,0,pi/2)
  p.cyl(0,0,.116,.013,.013,.241,brass,16,pi/2)
  for(const k of sides){
    p.cyl(k*.059,0,.116,.018,.018,.013,bright,12,pi/2)
    p.cyl(k*.092,0,.116,.022,.022,.058,oak,16,pi/2)
    p.ball(k*.123,0,.116,.016,.023,.023,oak)
    p.cyl(k*.075,0,.116,.023,.023,.006,copper,14,pi/2)
  }
}

// Glass in the metal guard lets the racker see air in the downpipe.
// The threaded brass nozzle closes onto the shive below, with a
// separate vent cock to one side of the filling head.
function fillingHead(f){
  const z=-.692
  for(const [y,h] of [[1.35,.664],[3.296,2.445]])f.cyl(0,y,z,.039,.039,h,copper,20)
  for(const y of [1.286,2.352,4.331])union(f,0,y,z,.076)
  for(const y of [1.682,2.074]){
    f.cyl(0,y,z,.058,.058,.086,gunmetal,20)
    for(const k of sides)f.cyl(0,y+k*.035,z,.064,.064,.012,brass,24)
  }
  for(const k of sides)f.cyl(k*.047,1.877,z+.011,.005,.005,.38,brass,10)
  f.cyl(0,1.877,z,.028,.028,.321,'#6d3517',18)
  bottleGlass(f,0,1.718,z,[[0,.039],[.318,.039]],24)
  for(let j=0;j<=6;j++)f.box(.019,1.758+j*.038,z+.033,j%3?.009:.022,.004,.004,porcelain)
  pipe(f,[[0,1.031,z],[0,1.055,z+.01],[0,1.077,z+.039],[0,1.083,z+.067],
    [0,1.083,-.242],[0,1.074,-.196],[0,1.051,-.168],[0,.952,-.168],
    [0,.923,-.187],[0,.914,-.22],[0,.914,-.424],[0,.902,-.456],[0,.853,-.463]],
    .029,copper,[1,0,0])
  valve(f,0,1.038,-.168)
  for(const d of [-.547,-.281])for(const y of [1.083,.914]){
    if(d<-.5&&y<1)continue
    f.cyl(0,y,d,.041,.041,.037,brass,8,0,pi/2)
    f.cyl(0,y,d+.023,.034,.034,.012,bright,18,0,pi/2)
  }
  turned(f,0,.837,-.463,brass,[[0,.04],[.007,.049],[.021,.049],[.024,.043],
    [.036,.043],[.039,.033],[.054,.033]])
  pipe(f,[[.013,.864,-.459],[.064,.864,-.459],[.08,.882,-.459],
    [.08,.957,-.459],[.094,.976,-.459],[.126,.976,-.459]],.009,brass,[0,0,1])
  f.cyl(.08,.935,-.453,.017,.017,.033,gunmetal,12,0,pi/2)
  f.box(.08,.935,-.431,.048,.011,.009,brass)
}

// A loose bung, a spile and a beech driving mallet can lie on this
// small boarded stand while a barrel rolls out from underneath it.
function bungStand(f){
  const p=placed(f,.733,-.477,0,0)
  for(const k of sides){
    for(const j of sides)p.box(k*.336,.472,j*.276,.04,.944,.053,oak)
    p.box(0,.871,k*.277,.695,.082,.051,oak)
    p.box(k*.338,.907,0,.055,.084,.64,elm)
    p.box(0,.967,k*.328,.725,.058,.024,oak)
    for(const j of sides)p.cyl(k*.335,.87,j*.31,.011,.012,.019,bolt,6,0,pi/2)
  }
  for(let i=-2;i<=2;i++)p.box(i*.124,.932,0,.121,.035,.613,elm)
  const mallet=face(p,.126,-.049,-.43)
  mallet.cyl(0,1.008,.067,.021,.019,.376,endgrain,16,0,pi/2)
  mallet.cyl(0,1.009,-.096,.061,.061,.183,oak,24,pi/2)
  for(const k of sides){
    mallet.cyl(k*.072,1.009,-.096,.064,.064,.018,iron,20,pi/2)
    mallet.cyl(k*.094,1.009,-.096,.056,.056,.007,endgrain,20,pi/2)
  }
  mallet.cyl(0,1.008,.165,.024,.024,.146,oak,16,0,pi/2)
  for(const x of [-.259,-.177,-.095])for(const z of [-.226,-.144,-.062]){
    p.cyl(x,.97,z,.031,.036,.041,endgrain,16)
    p.cyl(x,.991,z,.006,.005,.005,oak,10)
  }
  for(let i=0;i<5;i++)p.cyl(-.178,.957,.087+i*.024,.009,.006,.19,oak,12,pi/2)
}

// A cock for each square empties into a barrel on chocks below it.
// The stop bar stands 440 mm from the racker's chest line, with the
// downturned nose over the bunghole and a grated channel at his feet.
function racking(f){
  for(const x of [-.737,0,.737]){
    const c=placed(f,x,-.463,0,.508)
    cask(c,true)
    for(const k of sides){
      f.box(x+k*.211,.124,-.463,.102,.248,.689,oak)
      f.box(x+k*.226,.247,-.463,.133,.081,.63,elm,0,k*.635)
    }
    for(let j=0;j<3;j++)if(x||j!==1)cask(placed(f,x,-1.394-j*.777,0,.395))
  }
  f.box(0,.146,-.916,2.134,.226,.115,oak)
  fillingHead(f)
  bungStand(f)
  // The skimmer pipe falls into a separate yeast back between the
  // casks. The two lugs take the bail when the back is lifted off.
  const z=-2.171
  f.cyl(0,2.841,z,.029,.029,3.526,copper,18)
  valve(f,0,1.242,z)
  for(const y of [1.371,3.75])union(f,0,y,z,.059)
  turned(f,0,0,z,steel,[[0,.255],[.027,.263],[.064,.26],[.733,.311],
    [.749,.318],[.763,.31],[.763,.298],[.722,.295],[.025,.244]])
  f.cyl(0,.613,z,.29,.29,.019,'#d2ac6e',24)
  for(const k of sides)f.box(.305*k,.688,z,.016,.087,.067,iron)
  pipe(f,samples(33,t=>[.31*Math.cos(t*pi),.69+.308*Math.sin(t*pi),z+.089*Math.sin(t*pi)]),
    .009,iron,[0,0,1])
  for(const y of [.074,.714])hoop(f,0,y,z,.257+.074*y,.011,iron)
  f.obstacle(0,-1.706,2.219,3.317)
}

// Analogue for the cooling coil, yeast board and parachute: Britannica
// (1911), Brewing, "Cleansing", and Brewery History 123, p.7. The
// mechanism, head of liquor and position of each duct are inferred.
// The adjustable lip is open to the yeast back. Make the liquor meet
// its *outside*, so a high view still looks down into the copper cone.
const skim=-2.171
function ferment(p,station,hand,t){
  const half=side/2-t
  const surface=patch(p,90)
  const wave=(x,d)=>Math.sin(x*7+d*2)+Math.cos(d*10-x*3)+.52*Math.sin(18*x+17*d)
  const ring=[[half,-t],[-half,-t],[-half,t-side],[half,t-side]]
  const fill=.794+.011*Math.cos(station)
  const layer=(x,z,i)=>{
    if(!i)return fill
    const d=-z,a=x+station,b=d*hand
    const wake=Math.exp(-((x-.13)**2+(d-.46)**2)/.21)
    const drift=.012*wave(a,b)+.006*wave(b*2,a*3)+.003*wave(a*6,b*5)
    return fill+.016+.021*Math.cos(station-.7*hand)-.055*wake+drift+(i===2?.004*wave(z*5,x*7):0)
  }
  for(const [i,c] of ['#73351a','#c29d6a','#dfc795'].entries()){
    for(const [j,[x,z]] of ring.entries()){
      const [u,v]=ring[(j+1)%4]
      const rays=samples(i?58:24,a=>{
        const X=x+(u-x)*a,Z=z+(v-z)*a-skim,d=Math.hypot(X,Z)
        return [X/d,Z/d,d]
      })
      surface(reliefColour(c),samples(i?48:3,b=>rays.map(([dx,dz,len])=>{
        const d=.119+(len-.119)*b,x=d*dx,z=skim+d*dz
        // Set the collar of the froth back under the rolled edge.
        return [x,Math.min(layer(x,z,i),.665+.95*d),z]
      })))
    }
  }
}

// A pinion above the bowl moves a fork on the sliding waste pipe.
// The wheel is on the *back* gallery, outside the board's travel.
function skimmer(f,station){
  const p=face(f,0,skim),height=station===-10?.898:.966
  const funnel=[[.073,.039],[.61,.039],[height-.228,.048],[height-.191,.072],
    [height-.017,.251],[height-.011,.259],[height,.259],[height+.004,.251],
    [height-.003,.244],[height-.184,.064],[height-.217,.038],[.61,.03],[.073,.03]]
  revolve(p,reliefColour(copper),funnel,{steps:44,range:185,creases:[3,4,8,9]})
  hoop(p,0,height,0,.254,.007,bright)
  p.cyl(0,.334,0,.026,.026,.029,iron,18)
  for(const k of sides){
    const x=k*1.37
    p.box(x,.977,-.304,.106,.043,.247,oak)
    p.box(x,1.156,-.304,.059,.36,.063,green)
    p.beam(x,1.031,-.304,x-k*.238,1.278,-.304,.034,green)
    for(const j of sides)p.cyl(x,1.005,-.304+j*.09,.012,.012,.019,bolt,6)
    p.beam(k*.241,height-.026,0,k*.241,1.082,0,.016,brass)
    p.beam(k*.241,1.082,0,0,1.145,0,.021,copper)
  }
  p.box(0,1.298,-.304,2.814,.088,.086,green)
  for(const h of [1.249,1.348])p.box(0,h,-.304,2.838,.017,.122,iron)
  const y=1.453
  p.box(0,1.463,0,.047,.657,.044,bolt)
  for(let i=-9;i<=9;i++)p.box(.028,1.454+i*.031,0,.019,.013,.05,brass)
  for(const h of [1.225,1.644]){
    p.box(0,h,0,.103,.039,.104,green)
    p.box(0,h,.037,.101,.038,.034,gunmetal)
    for(const k of sides)p.beam(k*.038,h,-.018,k*.092,1.346,-.339,.033,green)
  }
  const x=.114
  p.cyl(x,y,-.296,.021,.021,.753,steel,14,0,pi/2)
  p.box(x,1.396,-.304,.123,.103,.083,green)
  p.cyl(x,y,-.304,.054,.054,.112,gunmetal,20,0,pi/2)
  p.cyl(x,y,0,.073,.073,.045,iron,24,0,pi/2)
  for(let i=0;i<16;i++){
    const a=i*pi/8
    p.box(x+.076*Math.cos(a),y+.076*Math.sin(a),0,.018,.014,.046,bolt,0,a)
  }
  p.cyl(x,y,.046,.035,.035,.051,brass,8,0,pi/2)
  p.cyl(x,y,.074,.016,.016,.017,iron,6,0,pi/2)
  wheel(face(p,x,-.66,pi),0,y,0,.146)
  // The board hangs just ahead of the cone. Shoes run on the two
  // longitudinal rails. Leave the near half of the square for rousing.
  const travel=station===-10?.426:.794
  p.box(0,.929,travel,2.567,.167,.026,copper)
  p.box(0,1.017,travel,2.772,.036,.045,elm)
  for(const k of sides){
    const u=k*1.373
    p.box(u,.982,.74,.02,.032,2.588,gunmetal)
    p.box(u,1.008,travel,.061,.032,.132,iron)
    p.cyl(u,1.036,travel,.017,.017,.038,brass,16)
    p.cyl(u,1.063,travel,.027,.027,.016,oak,18)
    for(let i=1;i<8;i++)p.cyl(k*i*.166,.992,travel+.017,.006,.006,.008,bright,10,0,pi/2)
    pipe(p,[[k*1.055,1.032,travel],[k*1.055,1.095,travel],[k*1.028,1.118,travel],
      [k*.927,1.118,travel],[k*.898,1.095,travel],[k*.898,1.032,travel]],.01,brass,[0,0,1])
  }
}

// A continuous serpentine copper attemperator. Carry both pipes
// through bronze sleeves BELOW the board's travel. Both ends return
// independently to the two suspended mains beyond the running rail.
const supplies=[[-1.494,2.541,.674],[-1.784,2.387,.392]]
function coil(p,hand){
  const x=-hand*1.169,out=-hand*1.513,a=-.383,b=-1.131,dy=.11,y=.95
  const path=[[x,.674,-1.494],[x,.891,-1.494],[x,.939,-1.472],
    [x,y,-1.428],[x,y,b],[x,y,a]]
  for(let i=0;i<6;i++){
    const k=i%2?-1:1,z=k>0?a:b
    for(let j=1;j<=10;j++){
      const t=j*pi/10
      path.push([x,y-i*dy-dy/2*(1-Math.cos(t)),z+k*dy/2*Math.sin(t)])
    }
    path.push([x,y-(i+1)*dy,k>0?b:a])
  }
  path.push([x,.29,-1.684],[x,.296,-1.719],[x,.319,-1.754],[x,.354,-1.78],[x,.392,-1.784])
  pipe(p,path,.019,copper,[1,0,0])
  for(const z of [-.469,-1.068]){
    p.box(x,.648,z,.029,.686,.035,steel)
    p.box(x-.094*hand,.975,z,.226,.024,.049,brass)
    for(const h of [.965,.844])p.cyl(x,h,z,.026,.026,.042,brass,12,0,pi/2)
  }
  for(const [i,[z,h,low]] of supplies.entries()){
    pipe(p,[[x,low,z],[out+hand*.054,low,z],[out+hand*.025,low+.01,z],
      [out,low+.049,z],[out,h,z]],.019,copper,[0,0,1])
    p.cyl(-hand*1.43,low,z,.054,.054,.051,gunmetal,12,pi/2)
    const q=face(p,out,z,hand*pi/2),v=1.317+i*.245
    p.cyl(out,h,z,.044,.044,.096,gunmetal,14,pi/2)
    p.cyl(out,h-.064,z,.029,.029,.065,brass,16)
    union(q,0,h-.226,0,.046)
    turned(q,0,v,0,gunmetal,[[-.101,.027],[-.073,.027],[-.041,.048],[0,.054],[.043,.048],[.071,.026],[.101,.026]])
    q.cyl(0,v,.062,.036,.034,.078,brass,18,0,pi/2)
    q.cyl(0,v,.122,.013,.013,.105,steel,12,0,pi/2)
    wheel(q,0,v,.169,.092)
  }
}

// Enamel scale on a brass frame clipped to a single slab. The glass
// tube continues through the crosspiece into the beer by the wall.
function thermometer(f){
  const p=face(f,.768,-.098)
  p.box(0,.969,.055,.112,.025,.148,steel)
  p.box(0,.916,.113,.099,.114,.014,steel)
  p.cyl(0,.918,.126,.015,.015,.017,bolt,6,0,pi/2)
  p.box(0,1.193,0,.091,.465,.022,brass)
  p.box(0,1.191,.013,.077,.418,.006,porcelain)
  for(const k of sides)p.box(k*.042,1.198,.014,.007,.448,.015,bright)
  for(let i=0;i<=36;i++){
    const w=i%5?.011:.021
    p.box(-.03+w/2,1.012+.01*i,.018,w,.0018,.002,iron)
    if(i%5===0)p.box(.024,1.012+.01*i,.018,.018,.002,.002,iron)
  }
  bottleGlass(p,0,.758,.023,[[0,.005],[.62,.005],[.626,.004],[.628,.001]],12)
  p.cyl(0,1.007,.023,.003,.003,.478,japanned,10)
  p.cyl(0,.72,-.024,.014,.014,.555,copper,16)
  p.cyl(0,1.004,-.002,.011,.011,.069,brass,14,0,pi/2)
  p.cyl(0,1.429,0,.006,.006,.097,brass,12,pi/2)
}

// The open square is made of four slabs, with cement stopping at the
// inside corners. Two tiers of tie rods run right through the projecting
// ends. Keep their nuts clear of a paddle passing over the near lip.
function square(p,hand,station){
  const r=side/2,t=.091,inside=side-2*t
  const grout='#ac9e86'
  p.box(0,.067,-r,side,.134,side,slab)
  for(const k of sides){
    p.box(0,.545,-r+k*(r-t/2),side,.822,t,slab)
    p.box(k*(r-t/2),.545,-r,t,.822,inside,slab)
    for(const j of sides){
      p.box(k*(r-t),.542,-r+j*(r-t),.032,.827,.032,grout,pi/4)
      // Angle irons take the nuts beyond the arrises. A bare bolt
      // across the end of a slate would pull straight past it.
      p.box(k*(r-.024),.546,-r+j*(r+.009),.146,.771,.018,iron)
      p.box(k*(r+.009),.546,-r+j*(r-.024),.018,.771,.146,iron)
      for(const y of [.287,.769]){
        if(j>0)p.cyl(k*(r+.024),y,-r,.016,.016,side+.169,iron,14,0,pi/2)
        if(k>0)p.cyl(0,y+.066,-r+j*(r+.024),.016,.016,side+.171,iron,14,pi/2)
        for(const [d,radius,length,paint,n] of [[.021,.051,.008,iron,20],
          [.04,.041,.031,bolt,6],[.057,.031,.004,steel,16],[.073,.017,.027,bolt,12]]){
          p.cyl(k*(r+.024),y,-r+j*(r+d),radius,radius,length,paint,n,0,pi/2)
          p.cyl(k*(r+d),y+.066,-r+j*(r+.024),radius,radius,length,paint,n,pi/2)
        }
      }
    }
    p.box(0,.949,-r+k*(r-.029),side,.022,.054,'#797970')
    p.box(k*(r-.029),.949,-r,.054,.022,side-.11,'#797970')
  }
  ferment(p,station,hand,t)
  skimmer(p,station)
  coil(p,hand)
  thermometer(p)
  // Service cock off the wort main with a curved discharge.
  const drop=7.5-vats
  p.cyl(hand*.967,drop-.632,-2.297,.033,.033,1.265,copper,16)
  union(p,hand*.967,2.187,-2.297,.068)
  valve(p,hand*.967,1.542,-2.297)
  p.cyl(hand*.967,1.058,-1.999,.044,.044,.043,brass,20)
  p.cyl(hand*.967,1.035,-1.999,.027,.027,.01,iron,20)
  pipe(p,[[hand*.967,1.45,-2.297],[hand*.967,1.293,-2.297],[hand*.967,1.226,-2.268],
    [hand*.967,1.204,-2.201],[hand*.967,1.204,-2.084],[hand*.967,1.178,-2.018],
    [hand*.967,1.121,-1.999],[hand*.967,1.039,-1.999]],.033,brass,[1,0,0])
}

// Splayed wrought-iron shade guards. Clear the cast shade and keep
// its two fastening screws and the gas cock beneath the hanger nut.
function guardedLight(f,x,z,ceiling,y){
  const p=placed(f,x,z,0,y)
  gasPendant(f,x,z,ceiling,y)
  revolve(p,reliefColour(green),[[.145,.093],[.119,.118],[.095,.172],
    [.063,.221],[.042,.238],[.027,.242],[.022,.237],[.035,.226],[.06,.204],
    [.086,.168],[.11,.115],[.137,.093]],{steps:36,creases:[5,6],range:185})
  hoop(p,0,.031,0,.24,.008,brass)
  hoop(p,0,-.086,0,.204,.005,iron)
  hoop(p,0,-.186,0,.068,.006,iron)
  for(let i=0;i<8;i++){
    const q=face(p,0,0,i*pi/4)
    pipe(q,[[0,.039,.232],[0,-.041,.217],[0,-.092,.199],[0,-.146,.16],
      [0,-.173,.107],[0,-.188,.049]],.0045,iron,[1,0,0])
    q.cyl(0,.043,.234,.009,.009,.024,bolt,8,0,pi/2)
  }
  p.cyl(0,.372,0,.042,.042,.074,brass,12)
  p.cyl(0,.372,.056,.014,.014,.057,gunmetal,12,0,pi/2)
  p.box(0,.372,.085,.086,.015,.009,bolt)
  p.cyl(0,.368,-.047,.021,.021,.037,iron,8,0,pi/2)
  for(const k of sides)p.cyl(k*.059,ceiling-y-.021,0,.012,.012,.026,bolt,6)
}

// Bracket seats and bearing straps share the roof ties. Restrain the
// outer line first, then carry the lighter cold-water tubes across it.
function cradles(f){
  for(const k of sides){
    for(const z of [...bents,-20.03]){
      const p=face(f,k*3,z)
      p.box(0,7.105,0,1.258,.052,.064,green)
      for(const x of [-.575,.575]){
        p.cyl(x,8.002,0,.012,.012,1.827,iron,10)
        p.cyl(x,7.064,0,.024,.024,.036,bolt,6)
        p.box(x,8.826,0,.098,.024,.211,bolt)
        for(const j of sides){
          p.box(x,8.923,j*.094,.081,.179,.017,iron)
          p.cyl(x,8.962,j*.108,.018,.018,.018,bolt,6,0,pi/2)
        }
      }
      for(const [u,h] of [[1.494,2.541],[1.784,2.387],[2.297,2.66]]){
        const x=k*(lip+u-3),top=vats+h
        p.box(x,(top+7.089)/2,0,.044,top-7.132,.04,iron)
        p.cyl(x,top,0,u>2?.063:.038,u>2?.063:.038,.05,gunmetal,16,0,pi/2)
        for(const j of sides)p.cyl(x+.048*j,7.146,0,.013,.013,.043,bolt,6)
      }
    }
  }
}

// Washable red paving, its half-tile ends cut against the channel.
// The lower floor takes a contrasting hard blue brick at the edge.
function aisle(f){
  const start=-19.784,count=58,length=17.575/count,face=patch(f,185)
  const reds=['#99533e','#a45b43','#94503d'].map(c=>material('tile',c))
  const blue=material('tile','#464748')
  for(const y of floors){
    const width=1.934/8
    for(let i=0;i<count;i++){
      const z=start+(i+.5)*length,n=i%2
      for(let j=0;j<8+n;j++){
        const a=Math.max(-4,j-4-n/2)*width,b=Math.min(4,j-3-n/2)*width
        const colour=!n&&y===store&&(j===0||j===7)?blue:reds[(j+i*2)%3]
        const l=a+.0025,r=b-.0025,d=length/2-.0025
        // The flags are the wearing surface of the floor slab.
        face(colour,[[[l,y+.005,z+d],[r,y+.005,z+d]],[[l,y+.005,z-d],[r,y+.005,z-d]]])
      }
    }
  }
}

function plant(f){
  // Feed from the cooling main where the ridge meets the tower. Leave
  // the high crossover clear of both stair head and the ladder of rods.
  const flow=7.5,cross=-20.413,x=lip+2.297
  f.cyl(.033,flow,(cross-25.016)/2,.059,.059,25.016+cross,brass,16,0,pi/2)
  f.cyl(0,flow,cross,.055,.055,x*2,brass,16,pi/2)
  for(const hand of sides){
    for(const [z,h] of supplies){
      const u=hand*(lip-z),y=vats+h,d=-4.061,tail=north(u)
      f.cyl(u,y,(d+tail)/2,.027,.027,d-tail,copper,16,0,pi/2)
      f.cyl(u,y,d,.038,.038,.059,gunmetal,8,0,pi/2)
      f.cyl(u,y,tail+.346,.062,.062,.077,iron,16,0,pi/2)
    }
    const end=-4.056
    f.cyl(hand*x,flow,(end+cross)/2,.047,.047,end-cross,brass,16,0,pi/2)
    for(const z of [cross,...rows.map(z=>z+.967)]){
      f.cyl(hand*x,flow,z,.069,.069,.133,bolt,14,0,pi/2)
      f.cyl(hand*x,flow,z,.076,.076,.026,brass,14,0,pi/2)
    }
    f.cyl(hand*x,flow,end,.066,.066,.062,gunmetal,8,0,pi/2)
    for(const z of rows){
      const q=y=>placed(f,hand*lip,z,-hand*pi/2,y)
      square(q(vats),hand,z)
      racking(q(store))
    }
    const g=retain(f,'floor-channel')
    for(const y of floors){
      const u=hand*1.034
      g.box(u,y+.002,-11.827,.124,.006,15.912,iron)
      for(const k of sides)g.box(u+k*.056,y+.008,-11.827,.012,.011,15.913,bolt)
      for(let i=0;i<248;i++)g.box(u,y+.008,-3.899-i*.064,.11,.009,.025,bolt)
    }
  }
  for(const z of [-4.19,-12.11,-20.03]){
    guardedLight(f,0,z,4.586,3.13)
    guardedLight(f,0,z,8.924,7.827)
  }
}

export function hanleySquares(district){
  const f=placed(district.level(...squareDatum),...front,-bearing,0)
  const outline=[[-half,0],[half,0],[half,north(half)],[-half,north(-half)]]
  const model=building(f,{id:'pembroke-street/hanley-squares',width,depth:-north(0),eaves,base,wall:brick,
    outline:outline.map(p=>f.survey(...p)),period:1914,workroom:true,
    source:'Woolley (2010) p.83 fig.13, CEDBP 1373 and n.85. OS 25-inch plot and surveyed Pembroke Street frontage.',
    inferred:'Yard returns, stair, floor heights, continuation of the ironwork, slate squares, cooling, skimmers, paving, lighting, plumbing and racking stations.'})
  f.footprintPolygon(outline)
  frontage(model,f)
  returns(model,f)
  roof(f)
  floorsAndStair(f)
  storeStructure(f)
  cradles(f)
  aisle(f)
  plant(f)
}
