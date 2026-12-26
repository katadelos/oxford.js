import {Color} from 'three'
import {run,face,stack,pediment,gradedSill,sides,pi,trim,oak,iron} from '../../architecture/range.js'
import {gableFace} from '../../architecture/gable.js'
import {mouldings} from '../../architecture/nearby.js'
import {material} from '../../architecture/materials.js'
import {section,archPath} from '../../architecture/profiles.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {loft,revolve} from '../../architecture/geometry/surfaces.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {honey,rubble,ashlar,stoneRoof,blue} from './burfordStone.js'
import {plot,entry,light,row,pierced,oval} from './burfordStreetsPlots.js'
import {broadleaf,tree} from '../../landscape/trees.js'
import {path,parcel,lawn} from '../../landscape/cover.js'

// 1913. Godfrey, Oxoniensia IV (1939) fig.14, 30ft = 9.144m.
// The plan is drawn east down the page. Register the two outer corners
// of the ballroom and north gable to SP2412. Keep the demolished wing
// off the north end. The whole garden front shares a single datum.
const dress=material('ashlar',ashlar),stone=new Color(ashlar),edge=new Color(trim)
const source='Godfrey 1939 fig.14 pp.76–79, Gretton 1920 pl.XVI pp.290–292, NHLE 1224759'
function wing(f,x,z,width,bearing=0){
  return Object.assign(face(f,x,z,bearing),{w:width})
}
function rim(f,line){
  const draw=mouldings(f,640)
  section(line,[[0,-.026],[0,.109],[.039,.146],[.089,.146],[.116,.091],[.156,.091],[.156,-.026]],
    (...p)=>draw(edge,...p))
}
function finial(f,x,y,z){
  f.box(x,y+.11,z,.37,.22,.37,ashlar)
  f.cyl(x,y+.46,z,.089,.209,.57,trim,4,0,0,pi/4)
  f.ball(x,y+.81,z,.142,.177,.142,ashlar)
}

// The porch carries a pair of supporters between the lower columns and
// the fluted upper order. The panel is left plain where heraldry is unclear.
function porch(f){
  const sill=gradedSill(f,0,1.6,.16)
  f.door({id:'main',width:1.58,height:2.11,sill,paint:oak,paired:true,fanlight:'round',fanHeight:.65})
  f.box(0,sill-.17,.19,2.06,.34,.62,ashlar)
  for(const k of sides){
    const x=k*1.51
    for(const [y,h] of [[0,3.11],[4.78,2.46],[8.12,1.7]]){
      f.box(x,y+.195,.162,.608,.39,.562,ashlar)
      revolve(f,edge,[[y+.37,.275],[y+.45,.275],[y+.485,.213],[y+.548,.225],
        [y+.62,.187],[y+h-.39,.154],[y+h-.32,.194],[y+h-.23,.251],[y+h-.163,.247]],
        {x,z:.209,steps:16,radius:(r,a,t)=>t>4.9?r+.011*Math.cos(8*a):r})
      f.box(x,y+h-.079,.196,.632,.174,.61,trim)
      for(const j of sides)f.ball(x+j*.158,y+h-.26,.389,.08,.087,.062,ashlar)
    }
    f.box(x,3.51,.184,.53,.51,.51,ashlar)
    f.cyl(x,3.971,.222,.175,.107,.48,trim,8)
    f.ball(x,4.188,.211,.248,.183,.141,ashlar)
    f.ball(x,4.406,.257,.148,.183,.127,trim)
    for(const i of sides){
      f.beam(x+i*.171,4.219,.257,x+i*.206,4.031,.331,.085,ashlar)
      f.beam(x+i*.206,4.031,.331,x+i*.154,3.888,.309,.067,trim)
      f.ball(x+i*.116,4.451,.306,.059,.106,.096,honey)
    }
    f.ball(x,4.374,.378,.032,.057,.032,trim)
    f.box(x,4.581,.242,.332,.106,.357,ashlar)
    f.box(x,4.669,.189,.507,.155,.52,trim)
    finial(f,x,9.95,.17)
  }
  for(const y of [3.16,4.77,7.34,8.04,9.92]){
    f.box(0,y,.114,3.92,.174,.536,trim)
    f.box(0,y-.133,.084,3.77,.101,.451,honey)
  }
  for(const k of sides){
    f.box(k*.858,3.93,.083,.117,1.16,.22,ashlar)
    f.box(0,3.93+k*.53,.083,1.69,.104,.224,trim)
  }
  f.cyl(0,3.87,.131,.48,.48,.189,ashlar,8,0,pi/2)
  light(f,'chamber',0,6.096,2.12,1.88,3,1)
  light(f,'attic',0,8.923,2.17,1.21,3)
  // Reset three fan heads above the entablature, as described by
  // Godfrey p.77. A low relief at the base of each dwarf pilaster.
  for(const x of [-.713,0,.713]){
    const lines=archPath(x,7.469,.298,.331,false,6)
    rim(f,lines)
    for(const [i,[u,v]] of lines.entries())if(i%2===1)f.beam(x,7.442,.064,u,v,.076,.041,trim)
  }
  const arc=archPath(0,10.04,1.42,1.45,false,16)
  const draw=mouldings(f,640)
  for(let i=1;i<arc.length;i++){
    const [a,b]=arc[i-1],[x,y]=arc[i]
    draw(i%2?stone:edge,[0,10.018,.124],[a,b,.042],[x,y,.042])
  }
  rim(f,arc)
  for(const [i,[x,y]] of arc.entries())if(i%2===0)f.beam(0,10.04,.133,x,y,.083,.061,trim)
  finial(f,0,11.59,0)
}

