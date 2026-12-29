import {placed} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {face,pi,sides} from '../../architecture/range.js'
import {reliefColour} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {openingContour} from '../../architecture/masonry/deepOpening.js'
import {projection} from '../../architecture/masonry/facetedBay.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {carving,blade} from '../../architecture/ornament/relief.js'
import {cartouche} from '../../architecture/ornament/heraldry.js'
import {drapedStatue} from '../../architecture/ornament/figureRelief.js'
import {ovalFrame} from '../../architecture/ornament/scrollwork.js'
import {ash,trim,base,iron,band,string,cornice,architrave,foliage,glazing,crossLights,rect,slate} from './townHallCivicWork.js'
import {civicPorch} from './townHallCivicPorch.js'
import {civicWings} from './townHallCivicWings.js'
import {civicRoof} from './townHallCivicRoof.js'

// Hare's 1892 first-floor plan (The Builder, 9 July, in Norbury,
// Oxoniensia LXV fig. 5) gives the central assembly room and the two
// reading-room oriels to its south. Use the built elevation for bay
// divisions: Oxford History, Street lamps, 'Town Hall and Christ Church',
// and Street View July 2026 along St Aldate's from 349.16,353.11;
// 356.87,374.25 and 364.03,393.61. No modern display boxes or vents.
function assemblyWindows(f,windows){
  const bottom=7.062,width=3.133,h=5.293
  for(let j=-1;j<=1;j++){
    const x=j*4.151,pitch=.753,lights=[]
    for(let i=0;i<4;i++){
      const u=pitch*(i-1.5),l=pitch-.128
      if(j||i===0||i===3)lights.push({x:u,b:.057,t:1.224,l})
      lights.push({x:u,b:!j&&Math.abs(u)<.5?1.846:1.347,t:2.547,l,a:.209},
        {x:u,b:2.766,t:3.913,l},{x:u,b:4.046,t:5.217,l,a:.19})
    }
    windows.cut(f,'assembly-'+(j+2),x,bottom,width,h,lights)
    band(f,x,bottom+2.65,3.282,.025,cornice)
    band(f,x,bottom+3.975,3.136,-.017)
    if(j)band(f,x,bottom+1.286,3.127,-.017)
    else{
      for(const k of sides)band(f,k*1.128,bottom+1.286,.812,-.017)
      const door=f.elevation('balcony',face(f,0,.021),{width:1.32,base:6.075,top:8.911})
      door.door({id:'declaration',sill:6.075,height:2.519,width:1.137,paired:true,
        kind:'boarded',paint:'#332d25',trim:'#68523a',z:.033})
      f.box(0,8.662,.046,1.066,.142,.124,base)
    }
  }
}

function pilasters(f){
  const tops=[],leaves=[]
  for(const k of sides){
    const x=4.151*k
    const g=carving(f,{x,y:6.599,z:.034,colour:trim})
    ovalFrame(g,.338,.413,.122)
    g.oval(0,0,.031,.243,.31,.062)
    for(let j=0;j<22;j++){
      const a=pi*j/11
      blade(g.child(.317*Math.sin(a),.372*Math.cos(a),.097,.081,-a-.88),{veins:false,lobes:1})
    }
    for(const u of [1.822,2.329,5.974]){
      const p=k*u
      f.box(p,9.217,.075,.395,6.231,.195,ash)
      f.box(p,11.069,.195,.339,2.45,.113,trim)
      f.box(p,6.56,.174,.32,.647,.104,trim)
      for(let j=0;j<4;j++){
        const y=7.227+j*.652
        f.box(p,y,.172,.364,.562,.153,ash)
        band(f,p,y-.272,.418,.224)
        leaves.push({x:p,y:y+.027,z:.247})
      }
      for(const [y,s] of [[6.262,string],[6.99,cornice],[9.65,cornice],[12.601,cornice],[13.232,string]])
        band(f,p,y,.493,.236,s)
      for(const d of sides)f.box(p+d*.176,11.033,.253,.016,2.413,.014,base)
      tops.push({x:p,y:12.36,z:.252})
      f.box(p,12.807,.116,.487,.911,.294,trim)
    }
  }
  foliage(f,tops,.214)
  foliage(f,leaves,.121)
  // Same bed, different weight of carving in architrave and frieze.
  for(const [y,w] of [[12.55,12.853],[13.173,12.996],[13.419,13.212]])band(f,0,y,w,.072,cornice)
  const frieze=[]
  for(let i=-19;i<=19;i++){
    f.box(i*.321,13.269,.147,.141,.137,.177,trim)
    if(Math.abs(i)%6!==0)frieze.push({x:i*.322,y:12.792,z:.052})
  }
  foliage(f,frieze,.192)
}

