// 1908. OS north inset, POX0104924, porch POX0146872. Iceni Heritage
// Statement (Feb 2021) §§3.2,4.11,5.3, figs 4.2,5.1: vaulted vestibule,
// traceried stair, column capitals and (by 1968) porter west of the door.
// Alden's Oxford Guide, advertisement p.9, names the ladies' coffee room,
// drawing room and night porter. The two east rooms, division, colours,
// furniture and fittings here are a reading of the available space.
// The later west entrance, revolving door and souvenir heraldry are omitted.
import {placed} from '../../core/placement.js'
import {panels} from '../../core/facade.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {archPath,section} from '../../architecture/profiles.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {revolve,loft} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {carving,leaf,rosette,plasterCeiling} from '../../architecture/ornament/relief.js'
import {panel} from '../../architecture/craft/oak.js'
import {picture,halfCurtain} from '../../architecture/sittingRoom.js'
import {guestPassage,randolphFloor as floor,randolphStair as stair,hotelDoors} from '../../survey/randolph.js'
import {centre,lower,first,second,back,recess,porch} from './randolphFabric.js'
import {guestRooms} from './randolphGuests.js'
import {grandStair} from './randolphStair.js'
import {reception,coffeeRoom,drawingRoom,pendant} from './randolphRooms.js'

const cream=material('render','#ead9b5'),paper=material('render','#839384')
const oak=material('wood','#573526'),ivory=reliefColour('#f3e4c8','render')
const walnut=reliefColour(oak),pale=reliefColour('#ebd9b3','ashlar')
const {foot,turn,width,north,south,lobby}=stair
const east=foot-width,west=turn+width,rear=south-width,street=north+width
const partition=east-.23,coffeeTop=2.98,divide=-7.33
const rail=profile(-.008,-.061).projection(.047).ovolo(.029,.023).astragal(.009)
  .projection(.027).fillet(.022).weather(.028,.011).points

function pier(f,y){
  const shaft=reliefColour('#6c4136','glaze')
  revolve(f,shaft,[[.294,.148],[y-.409,.134]],{steps:20})
  revolve(f,pale,[[0,.264],[.144,.264],[.192,.219],[.204,.186],[.225,.2],
    [.252,.201],[.26,.171],[.291,.162],[.322,.166]],{steps:16,creases:[1,3,6]})
  revolve(f,pale,[[-.441,.141],[-.423,.165],[-.398,.166],[-.376,.146],[-.293,.16],
    [-.153,.236],[-.121,.256],[-.103,.283],[-.063,.283],[-.044,.253],[0,.255]]
    .map(([h,r])=>[y+h,r]),{steps:16,creases:[2,6,8],caps:true})
  for(let i=0;i<10;i++){
    const p=face(f,0,0,i*pi/5)
    leaf(p,{y:y-.376,z:.153,size:.259,curl:.28,lobes:3,colour:'#dcc69f'})
  }
  f.box(0,y-.027,0,.518,.062,.518,'#eadbb9')
}

function arch(f,w,top,spring,rise,depth,front=ivory,back=ivory,jambs=sides){
  const cut=d=>openingContour({width:w+2*d,sill:0,head:spring+rise+d,rise:rise+d,pointed:true})
  wallOpening(f,{width:w+.604,depth,top,front,back,lining:pale,layers:[
    {depth:0,cut:cut(.088)},{depth:.056,cut:cut(.037)},
    {depth:.068,cut:cut(0)},{depth:depth-.068,cut:cut(0)},
    {depth:depth-.056,cut:cut(.037)},{depth,cut:cut(.088)}]})
  for(const k of sides){
    const plane=face(f,0,k>0?0:-depth,k>0?0:pi),pen=mouldings(plane)
    section(cut(.084),[[0,-.006],[.012,.027],[.031,.031],[.044,.013],[.064,.009],
      [.087,.04],[.101,.047],[.127,.029],[.147,.017],[.147,-.006]],(...p)=>pen(pale,...p))
    for(const j of sides){
      plane.box(j*(w/2+.155),spring-.048,.021,.238,.095,.143,'#e4cea4')
      rosette(plane,{x:j*(w/2+.078),y:spring+rise-.148,z:.005,size:.164,petals:5})
    }
  }
  for(const k of jambs)f.obstacle(k*(w/2+.151),-depth/2,.302,depth)
}

