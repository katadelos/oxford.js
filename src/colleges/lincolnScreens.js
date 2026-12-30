import {placed,retain} from '../core/placement.js'
import {costs} from '../core/inspection.js'
import {material,reliefColour} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {historicDoor} from '../architecture/craft/historicDoor.js'
import {archPath} from '../architecture/profiles.js'
import {face,pi,sides,groundLevel} from '../architecture/range.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {roundel,cuspedHead} from '../architecture/gothic/tracery.js'
import {revolve,loft,samples,sweep,stations} from '../architecture/geometry/surfaces.js'
import {arc,sample} from '../architecture/geometry/sketch.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {panel} from '../architecture/craft/oak.js'
import {stone,trim,hood,dress} from './lincolnLights.js'

const pale=reliefColour(trim),ash=reliefColour(stone),lining=reliefColour('#ae9775','ashlar')
const oak=material('wood','#67422e'),dark=material('wood','#38251c')
const iron=material('iron','#413a33'),latch=material('brass','#967042')

// RCHME, Lincoln, East and North Ranges. Two-centred hall entrances,
// shafts on the yard side only. The stair and buttery heads turn on
// four centres. Radii, mouldings and the depth of the porch inferred.
function fourCentred(r,s,h){
  const a=.87,rho=.39*r,c=Math.cos(a),v=Math.sin(a)
  const first=arc([rho-r,s],rho,pi,-a)
  const [x,y]=first.b,dy=s+h-y,R=(x*x+dy*dy)/(-2*(x*c+dy*v))
  const crown=arc([x+c*R,y-v*R],R,pi-a,Math.atan2(dy+v*R,-x-c*R)-pi+a)
  const half=sample([first,crown],.0007)
  return [...half,...half.slice(0,-1).reverse().map(([u,t])=>[-u,t])]
}

const ogee=profile(0,-.072,.00045).fillet(.068).line(.032,.032).projection(.023)
  .cavetto(.036,.032).projection(.009).fillet(-.005).projection(.004).fillet(.005)
  .torus(.028,.059).projection(.017).line(.025,-.027).ovolo(.033,.025)
  .projection(.019).fillet(.018).projection(.017).weather(.002,-.188).points
const lip=[[.232,-.012],[.232,.09],[.247,.11],[.271,.124],[.278,.151],
  [.274,.157],[.274,.164],[.293,.164],[.339,.027],[.339,-.014]]

// Cut a 3 mm bed between bevels. Keep a full voussoir over the
// crown. The number of stones and joint section are inferred.
function soffit(head){
  const path=stations(head.map(([x,y])=>[x,y,0]))
  const line=[]
  let i=0
  for(let j=1;j<13;j++){
    const at=path.length*j/13
    while(path.distances[i]<at-.004)line.push(head[i++])
    for(const [delta,cut] of [[-.004,0],[-.0015,.003],[.0015,.003],[.004,0]]){
      const {point:[x,y],tangent:[dx,dy]}=path.at(at+delta)
      line.push([x-dy*cut,y+dx*cut])
    }
    while(path.distances[i]<=at+.004)i++
  }
  return [...line,...head.slice(i)]
}

// The same intrados supplies the face, back, soffit and the beds
// between stones. Return the last order through the reveal.
function arch(g,head,top,depth,shaft=false){
  const draw=mouldings(g,850),trace=stoneTrace(draw)
  const [left,spring]=head[0],r=-left
  const path=[[left,-.64],...head,[r,-.64]]
  for(const z of [0,-depth]){
    const middle=(head.length-1)/2
    for(const k of sides){
      const half=k<0?head.slice(0,middle+1):head.slice(middle).reverse()
      trace.plane(ash,z,[[k*r,top],...half])
    }
  }
  const beds=[[left,-.64],...soffit(head),[r,-.64]]
  loft(g,lining,[ogee[0][1],-depth].map(z=>beds.map(([x,y])=>[x,y,z])),{closed:false,smooth:false})
  dress(g,path,ogee,ash)
  dress(g,head,lip)
  for(const k of sides){
    const x=k*(r+.278)
    course(g,pale,[[x-.084,spring-.089,0],[x+.084,spring-.089,0]],
      [[-.014,0],[.094,0],[.137,.034],[.171,.044],[.171,.083],[.159,.1],[-.014,.1]])
    if(!shaft)continue
    revolve(g,ash,[[0,.117],[.277,.117],[.316,.138],[.368,.138],[.386,.112],[.39,.112],
      [.394,.118],[.41,.118],[.427,.092],[.463,.069],[spring-.188,.069],
      [spring-.172,.086],[spring-.158,.086],[spring-.15,.074],[spring-.111,.113],
      [spring-.085,.132],[spring-.036,.132],[spring-.017,.111]],{x:k*(r+.141),z:.112,
      steps:20,caps:true,creases:[1,2,3,4,6,7,9,10,12,13,15,16]})
  }
}

