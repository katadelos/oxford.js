import {material,reliefColour} from '../materials.js'
import {placed} from '../../core/placement.js'
import {face,sides,pi} from '../range.js'
import {sweep,loft,samples,revolve} from '../geometry/surfaces.js'
import {profile,course} from '../geometry/moulding.js'
import {archPath} from '../profiles.js'
import {stoneTrace,insetContour} from '../stoneTrace.js'
import {mouldings} from '../nearby.js'
import {brace,pendant} from './timber.js'
import {hinge} from './wrought.js'

const oak=material('wood','#694631'),heart=material('wood','#855234')
const shadow=material('wood','#462e23'),edge=material('wood','#a37249')
const oil=c=>({ornament:c.tint??c,...(c.role?c:material('wood',c))})
const honey=reliefColour(edge,'wood'),walnut=reliefColour(shadow,'wood')

// A panel occupies local 0..height. The stiles stand in front of the
// board and meet the rail mouldings on a common rectangular mitre.
export function panel(f,{width=.794,height=1.24,style='fielded',colour=oak,folds=4}={}){
  const rail=Math.min(.071,width*.136,height*.142),r=width/2-rail,b=rail,t=height-rail
  const d=Math.min(.042,rail*.71)
  const frame=(a,z)=>[[-r+a,b+a,z],[-r+a,t-a,z],[r-a,t-a,z],[r-a,b+a,z]]
  f.box(0,height/2,-.014,width,height,.042,oil(colour))
  sweep(f,honey,frame(0,.019),[[0,-.012],[0,d],[-d*.27,d*1.31],[-d*.62,d*.9],[-d,d*.89],[-d,0]],
    {up:[0,0,1],loop:true,closed:true,range:120})
  if(style==='linenfold'){
    // Each leaf rolls out of the board. Pull the centre of the return
    // inward at the head and foot to expose a second, folded lip.
    for(let i=0;i<folds;i++){
      const c=(i+.5-folds/2)*2*r/folds,a=r/folds
      const rows=samples(8,v=>samples(14,u=>{
        const s=u*2-1,lobe=Math.sin(pi*u)**2,end=Math.abs(2*v-1)**6
        return [c+s*a*(.93-end*lobe*.17),b+.007+(t-b-.014)*v+(1-2*v)*lobe*end*a*.62,
          .009+d*(.78*lobe+.46*Math.sin(2*pi*u)**2+.46*end*lobe)]
      }))
      loft(f,reliefColour(heart,'wood'),rows,{closed:false,range:120})
      for(const line of [rows[0],rows.at(-1)])loft(f,honey,
        [line,line.map(([x,y])=>[x,y,.006])],{closed:false,range:120})
    }
  }else{
    const sections=style==='raised'?[[0,.009],[d,.009],[1.16*d,.032],[1.61*d,.042]]:
      [[0,.008],[.43*d,.008],[1.75*d,.041],[1.92*d,.037]]
    loft(f,reliefColour(heart,'wood'),sections.map(([a,z])=>frame(a,z)),{smooth:false,caps:true,range:185})
  }
}

// An ogee-ended lancet and quatrefoil over each light, with actual
// pierced spandrels. Measurements apply to the complete screen panel.
export function screen(f,{width=3.24,height=2.36,count=6,colour=oak}={}){
  const w=width/count,r=w*.409,b=height*.389,s=height-.591
  const {plane,bevel}=stoneTrace(mouldings(f,185)),holes=[]
  const border=[[-width/2,b],[-width/2,height],[width/2,height],[width/2,b]]
  for(let i=0;i<count;i++){
    const x=w*(i+.5-count/2)
    panel(face(f,x,0),{width:w,height:b,style:'linenfold',folds:3,colour})
    const half=k=>[[1,0],[.97,.22],[.761,.41],[.568,.39],[.68,.536],[.57,.72],[.269,.89]]
      .map(([u,v])=>[x+u*r*k,s+v*.274])
    holes.push([[x-r,b+.062],...half(-1),[x,s+.274],...half(1).reverse(),[x+r,b+.062]])
    holes.push(samples(20,t=>{
      const a=2*pi*t,d=Math.min(r*.586,.113)*(.81+.19*Math.cos(4*a))
      return [x+d*Math.cos(a),height-.163+d*Math.sin(a)]
    },true))
    for(const k of sides)holes.push([[x+k*r*.74,s+.217],[x+k*r*.972,s+.131],[x+k*r*.972,s+.33]])
  }
  const wood=reliefColour(colour,'wood')
  for(const z of [.034,-.046])plane(wood,z,border,holes)
  bevel(wood,border,.034,border,-.046)
  for(const cut of holes){
    const inner=insetContour(cut,.015)
    bevel(honey,cut,.034,inner,.012)
    bevel(walnut,inner,.012,cut,-.046)
  }
  for(const y of [b,height-.042])course(f,honey,[[-width/2,y,0],[width/2,y,0]],
    profile(-.051,0).projection(.118).ovolo(.023,.026).fillet(.021).points,{range:185})
}