// The lobby has a much lower soffit than the gallery. Its ribs stop on
// paired shafts, leaving the full height of the well just beyond them.
function vault(f){
  const end=-4.52,start=-2.80,span=1.73
  const arc=archPath(0,2.36,span,1.578,true,22)
  loft(f,ivory,[start,end].map(z=>arc.map(([x,y])=>[x,y,z])),{closed:false})
  for(const z of [start-.105,end+.085]){
    const pen=mouldings(face(f,0,z))
    section(arc,[[-.066,-.073],[-.113,-.053],[-.126,-.026],[-.11,0],
      [-.126,.026],[-.113,.053],[-.066,.073],[.035,.084],[.035,-.084]],(...v)=>pen(pale,...v))
    for(const k of sides)pier(face(f,k*span,z),2.36)
  }
  // West shaft and jamb are under the top landing. The first-floor
  // screen already stops walkers on the ground side of that partition.
  arch(face(f,0,end+.08,pi),3.36,first-floor-.226,2.36,1.543,.21,ivory,ivory,[1])
  for(const z of [start-.105,end+.085])f.obstacle(-span,z,.491,.491)
  f.obstacle(-1.967,(start+end)/2,.466,start-end)
  for(const k of sides){
    f.box(k*1.967,1.213,(start+end)/2,.466,2.426,start-end,cream)
  }
  pendant(f,0,(start+end)/2,3.938,3.063,3)
  // Close the reveal right back to the pointed fan over the open pair.
  // A rectangular rear cut would leave the brick backing over the head.
  const reveal=face(f,0,street-.002,pi),pen=mouldings(reveal)
  const head=archPath(0,2.36-floor,1.13,4.52-2.36,true,22)
  const line=[[-1.13,0],...head,[1.13,0]]
  section(line,[[0,-.536],[0,.009],[.043,.051],[.074,.052],[.098,.027],[.128,.026],
    [.147,.052],[.184,.052],[.196,-.004]],(...v)=>pen(pale,...v))
  for(let i=1;i<head.length;i++){
    const [x,y]=head[i-1],[u,v]=head[i]
    pen(ivory,[x,y,0],[u,v,0],[u,4.27,0],[x,4.27,0])
  }
  f.box(0,-.072,(hotelDoors.z+start)/2,2.26,.144,hotelDoors.z-start,'#cdbc9d')
  // On the dry side a brass strip separates the mat from the quarries.
  // Clip the two-colour field to the stone threshold and return the
  // border beside the open leaves.
  const rim=material('tile','#563c34'),tile=material('tile','#d6bd95')
  const brass=material('brass','#c18f47')
  const threshold=hotelDoors.z,run=threshold-end,mid=(threshold+end)/2
  f.box(0,.002,mid,2.13,.004,run,rim)
  for(let i=0;i<12;i++)for(let j=0;j<12;j++){
    const x=(i-5.5)*.16,z=mid+(j-5.5)*.16
    if((i+j)%2)f.box(x,.005,z,.157,.006,.157,tile)
  }
  for(const k of sides){
    f.box(k*1.012,.006,mid,.019,.008,2.04,brass)
    f.box(0,.006,mid+k*1.011,2.008,.008,.019,brass)
    f.box(k*1.087,.069,(threshold+.018)/2,.087,.138,.018-threshold,rim)
    f.box(k*1.087,.147,(threshold+.018)/2,.095,.019,.018-threshold,oak)
    f.box(0,.007,threshold+.498+k*.46,1.574,.012,.026,brass)
  }
  f.box(0,.004,threshold+.498,1.538,.008,.919,'#79573a')
  for(let i=0;i<44;i++)f.box(0,.008,threshold+.056+.02*i,1.498,.008,.012,'#986f4b')
  f.box(0,.008,threshold,1.612,.016,.062,brass)
}

