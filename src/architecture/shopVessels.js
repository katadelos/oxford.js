// Shelf sizes and printed labels inferred by trade. Use the
// same shoulder for the inner liquid and the transmitting bottle wall.
import {Color} from 'three'
import {mouldings} from './nearby.js'
import {tradePrint} from './tradePrint.js'
import {material,reliefColour} from './materials.js'
import {revolve,samples,sweep,loft,arcSteps} from './geometry/surfaces.js'
import {cubicPath} from './geometry/curves.js'
import {bottleGlass} from './plateGlass.js'
import {sides,pi,face} from './range.js'
import {showCard} from './bookDisplay.js'

const cream=new Color('#e9d8b1'),blue=new Color('#354e65'),madder=new Color('#8e4230')
const brass=reliefColour('#b49860','brass'),pewter=reliefColour('#8a887b','iron'),iron=reliefColour('#46453d','iron')
const tea=[blue,madder,new Color('#a67f43'),new Color('#385646')]
const range=95,steps=12
const show=ornament=>({ornament})

// Centre the paper on the thickest part of the vessel. The printed
// arc follows the glass, leaving the side seams visible on the return.
function wrap(f,x,y,z,r,h,n,kind){
  const radius=r+.0018
  tradePrint(f,kind,x,y+h/2,z+radius,2.34*radius,h,n,{radius})
}

// Science Museum Group A602995 (1840–90), 85 x 320 mm mahogany stand,
// 860 x 490 mm vessel, 415 x 110 mm cut stopper. Adapted to the depth
// of the case. Earlier type, colour and profile inferred for Oxford.
export function carboy(f,x,y,n){
  const scale=.81,z=.35,foot=material('wood','#663528')
  const dye=new Color(n%2?'#9d2f35':'#116d73')
  const facets=arcSteps(.245*scale,2*pi,.00024)
  const spin=(tint,profile,{faceted=false,creases=[],caps=true}={})=>
    revolve(f,tint,profile.map(([h,r])=>[y+h*scale,r*scale]),
      {x,z,range,steps:faceted?8:facets,caps,faceted,creases})
  spin(foot,[[0,.152],[.008,.158],[.014,.16],[.031,.16],[.038,.148],[.046,.14],
    [.054,.143],[.064,.148],[.074,.153],[.085,.153]],{creases:[3,5,8]})
  spin(brass,[[.031,.16],[.034,.161],[.037,.159]],{caps:false})
  const body=cubicPath([.085,.109],[
    [[.085,.15],[.194,.245],[.342,.245]],
    [[.55,.245],[.63,.061],[.74,.061]]
  ],.00038)
  // Curl the rolled rim inside, down to the liquid at the shoulder.
  // The thinning glass above the fill has its own inner reflection.
  const mouth=[[.893,.061],[.917,.072],[.925,.081],[.937,.082],
    [.944,.079],[.945,.073],[.942,.068],[.928,.067],[.906,.053],[.876,.05],[.74,.05]]
  const last=body.findIndex(([h])=>h>.68),[a,r]=body[last-1],[b,s]=body[last]
  const neck=r+(.68-a)*(s-r)/(b-a)-.009
  const trace=[[.09,.006],...body,...mouth,...body.slice(last,-1).reverse().map(([h,t])=>[h,t-.009]),[.68,neck]]
  bottleGlass(f,x,y,z,trace.map(([h,r])=>[h*scale,r*scale]),facets)
  const fill=body.slice(0,last).map(([h,r])=>[h+.009*(1-(h-.085)/.595),r-.009])
  spin(dye,[...fill,[.68,neck]],{caps:false})
  // Concave meniscus, rising 4 mm up the glass. The shoulder lets
  // daylight through a shorter run of liquid than the main body.
  spin(dye.clone().multiplyScalar(1.36),[[.68,neck],[.6775,neck-.001],[.676,neck-.004],
    [.675,neck-.011],[.675,.001]],{caps:false})
  const stopper=[[.86,.045],[.967,.05],[.987,.032],[1.033,.032],[1.081,.055],[1.15,.055],[1.276,.013],[1.282,.004]]
  bottleGlass(f,x,y,z,stopper.map(([h,r])=>[h*scale,r*scale]),8,{faceted:true})
  spin(new Color('#b3beb3'),stopper.map(([h,r])=>[h,r*.86]),{faceted:true,creases:[1,2,3,4,5,6]})
}