function handle(f,x,y,z){
  f.box(x,y,z,.088,.116,.011,iron)
  for(const k of sides)for(const h of sides)f.ball(x+k*.031,y+h*.044,z+.009,.005,.005,.005,latch)
  f.cyl(x,y,z+.024,.016,.019,.042,iron,12,0,pi/2)
  const ring=samples(22,t=>[x+.052*Math.sin(t*2*pi),y-.047+.053*Math.cos(t*2*pi),z+.043],true)
  sweep(f,reliefColour(iron),ring,samples(8,t=>[.009*Math.sin(2*pi*t),.009*Math.cos(2*pi*t)],true),
    {loop:true,closed:true,smooth:true,up:[0,0,1],range:185})
}

// A shut timber leaf behind a cut stone head. The rebate conceals
// the straight upper rail from outside. POX0203844 supplies a local
// parallel for the quatrefoils in the Lodgings spandrels.
export function entrance(f,id,x,width,top,{depth=.153,stair=false,carved=false,boards=false}={}){
  if(costs)f=costs.part(f,id)
  const sill=groundLevel(f,x)+.09,r=width/2,spring=top-.615*r
  f.aperture({x,width,base:sill,top})
  f.part(id,{x,width,y:(top+sill)/2,height:top-sill,kind:'entrance',z:-depth,depth,
    courseContour:[[-r-.231,sill],[-r-.231,top],[r+.231,top],[r+.231,sill]]})
  const g=retain(face(f,x,0),id),head=fourCentred(r,spring,top-spring)
  const draw=mouldings(g,640),trace=stoneTrace(draw)
  const path=[[-r,sill],...head,[r,sill]]
  const archTop=top+.232
  trace.plane(ash,.003,[[-r-.234,sill],[-r-.234,archTop],[r+.234,archTop],[r+.234,sill],...path.slice().reverse()])
  loft(g,lining,[ogee[0][1],-depth].map(z=>path.map(([a,b])=>[a,b,z])),{closed:false,smooth:false})
  dress(g,path,ogee,ash)
  if(stair){
    dress(g,head,lip)
    // Two bands of sunken trefoils around the rear arch, continued
    // across the crown. Lay the panels in the local soffit plane.
    const arch=stations(head.map(([a,b])=>[a,b,0]))
    const knots=samples(14,t=>arch.at(t*arch.length).point)
    for(const z of [-.44,-.801]){
      dress(g,head,[[-.01,z+.168],[-.019,z+.155],[-.019,z+.141],[-.002,z+.127]],ash)
      for(let i=1;i<knots.length;i++){
        const [a,b]=knots[i-1],[u,v]=knots[i]
        const w=Math.hypot(u-a,v-b),cx=(a+u)/2,cy=(b+v)/2
        const along=(u-a)/w,rise=(v-b)/w
        const hole=[[-.32*w,-.12],...cuspedHead(0,.03,.32*w,.084),[.32*w,-.12]]
        const plane=stoneTrace((paint,...p)=>draw(paint,...p.map(([s,t,d])=>
          [cx+along*s+rise*d,cy+rise*s-along*d,z+t])))
        const rim=[[-w/2,-.164],[-w/2,.164],[w/2,.164],[w/2,-.164]]
        plane.plane(ash,.023,rim,[hole])
        plane.bevel(pale,hole,.023,insetContour(hole,.012),.002)
      }
    }
  }else hood(g,r+.217,archTop,.478)
  if(carved)for(const k of sides){
    const a=k*(r-.041),y=top+.026
    const foil=roundel(a,y,.139,4),rim=roundel(a,y,.164)
    trace.plane(pale,.069,rim,[foil])
    trace.bevel(ash,rim,.069,rim,.007)
    trace.bevel(lining,foil,.069,insetContour(foil,.017),.009)
  }
  const leaf=placed(g,0,-depth,0,sill),h=top-sill
  leaf.box(0,h/2,-.014,width,h,.026,dark)
  if(boards){
    const n=Math.round(width/.136),w=width/n
    for(let i=0;i<n;i++)leaf.box((i+.5-n/2)*w,h/2,.018,w-.006,h,.04,oak)
    for(const y of [.391,h-.669]){
      leaf.box(-width*.156,y,.048,width*.65,.043,.02,iron)
      for(let j=0;j<4;j++)leaf.ball(-r+.057+.144*j,y,.063,.009,.009,.009,iron)
    }
  }else{
    const n=stair?4:2
    for(let i=0;i<n;i++)for(const [y,t] of [[0,.415],[.415,.986],[.986,h]]){
      panel(placed(leaf,(i+.5-n/2)*width/n,0,0,y),{width:width/n-.004,height:t-y,colour:oak})
    }
  }
  handle(leaf,stair?-.092:r-.123,1.059,.049)
  course(g,pale,[[-r-.101,sill,0],[r+.101,sill,0]],
    [[-depth,-.286],[.23,-.286],[.23,-.044],[.216,-.023],[.203,-.017],[0,0],[-depth,0]])
}

