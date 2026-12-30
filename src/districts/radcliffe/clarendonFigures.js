import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {bearing,bedBlock,attach} from '../../architecture/geometry/bearings.js'
import {samples,loft} from '../../architecture/geometry/surfaces.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {figureRelief,drapedStatue} from '../../architecture/ornament/figureRelief.js'
import {carving} from '../../architecture/ornament/relief.js'
import {carvedFace,inscription} from '../../architecture/ornament/sculpture.js'
import {arch,openingRing,stone,trim,wall,bed} from './clarendonWindows.js'

const lead=material('lead','#817c71'),edge=material('lead','#989380')
const pitch=2*pi
// Oxford History, Clarendon Building, inscriptions. The half figure
// was above the public walk before the 1933 window, not in the blind
// western bay. Street View z0sQKiCOzhrC8riiXXI3zQ (August 2024) shows
// the two depths of impost and the ribs of the surviving shell.
export function earl(f,holes){
  const spring=9.992,r=1.223,b=6.78,lip=-.42
  const cut=[[-r,b],...arch(0,spring,r,r,40),[r,b]]
  holes.push(cut)
  const trace=stoneTrace(mouldings(f,1200))
  trace.bevel(bed,cut,0,cut,lip)
  openingRing(f,spring,r)
  const a=.947,y=9.697
  const inner=[[-a,b],...arch(0,y,a,a,40),[a,b]]
  trace.plane(stone,lip,[...cut,...inner.slice().reverse()])
  openingRing(f,y,a,lip)
  const path=t=>[a*Math.sin(t),lip-a*Math.cos(t)]
  loft(f,reliefColour(bed),[b,y].map(h=>samples(36,t=>{
    const [u,z]=path(pi*(t-.5))
    return [u,h,z]
  })),{closed:false})
  const g=carving(f,{y,z:lip,colour:trim,range:600})
  // The outer edges of each scallop die into the hemispherical vault.
  const n=15
  for(let j=0;j<n;j++){
    const shell=g.child(0,0,0,1,0,j%2?.975:1)
    shell.skin(samples(17,v=>samples(8,u=>{
      const d=(v*.999+.001)*pi/2,t=pi*((u+j)/n-.5)
      const R=a-.042*Math.sin(pi*u)*Math.sin(d*2)
      return [R*Math.sin(t)*Math.sin(d),R*Math.cos(t)*Math.sin(d),-R*Math.cos(d)]
    })))
  }
  for(const k of sides){
    g.tube(samples(22,t=>{
      const r=.119*(1-.836*t)
      return [k*(.108+r*Math.cos(t*pitch)),.067+r*Math.sin(t*pitch),-.827]
    }),.032)
    f.box(k*1.149,(y+b)/2,lip+.031,.162,y-b,.167,wall)
  }
  // Lead half-figure in Chancellor's robes. Wig, breast folds and
  // positions of the hands are inferred, as is the early painted finish.
  f.box(0,b+.118,-.579,1.699,.236,1.481,bed)
  f.box(0,b+.319,-.554,1.497,.166,1.266,trim)
  f.box(0,b+.418,-.536,1.559,.053,1.304,bed)
  const scale=2.668,eye=b+.445+(.796*scale)
  figureRelief(f,{x:0,y:eye,z:-.617,scale,look:-.14,bow:.082,compression:1,
    colour:lead,detail:0,hands:[[-.039,1.062,.223],[.21,.984,.181]],range:640,
    dress({joint,loft,oval,line}){
      joint(0,.917)
      loft([[.784,.233,.184],[.799,.241,.193],[.919,.238,.179],
        [1.041,.227,.183],[1.227,.217,.15],[1.333,.251,.144],[1.387,.173,.121],
        [1.459,.071,.073,.018]],'white',64,(p,t,j)=>{
        const gathering=.013*(1-.09*j)*Math.cos(11*t+.38*j)
        p[0]+=gathering*Math.sin(t)
        p[2]+=gathering*Math.cos(t)
      })
      for(const k of sides){
        for(let j=0;j<4;j++)line('white',.011,[[.139*k,1.355,.112],[.084*k,1.306-.017*j,.15],
          [0,1.296-.023*j,.165]],.77)
        for(let j=0;j<8;j++)oval('white',k*(.208+.024*Math.sin(pi*j/7)),
          1.335-.068*j,.036+.014*j,.073,.098,.081,12,8)
      }
      joint(3,.84)
      for(const k of sides)for(let i=0;i<8;i++)for(let j=-1;j<=1;j++)
        oval('white',k*(.085+.012*i+.006*j),1.657-.052*i,.049*j,
          .043,.054,.042,12,9)
    }})
  f.part('earl',{kind:'statue',x:0,y:eye-1.017,z:-.617,width:1.571,height:2.527})
}