function dado(f,w,paint=oak,height=.928){
  const n=Math.round(w/.643)
  for(let j=0;j<n;j++)panel(face(f,(j+.5-n/2)*w/n,.031),{width:w/n,height,colour:paint})
  f.box(0,.064,.045,w,.128,.093,paint)
  course(f,walnut,[[-w/2,height,0],[w/2,height,0]],rail)
}

function trim(f,w,h){
  course(f,ivory,[[-w/2,h-.223,0],[w/2,h-.223,0]],
    profile(-.004,0).projection(.051).fillet(.022).astragal(.012).cavetto(.109,.126)
      .fillet(.023).projection(.036).fillet(.036).points)
  f.box(0,h-.401,.026,w,.035,.052,oak)
}

// The architrave ends both runs of wainscot, including the skirting
// and chair rail. Set out complete panels separately on each return.
function door(f,w,h,panelledWidth){
  const jamb=.122,edge=w/2+jamb,brass=material('brass','#c19352')
  const lower=.293*h,lock=.492*h
  for(const k of sides){
    if(panelledWidth){
      const run=panelledWidth/2-edge
      dado(face(f,k*(edge+run/2),0),run)
    }
    f.box(k*(w/2+jamb/2),h/2,.036,jamb,h,.123,oak)
    f.box(k*(w/2+.028),h/2,.101,.03,h,.023,oak)
    f.box(k*(edge-.064),.095,.054,.136,.19,.127,oak)
    // Hang from the two outer stiles. Both knobs face the meeting bead.
    for(const y of [.249,h/2,h-.249]){
      f.cyl(k*(w/2-.006),y,.081,.009,.009,.124,brass,10)
      for(const j of sides)f.ball(k*(w/2-.006),y+j*.063,.081,.012,.012,.012,brass)
    }
    for(const j of sides)for(const [y,a] of [[0,lower],[lower,lock-lower],[lock,h-lock]]){
      panel(placed(f,k*w/4+j*w/8,.012,0,y),{width:w/4,height:a,style:y===lock?'linenfold':'fielded'})
    }
    const x=k*.073
    f.box(x,lock-.117,.091,.096,.222,.028,brass)
    f.cyl(x,lock-.077,.128,.022,.022,.058,brass,12,0,pi/2)
    f.ball(x,lock-.077,.162,.046,.046,.052,brass)
    f.ball(x,lock-.163,.106,.009,.011,.004,'#231b17')
    f.box(x,lock-.176,.106,.012,.022,.005,'#231b17')
  }
  f.box(0,h/2,.056,.024,h,.061,oak)
  f.box(0,h+.081,.039,w+.328,.162,.132,oak)
  course(f,walnut,[[-w/2-.199,h+.194,0],[w/2+.199,h+.194,0]],rail)
}

// Carry the two different triple sashes right through the inner skin.
// The inside sill projects past the box so the draw cord can pass it.
function streetWindows(p,row,x,w){
  const f=face(p,x,0)
  const cuts=row.map(([u,a])=>({left:u-a/2,right:u+a/2,bottom:1.171,head:3.19}))
  panels(w,floor,3.59,cuts,(u,y,a,h)=>f.box(u,y,-.269,a,h,.218,paper))
  for(const [u,a,n] of row){
    f.box(u,1.158,-.331,a+.134,.038,.337,oak)
    for(let i=0;i<=n;i++)f.box(u+(i/n-.5)*a,2.18,-.272,i===0||i===n?.203:.249,2.018,.224,cream)
    for(const v of [1.212,3.13])f.box(u,v,-.268,a,.10,.222,cream)
    halfCurtain(f,u,1.184,a-.105,.636)
  }
  f.obstacle(0,-.189,w,.378)
}

