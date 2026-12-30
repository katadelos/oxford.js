import {face,sides,pi} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {mouldings,patch,repeatRelief} from '../architecture/nearby.js'
import {openingContour,wallOpening} from '../architecture/masonry/deepOpening.js'
import {clearPane} from '../architecture/plateGlass.js'
import {facade} from '../core/facade.js'
import {blade,carving,flower,rosette} from '../architecture/ornament/relief.js'
import {sweep,stations,cap} from '../architecture/geometry/surfaces.js'
import {archPath,section} from '../architecture/profiles.js'
import {cuspedHead} from '../architecture/gothic/tracery.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {placed} from '../core/placement.js'
import {floor,jamb,front,back} from './manchesterFrame.js'
import {tread,hallFloor} from './manchesterMosaic.js'
import {panel} from '../architecture/craft/oak.js'

// Manchester College (1894), Appendix E. The hall is vaulted with a
// mosaic floor and opens through two arches across the axis. Their
// spring and projection, groin construction and mosaic pattern are inferred.
const centre=(front+back)/2,half=(front-back)/2
const spring=2.14,crown=3.44,branch=2.94
const main=archPath(0,spring,jamb,crown-spring,true,28)
const side=archPath(0,spring,half,branch-spring,true,22)
const dress=material('ashlar','#d8c19d'),mortar=reliefColour('#a99373','ashlar')
const metal=material('iron','#39332d'),oak=material('wood','#513225')

// Cut the two pointed barrels against one another by course height.
// Keep every sampled arris from both arches. Each strip of lower vault
// runs from the very same groin as the strip of the main barrel.
function vaultedHall(f){
  const web=patch(f,900),draw=mouldings(f,900)
  const rise=head=>head.slice(0,(head.length+1)/2)
  const along=rise(main),across=rise(side)
  function span(path,h){
    const i=Math.max(1,path.findIndex(([,y])=>y>=h))
    const [a,b]=path[i-1],[x,y]=path[i]
    return -(a+(x-a)*(h-b)/(y-b))
  }
  const beds=[...new Set([...along,...across].map(p=>p[1]))].sort((a,b)=>a-b)
  const acrossBeds=beds.filter(h=>h<=branch)
  for(const k of sides){
    web(mortar,beds.filter(h=>h>=branch).map(h=>[
      [k*span(along,h),h,back],[k*span(along,h),h,front]]))
    for(const j of sides){
      const z=centre+j*half
      const edge=acrossBeds.map(h=>[k*span(along,h),h,centre+j*span(across,h)])
      web(mortar,edge.map(p=>[p,[p[0],p[1],z]]))
      web(mortar,edge.map(p=>[p,[k*3.56,p[1],p[2]]]))
      // Narrow roll between two fillets, buried into the springing.
      sweep(f,dress,edge,[[-.054,.015],[-.054,-.016],[-.037,-.023],[-.03,-.023],
        [-.026,-.028],[-.026,-.035],[-.017,-.048],[0,-.054],[.017,-.048],
        [.026,-.035],[.026,-.028],[.03,-.023],[.037,-.023],[.054,-.016],[.054,.015]],
        {up:[k,0,j],mitre:false,caps:true})
      const r=face(f,k*jamb,z,-k*pi/2)
      // These stops turn down onto the four sharp re-entrant corners.
      course(r,dress,[[-.071*k*j,0,0],[0,0,0],[0,0,-.078]].map(([x,,z])=>[x,spring,z]),
        [[-.01,-.113],[.056,-.069],[.056,-.064],[.062,-.064],[.082,-.049],[.082,.022],[-.01,.022]])
    }
  }
  vaultBosses(f)
  // Full-height pocket behind the road order for the opened oak leaves.
  function barrel(path,start,end){
    for(const half of [path.slice(0,(path.length+1)/2),path.slice((path.length-1)/2)])
      web(mortar,half.map(([x,y])=>[[x,y,start],[x,y,end]]))
  }
  function close(head,z,top,paint){
    for(let i=1;i<head.length;i++){
      const [x,y]=head[i-1],[a,b]=head[i]
      const pts=[[x,y,z],[a,b,z]]
      if(b<top)pts.push([a,top,z])
      if(y<top)pts.push([x,top,z])
      draw(paint,...pts)
    }
  }
  for(const [a,b] of [[0,-.45],[-1.82,front],[back,-8.71]])barrel(main,a,b)
  for(const z of [0,-.45,-1.82,-8.71])close(main,z,crown,dress)
  for(const k of sides){
    const g=face(f,k*3.56,centre,k*pi/2)
    const lining=mouldings(g,900)
    for(let i=1;i<side.length;i++){
      const [x,y]=side[i-1],[a,b]=side[i]
      lining(dress,[x,y,0],[a,b,0],[a,crown,0],[x,crown,0])
    }
    order(g,side,half,0,.54)
  }
  for(const z of [-1.82,-3.87,front,back]){
    const path=[[-jamb,.064],...main,[jamb,.064]]
    section(path,[[.004,z+.076],[-.021,z+.076],[-.035,z+.062],[-.035,z+.041],
      [-.042,z+.037],[-.049,z+.037],[-.067,z+.017],[-.071,z],[-.067,z-.017],
      [-.049,z-.037],[-.042,z-.037],[-.035,z-.041],[-.035,z-.062],[-.021,z-.076],[.004,z-.076]],
    (...pts)=>draw(dress,...pts))
  }
}