// Two plain peaks above the canted, crenellated bays. The first-floor
// glazing on each side runs almost the full storey (Gretton pl.XVI).
function eastFront(f){
  const width=f.w,axes=[-6.21,6.12],eaves=10.1
  const {front,ends}=plot('priory',f,14.75,eaves,3.84,ashlar,{source,gableEnds:sides,
    inferred:'Rear roof junctions, stone tint, porch relief and lead divisions',
    roofBuilder:()=>roofPlanes(f,{colour:stoneRoof,thickness:.098,wings:[
      {width:width+.12,depth:14.87,z:-7.375,y:eaves,rise:3.84},
      ...axes.map(x=>({x,z:-3.693,width:7.44,depth:7.33,y:eaves,rise:3.82,yaw:pi/2}))]})})
  for(const [i,x] of axes.entries()){
    const id=i?'north':'south',g=face(front,x,0)
    gableFace(g,{base:eaves,eaves,rise:3.82,width:7.33,wall:dress})
    const attic=front.elevation(id+'-gable',g,{base:eaves,width:7.33,top:eaves+3.82})
    light(attic,'peak',0,11.32,1.81,1.43,2)
    for(const k of sides){
      g.beam(k*3.67,10.117,.023,0,14.012,.023,.183,trim)
      finial(g,k*2.17,11.699,.026)
    }
    finial(g,0,13.98,.013)
    front.bay({id,x,width:4.54,frontWidth:2.36,projection:1.17,joinery:'square',
      base:-1,top:10.08,lights:2,returnLights:2,bars:0,trim:dress,surround:dress,
      tiers:[{y:1.785,height:2.51,rows:10},{y:5.562,height:3.21,rows:13},
        {y:8.872,height:1.16,rows:4}],courses:[3.36,3.78,7.481,8.02,9.761,10.08],
      compose:({facets})=>{
        for(const [j,{plane,width}] of facets.entries()){
          const n=j===1?4:2
          for(let m=0;m<n;m++)plane.box(width*((m+.5)/n-.5),10.287,-.11,.278,.356,.258,ashlar)
        }
      }})
    front.obstacle(x,.558,3.34,1.105)
  }
  const portal=face(front,0,.36)
  portal.box(0,4.44,-.265,3.58,11,.21,dress)
  porch(front.elevation('porch',portal,{width:3.58,base:-1,top:9.94,skin:true}))
  front.obstacle(0,.18,3.58,.36)
  for(const x of [-4.11,4.06,8.84]){
    const z=x>8?-9.31:-6.64
    for(const k of sides){
      const u=x+k*.39
      f.box(u,13.238,z,.533,3.81,.533,dress,pi/4)
      for(const h of [14.737,15.051])f.box(u,h,z,.694,.179,.694,trim,pi/4)
    }
  }
  // Two long insertions in the patched south wall, not a third bay.
  for(const [i,x] of [-3.89,2.017].entries())light(ends[-1],'ballroom-'+i,x,5.52,1.49,3.05,2,1)
  for(const [i,x] of [-3.44,1.45,5.09].entries())for(const y of [1.87,5.53,8.78])
    light(ends[1],'service-'+i+'-'+y,x,y,1.37,y===8.78?1.34:2,2,1)
}

