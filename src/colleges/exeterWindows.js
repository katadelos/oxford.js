import {cubicPath,arcSteps} from '../architecture/geometry/curves.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {reliefColour} from '../architecture/materials.js'
import {costs} from '../core/inspection.js'
import {hoodMould} from '../architecture/hood.js'
import {mouldings} from '../architecture/nearby.js'
import {archPath} from '../architecture/profiles.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {face,sides} from '../architecture/range.js'

// Scott's Broad Street range, April 2026 Street View 12wCBYyeuzQY8HjEfOuqdg.
// The square sash is behind the carved cusps. Blind trefoils occupy the
// central spandrel downstairs, a pointed recess spans both attic lights.
const stone=tint=>reliefColour(tint,'ashlar')
const honey=stone('#baa17e'),edge=stone('#decaab'),shade=stone('#847059')
const splay=stone('#ae9068')
const paint='#ede9d9',trim='#d8c4a2'

// Stops in the room-2-0 registered view. A rounded boss with deeply
// undercut, lobed edges. The individual curls and cuts are inferred.
function labelStop(quad,x,y,k){
  const pt=(u,v,z)=>[x+u*k,y+v,z]
  const count=36
  let previous
  for(const [r,z,flute,twist,c] of [[.081,.028,0,0,honey],[.091,.112,.026,0,honey],
    [.108,.137,.065,0,edge],[.096,.167,.124,.069,honey],[.072,.177,.176,.118,edge],
    [.059,.157,.095,.164,shade],[.046,.189,.048,.193,honey],[.023,.202,0,0,edge]]){
    const row=Array.from({length:count},(_,i)=>{
      const a=2*Math.PI*i/count,d=r*(1+flute*Math.cos(6*a))
      return pt(d*Math.cos(a+twist),d*Math.sin(a+twist),z+.005*Math.cos(6*a))
    })
    if(previous)for(let i=0;i<count;i++){
      const j=(i+1)%count
      quad(c,previous[i],previous[j],row[j],row[i])
    }
    previous=row
  }
  for(let i=0;i<count;i++)quad(edge,previous[i],previous[(i+1)%count],pt(0,0,.207))
}

const cill=stockSection('exeter/broad/sill',[[-.5,.5],[.15,.5],[.47,.26],[.5,.18],
  [.5,-.18],[.46,-.23],[.39,-.23],[.35,-.135],[.31,-.23],[.29,-.36],[.21,-.5],[-.5,-.5]])
// Keep joints at the same stations through each return. The arris of
// the inner ogee recedes again before the long chamfer into the reveal.
function dress(bevel,front,z,back,d){
  let from=front,depth=z
  for(const [t,u,c] of [[.13,.044,edge],[.19,.16,honey],[.21,.23,splay],[.87,.81,honey],[1,1,splay]]){
    const row=t===1?back:front.map(([x,y],i)=>[x+(back[i][0]-x)*t,y+(back[i][1]-y)*t])
    const next=z+(d-z)*u
    bevel(c,from,depth,row,next)
    from=row
    depth=next
  }
}

// A half-light traced from the pointed crown to the outer jamb. Preserve
// the little re-entrant corner where the side lobe meets the main arch.
const cusp=cubicPath([0,1],[
  [[.365,.837],[.697,.69],[.61,.405]],
  [[.832,.373],[1,.207],[1,0]]
],.0022)
function light(x,bottom,top,radius,rise){
  const side=k=>cusp.map(([u,v])=>[x+k*u*radius,top-(1-v)*rise])
  return [[x-radius,bottom],...side(-1).reverse(),...side(1).slice(1),[x+radius,bottom]]
}

// Small glazed spandrels above the two outer shoulders. The sash continues
// behind them. Follow the shoulder down to the tip beside the jamb.
function cornerLight(k,w,t,back=false){
  const points=back?[[.267,.049],[.108,.049],[.108,.201],[.151,.116]]:
    [[.319,.019],[.034,.019],[.034,.303],[.103,.123]]
  return points.map(([u,v])=>[k*(w-u),t-v])
}

