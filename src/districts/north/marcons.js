import {placed} from '../../core/placement.js'
import {facade} from '../../core/facade.js'
import {doorway} from '../../architecture/door.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {gardenIron} from '../../architecture/railings.js'
import {parcel,lawn,path} from '../../landscape/cover.js'
import {shrub} from '../../landscape/trees.js'
import {gableFace} from '../../architecture/gable.js'
import {face,sides,pi,stack} from '../../architecture/range.js'
import {facetedBay,cantedPlan} from '../../architecture/masonry/facetedBay.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {carving,leaf} from '../../architecture/ornament/relief.js'
import {samples} from '../../architecture/geometry/surfaces.js'
import {clay,stone,hallLight,string,marconsDoor} from './marconsLights.js'

const slate=material('slate','#53565c'),iron=material('iron','#342f2a')
const white=material('paint','#e6dfce'),red=material('brick','#97543e')
const source='Insall, 1–23 Museum Road, §2.1.4 and plates 2.4–6 (1873–74 OS, Minn POX0144120 and 1939 OS). Oxford Heritage Walks 3 p.16. EA 1 m DSM–DTM, Street View March and July 2026.'
const eaves=9.91,depth=14.62,base=8.76
const chamfer=stockSection('marcons-curb',[[-.5,-.5],[.5,-.5],[.5,.27],[.39,.5],[-.39,.5],[-.5,.27]])(stone)

function pipe(f,x,y){
  downpipe(f,{path:[[x,y,.242],[x,y-.219,.242],[x,y-.436,.122],[x,.279,.122],[x,.134,.251]],
    head:false,colour:iron,radius:.048})
}

// The north gable flanking the entry is blind from the pavement
// to the flue. The check in each string follows the chimney breast.
function breast(north,x){
  north.box(x,6.73,-.038,2.16,14.54,.548,clay)
  for(const y of [3.813,7.572]){
    for(const k of sides)string(face(north,x+k*1.08,.118,k*pi/2),y,[],-.118,.118)
    string(face(north,x,.236),y,[],-1.08,1.08)
  }
  stack(north,x,12.981,-.119,5,clay)
  for(const u of [-1.576,1.576]){
    const g=face(north,x+u,0)
    g.box(0,4.146,.009,.207,.189,.03,iron)
    for(let j=-4;j<=4;j++)g.box(.02*j,4.146,.026,.004,.186,.007,'#6b6459')
  }
}

// Five exposed gables. The two broad fronts on Museum Road flank
// a narrow strip of eaves, while three unequal pitches meet Parks Road.
// Keep the slates continuous where the ridges meet above the valley.
function upper(f,north){
  const h=f.w/2
  const wings=[{width:f.w+.34,depth:depth+.34,hip:5.21,y:eaves-.015,z:-depth/2,rise:3.644}]
  function ends(p,gables){
    const side=p===north
    let l=-p.w/2
    function level(a,b){
      if(b-a<.01)return
      if(side){
        const landing=p.elevation('landing-head',face(p,(a+b)/2,0),{width:b-a,base,top:eaves,skin:true})
        hallLight(landing,'stair',0,8.928,9.831,.777,1,{plain:true,check:9.396})
      }else p.box((a+b)/2,(base+eaves)/2,-.108,b-a,eaves-base,.216,clay)
      p.box((a+b)/2,eaves-.022,.055,b-a,.132,.302,white)
      gutter(p,{path:[[a,eaves,.159],[b,eaves,.159]]})
      for(let i=a+.156;i<b;i+=.385)p.box(i,eaves-.127,.097,.068,.098,.284,white)
    }
    for(const [id,x,width,rise,n] of gables){
      const plane=face(p,x,0)
      level(l,x-width/2)
      l=x+width/2
      gableFace(plane,{width,base,eaves,rise,wall:clay})
      const g=p.elevation(id,plane,{width,base,top:eaves+rise})
      if(n)hallLight(g,'attic',0,9.035,10.941,n===1?.831:1.79,n,{check:9.921})
      const run=side?h:5.98
      wings.push({x:side?h-(run-.203)/2:x,z:side?-depth/2-x:-(run-.203)/2,
        width:run+.203,depth:width,y:eaves+.108,rise,yaw:side?0:pi/2})
      for(const k of sides){
        g.beam(k*width/2,eaves-.012,.167,0,eaves+rise-.012,.167,.124,white)
        g.beam(k*width/2,eaves+.061,.199,0,eaves+rise+.061,.199,.038,'#c5b799')
        for(const t of [.47,.913])g.box(k*width*t/2,eaves+(1-t)*rise-.096,.126,
          .108,.164,.341,white,0,-k*Math.atan(2*rise/width))
      }
    }
    level(l,p.w/2)
  }
  ends(f,[['south',-h+3.08,6.16,3.4,2],['middle',.81,2.53,1.883,1],['bay',4.108,3.55,2.209,2]])
  ends(north,[['flue',-4.266,6.088,3.306,0],['rooms',4.184,6.252,3.348,2]])
  roofPlanes(f,{wings,thickness:.128,colour:slate,valleyWidth:.197})
  for(const x of [-.509,2.183,5.95])pipe(f,x,eaves)
  for(const x of [-1.137,1.011])pipe(north,x,eaves)
}