function turret(model,f,k){
  const x=k*7.31,id=k<0?'north-turret':'south-turret'
  for(const j of sides){
    f.opening({id:id+'-stair-'+j,kind:'segmental',rise:.241,x:x+j*.329,y:3.259,
      width:.459,height:1.537,lights:1,rows:6,bars:0,trim})
    architrave(f,x+j*.329,3.795,.219,.232,0,.394)
  }
  revolve(f,reliefColour(ash),[[1.96,.183],[2.047,.217],[2.129,.162],[3.853,.151],
    [3.994,.18],[4.127,.201],[4.168,.263],[4.24,.242],[4.423,.312],[4.756,.387]],
    {x,z:.12,steps:24,creases:[1,2,5,7],caps:true})
  foliage(f,[{x,y:4.343,z:.454}],.225)
  const plan=[[-1.08,0],[-1.08,.322],[-.421,.961],[.421,.961],[1.08,.322],[1.08,0]]
    .map(([u,v])=>[x+u,v])
  const bay=projection(f,plan,2)
  const {leaves}=bay.storey(model,{id,base:5.521,top:14.99,wall:ash})
  f.aperture({x,width:1.94,base:5.583,top:12.54,part:id})
  f.part(id,{kind:'turret',x,y:10.107,width:2.16,height:11.411,z:.48,depth:.961})
  bay.support({colour:ash,strips:[[[4.679,.342,.477],[4.769,.643,.679],[4.848,.68,.721]],
    [[4.867,.76,.774],[4.94,.759,.747]],[[5.007,.77,.796],[5.123,.889,.903],
      [5.254,.958,.968],[5.432,.986,1],[5.521,1,1]]]})
  for(const [y,profile] of [[5.552,string],[6.063,cornice],[13.177,string],[13.763,cornice],
    [13.971,string],[14.88,cornice]])bay.band(y,trim,profile)
  bay.deck(14.99,ash)
  for(const i of [1,2,3]){
    const p=leaves[i]
    p.opening({id:'lookout',kind:'segmental',x:0,y:7.573,width:.489,height:1.07,
      rise:.151,lights:1,bars:1,rows:4,trim})
    band(p,0,7.014,.664)
    architrave(p,0,8.139,.279,.146,.047,.424)
    for(const k of sides)p.box(k*.301,7.58,.04,.074,1.097,.077,trim)
    foliage(p,[{y:6.796,z:.026},{y:13.413,z:.021}],.214)
  }
  f.box(x,14.174,-.658,2.163,1.636,1.321,ash)
  revolve(f,reliefColour(trim),[[14.915,1.09],[15.06,1.085],[15.192,.99],[15.245,.975],
    [15.314,.892],[15.429,.711],[15.46,.33]],{x,z:-.092,start:pi/8,steps:8,faceted:true,caps:true})
  for(const j of [-1,0,1]){
    f.cyl(x+j*.566,15.45,.374,.058,.112,.222,trim,10)
    f.ball(x+j*.566,15.612,.374,.111,.111,.111,ash)
  }
}

function arcade(f,k){
  const draw=stoneTrace(mouldings(f,1300)),x=k*4.086,n=8,w=4.95
  const outline=rect(x,13.5,w,1.172)
  const holes=Array.from({length:n},(_,i)=>openingContour({x:x+(i+.5-n/2)*w/n,width:.458,
    sill:13.637,head:14.541,rise:.221,steps:7}))
  draw.plane(ash,.019,outline,holes)
  draw.plane(ash,-.251,outline,holes)
  for(const path of holes){
    const h=insetContour(path,.022)
    draw.bevel(trim,path,.019,h,-.017)
    draw.bevel(ash,h,-.017,h,-.251)
  }
  f.box(x,13.547,-.124,w,.122,.249,trim)
  band(f,x,14.643,w,0,string)
  f.box(x,14.65,-.124,w,.084,.249,trim)
  for(const u of [2.846,5.953]){
    f.box(u*k,14.082,.002,.279,1.161,.424,ash)
    band(f,u*k,14.677,.363,.133)
    const g=carving(f,{x:u*k,y:14.732,z:.012,size:.719,colour:trim,range:720})
    g.block(0,.081,-.197,.47,.167,.394,.016)
    g.oval(0,.491,.033,.225,.367,.199)
    g.oval(0,.916,.061,.132,.195,.121)
    for(const d of sides){
      g.tube([[.16*d,.27,.075],[.36*d,.487,.019],[.384*d,.751,.034],[.238*d,1.006,.023]],
        .087,{scale:t=>1-.65*t})
      blade(g.child(.159*d,.412,.127,.387,-d*.182),{veins:false})
    }
  }
}

