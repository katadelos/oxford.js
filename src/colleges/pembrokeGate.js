import {ivy} from '../landscape/shoots.js'
import {layFlag} from '../survey/streetProfile.js'
import {angle,world} from '../survey/southRoads.js'
import {facade} from '../core/facade.js'
import {costs} from '../core/inspection.js'
import {placed} from '../core/placement.js'
import {building} from '../architecture/building.js'
import {material,reliefColour} from '../architecture/materials.js'
import {face,groundLevel,pi,sides} from '../architecture/range.js'
import {mouldings} from '../architecture/nearby.js'
import {archPath,section} from '../architecture/profiles.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {loft,revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {projection} from '../architecture/masonry/facetedBay.js'
import {openingContour,wallOpening} from '../architecture/masonry/deepOpening.js'
import {cuspedHead,roundel} from '../architecture/gothic/tracery.js'
import {vault} from '../architecture/gothic/vaults.js'
import {blade,carving,crocket,flower,rosette} from '../architecture/ornament/relief.js'
import {boss,carvedFace,gargoyle,shield} from '../architecture/ornament/sculpture.js'
import {collar,hinge,ironBar,scroll} from '../architecture/craft/wrought.js'
import {leadRoof} from '../architecture/roofs/leadRoof.js'
import {wall,old,lead,pale,ash,buff,iron} from './pembrokeFabric.js'
import {towerBays} from './pembrokeRooms.js'

// PMB/N/1/1 (2) shows Evans's first crest. Hall, POX0119173, shows the
// replacement between Bodley & Garner's 1879 work and the 1951–52 repairs.
// Edgar, Heritage Statement (Jan 2024), pp. 8, §2.22, rooms T.08 and T.12.
// Preserve the survey module including the narrow bays either side of the
// projecting tower. Its own width is inferred from the door and the returns.
const width=7.33,depth=7.88,tower=4.82,bed=16.73,passage=3.30,run=6.02
const lining=material('render','#dfd2b9')
const edge=reliefColour(pale,'ashlar'),dress=reliefColour(ash,'ashlar'),shade=reliefColour(buff,'ashlar')
const oak=material('wood','#633c28'),dark=material('wood','#412617'),strap=material('iron',iron)
const brass=material('brass','#926638'),paint=material('paint','#cfc6af')
const rect=(x,b,w,t)=>[[x-w/2,b],[x-w/2,t],[x+w/2,t],[x+w/2,b]]
const string=profile(-.015,-.091,.0006).projection(.052).ovolo(.058,.045)
  .fillet(.009).projection(.023).drip(.018,.007).projection(.015).fillet(.057).weather(.171,.067).points
const lip=profile(-.01,-.048).projection(.063).drip(.016,.006)
  .projection(.011).fillet(.049).weather(.09,.036).points

function label(f,x,y,r,drop){
  const draw=mouldings(f,640)
  section([[x-r,y-drop],[x-r,y],[x+r,y],[x+r,y-drop]],
    [[-.022,-.01],[-.022,.041],[-.009,.052],[-.009,.066],[.008,.083],[.016,.083],
      [.016,.087],[.012,.087],[.012,.106],[.044,.106],[.078,.052],[.078,-.01]],
    (...q)=>draw(edge,...q))
  for(const k of sides){
    const u=x+k*(r+.029)
    course(f,dress,[[u-.079,y-drop,0],[u+.079,y-drop,0]],
      profile(-.01,-.091,.0005).projection(.054).cymaRecta(.068,.055)
        .projection(.02).fillet(.034).weather(.139,.035).points)
  }
}