function bay(b,f,x){
  const g=face(f,x,0)
  const plan=cantedPlan({width:4.163,frontWidth:2.537,projection:1.303})
  const bay=facetedBay(b,g,{id:'bay',plan,base:-.933,top:5.087,wall:stone})
  for(const [i,p] of bay.leaves.entries()){
    const w=p.w-.219
    hallLight(p,'study',0,1.742,4.479,w,i===1?3:1,{bay:true,transom:3.636})
    p.opening({id:'lower',x:0,y:.439,width:w-.034,height:.933,kind:'fixed',lights:i===1?3:1,rows:2})
  }
  const band=profile(-.004,-.09).projection(.038).drip(.024,.009).ovolo(.047,.039)
    .fillet(.047).weather(.109,.057).points
  for(const y of [1.453,4.568,5.071])bay.band(y,stone,band)
  bay.weather({y:5.144,out:.083,rise:.021,thickness:.027,colour:'#646267'})
  g.footprintPolygon(plan)
  g.obstacle(0,.647,2.537,1.31)
  for(const k of sides)g.obstacle(k*1.674,.651,.843,1.523,k*.562)
}

function gabledRooms(p,x){
  const hoods=[]
  for(const k of sides){
    const a=x+k*1.169
    hallLight(p,'lower-'+k,a,1.627,4.204,1.992,2,{transom:3.244})
    p.opening({id:'cellar-'+k,x:a,y:.368,width:1.686,height:.824,kind:'fixed',lights:2,rows:2})
    hoods.push([a,2.05,1.126,4.205])
  }
  hallLight(p,'upper',x,5.651,8.018,2.844,3,{check:6.831})
  return hoods
}

function yard(p,xs){
  for(const [i,x] of xs.entries()){
    for(const [j,y] of [2.856,6.777].entries())
      hallLight(p,'room-'+i+'-'+j,x,y-1.073,y+1.065,1.462,2,{check:y})
    p.opening({id:'cellar-'+i,x,y:.399,width:1.282,height:.769,kind:'fixed',lights:2,rows:2})
  }
  gutter(p,{path:[[-p.w/2,eaves,.153],[p.w/2,eaves,.153]]})
  pipe(p,xs[0]-.998,eaves)
}

// Clipped corner on the north plate. The low wall rounds the area
// but breaks in front of the steps. The cast heads and the planting
// behind the rail are inferred. Bed the standards on the coping flags.
function boundary(s,a,b,start=true){
  const [x,z]=a,[u,v]=b,w=Math.hypot(u-x,v-z)
  const f=placed(s.level((x+u)/2,(z+v)/2),(x+u)/2,(z+v)/2,Math.atan2(z-v,u-x),0)
  f.box(0,.042,0,w,.927,.235,red)
  f.box(0,.557,0,w,.106,.282,stone)
  f.obstacle(0,0,w,.254)
  const n=Math.ceil(w/3.28)
  const pieces=Math.ceil(w/(n*.704))
  const pitch=(w/n-.342)/pieces
  for(let i=0;i<n;i++)gardenIron(f,{x:w*((i+.5)/n-.5),width:w/n-.364,bed:.626,top:1.238,hand:1})
  for(let i=0;i<n;i++)for(let j=0;j<pieces;j++){
    const x=w*(i/n-.5)+.171+pitch*(j+.5)
    f.box(x,.564,0,pitch-.006,.124,.306,chamfer)
  }
  for(let i=start?0:1;i<=n;i++){
    const x=w*(i/n-.5)
    f.box(x,.123,0,.346,1.118,.335,red)
    f.box(x,.654,0,.36,.065,.352,stone)
    f.box(x,.766,0,.396,.191,.389,chamfer)
  }
}

