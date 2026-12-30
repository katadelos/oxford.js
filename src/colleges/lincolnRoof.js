import {placed,retain} from '../core/placement.js'
import {material,reliefColour} from '../architecture/materials.js'
import {face,groundLevel,pi,sides,slate} from '../architecture/range.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {cubicPath} from '../architecture/geometry/curves.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {samples,revolve,sweep,loft} from '../architecture/geometry/surfaces.js'
import {battlement} from '../architecture/gothic/orders.js'
import {roundel} from '../architecture/gothic/tracery.js'
import {roofPlanes,roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {dormer,roofStack} from '../architecture/roofs/assembly.js'
import {roofLight} from '../architecture/roofs/leadwork.js'
import {fallPipe,eavesGutter} from '../architecture/roofs/eavesIron.js'
import {stone,trim} from './lincolnLights.js'

const lead=reliefColour('#757573','lead'),seam=reliefColour('#918f87','lead')
const oak=reliefColour('#584630','wood'),edge=reliefColour('#826848','wood')
const plate=material('lead','#716c64')

// POX0104362, POX0104424 and POX0423114 fix the overhang and
// constricted neck of the louvre. RCHME records a pierced trefoiled
// ogee in each of eight faces. The tiny upper foil is conjectural.
function ogee(f){
  const half=cubicPath([-.172,.369],[[[-.172,.453],[-.122,.501],[-.073,.462]],
    [[-.078,.551],[-.041,.548],[0,.642]]],.0007)
  const light=[[-.172,.017],...half,...half.slice(0,-1).reverse().map(([x,y])=>[-x,y]),[.172,.017]]
  const holes=[light,roundel(0,.731,.062,3)]
  for(const k of sides)holes.push([[k*.176,.542],[k*.176,.771],[k*.077,.771],[k*.076,.635]])
  const r=.58*Math.tan(pi/8)
  const rim=[[-r,0],[-r,.838],[r,.838],[r,0]]
  const trace=stoneTrace(mouldings(f,640))
  trace.plane(oak,0,rim,holes)
  trace.plane(oak,-.062,rim,holes)
  trace.bevel(oak,rim,0,rim,-.062)
  for(const p of holes){
    const inner=insetContour(p,.005)
    trace.bevel(edge,p,0,inner,-.016)
    trace.bevel(oak,inner,-.016,p,-.062)
  }
}

function louvre(g,bell){
  const corners=samples(8,t=>t*2*pi,true)
  const ring=(y,r)=>roofFootprint({sides:8,radius:r}).map(([x,z])=>[x,y,z])
  loft(g,lead,[ring(-.801,.575),ring(.327,.575),ring(.349,.629),ring(.415,.629),
    ring(.437,.592),ring(.469,.592)],{smooth:false})
  const mounts=[]
  for(const a of corners){
    const p=face(g,0,0,a)
    if(!bell)mounts.push({x:.58*Math.sin(a),z:.58*Math.cos(a),yaw:a,y:.469})
    else{
      for(let i=0;i<6;i++)p.box(0,.524+i*.129,.558,.455,.033,.123,oak,0,0,.634)
    }
    const u=.58*Math.tan(pi/8)
    p.box(u,.881,.58,.078,.868,.078,oak)
    for(const y of [.479,1.234])p.box(u,y,.58,.097,.087,.097,edge)
    p.beam(u,1.103,.58,u,1.321,.756,.05,oak)
  }
  if(!bell)repeatRelief(g,mounts,ogee)
  const cap=bell?[[1.291,.595],[1.346,.74],[1.411,.74],[1.788,.121],[1.853,.068]]:
    [[1.296,.595],[1.337,.742],[1.395,.742],[1.413,.77],[1.448,.77],
      ...cubicPath([1.464,.746],[[[1.611,.622],[1.668,.31],[1.826,.221]],
        [[1.943,.145],[2.119,.092],[2.308,.082]]],.0017)]
  loft(g,lead,cap.map(([y,r])=>ring(y,r)),{smooth:false})
  const peak=cap.at(-1)[0]
  for(const a of corners){
    const path=cap.slice(bell?2:4).map(([y,r])=>[r*Math.sin(a+pi/8)/Math.cos(pi/8),y,r*Math.cos(a+pi/8)/Math.cos(pi/8)])
    sweep(g,seam,path,[[-.014,-.007],[-.014,.006],[-.006,.012],[.008,.012],[.014,.005],[.014,-.007]],
      {up:[Math.sin(a),0,Math.cos(a)],closed:true,range:380})
  }
  revolve(g,seam,[[peak-.021,.095],[peak+.028,.095],[peak+.054,.061],[peak+.095,.121],
    [peak+.159,.123],[peak+.233,.042],[peak+.293,.016]],{steps:16,caps:true,creases:[1,2]})
  if(bell){
    g.cyl(0,peak+.539,0,.012,.021,.661,plate,10)
    g.beam(-.294,peak+.784,0,.299,peak+.784,0,.022,plate)
  }
}

// POX0089549 shows three projecting bosses on the underside above
// the Imp, with the leaf tips turned out towards the court.
function boss(f){
  const shade=reliefColour('#b7a17d','ashlar'),stone=reliefColour('#d5c49d','ashlar')
  const rim=(a,b,c,r)=>samples(12,t=>[a+r*Math.cos(2*pi*t),b+r*Math.sin(2*pi*t),c],true)
  loft(f,shade,[rim(0,0,-.055,.084),rim(0,0,.025,.129),rim(0,0,.089,.107),
    rim(0,0,.126,.077),rim(0,0,.141,.031)],{caps:true})
  for(let i=0;i<8;i++){
    const a=i*pi/4,c=Math.cos(a),s=Math.sin(a)
    const rows=[[.017,.019,.126],[.059,.041,.169],[.098,.043,.151],[.142,.029,.184],[.157,.004,.201]]
    loft(f,stone,rows.map(([r,w,z])=>samples(8,t=>{
      const v=w*Math.cos(t*2*pi)
      return [r*c-v*s,r*s+v*c,z+w*.55*Math.sin(t*2*pi)]
    },true)),{caps:true,range:380})
  }
}

export function rangeRoof(f,back,{width,depth,eaves,rise,lane}){
  const hall=!!lane
  const a=width/2,pitch=2*rise/depth,crest=eaves+rise
  const from=hall?6.32-a:-a
  for(const k of hall?[1]:sides)f.gable(k*(a-.1),eaves,-depth/2,.2,rise,depth,stone)
  const cuts=[]
  // One gable on the Lodgings and two very small vents higher up.
  // The bell-turret in POX0423113 belongs to the north range. Positions
  // of its stacks and the openings on the Lane slope are approximate.
  for(const x of hall?[11.47]:[-9.382,-6.754,-3.92,-1.083,2.78,5.564,8.841]){
    const z=-.761,y=eaves-z*pitch
    cuts.push(dormer(f,{x,z,y,pitch,lift:1.291,rise:.693,opening:1.513,headRise:0}))
    const rake=[[-.786,y+1.303,z+.14],[0,y+2.015,z+.14],[.786,y+1.303,z+.14]].map(([u,t,v])=>[x+u,t,v])
    course(f,lead,rake,[[-.011,-.076],[.016,-.076],[.016,.004],[.01,.008],[.006,.008],[.006,-.023],[-.011,-.023]],{up:[0,0,1]})
  }
  // Lane return from Turl in t7qOfah2SdZGapNsj7XNCg (2026).
  // Keep the gables low against the stacks. Their spacing beyond
  // the three western gables is inferred.
  if(!hall)for(const x of [-10.08,-7.451,-3.97,-1.4,2.88,5.5,9.98]){
    const z=-.315
    const d=dormer(back,{x:-x,z,y:eaves-z*pitch,pitch,lift:1.413,rise:.807,opening:1.401,headRise:0})
    cuts.push({...d,plan:d.plan.map(([u,v])=>[-u,-depth-v])})
  }
  if(hall)for(const x of [9.657,12.724]){
    const z=-3.254,y=eaves-z*pitch
    const base=[[x-.283,y,z],[x,y+.301,z],[x+.283,y,z]],end=[x,y+.301,z-.301/pitch]
    const draw=mouldings(f,640)
    draw(oak,...base)
    for(const i of [0,2])draw(lead,base[i],base[1],end)
    for(const k of sides)f.beam(x+k*.283,y,z+.018,x,y+.301,z+.018,.033,plate)
  }
  for(const x of hall?[-10.413,13.272]:[-5.487,7.231]){
    const pot=retain(f,'stack')
    cuts.push(roofStack(pot,{x,z:-depth/2,width:.978,depth:.868,flues:2,colour:reliefColour(stone),
      base:eaves+.084,shoulder:crest-.89,sill:crest+.38,top:crest+(hall?1.302:1.577)}))
    for(const k of sides)f.flue(x+k*.2445,crest+(hall?2.242:2.517),-depth/2)
  }
  const x=hall?2.89:.825,z=-depth/2
  cuts.push({plan:roofFootprint({x,z,sides:8,radius:.575})})
  louvre(retain(placed(f,x,z,0,crest),hall?'louvre':'bell-turret'),!hall)

  // Leave the front pitch high enough for a lead trough behind the
  // crenels. The back overhang and front edge meet the old ridge.
  const rear=.173,front=.419
  // o-plGnKxwIEjazusCeLvgA shows three more dormers over the
  // buttery. Carry the lane pitch across it. The higher hall ridge
  // closes on a small gable above this return, as inferred from pl.II.
  const start=hall?-a+3.16:-a
  const ends=(z,y)=>[[start,y,z],[a,y,z]]
  const ridge=ends(z,crest)
  const east=[...ends(-depth-rear,eaves-rear*pitch),...ridge.slice().reverse()]
  const faces=[east,[...ends(-front,eaves+front*pitch).reverse(),...ridge]]
  if(hall){
    const h=7.64,p=3.08/3.16
    for(const x of [-3.105,-.527,2.363]){
      const d=dormer(lane,{x,z:-.315,y:h+.315*p,pitch:p,lift:1.416,rise:.773,opening:1.321,headRise:0})
      cuts.push({...d,plan:d.plan.map(([u,v])=>[-a-v,u-depth/2])})
    }
    const bay=(u,y)=>[[u,y,0],[u,y,-depth]]
    const top=bay(start,10.72)
    faces.push([...bay(-a-rear,h-p*rear),...top.slice().reverse()],[...top,...bay(-a+6.32,h).reverse()])
    f.gable(start+.086,eaves,-depth/2,.172,rise,depth,stone)
    for(const k of sides)f.gable(start,h,-depth/2+k*(depth/2-.09),.18,3.08,6.32,stone,pi/2)
    lane.box(0,(h+eaves)/2,-.086,depth,h-eaves,.172,stone)
    eavesGutter(lane,depth,h-p*rear-.016,.211)
  }
  // Clark, pl.VII. Small bright rooflight below the ridge, south
  // of the louvre. Number of glazing bars uncertain.
  if(hall)cuts.push(roofLight(f,{bearing:east,plan:roofFootprint({x:10.468,z:-7.146,width:1.187,depth:.86}),bars:2}))
  roofPlanes(f,{faces,colour:slate,openings:cuts,thickness:.092})
  battlement(face(f,0,.128),{from:[from,eaves-.06],to:[a,eaves-.06],
    count:hall?17:16,low:.66,high:1.36,stone:stone.tint,trim:trim.tint})
  course(f,lead,[[from,eaves,0],[a,eaves,0]],[[-.498,.457],[-.484,.457],[-.414,.262],
    [-.413,.059],[-.236,.046],[-.236,.366],[-.212,.386],[-.212,0],[-.498,0]])
  if(hall){
    const draw=mouldings(f,1300,4)
    draw(reliefColour(slate),[start,eaves,0],[from,eaves,0],[from,eaves+front*pitch,-front],[start,eaves+front*pitch,-front])
    repeatRelief(f,samples(13,t=>({x:from+.385+t*(a-from-.77),y:eaves-.269,z:.144})),boss)
  }
  const lip=eaves-rear*pitch-.016
  eavesGutter(back,width,lip,.211)
  for(const x of [-a+.341,a-.344])fallPipe(back,x,lip,groundLevel(back,x),.211,.243)
}
