import {Color} from 'three'
import {broadleaf} from '../landscape/trees.js'
import {ivy} from '../landscape/shoots.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {placed,retain} from '../core/placement.js'
import {gableFace} from '../architecture/gable.js'
import {cuspedHead,roundel,piercedTracery} from '../architecture/gothic/tracery.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {section,archPath} from '../architecture/profiles.js'
import {hoodMould} from '../architecture/hood.js'
import {face,pi,sides,stack,gradedSill} from '../architecture/range.js'
import {portals} from '../architecture/portal.js'
import {facade,facingDepth} from '../core/facade.js'

// Early 1913. College History pp. 96–98: Maude's side ranges already three
// floors high, work resumed 1676, court complete 1713. Ship Street buildings
// by England stand separately in shipSouth. No Old Members' Building.
const wall=material('ashlar','#c7b591'),dress=material('ashlar','#e1d1ac')
const slate=material('slate','#666562'),lead='#555550',aged='#ab9577'
const source='OS 25-inch City plate. POX0089585 (1875). College History pp.96–98. John Ward, Second quad, Jesus College Oxford (2007) and Jesus2ndQuad.JPG, JesusCollegeOxfordQuad2.jpg and JesusCollegeOxfordQuad3.jpg.'
const inferred='Stone tones, sill heights, roof slopes, flues and service-yard partitions.'

// Paired hollows run out against a flat tablet, crowned by a half-round
// shell. Keep the deep flat saddle between adjacent curves (POX0089585).
function scrolls(f,x,base,width){
  const quad=mouldings(f,800),body=new Color(wall.tint),cap=new Color(aged)
  const w=width*.35
  const rows=[[1,0],[.973,.22],[.889,.406],[.727,.615],[.513,.859],[.377,1.07],[.286,1.306],[.261,1.434]]
  for(let i=1;i<rows.length;i++){
    const [a,y]=rows[i-1],[b,u]=rows[i]
    for(const z of [0,-.365])quad(body,[x-w*a,base+y,z],[x+w*a,base+y,z],[x+w*b,base+u,z],[x-w*b,base+u,z])
  }
  for(const k of sides){
    const path=rows.map(([a,y])=>[x+k*w*a,base+y])
    if(k===1)path.reverse()
    section(path,[[-.075,.001],[-.04,.066],[.02,.066],[.076,.111],[.115,.111],[.115,-.407],[-.025,-.407],[-.025,-.36]],
      (...ps)=>quad(cap,...ps))
  }
  const y=base+1.46
  const arc=archPath(x,y+.055,.316,.304,false,6)
  section(arc,[[-.199,.014],[-.15,.067],[-.063,.067],[-.034,.103],[.048,.103],[.048,-.396],[-.199,-.396]],
    (...ps)=>quad(cap,...ps))
  for(let i=1;i<arc.length;i++)for(const z of [0,-.37]){
    const [a,b]=arc[i-1],[c,d]=arc[i]
    quad(body,[a,y,z],[a,b,z],[c,d,z],[c,y,z])
  }
}

function tablets(f,x,base,width){
  const end=width*.35+.096
  const frame=retain(f,'gablet-coping')
  for(const k of sides)frame.box(x+k*(width/2+end)/2,base+.046,-.144,width/2-end,.14,.524,aged)
  frame.box(x,base+1.46,-.148,.81,.135,.567,aged)
}

export function gablet(f,x,base,width){
  scrolls(f,x,base,width)
  tablets(f,x,base,width)
}

function crest(f,count){
  const dx=f.w/count
  const stations=Array.from({length:count},(_,i)=>({x:(i-(count-1)/2)*dx}))
  for(const {x} of stations)tablets(f,x,eaves,dx)
  repeatRelief(f,stations,g=>scrolls(g,0,eaves,dx))
}

