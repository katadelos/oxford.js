import {facade} from '../core/facade.js'
import {retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides} from '../architecture/range.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {revolve,samples} from '../architecture/geometry/surfaces.js'
import {section,archPath} from '../architecture/profiles.js'
import {carving,blade} from '../architecture/ornament/relief.js'
import {openingContour,wallOpening} from '../architecture/masonry/deepOpening.js'
import {boxSash,fittedDoor} from './michaelJoinery.js'
import {hopper,string} from '../districts/central/cornmarketWestDetail.js'

// F J Codd's offices, 1876. Oxfordshire Buildings Record, The Oxon 98,
// p.4 (heart-shaped trefoils). British Brick Society, Oxford visit,
// April 2015 p.10 (yellow brick arches, red headers, upper shafts).
// Google July 2014 at 228.68,156.91, before allowing for the modern pub.
// The two doors rise over the basement lights. Only the above-ground part
// of the basement is drawn. Sections, tile colours and stair pitch inferred.
export const officesSource='F J Codd 1876, The Oxon 98 p.4. British Brick Society, Oxford 2015 p.10. Google July 2014.'
export const buff=material('brick','#c0a071')
const chalk=material('ashlar','#e4cfab'),stone=material('ashlar','#cbb28b')
const red=material('brick','#974533'),rail=material('iron','#262f30')
const brown='#513527',paint='#e0cfa8'

// A smooth bell carries the hollow leaves. The arrises of the square
// abacus lie over the alternating leaves, immediately under the impost.
function shaft(f,x,z,base,top,r){
  const a=top-r*2.43
  revolve(f,stone,[[base,1.48],[base+.22*r,1.48],[base+.31*r,1.32],[base+.52*r,1.41],
    [base+.75*r,1.23],[base+.79*r,1.03],[base+r,1.13],[base+1.11*r,1],[a-.4*r,.897],
    [a-.28*r,1.03],[a-.16*r,1.15],[a,1],[a+.82*r,1.08],[a+1.44*r,1.32],[a+1.93*r,1.68],
    [top-.29*r,1.77]].map(([y,q])=>[y,r*q]),{x,z,steps:20,creases:[1,2,5,7,8,11,14]})
  const positions=Array.from({length:8},(_,j)=>{
    const yaw=j*pi/4
    return {x:x+r*Math.sin(yaw),y:a,z:z+r*Math.cos(yaw),yaw}
  })
  repeatRelief(f,positions,g=>{
    const c=carving(g,{colour:chalk,size:r*1.84})
    blade(c,{width:.537,lobes:2,curl:.441})
    c.oval(0,.89,.428,.11,.144,.101)
  })
  f.box(x,top-r*.167,z,r*3.84,r*.334,r*3.84,chalk)
}

// Two opposed curls turn towards each other under the third leaf.
// Each heart runs to a point on the bottom rail. Its neighbours share
// the stem and the low open ring between the two bottom horizontals.
function railPanel(f,span,n,y,z){
  const step=span/n,b=retain(f,'codd-balustrade',380)
  for(const h of [0,.159,.819])b.box(0,y+h,z,span,h===.819?.061:.038,h===.819?.081:.047,rail)
  for(let i=0;i<=n;i++){
    const x=i*step-span/2
    b.box(x,y+.41,z,.036,.87,.038,rail)
    b.cyl(x,y+.897,z,.011,.044,.121,rail,6)
    b.ball(x,y+.844,z,.04,.029,.04,rail)
  }
  repeatRelief(f,Array.from({length:n},(_,i)=>({x:step*(i+.5)-span/2,y,z})),g=>{
    const r=carving(g,{colour:rail,range:380})
    for(const k of sides){
      const side=(u,v)=>[k*u*step,v,0]
      r.tube([side(0,.159),side(.125,.26),side(.376,.444),
        ...samples(14,t=>side(.248+.204*Math.cos(4.22*t-.734),.58+.19*Math.sin(4.22*t-.734)))],.016)
      r.tube([side(0,.438),side(.053,.52),side(.138,.54),side(.097,.453),side(0,.414)],.012)
    }
    r.tube(samples(16,t=>[.086*Math.cos(2*pi*t),.087+.072*Math.sin(2*pi*t),0],true),.012,{loop:true})
    r.tube([[0,.164,0],[0,.54,0]],.015)
    r.oval(0,.587,0,.043,.085,.028)
  })
}