// One sash behind each cut. The glazing continues behind the cusped
// shoulder, with a narrow flat for bedding it behind the second splay.
function lights(f,id,x,b,t,w,n,{foils=5,rows=6,hood=true,compact=false}={}){
  if(costs)f=costs.part(f,id)
  const trace=stoneTrace(mouldings(f,950)),s=compact?.52:1
  const rim=d=>rect(x,b+d,w-2*d,t-d)
  const pitch=(w-.121*s)/n,r=(pitch-.063*s)/2,rise=Math.min(r*1.19,(t-b)*.31)
  const holes=[]
  for(let i=0;i<n;i++){
    const u=x+pitch*(i+.5-n/2)
    const head=cuspedHead(u,t-.101*s-rise,r,rise,foils)
    holes.push([[u-r,b+.086*s],...head,[u+r,b+.086*s]])
  }
  trace.bevel(edge,rim(0),0,rim(.021*s),-.026*s)
  trace.bevel(dress,rim(.021*s),-.026*s,rim(.06*s),-.089*s)
  trace.plane(dress,-.089*s,rim(.06*s),holes)
  for(const cut of holes){
    const rebate=insetContour(cut,.034*s)
    trace.bevel(edge,cut,-.089*s,rebate,-.146*s)
    trace.bevel(shade,rebate,-.146*s,rebate,-.196*s)
  }
  f.opening({id,kind:'sash',x,y:(b+t)/2,width:w,height:t-b,lights:n,rows,trim:paint,sill:false},o=>{
    for(let i=0;i<n;i++){
      const sash={...o,width:pitch-.007,height:t-b-.103*s,lights:1,record:f.describe&&o}
      f.box(x+pitch*(i+.5-n/2),o.y,-.177*s,sash.width,sash.height,.06,{window:sash})
    }
  })
  if(!hood)return
  label(f,x,t+.081,w/2+.073,.57)
  course(f,dress,[[x-w/2-.04,b-.027,0],[x+w/2+.04,b-.027,0]],lip)
}

// The four shields sit in the high parts, independent of the six foils
// below. The long blank side in PMB/N/1/1 (2) carries the bands through.
function parapet(p,faces,belt){
  const y=bed+.029,leaf=.33
  leadRoof(p,{support:[[-tower/2,depth/2],[tower/2,depth/2],[tower/2,-depth/2],[-tower/2,-depth/2]],
    y:bed+.008,edges:faces.map(()=>({depth:leaf,gutter:.192,flash:.098})),lead,rolls:{across:0,spacing:.59,radius:.021}})
  for(const [i,f] of faces.entries()){
    const w=i%2?depth:tower,count=i%2?10:6,step=(w-.72)/count
    const draw=mouldings(f,1300),trace=stoneTrace(draw)
    const panel=rect(0,y,w,y+.92)
    const mouths=Array.from({length:count},(_,j)=>roundel((j+.5-count/2)*step,y+.459,step*.452,4))
    trace.plane(dress,0,panel,mouths)
    trace.plane(dress,-leaf,rect(0,y,w-2*leaf,y+.92),mouths)
    for(const cut of mouths){
      const throat=insetContour(cut,.028)
      trace.bevel(edge,cut,0,throat,-.048)
      trace.bevel(shade,throat,-.048,throat,.048-leaf)
      trace.bevel(dress,throat,.048-leaf,cut,-leaf)
    }
    const n=i%2?6:4,r=(w-.9)/(n-1)
    f.box(0,y+.995,-leaf/2,w,.15,leaf,wall)
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*r
      f.box(x,y+1.414,-leaf/2,.9,.688,leaf,wall)
      shield(f,{x,y:y+1.407,z:.002,size:.452,colour:pale,range:900})
      course(f,edge,[[x-.473,y+1.755,0],[x+.473,y+1.755,0]],
        [[-leaf-.03,0],[.03,0],[.04,.054],[.04,.089],[-.19,.127],[-leaf-.03,.099]],{range:1300})
      if(j)course(f,edge,[[x-r+.45,y+1.066,0],[x-.45,y+1.066,0]],
        [[-leaf-.026,0],[.038,0],[.038,.042],[-.154,.081],[-leaf-.026,.062]],{range:1300})
    }
    for(let j=1;j<count;j++){
      const x=(j-count/2)*step
      rosette(f,{x,y:y+.947,z:.157,size:.196,petals:6,colour:ash,range:410})
    }
    for(const k of sides)gargoyle(f,{x:k*w*.168,y:bed-.094,z:.067,size:.276,length:.926,colour:ash,range:530})
    gargoyle(face(f,w/2,0,pi/4),{y:bed-.058,size:.417,colour:ash,range:700})
  }
  belt.moulding({y:y+.938,colour:pale,profile:string})
}

