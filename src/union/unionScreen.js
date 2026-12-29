import {retain} from '../core/placement.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {run,face,pi,sides} from '../architecture/range.js'
import {streetRange} from '../architecture/stoneRange.js'
import {archPath,section} from '../architecture/profiles.js'
import {loft} from '../architecture/geometry/surfaces.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {collar,spear,gate} from '../architecture/craft/wrought.js'
import {tiles,gutter,downpipe} from '../architecture/roofs/rainwater.js'
import {boxSash,fittedDoor} from './michaelJoinery.js'
import {pavedApron} from '../survey/pavedApron.js'

// NHLE 1047116: late C19 brick and stone with missing railings. Compare
// Geograph 3514785 and Google July 2014 (219.30,160.37) for the coping,
// plinth and piers. The replacement iron establishes a height, not the
// original pattern. Leave the pre-1910 east entry on the OS garden path.
const source='NHLE 1047116, Geograph 3514785, OS 25-inch SP 512 063. Google July 2014 and June 2022.'
const inferred='Pier widths, rail pattern, early opening widths and lodge garden face.'
const brick=material('brick','#984f3d'),rubber=material('brick','#ae6243')
const cap=material('weatheredAshlar','#b9a685'),iron=material('iron','#303735')
const roof=material('tile','#663f34')
const prefix='st-michaels/south/9-'
const west=[180.82,178.31],end=[193.56,173.64],main=[214.04,166.03]

// The plinth continues all the way from the lodge, even through the foot
// of each pier. A double slope throws water clear of both faces.
function plinth(f,w,d){
  f.box(0,-.157,-d/2,w,1.42,d+.106,brick)
  loft(f,cap,[[.553,.071],[.619,.071],[.707,.006]].map(([y,u])=>
    [[-w/2,y,u],[w/2,y,u],[w/2,y,-d-u],[-w/2,y,-d-u]]),{smooth:false,caps:true})
}
function screen(){
  const f=run(...main,...end),w=f.w,d=.388
  building(f,{id:prefix+'screen',period:1909,source,inferred,wall:brick,eaves:2.308,width:w,depth:d})
  f.block(0,-d/2,w,d,false)
  plinth(f,w,d)
  f.box(0,1.046,-d/2,w,.678,d,brick)
  f.box(0,1.304,-d/2,w,.079,d+.029,rubber)
  const count=Math.ceil(w/1.16)
  for(let i=0;i<count;i++){
    const x=i*w/count-w/2
    loft(f,cap,[[1.38,.048],[1.435,.048],[1.52,-.124]].map(([y,u])=>
      [[x,y,u],[x+w/count-.006,y,u],[x+w/count-.006,y,-d-u],[x,y,-d-u]]),{smooth:false,caps:true})
  }
  const g=retain(f,'garden-rail',380),z=-d/2,n=9,step=w/n,finials=[]
  for(const y of [1.689,2.075])g.box(0,y,z,w,.033,.04,iron)
  for(let j=0;j<=n;j++){
    const x=(j/n-.5)*w
    g.box(x,1.892,z,.05,.819,.05,iron)
    // The diagonal stays face the garden, clear of the street flags.
    if(j&&j<n)g.beam(x,2.069,z,x,1.46,-.382,.032,iron)
    collar(f,{x,y:2.248,z,r:.057,colour:iron})
    spear(f,{x,y:2.286,z,height:.208,colour:iron})
    if(j<n)for(let i=1;i<15;i++){
      const u=x+step*i/15
      g.box(u,1.824,z,.023,.627,.024,iron)
      finials.push({x:u,y:2.13,z})
    }
  }
  repeatRelief(f,finials,p=>{
    collar(p,{colour:iron,r:.029})
    spear(p,{height:.158,colour:iron})
  })
}