// Separate round heads within a square label. The two lights retain their
// own glazing bars behind the stone shaft (Jesus College second quad snow).
export function chamberLight(f,id,x,y,width=1.12,height=1.51,n=2){
  const pitch=width/n
  for(let i=0;i<n;i++)f.opening({id:id+'-'+i,x:x+pitch*(i+.5-n/2),y,
    width:pitch-.087,height,kind:'segmental',rise:Math.min(.234,(pitch-.087)/2),
    lights:1,rows:5,bars:0,trim:dress})
  hoodMould(f,{x,spring:y+height/2+.16,radius:width/2+.165,drop:.365,thickness:.116,colour:aged})
}

const eaves=10.15
// A full-height pier can be broken into very short pieces by adjacent
// door heads. Keep the ashlar around the cut on the same band as the pier.
function pierced(model,name,plane,width,top=eaves){
  const backing=retain(plane,'chamber-ashlar')
  plane.cut=facade(plane,width,top,-1.5,(...args)=>backing.box(...args,wall))
  return model.elevation(name,plane,{width,top})
}

function range(s,id,width,depth,gate){
  const model=building(s,{id,width,depth,period:1913,base:-1.5,eaves,wall,source,inferred})
  const f=pierced(model,'front',s,width)
  const rear=pierced(model,'rear',face(s,0,-depth,pi),width)
  function core(x,w){
    s.box(x,eaves/2-.75,-depth/2,w,eaves+1.5,depth-2*facingDepth,wall)
    s.block(x,-depth/2,w,depth)
  }
  if(gate){
    const w=(width-gate)/2,h=3.025
    for(const k of sides)core(k*(width-w)/2,w)
    s.box(0,(eaves+h)/2,-depth/2,gate,eaves-h,depth-2*facingDepth,wall)
    portals({stone:wall.tint,trim:dress.tint})(f,{id:'yard',width:gate,height:h,spring:2.445,depth,cut:true,rear})
  }else core(0,width)
  s.gable(gate?width/2-.095:-width/2+.095,eaves-.231,-depth/2,.19,2.493,depth-.96,wall)
  return {f,rear}
}

// Market Street, Street View YENY5r1tZk_2KVeoL1hJYQ, March 2026.
// Four cinquefoils, the middle pair sharing a wheel over the fork.
// The great window is already mentioned in Hardy, Jesus College (1899),
// list of illustrations. Individual replacements not dated.
function libraryWindow(f){
  const width=3.86,height=5.58,sill=4.02,spring=3.38,rise=height-spring
  const holes=[]
  const cut=(mouth,maxBevel=.021)=>holes.push({mouth,maxBevel})
  for(const x of [-1.374,-.458,.458,1.374]){
    cut([[x-.393,.084],...cuspedHead(x,3.15,.393,.48,5),[x+.393,.084]])
  }
  cut(roundel(0,4.782,.507,6))
  for(const k of sides){
    function pane(points){
      cut(points.map(([x,y])=>[k*x,y]),.014)
    }
    pane([[.061,3.391],[.247,3.64],[.45,3.727],[.729,3.615],
      [.529,3.85],[.302,4.057],[.15,4.112],[.061,4.114]])
    pane([[.993,3.421],[1.17,3.661],[1.376,3.723],[1.586,3.658],[1.755,3.497],
      [1.715,3.829],[1.591,4.172],[1.46,4.286],[1.298,4.171],[1.097,3.97]])
    pane([[.579,4.203],[.825,3.89],[.975,4.011],[1.245,4.256],
      [1.35,4.452],[1.203,4.63],[1.018,4.803],[.897,4.83],[.72,4.615]])
    pane([[.561,4.704],[.756,4.918],[.562,5.047],[.488,5.071],[.568,4.933]])
  }
  const glass=material('glass','#40545b')
  f.opening({id:'great-light',kind:'tracery',x:0,y:sill+height/2,width,height,rise,lights:4,bars:0,glass,trim:dress},()=>{
    const g=placed(f,0,0,0,sill)
    piercedTracery(g,{holes,width,height,spring,rise},{wall,stone:dress,glass,pitch:0,depth:.146})
    const draw=mouldings(g,120),iron=new Color('#4b4b42')
    for(const x of [-1.374,-.458,.458,1.374]){
      for(let j=1;j<=16;j++){
        const y=.087+.186*j,t=j%4?.012:.03
        draw(iron,[x-.364,y,-.13],[x+.364,y,-.13],[x+.364,y+t,-.13],[x-.364,y+t,-.13])
      }
      for(let j=-2;j<=2;j++){
        const a=x+.127*j
        draw(iron,[a,.09,-.134],[a+.011,.09,-.134],[a+.011,3.236,-.134],[a,3.236,-.134])
      }
    }
  })
  hoodMould(f,{radius:2.123,spring:sill+spring,rise:rise+.188,pointed:true,drop:.144,thickness:.182,colour:aged})
  for(const k of sides)f.box(k*2.184,sill+spring-.14,.094,.269,.132,.269,aged)
  f.box(0,sill-.09,.037,4.206,.18,.284,dress)
}