// Marcon's Hall in 1914, formerly Charsley's. Buckeridge, 1862.
// Minn's view predates the Warden's Lodge and already shows the canted
// bay, tall stack, two plus two windows and broad south gable.
function marcons(s){
  const from=[412.926,-332.832],to=[407.41,-345.102],plane=site(s,from,to)
  const {model,front:f,right:north,left,rear}=streetRange({
    id:'parks-road/marcons',period:1914,source,from,to,depth,eaves:base,wall:clay,
    inferred:'Ridge intersections, rear and south windows, basement levels and ironwork.',
    gableEnds:sides,roof:{kind:'hipped',rise:3.67,cover:slate},eavesTrim:false,frontDepth:.271,endDepth:{1:.274}
  },plane,()=>{})
  const leftAxis=-f.w/2+3.08
  string(f,3.813,gabledRooms(f,leftAxis),-f.w/2,1.554)
  hallLight(f,'middle',.81,5.651,8.018,1.872,2,{check:6.831})
  hallLight(f,'north',4.108,5.651,8.018,2.747,3,{check:6.831})
  string(f,7.572,[[leftAxis,2.94,1.128,8.019],[.81,1.956,1.009,8.019],[4.108,2.842,1.114,8.019]])
  string(f,3.813,[],5.726,f.w/2)
  bay(model,f,3.643)
  const a=-4.266,b=4.184
  const lower=gabledRooms(north,b)
  hallLight(north,'landing',0,5.56,7.934,.867,1,{check:6.751})
  for(const y of [3.813,7.572])string(north,y,[],-depth/2,a-1.08)
  string(north,3.813,[],a+1.08,-1.125)
  string(north,3.813,lower,1.125,depth/2)
  string(north,7.572,[[0,.926,.603],[b,2.94,1.122,8.019]],a+1.08,depth/2)
  marconsDoor(north,0)
  breast(north,a)
  upper(f,north)
  for(const p of [rear,left])p.box(0,(base+eaves)/2,-.107,p.w,eaves-base,.214,clay)
  yard(left,[-5.476,-1.726,1.433,5.316])
  yard(rear,[-4.467,-1.352,1.782,4.585])
  stack(f,-3.662,12.632,-7.885,4,clay)
  stack(f,-6.3,11.741,-2.528,2,clay)
  const corner=north.survey(-depth/2+1.318,1.326),turn=f.survey(f.w/2-1.534,2.316)
  const end=f.survey(-f.w/2,2.316)
  boundary(s,end,turn)
  boundary(s,turn,corner,false)
  boundary(s,corner,north.survey(-1.161,1.326),false)
  boundary(s,north.survey(1.161,1.326),north.survey(depth/2,1.326))
  // The little front lawn narrows to a strip below the canted window.
  // Turn the flower bed onto Museum Road and stop it at the stair cheeks.
  parcel([f.survey(-f.w/2,0),end,turn,corner,north.survey(depth/2,1.326),
    north.survey(depth/2,0),f.survey(f.w/2,0)],lawn)
  path([north.survey(0,.35),north.survey(0,1.64)],1.724)
  const earth={colour:'#66543a',height:.054,priority:2}
  for(const [g,start,stop,d] of [[f,-6.682,1.136,.713],[north,-5.943,-1.062,.861],[north,1.062,7.274,.81]]){
    parcel([g.survey(start,0),g.survey(stop,0),g.survey(stop,d),g.survey(start,d)],earth)
    const count=Math.round((stop-start)/.63)
    for(let i=0;i<count;i++){
      const x=start+(stop-start)*(i+.5)/count
      shrub(s,...g.survey(x,d*.61),.441+.386*Math.sin(i*.641)**2)
    }
  }
  return from
}