function galleries(f){
  // Horniman's 1912 rebuilding on the old footings. Godfrey p.79 gives the
  // room as 60 by 20ft. No later Serliana on the service extension.
  const g=wing(f,-14.59,-24.741,20.19,-pi/2)
  const {front,rear}=plot('priory/gallery',g,7.26,7.66,2.57,ashlar,{source,
    inferred:'Elliptical axes, restored sash divisions and west return'})
  for(const [i,x] of [-6.35,0,6.35].entries()){
    oval(front,'ellipse-'+i,x,2.037,2.16,1.31)
    rim(front,archPath(x,2.037,1.046,.625,false))
    for(const k of sides){
      const u=x+k*1.33
      light(front,'arch-'+i+'-'+k,u,5.087,1.74,3.37,2,1,'segmental',{rise:.87,rows:9})
      rim(front,archPath(u,5.902,.911,.911,false))
      front.box(u,6.786,.118,.254,.43,.336,trim)
      front.cyl(u,6.856,.291,.109,.109,.071,honey,10,0,pi/2)
      for(const j of sides){
        front.box(u+j*1.002,4.62,.091,.195,2.58,.213,dress)
        front.box(u+j*1.002,5.891,.126,.338,.177,.281,trim)
      }
      front.box(u,3.242,.104,2.36,.142,.342,trim)
      if(i===0)light(rear,'north-'+k,-u,4.96,1.46,2.04,2,1)
    }
  }
  for(const side of [front,rear]){
    side.box(0,7.937,-.067,g.w,.853,.436,ashlar)
    side.box(0,8.361,-.061,g.w+.189,.179,.552,trim)
    side.box(0,7.313,.086,g.w+.195,.206,.315,trim)
  }
  stack(g,-9.131,10.124,-3.52,2,ashlar)
  const spine=wing(f,2.423,-21.33,19.544,pi)
  const west=plot('priory/stair',spine,6.61,8.56,3.04,honey,{source})
  for(const [i,x] of [-6.27,-3.71,-.33,3.39,5.22].entries()){
    light(west.front,'upper-'+i,x,5.58,1.46,2.12,2,1)
    if(i!==3)light(west.front,'lower-'+i,x,1.63,1.22,1.76)
  }
  entry(west.front,'court',3.39,1.11,2.31)
  const annex=wing(f,15.03,-26.16,11.81,pi/2)
  const service=plot('priory/north',annex,4.02,5.76,2.029,rubble,{source})
  for(const [i,x] of [-4.12,-1.826,.447,4.131].entries())light(service.front,'north-'+i,x,3.84,1.15,1.66,2,1)
  entry(service.front,'entry',1.61)
  row('priory/outshot',26052,5856,26037.47,5852.117,[[5852.117,6.07,5.09,2.67,'cmmgc',honey,'','ccc']])
}

// Godfrey pp.83–84, fig.16. Ten radial double-cusped lights around a
// plain eye. The same section forms a five-light half-wheel over the
// altar. The square spandrels are blind, as in the pre-repair photographs.
function wheel(y,half=false){
  const holes=[]
  const petals=[[-.109,.37],[-.139,.53],[-.186,.614],[-.178,.681],[-.123,.705],
    [-.136,.741],[-.088,.802],[0,.834],[.088,.802],[.136,.741],[.123,.705],
    [.178,.681],[.186,.614],[.139,.53],[.109,.37],[.066,.327],[.045,.348],
    [0,.292],[-.045,.348],[-.066,.327]]
  for(let j=0;j<(half?5:10);j++){
    const t=(j-(half?2:0))*pi/5
    holes.push(petals.map(([u,v])=>[Math.cos(t)*u+Math.sin(t)*v,y+Math.cos(t)*v-Math.sin(t)*u]))
  }
  holes.push(Array.from({length:half?13:24},(_,i)=>{
    const t=i*pi/12
    return [.216*Math.cos(t),y+.216*Math.sin(t)]
  }))
  return holes
}