// Reserve the whole recess, then return the masonry up the jambs and
// round the arch to a separate inset sash. The brick order and red
// edging share the springing line, including the two half heads at centre.
function light(f,id,x,sill,spring,r,rise,ground=false){
  const width=r*2+.094,base=sill-.06,top=spring+rise+.084,depth=ground?.24:.331
  const g=face(f,x,0),draw=mouldings(g,640)
  f.aperture({part:id,x,width,base,top})
  const cut=d=>openingContour({sill,width:2*(r-d),head:spring+rise-d,rise:rise-d,pointed:true})
  const layers=[[0,0],[.053,.049],[.103,.049],[.131,.09],[depth,.09]]
  wallOpening(g,{base,top,width,depth,front:ground?stone:buff,lining:chalk,back:stone,
    layers:layers.map(([d,a])=>({depth:d,cut:cut(a)}))})
  const plane=face(g,0,-depth)
  plane.cut=facade(plane,width,top,base,stone,.491)
  const back=f.elevation(id,plane,{base,top,width,wall:stone})
  boxSash(back,0,(sill+top-.056)/2,2*r-.089,top-.056-sill,ground?2:1,ground?4:2,
    {id:'sash',room:'office',paint:ground?brown:paint,sill:false})
  const arc=archPath(0,spring,r,rise,true,18)
  section(arc,[[0,-.013],[0,.044],[.031,.065],[.082,.069],[.121,.032],[.121,-.012]],(...q)=>draw(chalk,...q))
  if(ground)return
  // Each header fans out to the next offset, with a recessed perpend.
  for(const [from,to,c] of [[.122,.218,buff],[.218,.277,red]]){
    const colour=[from,to].map(d=>archPath(0,spring,r+d,rise+1.18*d,true,18))
    for(let i=0;i<36;i++){
      const [a,b]=colour.map(p=>[p[i],p[i+1].map((v,j)=>v*.93+p[i][j]*.07)])
      draw(c,[...a[0],.017],[...a[1],.017],[...b[1],.017],[...b[0],.017])
      draw(c,[...a[0],.017],[...b[0],.017],[...b[0],-.003],[...a[0],-.003])
    }
  }
}

// A shallower pointed arch spans the middle two columns. The curved
// iron stays take the lamp from the centre out to both springers.
function vestibule(f){
  const w=f.w/2,u=w-1.716,base=.094
  const top=4.687,depth=1.251
  f.aperture({part:'well',width:2*u,base:-.142,top})
  const opening=(r,h)=>openingContour({sill:-.142,width:r*2,head:h,rise:h-3.517,pointed:true})
  const g=face(f,0,0)
  wallOpening(g,{width:2*u,base:-.142,top,depth,front:stone,lining:stone,back:stone,
    layers:[[0,.025],[.049,.078],[.148,.092],[.191,.14],[.267,.14],[.319,.194],[depth,.194]]
      .map(([d,b])=>({depth:d,cut:opening(u-b,4.532-b)}))})
  const c=carving(f,{colour:rail,z:-.32})
  for(const k of sides){
    for(const [a,b,r] of [[.379,3.95,.342],[.95,3.838,.249],[1.205,3.605,.161]]){
      c.tube(samples(24,t=>[k*(a+(1-.39*t)*r*Math.cos(2.6*pi*t+.184)),
        b+(1-.39*t)*r*Math.sin(2.6*pi*t+.184),0]),.021)
    }
    f.beam(0,4.32,-.32,k*1.46,3.785,-.32,.042,rail)
  }
  const lamp=retain(f,'codd-lamp')
  lamp.cyl(0,3.978,-.322,.029,.028,.732,rail,8)
  lamp.cyl(0,3.666,-.322,.064,.226,.204,rail,10)
  f.ball(0,3.457,-.322,.185,.224,.185,{gas:'#fceac6'})
  const back=f.elevation('well',face(g,0,-depth),{width:2*u,base:-.3,top,skin:true,wall:stone})
  const tiles=retain(back,'codd-tile-panels')
  for(const i of [-1,0,1]){
    const x=.966*i
    back.opening({id:'cellar-'+i,x,y:.497,width:.791,height:.817,kind:'fixed',lights:2,rows:2,trim:brown})
    back.opening({id:'office-'+i,x,y:2.816,width:.83,height:1.752,kind:'pointed',lights:1,rows:4,
      bars:0,rise:.435,trim:brown})
    for(let j=-2;j<=2;j++)for(let k=0;k<4;k++){
      const X=x+.169*j,Y=1.106+.173*k
      tiles.box(X,Y,.015,.165,.17,.042,Math.abs(j)===2||!k||k===3?'#62787d':'#dcc9a6')
      if(k>0&&k<3&&Math.abs(j)<2)tiles.box(X,Y,.041,.089,.089,.016,'#925845',0,.7854)
    }
  }
  back.box(0,1.81,.057,2*u,.123,.238,chalk)
  for(const k of sides){
    const x=k*(u+.825)
    const b=f.elevation('stair-'+k,face(f,x,-depth),{base:-.14,top:2.79,width:1.107,skin:true,wall:stone})
    f.aperture({x,width:1.107,base:-.14,top:2.79})
    fittedDoor(b,{id:'door',width:.89,height:2.053,sill:.721,trim:brown,paint:'#473128',setback:.091,rows:3})
    for(let j=0;j<4;j++){
      const y=base+.157*(j+1),d=depth-.241*j
      f.box(x,y/2-.147,-depth+d/2,1.109,y+.294,d,stone)
      f.box(x,y-.039,-depth+d-.047,1.11,.078,.136,chalk)
    }
    light(f,'stair-light-'+k,x,2.874,3.596,.575,.722,true)
    shaft(f,k*u,.004,.24,3.632,.149)
    shaft(f,k*(w-.157),-.02,.24,3.632,.101)
    for(const X of [k*u,k*(w-.157)]){
      f.box(X,-.115,0,.428,.727,.435,stone)
      f.box(X,4.17,.067,.192,1.078,.246,chalk)
      for(let j=0;j<4;j++)f.box(X,4.32+j*.074,.064+j*.044,.246,.121,.302+j*.091,stone)
    }
  }
  railPanel(f,u*2-.31,6,.114,.02)
}