// HMC, Shock of the New, "Ceiling bosses": oak leaves and acorns
// at the eight-way crossing, a smaller Lancaster rose on a four-way
// joint. The count and spacing of bays along the hall are conjectural.
function vaultBosses(f){
  const fillets=[[-.05,.01],[-.05,-.023],[-.045,-.029],[-.037,-.029],[-.037,-.025],
    [-.03,-.025],[-.025,-.042],[-.014,-.052],[0,-.055],[.014,-.052],[.025,-.042],
    [.03,-.025],[.037,-.025],[.037,-.029],[.045,-.029],[.05,-.023],[.05,.01]]
  sweep(f,dress,[[0,crown,-1.82],[0,crown,-8.71]],fillets)
  const ceiling=(z,size)=>carving(f,{y:crown-.026,z,size,ceiling:true,colour:dress})
  const roses=[-1.82,-3.87,front,back]
  for(const z of roses){
    const g=ceiling(z,.25)
    g.oval(0,0,0,.5,.5,.207)
    flower(g.child(0,0,.16),5)
    flower(g.child(0,0,.208,.65,pi/5),5)
  }
  for(const z of [-2.845,-4.895]){
    for(const k of sides)for(const j of sides){
      const rail=main.slice(0,29).map(([x,y])=>[x*k,y,z+x*j*1.025/jamb])
      sweep(f,dress,rail,fillets,{up:[-k,0,-j],mitre:false})
    }
    const g=ceiling(z,.465)
    g.oval(0,0,-.018,.455,.455,.216,20)
    for(let i=0;i<6;i++){
      const h=g.child(0,0,.141,.445,i*pi/3)
      blade(h,{width:.85,curl:.09,lobes:3})
      h.tube([[.034,.112,.04],[.224,.349,.097],[.37,.475,.106]],.033)
      h.oval(.392,.486,.123,.092,.132,.098)
      h.oval(.392,.527,.118,.112,.073,.116)
    }
    flower(g.child(0,0,.213,.329),6)
  }
}

// The street order (Mansfield Rd, March 2026, second oblique) has
// flowers down both jambs, not just at the label stops. Harris-47
// shows the plainer court order. The individual foliage is an estimate.
function order(f,head,r,foot,scale=1,flowers=false){
  const draw=mouldings(f,1000)
  const path=[[-r,foot],...head,[r,foot]]
  const cut=(path,profile)=>section(path,profile.map(([u,z])=>[u*scale,z*scale]),
    (...pts)=>draw(dress,...pts),ring=>cap(draw,dress,ring))
  cut(path,[[0,-.006],[0,.026],[.025,.052],[.03,.052],[.043,.046],[.056,.047],
    [.071,.063],[.078,.083],[.093,.092],[.109,.092],[.123,.077],[.13,.077],[.13,.084],
    [.137,.084],[.149,.078],[.157,.039],[.176,.021],[.202,.011],[.264,.011],
    [.286,.026],[.305,.071],[.305,.094],[.32,.101],[.333,.101],[.337,.095],
    [.343,.095],[.376,.128],[.411,.138],[.463,.138],[.49,.099],[.49,-.004]])
  cut(head,[[.449,.087],[.482,.139],[.521,.17],[.55,.17],[.555,.163],[.555,.155],
    [.563,.155],[.563,.135],[.596,.099],[.596,-.008]])
  if(!flowers)return
  const positions=[]
  for(const k of sides){
    for(const y of [.69,1.055,1.42,1.785])
      positions.push({x:k*(r+.225),y,z:.01})
    const half=stations(head.slice(0,(head.length+1)/2))
    for(let i=0;i<5;i++){
      const {point:[x,y],tangent:[a,b]}=half.at((i+.17)*half.length/5)
      positions.push({x:k*(-x+b*.225),y:y+a*.225,z:.01})
    }
    rosette(f,{x:k*(r+.52),y:spring,z:.152,size:.22,petals:7,colour:dress})
  }
  positions.push({x:0,y:crown+.233,z:.01})
  repeatRelief(f,positions,g=>{
    carving(g,{colour:dress}).block(0,0,0,.146,.136,.049,.006)
    const leaf=carving(g,{z:.049,size:.071,colour:dress})
    for(let i=0;i<4;i++)blade(leaf.child(0,0,.002,1,i*pi/2+pi/4),
      {width:1.13,curl:.417,lobes:2})
    flower(leaf.child(0,0,.192,1.04),5)
  })
}