function eastRooms(f){
  const x=(partition-centre)/2,w=partition+centre
  const depth=-divide-.48,mid=divide+.10+depth/2
  const far=(divide-.1+rear)/2,d=divide-.1-rear
  plasterCeiling(face(f,x,mid),{width:w,depth,y:coffeeTop,rose:.924})
  plasterCeiling(face(f,x,far),{width:w,depth:d,y:4.474,rose:.877})
  const pair=1.618,head=2.486,frontEdge=divide-.1
  const endWall=face(f,-centre+.158,far,pi/2),coffeeWall=face(f,-centre+.158,mid,pi/2)
  panels(d,0,4.5,[{left:-pair/2,right:pair/2,bottom:0,head}],
    (x,y,w,h)=>endWall.box(x,y,-.079,w,h,.158,paper))
  f.box(-centre+.079,2.25,(-.16+frontEdge)/2,.158,4.5,-.16-frontEdge,paper)
  f.obstacle(-centre+.079,(rear-.16)/2,.158,-rear-.16)
  f.box(partition+.037,coffeeTop/2,(-.16-recess)/2,.074,coffeeTop,recess-.16,paper)
  f.obstacle(partition+.037,(-.16-recess)/2,.074,recess-.16)
  const opening=-5.918
  // Two doors from the stair hall. The intervening pier carries the
  // end of the partition and lets one see the second room through it.
  for(const [mid,z0,z1,h] of [[opening,divide,-recess,coffeeTop],[-8.979,rear,divide,4.474]]){
    const w=1.91,r=w/2+.302
    arch(face(f,east,mid,pi/2),w,h,2.103,.677,east-partition,ivory,reliefColour(paper))
    for(const [a,b] of [[z0,mid-r],[mid+r,z1]]){
      f.box((east+partition)/2,h/2,(a+b)/2,east-partition,h,b-a,paper)
      f.box(east,h/2,(a+b)/2,.008,h,b-a,cream)
      f.obstacle((east+partition)/2,(a+b)/2,east-partition,b-a)
    }
    f.box((east+partition)/2,(h+5.57)/2,(z0+z1)/2,east-partition,5.57-h,z1-z0,cream)
  }
  arch(face(f,x,divide+.1),2.18,coffeeTop,2.043,.712,.2,reliefColour(paper))
  for(const k of sides){
    const span=w/2-1.392,u=x+k*(1.392+span/2)
    f.box(u,coffeeTop/2,divide,span,coffeeTop,.2,paper)
    f.obstacle(u,divide,span,.2)
    dado(face(f,u,divide+.1),span)
    dado(face(f,u,divide-.1,pi),span)
    picture(f,u,1.852,divide+.106,k+1,1.18,2.565)
  }
  f.box(x,(coffeeTop+4.48)/2,divide,w,4.48-coffeeTop,.2,cream)
  dado(coffeeWall,depth)
  door(endWall,pair,head,d)
  trim(coffeeWall,depth,coffeeTop)
  trim(endWall,d,4.474)
  trim(face(f,partition,mid,-pi/2),depth,coffeeTop)
  trim(face(f,partition,far,-pi/2),d,4.474)
  trim(face(f,x,-.378,pi),w,coffeeTop)
  trim(face(f,x,divide+.10),w,coffeeTop)
  trim(face(f,x,divide-.10,pi),w,4.474)
  trim(face(f,x,rear),w,4.474)
  dado(face(f,x,rear),w)
  picture(f,x,2.317,rear+.014,3,1.769,3.96)
  coffeeRoom(f,x,mid,coffeeTop)
  drawingRoom(f,x,far,4.474)
}

