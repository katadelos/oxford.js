// Taunt POX0146854, also POX0088456. The printed ends alternate with
// narrow unmarked cleats. The straw is cut off before the lid goes on.
// POX0106015 (24 July 1909) supplies the stocking pattern, two jars high
// between each pair of rails. Contents, sizes and shelf runs inferred.
import {placed,retain} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {repeatRelief,mouldings} from '../../architecture/nearby.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {spokedWheel} from '../../architecture/freight.js'
import {fruitBox} from '../../survey/cooperCrate.js'

const spruce=material('wood','#c09662'),deal=material('wood','#b28450')
const oak=material('wood','#774e31'),ink='#31271e',iron=material('iron','#423c33')
const milk=material('paint','#e9dcc2'),glaze=reliefColour('#efe2bf','glaze')
const gold=reliefColour('#cf7310','glaze'),paper=reliefColour('#eedeb6')
const range=48,tau=2*pi
const colours=['#ea7e0e','#f59b1e','#c95c0c','#ea8914']

export function oranges(f,fruit){
  for(let i=0;i<4;i++)repeatRelief(f,fruit.filter((p,j)=>j%4===i),g=>{
    const r=.04
    revolve(g,reliefColour(colours[i]),[[-.036,.009],[-.031,.023],[-.015,.037],[0,r],
      [.018,.036],[.032,.021],[.037,.01],[.035,.004]],{steps:12,range,caps:true,
      radius:(r,a,y)=>r+.0011*Math.cos(8*a)*Math.abs(y)*24})
    revolve(g,reliefColour('#60642c'),[[.035,.002],[.037,.007],[.041,.003],[.046,.002]],
      {steps:8,range,caps:true,radius:(r,a)=>r*(.82+.222*Math.sin(5*a))})
  })
}

export function fruitCrates(f,positions){
  const fruit=[]
  for(const [x,y,z] of positions){
    const g=placed(f,x,z,0,y)
    fruitBox((c,...p)=>g.box(...p,c),(c,...p)=>g.ball(...p,c))
    g.box(0,.042,0,.416,.028,.416,'#ccae67')
    for(let j=0;j<2;j++)for(let a=0;a<5-j;a++)for(let b=0;b<5-j;b++)
      fruit.push({x:x+(a-2+j*.5)*.082,y:y+.093+j*.069,z:z+(b-2+j*.5)*.082})
  }
  oranges(f,fruit)
}

// The lip projects beyond the body. Under the paper the top of the
// preserve sits below it. Turn the free edge down in little pleats.
export function pot(f,x,y,z,closed=true,printed=true){
  const g=placed(f,x,z,0,y)
  revolve(g,glaze,[[0,.041],[.004,.048],[.012,.05],[.098,.05],[.106,.047],[.112,.047],
    [.118,.053],[.129,.053],[.132,.05],[.13,.043],[.107,.043]],{steps:18,caps:true,range,creases:[2,6,8]})
  if(closed){
    revolve(g,paper,[[.089,.056],[.11,.049],[.127,.055],[.135,.054],[.136,.045]],
      {steps:36,range,radius:(r,a,h)=>h<.105?r+.005*Math.sin(12*a):r})
    g.cyl(0,.134,0,.051,.051,.004,'#e8d7b6',20)
    g.cyl(0,.111,0,.052,.052,.004,'#927343',18)
  }else{
    g.cyl(0,.114,0,.043,.043,.012,'#aa4210',18)
    for(let j=0;j<4;j++)g.box(.023*Math.sin(j*1.84),.121,.023*Math.cos(j*1.84),.024,.002,.004,'#e69716',j+.2)
  }
  if(printed)tradePrint(g,'preserve',0,.055,.0506,.115,.065,0,{radius:.0506})
}

export function pyramid(f,x,y,z,n){
  for(let i=0;i<n;i++)for(let j=0;j<n-i;j++)
    pot(f,x+(j-(n-i-1)/2)*.124,y+i*.136,z)
}

function stamp(g){
  for(const [text,y,height] of [["FRANK COOPER'S",.361,.055],['OXFORD',.285,.044],
    ['HOME-MADE',.217,.037],['MARMALADE',.089,.085]])
    inscription(g,{text,y,height,z:.294,colour:ink,advance:.873,range,
      glyphs:{"'":[[[2,8],[2,6]]],'-':[[[1,4],[5,4]]]}})
}

function cases(f,stack){
  const stamps=[]
  for(const [x,y,z] of stack){
    const g=placed(f,x,z,0,y)
    for(const k of sides){
      for(let i=0;i<3;i++){
        const h=.091+.159*i
        g.box(0,h,k*.28,.797,.157,.026,i===1?spruce:'#caa46d')
        g.box(k*.386,h,0,.026,.157,.535,spruce)
      }
      for(const j of sides){
        g.box(k*.369,.251,j*.309,.063,.502,.032,deal)
        for(const h of [.049,.175,.329,.45])g.cyl(k*.37,h,j*.327,.005,.006,.005,iron,7,0,pi/2)
      }
      g.box(0,.251+k*.239,0,.801,.024,.587,deal)
      stamps.push({x,y,z,yaw:k<0?pi:0})
    }
  }
  repeatRelief(f,stamps,stamp)
}