function library(p){
  const s=face(p,-34.25,28.2),depth=51.7,width=8.5,rise=2.493
  const spec={width,depth,period:1913,id:'jesus/library',eaves,base:-1.5,rise,wall,
    source:source+' Market Street, YENY5r1tZk_2KVeoL1hJYQ, March 2026.',inferred}
  const model=building(s,spec)
  gableFace(s,spec)
  const south=model.elevation('front',s,{top:eaves+rise})
  libraryWindow(south)
  chamberLight(south,'ground',0,2.01,2.69,1.98,4)
  s.box(0,eaves/2-.75,-depth/2,width-2*facingDepth,eaves+1.5,depth-2*facingDepth,wall)
  s.block(0,-depth/2,width,depth)
  const north=face(s,0,-depth,pi)
  gableFace(north,spec)
  const head=model.elevation('ship',north,{top:eaves+rise})
  for(const f of [head,south]){
    for(const k of sides){
      f.beam(k*4.29,eaves,.02,0,eaves+rise,.02,.208,dress)
      f.beam(k*4.25,eaves-.88,.028,0,eaves+rise-.88,.028,.141,aged)
    }
    f.box(0,eaves+rise+.095,.014,.196,.673,.233,dress)
    retain(f,'finial').ball(0,eaves+rise+.442,.014,.134,.176,.134,aged)
    f.course({y:.403,height:.22,depth:.305,material:aged})
  }
  for(const x of [-2.465,0,2.465])for(const y of [2.065,5.34,8.51])
    chamberLight(head,'end-'+x+'-'+y,x,y)
  // The double-height room occupies the upper storeys behind the two
  // registers. The east gallery is recorded in College History p.97.
  const court=pierced(model,'court',face(p,-30,0,pi/2),31.6)
  courtSide(court,15,[0,7,14],false)
  const returnFace=model.elevation('return',face(p,-30,25.95,pi/2),{width:4.5,skin:true})
  for(const x of [-1.066,1.066])chamberLight(returnFace,'return-'+x,x,6.255,1.18,2.01)
  returnFace.box(0,10.087,-.087,4.5,.14,.472,dress)
  // The short wall buried in each of the side ranges is deliberately blind.
  for(const [z,length] of [[-19.65,7.7],[19.75,7.9]])
    p.box(-30-facingDepth/2,4.325,z,facingDepth,11.65,length,wall)
  const garden=pierced(model,'garden',face(p,-38.5,2.35,-pi/2),depth-2*facingDepth)
  const spacing=garden.w/17
  for(let j=-8;j<=8;j++){
    const x=j*spacing
    if(j===-6||j===6)stair(garden,x,'service-'+j)
    else chamberLight(garden,'room-'+j,x,2.17,1.34,1.76)
    // Fellows Garden.jpg shows paired mullions along the west face.
    for(const y of [5.34,8.51])chamberLight(garden,'stall-'+j+'-'+y,x,y,1.73,1.904,3)
  }
  courses(garden,false)
  for(const k of [-6.5,-2.5,2.5,6.5])drain(garden,k*spacing)
  const roof=face(s,0,-depth/2,pi/2)
  // The east-west ridges meet the library at full height. Cut both
  // valleys where their pitches intersect, retaining the broad rear slope.
  const wings=[{x:-34.25,z:2.35,width:depth-.314,depth:width-.76,yaw:pi/2}]
  for(const [z,d] of [[-19.65,7.7],[19.75,7.9]])
    wings.push({x:-17.85,z,width:32.8,depth:d-.76})
  roofPlanes(p,{wings:wings.map(w=>({...w,y:eaves-.231,rise})),colour:slate,thickness:.092})
  for(const x of [-20.67,20.67])stack(roof,x,12.17,0,3,wall)
}