export function oakDoor(f,{width=1.235,height=2.215,colour=oak,yaw=0}={}){
  const jamb=face(f,-width/2,0,yaw),g=face(jamb,width/2,0)
  const lower=height*.293,rail=height*.492
  for(const k of sides)for(const [y,h] of [[0,lower],[lower,rail-lower],[rail,height-rail]]){
    panel(placed(g,k*width/4,0,0,y),{width:width/2,height:h,style:y===rail?'linenfold':'fielded',colour})
  }
  for(const y of [.22,height-.249])hinge(placed(jamb,.023,.074,0,y-.184),{length:width*.528})
  g.box(width/2-.075,rail-.1,.086,.11,.216,.038,oil(shadow))
  g.ball(width/2-.075,rail-.072,.155,.054,.054,.067,oil(material('brass','#af8652')))
}

// Raked pew back, seat, shaped end standards and a book ledge.
export function pew(f,{width=2.19,depth=.592,colour=oak,high=false}={}){
  const r=width/2,h=high?1.312:.993
  const wood=reliefColour(colour,'wood')
  f.box(0,.445,depth*.476,width,.068,depth*.92,colour)
  f.box(0,.248,depth*.616,width,.339,.079,colour)
  f.box(0,(h+.31)/2,.062,width,h-.31,.058,colour,0,0,-.14)
  f.box(0,.831,0,width,.061,.236,colour)
  for(const k of sides){
    const x=k*(r-.046),g=face(f,x,0,pi/2)
    const path=[[0,0],[0,h],[-.26*depth,h],[-.334*depth,h-.161],[-.446*depth,.744],
      [-.899*depth,.69],[-depth,.622],[-.902*depth,.465],[-.902*depth,0]]
    loft(g,wood,[-.048,.048].map(z=>path.map(([a,b])=>[a,b,z])),{smooth:false,caps:true,range:185})
    revolve(f,wood,[[h-.076,.08],[h,.094],[h+.066,.044],[h+.124,.084],[h+.191,.011]],
      {x,z:.081,steps:8,caps:true,range:185})
    f.box(x,.729,depth*.59,.136,.062,.73*depth,colour)
  }
}

export function stall(f,{width=2.08,height=2.402,seats=2,colour=oak}={}){
  const w=width/seats
  for(let i=0;i<seats;i++){
    const g=face(f,(i+.5-seats/2)*w,0)
    pew(g,{width:w-.015,depth:.698,high:true,colour})
    panel(placed(g,0,-.086,0,1.182),{width:w,height:height-1.182,style:'linenfold',folds:6,colour})
    const path=archPath(0,height-.417,w*.42,.336,true,8).map(([x,y])=>[x,y,.521])
    sweep(g,honey,path,[[-.049,-.06],[.049,-.06],[.049,.063],[-.049,.063]],{up:[0,0,1],closed:true,caps:true})
    for(const k of sides){
      const x=k*w*.421
      brace(g,[x,1.649,0],[x,height-.354,.093],[x,height-.377,.53],{width:.087,depth:.078,colour})
      pendant(g,x,height-.394,.521,{radius:.065,length:.242})
      g.box(x,1.394,0,.095,1.815,.136,colour)
    }
  }
  f.box(0,height-.037,.243,width+.081,.108,.738,colour)
}

export function shelves(f,{width=2.217,height=2.363,depth=.377,tiers=6,colour=oak}={}){
  const r=width/2
  f.box(0,height/2,0,width,height,.04,shadow)
  for(const k of [-1,0,1])f.box(k*(r-.037),height/2,depth/2,.074,height,depth,colour)
  for(let j=0;j<=tiers;j++){
    const y=.086+j*(height-.173)/tiers
    f.box(0,y,depth/2,width,.046,depth,heart)
    course(f,honey,[[-r,y-.027,depth],[r,y-.027,depth]],profile().projection(.019).astragal(.027).points,{range:120})
  }
  course(f,reliefColour(colour,'wood'),[[-r,height-.12,0],[-r,height-.12,depth],[r,height-.12,depth],[r,height-.12,0]],
    profile().projection(.027).cymaRecta(.066,.074).fillet(.043).points,{range:185})
}

// Rolled shop fascia console. The transverse volute stands clear of the
// ogee support and returns against mirrored side cheeks.
export function consoleBracket(f,{width=.43,height=.908,depth=.502,colour=oak}={}){
  const trace=[[0,0],[0,1],[1,1],[1,.829],[.893,.71],[.628,.642],[.52,.51],[.51,.368],[.373,.149],[.277,0]]
  loft(f,reliefColour(colour,'wood'),sides.map(k=>trace.map(([z,y])=>[k*width*.416,y*height,z*depth])),
    {smooth:false,caps:true,range:185})
  for(const k of sides){
    const path=samples(36,t=>{
      const a=t*2.5*pi,r=.014+.152*t
      return [k*width*.425,(.819+r*Math.sin(a))*height,(.652+r*Math.cos(a))*depth]
    })
    sweep(f,honey,path,[[-.014,-.026],[.014,-.026],[.014,.026],[-.014,.026]],
      {up:[1,0,0],closed:true,caps:true,range:120})
  }
  for(const y of [.047,.969])f.box(0,y*height,y*depth/2,width,.068,depth*(y+.23),colour)
  f.box(0,.089,depth*.174,width*.864,.088,depth*.372,edge)
}

export function joinery(f,{style,...options}){
  const emit={screen,door:oakDoor,stall,pew,shelves,console:consoleBracket}[style]
  if(!emit)throw Error('Unknown oak assembly')
  emit(f,options)
}