function chapelEnd(g,south){
  // The curved shoulders start on the parapet bed, clear of the rakes.
  const half=[[2.81,7.133],[1.94,7.133],[1.91,7.389],[1.82,7.667],[1.651,7.87],
    [1.42,8.011],[1.11,8.10],[1.11,8.36],[.736,8.541],[.459,8.805],[.295,9.123],[.23,9.361]]
  const line=[[-2.81,5.81],[2.81,5.81],...half,...half.map(([x,y])=>[-x,y]).reverse()]
  loft(g,stone,[-.324,.124].map(z=>line.map(([x,y])=>[x,y,z])),{smooth:false,caps:true,range:1600})
  rim(face(g,0,.123),line.slice(2).reverse())
  g.box(0,9.162,.118,.52,.512,.276,ashlar)
  for(const k of sides){
    g.cyl(k*.29,9.353,.253,.087,.087,.111,trim,8,0,pi/2)
    g.box(k*2.613,3.48,.044,.361,2.781,.279,ashlar)
    g.box(k*2.613,4.994,.069,.466,.366,.309,trim)
  }
  g.box(0,5.579,.117,5.833,.126,.324,trim)
  finial(g,0,9.417,.112)
  if(south){
    const y=4.431,holes=wheel(y,true)
    for(const k of [-1,0,1])holes.push(openingContour({x:k*.606,sill:2.191,width:.526,
      head:y-(k?.216:.054),rise:.236,steps:7}))
    pierced(g,'altar',0,3.71,2.132,3.31,holes,3)
    for(const k of [-1,0,1]){
      const x=k*.606
      for(let j=0;j<(k?7:8);j++)g.box(x,2.407+j*.23,-.098,.476,.02,.013,iron)
      for(const i of sides)g.box(x+i*.091,3.125,-.096,.017,1.826,.012,iron)
    }
    rim(g,[[-1.062,2.056],[-1.062,5.37],[1.062,5.37],[1.062,2.056]])
  }else{
    entry(g,'chapel-door',0,1.196,2.11)
    g.door({id:'gallery-door',width:1.298,height:2.16,sill:3.156,paint:oak,paired:true})
    for(const k of sides){
      g.box(k*.863,4.172,.139,.267,2.29,.321,ashlar)
      g.box(k*.863,5.249,.182,.411,.179,.412,trim)
    }
    pediment(g,0,5.456,2.248,.47)
  }
}

// Narrow side bays are 7ft wide. The 1937 barrel vault, ceiling
// decoration and new internal gallery do not belong to this date.
// Gretton p.290 records repair of the roof by La Terrière.
function chapel(f){
  const c=wing(f,-26.537,-1.389,12.24,-.229)
  const {front,rear,ends}=plot('priory/chapel',c,5.586,6.57,2.41,ashlar,{gableEnds:sides,
    roofBuilder:f=>roofPlanes(f,{wings:[{width:12.134,depth:5.546,y:6.57,z:-2.793,rise:2.397}],
      colour:stoneRoof,thickness:.084}),
    source:'Godfrey 1939 figs.14–19, pls.VII–IX before repair, NHLE 1266497, Gretton p.290',
    inferred:'Glazing repairs, foliage in spandrels and stonework beneath creeper'})
  for(const side of [front,rear]){
    const x=side===front?-2.946:2.946
    side.box(0,6.641,-.073,side.w,.993,.399,ashlar)
    for(const y of [5.412,5.571,7.124])side.box(0,y,-.027,side.w+.16,.14,.585,trim)
    for(const u of [-5.928,0,5.928]){
      side.box(u,.792,.064,.49,2.614,.335,dress)
      side.box(u,3.47,.028,.367,2.826,.336,dress)
      for(const y of [2.079,4.821,5.166])side.box(u,y,.086,.541,.12,.423,trim)
      side.box(u,5.899,.067,.404,2.493,.371,ashlar)
      for(const y of [5.412,5.571,7.124])side.box(u,y,.147,.611,.153,.417,trim)
      // Pl.IXa. Project the volutes beyond a band of three leaves.
      for(const k of sides){
        side.cyl(u+k*.172,5.013,.302,.107,.107,.097,trim,10,0,pi/2)
        side.cyl(u+k*.172,5.013,.362,.049,.049,.039,ashlar,8,0,pi/2)
      }
      for(const j of [-1,0,1])side.ball(u+j*.104,4.893,.264,.061,.108,.062,trim)
      if(u)finial(side,u,7.14,0)
    }
    pierced(side,'wheel',x,4.103,2.126,2.124,wheel(4.103),10)
    rim(side,[[x-1.063,3.041],[x-1.063,5.165],[x+1.063,5.165],[x+1.063,3.041]])
    light(side,'pew',-x,3.601,1.986,3.193,3,0,'tracery',{rise:1.33,rows:10,
      pattern:{lightRise:.293,roundels:[[0,.661,.255,.226,3],[-.418,.391,.173,.162,0],[.418,.391,.173,.162,0]]}})
    rim(side,[[-x-1.039,1.977],[-x-1.039,5.216],[-x+1.039,5.216],[-x+1.039,1.977]])
    side.box(-x,1.912,.034,2.366,.154,.379,trim)
    side.box(-x,6.373,.094,1.708,1.493,.331,ashlar)
    pediment(side,-x,7.24,1.823,.518)
    side.cyl(-x,7.449,.271,.164,.164,.161,ashlar,8,0,pi/2)
  }
  for(const k of sides)chapelEnd(ends[k],k===-1)
}