// The vine grows on the same battered bed on all five sides. Lay it
// out in the face of each block, then carry the fruit out on the normal.
function vine(f,bay,foot,head){
  for(const [i,{width,normal}] of bay.facets.entries()){
    const [a,b]=bay.plan[i],[x,z]=bay.plan[i+1]
    const w=width*(head[1]+foot[1])/2
    const transform=([u,v,d])=>{
      const l=.5+u/w,t=v/(head[0]-foot[0])
      return [(a+l*(x-a))*(foot[1]+t*(head[1]-foot[1]))+normal[0]*d,
        foot[0]+v-d*.61,(b+l*(z-b))*(foot[2]+t*(head[2]-foot[2]))+normal[1]*d]
    }
    const g=carving(f,{colour:ash,transform,range:420})
    const stem=u=>.164+.047*Math.cos(2*pi*u)
    g.tube(samples(20,t=>[(t-.5)*w,stem(t-.5),.012]),.022)
    for(const k of sides){
      for(const [x,h,a] of [[.16,.19,.58],[.18,.217,2.08],[.348,.19,2.84],[.353,.14,-.392]])
        blade(g.child(k*x*w,h,.012,.122,-k*a),{lobes:2,width:1,curl:.26})
    }
    if(i===0||i===4)continue
    g.tube([[0,.224,.008],[0,.164,.052],[0,.048,.051]],.019)
    for(let j=0;j<4;j++)for(let m=0;m<=j;m++)
      g.oval((m-j/2)*.056,.04+j*.046,.042,.034,.035,.035,8)
  }
}

// Separate faceted face planes carry all six T.08 lights. Follow the
// spring of the carved support through the masks, fruit and paired
// quatrefoils visible in Google iy3MmiOsv5DWUi2YasXV1Q (June 2022).
function oriel(model,f){
  const bay=projection(f,[[-1.27,0],[-1.27,.69],[-.674,1.226],[.674,1.226],[1.27,.69],[1.27,0]],2)
  const base=5.29,top=8.25
  f.aperture({width:2.35,base,top})
  f.part('chamber',{kind:'oriel',x:0,y:(base+top)/2,width:2.54,height:top-base,projection:1.226})
  const {leaves}=bay.storey(model,{id:'oriel',base,top,wall})
  const foot=[4.538,.549,.566],head=[4.808,.786,.789]
  bay.support({colour:ash,strips:[
    [[3.946,.084,.058],[4.029,.185,.16],[4.104,.223,.203]],
    [[4.13,.243,.236],[4.368,.46,.474]],[[4.415,.502,.521],[4.446,.502,.521]],
    [[4.467,.483,.513]],[[4.506,.539,.553],foot],
    [head],[[4.86,.849,.846],[4.883,.849,.846]],
    [[4.907,.827,.83]],[[4.946,.854,.85]],[[5.211,.969,.946],[base,1]]
  ]})
  vine(f,bay,foot,head)
  bay.band(base,edge,lip)
  bay.band(5.747,edge,string)
  bay.weather({y:top+.037,rise:.07,out:.094,thickness:.08,colour:ash})
  bay.deck(top+.107,lead)
  for(const [i,g] of leaves.entries()){
    const n=i===2?2:1
    lights(g,'sash',0,5.818,8.07,g.w-.068,n,{compact:true,hood:false,foils:3})
    const step=g.w/(2*n),trace=stoneTrace(mouldings(g,640))
    for(let j=0;j<n*2;j++){
      const x=(j+.5-n)*step
      const hole=roundel(x,5.469,Math.min(.133,step*.416),4,pi/4)
      trace.plane(edge,.045,rect(x,5.332,step,5.628),[hole])
      trace.bevel(dress,hole,.045,insetContour(hole,.018),0)
      rosette(g,{x,y:5.469,z:.003,size:.116,colour:buff,petals:4})
    }
    const draw=mouldings(g,640)
    section([[-g.w/2,7.586],...archPath(0,7.639,g.w/2,.529,true),[g.w/2,7.586]],
      [[-.011,0],[-.011,.058],[.012,.077],[.061,.077],[.103,.038],[.103,0]],(...q)=>draw(edge,...q))
    for(const k of sides)crocket(g,{x:k*.039,y:8.148,z:.062,size:.134,angle:-k*.74,colour:ash})
    if(i===leaves.length-1)continue
    const corner=face(g,g.w/2,0,(leaves[i+1].yaw-g.yaw)/2)
    corner.box(0,6.804,.038,.11,2.999,.125,ash)
    corner.box(0,6.804,.11,.065,2.997,.031,pale)
    revolve(corner,dress,[[8.206,.12],[8.271,.129],[8.298,.095],[8.754,.027],[8.791,.042],
      [8.867,.008]],{steps:4,start:pi/4,faceted:true,caps:true})
    for(const k of sides)for(let j=0;j<3;j++)
      crocket(corner,{x:k*(.083-.019*j),y:8.272+j*.144,size:.132-.011*j,angle:-k*.548,colour:ash})
    // Small returns take the thrust back from the head to the first
    // string. The individual faces are interpretations.
    const mask=carving(corner,{y:5.11,z:-.005,size:.502,colour:pale})
    mask.oval(0,-.107,-.233,.323,.346,.309)
    carvedFace(mask)
    for(const k of sides){
      for(let j=0;j<3;j++)blade(mask.child(k*(.19+.068*j),.136,-.156,.61,-k*(1.18+j*.42)),
        {width:.55,lobes:2,curl:.29})
      mask.tube([[.16*k,.296,.061],[.291*k,.178,.031],[.303*k,-.04,.02],
        [.275*k,-.298,-.094],[.223*k,-.48,-.176]],.059)
    }
  }
  for(const k of sides){
    const chin=carving(f,{x:k*.142,y:4.243,z:.462,size:.331,colour:ash})
    chin.oval(0,0,-.138,.38,.435,.212)
    carvedFace(chin)
    for(let j=0;j<3;j++)blade(chin.child(.19*k,.094,-.08,.592,-k*(.83+j*.565)),
      {lobes:2,curl:.37})
  }
  carvedFace(carving(f,{y:4.031,z:.197,size:.371,colour:pale}))
}