// The two upper lobes of the blind foil meet above its centre.
// Follow the short cut down to a round third lobe at the foot.
const trefoil=cubicPath([0,.554],[
  [[.42,1.23],[1.36,.519],[.681,-.154]],
  [[.653,-.178],[.607,-.199],[.534,-.191]],
  [[.618,-.582],[.288,-.882],[0,-.882]]
],.006)
function foil(y,r,lobes=3){
  if(lobes===3){
    const side=k=>trefoil.map(([a,b])=>[r*a*k,y+r*b])
    return [...side(1),...side(-1).slice(1,-1).reverse()]
  }
  const n=4*arcSteps(.28,Math.PI/2,.0005)
  return Array.from({length:n},(_,i)=>{
    const a=i*2*Math.PI/n,d=r*(.78+.22*Math.cos(4*a))
    return [d*Math.cos(a),y+d*Math.sin(a)]
  })
}

// The stair lights share one sheet of leaded glass behind all three cuts.
// A short outer arch closes the two corners of the rectangular wall cut.
export function stairWindow(f,id,x){
  if(costs)f=costs.part(f,id)
  const bottom=8.545,spring=10.41,r=.84
  const {plane,bevel}=stoneTrace(mouldings(face(f,x,0)))
  f.opening({id,x,y:9.96,kind:'tracery',width:2*r,height:2.83,lights:2,rows:9,trim},item=>{
    const sheet={...item,kind:'square',rise:0,lights:1,bars:0,width:1.48,height:2.66,sill:false,record:f.describe&&item}
    f.box(x,9.96,-.276,sheet.width,sheet.height,.06,{window:sheet})
  })
  function arch(inset){
    const w=r-inset
    return [[-w,bottom+inset],...archPath(0,spring,w,.965-inset,true,arcSteps(1,Math.PI/2,.001)),[w,bottom+inset]]
  }
  const mouth=arch(0),faceLine=arch(.098)
  for(const k of sides){
    const points=mouth.slice(1,-1).filter(([u])=>u*k>=0)
    plane(honey,0,[...points,[k*r,11.375]])
  }
  bevel(edge,mouth,0,arch(.03),-.038)
  bevel(honey,arch(.03),-.038,faceLine,-.158)
  const openings=sides.map(k=>light(k*.369,8.685,10.63,.352,.504))
  openings.push(foil(10.876,.28,4))
  plane(honey,-.158,faceLine,openings)
  for(const [i,k] of sides.entries()){
    const back=light(k*.369,8.723,10.564,.294,.467)
    dress(bevel,openings[i],-.158,back,-.294)
    bevel(shade,back,-.294,back,-.404)
  }
  const back=foil(10.876,.237,4)
  bevel(edge,openings[2],-.158,back,-.274)
  bevel(shade,back,-.274,back,-.404)
  hoodMould(f,{x,spring,radius:1.02,rise:1.18,colour:trim})
}