export function straw(f,x,y,z,w,l,h,spill=false){
  const draw=mouldings(f,range)
  for(let i=0;i<w*l*675;i++){
    const a=tau*i*.618034
    const radius=spill?Math.sqrt(i/(w*l*675)):1
    const u=x+w*.467*radius*Math.sin(i*2.4),v=z+l*.468*radius*Math.sin(i*4.72)
    const r=.075+.035*Math.sin(i*3.571),b=y+h*(.51+.46*Math.cos(i*2.92))*(spill?1-radius**2:1)
    const edge=(t,k)=>[u+t*r*Math.sin(a)+k*.0035*Math.cos(a),b+(.006-.018*t*t+.018*t*Math.sin(i)),
      v+t*r*Math.cos(a)-k*.0035*Math.sin(a)]
    for(const j of [-1,0])draw(reliefColour(['#ba903d','#d8bb6c','#f4d188','#a1763d'][i%4]),
      edge(j,-1),edge(j+1,-1),edge(j+1,1),edge(j,1))
  }
}

function handtruck(f,fruit){
  // Annular iron tyres on the two lifted wheels. Put the feet under
  // the shafts so the porter can get his fingers round both grips.
  for(const k of sides){
    spokedWheel(f,{x:.288,y:.407,z:k*.468,radius:.407,spokes:'#814328'})
    f.box(.226,.455,k*.307,1.401,.13,.082,oak)
    f.beam(-1.172,.748,k*.307,.396,.471,k*.307,.073,oak)
    f.cyl(-1.079,.729,k*.307,.041,.042,.299,oak,12,pi/2-.175)
    f.box(-.441,.268,k*.307,.073,.53,.072,oak)
    f.box(-.441,.048,k*.307,.08,.096,.079,iron)
    f.beam(-.441,.083,k*.307,-.081,.44,k*.307,.05,iron)
    f.box(.18,.619,k*.385,1.555,.101,.058,deal)
    for(const j of sides){
      f.box(.18+j*.731,.665,k*.376,.048,.266,.059,oak)
      f.cyl(.18+j*.731,.657,k*.414,.014,.013,.026,iron,8,0,pi/2)
    }
  }
  f.cyl(.288,.407,0,.046,.046,1.108,iron,12,0,pi/2)
  for(let j=0;j<6;j++)f.box(.18,.549,(j-2.5)*.121,1.532,.058,.118,j%2?spruce:deal)
  if(fruit)fruitCrates(f,[[-.29,.578,0],[.19,.578,0],[.67,.578,0]])
  else{
    cases(f,[[.466,.578,0]])
    for(let j=0;j<4;j++)f.box(-.268,.59+j*.033,0,.51,.025,.677,deal,.06*j)
    f.box(-.268,.659,0,.031,.169,.68,'#977645')
  }
}

function rack(f,w,large,empty){
  const bayCount=Math.round(w/1.21),span=w/bayCount
  const pitch=large?.623:.493,count=large?4:5
  const marks=[]
  for(let i=0;i<=bayCount;i++){
    const x=i*span-w/2
    for(const k of sides){
      f.box(x,1.317,k*.282,.076,2.634,.072,milk)
      f.box(x,.086,k*.282,.089,.172,.088,iron)
    }
    for(let j=0;j<count;j++)f.box(x,.185+j*pitch,0,.078,.114,.577,milk)
    if(i===bayCount)break
    f.beam(x,.205,-.295,x+span,2.49,-.295,.054,milk)
    const n=Math.floor((span-.097)/(large?.172:.138))
    for(let j=0;j<count;j++){
      const y=.254+j*pitch
      f.box(x+span/2,y-.018,0,span-.073,.036,.629,spruce)
      for(const k of sides){
        f.box(x+span/2,y-.063,k*.289,span-.074,.119,.047,milk)
        f.box(x+span/2,y+.009,k*.313,span-.074,.036,.017,milk)
      }
      for(let r=0;r<2;r++)for(let u=0;u<n;u++){
        if((j===count-1&&i===0&&u<2)||(r&&j===1&&i===1&&u===n-1))continue
        for(const k of sides)marks.push({x:x+.05+(span-.1)*(u+.5)/n,y:y+r*(large?.233:.177),z:k*.194})
      }
    }
  }
  repeatRelief(f,marks,g=>{
    const scale=large?1.32:1
    const jar=(paint,profile)=>revolve(g,paint,profile.map(([h,r])=>[h*scale,r*scale]),
      {steps:12,caps:true,range})
    jar(empty?glaze:reliefColour('#593620','glaze'),[[0,.05],[.006,.059],[.132,.059],[.15,.052],
      [.153,.044],[.169,.045],[.171,.049],[.176,.049],[.176,.04],[.151,.04]])
    jar(empty?reliefColour('#998155'):gold,[[.147,.043],[.155,.043]])
    if(!empty)jar(reliefColour('#b68d4b','polishedBrass'),[[.16,.045],[.164,.051],[.177,.051]])
  })
}

export function stores(g,kind,w){
  if(kind==='fruitcart'||kind==='flatcart')handtruck(g,kind==='fruitcart')
  else if(kind==='orange'){
    const crates=[]
    for(let i=-3;i<=3;i++)for(const k of sides){
      const x=i*.487,z=k*.241
      const top=.189*(2+Math.abs(i+1)%3)
      for(let y=0;y<top-.01;y+=.189){
        const box=placed(g,x,z,0,y)
        fruitBox((c,...p)=>box.box(...p,c),(c,...p)=>box.ball(...p,c))
        box.box(0,.106,0,.39,.139,.39,'#ac5916')
      }
      crates.push([x,top,z])
    }
    fruitCrates(g,crates)
  }else if(kind==='cases'){
    const stack=[]
    for(let i=-2;i<=2;i++)for(let j=0;j<5-Math.abs(i);j++)
      stack.push([i*.838+.07*(j%2),j*.504,0])
    cases(g,stack)
  }else rack(retain(g,'cooper/stock'),w,kind==='large',kind==='empty')
}