function courses(f,curved,mitres=[0,0]){
  for(const y of [.351,.767,3.93,7.192]){
    const r=y<1?.077:.041
    f.moulding({y,colour:aged,mitres,profile:[[0,-r],[r+.03,-r],[r+.05,-r*.37],[r+.05,r*.28],[0,r]]})
  }
  if(!curved)f.box(0,eaves-.02,-.093,f.w,.172,.445,dress)
  f.box(0,eaves-.159,-.354,f.w,.143,.341,lead)
}

function drain(f,x){
  f=retain(f,'downpipe')
  f.cyl(x,4.466,.173,.057,.057,10.61,lead,8)
  f.box(x,9.72,.156,.304,.364,.347,lead)
  f.box(x,9.894,.156,.372,.092,.381,lead)
  for(const y of [.527,3.93,7.192,9.041])f.box(x,y,.126,.198,.068,.271,lead)
}

function stair(f,x,id,library=false){
  const width=library?1.435:1.026
  const sill=gradedSill(f,x,width+.364,.097,.428)
  f.door({id,x,width,height:2.165,sill,kind:'panelled',paint:'#473427',trim:dress,paired:library})
  f.box(x,sill-.27,.214,width+.338,.54,.499,aged)
  hoodMould(f,{x,spring:sill+2.332,radius:width/2+.162,drop:2.344,colour:dress})
  if(library){
    // Staircase X, segmental pediment beneath the straight hood line.
    hoodMould(f,{x,spring:sill+2.382,radius:1.014,rise:.57,thickness:.161,colour:aged})
    f.box(x,sill+2.356,.108,2.107,.138,.31,dress)
    f.box(x,sill+2.644,.008,.405,.42,.127,dress)
  }
}

// Read left to right looking into each side. The north passage is one
// full station, with two rooms to one stair and three to the other.
// Height and spacing on the south side follow the opposite range where
// the early photograph excludes the wall. The west stair is central.
function courtSide(f,count,doors,through){
  const dx=f.w/count
  crest(f,count)
  const label=retain(f,'label-stops')
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*dx
    if(doors.includes(i))stair(f,x,'stair-'+i,count===15&&i===7)
    else if(!(through&&i===6))chamberLight(f,'lower-'+i,x,2.065)
    chamberLight(f,'upper-'+i,x,5.34)
    chamberLight(f,'attic-'+i,x,8.51)
    for(const y of [2.615,5.89,9.06]){
      if(y<3&&(doors.includes(i)||through&&i===6))continue
      for(const k of sides)label.box(x+k*(dx/2+.725)/2,y,.035,dx/2-.705,.104,.216,aged)
    }
  }
  courses(f,true,count===15?[-1,-1]:through?[-1,0]:[0,-1])
  for(const i of count===15?[-4.5,4.5]:[-4.5,1.5,5.5])drain(f,i*dx)
}