// Oxford History, The Muses on the roof of the Clarendon Building.
// Their stations and attributes are documented. Interpret the drapery,
// poses, lettering and incomplete hand-held objects in the same lead.
// Absent c.1905: Calliope over Broad (1751), Melpomene SW (1810).
const muses={
  polyhymnia:{hands:[[-.083,1.146,.21],[.307,.996,.174]],look:-.17,shift:-.056,step:-.034},
  clio:{hands:[[-.287,1.126,.217],[.256,.837,.149]],look:.43,shift:.033,step:.057},
  thalia:{hands:[[-.521,1.46,.169],[.523,1.684,.138]],look:.27,shift:.051,step:-.146},
  euterpe:{hands:[[-.153,1.43,.257],[.203,1.505,.167]],look:.062,shift:-.033,step:.109},
  terpsichore:{hands:[[-.157,1.128,.261],[.43,1.385,.182]],look:-.39,shift:.031,step:.124},
  erato:{hands:[[-.397,1.244,.157],[.417,1.188,.204]],look:-.48,shift:-.072,step:.059},
  urania:{hands:[[-.168,1.34,.329],[.321,1.188,.213]],look:.402,shift:.046,step:-.127}
}
function lyre(g){
  for(const k of sides){
    g.tube([[0,-.041,0],[k*.168,.022,0],[k*.192,.106,0],[k*.151,.311,0],
      [k*.202,.472,0],[k*.235,.486,0]],.025)
    g.oval(k*.227,.489,0,.037,.043,.033)
  }
  g.tube([[-.187,.395,0],[.187,.395,0]],.022)
  for(let i=-3;i<=3;i++)g.tube([[i*.018,-.015,0],[i*.033,.394,0]],.004,{steps:4})
}
function attributes(f,name,statue,x,y,z){
  const g=carving(f,{colour:edge,range:520}),[a,b]=statue.hands
  const [u,h,d]=a,[U,H,D]=b
  switch(name){
    case 'thalia':
      for(const [i,[u,v,q]] of statue.hands.entries()){
        const mask=g.child(u,v+.123,q,.381,i?.289:-.354)
        carvedFace(mask,{smile:i?.05:.026,brow:i?.03:-.022})
        for(const k of sides)mask.tube([[0,-.374,0],[k*.177,-.336,0],[k*.266,-.192,0]],.035)
      }
      break
    case 'urania':
      g.oval(U,H+.123,D,.195,.195,.195,18)
      for(const j of [-1,0,1]){
        const q=j*.112,r=Math.sqrt(.195**2-q*q)
        g.tube(samples(27,t=>[U+r*Math.cos(pitch*t),H+.123+q,D+r*Math.sin(pitch*t)],true),.009,{loop:true})
      }
      g.tube([[U-.138,H-.119,D],[U+.145,H+.356,D]],.019)
      for(const k of sides)g.tube([a,[U+k*.112,H+.219,D+.154]],.012,{steps:5})
      break
    case 'erato':{
      lyre(g.child(u,h-.077,d,1,-.211))
      const bow=samples(22,t=>[U+.143*Math.sin(pi*t)-.139,H+.868*(t-.5),D])
      g.tube(bow,.014)
      g.tube([bow[0],bow.at(-1)],.005)
      const cupid=drapedStatue(f,{x:x+.365,y,z:z+.211,height:.991,look:-.384,bow:-.29,step:.096,
        hands:[[-.173,1.346,.19],[.189,1.881,.216]],colour:lead,cope:.48,folds:6})
      const hand=cupid.hands[1]
      g.tube([hand,bow[0]],.009)
      for(const k of sides)for(let j=0;j<4;j++)
        g.tube([[x+.365+.074*k,y+.741,z+.079],[x+.365+(.237+.03*j)*k,y+1.083-j*.101,z]],
          .05,{scale:t=>1-.97*t})
      break
    }
    case 'clio':
      g.block(u,h+.104,d-.063,.293,.421,.092,.009)
      for(const j of [-1,1])g.block(u,h+.104,d+j*.043-.069,.313,.446,.019,.009)
      inscription(f,{text:'THUCIDIDES',x:u,y:h+.146,z:d+.031,height:.028,colour:'#4d493e',range:100})
      break
    case 'polyhymnia':
      g.tube([[U-.166,H-.086,D+.041],[U+.147,H-.048,D]],.044,{steps:9,caps:true})
      g.skin(samples(12,t=>samples(8,v=>[U+(v-.5)*.259,H-.076+t*.451,
        D+.049+.068*Math.sin(5*t)-.077*t+.017*Math.cos(v*pi)])))
      inscription(f,{text:'SUADERE',x:U,y:H+.125,z:D+.08,height:.034,colour:'#564f43',range:100})
      break
    case 'euterpe':{
      const flute=t=>a.map((v,j)=>v+t*(b[j]-v))
      g.tube([flute(-.63),flute(1.28)],.023,{steps:9,caps:true})
      for(const t of [-.6,.265,.654,1.23])g.oval(...flute(t),.027,.028,.028,8)
      break
    }
    case 'terpsichore':{
      const body=g.child(u,h,d-.093,1,.388)
      body.oval(-.044,-.066,0,.237,.294,.121,18)
      body.oval(.092,.032,.107,.088,.102,.012)
      g.tube([a,b,[U+.169,H+.083,D-.027]],.039,{steps:8,caps:true})
      for(const j of [-1,0,1])g.tube([[u-.097,h-.042+j*.014,d+.042],[U,H+j*.012,D+.042]],.005)
      break
    }
  }
}

