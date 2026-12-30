import {Color} from 'three'
import {site} from '../core/site.js'
import {gate,gauged,hallHood,hallLight,rain,venetian} from './hertfordCourt.js'
import {leadLight} from './hertfordLights.js'
import {rubbleCorners} from '../architecture/masonry/rubble.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {masonryFaces} from '../architecture/mitredRange.js'
import {sweep} from '../architecture/geometry/surfaces.js'
import {stoneBed} from '../architecture/masonry/jointedStone.js'
import {chapelExterior} from './hertfordChapel.js'
import {block} from '../architecture/geometry/solids.js'
import {pi,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {quadRange} from '../architecture/masonry/quadRange.js'
import {line,intersect} from '../architecture/geometry/settingOut.js'
import {masonryAssembly} from '../architecture/geometry/assembly.js'
import {roofOnPlan} from '../architecture/roofs/planRoof.js'
import {dormer,roofStack} from '../architecture/roofs/assembly.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {parcel,lawn,gravel,surround,path} from '../landscape/cover.js'

// January 1914. Survey lines from the OS inset, roof breaks from the EA
// surface model. Insall, Hertford College Library (2021), plates 7–10,
// 18–24 and 42–45. Newton's old chapel became the library in 1910.
const ash=material('weatheredAshlar','#c9b594'),old=material('weatheredAshlar','#b5a282')
const bath=material('ashlar','#d1bb94'),trim='#e0cea9',rubble=material('rubble','#b8a585')
const stone=new Color(trim),slate='#726d66'
const sill=profile(-.012).projection(.109).drip(.022,.009).projection(.015).fillet(.064)
  .projection(-.004).fillet(.005).projection(.004).fillet(.018).weather(.155,.052).points
const cornice=profile(-.021).projection(.122).fillet(.036).astragal(.008).fillet(.007)
  .ovolo(.052,.046).projection(.025).fillet(.016).projection(.012).drip(.016,.008)
  .projection(.019).fillet(.062).cymaRecta(.034,.041).fillet(.013).weather(.286,.034).points
function range(id,outline,eaves,wall,source,options={}){
  const q=quadRange(outline,{id:'hertford/'+id,period:1914,wall,eaves,
    source:'OS inset, EA DSM, Insall (2021). '+source,
    inferred:'Hidden returns, roof sections, stacks, rear window spacing and finishes.',...options})
  if(wall===rubble){
    for(const f of [q.front,q.rear])f.moulding({y:eaves-.203,profile:sill,colour:old})
  }else{
    q.belt.moulding({y:.42,profile:sill,colour:trim})
    q.belt.moulding({y:eaves-.275,profile:cornice,colour:trim})
  }
  return q
}
function sash(f,id,x,y,width,height,rows=4){
  f.opening({id,x,y,width,height,kind:'sash',lights:3,rows,trim:'#e6d9bb'})
}
function cover(q,y,pitch,{hips=Infinity,clip,openings=[]}={}){
  const end={pitch:hips,close:false}
  const left=clip?{pitch,eaves:clip,close:false}:end
  const {skeleton}=roofOnPlan(q.s,{plan:q.plan,y,pitch,edges:[{},end,{},left],
    colour:slate,thickness:.096,openings,clearance:.047})
  if(!skeleton.walls.length)return
  // Face the vertical reaches up to the actual sloping verge. At the
  // cottage the hipped plane takes over before the two rakes meet.
  const draw=masonryFaces(q.s,rubble)
  for(const {points:p} of skeleton.walls){
    draw(...p)
    for(const rail of [[p[0],p.at(-1)],[p[1],p[2]]]){
      const [a,b]=rail
      if(b[1]-a[1]<.025)continue
      sweep(q.s,stone,rail,[[-.103,-.048],[.041,-.048],[.064,-.031],[.064,.038],[.054,.046],
        [.021,.046],[.017,.041],[.013,.046],[-.103,.046]],
        {up:[0,1,0],caps:true,closed:true})
    }
  }
}
function stack(q,x,z,y){
  return roofStack(q.s,{x,z,base:y-1.35,shoulder:y-.24,sill:y+.22,top:y+1.74,width:1.44,flues:3,colour:stone})
}
function dormers(q,f,axes,y,pitch,w,{setback=.31,...detail}={}){
  return axes.map(x=>{
    const z=-setback
    const cut=dormer(f,{x,z,y:y-z*pitch,pitch,opening:w,lift:1.18,rise:.71,...detail})
    return {...cut,plan:cut.plan.map(p=>q.local(f.survey(...p)))}
  })
}

function northQuad(){
  const abut=site(0,-9.04,609.3,45.25,pi/2-.16)
  const west=line(abut.survey(0,-11.82),abut.survey(21.06,-11.82))
  const east=line([631.61,45.66],[630.71,54.28])
  const street=line([631.61,45.66],[611.78,44.78]),quad=line([612.7,59.47],[631.96,58.184])
  const mid=line([612,52.1],[631,52])
  const ends=l=>[intersect(l,west),intersect(l,east)]
  const [A,B]=ends(street),[C,D]=ends(mid),[E,F]=ends(quad)
  const assembly=masonryAssembly(abut)
  const lane=range('jackson-lane',[B,A,C,D],10.16,ash,'Taunt POX0109651, 1907.',{assembly,party:[1,2]})
  const court=range('jackson-court',[E,F,D,C],10.16,bath,'Taunt POX0122845, POX0122856, 1890.',{assembly,party:[2,3]})
  assembly.finish()
  // POX0122856 shows an extra doorway hard against the west return,
  // then six sashes and a second door. Keep the first arch out of the
  // seven-bay setting out. POX0122845 gives the four sill blocks.
  const f=court.front,returnBay=1.924,p=(f.w-returnBay)/7,centre=returnBay/2
  gate(f,(returnBay-f.w)/2,{id:'west-stair',round:true,width:1.093,height:2.113})
  for(let i=-3;i<=3;i++){
    const x=centre+i*p
    if(i===1)gate(f,x,{round:true,width:1.293})
    else{
      sash(f,'base-'+i,x,1.957,1.045,1.793)
      gauged(f,x,2.854,1.045)
    }
    sash(f,'attic-'+i,x,8.638,1.051,1.689)
    for(const [j,y] of [1.957,5.54,8.562].entries()){
      const u=i*lane.front.w/7
      sash(lane.front,'lane-'+i+'-'+j,u,y,1.237,j===2?1.548:1.864)
      if(!j)gauged(lane.front,u,y+.932,1.237)
      else course(lane.front,stone,[[u-.794,y+(j===2?.79:.948),0],[u+.794,y+(j===2?.79:.948),0]],sill)
    }
  }
  for(const [j,k] of [-1,0,1].entries())venetian(f,centre+k*p*2.331,'piano-'+j)
  for(const g of [f,lane.front]){
    for(let j=0;j<8;j++)g.moulding({y:.723+j*.354,clearance:.027,colour:old,
      profile:[[-.008,0],[.014,.006],[.014,.013],[.005,.017],[.014,.022],[.014,.029],[-.008,.035]]})
    for(const y of [3.473,7.326])g.moulding({y,profile:sill,colour:trim})
    // Leaders descend in the masonry between groups, clear of both
    // the projecting cornice and the outermost wing of each Venetian.
    for(const k of sides){
      const x=g===f?centre+k*p*1.411:k*g.w*1.5/7
      downpipe(g,{path:[[x,9.61,.224],[x,9.264,.224],[x,9.085,.192],[x,.29,.192],[x,.137,.329]],radius:.042})
    }
  }
  // The short exposed return looks into the angle by the older hall.
  for(const [j,y] of [1.96,5.54,8.562].entries())sash(court.right,'return-'+j,.287,y,1.01,1.52)
  // Separate ridges drain to the shared skew valley.
  for(const q of [lane,court]){
    const openings=sides.map(k=>stack(q,k*4.63,-3.24,12.12))
    cover(q,10.16,.589,{hips:1.93,openings})
  }
  const valley=court.rear
  course(valley,reliefColour('#777473','lead'),[[-valley.w/2,10.16,0],[valley.w/2,10.16,0]],
    [[-.261,.147],[-.218,.154],[-.068,.045],[.065,.045],[.218,.154],[.261,.147],[.079,.011],[-.079,.011]])
}

function oldBuildings(){
  const q=range('old-hall',[[630.71,54.28],[646.927,56.156],[647.18,47.13],[631.61,45.66]],
    8.062,rubble,'Taunt POX0122845 and POX0109651.')
  // Two broad cross windows and the little corner door, POX0122845.
  // The last 6 m of this wall is behind Hart Hall. Above the door a
  // single light takes up the narrow space before the return.
  for(const [i,x] of [-5.946,-1.906].entries()){
    hallLight(q.front,'upper-'+i,x,5.871,1.434,1.692,2,true)
    hallLight(q.front,'lower-'+(i*2),x,2.081,2.093,2.485,3,true)
  }
  hallLight(q.front,'upper-2',1.061,4.536,.707,1.407,1)
  gate(q.front,1.061,{width:1.052,boarded:true})
  for(const [i,x] of [-5.27,0,5.27].entries()){
    hallLight(q.rear,'upper-'+i,x,5.46,1.826,2.34,3,true)
    hallLight(q.rear,'lower-'+i,x,1.742,1.867,1.631)
  }
  for(const f of [q.front,q.rear])f.moulding({y:3.59,profile:sill,colour:trim})
  rain(q.front,8.062,[-3.885])
  rain(q.rear,8.062,[-6.965,6.965])
  hallLight(q.right,'yard-slit',1.46,5.607,.637,1.173,1)
  rubbleCorners({...q,ends:{1:q.right}},rubble,8.062)
  cover(q,8.062,.881,{openings:[...dormers(q,q.rear,[-4.96,0,4.96],8.062,.881,2.15),
    stack(q,2.31,-4.22,11.929)]})

  // Carry the hall end to its true skew joint. The east boundary steps
  // in beside the neighbouring yard rather than entering its outbuilding.
  const east=range('hart-hall',[[640.936,55.463],[641.371,77.382],[645.84,77.295],[646.927,56.156]],
    6.973,rubble,'Taunt POX0122845, gabled upper lights.')
  const axes=[-2,-1,0,1,2].map(i=>i*4.314)
  for(const f of [east.front,east.rear]){
    axes.forEach((x,i)=>{
      if(i===2)gate(f,x,{boarded:true})
      else hallLight(f,'ground-'+i,x,1.633,1.927,1.582)
      hallLight(f,'upper-'+i,x,4.959,1.955,1.968,3,true)
    })
    f.moulding({y:3.432,profile:sill,colour:trim})
    rain(f,6.973,[-6.471,6.471])
  }
  hallHood(east.front)
  for(const k of sides)hallLight(east.front,'lobby-'+k,k*1.684,1.841,.535,1.239,1)
  rubbleCorners({...east,ends:{1:east.right}},rubble,6.973)
  // The south gable faces the little service court. Match the pitch
  // at both verges. End light and ironwork inferred from adjacent work.
  hallLight(east.right,'service',.511,4.774,1.021,1.519,2)
  gate(east.right,-.521,{width:1.009,height:2.015,boarded:true})
  cover(east,6.973,1.53,{openings:[...dormers(east,east.front,axes,6.973,1.53,2.341,
      {setback:.012,lights:3,headRise:0,transom:1.215,lift:1.91,rise:1.126}),
    stack(east,-5.07,-2.584,11.163)]})
  const cottage=range('cottage',[[641.413,82.526],[641.612,94.26635],[647.69,94.15086],[647.49,82.413]],
    6.416,rubble,'Newton cottage, OHC POX0076361, POX0122944 and POX0122934.')
  for(const f of [cottage.front,cottage.rear]){
    for(const i of [-1,0,1]){
      const x=i*3.29
      if(!i)gate(f,x,{boarded:f===cottage.rear,width:1.187})
      else{
        sash(f,'lower-'+i,x,1.649,1.319,1.812)
        gauged(f,x,2.555,1.319)
      }
      sash(f,'upper-'+i,x,4.691,1.258,1.739)
      gauged(f,x,5.561,1.258)
    }
    f.moulding({y:3.19,profile:sill,colour:trim})
    rain(f,6.416,[-5.297,5.297])
  }
  // The blank gable in POX0122944 has a short clipped apex above
  // the yard. Stop the long eaves fillets at its two quoins.
  rubbleCorners({...cottage,ends:{'-1':cottage.left}},rubble,6.416)
  cover(cottage,6.416,1.26,{clip:9.642,openings:[...dormers(cottage,cottage.front,[-3.29,0,3.29],6.416,1.26,1.636),
    stack(cottage,-1.62,-3.09,10.236)]})
}

// Insall pp.12–13, §3.2.2 and plates 18–19. Newton's chapel in its
// 1910 library use: leaded lights with small vents and a door in the
// last bay. Omit the post-war link, rear extension and enlarged vents.
function readingRoom(){
  const outline=[[630.633,96.206],[618.319,96.32],[618.394,104.428],[630.708,104.314]]
  const assembly=masonryAssembly(site(0,0,...outline[0]))
  const q=range('library',outline,7.24,old,'OHC POX0076361, POX0122934. Insall pp.12–13, §3.2.2.',
    {assembly,inferred:'Rear and end spacing, casement dimensions and roof drainage.'})
  clearStorey(q,assembly,2.907,6.852)
  for(const f of [q.front,q.rear]){
    for(const i of [-1,0,1])leadLight(f,{id:'reader-'+i,x:i*3.572,bottom:3.065,top:6.284,
      width:1.472,library:true,columns:6,rows:11})
    const face=stoneBed(f,{joint:.008,arris:.004})
    for(const k of sides)for(let j=0;j<19;j++){
      const x=k*(f.w/2-.009),v=.56+j*.337,u=x-k*(j%2?.329:.511)
      face.stone([[x,v],[u,v],[u,v+.337],[x,v+.337]],.033,.059,trim)
    }
  }
  gate(q.front,3.572,{width:1.238,height:2.079})
  leadLight(q.left,{id:'end',x:0,bottom:3.065,top:6.284,width:1.665,library:true,columns:6,rows:11})
  q.belt.moulding({y:2.713,profile:sill,colour:trim})
  const parapet={parapet:.818,depth:.297,gutter:.225,stone:old.tint}
  const end={...parapet,pitch:.611}
  roofOnPlan(q.s,{plan:q.plan,y:7.24,pitch:.451,colour:slate,thickness:.085,
    edges:[parapet,end,{...parapet,outlets:[-4.842,4.842]},end]})
  for(const x of [-4.842,4.842])downpipe(q.rear,{path:[[x,6.804,.303],[x,6.38,.303],[x,6.164,.19],[x,.27,.19],[x,.128,.314]]})
}

// High chapel and library lights have open backs. Clear the core between
// their shared sill and lintel courses, leaving the four pierced skins.
function clearStorey(q,assembly,bottom,top){
  const depth=-Math.min(...q.plan.map(p=>p[1]))
  assembly.cut('interior',q.s,block(0,-depth/2,q.front.w+2,depth+2,bottom,top),ash)
  assembly.finish()
}

function chapel(){
  const w=26.35,d=9.88,h=11.54
  const datum=site(0,0,633,94.43,-.019),assembly=masonryAssembly(datum)
  const q=range('chapel',[[w,0],[0,0],[0,d],[w,d]].map(p=>datum.survey(...p)),
    h,ash,'Taunt POX0122944, POX0125771, POX0122912 and POX0122934, 1908–09. Insall pls 19–24.',
    {assembly,inferred:'Lining and lead sections, internal bearings, carving depth, vents and turret terminal.'})
  clearStorey(q,assembly,3.45,11.22)
  chapelExterior(q)
}

export function radcliffeHertford(){
  northQuad()
  oldBuildings()
  readingRoom()
  chapel()
  parcel([[589.37,45.54],[603.16,44.23],[611.12,111.2],[601.87,107.2]],
    {...surround,colour:'#a79d8b'})
  parcel([[614.2,58.22],[641,57.86],[642,95.96],[617.24,97.12]],{...surround,colour:'#b9a486'})
  parcel([[620.56,61.66],[636.67,61.39],[636.97,91.98],[620.97,92.11]],lawn)
  path([[604.78,79.7],[616.71,77.66],[620.97,77.66]],2.74,gravel)
  // Low wall across the narrow break beside the chapel and at the rear
  // of the yard between Hart Hall and the cottage.
  for(const [a,b,A,B] of [[630.47,101.9,632.74,101.9],[645.84,77.295,647.126,82.613]]){
    const m=site(0,0,(a+A)/2,(b+B)/2,Math.atan2(B-b,A-a))
    const width=Math.hypot(A-a,B-b)
    m.box(0,1.027,0,width,3.141,.437,old)
    const n=Math.ceil(width/.803)
    for(let i=0;i<n;i++){
      const a=width*(i/n-.5)+.003,b=a+width/n-.006
      course(m,stone,[[a,2.593,0],[b,2.593,0]],
        [[-.302,0],[-.267,0],[-.262,.009],[-.254,.009],[-.249,0],[.249,0],[.254,.009],[.262,.009],
          [.267,0],[.302,0],[.302,.084],[.294,.092],[0,.157],[-.294,.092],[-.302,.084]])
    }
    m.block(0,0,width,.437)
  }
}