function outerSide(f,north){
  // Jesus College Third Quad.jpg shows square stops and stepped heads on
  // the yard side. Market pans oONQbE8tFjpbvPqD9dBr1Q and 74HSQkv1-BMuKuBEiHbPXw
  // show a plain parapet, three projecting stacks and grouped labels.
  const stations=north?Array.from({length:13},(_,i)=>(i-6)*f.w/13):
    [-13.097,-11.293,-7.693,-5.679,-2.159,-.421,1.314,3.054,6.5,8.328,10.179,12.926]
  for(const [i,x] of stations.entries()){
    if(!north&&i===1)stair(f,x,'market-door')
    else if(!north||i!==6)chamberLight(f,'ground-'+i,x,2.065,1.077)
    for(const y of [5.34,8.51])chamberLight(f,'rooms-'+i+'-'+y,x,y,1.077)
  }
  courses(f,north)
  for(const x of north?[-10.97,-3.295,7.69]:[-12.187,-1.291,9.252])drain(f,x)
  if(north){
    crest(f,13)
  }else{
    for(const x of [-9.485,-3.958,4.777]){
      f.box(x,9.83,-.355,1.91,1.802,1.003,wall)
      f.box(x,10.656,-.355,2.063,.166,1.153,aged)
      for(let i=-1;i<=1;i++){
        const u=x+.532*i
        f.box(u,11.124,-.344,.528,.886,.835,wall)
        f.box(u,12.318,-.344,.38,1.865,.576,wall)
        for(const y of [11.51,13.205])f.box(u,y,-.344,.505,.173,.69,dress)
      }
    }
  }
}

export function jesusRear(s,p,g){
  library(p)
  const north=range(face(p,-15.725,-15.8),'jesus/second/north',28.55,7.7,1.78)
  courtSide(north.f,13,[3,10],true)
  outerSide(north.rear,true)
  const south=range(face(p,-15.725,15.8,pi),'jesus/second/south',28.55,7.9)
  courtSide(south.f,13,[3,9],false)
  outerSide(south.rear,false)
  courtyard(p,g,north.f)
  westYards(s,p,g)
  marketScreen(p,g)
}

// POX0089585, posts and loose chains around a single unbroken lawn.
// The east walk stays outside the hall bay and both passage axes.
function courtyard(p,g,f){
  g.box(-15.725,0,0,28.55,.09,31.6,'#bbab92')
  g.box(-15.725,.006,-19.65,1.78,.09,7.7,'#9d907c')
  g.box(-16.1,.032,0,18.1,.102,21.8,'#778945')
  for(const k of sides){
    g.box(-16.1+k*9.09,.039,0,.085,.09,21.96,aged)
    g.box(-16.1,.039,k*10.94,18.1,.09,.085,aged)
    for(const across of [true,false]){
      const edge=across?face(p,-16.1,k*11.225):face(p,-16.1+k*9.36,0,pi/2)
      const length=across?18.72:22.45,n=across?6:7
      const chain=retain(edge,'grass-chain')
      const h=u=>gradedSill(edge,u,.1,.717,0)
      for(let j=0;j<n;j++){
        const x=(j/n-.5)*length,y=h(x),Y=h(x+length/n)
        function post(u,v){
          chain.cyl(u,v-.501,0,.041,.046,1.002,lead,7)
          chain.ball(u,v+.021,0,.069,.084,.069,lead)
        }
        if(across||j)post(x,y)
        if(across&&j===n-1)post(length/2,Y)
        const point=t=>[x+t*length/n,y+t*(Y-y)-.054-.609*t*(1-t),0]
        for(let i=0;i<4;i++)chain.beam(...point(i/4),...point((i+1)/4),.019,lead)
      }
    }
  }
  ivy(f,[[-8.711,1.92,.281,.59,1.622],[-6.54,3.34,.246,2.711,.415],
    [1.28,1.86,.264,.447,1.567],[3.242,3.417,.238,2.335,.421]])
}

function screen(p,a,b,c,d,h){
  const f=face(p,(a+c)/2,(b+d)/2,Math.atan2(b-d,c-a)),w=Math.hypot(c-a,d-b)
  f.box(0,h/2-.75,0,w,h+1.5,.367,wall)
  f.box(0,h+.023,0,w+.055,.146,.495,aged)
  f.box(0,h+.119,0,w+.046,.066,.4,dress)
  f.block(0,0,w,.367,false)
}