// A skirting follows the steps, a continuous dado follows the rake.
// Set out the stencil from the picture rail, losing the bottom repeats
// to the sloping moulding instead of tilting the pattern with the stairs.
function stairWall(f,length,rise,count,railY){
  const a=-width,b=length+width,base=reliefColour('#536458','paint')
  const corners=[[a,0],[0,0],[length,rise],[b,rise]]
  const pen=mouldings(f)
  for(let i=1;i<corners.length;i++){
    const [x,y]=corners[i-1],[u,v]=corners[i]
    pen(base,[x,y-.01,.006],[x,y+.997,.006],[u,v+.997,.006],[u,v-.01,.006])
  }
  for(let i=0;i<count;i++){
    const x=(i+.5)*length/count,y=(i+1)*rise/count
    f.box(x,y+.083,.033,length/count,.166,.062,oak)
  }
  for(const h of [.969,1.048])course(f,h<1?walnut:pale,corners.map(([x,y])=>[x,y+h,.009]),
    h<1?rail:[[0,0],[.024,0],[.024,.014],[0,.014]])
  course(f,walnut,[[a,railY,0],[b,railY,0]],rail)
  const sprigs=[]
  for(let i=1;i<25;i++){
    const x=a+(b-a)*i/25
    for(let j=0;railY-.23-j*.427>1.29+Math.min(1,Math.max(0,x/length))*rise;j++){
      sprigs.push({x,y:railY-.23-j*.427,z:.008})
    }
  }
  repeatRelief(f,sprigs,g=>{
    const pen=mouldings(g),stem=reliefColour('#bb9970'),heart=reliefColour('#a76c47')
    for(const k of sides){
      pen(stem,[0,-.094,0],[k*.04,-.057,0],[k*.078,.016,0],[k*.025,-.015,0])
      pen(stem,[0,-.061,0],[k*.014,.012,0],[0,.039,0])
    }
    pen(heart,[0,.031,0],[.031,.063,0],[0,.107,0],[-.031,.063,0])
  })
  for(const [i,x] of [-1.044,1.013,3.113,5.29].entries()){
    const y=Math.min(railY-.914,2.516+rise*Math.min(1,Math.max(0,x/length)))
    picture(f,x,y,.029,i,1.418,railY)
  }
}

// Return the back of the stair wall round all three cuts. In particular
// the long light must survive both floors, with no band across its glass.
function stairHall(p,f){
  const well=west-east,axis=(east+west)/2,len=street-rear,mid=(street+rear)/2
  const height=lower-floor,firstY=first-floor
  f.box(axis,height-.071,mid,well,.142,len,cream)
  f.box(axis,height/2,(rear-back+.16)/2,well,height,back+rear-.16,cream)
  f.obstacle(axis,rear-.12,well,.24)
  const opening=guestPassage.centre,span=guestPassage.width+.604
  panels(len,5.49,height,[{left:opening-mid-span/2,right:opening-mid+span/2,
    bottom:firstY,head:second-floor}],(z,y,d,h)=>f.box(east-.08,y,mid+z,.16,h,d,cream))
  arch(placed(p,east,opening,pi/2,first),guestPassage.width,second-first,2.116,.662,.16,ivory,ivory,[])
  f.box(west+.096,height/2,mid,.192,height,len,cream)
  f.obstacle(west+.096,mid,.192,len)
  const cuts=[[0,2.26,floor,4.52],[2.668,.459,6.827,9.192],[3.479,.459,6.827,9.192],
    [5.091,1.134,6.657,13.339]].map(([x,w,b,t])=>({left:x-w/2-axis,right:x+w/2-axis,bottom:b,head:t}))
  panels(well,floor,lower,cuts,(x,y,w,h)=>p.box(x+axis,y,(street-recess-.16)/2,w,h,-street-recess-.16,cream))
  for(const {left,right,bottom,head} of cuts.slice(1)){
    const x=axis+(left+right)/2,w=right-left
    p.box(x,bottom-.052,street-.005,w+.21,.104,.306,'#e1cdaf')
    const spring=w<.5?8.57:head-1.07*w
    const path=[[-w/2,bottom],...archPath(0,spring,w/2,head-spring,true,22),[w/2,bottom]]
    const draw=mouldings(face(p,x,street-.004,pi))
    section(path,[[.026,-.188],[.026,-.018],[.013,.003],[.002,.025],[.004,.044],
      [.019,.05],[.034,.041],[.067,.041],[.083,.018],[.094,0]],(...v)=>draw(pale,...v))
  }
  // The second-floor lining crosses the porch, the collision stops at its jambs.
  for(const k of sides){
    const edge=k>0?lobby:-east
    f.obstacle(k*(edge+1.13)/2,-2.827,edge-1.13,.35)
  }
  for(const h of [firstY,second-floor]){
    for(const k of sides){
      const wall=face(f,k>0?west:east,mid,-k*pi/2)
      trim(placed(wall,0,0,0,h),len,k>0?3.14:3.361)
      if(h>firstY)door(placed(wall,0,.004,0,h),1.49,2.452)
      const far=placed(f,axis+k*2.24,rear,0,h)
      if(h>firstY)picture(far,0,1.656,.012,k+1,1.331,2.81)
    }
  }
  const gallery=placed(p,east,street,pi/2,first)
  const run=street-opening-span/2
  dado(face(gallery,run/2,0),run)
  dado(face(gallery,len-(len-run-span)/2,0),len-run-span)
  picture(gallery,1.025,1.837,.011,1,1.286,2.96)
  picture(gallery,3.321,1.874,.011,3,1.611,2.96)
  dado(placed(p,(lobby+east)/2,street,pi,first),lobby-east)
  pendant(gallery,1.042,1.003,second-first-.226,2.545,3)
  stairWall(face(f,foot,rear),turn-foot,14*stair.rise,14,5.324)
  stairWall(placed(f,foot,rear,0,firstY),turn-foot,9*(second-first)/25,9,4.848)
  stairWall(placed(f,west,south,-pi/2,14*stair.rise),north-south,14*stair.rise,14,5.107)
  // Bring the porter enclosure up to the soffit of the second flight.
  // Leave the bottom flight exposed on its open side.
  const bay=1.965
  f.box((west+bay)/2,1.884,(north+street)/2,west-bay,3.768,width,cream)
  f.box((bay+lobby)/2,1.884,north+.16,bay-lobby,3.768,.32,cream)
  const porters=face(f,(lobby+turn)/2,north,pi)
  dado(porters,turn-lobby)
  picture(porters,0,2.016,.015,0,1.484,3.088)
  trim(porters,turn-lobby,3.768)
  f.box(turn+.281,1.079,(north+south)/2,.562,2.158,north-south,cream)
  f.obstacle((west+lobby)/2,street+.089,west-lobby,.18)
  const lining=carving(f,{x:foot,z:south-.083,colour:oak})
  lining.slab([[0,0],[turn-foot,0],[turn-foot,14*stair.rise-.15],[0,.016]],0,.067,.007)
  grandStair(f)
  reception(face(f,turn,(north+south)/2,-pi/2))
  pendant(f,1.027,-7.15,height-.142,4.041,6)
  pendant(f,5.106,-10.399,firstY+9*(second-first)/25-.226,14*stair.rise+2.515,3)
  pendant(f,5.106,-4.008,firstY+18*(second-first)/25-.226,28*stair.rise+2.476,3)
}