// College Grant of Arms, 1625. The thistle, rose and three lions are
// worked in low relief. No attempt at shield paint or at the left
// spandrel's small quarterings, indistinct in the street view.
function device(g){
  g.block(0,.21,.002,.86,.025,.035,.003)
  g.block(0,.02,.001,.016,.902,.022,.002)
  flower(g.child(-.229,.344,.013,.234),5)
  const thistle=g.child(.223,.34,.005,.131)
  thistle.oval(0,.163,.171,.344,.44,.196)
  for(const k of sides)blade(thistle.child(k*.1,-.338,.115,.811,-k*1.037),{lobes:2,veins:false})
  for(const [x,y] of [[-.211,.034],[.211,.034],[0,-.284]]){
    const lion=g.child(x,y,.013,.252)
    lion.slab([[-.41,.476],[-.064,.49],[-.006,.294],[.125,.037],[.289,-.205],
      [.213,-.43],[.074,-.45],[.067,-.236],[-.197,-.06],[-.189,.194],[-.399,.224]],0,.083,.012)
    lion.tube([[.115,-.064,.049],[.363,.104,.051],[.223,.341,.036],[.357,.464,.055]],.048)
    for(const h of [-.133,.143])lion.tube([[-.097,h,.038],[-.292,h+.049,.051],[-.412,h+.141,.049]],.055)
  }
}

function niche(f){
  const cut=openingContour({width:1.04,sill:9.54,head:11.34,rise:.612,pointed:true})
  const trace=stoneTrace(mouldings(f,720)),back=insetContour(cut,.064)
  f.aperture({width:1.04,base:9.54,top:11.34})
  f.part('upper',{x:0,y:10.44,width:1.04,height:1.8,kind:'niche'})
  for(const k of sides)trace.plane(dress,0,[...cut.slice(1,-1).filter(([x])=>x*k>=0),[k*.52,11.34]])
  trace.bevel(dress,cut,0,back,-.156)
  trace.plane(shade,-.156,back)
  shield(f,{y:10.295,size:.787,z:-.103,colour:pale,charge:device,range:720})
  course(f,edge,[[-.642,9.478,0],[.642,9.478,0]],string)
  const draw=mouldings(f,720)
  section(cut,[[0,0],[.013,.064],[.053,.093],[.078,.085],[.124,0]],(...q)=>draw(edge,...q))
  for(const k of sides)for(let j=0;j<4;j++)crocket(f,
    {x:k*(.523-j*.133),y:10.979+j*.139,size:.205-j*.022,angle:-k*.495,colour:pale})
}