// The walk meets the skew chapel obliquely. Increase the western depth
// in the final bay so both doorways land over the head of the passage.
function cloister(f){
  const length=f.w/2,walk=wing(f,-length,-.024,10.795)
  function arcade(g,w){
    const width=w-.57,cut=openingContour({width,sill:-.48,head:2.64,rise:.876})
    const small=openingContour({width:width-.127,sill:-.48,head:2.576,rise:.812})
    wallOpening(g,{width:w,base:-.48,top:2.941,depth:.404,
      layers:[{depth:0,cut},{depth:.087,cut:small},{depth:.315,cut:small},{depth:.404,cut}],
      front:stone,lining:edge,back:stone})
    for(const k of sides){
      g.box(k*(w-.235)/2,1.284,.031,.239,1.076,.124,ashlar)
      g.box(k*(w-.29)/2,1.776,.031,.29,.172,.172,trim)
      g.obstacle(k*(w-.314)/2,-.184,.314,.414)
    }
    g.box(0,2.653,.073,.218,.352,.204,trim)
    g.box(0,2.985,-.131,w,.197,.527,trim)
    g.box(0,3.918,-.162,w,.153,.396,trim)
    g.box(-w/2,3.471,-.142,.244,.813,.285,dress)
    for(let j=0;j<5;j++){
      const x=w*((j+.5)/5-.5)
      revolve(g,edge,[[3.039,.109],[3.154,.109],[3.213,.056],[3.369,.106],
        [3.719,.049],[3.773,.089],[3.855,.111]],{x,z:-.14,steps:6,range:380})
    }
  }
  const w=walk.w/4
  for(let i=0;i<4;i++){
    const x=-(i+.5)*w,d=i===3?4.71:2.59
    arcade(face(walk,x,0),w)
    arcade(face(walk,x,-d,pi),w)
    walk.box(x,2.957,-d/2,w,.247,d,dress)
  }
  arcade(face(walk,-3*w,-3.65,pi/2),2.118)
  // Short wedge between the last straight arch and skew entrance.
  loft(walk,stone,[2.831,3.089].map(y=>[[-walk.w,y,0],[-walk.w-.967,y,-4.71],[-walk.w+.011,y,-4.71]]),
    {caps:true,smooth:false})
}