export function publicRooms(p,eastWindows){
  const f=placed(p,0,0,0,floor)
  const left=-centre,right=centre,wall=(a,b,front,end,base,top,c)=>
    p.box((a+b)/2,(base+top)/2,(front+end)/2,b-a,top-base,front-end,c)
  // The solid upper parts stop on the outside of the well. The floor
  // is continuous across both arches and the neck behind the porch.
  wall(left,right,-recess,-back,-.77,floor,material('floorboard','#976747'))
  wall(left,-porch/2,-.16,-recess,-.77,floor,material('floorboard','#976747'))
  wall(left,east,-recess-.16,divide,floor+coffeeTop+.04,first,cream)
  wall(left,east,divide,-back+.16,floor+4.514,first,cream)
  wall(left,east,-recess-.16,-back+.16,second-.226,lower,cream)
  guestRooms(placed(p,0,0,0,first))
  wall(west,right,-recess-.16,-back+.16,floor,lower,cream)
  p.obstacle((west+right)/2,-(back+recess)/2,right-west,back-recess)
  p.obstacle((left+east)/2,(rear-back)/2,east-left,rear+back)
  f.box((left+east)/2,2.25,rear-.085,east-left,4.5,.17,cream)
  p.box(-porch/2+.071,1.931,-1.4,.142,3.86,2.8,cream)
  streetWindows(p,eastWindows,-(centre+porch/2)/2,centre-porch/2)
  stairHall(p,f)
  vault(f)
  eastRooms(f)
}