function portal(f,square){
  const d=(depth-run)/2,base=-.59,top=4.115
  const b=1.2,h=3.529,spring=2.736
  f.aperture({width:passage,base,top})
  f.part('entry',{kind:'passage',x:0,width:2*b,y:h/2,height:h,depth,spring})
  if(costs)f=costs.part(f,'entry')
  // Carry the arch back to the vault. At the inner face there is enough
  // splay for the open leaves to turn behind the stop.
  const cut=(v,depth,colour=dress)=>({depth,colour,cut:openingContour({
    width:2*(b+v),sill:base,head:h+v,rise:h-spring+v,pointed:true,steps:23})})
  const layers=[cut(.256,0),cut(.214,.042),cut(.204,.082),cut(.157,.107),cut(.141,.138),
    cut(.14,.163,shade),cut(.083,.181),cut(.051,.209,edge),cut(.046,.252),cut(0,.286),
    cut(0,.512),cut(.038,.531,shade),cut(.038,.542),cut(.032,.547),cut(.032,.559),
    cut(.058,.568),cut(.058,.635),cut(.194,.683),cut(.194,d)]
  wallOpening(f,{width:passage,base,top,depth:d,front:dress,back:lining,layers,endCaps:false})
  label(f,0,3.962,1.718,.956)
  const draw=mouldings(f,860)
  section(layers[0].cut,[[0,0],[.022,.026],[.047,.025],[.061,.004]],(...q)=>draw(edge,...q))
  for(const k of sides){
    const border=[[.347,3.867],[1.497,3.867],[1.497,3.182],[1.354,3.46],[1.106,3.639]]
      .map(([x,y])=>[k*x,y])
    const g=carving(f,{colour:pale})
    g.slab(border,0,.039,.012)
    const cut=[[.49,3.845],[.945,3.845],[.876,3.786],[.798,3.786]].map(([x,y])=>[k*x,y])
    g.child(0,0,.037,1,0,.65).slab(cut,0,.006,.002)
    const oval=square&&k<0
    shield(f,{x:k*1.279,y:3.671,z:.033,colour:ash,size:.342,charge:square&&k>0?device:undefined,
      outline:oval?samples(26,t=>[.484*Math.cos(t*2*pi),.613*Math.sin(t*2*pi)],true):undefined})
    if(oval)for(const j of sides){
      f.box(k*1.279+j*.047,3.671,.079,.004,.21,.008,pale)
      f.box(k*1.279,3.671+j*.047,.079,.179,.004,.008,pale)
    }
    const heel=[[1.225,-.486],[1.225,-.202],[1.394,-.031],[1.664,-.031],[1.664,-.486]]
    loft(f,dress,[[-.59,0],[.463,0],[.506,.035]].map(([y,s])=>heel.map(([x,z])=>
      [k*(x+s),y,z-s])),{caps:true,smooth:false})
  }
}

// The two leaves turn into the rebate behind the stone order. Their
// straight lock rails divide two tall lower panels from shorter cusped
// panels under the raking head. Strap lengths and fittings inferred.
function doors(p,occupy){
  const toe=Math.max(...sides.map(k=>groundLevel(p,k*1.21,-2.62)))+.084
  const head=archPath(0,2.736,1.219,.821,true,22)
  for(const k of sides){
    const g=face(p,k*1.221,-3.155,-k*pi/2)
    const outline=head.filter(([x])=>x*k>=0).map(([x,y])=>[k*1.22-x,y])
    if(k>0)outline.reverse()
    const rim=[[0,toe],...outline,[k*1.22,toe]]
    const leaf=stoneTrace(mouldings(g,380))
    leaf.plane(oak,.033,rim)
    leaf.plane(dark,-.044,rim)
    leaf.bevel(oak,rim,.033,rim,-.044)
    for(const y of [.405,1.678,2.542]){
      const rear=placed(g,k*.01,-.051,k<0?pi:0,y-.184)
      hinge(rear,{length:.951})
      g.cyl(0,y,-.052,.027,.027,.222,strap,12)
      g.box(0,y,-.112,.045,.049,.146,strap)
    }
    const facework=carving(g,{colour:dark})
    for(let j=0;j<2;j++){
      const x=k*(.337+j*.537),w=.457
      for(const [b,t] of [[toe+.18,1.814],[1.947,2.766+j*.341]]){
        const panel=rect(x,b,w,t)
        const mouth=[[x-.169,b+.055],...cuspedHead(x,t-.423,.169,.319,3),[x+.169,b+.055]]
        const throat=insetContour(mouth,.009)
        leaf.plane(oak,.077,panel,[mouth])
        leaf.bevel(oak,panel,.077,panel,.033)
        leaf.bevel(dark,mouth,.077,throat,.061)
        leaf.bevel(oak,throat,.061,throat,.033)
        sweep(g,dark,panel.map(([u,y])=>[u,y,.078]),
          [[-.021,-.044],[-.018,-.008],[-.011,.004],[.002,.006],[.011,0],[.013,-.044]],
          {up:[0,0,1],closed:true,loop:true,range:185})
        for(const side of sides)facework.slab([[x+side*.187,t-.278],[x+side*.188,t-.047],
          [x+side*.035,t-.047],[x+side*.126,t-.14]],.077,.018,.005)
      }
    }
    for(const x of [.061,.607,1.149])for(const y of [toe+.131,1.878,2.636])
      g.cyl(k*x,y,.042,.012,.016,.018,strap,8,0,pi/2)
    const x=k*1.145
    g.box(x,1.294,.047,.105,.264,.029,strap)
    g.cyl(x,1.348,.077,.033,.042,.047,brass,12,0,pi/2)
    sweep(g,strap,samples(22,t=>[x+.063*Math.sin(2*pi*t),1.278+.073*Math.cos(2*pi*t),.108],true),
      samples(8,t=>[.009*Math.sin(2*pi*t),.009*Math.cos(2*pi*t)],true),{up:[0,0,1],closed:true,loop:true,range:185})
    g.box(x,1.209,.064,.012,.037,.006,dark)
    occupy(k*1.221,-2.545,.157,1.22)
  }
}