export function chamberWindow(f,id,x,y,width,height,attic=false){
  if(costs)f=costs.part(f,id)
  // The survey opening measures the mouth of the reveal. Set the actual
  // sash behind the stone, including the sliding upper leaf and its bars.
  const r=width/2,h=height/2,frame=attic?.105:.185
  const w=r-frame,b=y-h+frame,t=y+h-frame
  f.opening({id,kind:'sash',x,y,width,height,lights:2,rows:4,trim:paint,sill:false},item=>{
    // Bury the upper rail behind the lintel so the corner lights see glass.
    const lift=attic?0:.037
    const sash={...item,lights:1,width:w-.01,height:t-b+2*lift-.021,record:f.describe&&item}
    for(const k of sides)f.box(x+k*w/2,y+lift+.01,-.292,sash.width,sash.height,.06,{window:sash})
  })

  const wall=face(f,x,0),quad=mouldings(wall)
  const {plane,bevel}=stoneTrace(quad)
  function reveal(inset){
    const u=r-inset,low=y-h+inset,high=y+h-inset
    if(attic)return [[-u,low],[u,low],[u,high-.382],[u*.58,high-.155],
      [0,high],[-u*.58,high-.155],[-u,high-.382]]
    return [[-u,low],[u,low],[u,high],[-u,high]]
  }
  const outer=reveal(0),lip=reveal(frame*.18),step=reveal(frame*(attic?.68:.62))
  const inner=reveal(frame*.78),panel=reveal(frame)
  const faceZ=attic?-.202:-.184,throat=attic?-.305:-.325
  if(attic){
    // Fill the corners of the rectangular wall cut up to the arch.
    for(const k of sides){
      const top=y+h
      plane(honey,0,[[0,top],[k*r,top],[k*r,top-.382],[k*r*.58,top-.155]])
    }
    bevel(edge,outer,0,step,-.114)
    bevel(honey,step,-.114,panel,-.202)
  }else{
    bevel(edge,outer,0,lip,-.026)
    bevel(honey,lip,-.026,step,-.116)
    bevel(edge,step,-.116,inner,-.118)
    bevel(splay,inner,-.118,panel,faceZ)
  }
  // Face and splayed inner edges share a single planar outline. The
  // mullion is the strip between the cuts, with no intersecting ribs.
  const rise=attic?.336:.474,peak=t-(attic?.289:.031)
  const openings=sides.map(k=>light(k*w/2,b+.022,peak,w/2-.014,rise))
  const holes=[...openings]
  if(!attic)holes.push(foil(t-.184,.151),...sides.map(k=>cornerLight(k,w,t)))
  plane(attic?honey:edge,faceZ,panel,holes)
  for(const [i,k] of sides.entries()){
    const rebate=attic?light(k*w/2,b+.052,peak-.061,w/2-.074,rise-.04):
      light(k*w/2,b+.052,peak-.092,w/2-.079,rise-.053)
    dress(bevel,openings[i],faceZ,rebate,throat)
    bevel(shade,rebate,throat,rebate,-.357)
    if(!attic)bevel(splay,holes[i+3],faceZ,cornerLight(k,w,t,true),-.357)
  }
  if(!attic){
    wall.box(0,y-h-.074,-.019,width+.079,.15,.253,cill(trim))
    const back=foil(t-.184,.118)
    dress(bevel,holes[2],faceZ,back,-.257)
    plane(edge,-.257,back)
    hoodMould(wall,{spring:y+h+.062,radius:r+.054,drop:.595,thickness:.087,colour:trim})
    for(const k of sides){
      const u=k*(r+.054)
      labelStop(quad,u,y+h-.575,k)
    }
  }
}

// Underwood's narrow Turl lights. The leaded casements sit a full order
// behind the chamfer. POX0064966 and March 2026 kqEKAfCXSVttF_u3wn73Vw.
export function turlLight(f,id,x,y,n,h,wall){
  const pitch=.593,w=n*pitch+.088,r=w/2,b=y-h/2,t=b+h
  const {plane,bevel}=stoneTrace(mouldings(face(f,x,0)))
  const rect=a=>[[-r+a,b+a],[r-a,b+a],[r-a,t-a],[-r+a,t-a]]
  const cuts=Array.from({length:n},(_,i)=>light((i-(n-1)/2)*pitch,b+.075,t-.073,.259,.282))
  f.opening({id,x,y,width:w,height:h,kind:'square',lights:n,rows:6,bars:0,trim:wall,sill:false},item=>{
    f.box(x,y,-.17,w-.066,h-.07,.06,{window:{...item,record:f.describe&&item}})
  })
  bevel(honey,rect(0),0,rect(.025),-.057)
  plane(edge,-.057,rect(.025),cuts)
  for(const [i,cut] of cuts.entries()){
    const stop=light((i-(n-1)/2)*pitch,b+.104,t-.11,.224,.259)
    bevel(splay,cut,-.057,stop,-.119)
    bevel(shade,stop,-.119,stop,-.271)
  }
  f.box(x,b-.055,.009,w+.183,.11,.244,trim)
  hoodMould(f,{x,spring:t+.152,radius:r+.127,drop:.35,thickness:.104,colour:trim})
}