// The Chemist and Druggist supplement, 17 April 1897, lvii. The
// square-sided lavender water bottle has a short round neck and a
// pointed, faceted cap. Scale and display inferred. No maker attributed.
function lavender(f,x,y,z,r){
  const square=face(f,x,z,pi/4)
  const body=[[0,.91],[.047,.99],[.12,1],[3.29,1],[3.52,.964],[3.7,.826],[3.81,.608],[3.82,.396]]
  bottleGlass(square,0,y,0,body.map(([h,w])=>[h*r,w*r*Math.SQRT2]),4,{faceted:true})
  const filled=body.slice(0,5).map(([h,w])=>[y+(h+.074)*r,(w-.068)*r*Math.SQRT2])
  revolve(f,new Color('#bfaa75'),filled,{x,z,start:pi/4,steps:4,range,faceted:true,caps:true})
  const turn=(c,profile,faceted=false)=>revolve(f,c,profile.map(([h,w])=>[y+h*r,w*r]),
    {x,z,range,steps:faceted?8:16,faceted,caps:true})
  turn(brass,[[3.81,.394],[3.99,.391],[4.07,.405],[4.75,.405],[4.81,.366]])
  turn(cream,[[4.098,.411],[4.663,.411]])
  turn(new Color('#a2b8b6'),[[4.77,.371],[4.88,.485],[5.017,.485],[5.728,.231],[5.847,.149],[5.919,.055]],true)
  turn(brass,[[4.889,.488],[4.97,.488]],true)
  tradePrint(f,'lavender',x,y+1.831*r,z+r+.0012,1.368*r,2.977*r)
}

// Claret shoulders are square, the longer neck of a hock bottle runs
// almost uninterrupted into the body. Small chemist's bottles have a
// wider lip and a ground stopper. Plate and stock retain separate depth.
export function bottle(f,x,y,z,n,kind='wine',scale=1){
  if(kind==='scent'&&n%3!==1)return lavender(f,x,y,z,(n%3?.051:.061)*scale)
  const chemist=kind==='chemist'||kind==='scent'
  const shape=n%3,h=scale*(chemist?[.291,.228,.351]:[.327,.37,.298])[shape]
  const r=scale*(chemist?[.066,.047,.072]:[.046,.044,.053])[shape]
  const liquid=new Color((chemist?['#844627','#326066','#354472']:['#384535','#63612e','#522e26'])[shape])
  const throat=chemist?.45:.34,u=r*throat,shoulder=chemist?.735:shape===1?.49:.64
  const trace=[[0,r*.86],[.01,r],[h*shoulder,r],[h*(shoulder+.06),r*.91],
    [h*.82,u*1.12],[h*.86,u],[h*.96,u],[h*.97,u+.004],[h,u+.004]]
  const facets=chemist?arcSteps(r,2*pi,.00035):steps
  const spin=(colour,path,caps=false)=>revolve(f,colour,path.map(([t,w])=>[y+t,w]),{x,z,range,steps:facets,caps})
  // The salt-glazed returnable has a dipped shoulder, flat string
  // rim and a dark stopper. Reserve port and sherry labels for wine.
  if(kind==='beer'&&shape!==1){
    const glaze=new Color('#99582e')
    spin(cream,trace.slice(0,3),true)
    spin(glaze,trace.slice(2),true)
    spin(glaze,[[h-.023,u+.007],[h-.014,u+.008],[h-.012,u+.002]])
    spin(iron,[[h,u-.001],[h+.007,u+.006],[h+.016,u+.005]],true)
    return
  }
  const wall=chemist?[[0,.68*r],[0,.86*r],[.002,.945*r],[.006,.986*r],...trace.slice(1,-1),
    [h-.003,u+.004],[h-.0006,u+.003],[h,u+.001],[h,u-.002],[h-.004,u-.003],
    [h*.86,u-.003]]:trace
  bottleGlass(f,x,y,z,wall,facets)
  spin(liquid,trace.slice(1,6).map(([t,w])=>[t,w-.003]),true)
  spin(iron,[[0,.9*r],[.008,r],[.014,r]],true)
  spin(liquid.clone().lerp(cream,.22),[[h*.955,u],[h*.969,u+.005],[h,u+.005]],true)
  spin(chemist?pewter:brass,[[h-.006,u*.79],[h+.012,u*.79],[h+.017,u*(chemist?1.28:1)]],true)
  if(chemist)spin(cream,[[h+.017,u*1.25],[h+.029,u*1.36],[h+.038,u*.89]],true)
  if(kind==='chemist'||kind==='wine'&&n%5!==0)wrap(f,x,y+h*.176,z,r,h*shoulder*.51,n,kind)
}

