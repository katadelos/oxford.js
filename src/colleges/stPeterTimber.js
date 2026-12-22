// St Peter-in-the-East, 1910. Taunt POX0096268 (April 1909) is the
// authority for seating, cross aisle, hanging lamps and the pale desk
// beside the chancel. POX0079265 (1820–40) and POX0108873 (July 1968)
// agree on the arch braces, pierced haunches and boarded roof.
import {Color} from 'three'
import {placed} from '../core/placement.js'
import {face,pi,sides} from '../architecture/range.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {section,archPath} from '../architecture/profiles.js'
import {revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {pew} from '../architecture/craft/oak.js'

const oak='#533a2b',rail='#724c34',dark='#392a23',limestone='#cec2a5'
const heart=new Color(oak),edge=new Color(rail),shadow=new Color(dark)
const stone=new Color(limestone),brass=new Color('#aa813e')
const centre=-4.18,span=3.51

// A transverse bent, facing east. Pierce each spandrel through both
// faces, fitting the three little arched holes above the curved soffit.
function bent(f){
  const draw=mouldings(f,250),trace=stoneTrace(draw)
  const soffit=u=>{
    const t=u/span,q=Math.sqrt(1-t*t)
    return 6.9+3.015*q-.971*t*q
  }
  const top=x=>10.221-.378*x
  for(const k of sides){
    const arc=samples(24,v=>{
      const x=span*Math.sin(v*pi/2)
      return [x*k,soffit(x)]
    })
    const body=[...arc,[k*span,top(span)],[0,top(0)]]
    const holes=[2.214,2.643,3.072].map(x=>{
      const b=soffit(x-.157)+.105,s=top(x+.153)-.211
      return [[x-.148,b],...archPath(x,s,.148,.144,false,5),[x+.148,b]].map(([u,v])=>[k*u,v])
    })
    for(const z of [-.123,.123])trace.plane(heart,z,body,holes)
    trace.bevel(shadow,body,.123,body,-.123)
    for(const hole of holes)trace.bevel(edge,hole,.123,hole,-.123)
    for(const j of sides)section(arc,[[0,.11*j],[.026,.14*j],[.061,.14*j],[.089,.12*j]],
      (...p)=>draw(edge,...p))
  }
}

function ceiling(root){
  const f=face(root,0,centre,pi/2)
  const axes=[.821,6.38,12.08,17.78,23.48]
  repeatRelief(f,axes.map(z=>({z})),bent)
  const pitch=Math.atan(1.58/4.18),slope=Math.hypot(4.18,1.58)
  for(const k of sides){
    // Board ends sit on the wall plate. The purlin passes underneath
    // the common rafters, with the heavier principals at each pier.
    for(let j=0;j<13;j++){
      const t=(j+.5)/13
      root.box(12.49,10.681-t*1.58,centre+k*4.18*t,23.7,.079,slope/13-.006,
        j%2?'#674835':'#694b38',0,0,k*pitch)
    }
    for(let j=0;j<=46;j++){
      const x=.821+j*(23.48-.821)/46
      root.beam(x,10.564,centre,x,8.984,centre+k*4.18,.113,oak)
    }
    for(const r of [1.72,3.49])root.box(12.49,10.382-.378*r,centre+k*r,23.7,.239,.206,oak)
    for(const x of axes){
      root.beam(x,10.323,centre,x,9.006,centre+k*3.49,.249,rail)
      root.box(x,7.991,centre+k*3.492,.256,2.212,.169,oak)
      root.box(x,6.819,centre+k*3.424,.403,.166,.344,limestone)
      root.cyl(x,6.63,centre+k*3.437,.207,.071,.266,limestone,8)
    }
  }
  root.box(12.49,10.319,centre,23.7,.274,.237,oak)
}

// The closer block in the Taunt view is closed with two rows of
// fielded panels. Individual poppy heads survive behind the cross aisle.
function pewSide(root,x,z,k,count){
  const f=face(root,x,z,k>0?pi:0),w=.872
  for(let i=0;i<count;i++){
    const u=(i-(count-1)/2)*w
    f.box(u,.516,0,w,.948,.061,oak)
    f.box(u,.543,.036,.041,.874,.028,dark)
    for(const [b,h] of [[.103,.231],[.417,.496]]){
      const a=w/2-.085,rings=[[0,.031],[0,.057],[.023,.069],[.042,.041]]
      const trace=stoneTrace(mouldings(f,120))
      const shape=d=>[[u-a+d,b+d],[u-a+d,b+h-d],[u+a-d,b+h-d],[u+a-d,b+d]]
      for(let j=1;j<rings.length;j++){
        const [d,z]=rings[j-1],[e,v]=rings[j]
        trace.bevel(j===2?edge:heart,shape(d),z,shape(e),v)
      }
      trace.plane(heart,.041,shape(.042))
    }
  }
  for(const y of [.082,.36,.977])f.box(0,y,.029,count*w,.075,.107,rail)
}

function seats(root){
  for(const k of sides){
    const z=centre+k*2.061
    for(const [start,count,enclosed] of [[5.061,5,false],[11.922,10,true]]){
      const pitch=.872,w=2.13
      for(let j=0;j<count;j++){
        const x=start+j*pitch
        const g=face(root,x,z,pi/2)
        if(!enclosed)pew(g,{width:w,colour:oak})
        else{
          g.box(0,.437,.262,w,.069,.49,rail)
          g.box(0,.23,.304,w,.38,.061,oak)
          g.box(0,.67,.04,w,.661,.055,oak,0,0,-.123)
          g.box(0,.963,0,w,.056,.147,rail)
          g.box(0,.787,-.055,w,.045,.142,dark)
          for(const u of [-.911,.911])g.box(u,.629,.268,.093,.225,.475,oak)
        }
      }
      const length=count*pitch,mid=start+length/2-.134
      root.obstacle(mid,z,length,w+.107)
      if(enclosed){
        pewSide(root,mid,z-k*w/2,k,count)
        root.box(mid,.476,z+k*w/2,length,.917,.062,oak)
        root.box(mid+length/2,.484,z,.077,.934,w,oak)
      }
    }
  }
}

// Green's 1905 description quoted in CRSBI 7077 identifies bead and
// arcade ornament on the replacement font, without the lost Apostles.
// Position by the west end is inferred. The centre walk stays clear.
function font(floor){
  const f=face(floor,2.766,-2.101)
  f.obstacle(0,0,1.381,1.381)
  revolve(f,stone,[[0,.697],[.112,.697],[.127,.632],[.169,.631],[.169,.46],
    [.242,.406],[.275,.306],[.45,.306],[.494,.396],[.509,.477],[.577,.516],
    [.976,.516],[1.019,.555],[1.093,.555],[1.106,.442],[1.073,.392],[.795,.351],
    [.709,.201],[.708,.008]],{steps:36,creases:[1,3,4,7,10,11,13,14],range:300})
  const draw=mouldings(f,120)
  for(let i=0;i<12;i++){
    const a=i*pi/6,path=archPath(0,.779,.13,.13,false,6)
    const u=.522*Math.sin(a),v=.522*Math.cos(a)
    revolve(f,stone,[[.565,.048],[.602,.048],[.616,.028],[.749,.028],[.761,.046],[.794,.046]],
      {x:u,z:v,steps:7,range:120,caps:true})
    section(path,[[-.019,0],[0,.026],[.019,0]],(...p)=>draw(stone,...p.map(([x,y,z])=>{
      const t=a+pi/12+x/.505
      return [(z+.518)*Math.sin(t),y,(z+.518)*Math.cos(t)]
    })))
    for(let j=0;j<4;j++){
      const t=a+j*pi/24
      revolve(f,stone,[[1.016,.005],[1.032,.024],[1.051,.03],[1.069,.024],[1.081,.005]],
        {x:.55*Math.sin(t),z:.55*Math.cos(t),steps:6,range:75})
    }
  }
}

// Taunt records a pale-sided fitting by the south respond. Recover
// its facets and stair, leaving the tracery and exact finish provisional.
function pulpit(floor){
  const f=face(floor,22.515,-2.111,-pi/2)
  f.obstacle(0,0,1.599,1.609)
  revolve(f,stone,[[0,.67],[.116,.67],[.154,.54],[.238,.496],[.276,.383],
    [.723,.383],[.839,.52],[1.019,.798],[1.137,.798],[1.171,.734]],
    {steps:8,start:pi/8,faceted:true,caps:true,range:300})
  for(let i=0;i<8;i++){
    if(i===1)continue
    const g=face(face(f,0,0,i*pi/4),0,.664)
    g.box(0,1.624,0,.564,.928,.094,limestone)
    g.box(-.273,1.634,.058,.076,.973,.091,'#e4d8be')
    g.box(0,1.287,.057,.55,.117,.121,'#c0ad89')
    g.box(0,2.117,0,.639,.128,.164,rail)
    const draw=mouldings(g,125)
    const arch=[[-.181,1.342],...archPath(0,1.806,.181,.212,true,6),[.181,1.342]]
    section(arch,[[0,.045],[0,.072],[.025,.115],[.052,.079],[.052,.046]],(...p)=>draw(stone,...p))
  }
  // Five steps turn diagonally towards the south wall.
  const stair=face(f,0,0,pi/4)
  for(let i=0;i<5;i++){
    const h=(i+1)*.197
    stair.box(0,h/2,1.574-i*.183,.691,h,.195,limestone)
  }
  stair.obstacle(0,1.172,.692,1.016)
  f.box(0,2.217,.674,1.027,.077,.455,rail,0,0,.18)
}

function lectern(floor){
  const f=face(floor,22.083,-6.202,-pi/2)
  f.obstacle(0,0,.922,.842)
  revolve(f,brass,[[0,.34],[.062,.34],[.09,.263],[.208,.137],[.245,.086],[.308,.068],
    [.714,.055],[.771,.123],[.84,.123],[.902,.066],[1.217,.066],[1.327,.204]],
    {steps:12,creases:[1,6,8],caps:true,range:185})
  for(const k of sides){
    f.beam(0,.85,0,.311*k,1.359,0,.039,'#ac8444')
    f.box(.186*k,1.468,0,.369,.059,.452,'#d7c19d',0,k*.062,.343)
  }
  f.box(0,1.383,0,.911,.078,.577,oak,0,0,.343)
  f.box(0,1.32,.275,.911,.08,.04,rail)
}

function pendants(f){
  for(const x of [6.38,12.08,17.78])for(const k of sides){
    const p=face(f,x,centre+1.739*k)
    revolve(p,shadow,[[4.608,.016],[9.57,.016]],{steps:6,range:110})
    revolve(p,brass,[[3.936,.017],[4.049,.078],[4.092,.152],[4.135,.152],
      [4.135,.085],[4.462,.132],[4.51,.156],[4.53,.156],[4.608,.052],[4.692,.026]],
      {steps:10,creases:[2,3,4,6,7],range:110})
    for(let j=0;j<4;j++){
      const g=face(p,0,0,j*pi/2)
      sweep(g,brass,[[0,4.124,.092],[0,4.141,.19],[0,4.195,.293],[0,4.236,.33]],
        [[-.015,-.015],[.015,-.015],[.015,.015],[-.015,.015]],{up:[1,0,0],closed:true,range:110})
      revolve(g,brass,[[4.216,.021],[4.236,.067],[4.261,.078]],{z:.33,steps:8,range:110})
      g.ball(0,4.331,.33,.069,.089,.069,{gas:'#ffe3b2'})
    }
  }
}

export function naveTimber(root){
  ceiling(root)
  const floor=placed(root,0,0,0,.12)
  seats(floor)
  font(floor)
  pulpit(floor)
  lectern(floor)
  pendants(root)
}