// Slipper-shaped iron blade, fixed to the cheeks of a real recess.
// Both sides of the entrance are visible in the second street oblique.
function scraper(f,x){
  const block=face(f,x,.27),height=.382
  const arch=openingContour({width:.237,sill:.024,head:height,rise:.091})
  wallOpening(block,{width:.54,depth:.27,base:-.56,top:.426,front:dress,back:dress,
    layers:[{cut:arch,depth:0},{cut:arch,depth:.151}],lining:mortar,blindColour:mortar})
  course(block,dress,[[-.27,.426,0],[.27,.426,0]],[[0,0],[-.012,.026],[-.118,.096],[-.27,.096],[-.27,0]])
  sweep(block,metal,[[-.17,.131,.008],[-.11,.126,.022],[0,.126,.034],[.11,.126,.022],[.17,.131,.008]],
    [[-.009,-.018],[.009,-.018],[.009,.01],[.003,.02],[-.009,.02]],{closed:true,caps:true})
  for(const k of sides){
    block.box(.163*k,.131,.008,.048,.048,.024,metal,0,pi/4)
    block.ball(.163*k,.131,.022,.011,.011,.007,metal)
  }
}

function gateLeaves(f,k){
  // Cusped heads stand proud of the dark oak backing.
  // Keep both leaves against the reveals to preserve the public route.
  const g=face(f,k*1.15,-1.135,-k*pi/2)
  const draw=mouldings(g,185)
  // Positive local k*x leads back towards the street. Put the
  // short hinge stile there so the two high corners meet when shut.
  const cut=main.slice(0,(main.length+1)/2).map(([x,y])=>[-k*(x+.59),y])
  const joiner=carving(g,{colour:oak})
  joiner.slab([[k*.59,.378],...cut,[-k*.59,.378]],-.03,.069,.006)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.271
    for(const y of [.452,1.237])panel(placed(g,x,.071,0,y),{width:.27,height:.704,colour:oak})
    const h=cut.find(([a])=>k*(a-x)<=.13)[1]-.074
    const loop=[[x-.109,2.004],...cuspedHead(x,h-.229,.109,.229),[x+.109,2.004]]
    if(h>2.25)section(loop,[[0,.041],[0,.069],[.009,.078],[.016,.078],[.022,.071],[.022,.038]],
      (...pts)=>draw(oak,...pts))
  }
  course(g,oak,[[-.582,1.95,0],[.582,1.95,0]],profile(.034,-.051).projection(.036)
    .astragal(.019).fillet(.014).astragal(.014).projection(-.036).points)
  // The HMC close-up of a surviving door grip gives the fluted
  // brass edge and the central turned button. Position on this leaf
  // follows the street oblique. The pair is shown folded back.
  if(k<0){
    const brass=material('brass','#b19459')
    const grip=carving(g,{x:-.465*k,y:1.174,z:.051,colour:brass})
    grip.block(0,0,-.013,.095,.128,.036,.006)
    grip.oval(0,0,.045,.023,.023,.056)
    grip.oval(0,0,.098,.052,.052,.034,18)
    for(let i=0;i<16;i++)grip.child(0,0,0,1,i*pi/8).oval(0,.038,.112,.006,.016,.018)
    grip.oval(0,0,.131,.021,.021,.011)
  }
  for(const y of [.563,1.78]){
    g.cyl(k*.569,y,.067,.023,.023,.183,metal,14)
    for(const h of [-.081,.081])g.cyl(k*.569,y+h,.067,.029,.029,.015,metal,14)
    g.box(k*.571,y,.015,.069,.084,.12,metal)
  }
}