export function bottles(f,x,y,n,kind){
  const chemist=kind==='chemist'||kind==='scent'
  if(n%4===0){
    bottle(f,x,y,.353,n,kind,1.31)
    if(kind==='chemist'||kind==='wine')showCard(f,x+.021,y,.539,kind,n)
    return
  }
  const pitch=chemist?.151:.115
  const count=n%3===1?2:3
  const foot=n%3===2?.085:0
  if(foot)f.box(x,y+foot/2,.263,count*pitch,foot,.188,show('#815938'))
  for(let j=0;j<count;j++)bottle(f,x+(j-(count-1)/2)*pitch,y+foot,.262,n,kind)
  if(foot||chemist)for(const k of sides)bottle(f,x+k*pitch*.57,y,.451,n+1,kind,.83)
  else bottle(f,x+.084,y,.429,n+2,kind)
}

export function canister(f,x,y,z,n,r,h,colour=tea[n%4],kind='tea'){
  const lid=n%3?brass:pewter
  const ring=(c,a,b,d)=>f.cyl(x,y+(a+b)/2,z,d,d,b-a,show(c),steps)
  ring(colour,0,h,r)
  ring(lid,0,.007,r+.003)
  ring(lid,h-.021,h,r+.004)
  ring(lid,h-.004,h+.004,r+.006)
  ring(colour,h+.004,h+.006,r-.006)
  wrap(f,x,y+h*.225,z,r,.47*h,n,kind)
  return h+.006
}

export function groceries(f,x,y,n){
  if(n%4===2){
    // A small run of tins in front of the taller caddy.
    canister(f,x,y,.272,n,.112,.314)
    for(const k of sides)canister(f,x+k*.078,y,.472,n+1,.069,.137)
  }else if(n%4===1){
    const w=.342,h=.261,wood=show('#97643e')
    f.box(x,y+h/2,.336,w,h,.271,wood)
    for(const k of sides){
      f.box(x+k*.153,y+h/2,.336,.034,h,.281,show(brass))
      f.box(x,y+.13+.118*k,.336,w+.008,.023,.289,wood)
    }
    tradePrint(f,'tea',x,y+.129,.473,.171,.119,n)
    canister(f,x-.055,y+h,.335,n,.082,.154)
    showCard(f,x+.052,y,.542,'tea',n)
  }else{
    const pair=n%4===3
    for(const k of pair?sides:[0]){
      let base=y
      const count=pair?2:1
      for(let j=0;j<count;j++)base+=canister(f,x+k*.106,base,.35,n,pair?.096:.136,pair?.164:.339)
    }
  }
}