function crown(f){
  for(const k of sides)arcade(f,k)
  f.box(0,14.125,-.167,3.222,1.264,.458,ash)
  f.box(0,15.408,-.155,2.051,1.912,.504,ash)
  band(f,0,14.493,2.34,.066,cornice)
  band(f,0,16.272,2.214,.09,cornice)
  cartouche(f,{y:15.26,z:.126,size:.996,colour:trim,helm:true})
  for(const k of sides){
    f.box(k*.973,15.422,.105,.153,1.806,.177,trim)
    f.box(k*1.327,15.059,.021,.611,.888,.366,ash)
    f.cyl(k*1.438,15.611,.037,.048,.144,.341,trim,8)
    f.ball(k*1.438,15.818,.037,.073,.081,.073,trim)
    f.beam(k*1.066,15.925,.129,k*1.66,15.393,.129,.142,ash)
    f.beam(k*.695,17.346,.1,0,17.731,.1,.123,trim)
    f.box(k*.452,16.887,.066,.122,1.024,.205,trim)
  }
  f.box(0,16.969,-.198,1.117,1.192,.378,ash)
  f.gable(0,17.486,-.151,.417,.25,1.325,ash,pi/2)
  // Carry the niche floor across the cornice onto the face of the die.
  f.box(0,16.192,.052,.674,.384,.476,ash)
  drapedStatue(f,{x:0,y:16.384,z:.11,height:1.031,step:.051,colour:trim,look:.08})
  architrave(f,0,17.079,.34,.295,.053,.588)
}

function civicOrder(model,f,windows){
  for(const k of sides){
    crossLights(f,windows,k<0?'rates':'medical-officer',k*4.172,3.012,3.238,2.333,false)
    turret(model,f,k)
    f.opening({id:'cellar-'+k,x:k*6.427,y:.504,width:.83,height:.78,
      kind:'fixed',lights:2,rows:2,trim:iron})
    for(const y of [1.172,1.923,5.598,6.089,6.937]){
      const a=y<5?1.947:1.76,b=y<5?(k<0?20.461:f.w/2):6.241
      band(f,k*(a+b)/2,y,b-a,0,y===5.598||y===6.937?string:cornice)
    }
    for(let i=-2;i<=2;i++)f.box(k*6.427+i*.149,.51,.04,.021,.903,.032,iron)
    for(const y of [.161,.782])f.box(k*6.427,y,.053,.913,.034,.032,iron)
  }
  assemblyWindows(f,windows)
  civicPorch(f)
  pilasters(f)
  crown(f)
}

export function civicFront(level){
  const half=Math.hypot(16.5,44.5)/2,width=half+20.55,mid=(20.55-half)/2
  const line=placed(level,365.95,373.25,Math.atan2(-44.5,16.5),0)
  const axis=(21.56-half)/2,front=face(line,axis,0),core=face(line,mid,0)
  const model=building(core,{id:'town-hall/civic',period:1911,width,depth:11,eaves:12.54,
    source:'Hare 1892 in Norbury figs 4–5, Oxford History St Aldate’s postcard and 1906 balcony, July 2026 Street View, Jessop & Cook 2024 pp. 9–12, EA DSM',
    inferred:'Recess depths, inner joinery, heraldic relief and statue, early roof coverings and lantern framing',
    roof:{kind:'pitched',rise:4.21,cover:slate},wall:ash})
  // A clear 3.72 m throat through the structural backing, never through
  // the east face. The closed gates retain a single collision boundary.
  const rear=-10.84,base=-1.67,spring=5.795
  function body(a,b,z,Z,y,Y){
    line.box((a+b)/2,(y+Y)/2,(z+Z)/2,b-a,Y-y,z-Z,ash)
  }
  body(-half,20.55,-.16,rear,spring,12.54)
  body(-half,axis-1.86,-.16,rear,base,spring)
  body(axis+1.86,20.55,-.16,rear,base,spring)
  body(axis-1.86,axis+1.86,-4.04,rear,base,spring)
  core.block(0,-5.5,width,11)
  const f=model.elevation('front',front,{width:half+21.56,skin:true,base,top:12.54})
  const windows=glazing()
  civicOrder(model,f,windows)
  civicWings(model,f,windows)
  windows.finish(f)
  civicRoof(front,-half-axis,20.55-axis)
  return model
}
