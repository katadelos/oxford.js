import {retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {face,gradedSill,pi,sides} from '../architecture/range.js'
import {masonryFaces} from '../architecture/mitredRange.js'
import {cubicPath,arcSteps} from '../architecture/geometry/curves.js'
import {stockLoft,stockSection} from '../architecture/geometry/stock.js'
import {loft,revolve,samples} from '../architecture/geometry/surfaces.js'
import {brick,stone} from './norhamSite.js'

const wall=material('brick',brick),dress=material('ashlar',stone)
const bedding=material('render','#a59580'),lead=material('lead','#827d76')
const base=-.65
const nose=stockSection('lmh/yard-nose',[
  [-.5,-.5],[.428,-.5],[.441,-.429],[.458,-.418],[.47,-.5],[.487,-.5],
  [.5,-.442],[.5,.336],[.495,.382],[.482,.413],[.454,.438],[-.5,.5]
])(dress)
const copingSection=[
  [-.5,-.363],[-.49,-.409],[-.442,-.409],[-.436,-.332],[-.418,-.332],
  [-.41,-.409],[-.375,-.409],[-.375,-.5],[.375,-.5],[.375,-.409],[.41,-.409],
  [.418,-.332],[.436,-.332],[.442,-.409],[.49,-.409],[.5,-.363],
  [.5,.181],[.487,.245],[.415,.245],[.415,.292],[.101,.5],[-.101,.5],
  [-.415,.292],[-.415,.245],[-.487,.245],[-.5,.181]
]
const coping=stockSection('lmh/yard-coping',copingSection)(dress)

function bed(g,x,z,w,d,y,finish=wall){
  g.box(x,(y+base)/2,z,w,y-base,d,finish)
}

// POX0110480 looks from the *lower* gravel back up towards Old Hall.
// Leave the doorway on the yard level. The wear, throat and two
// dressed courses below the frame are reconstructed.
export function serviceStep(f){
  const g=retain(f,'service-threshold'),depth=.48
  const top=gradedSill(f,0,1.62,.154,depth)
  bed(g,0,.217,1.625,.434,top-.124,dress)
  g.box(0,top-.069,.291,1.67,.112,.378,nose)
  for(const k of sides)g.box(k*.759,top-.069,.051,.152,.112,.102,dress)
  g.obstacle(0,.227,1.63,.454)
  return top
}

const square=r=>[[-r,-r],[-r,r],[r,r],[r,-r]]
const cap=stockLoft('lmh/yard-cap',[
  [-.5,.411],[-.448,.439],[-.285,.443],[-.285,.455],[-.214,.477],
  [-.183,.477],[-.157,.472],[-.117,.472],[-.086,.5],[.206,.5],
  [.25,.49],[.25,.458],[.293,.457],[.49,.347],[.5,.333]
].map(([y,r])=>square(r).map(([x,z])=>[x,y,z])))(dress)
const neck=[[0,.172],[.027,.172],[.039,.166],[.043,.143],[.048,.143],
  [.051,.147],[.055,.147],[.061,.139],[.077,.101],[.087,.091],[.1,.091]]
const ball=neck.concat(samples(arcSteps(.18,5*pi/6,.00085),t=>{
  const a=pi*(5*t-2)/6
  return [.256+.18*Math.sin(a),.18*Math.cos(a)]
}))
const post=.432
function pier(g,x,z,y){
  bed(g,x,z,post,post,y)
  g.box(x,y+.081,z,.541,.162,.541,cap)
  revolve(g,dress,ball.map(([h,r])=>[y+.162+h,r]),{x,z,
    creases:[1,3,5,7,9,10],tolerance:.001,range:380})
}

// Each vase in Taunt's long panel has a wide belly *above* the waist,
// with a short square foot and a bell under the coping. Choose a 4 mm
// lead bed at the socket. The pin stays inside both square blocks.
const vase=[
  [0,.079],[.022,.079],[.027,.074],[.03,.068],[.034,.068],
  [.036,.073],[.041,.074],[.046,.071],[.049,.066],
  ...cubicPath([.051,.061],[
    [[.066,.059],[.071,.046],[.104,.043]],
    [[.184,.04],[.194,.091],[.275,.091]],
    [[.338,.091],[.34,.048],[.388,.048]],
    [[.414,.048],[.424,.057],[.427,.071]]
  ],.00065),
  [.434,.074],[.441,.071],[.443,.064],[.448,.064],[.453,.078],[.478,.078]
]
const lathe=stockLoft('lmh/turned-vase',vase.map(([h,r])=>
  samples(arcSteps(.091,2*pi,.00075),t=>[r*Math.sin(2*pi*t)/.182,h/.478-.5,
    r*Math.cos(2*pi*t)/.182],true)))(dress)
const block=stockLoft('lmh/socket-stone',[
  [-.5,.5],[.367,.5],[.5,.467]
].map(([y,r])=>square(r).map(([x,z])=>[x,y,z])))(dress)
function baluster(g,x,y){
  g.box(x,y+.285,0,.182,.478,.182,lathe)
  for(const k of sides){
    const a=y+.285+k*.285
    g.box(x,a-k*.002,0,.156,.004,.156,lead)
    g.box(x,a-k*.025,0,.185,.042,.185,block,0,k<0?0:pi)
    g.cyl(x,a,0,.016,.016,.072,lead,10)
  }
}

const cheek=.921,railHeight=.671
function rail(g,a,b,n,top){
  const x=(a+b)/2,width=b-a-post,seat=top+.101
  bed(g,x,0,width,.318,top-.013)
  g.box(x,top+.044,0,width,.114,.392,dress)
  g.obstacle(x,0,width,.392)
  for(let i=0;i<n;i++)baluster(g,x+width*((i+.5)/n-.5),seat)
  // Make the coping joints fall between turnings. Leave the mortar
  // behind the projecting edge so the narrow line returns underneath.
  const lengths=Math.ceil(n/4),pitch=width/n
  g.box(x,top+railHeight+.042,0,width,.08,.315,bedding)
  let start=0
  for(let i=1;i<=lengths;i++){
    const end=Math.round(i*n/lengths)
    g.box(x-width/2+(start+end)*pitch/2,top+railHeight+.066,0,
      (end-start)*pitch-.005,.132,.387,coping)
    start=end
  }
}

// Cut both ends of the raking coping plumb against the square piers.
// Keep the brick courses level all the way to the sloping bed.
function sidesOfStair(g,x,length,top,low){
  const back=post/2,front=length-back,draw=masonryFaces(g,wall)
  const start=top+railHeight,end=low+railHeight
  for(const k of sides){
    const u=x+k*.152
    const row=[[u,base,back],[u,start,back],[u,end,front],[u,base,front]]
    draw(...(k>0?row:row.reverse()))
  }
  loft(g,dress,[[back,start],[front,end]].map(([z,y])=>
    copingSection.map(([u,v])=>[x-.38*u,y+.132*(v+.5),z])),{smooth:false})
}

function steps(g,n,going,top,low){
  const w=2*cheek-.306
  for(let i=1;i<n;i++){
    const y=top-(top-low)*i/n,z=(i-.5)*going
    bed(g,0,z,w,going,y-.098,dress)
    g.box(0,y-.049,z+.014,w,.098,going+.028,nose)
  }
}

// In the photograph the two long panels lie to the right of the flight.
// Set the garden side against the existing Norham gate. Its short return
// to the graded drive is concealed and inferred. Keep the drive clear.
export function courtStair(f){
  const g=retain(f,'court-stair',380),going=.318,foot=5*going,landing=1.16
  const low=gradedSill(f,0,1.53,0,foot),top=low+6*.159
  const short=-cheek-post-5*.238,mid=cheek+post+11*.238,last=mid+post+10*.238
  rail(g,short,-cheek,5,top)
  rail(g,cheek,mid,11,top)
  rail(g,mid,last,10,top)
  for(const x of [short,mid,last])pier(g,x,0,top+railHeight)
  for(const k of sides){
    const x=k*cheek
    pier(g,x,0,top+railHeight)
    pier(g,x,foot,low+railHeight)
    sidesOfStair(g,x,foot,top,low)
  }
  bed(g,0,-landing/2,2*cheek,landing,top-.114)
  for(let i=-1;i<=1;i++)
    g.box(i*.61,top-.057,-landing/2+.014,.605,.114,landing+.028,nose)
  steps(g,6,going,top,low)
  const back=landing+2*going
  const west=face(g,0,-landing,pi)
  steps(west,3,going,top,gradedSill(f,0,1.53,0,-back))
  g.obstacle(0,(foot+post/2-back)/2,2*cheek+post,foot+post/2+back)
  for(const x of [short,mid,last])g.obstacle(x,0,post,post)
}