function westYards(s,p,g){
  // 1908 bath block on the west side of the yard (College History
  // pp.97–98). The OS mass is broken around two narrow service courts.
  // Earlier footprint and roof uncertain in the revised sheet.
  g.box(-22.575,.001,-27.125,31.85,.086,7.25,'#af9d82')
  g.box(-45.56,.001,-28.40,14.12,.086,4.92,'#af9d82')
  g.box(-40.69,.002,1.105,4.38,.089,54.19,'#a4947a')
  g.box(-40.985,.043,-2,2.81,.078,33.21,'#748046')
  for(const [x,z,h] of [[-41.16,-16,6.3],[-41.31,-2.13,7.48],[-41.1,12.57,6.435],[-10.7,-27.73,5.481]]){
    const [a,b]=g.point(x,z)
    broadleaf(s,a,b,h,true)
  }
  screen(p,-42.91,18.69,-42.91,-9.4,2.465)
  screen(p,-42.92,28.226,-38.5,28.226,2.52)
  const baths=face(p,-43.14,-17.95,pi/2),width=15.762,depth=9.48,h=5.227
  const model=building(baths,{id:'jesus/baths',period:1913,width,depth,eaves:h,base:-1.5,wall,
    source:'OS 25-inch City plate and College History p.98, bathroom block rebuilt 1908, demolished 1971.',
    inferred:'Position within west service plots, all openings, heights and roof.'})
  const f=model.elevation('front',baths,{skin:true})
  baths.box(0,h/2-.75,-depth/2,width,h+1.5,depth-2*facingDepth,material('rubble','#ad9977'))
  baths.block(0,-depth/2,width,depth)
  const rear=model.elevation('rear',face(baths,0,-depth,pi),{skin:true})
  for(const g of [f,rear]){
    for(let i=-3;i<=3;i++){
      const x=i*2.15
      if(i===-2&&g===f)stair(g,x,'entrance')
      else g.opening({id:'wash-'+i,x,y:2.486,width:.935,height:1.42,kind:'casement',lights:2,rows:3})
    }
    g.box(0,h-.063,0,width,.161,.323,lead)
  }
  roofPlanes(baths,{wings:[{width:width+.34,depth:depth+.34,z:-depth/2,y:h,rise:2.16,hip:3.37}],colour:slate,thickness:.134})
  stack(baths,-4.44,h+2.159,-depth/2,2,wall)
  screen(p,-43.14,-10.069,-42.91,-9.39,2.465)
  screen(p,-52.62,-25.8,-52.62,-32.22,2.46)
}

function marketScreen(p,g){
  // A sloping boundary independent of the ranges. The modern fence
  // across the Library end belongs to the later redevelopment.
  const a=-30,b=28.12,c=-1.45,d=23.95
  const t=x=>b+(d-b)*(x-a)/(c-a)
  const x=-25.38,w=3.272
  for(const [u,v] of [[a,x-w/2],[x+w/2,c]])screen(p,u,t(u),v,t(v),2.52)
  const gate=face(p,x,t(x),Math.atan2(b-d,c-a)),width=w/Math.cos(gate.yaw-p.yaw)
  const model=building(gate,{id:'jesus/market/gate',width,depth:.465,eaves:3.492,wall,period:1913,
    source:'Street View oONQbE8tFjpbvPqD9dBr1Q, March 2026, and OS City plate.',
    inferred:'Age of repair, gate boards and hardware.'})
  const f=model.elevation('front',gate,{base:-1.5,skin:true})
  f.box(0,.996,-.205,width,4.992,.303,wall)
  portals({stone:wall.tint,trim:aged})(f,{id:'oak',width:2.275,height:2.825,spring:2.34,cut:true})
  f.box(0,3.54,-.13,width+.15,.145,.675,aged)
  f.block(0,-.105,width,.49,false)
  for(let i=0;i<12;i++){
    const u=a+(i+.5)*(c-a)/12
    g.box(u,0,(23.7+t(u))/2,(c-a)/12,.09,t(u)-23.7,'#ac997e')
  }
}