// Three risers in Harris-47. The nosing and the two intermediate beds
// are fitted to the site datum, retaining the existing jamb clearance.
function steps(f,low=.116,high=.24){
  const bed=profile(-.301,-.38).projection(.301).fillet(.339).projection(.014)
    .ovolo(.006,.006).fillet(.028).weather(.005,.007).projection(-.316)
  for(const [y,z] of [[low,.6],[high,.3],[floor,0]]){
    course(f,dress,[[-jamb,y,z],[jamb,y,z]],bed.points)
    tread(f,z,y)
  }
}

// Two plain pointed lights flank the exit in the 1890s Tate Quad
// plate. From the cross walk they look straight out over the lawn.
// Splay the thick cheek back towards the vault. Seat the glass
// between the small iron rebate and the inner closing flat.
function porterLight(cheek,x,wall){
  cheek.cut=facade(cheek,cheek.w,crown,-1.14,wall,.56)
  cheek.opening({kind:'pointed',id:'porter',x,y:1.85,width:.9,height:1.7,
    lights:1,bars:0,rise:.29},()=>{
    const f=face(cheek,x,0)
    const cut=(d=0)=>openingContour({width:.62+2*d,sill:1.12-d,head:2.56+d,
      rise:.29+d,pointed:true,steps:18})
    const layers=[[0,0],[.046,-.049],[.075,-.049],[.081,-.055],[.087,-.055],
      [.089,-.061,metal],[.123,-.061,metal],[.135,-.071,dress],
      [.149,-.071,metal],[.153,-.055,metal],[.312,-.055],[.546,.058],[.56,.069]]
    wallOpening(f,{width:.9,base:1,top:2.7,depth:.56,front:dress,back:dress,
      lining:dress,layers:layers.map(([depth,d,colour])=>({cut:cut(d),depth,colour}))})
    clearPane(face(f,0,-.012),0,1.84,.5,1.32)
    course(f,dress,[[.41,1.082,-.56],[-.41,1.082,-.56]],
      [[-.035,-.066],[.048,-.066],[.056,-.058],[.056,-.039],[.049,-.033],[-.035,-.029]])
  })
}

export function hall(p,model,wall){
  const road=model.elevation('doorway',p,{base:0,top:crown})
  road.part('passage',{kind:'passage',x:0,y:crown/2,z:-4.355,width:2*jamb,height:crown,depth:8.71,spring,gates:true})
  order(road,main,jamb,.421,1,true)
  order(face(p,0,-8.71,pi),main,jamb,.421,.83)
  vaultedHall(road)
  hallFloor(road)
  steps(road,.18,.272)
  steps(face(p,0,-8.71,pi))
  const width=3.56-jamb
  for(const k of sides){
    const x=k*(jamb+width/2)
    p.box(x,1.15,front/2,width,4.58,-front,wall)
    p.block(x,front/2,width,-front)
    p.block(x,back-.28,width,.56)
    const cheek=model.elevation('court-jamb-'+k,face(p,x,-8.71,pi),{width,base:-1.14,top:crown})
    porterLight(cheek,k*.18,wall)
    p.box(x,(branch+crown)/2,centre,width,crown-branch,2*half,wall)
    // Carry the upper string through as the stool of the window.
    for(const y of [.632,1.037])course(cheek,dress,[[-width/2,y,0],[width/2,y,0]],
      [[0,-.098],[.15,-.07],[.169,-.048],[.169,-.027],[.163,-.021],[.163,-.017],[.169,-.012],[.169,.012],[0,.062]])
    gateLeaves(road,k)
    scraper(road,k*1.45)
    scraper(face(p,0,-8.71,pi),k*1.45)
    const ledge=profile(-.01,-.81).projection(.245).fillet(.771).ovolo(.039,.039)
      .fillet(.017).weather(.094,.126).fillet(.037).weather(.052,.018).fillet(.17)
      .projection(.062).drip(.019,.007).fillet(.034).weather(.052,.046).projection(-.157)
    course(road,dress,[[k<0?-3.56:1.72,.61,0],[k<0?-1.72:3.56,.61,0]],ledge.points)
  }
}