function lantern(f,x,y,z){
  const g=face(f,x,z)
  const ring=(height,r)=>sides.flatMap(k=>[[k*r,y+height,k*r],[k*r,y+height,-k*r]])
  const bottom=ring(0,.132),top=ring(.411,.193)
  g.cyl(0,y+.207,0,.193*Math.SQRT2,.132*Math.SQRT2,.411,{gas:'#f0d3a0'},4,0,0,pi/4)
  for(let j=0;j<4;j++)ironBar(g,[bottom[j],top[j]],{up:[1,0,0]})
  loft(g,strap,[ring(-.017,.147),ring(.014,.147)],{smooth:false,caps:true})
  loft(g,strap,[ring(.409,.211),ring(.438,.211),ring(.563,.053)],{smooth:false,caps:true})
  collar(g,{y:y+.578,r:.054,colour:iron})
  g.cyl(0,y+.657,0,.018,.029,.082,strap,10)
}

function lightBracket(f,x,y,z){
  const bracket=placed(f,x,0,-pi/2,y)
  ironBar(bracket,[[0,-.254,0],[0,.073,0]],{width:.047,depth:.083})
  ironBar(bracket,[[0,0,0],[z,0,0]],{width:.044,depth:.039})
  scroll(bracket,{x:.084,y:-.176,radius:.071,start:-pi/2,to:[z,0,0]})
  lantern(f,x,y+.035,z)
}

// Oxford Archaeology OXPEOQ15 figs 5–6, pls 7–10, 35. The 1875 plan
// already has the bay. The opposite wall is scored render, uninterrupted
// in 1907. The present east openings were cut in 2015.
function lodge(model,p,occupy){
  const side=face(p,-passage/2,0,pi/2)
  const f=model.elevation('lodge',side,{width:run,base:-.59,top:4.115,skin:true,wall:lining})
  const centre=1.527
  const plan=[[-.833,0],[-.456,.311],[.456,.311],[.833,0]].map(([x,z])=>[x+centre,z])
  const bay=projection(f,plan),base=.923,top=2.391
  f.aperture({x:centre,width:1.582,base,top})
  const {leaves}=bay.storey(model,{id:'porter',wall,base,top})
  bay.support({colour:ash,strips:[[[.733,.766,.098],[.864,.931,.856]],[[base,1]]]})
  bay.band(base,edge,lip)
  bay.band(1.878,dress,lip)
  bay.band(top,edge,lip)
  bay.deck(top+.037,lead)
  for(const [j,g] of leaves.entries()){
    const n=j===1?2:1
    const w=g.w-.042
    g.opening({id:'lower',kind:'fixed',x:0,y:1.405,width:w,height:.835,lights:n,rows:2,trim:paint,sill:false})
    lights(g,'trefoils',0,1.93,2.318,w,n,{hood:false,compact:true,foils:3,rows:2})
  }
  const x=-.309,d=face(f,x,0),b=groundLevel(f,x,.136)+.184
  f.aperture({x,width:1.167,base:b,top:b+2.198})
  f.part('porter-door',{x,y:b+1.099,width:1.167,height:2.198,kind:'door'})
  const rim=openingContour({width:.982,sill:b,head:b+2.111,rise:.243,pointed:true})
  const seat=openingContour({width:.879,sill:b,head:b+2.058,rise:.21,pointed:true})
  wallOpening(d,{width:1.167,base:b,top:b+2.198,depth:.173,endCaps:false,layers:[
    {depth:0,cut:rim},{depth:.069,cut:seat},{depth:.173,cut:seat}]})
  const trace=stoneTrace(mouldings(d))
  trace.plane(oak,-.107,seat)
  const draw=mouldings(d)
  section(rim,[[0,0],[.009,.027],[.033,.032],[.069,0]],(...q)=>draw(edge,...q))
  label(d,0,b+2.246,.605,.506)
  const door=carving(d,{colour:dark})
  for(const k of sides)for(const [h,t] of [[.127,.78],[.883,1.55],[1.646,1.875]]){
    const panel=rect(.203*k,b+h,.313,b+t)
    door.slab(panel,-.107,.027,.009)
    for(const u of sides)door.block(.203*k+u*.131,b+(t+h)/2,-.083,.009,t-h-.045,.01,.003)
  }
  d.box(.354,b+.831,-.084,.074,.149,.029,strap)
  d.cyl(.354,b+.865,-.056,.022,.039,.04,brass,12,0,pi/2)
  d.ball(.354,b+.865,-.022,.035,.035,.034,brass)
  d.box(0,b-.104,.054,1.141,.208,.432,wall)
  course(d,edge,[[-.586,b-.023,0],[.586,b-.023,0]],
    [[-.021,-.070],[.268,-.070],[.293,-.061],[.293,.009],[.279,.023],[-.021,.023]])
  occupy(-passage/2+.147,-x,.294,1.172)
  occupy(-passage/2+.173,-centre,.346,1.666)
}