// Gretton pl.VII. Two far wider intervals beyond the three central
// first-floor sashes. Two return windows continue the sill string.
function rectory(){
  const {front,left,rear,right}=plot('rectory',[-25912.29,-5855.53,-25907.47,-5878.99],
    7.22,7.01,3.34,ashlar,{hip:true,source:'Gretton pl.VII, OS SP2512, NHLE 1224757',
      inferred:'Rear lights and service wing fenestration'})
  for(const f of [front,rear,left,right]){
    f.moulding({y:3.414,profile:[[0,-.086],[.11,-.086],[.127,.036],[0,.093]],mitres:[1,1],colour:dress})
    for(const k of sides)for(let i=0;i<15;i++)
      f.box(k*(f.w/2-(i%2?.281:.171)),.38+i*.437,.032,i%2?.562:.342,.407,.116,dress)
  }
  for(const [i,x] of [-8.84,-3.42,0,3.42,8.84].entries()){
    light(front,'upper-'+i,x,5.141,1.437,2.262,3,0,'sash')
    if(x)light(front,'ground-'+i,x,1.869,1.436,2.246,3,0,'sash')
    for(const y of x?[1.869,5.141]:[5.141]){
      rim(front,[[x-.761,y-1.14],[x-.761,y+1.149],[x+.761,y+1.149],[x+.761,y-1.14]])
      for(const k of sides)front.box(x+k*.583,y-1.305,.149,.198,.221,.297,ashlar)
    }
    light(rear,'back-'+i,-x,5.145,1.16,1.94,3,0,'sash')
  }
  const y=entry(front,'front-door',0,1.479,2.771,blue,'panelled')
  pediment(front,0,y+.266,2.418,.555)
  for(const k of sides){
    front.box(k*.947,1.558,.197,.328,2.879,.461,dress)
    front.box(k*.947,y,.222,.483,.164,.616,trim)
    stack(front,k*7.644,10.135,-3.581,3,rubble)
    for(const h of [1.931,5.112])light(left,'end-'+k+'-'+h,k*1.539,h,1.236,2.241,3,0,'sash')
  }
  for(const [i,[f,x]] of [[front,-3.712],[front,3.712],[left,0],[right,0]].entries()){
    const plane=face(f,x,-.663)
    const top=8.869
    const dormer=f.elevation('dormer-'+i,plane,{base:7.491,top,width:1.671,skin:true})
    light(dormer,'casement',0,8.163,1.42,1.15,2,0,'casement')
    for(const k of sides)plane.box(k*.789,8.159,-.702,.093,1.418,1.412,ashlar)
    roofPlanes(plane,{wings:[{width:1.883,depth:2.014,z:-.834,y:top,rise:.557,hip:[.64,.64]}],
      colour:stoneRoof,thickness:.089})
  }
  row('rectory/north',25907.38,5879.14,25902.44,5900.17,[[5900.17,5.93,4.64,2.76,'cdccgc',rubble,'','cccc']])
  row('rectory/west',25932.22,5871.19,25917.72,5867.37,[[5867.37,6.02,4.41,2.59,'mdcm',rubble,'attic','cc']])
}

export function burfordPriory(g){
  const f=run(-26002.46,-5847.45,-25998.45,-5866.69)
  eastFront(f)
  galleries(f)
  chapel(f)
  cloister(f)
  rectory()
  parcel([[-25994,-5891],[-25945,-5899],[-25953,-5831],[-25997,-5814]],lawn)
  path([[-25936,-5833],[-25951,-5828],[-25973,-5818],[-25982,-5818],[-25992,-5828],
    [-25995,-5841],[-25995,-5857],[-25989,-5876],[-25978,-5888],[-25964,-5893],[-25947,-5896],
    [-25938,-5895],[-25931,-5893]],2.46)
  path([[-25978,-5888],[-26004,-5890],[-26011,-5894],[-26030,-5885]],1.86)
  path([[-25995,-5857],[-26000,-5858]],2.01)
  path([[-25936,-5833],[-25926,-5859],[-25920,-5866]],2.11)
  // Individual OS symbols in the park, with denser woodland on the
  // banks towards the fishpond. Canopy diameters and species inferred.
  for(const [a,b] of [[-25999,-5821],[-25978,-5814],[-25955,-5823],[-25954,-5815],
    [-25973,-5808],[-25958,-5805],[-25965,-5798],[-25969,-5790],[-25982,-5796],
    [-25990,-5804],[-26003,-5803],[-26016,-5802],[-26026,-5806],[-25955,-5842],
    [-25936,-5871],[-25939,-5903],[-25943,-5923],[-25949,-5935],[-25958,-5910],
    [-25969,-5923],[-25981,-5905],[-25989,-5925],[-25997,-5934],[-26011,-5944],
    [-26016,-5926],[-26023,-5911],[-26039,-5902],[-26034,-5938],[-26018,-5884],
    [-26007,-5902],[-25997,-5917],[-26066,-5906],[-26074,-5921],[-26061,-5919]])
    broadleaf(g,a,b,6.21+Math.abs(a+b)%6,true)
  for(let i=0;i<83;i++){
    const a=-26083-i*2.82+4*Math.sin(i*17),b=-5876+(i%6)*8.6+.18*(-26083-a)+9*Math.cos(i*31)
    tree(g,a,b,7+i%8,i,i%6===0)
  }
}
