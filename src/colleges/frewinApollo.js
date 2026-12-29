import {placed,retain} from '../core/placement.js'
import {material,reliefColour} from '../architecture/materials.js'
import {pi,sides} from '../architecture/range.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {loft,samples,sweep,revolve} from '../architecture/geometry/surfaces.js'
import {panel} from '../architecture/craft/oak.js'
import {column} from '../architecture/classical/orders.js'
import {flutedRespond} from '../architecture/classical/pilaster.js'
import {pediment,entablature} from '../architecture/classical/portico.js'
import {rosette} from '../architecture/ornament/relief.js'
import {roofPlanes,roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {mouldings} from '../architecture/nearby.js'
import {curtains} from './frewinRooms.js'

// E. G. Bruton, Apollo lodge. Jackson's Oxford Journal, 14 October
// 1865 (Oxford History, Frewin Court). An axial roof light, a vault
// interrupted only by its ribs and gas jets *above* the cornice. Keep
// clear of the sightline up from the court. Lantern shape, bay count,
// position of the dais and surviving furnishings in 1909 are inferred.
const level=4.593,centre=-4.42,half=3.963,seat=4.716,rise=7.925-seat
const plaster=material('paint','#f3dfbe'),gold=material('brass','#c0964f')
const bronze=material('brass','#82603b'),lead=material('lead','#666666'),slate=material('slate','#55575b')
const walnut=material('wood','#714024'),dark=material('wood','#462717'),velvet=material('paint','#933022')
const pale=material('paint','#e8c989'),deep=material('paint','#725137')
const lantern={a:1.31,b:.896}
const step=3.18

// The opening is cut through slate and barrel together. The sill of
// the light is level. Its lead cheeks go down as far as the weathering,
// the lining inside the same well follows the actual ellipse.
export function lodgeRoof(f,{width,depth,eaves,rise:h}){
  const {a,b}=lantern,ridge=eaves+h+.081,pitch=2*h/depth,run=depth+.818
  const cut=roofFootprint({width:2*a,depth:2*b,z:centre})
  roofPlanes(f,{wings:[{width:width+.835,depth:run,y:ridge-run*pitch/2,z:centre,rise:run*pitch/2,hip:[3.57,2.984]}],
    openings:[{plan:cut,upstand:.115,apron:.142}],thickness:.113,colour:slate})
  const g=placed(f,0,centre,0,0),p=retain(g,'lantern')
  const glass=glassFaces(g,1600),cover=mouldings(g,1600)
  const base=ridge+.233,top=base+.573,peak=top+.656
  const sky=reliefColour('#94adb3','paint'),shade=reliefColour('#667c81','paint')
  const rectangle=y=>[[-a,y,-b],[-a,y,b],[a,y,b],[a,y,-b]]
  for(const y of [base,top])course(g,lead,rectangle(y),
    profile(-.103,-.066).projection(.201).fillet(.063).weather(.069,.045).points,
    {loop:true,caps:false,range:1600})
  for(const k of sides){
    const w=k*a,z=k*b
    cover(lead,[-a,ridge-b*pitch,z],[a,ridge-b*pitch,z],[a,base,z],[-a,base,z])
    for(const j of sides)cover(lead,[w,ridge,0],[w,ridge-b*pitch,j*b],[w,base,j*b],[w,base,0])
    const insert=(...ps)=>glass(shade,...ps)
    insert([-a,base,z],[a,base,z],[a,top,z],[-a,top,z])
    insert([w,base,-b],[w,base,b],[w,top,b],[w,top,-b])
    glass(sky,[-a,top,z],[a,top,z],[a-.748,peak,0],[-a+.748,peak,0])
    glass(sky,[w,top,-b],[w,top,b],[w-.748*k,peak,0])
    for(let i=-3;i<=3;i++){
      const x=a*i/3
      p.box(x,(top+base)/2,z,.064,top-base,.059,lead)
      p.beam(x,top,z,(a-.748)*i/3,peak,0,i%3===0?.073:.045,lead)
    }
    for(let i=-1;i<=1;i++){
      const u=b*i/2
      p.box(w,(top+base)/2,u,.059,top-base,.064,lead)
      p.beam(w,top,u,w-.748*k,peak,0,.045,lead)
    }
    revolve(g,lead,[[peak-.081,.046],[peak+.023,.07],[peak+.067,.038],[peak+.169,.069],[peak+.236,.018]],
      {x:w-.748*k,steps:12,caps:true,range:1200})
  }
  p.box(0,peak,0,1.177,.103,.108,lead)
}

function vault(g){
  const {a,b}=lantern,cut=Math.acos(b/half),top=15.434-level
  const point=(x,t)=>[x,seat+rise*Math.sin(t),half*Math.cos(t)]
  const arc=(x,start,end)=>samples(26,t=>point(x,start+t*(end-start)))
  function ceiling(u,v,start,end){
    loft(g,plaster,[arc(u,start,end),arc(v,start,end)],{closed:false})
  }
  for(const k of sides){
    ceiling(k*7.929,k*a,0,pi)
    const lower=arc(k*a,cut,pi-cut)
    loft(g,plaster,[lower,lower.map(([x,y,z])=>[x,top,z])],{closed:false})
    const [x,y]=point(a,cut)
    g.box(0,(y+top)/2,k*(b-.043),2*x,top-y,.071,plaster)
    g.box(k*7.908,seat+rise/2,0,.057,rise,2*half,plaster)
  }
  ceiling(-a,a,0,cut)
  ceiling(-a,a,pi-cut,pi)
  course(g,pale,[[-a,7.817,-b],[-a,7.817,b],[a,7.817,b],[a,7.817,-b]],
    profile(-.074,-.098).projection(.166).ovolo(.069,.081).fillet(.059).points,{loop:true,caps:false})
  const section=[[-.013,-.141],[.052,-.141],[.054,-.109],[.098,-.092],[.131,-.084],
    [.131,.084],[.098,.092],[.054,.109],[.052,.141],[-.013,.141]]
  for(const x of [-7.73,-4.77,-1.59,1.59,4.77,7.73]){
    const path=arc(x,0,pi)
    sweep(g,pale,path,section,{up:[1,0,0],closed:true,caps:true,range:380})
    for(const k of sides){
      const p=placed(g,x,k*half,k>0?pi:0,0)
      p.box(0,.473,.121,.513,.939,.259,walnut)
      p.box(0,.992,.14,.561,.121,.29,pale)
      p.box(0,2.446,.093,.277,2.81,.226,plaster)
      flutedRespond(placed(p,0,0,0,3.853),{width:.31,depth:.249,height:.623,
        colour:'#d6b581',flutes:5,cable:0,frontOnly:true})
      course(p,pale,[[-.181,4.423,.046],[-.181,4.423,.213],[.181,4.423,.213],[.181,4.423,.046]],
        profile(-.029).projection(.076).cymaRecta(.106,.133).fillet(.097).points)
    }
  }
  for(const k of sides){
    const p=retain(placed(g,0,k*half,k>0?pi:0,0),'jets')
    entablature(p,{y:4.261,width:15.83,height:.432,depth:.183,colour:'#ddbd92',dentils:.166})
    p.cyl(0,4.717,.235,.022,.022,15.534,bronze,8,pi/2)
    for(let i=0;i<5;i++)for(let j=0;j<10;j++){
      const x=step*(i-2)+(j-4.5)*.253
      p.cyl(x,4.802,.235,.023,.018,.17,bronze,8)
      p.cyl(x,4.893,.235,.036,.026,.056,gold,8)
      p.ball(x,4.956,.235,.031,.064,.031,{gas:'#f7d397'})
    }
  }
}

function chair(g){
  // Deep crimson seat, walnut arm over a turned spindle and raised
  // upholstered panel. The shape of the individual pieces is inferred.
  const t=retain(g,'throne')
  t.box(0,.478,0,.974,.127,.878,walnut)
  t.box(0,.577,.027,.969,.122,.812,velvet)
  t.box(0,1.107,-.396,1.077,1.483,.114,walnut)
  t.box(0,1.195,-.31,.822,1.094,.107,velvet)
  for(const k of sides){
    const x=k*.473
    t.box(x,.911,0,.123,.092,.923,walnut)
    for(const z of [.327,-.342])revolve(g,walnut,
      [[0,.063],[.082,.08],[.157,.043],[.28,.059],[.34,.042],[.46,.073],[.55,.073],
        [.721,.038],[.818,.061],[.902,.054]],{x,z,steps:12,caps:true})
    for(let j=0;j<11;j++)t.ball(.392*k,.691+j*.096,-.247,.014,.014,.012,gold)
    t.cyl(x,1.364,-.379,.07,.074,.927,walnut,8)
    t.ball(x,1.866,-.379,.091,.135,.091,walnut)
  }
  pediment(g,{y:1.815,z:-.287,width:1.124,depth:.168,rise:.198,colour:walnut.tint,stonework:dark.tint})
  rosette(g,{y:1.886,z:-.297,size:.145,petals:6,colour:'#dca558'})
}

function throne(g){
  // Set the semicycle inside the plain east end. The small second
  // platform carries the chair and pedestals together.
  const room=placed(g,-3.995,0,pi/2,0)
  const plan=samples(40,t=>[-3.946*Math.cos(pi*t),-3.946*Math.sin(pi*t)])
  const ring=y=>plan.map(([x,z])=>[x,y,z])
  loft(room,walnut,[ring(.021),ring(.329)],{smooth:false,caps:true})
  loft(room,plaster,[ring(.33),ring(4.72)],{closed:false})
  course(room,pale,ring(4.37),profile(-.068).projection(.177).ogee(.108,.179).fillet(.159).points)
  for(let j=0;j<12;j++){
    const [x,z]=plan[Math.round(j*40/12+1.666)],a=(.5-(j+.5)/12)*pi
    const f=placed(room,x,z,a,.328)
    panel(f,{width:1.061,height:1.12,style:'raised'})
  }
  for(let i=0;i<=9;i++){
    const angle=pi*(i/9-.5),x=3.944*Math.sin(angle),z=-3.944*Math.cos(angle)
    const t=placed(room,x,z,-angle,0)
    t.box(0,2.938,.091,.246,2.919,.215,plaster)
    t.box(0,1.466,.124,.314,.132,.279,pale)
    t.box(0,4.348,.112,.326,.127,.255,pale)
  }
  room.box(0,.471,-1.821,3.631,.289,2.161,walnut)
  room.box(0,.39,-.576,2.813,.149,.329,dark)
  room.box(0,.236,.191,3.751,.183,.382,walnut)
  room.box(0,.08,.547,4.167,.16,.369,dark)
  chair(placed(room,0,-1.71,0,.614))
  for(const k of sides){
    room.box(1.279*k,1.064,-2.029,.541,.91,.546,walnut)
    column(room,{x:1.279*k,y:1.519,z:-2.029,height:2.746,radius:.152,
      order:'corinthian',flutes:20,colour:'#d2c4ac',trim:'#e9cf9e'})
  }
  entablature(retain(room,'chair-canopy'),{path:[[-1.539,4.265,-2.348],[1.539,4.265,-2.348]],
    depth:.562,height:.414,colour:'#9d603d',dentils:.082})
}

function platforms(g){
  const t=retain(g,'side-seats')
  for(const k of sides){
    const z=k*2.996
    t.box(1.919,.143,z,11.721,.278,1.568,walnut)
    for(const i of [-1,0,1]){
      const x=1.892+i*3.784
      t.box(x,.694,z,3.663,.156,.628,walnut)
      t.box(x,.812,z,3.653,.107,.631,velvet)
      t.box(x,1.155,z+k*.28,3.658,.748,.11,velvet,0,0,k*.134)
      t.box(x,1.551,z+k*.342,3.691,.095,.118,walnut)
      for(let j=-2;j<=2;j++){
        t.box(x+j*.877,.451,z,.067,.383,.544,walnut)
        t.box(x+j*.877,1.128,z+k*.366,.098,.858,.059,walnut,0,0,k*.134)
      }
    }
  }
  // The original account specifies a tessellated pavement with fringe
  // and corner tassels. Colours and the pitch of the tesserae are guesses.
  const draw=mouldings(g,120),colours=[pale,deep]
  for(let i=-24;i<=24;i++)for(let j=-9;j<=9;j++){
    const x=1.969+i*.223,z=j*.223,r=.1115,y=.004
    draw(colours[(i+j+41)%2],[x-r,y,z-r],[x-r,y,z+r],[x+r,y,z+r],[x+r,y,z-r])
  }
  for(const k of sides){
    t.box(1.969,.009,k*2.141,10.931,.014,.051,deep)
    for(let i=-47;i<=47;i++)t.box(1.969+i*.113,.01,k*2.176,.053,.015,.069,pale)
    for(const j of sides){
      const x=1.969+j*5.49
      t.box(x,.009,0,.052,.014,4.328,deep)
      for(let n=-2;n<=2;n++)t.beam(x,.014,k*2.14,x+j*(.197+.021*n),.014,k*(2.155-.019*n),.022,gold)
    }
  }
}

export function apollo(f){
  const g=placed(f,0,centre,0,level)
  vault(g)
  throne(g)
  platforms(g)
  // Folded curtains between the pilasters and the high arched
  // open bays. The source gives no schedule for the court elevation.
  for(let j=-2;j<=2;j++)curtains(f,j*step,5.647,9.135,1.718,material('paint','#7e362d'))
  const door=placed(g,7.923,0,-pi/2,0)
  for(const k of sides){
    for(const [y,h] of [[0,1.076],[1.076,1.774]])panel(placed(door,k*.502,.061,0,y),{width:1.001,height:h})
    for(const x of [1.213,1.601])flutedRespond(placed(door,k*x,0,0,0),
      {width:.285,height:3.031,depth:.17,flutes:5,frontOnly:true})
  }
  pediment(door,{y:3.039,width:3.812,rise:.59,depth:.261,z:.214,colour:'#d3b078'})
  rosette(door,{y:3.241,z:.183,size:.303,petals:8,colour:'#cb9967'})
}