// RCHME describes a five-bay panelled screen with two doors and
// pilasters facing the buttery. POX0104424 looks into the open western
// arch. Keep the panelled work back from the entire walking line.
function screen(f){
  const bay=1.566
  for(let i=-2;i<=2;i++){
    const x=i*bay,door=Math.abs(i)===1
    if(door){
      historicDoor(f,{id:'hall-door-'+i,x,width:1.134,height:2.214,sill:.089,
        trim:oak,paint:'#573624',kind:'panelled',head:'square',hardware:'brass',projection:.072})
    }
    for(const k of sides){
      const u=door?.709:.388,w=door?.137:.758
      for(const [y,h] of [[.052,.734],[.811,1.541]])
        panel(placed(f,x+k*u,.038,0,y),{width:w,height:h,colour:oak})
      panel(placed(f,x+k*.388,.036,0,2.412),{width:.758,height:.496,colour:oak})
    }
    if(!i)for(const k of sides){
      const u=k*.665
      f.box(u,1.51,.123,.184,2.812,.196,oak)
      for(const j of [-2,-1,0,1,2])f.cyl(u+j*.031,1.57,.222,.011,.011,2.224,dark,8)
      for(const [y,w,h] of [[.237,.25,.343],[.444,.278,.071],[2.726,.232,.086],[2.82,.308,.102]])
        f.box(u,y,.147,w,h,.26,oak)
    }
  }
  for(const y of [.081,2.34,2.929])course(f,reliefColour(oak),[[-3.919,y,0],[3.919,y,0]],
    profile(-.032,0).projection(.148).fillet(.019).ovolo(.034,.036).fillet(.009).projection(.018).fillet(.015).points)
  const rake=samples(26,t=>[(t-.5)*1.944,3.025+.293*Math.sin(t*pi),.111])
  course(f,reliefColour(oak),rake,[[-.04,0],[.16,0],[.16,.029],[.191,.061],[.191,.09],[-.04,.09]],{up:[0,0,1]})
}

export function screens(f,back,x,depth){
  const g=face(f,x,0),spring=2.16,top=3.44,head=archPath(0,spring,1.33,top-spring,true,27)
  for(const [side,id,u] of [[f,'screens',x],[back,'exit',-x]]){
    side.aperture({x:u,width:2.66,top,part:id})
    side.part(id,{kind:'passage',x:u,y:top/2,z:-depth/2,width:2.66,height:top,depth,spring,
      courseContour:[[-1.57,-1],[-1.57,spring],[0,3.817],[1.57,spring],[1.57,-1]]})
    const frame=face(costs?costs.part(side,id):side,u,0)
    arch(frame,head,top,.88,side===back)
    for(const k of sides)frame.box(k*1.465,1.22,-.52,.25,4.44,.72,stone)
  }
  for(const k of sides){
    const side=f.elevation(k>0?'screen':'buttery',face(g,k*1.43,-depth/2,-k*pi/2),
      {width:depth-1.76,base:-1,top,wall:k>0?dark:stone,skin:true})
    if(k>0)screen(side)
    else{
      for(const i of sides)entrance(side,'buttery-'+i,i*1.694,1.23,2.437,{boards:i===1})
      side.moulding({y:.374,colour:stone,profile:[[-.01,-.49],[.087,-.49],[.087,-.04],[.112,0],[.112,.041],[0,.086]]})
    }
  }
  const ceiling=retain(g,'screen-ceiling')
  ceiling.box(0,3.42,-depth/2,2.866,.04,depth-1.76,dark)
  for(let i=0;i<18;i++)ceiling.box(0,3.39,-1.098-i*.435,2.86,.023,.431,oak)
  for(let i=0;i<=4;i++){
    const z=-.955-i*(depth-1.91)/4
    ceiling.box(0,3.312,z,2.86,.139,.149,oak)
    for(const k of sides)ceiling.beam(k*1.386,2.938,z,k*1.02,3.288,z,.086,oak)
  }
}
