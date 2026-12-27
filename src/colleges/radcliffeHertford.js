import {Color} from 'three'
import {site} from '../core/site.js'
import {stagedTower} from '../architecture/roofs/tower.js'
import {openingContour,wallOpening} from '../architecture/masonry/deepOpening.js'
import {repeatColumn} from '../architecture/classical/orders.js'
import {acanthusSpray,carving,rosette} from '../architecture/ornament/relief.js'
import {face,pi,sides} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {quadRange} from '../architecture/masonry/quadRange.js'
import {line,intersect} from '../architecture/geometry/settingOut.js'
import {masonryAssembly} from '../architecture/geometry/assembly.js'
import {profile} from '../architecture/geometry/moulding.js'
import {roofOnPlan} from '../architecture/roofs/planRoof.js'
import {dormer,roofStack} from '../architecture/roofs/assembly.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {archPath,section} from '../architecture/profiles.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {parcel,lawn,gravel,surround,path} from '../landscape/cover.js'

// January 1914. Survey lines from the OS inset, roof breaks from the EA
// surface model. Insall, Hertford College Library (2021), plates 7–10,
// 18–24 and 42–45. Newton's old chapel became the library in 1910.
const ash=material('weatheredAshlar','#c9b594'),old=material('weatheredAshlar','#b5a282')
const bath=material('ashlar','#d1bb94'),trim='#e0cea9',oak='#493727'
const stone=new Color(trim),slate='#726d66'
const sill=profile(-.012).projection(.146).fillet(.087).weather(.155,.052).points
const cornice=[[-.02,0],[.09,0],[.09,.053],[.16,.108],[.16,.145],[.253,.184],[.253,.267],[-.02,.267]]
const rim=[[-.025,-.018],[-.025,.072],[.027,.105],[.07,.105],[.083,.077],[.13,.077],[.13,-.02]]
function range(id,outline,eaves,wall,source,options={}){
  const q=quadRange(outline,{id:'hertford/'+id,period:1914,wall,eaves,
    source:'OS inset, EA DSM, Insall (2021). '+source,
    inferred:'Hidden returns, roof sections, stacks, rear window spacing and finishes.',...options})
  q.belt.moulding({y:.42,profile:sill,colour:trim})
  q.belt.moulding({y:eaves-.271,profile:cornice,colour:trim})
  return q
}
function room(f,id,x,y,width,height,kind='sash',lights=3,rows=5){
  f.opening({id,x,y,width,height,kind,lights,rows,bars:kind==='square'?1:0,trim})
}
function gate(f,x,width=1.38){
  f.door({x,id:'door',sill:.11,width,height:2.29,paint:oak,trim})
  const draw=mouldings(f,450)
  section(archPath(x,2.4,width/2,.61,false),rim,(...p)=>draw(stone,...p))
  const arc=archPath(x,2.4,width/2,.61,false)
  for(let i=1;i<arc.length;i++)draw(new Color('#39312c'),[x,2.4,.024],[...arc[i-1],.024],[...arc[i],.024])
}
function cover(q,y,pitch,{hips=Infinity,openings=[],colour=slate}={}){
  const end={pitch:hips}
  roofOnPlan(q.s,{plan:q.plan,y,pitch,edges:[{},end,{},end],wall:ash,colour,thickness:.096,openings,clearance:.047})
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

// POX0122845 and POX0122856, Taunt 1890. A fan above the middle sash,
// with a continuous impost over the two narrow side lights.
function venetian(f,x,id){
  room(f,id+'-centre',x,5.678,1.133,2.341,'fan')
  for(const k of sides){
    room(f,id+'-'+k,x+k*1.167,5.395,.79,1.775,'sash',2)
    f.box(x+k*.71,5.362,.094,.183,1.811,.219,bath)
    f.box(x+k*1.168,6.319,.081,1.163,.151,.29,trim)
    f.box(x+k*1.168,4.242,.094,.183,.253,.232,bath)
  }
  f.box(x,4.432,.086,3.62,.139,.362,trim)
  const draw=mouldings(f,450)
  section(archPath(x,6.282,.616,.615,false),rim,(...p)=>draw(stone,...p))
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
  const f=court.front,p=f.w/7
  for(let i=-3;i<=3;i++){
    if(i===1)gate(f,p)
    else room(f,'base-'+i,i*p,1.957,1.076,1.793)
    room(f,'attic-'+i,i*p,8.638,1.051,1.689)
    for(const y of [1.012,2.92])if(i!==1)f.box(i*p,y,.045,1.34,.114,.192,trim)
    for(const [j,y] of [1.957,5.54,8.562].entries())
      room(lane.front,'lane-'+i+'-'+j,i*lane.front.w/7,y,1.237,j===2?1.548:1.864)
  }
  for(const [j,x] of [-1,0,1].entries())venetian(f,x*f.w*.319,'piano-'+j)
  for(let j=0;j<8;j++)f.course({y:.729+j*.354,height:.023,z:.011,depth:.024,material:old})
  for(const g of [f,lane.front]){
    for(const y of [3.473,7.326])g.moulding({y,profile:sill,colour:trim})
    for(const k of sides)downpipe(g,{path:[[k*g.w*.209,9.49,.26],[k*g.w*.209,8.96,.26],
      [k*g.w*.209,8.67,.181],[k*g.w*.209,.29,.181],[k*g.w*.209,.137,.32]]})
  }
  // Separate ridges drain to the shared skew valley.
  for(const q of [lane,court]){
    const openings=sides.map(k=>stack(q,k*4.63,-3.24,12.12))
    cover(q,10.16,.589,{hips:1.93,openings})
  }
}

function oldBuildings(){
  const q=range('old-hall',[[630.71,54.28],[646.927,56.156],[647.18,47.13],[631.61,45.66]],
    8.062,old,'Taunt POX0122845 and POX0109651.')
  for(const f of [q.front,q.rear]){
    for(const [i,x] of [-5.27,0,5.27].entries()){
      room(f,'upper-'+i,x,5.46,1.826,2.34,'square')
      if(i===1&&f===q.front)gate(f,x)
      else room(f,'lower-'+i,x,1.742,1.867,1.631,'square')
    }
    f.moulding({y:3.59,profile:sill,colour:trim})
  }
  cover(q,8.062,.881,{openings:[...dormers(q,q.rear,[-4.96,0,4.96],8.062,.881,2.15),
    stack(q,2.31,-4.22,11.929)]})

  // Carry the hall end to its true skew joint. The east boundary steps
  // in beside the neighbouring yard rather than entering its outbuilding.
  const east=range('hart-hall',[[640.936,55.463],[641.371,77.382],[645.84,77.295],[646.927,56.156]],
    6.973,old,'Taunt POX0122845, gabled upper lights.')
  const axes=[-2,-1,0,1,2].map(i=>i*4.314)
  for(const f of [east.front,east.rear]){
    axes.forEach((x,i)=>{
      if(i===2)gate(f,x)
      else room(f,'ground-'+i,x,1.633,1.927,1.582,'square')
      room(f,'upper-'+i,x,4.959,1.955,1.968,'square')
    })
    f.moulding({y:3.432,profile:sill,colour:trim})
  }
  cover(east,6.973,1.53,{openings:[...dormers(east,east.front,axes,6.973,1.53,2.341,
      {setback:.012,lights:3,headRise:0,transom:1.215,lift:1.91,rise:1.126}),
    stack(east,-5.07,-2.584,11.163)]})
  const cottage=range('cottage',[[641.413,82.526],[641.612,94.26635],[647.69,94.15086],[647.49,82.413]],
    6.416,bath,'Newton cottage, OHC POX0076361 and POX0122934.')
  for(const f of [cottage.front,cottage.rear]){
    for(const i of [-1,0,1]){
      if(!i&&f===cottage.front)gate(f,0)
      else room(f,'lower-'+i,i*3.29,1.649,1.319,1.812)
      room(f,'upper-'+i,i*3.29,4.691,1.258,1.739)
    }
    f.moulding({y:3.19,profile:sill,colour:trim})
  }
  cover(cottage,6.416,1.26,{openings:[...dormers(cottage,cottage.front,[-3.29,0,3.29],6.416,1.26,1.636),
    stack(cottage,-1.62,-3.09,10.236)]})
  const library=range('library',[[630.633,96.206],[618.319,96.32],[618.394,104.428],[630.708,104.314]],
    7.24,old,'OHC POX0076361, POX0122934. Insall p.13.')
  for(const f of [library.front,library.rear]){
    for(const i of [-1,0,1])room(f,'reader-'+i,i*3.572,4.601,1.36,2.269,'fan')
    f.moulding({y:2.751,profile:sill,colour:trim})
    f.box(0,7.487,-.156,f.w,.711,.321,ash)
    f.box(0,7.914,-.156,f.w+.134,.146,.474,trim)
  }
  gate(library.front,4.61)
  room(library.left,'end',0,4.813,1.665,2.47,'fan')
  cover(library,7.24,.451,{hips:.611})
}

// Taunt, September 1908 POX0122944 and 1909 POX0122934. The gallery
// projects from the two western bays, ending on the stair turret.
// POX0125771 shows alternating sprays and flowers above each arch.
function loggia(f,axes){
  const pitch=axes[0]-axes[1]
  const depth=1.72,project=face(f,0,depth),plants=[],shafts=[]
  for(const x of axes){
    const g=face(project,x,0)
    const cut=openingContour({width:2.938,sill:-.48,head:3.94,rise:1.179})
    wallOpening(g,{width:pitch,top:4.189,base:-.48,depth:depth+.01,
      layers:[{depth:0,cut},{depth:.233,cut},{depth:depth+.01,cut}],
      front:new Color('#c4af8e'),back:stone,lining:new Color('#bba589')})
    const draw=mouldings(g,680)
    section(cut.slice(1,-1),rim,(...p)=>draw(stone,...p))
    g.box(0,3.919,.076,.304,.413,.217,trim)
    g.box(0,4.526,-.143,pitch,.694,.424,ash)
    for(const k of sides){
      const u=k*1.511
      g.box(u,.135,.069,.713,.408,.784,ash)
      g.box(u,2.741,.117,.722,.187,.713,trim)
      shafts.push({x:x+u,y:.339,z:depth+.09})
      for(const j of [0,1]){
        const v=k*(.593+j*.896)
        plants.push({x:x+v,y:4.226,z:depth+.085})
        g.box(k*(.973+j*.897),4.526,.097,.112,.637,.141,trim)
      }
    }
    f.part('arcade-'+axes.indexOf(x),{kind:'arch',x,y:2.1,width:pitch,height:4.19,z:depth/2,depth})
  }
  repeatColumn(f,shafts,{horizon:false,height:2.312,radius:.185,order:'ionic',colour:trim,flutes:0})
  repeatRelief(f,plants,g=>{
    acanthusSpray(carving(g,{size:.659,colour:trim}),{fine:false})
    rosette(g,{y:.472,z:.071,size:.197,petals:5,colour:trim})
  })
  const m=(axes[0]+axes[1])/2
  for(const y of [4.08,4.874])project.box(m,y,-.749,2*pitch+.06,.144,1.965,trim)
  project.box(m,4.946,-.799,2*pitch+.04,.042,1.865,'#706b61')
  for(const x of [m-pitch+.14,m+pitch-.14])project.box(x,4.511,-.86,.278,.732,1.71,bath)
  // The arches lead into recesses at the chapel door.
  const cheek=(pitch-2.938)/2
  for(const k of sides)f.obstacle(m+k*(pitch-cheek/2),depth/2,cheek,depth)
  f.obstacle(m,depth/2,2*cheek,depth)
  for(const p of shafts)f.obstacle(p.x,p.z,.713,.784)
}

function stairTower(f){
  const g=face(f,12.92,.29),copper=new Color('#659086')
  f.part('stair',{kind:'tower',x:12.92,z:.29,y:8.8,width:3.25,height:17.6,depth:3.25})
  g.block(0,0,2.76,2.76)
  const shaft=(b,{width,y,top,bearing})=>{
    const widthOfCut=.672
    if(Math.cos(bearing)<-.1)b.box(0,(y+top)/2,-.144,width,top-y,.288,bath)
    else{
      const cut=openingContour({width:widthOfCut,sill:y+1.35,head:y+3.12,rise:.218})
      wallOpening(b,{width,top,base:y,depth:.22,layers:[{depth:0,cut},{depth:.126,cut}],
        front:new Color(bath.tint),lining:stone,blindColour:new Color('#3f4341')})
      b.box(0,y+2.184,.018,.072,1.68,.134,trim)
      b.box(0,y+1.272,.038,.984,.152,.238,trim)
      b.box(0,y+3.267,.048,1.014,.129,.248,trim)
    }
  }
  g.cyl(0,2.001,0,1.532,1.532,5.83,bath,8,0,0,pi/8)
  for(const y of [.338,.626,4.09,4.89])g.cyl(0,y,0,1.654,1.654,.172,trim,8,0,0,pi/8)
  stagedTower(g,{stages:[
    {y:4.976,top:10.932,radius:1.413,colour:stone,panel:shaft},
    {y:11.411,top:13.258,radius:1.343,colour:stone,panel:(b,{width,y,top})=>{
      b.box(0,(y+top)/2,-.136,width,top-y,.272,ash)
      b.box(0,12.31,.018,width-.32,1.39,.047,old)
      for(const k of sides)b.box(k*(width/2-.128),12.306,.095,.184,1.76,.213,trim)
    }},
    {y:13.691,top:15.076,radius:1.119,colour:stone,panel:(b,{width})=>{
      b.box(0,14.387,-.142,width,1.394,.284,old)
      for(const k of sides)b.box(k*.298,14.398,.025,.275,1.351,.208,bath)
      for(let i=0;i<6;i++)b.box(0,13.82+i*.209,.031,.368,.089,.128,trim)
    }}],crown:{colour:copper,sides:16,section:[[15.244,1.232],[15.36,1.243],[15.7,1.16],
      [15.993,.996],[16.275,.737],[16.45,.415],[16.513,.153]]},
    terminal:(s,y)=>{
      s.cyl(0,y+.626,0,.046,.063,1.48,'#443932',8)
      s.ball(0,y+.149,0,.184,.195,.184,'#b09651')
      s.box(0,y+1.007,0,.726,.086,.087,'#443932')
    }})
}

function chapel(){
  const w=26.35,d=9.88,h=11.54
  const datum=site(0,0,633,94.43,-.019)
  const q=range('chapel',[[w,0],[0,0],[0,d],[w,d]].map(p=>datum.survey(...p)),
    h,ash,'Taunt POX0122944, POX0125771, POX0122912 and POX0122934, 1908–09.')
  // The cottage occupies the middle of the north wall. Keep the two
  // arcade bays between its west gable and the octagonal stair.
  const axes=[9.81,5.94,-4.72,-9.44]
  for(const f of [q.front,q.rear]){
    const bays=f===q.front?axes:[-9.44,-4.72,0,4.72,9.44]
    for(const [i,x] of bays.entries()){
      for(const k of sides){
        room(f,'light-'+i+'-'+k,x+k*.766,8.54,1.19,3.622,'fan',3,7)
        room(f,'lower-'+i+'-'+k,x+k*.766,5.759,1.148,1.279,'segmental',3,3)
        f.box(x+k*1.56,7.861,.106,.248,5.809,.32,bath)
        f.box(x+k*1.56,10.655,.141,.441,.238,.467,trim)
      }
      f.box(x,7.861,.087,.233,5.819,.303,bath)
      f.box(x,6.561,.096,3.37,.129,.268,trim)
      f.box(x,10.791,.093,3.713,.162,.334,trim)
    }
    for(const y of [4.009,4.781,10.944])f.moulding({y,profile:sill,colour:trim})
  }
  gate(q.front,axes[0],1.625)
  loggia(q.front,axes.slice(0,2))
  stairTower(q.front)
  const east=q.left,west=q.right
  // POX0122912, the projecting Venetian east window and its side lights.
  room(east,'venetian',0,8.664,2.123,4.866,'fan',4,8)
  for(const k of sides){
    for(const j of [0,1])room(east,'wing-'+k+'-'+j,k*(1.947+j*1.205),7.926,.928,3.39,'square',2)
    east.box(k*1.256,8.043,.15,.319,4.022,.46,trim)
    east.box(k*2.586,9.827,.173,2.633,.208,.528,trim)
    east.box(k*4.318,5.813,.139,.682,11.936,.545,bath)
    west.box(k*4.468,5.753,.129,.698,12.157,.466,bath)
  }
  for(const g of [east,west]){
    const draw=mouldings(g,1250)
    section([[-d/2,h],[0,h+4.43],[d/2,h]],cornice,(...p)=>draw(stone,...p))
    g.cyl(0,13.162,.044,.687,.687,.193,trim,32,0,pi/2)
    g.cyl(0,13.162,.15,.498,.498,.063,'#544940',32,0,pi/2)
    for(const k of sides)g.box(0,13.162,.201,.059,.993,.088,trim,0,k*pi/4)
    g.cyl(0,16.29,.106,.095,.214,.786,trim,8)
    g.ball(0,16.758,.106,.162,.186,.162,trim)
  }
  cover(q,h,4.43/(d/2))
}

export function radcliffeHertford(){
  northQuad()
  oldBuildings()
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
    m.box(0,2.624,0,width,.198,.591,trim)
    m.block(0,0,width,.437)
  }
}