// South Parade Co-operative Society, POX0106825, c.1904–14. A deep
// array behind low stepped stacks. The white tickets sit at different
// heights between the larger packets. Contents and colours inferred.
export function groceryStacks(f,x,y,n,row){
  const level=row===2?3:row===0?4:n%3===0?3:4
  if(n%3===0){
    const carton=show(n%2?'#bd8244':'#867243')
    for(let j=0;j<level;j++)for(let k=0;k<3-j%2;k++){
      const u=x+(k-1+j%2*.5)*.141,v=y+j*.139
      f.box(u,v+.0695,.297,.139,.139,.239,carton)
      f.box(u,v+.122,.297,.141,.014,.241,show(cream))
      tradePrint(f,'tea',u,v+.063,.418,.119,.083,n)
    }
    showCard(f,x+.027,y,.539,'tea',n,.134)
    return
  }
  // Pack each next rank into the valley between the two tins below.
  for(let j=0;j<level;j++){
    const count=Math.min(3,level-j),v=y+j*.145
    for(let k=0;k<count;k++)canister(f,x+(k-(count-1)/2)*.144,v,.251,n,.066,.139)
  }
  if(row===2&&n%2===1)showCard(f,x,y,.482,'tea',n,.142)
  else preserves(face(f,0,.079),x,y,n)
}

export function preserves(f,x,y,n){
  const stone=n%4===0,r=stone?.112:.064,h=stone?.221:.146
  const tint=stone?cream:new Color(n%2?'#6a3631':'#9c5228')
  function jar(u,v){
    revolve(f,tint,[[v,.89*r],[v+.009,r],[v+h*.82,r],[v+h*.92,.87*r],[v+h,.87*r]],
      {x:u,z:.359,range,steps,caps:true})
    wrap(f,u,v+.032,.359,r,.53*h,n,'preserve')
    f.cyl(u,v+h+.009,.359,r*.98,r*.98,.018,show(stone?blue:brass),steps)
    if(stone)f.cyl(u,v+h+.038,.359,.029,.016,.04,show(blue),steps)
  }
  if(stone)jar(x,y)
  else{
    for(const k of sides)jar(x+.071*k,y)
    if(n%3)jar(x,y+h+.018)
  }
}

// Table plates at the front of the shelf can stand on edge because the
// stop and two splayed stays take the weight. The lip, deep ogee and
// raised foot share the same section around the face.
export function dressPlate(f,x,y,z,n,r=.184){
  const cobalt=n%2?blue:new Color('#6b3735')
  const trim={...material('wood','#674531'),ornament:'#674531'}
  for(const k of sides){
    f.beam(x+k*r*.56,y,z-r*.31,x+k*r*.36,y+r*1.56,z-r*.22,.013,trim)
    f.beam(x+k*r*.56,y,z+r*.35,x+k*r*.56,y,z-r*.31,.014,trim)
    f.box(x+k*r*.56,y+r*.24,z+r*.28,.016,r*.48,.02,trim)
    f.box(x+k*r*.56,y+r*.176,z,.016,r*.035,r*.6,trim)
  }
  const point=(t,d,h)=>[x+r*d*Math.sin(t),y+r*(1+d*Math.cos(t)),z+r*h]
  const band=(c,profile)=>{
    const ring=profile.map(([d,h])=>samples(32,t=>point(t*2*pi,d,h),true))
    loft(f,c,ring,{range,caps:profile.length>2})
  }
  band(cream,[[.43,-.24],[.5,-.24],[.5,-.17],[.68,-.16],[.84,.02],[1,.074],[1,.117],[.84,.074],[.67,-.11]])
  band(cobalt,[[.955,.111],[.993,.121]])
  band(cobalt,[[.705,-.068],[.725,-.043]])
  const draw=mouldings(f,range)
  for(let i=0;i<16;i++){
    const a=i*pi/8
    draw(cobalt,point(a-.142,.851,.084),point(a,.77,.007),point(a+.142,.851,.084),point(a,.931,.107))
    draw(cobalt,point(a,.509,-.106),point(a+.09,.381,-.106),point(a+.071,.063,-.106),point(a-.089,.324,-.106))
  }
}