function entrance(start,finish,east){
  const f=run(...finish,...start),w=f.w,h=east?2.742:2.402,d=.724
  const pier=east?.731:.612,clear=w-2*pier
  const model=building(f,{id:prefix+(east?'east':'west'),period:1909,source,inferred,wall:brick,eaves:h,width:w,depth:d})
  model.part('open-gates',{kind:'passage',x:0,y:h/2,width:clear,height:h,depth:d})
  for(const k of sides){
    const x=k*(w-pier)/2,g=face(f,x,.088)
    g.block(0,-d/2,pier,d,false)
    plinth(g,pier,d)
    g.box(0,(h+.707)/2,-d/2,pier,h-.707,d,brick)
    for(const y of [h-.22,h-.143])g.box(0,y,-d/2,pier+.038,.065,d+.038,rubber)
    loft(g,cap,[[-.084,.022],[-.039,.079],[.065,.079],[.092,.058],[.194,-.14],[.215,-.199]]
      .map(([v,t])=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,r])=>[u*(pier/2+t),h+v,r*(d/2+t)-d/2])),
      {smooth:false,caps:true})
    for(const y of [.484,1.749]){
      g.box(-k*pier/2,y,-.413,.161,.162,.133,iron)
      g.cyl(-k*(pier/2+.072),y,-.413,.048,.048,.223,iron,10)
    }
    const hinge=clear/2-.074
    f.obstacle(k*hinge,-.325-hinge/2,.104,hinge)
    if(east){
      // A small plate on the brickwork. Contents and lettering inferred.
      const brass='#bf9c5f'
      g.box(0,1.558,.013,.532,.324,.031,brass)
      g.sign(k<0?'OXFORD':'UNION',0,1.557,.032,.488,.18,brass,'#423422')
      for(const a of sides)for(const b of sides)g.ball(a*.239,1.558+b*.13,.031,.009,.009,.006,iron)
    }
  }
  gate(face(f,0,-.325),{width:clear-.148,open:-pi/2,height:east?2.622:2.319,colour:iron})
  // Carry the entrance paving over the break in the street footway.
  // The jambs end nearly a metre short of the normal back of pavement.
  pavedApron(f,-clear/2,-2.05,clear,4.174,4,7,.033,.099)
  for(const k of sides)pavedApron(f,k<0?-w/2:clear/2,.114,pier,1.091,1,2,.088,.099)
}

function lodge(){
  // Google June 2022 at 196.92,169.08. A door at the east end and a
  // long BLIND wall up to the eaves. Both gables project past the verge.
  const s=run(...end,...west),h=2.984,d=3.52,r=1.972
  const {front:f,rear,ends}=streetRange({id:prefix+'lodge',period:1909,source,inferred,wall:brick,
    depth:d,eaves:h,frontDepth:.562,rearDepth:.559,gableEnds:sides,roof:{rise:r,cover:roof},eavesTrim:false},s)
  fittedDoor(f,{id:'service',x:.782-s.w/2,width:.929,height:2.02,boards:true,sill:.138,setback:.241,
    paint:'#614334',trim:'#c9b591'})
  f.moulding({y:.565,colour:cap,profile:[[-.012,-.07],[.078,-.07],[.078,-.023],[.009,.085],[-.012,.085]]})
  for(let i=0;i<9;i++)f.box(.782-s.w/2+(i-4)*.133,2.354,.011,.127,.268,.055,rubber)
  f.box(0,h-.091,.024,s.w,.11,.102,rubber)
  for(const side of sides){
    const end=ends[side],draw=mouldings(end,640)
    section([[-1.871,h-.056],[0,h+r+.122],[1.871,h-.056]],
      [[-.074,-.173],[-.074,.076],[.134,.076],[.134,-.173]],(...p)=>draw(brick,...p))
    section([[-1.889,h-.074],[0,h+r+.122],[1.889,h-.074]],
      [[.117,-.212],[.117,.101],[.169,.116],[.235,.103],[.235,-.212]],(...p)=>draw(cap,...p))
    for(const k of sides)end.box(k*1.69,h+.102,-.051,.319,.31,.327,cap)
    const x=s.w/2-.128
    for(let i=0;i<13;i++){
      const v=(i+.5)/13
      s.box(0,h+r*v+.046,-d/2+side*d*(1-v)/2,2*x,.036,.203,roof,0,0,side*Math.atan(2*r/d))
    }
  }
  tiles(s,{path:[[-s.w/2+.173,h+r+.085,-d/2],[s.w/2-.173,h+r+.085,-d/2]],radius:.095})
  for(const t of [f,rear]){
    const u=s.w/2-.194
    gutter(t,{path:[[-u,h-.072,.038],[u,h-.072,.038]]})
    downpipe(t,{path:[[u,h-.089,.132],[u,.201,.132],[u,.105,.231]],head:false})
  }
  fittedDoor(rear,{id:'garden',x:1.071,width:1.066,height:2.169,setback:.224,paint:'#3b493b',sill:.121,
    trim:'#cbb598',fanlight:'square',fanHeight:.342})
  for(const x of [-5.164,-2.238,3.978]){
    boxSash(rear,x,1.69,1.648,1.468,3,4,{id:'garden-'+x,paint:'#c2b79c',lift:x< -5?.224:0})
    const draw=mouldings(rear)
    section(archPath(x,2.45,.893,.118,false),[[0,-.046],[0,.047],[.168,.047],[.168,-.026]],(...q)=>draw(rubber,...q))
  }
}

export function unionScreen(left,right){
  entrance(left,west,false)
  lodge()
  screen()
  entrance(main,right,true)
}