function site(s,[x,z],[a,b]){
  const u=(x+a)/2,v=(z+b)/2
  const f=placed(s.level(u,v),u,v,Math.atan2(z-b,a-x),0)
  f.w=Math.hypot(a-x,b-z)
  return f
}

export function parksCorner(s){
  house(s,marcons(s))
}

// Morley Horder's 1913 extension (Insall, §2.1.4). Count from the
// north, the door sits below the fourth of six upper sashes. Shutters
// follow surviving fabric, including the gap between the inclining slats.
function shutters(f,x,y,w,h){
  const width=w*.486,d=.042
  for(const k of sides){
    const p=face(f,x+k*(w/2+width/2+.039),.061)
    for(const t of sides){
      p.box(t*(width-d)/2,y,0,d,h,.046,white)
      p.box(0,y+t*(h-.058)/2,0,width-2*d,.058,.046,white)
      const b=y+t*(h/2-.183),u=-k*(width/2+.011)
      p.box(u,b,-.02,.033,.057,.091,iron)
      p.cyl(u,b,.023,.01,.01,.102,iron,10)
      p.box(u+k*.049,b,.028,.136,.027,.009,iron)
      p.ball(u+k*.086,b,.034,.006,.006,.003,iron)
    }
    const step=(h-.116)/24
    for(let i=0;i<24;i++)p.box(0,y+(i-11.5)*step,0,width-d*2,.013,.059,white,0,0,.692)
  }
}

// Seven descending lead steps on each rake. The central wreath takes
// the place of the broken horizontal cornice. Leave the modern legend
// off the oval since its lettering in 1914 is unknown.
function pediment(f,x){
  const p=face(f,x,0),blue='#263c46'
  f.door({id:'door',x,sill:.32,width:1.031,height:2.206,paint:blue,trim:'#dad2b9'})
  const drip=profile(-.011,-.071).projection(.179).astragal(.009).projection(.025)
    .cavetto(.038,.035).fillet(.018).projection(.041).fillet(.031).weather(.16,.022).points
  const oval=carving(p,{y:3.118,z:.176,colour:white})
  const ribbon=material('paint','#736f4b')
  oval.slab(samples(42,t=>[.342*Math.cos(2*pi*t),.214*Math.sin(2*pi*t)],true),-.036,.078,.007)
  const bronze=oval.tint(ribbon)
  for(const [h,v,r] of [[.347,.218,.013],[.385,.259,.041],[.427,.296,.011]])
    bronze.tube(samples(40,t=>[h*Math.cos(t*2*pi),v*Math.sin(t*2*pi),.053],true),
      r,{loop:true,steps:9})
  for(const k of sides){
    p.box(k*.788,1.415,.072,.309,2.203,.171,white)
    p.box(k*.788,2.784,.08,.285,.512,.191,white)
    for(const y of [.376,2.495])course(p,white,[[k*.788-.204,y,0],[k*.788+.204,y,0]],drip)
    course(p,white,[[k*.44,3.174,0],[k*1.148,3.174,0]],drip)
    p.box(k*.794,3.062,.087,.709,.079,.186,white)
    for(let j=0;j<8;j++)p.box(k*(.479+.08*j),3.076,.19,.051,.062,.096,white)
    for(let j=0;j<7;j++)p.box(k*(.076+.166*j),3.794-.071*j,.132,
      .211,.033,.39,material('lead','#666762'))
    for(let j=0;j<3;j++)leaf(p,{x:k*(.239+.058*j),y:2.867+.032*j,z:.221,
      size:.337-j*.055,angle:-k*(1.464-j*.256),width:.324,colour:ribbon})
    for(let i=0;i<2;i++)p.box(k*.752,.117+.127*i,.452-i*.153,.212,.228,.982-.306*i,chamfer)
  }
  p.box(0,2.665,.065,1.58,.284,.184,white)
  p.box(0,2.567,.155,1.831,.05,.043,white)
  p.box(0,2.806,.135,1.872,.039,.113,white)
  p.gable(0,3.106,.069,.138,.565,2.359,white,pi/2)
  course(p,white,[[-1.185,3.179,0],[0,3.71,0],[1.185,3.179,0]],drip)
  for(let i=0;i<2;i++)p.box(0,.092+.127*i,.436-i*.153,1.296,.185,.945-.306*i,chamfer)
  p.obstacle(0,.355,1.676,.868)
}