export function china(f,x,y,z,n,scale=1){
  const cobalt=n%2?blue:new Color('#476052')
  function thrown(c,profile,caps=false){
    revolve(f,c,profile.map(([h,r])=>[y+h*scale,r*scale]),{x,z,steps:16,range,caps})
  }
  if(n%5===3){
    dressPlate(f,x,y,z,n,.209*scale)
    return
  }
  if(n%3===1){
    // Nest the bowls on their foot rings. Run the blue into the lip.
    for(let i=0;i<3;i++){
      const b=i*.058
      thrown(cream,[[b,.063],[b+.019,.064],[b+.035,.113],[b+.087,.151],[b+.118,.163],
        [b+.118,.155],[b+.075,.132],[b+.03,.062]],true)
      thrown(cobalt,[[b+.094,.156],[b+.105,.16]])
    }
    return
  }
  thrown(cream,[[0,.082],[.015,.082],[.026,.073],[.064,.117],[.145,.131],[.199,.117],
    [.239,.074],[.289,.072],[.313,.089],[.315,.081],[.294,.066],[.242,.063],[.198,.109]],true)
  for(const [h,r,b] of [[.021,.079,.004],[.132,.133,.011],[.156,.131,.006],[.304,.089,.008]])
    thrown(cobalt,[[h,r],[h+b,r+.001]])
  // Little cobalt sprigs follow the swelling body between two rings.
  const draw=mouldings(f,range)
  for(let j=0;j<12;j++){
    const p=(a,h,r)=>[x+scale*r*Math.sin(a+j*pi/6),y+h*scale,z+scale*r*Math.cos(a+j*pi/6)]
    draw(cobalt,p(0,.078,.122),p(.077,.099,.127),p(.012,.129,.132),p(-.072,.106,.127))
    draw(cobalt,p(-.166,.067,.12),p(-.049,.072,.122),p(0,.094,.125),p(-.132,.083,.124))
  }
  // Pulled ear terminates at the neck and belly.
  sweep(f,cream,[[.069,.278],[.129,.284],[.171,.257],[.179,.213],[.15,.167],[.121,.143]]
    .map(([u,v])=>[x+u*scale,y+v*scale,z]),[[-.013,-.01],[.013,-.01],[.013,.01],[-.013,.01]]
    .map(a=>a.map(t=>t*scale)),{up:[0,0,1],range})
}

// A shaving set reads differently from the dispensary next door. Soap
// dish in front, a pair of shaving brushes beside a stoppered bottle.
export function shaving(f,x,y,n){
  const turn=(u,z,c,path)=>revolve(f,c,path.map(([v,r])=>[y+v,r]),{x:x+u,z,range,steps,caps:true})
  bottle(f,x-.105,y,.284,n,'scent',.83)
  turn(-.064,.457,cream,[[0,.051],[.008,.047],[.026,.074],[.048,.081],[.048,.073],[.013,.039]])
  turn(-.064,.457,blue,[[.034,.079],[.042,.081]])
  turn(-.064,.457,new Color('#dbc992'),[[.014,.042],[.038,.055],[.054,.051]])
  for(const k of sides){
    const u=.11+.05*k,z=.37+.051*k
    turn(u,z,k===1?iron:cream,[[0,.032],[.018,.036],[.043,.023],[.075,.032],[.098,.027]])
    turn(u,z,brass,[[.083,.031],[.095,.03]])
    turn(u,z,pewter,[[.095,.022],[.116,.026],[.136,.038]])
    turn(u,z,cream,[[.136,.038],[.148,.036],[.159,.025],[.162,.012]])
  }
}