// Figs 5–6 give one rectangular bay with a diagonal cross, ridge ribs
// and shorter branches. Their bosses, the four springing corbels and
// the bed of the joinery follow a common vault section.
function passageway(model,p){
  const h=4.115,wallDepth=(tower-passage)/2
  const obstructions=[]
  function occupy(x,z,w,d){
    obstructions.push({x,z,w,d})
    p.obstacle(x,z,w,d)
  }
  for(const k of sides){
    const x=k*(passage+wallDepth)/2
    p.block(x,0,wallDepth,depth)
    const core=wallDepth-.16
    p.box(x+k*.08,(h-.59)/2,0,core,h+.59,run,wall)
    for(const j of sides){
      p.box(x,(h-.59)/2,j*(run/2+((depth-run)/2-.4)/2),wallDepth,h+.59,(depth-run)/2-.4,wall)
      occupy(k*(1.2+passage/2)/2,j*(depth+run)/4,passage/2-1.2,(depth-run)/2)
    }
  }
  lodge(model,p,occupy)
  const east=face(p,passage/2,0,-pi/2)
  east.box(0,(h-.59)/2,-.08,run,h+.59,.16,lining)
  for(let i=0;i<11;i++){
    const y=.329*i
    east.box(0,y,.001,run,.005,.004,'#b7a98e')
    for(let j=0;j<8;j++){
      const u=(j-3.5+i%2*.5)*.739
      east.box(u,y+.161,.001,.005,.316,.004,'#b7a98e')
    }
  }
  vault(p,{style:'tierceron',width:passage,depth:run,y:2.602,rise:1.416,drop:.048,
    colour:lining,trim:'#f1e5cc',ribWidth:.128})
  for(const k of sides)for(const j of sides){
    const x=k*(passage/2-.067),z=j*(run/2-.067)
    revolve(p,dress,[[2.317,.071],[2.414,.131],[2.51,.178],[2.532,.184],[2.562,.17],
      [2.587,.218],[2.617,.218],[2.636,.199]],{x,z,steps:8,caps:true,faceted:true})
    rosette(p,{x,y:2.317,z,ceiling:true,size:.195,petals:7,colour:buff})
  }
  for(const k of sides){
    boss(p,{x:k*.59*passage/2,z:0,y:3.941,size:.258,ceiling:true,colour:pale})
    boss(p,{x:0,z:k*.59*run/2,y:3.941,size:.258,ceiling:true,colour:pale})
  }
  p.cyl(0,3.663,0,.012,.012,.429,strap,8)
  lantern(p,0,2.782,0)
  doors(p,occupy)
  // Four-millimetre flag joints. Set both thresholds to the same
  // grade as the paths rather than tilting the masonry to the ground.
  const floor=reliefColour('#ad9f87','ashlar')
  for(let i=0;i<12;i++){
    const end=i===0||i===11
    const z=end?(i?1:-1)*(depth+run)/4:(i-5.5)*run/10
    const n=end?3:4,w=(end?2.935:passage)/n,d=end?(depth-run)/2:run/10
    // The bedding runs under the door leaves and the porter’s step.
    // Register only the walking surface between their vertical faces.
    let left=-passage/2,right=passage/2
    for(const o of obstructions){
      if(2*Math.abs(o.z-z)>=o.d+d-1e-6)continue
      if(o.x<0)left=Math.max(left,o.x+o.w/2)
      else right=Math.min(right,o.x-o.w/2)
    }
    const line=[p.survey(left,z),p.survey(right,z)]
    for(let j=0;j<n;j++){
      const x=w*(j+.5-n/2)
      const corners=(e,h)=>sides.flatMap(k=>sides.map(a=>{
        const u=x+k*(w/2-e),v=z+k*a*(d/2-e)
        return [u,groundLevel(p,u,v)+h,v]
      }))
      loft(p,floor,[corners(.002,-.094),corners(.002,.03),corners(.008,.036)],
        {smooth:false,caps:true,range:380})
      const l=Math.max(left,x-w/2),r=Math.min(right,x+w/2)
      layFlag(...world(...p.survey((l+r)/2,z)),p.yaw-angle,r-l,d,0,line,.036)
    }
  }
}