export function offices({front:f}){
  vestibule(f)
  f.box(0,4.692,.209,f.w,.162,.692,stone)
  f.moulding({y:4.794,profile:string,colour:chalk,z:.439})
  railPanel(f,f.w-.135,12,4.843,.491)
  const span=f.w/4
  for(const upper of [false,true]){
    const sill=upper?8.406:5.197,spring=upper?9.754:6.697
    for(const i of [-1.5,-.5,.5,1.5])light(f,(upper?'upper-':'lower-')+i,i*span,sill,spring,.629,.712)
    for(const i of [-2,-1,0,1,2]){
      const x=i*span-Math.sign(i)*(Math.abs(i)===2?.101:0)
      if(upper&&Math.abs(i)===1)shaft(f,x,.033,sill-.037,spring,.129)
      else{
        f.box(x,(sill+spring)/2,.036,.253,spring-sill,.136,buff)
        f.box(x,spring-.132,.073,.363,.25,.198,chalk)
        for(const k of [-1,0,1])blade(carving(f,{x:x+k*.115,y:spring-.236,z:.178,colour:stone,size:.217,angle:-k*.342}))
        f.box(x,spring,.081,.391,.06,.238,chalk)
      }
    }
    f.moulding({y:sill-.11,profile:string,colour:stone})
  }
  f.moulding({y:11.09,profile:string,colour:stone})
  for(const k of sides){
    const x=k*span
    const g=f.elevation('attic-'+k,face(f,x,0),{base:11.35,top:13.01,width:2.73,skin:true,wall:buff})
    f.box(x,12.18,-1.436,2.73,1.66,2.55,buff)
    f.gable(x,13.01,-1.357,2.714,.916,2.73,buff,pi/2)
    boxSash(g,0,12.183,1.195,1.163,1,2,{id:'sash',room:'yard'})
    for(const a of sides){
      g.box(a*.643,12.173,.018,.105,1.194,.139,stone)
      for(const y of [11.613,12.697])g.box(a*.734,y,.03,.132,.175,.183,chalk)
    }
    g.box(0,12.833,.069,1.563,.162,.23,stone)
    const draw=mouldings(g,640)
    section([[-1.405,13.036],[0,13.977],[1.405,13.036]],[[0,-.229],[0,.09],[.052,.126],[.131,.11],[.131,-.229]],
      (...q)=>draw(stone,...q))
    hopper(f,k*(f.w/2-.155),.188,11.061,'#303134',.246)
  }
}