function wicket(s,a,b){
  const g=site(s,a,b),w=g.w
  g.box(0,.967,-.279,w,3.444,.239,stone)
  g.cut=facade(g,w,2.658,-.758,stone)
  doorway(g,{id:'wicket',x:0,sill:.079,width:.972,height:2.018,kind:'boarded',paint:'#324749',trim:'#b7a783'})
  g.box(0,2.719,-.161,w+.058,.133,.547,chamfer)
  g.obstacle(0,-.185,w,.41)
}

// The north wing turns down Museum Road behind the house. Only the
// later map describes its whole return. Infer yard windows and stack.
function house(s,hall){
  const from=[421.16,-314.98],to=[414.16,-331.607],p=site(s,from,to)
  const wall=material('render','#e8e0c8'),w=p.w,d=8.42
  const spec={id:'parks-road/9',period:1914,source,from,to,depth:d,eaves:6.544,wall,gableEnds:sides,
    roof:{kind:'hipped',rise:1.631,cover:slate},
    inferred:'Paint, the extent of 1914 shutters, rear range and yard glazing.'}
  const {model,front:f,rear}=streetRange(spec,p)
  const gap=(w-4.311)/5
  for(let i=0;i<6;i++){
    const x=(i-2.5)*gap
    f.opening({id:'upper-'+i,x,y:5.156,width:.997,height:1.794,lights:3,rows:4,kind:'sash',trim:white})
    shutters(f,x,5.156,.997,1.794)
    if(i!==2)f.opening({id:'lower-'+i,x,y:2.011,width:.997,height:1.826,lights:3,rows:4,kind:'sash',trim:white})
    else pediment(f,x)
    if(i===2||i===3)for(let j=0;j<2;j++)
      rear.opening({id:'yard-'+i+'-'+j,x:-x,y:1.937+j*3.219,width:1.03,height:1.761,lights:3,rows:4,kind:'sash'})
  }
  for(const g of [f,rear])gutter(g,{path:[[-w/2,6.538,.141],[w/2,6.538,.141]],colour:iron})
  for(const x of [-gap,0])pipe(f,x,6.537)
  stack(f,2.031,7.869,-4.139,3,red)
  const wing=face(p,w/2,-d,pi/2)
  const left=face(p,-w/2+5.49,-d,pi/2)
  for(const [i,g] of [wing,left].entries()){
    // No. 1 Museum Road's rear yard lies 18.09 m from the heel.
    const length=i?4.319:17.832,width=i?5.49:5.948
    const h=5.824
    const q=face(g,length/2,0)
    q.box(0,(h-.938)/2,-width/2,length,h+.938,width-.32,clay)
    q.box(length/2-.097,(h-.938)/2,-width/2,.194,h+.938,width,clay)
    q.block(0,-width/2,length,width)
    roofPlanes(q,{wings:[{width:length+.24,depth:width+.233,hip:[0,1.81],z:-width/2,
      y:h,rise:1.702}],thickness:.125,colour:slate})
    for(const k of sides){
      const u=model.elevation('wing-'+i+'-'+k,face(q,0,k===1?0:-width,k===1?0:pi),
        {width:length,base:-.94,top:h,skin:true,wall:clay})
      const n=i?1:5
      for(let j=0;j<n;j++)for(let l=0;l<2;l++)
        u.opening({id:'room-'+j+'-'+l,x:length*((j+.5)/n-.5),y:1.577+l*2.789,
          width:1.057,height:1.547,kind:'sash',lights:3,rows:4})
    }
    q.gable(-length/2,h,-width/2,.194,1.702,width,clay)
  }
  wicket(s,[422.81,-312.69],from)
  wicket(s,to,hall)
}