export function muse(f,x,z,y,name){
  const p=face(f,x,z)
  const s=bearing({id:'pediment',y,width:1.276,depth:1.276})
  const die=bedBlock(p,s,{id:'die',width:1.094,depth:1.094,height:.733},wall)
  p.box(0,die.y+.0545,0,1.251,.109,1.251,trim)
  const cap=bearing({id:'cap',y:die.y+.109,width:1.251,depth:1.251})
  if(!name)return
  const seat=bedBlock(p,cap,{id:'socle',width:1.084,depth:1.09,height:.131},bed)
  const foot=attach(seat,{id:name,height:2.2,width:.86,depth:.68})
  const spec=muses[name]
  const figure=drapedStatue(p,{x:0,z:0,y:foot.y,height:foot.height,colour:lead,lady:true,detail:0,
    twist:spec.look*.36,bow:.033,...spec,range:640})
  const g=carving(p,{colour:lead,range:640})
  for(let j=0;j<12;j++){
    const t=pitch*j/12
    g.oval(...figure.onHead([.094*Math.cos(t),1.661+.031*Math.sin(3*t),.091*Math.sin(t)]),.042,.055,.039,9)
  }
  g.oval(...figure.onHead([0,1.676,-.086]),.104,.103,.099,12)
  attributes(p,name,figure,0,foot.y,0)
}