// The two residual bays belong to the rooms under the asymmetric
// roof. Flash the taller street slope separately at each tower wall.
function shoulders(model,p,k){
  const w=(width-tower)/2,x=k*(width+tower)/4
  const wing=face(p,x,0),d=7.25/2
  wing.block(0,0,w,2*d)
  wing.box(0,3.305,0,w,9.45,2*(d-.276),wall)
  for(const j of sides){
    const south=j===1,h=south?8.12:10.4,bearing=11.16
    const a=face(wing,0,j*d,south?0:pi)
    a.cut=facade(a,w,8.03,-1.42,wall,.276)
    const f=model.elevation((south?'court-':'square-')+k,a,{width:w,top:8.03,base:-1.42})
    towerBays(f,south)
    const z=j*(d-(south?.276:.16))
    const section=[[0,8.03],[z,8.03],[z,bearing-(bearing-h)*Math.abs(z)/d-.064],[0,bearing-.064]]
    loft(wing,wall,sides.map(i=>section.map(([v,y])=>[i*w/2,y,v])),{caps:true,smooth:false})
    const g=face(wing,-k*w/2,0,k*pi/2)
    const rail=[[-k*j*d,h+.004,0],[0,bearing+.004,0]]
    course(g,material('lead',lead),k*j>0?rail:rail.reverse(),
      [[-.021,0],[.168,0],[.168,.005],[.014,.005],[.014,.161],[-.021,.161]])
  }
}

export function gate(p){
  const front=face(p,0,depth/2)
  const model=building(front,{id:'pembroke/gate',period:1907,width,depth,eaves:bed,wall,
    source:old+' Oxford Archaeology OXPEOQ15 figs 5–6. Edgar 2024 §2.22. Macleane 1897 p.435.',
    inferred:'Tower breadth within surveyed bay, rib section, side crest, niche, carving, oak fittings and colour estimated.',
    joins:[{to:'pembroke/square-east',axis:true,straight:true}],roof:{kind:'flat',cover:lead,rise:1.923}})
  const faces=[]
  for(const [id,x,z,a] of [['front',0,depth/2,0],['east',tower/2,0,pi/2],
      ['square',0,-depth/2,pi],['west',-tower/2,0,-pi/2]]){
    const side=x!==0
    const f=model.elevation(id,face(p,x,z,a),{base:-.59,width:side?depth:width})
    faces.push(f)
    if(side){
      f.box(0,(bed+4.115)/2,-.079,depth-.8,bed-4.115,.158,wall)
      continue
    }
    f.cut=facade(f,tower,bed,-.59,wall,.4)
    const street=id==='square'
    portal(f,street)
    if(street){
      oriel(model,f)
      niche(f)
      for(const k of sides)lightBracket(f,1.996*k,3.656,.818)
    }else{
      lights(f,'chamber',0,4.654,7.413,2.451,3)
      lights(f,'upper',0,8.598,11.234,1.867,2)
      ironBar(f,[[0,4.207,.005],[0,4.293,.056],[0,4.146,1.031]],{up:[1,0,0],width:.046,depth:.048})
      lantern(f,0,3.452,1.031)
    }
    for(const k of sides)lights(f,'lancet-'+k,k*.921,12.793,15.554,.958,1)
    f.moulding({y:.503,from:-tower/2,to:tower/2,profile:string,colour:ash})
  }
  p.box(0,(bed+4.115)/2,0,tower-.316,bed-4.115,depth-.8,wall)
  const belt=perimeter(faces)
  for(const y of [8.009,12.097,bed-.058])belt.moulding({y,profile:string,colour:pale})
  parapet(p,faces,belt)
  passageway(model,p)
  for(const k of sides)shoulders(model,p,k)
  ivy(front,[[-2.046,4.014,.083,.339,3.873],[1.976,4.624,.086,.332,3.372],
    [-1.57,7.873,.09,.638,1.104],[1.306,8.266,.091,.512,.616]])
}
