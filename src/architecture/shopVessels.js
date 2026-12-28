// Shelf sizes and labels inferred by trade. Omit any lettering. Use the
// same shoulder for the inner liquid and the transmitting bottle wall.
import {Color} from 'three'
import {patch} from './nearby.js'
import {revolve,samples,sweep} from './geometry/surfaces.js'
import {bottleGlass} from './plateGlass.js'
import {sides,pi} from './range.js'
import {showCard} from './bookDisplay.js'

const cream=new Color('#e9d8b1'),blue=new Color('#354e65'),madder=new Color('#8e4230')
const brass=new Color('#b49860'),pewter=new Color('#8a887b'),iron=new Color('#46453d')
const tea=[blue,madder,new Color('#a67f43'),new Color('#385646')]
const range=95,steps=12
const show=ornament=>({ornament})

// Paper wraps are thin curved strips. Subdivide on the bottle facets
// so the centre of the label cannot disappear inside the glass.
function wrap(f,x,y,z,r,h,n,bg=cream){
  const colour=n%2?madder:blue
  const skin=patch(f,range)
  function strip(c,v,H,arc,offset){
    skin(c,[v,v+H].map(t=>samples(6,s=>{
      const a=(s-.5)*arc
      return [x+(r+offset)*Math.sin(a),y+h*t,z+(r+offset)*Math.cos(a)]
    })))
  }
  strip(bg,0,1,2.58,.002)
  strip(colour,.08,.036,2.23,.003)
  strip(colour,.86,.036,2.23,.003)
  strip(colour,.54,.107,1.62,.003)
  strip(iron,.31,.052,1.06,.003)
}

// Claret shoulders are square, the longer neck of a hock bottle runs
// almost uninterrupted into the body. Small chemist's bottles have a
// wider lip and a ground stopper. Plate and stock retain separate depth.
export function bottle(f,x,y,z,n,chemist=false,scale=1){
  const shape=n%3,h=scale*(chemist?[.291,.228,.351]:[.327,.37,.298])[shape]
  const r=scale*(chemist?[.066,.047,.072]:[.046,.044,.053])[shape]
  const liquid=new Color((chemist?['#844627','#326066','#354472']:['#384535','#63612e','#522e26'])[shape])
  const throat=chemist?.45:.34,u=r*throat,shoulder=chemist?.735:shape===1?.49:.64
  const trace=[[0,r*.86],[.01,r],[h*shoulder,r],[h*(shoulder+.06),r*.91],
    [h*.82,u*1.12],[h*.86,u],[h*.96,u],[h*.97,u+.004],[h,u+.004]]
  bottleGlass(f,x,y,z,trace,steps)
  const spin=(colour,path,caps=false)=>revolve(f,colour,path.map(([t,w])=>[y+t,w]),{x,z,range,steps,caps})
  spin(liquid,trace.slice(1,6).map(([t,w])=>[t,w-.003]),true)
  spin(iron,[[0,.9*r],[.008,r],[.014,r]],true)
  spin(liquid.clone().lerp(cream,.22),[[h*.955,u],[h*.969,u+.005],[h,u+.005]],true)
  spin(chemist?pewter:brass,[[h-.006,u*.79],[h+.012,u*.79],[h+.017,u*(chemist?1.28:1)]],true)
  if(chemist)spin(cream,[[h+.017,u*1.25],[h+.029,u*1.36],[h+.038,u*.89]],true)
  if(n%5!==0||chemist)wrap(f,x,y+h*.176,z,r,h*shoulder*.51,n)
}

export function bottles(f,x,y,n,chemist){
  if(n%4===0){
    bottle(f,x,y,.353,n,chemist,1.31)
    showCard(f,x+.021,y,.539)
    return
  }
  const pitch=chemist?.151:.115
  const count=n%3===1?2:3
  const foot=n%3===2?.085:0
  if(foot)f.box(x,y+foot/2,.263,count*pitch,foot,.188,show('#815938'))
  for(let j=0;j<count;j++)bottle(f,x+(j-(count-1)/2)*pitch,y+foot,.262,n,chemist)
  if(foot||chemist)for(const k of sides)bottle(f,x+k*pitch*.57,y,.451,n+1,chemist,.83)
  else bottle(f,x+.084,y,.429,n+2,false)
}

export function canister(f,x,y,z,n,r,h,colour=tea[n%4]){
  const lid=n%3?brass:pewter
  const ring=(c,a,b,d)=>f.cyl(x,y+(a+b)/2,z,d,d,b-a,show(c),steps)
  ring(colour,0,h,r)
  ring(lid,0,.007,r+.003)
  ring(lid,h-.021,h,r+.004)
  ring(lid,h-.004,h+.004,r+.006)
  ring(colour,h+.004,h+.006,r-.006)
  wrap(f,x,y+h*.225,z,r,.47*h,n)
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
    f.box(x,y+.13,.472,.156,.104,.004,show(cream))
    f.box(x,y+.145,.475,.109,.013,.003,show(iron))
    canister(f,x-.055,y+h,.335,n,.082,.154)
    showCard(f,x+.052,y,.542)
  }else{
    const pair=n%4===3
    for(const k of pair?sides:[0]){
      let base=y
      const count=pair?2:1
      for(let j=0;j<count;j++)base+=canister(f,x+k*.106,base,.35,n,pair?.096:.136,pair?.164:.339)
    }
  }
}

export function preserves(f,x,y,n){
  const stone=n%4===0,r=stone?.112:.064,h=stone?.221:.146
  const tint=stone?cream:new Color(n%2?'#9c5228':'#6a3631')
  function jar(u,v){
    revolve(f,tint,[[v,.89*r],[v+.009,r],[v+h*.82,r],[v+h*.92,.87*r],[v+h,.87*r]],
      {x:u,z:.359,range,steps,caps:true})
    wrap(f,u,v+.032,.359,r,.53*h,n,stone?new Color('#c2a679'):cream)
    f.cyl(u,v+h+.009,.359,r*.98,r*.98,.018,show(stone?blue:brass),steps)
    if(stone)f.cyl(u,v+h+.038,.359,.029,.016,.04,show(blue),steps)
  }
  if(stone)jar(x,y)
  else{
    for(const k of sides)jar(x+.071*k,y)
    if(n%3)jar(x,y+h+.018)
  }
}

export function china(f,x,y,z,n,scale=1){
  const cobalt=n%2?blue:new Color('#476052')
  function thrown(c,profile,caps=false){
    revolve(f,c,profile.map(([h,r])=>[y+h*scale,r*scale]),{x,z,steps:16,range,caps})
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
  // Pulled ear terminates at the neck and belly.
  sweep(f,cream,[[.069,.278],[.129,.284],[.171,.257],[.179,.213],[.15,.167],[.121,.143]]
    .map(([u,v])=>[x+u*scale,y+v*scale,z]),[[-.013,-.01],[.013,-.01],[.013,.01],[-.013,.01]]
    .map(a=>a.map(t=>t*scale)),{up:[0,0,1],range})
}

// A shaving set reads differently from the dispensary next door. Soap
// dish in front, a pair of shaving brushes beside a stoppered bottle.
export function shaving(f,x,y,n){
  const turn=(u,z,c,path)=>revolve(f,c,path.map(([v,r])=>[y+v,r]),{x:x+u,z,range,steps,caps:true})
  bottle(f,x-.105,y,.284,n,true,.83)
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
