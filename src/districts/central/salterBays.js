import {Color} from 'three'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {balustrade} from '../../architecture/circulation/stairs.js'
import {archPath} from '../../architecture/profiles.js'
import {pathWall,wallPath} from '../../architecture/masonry/curvedRange.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {repeatRelief} from '../../architecture/nearby.js'
import {carving,scroll,rosette,consoleBracket} from '../../architecture/ornament/relief.js'
import {sides,pi,iron,trim} from '../../architecture/range.js'

export const milton=new Color('#cdbc9e'),feldon=new Color('#dfceae'),glass=new Color('#566364')
export const cornice=profile(-.02).projection(.088).ovolo(.057,.055).fillet(.027)
  .cymaRecta(.092,.086).fillet(.064).weather(.22,.045).points
export const string=profile(-.02).projection(.103).ovolo(.052,.05).fillet(.044).weather(.14,.03).points
export const courses=[4.38,4.66,7.48,7.78,8.52,8.76,11.56,11.88,12.66].map(y=>({
  y,colour:feldon,section:[4.38,7.48,8.52,11.56,12.66].includes(y)?cornice:string
}))

// Horizontal spring bar with a concentric fan, above two separate sashes.
export function fan(f,x,y,z,r){
  const arc=archPath(x,y,r,r,false,9)
  runMoulding(f,{plane:'elevation',path:arc.map(([a,b])=>[a,b,z]),colour:trim,
    section:[[-.14,-.03],[-.14,.07],[-.11,.09],[-.04,.09],[.012,.038],[.012,-.04]]})
  const inner=archPath(x,y,r*.48,r*.48,false,6)
  const bar=points=>runMoulding(f,{plane:'elevation',path:points.map(([a,b])=>[a,b,z-.061]),
    colour:iron,section:[[-.018,-.019],[-.018,.019],[.018,.019],[.018,-.019]]})
  bar(inner)
  for(let i=1;i<8;i++){
    const t=i*pi/8,a=r*Math.cos(t),b=r*Math.sin(t),q=i%2?.48:0
    bar([[x+q*a,y+q*b],[x+a,y+b]])
  }
  f.box(x,y+r+.084,z+.08,.24,.27,.22,trim)
  f.box(x,y+r+.209,z+.086,.3,.082,.24,trim)
}

export function reliefPanel(f,y=0){
  const g=carving(f,{colour:trim,y})
  for(const k of sides){
    scroll(f,{x:k*.49,y:y+.038,angle:k<0?0:pi,size:.47,colour:trim,turns:1.05})
    g.tube([[k*.74,.24,.03],[k*.65,-.09,.05],[k*.42,-.22,.07],[k*.18,-.23,.08],[0,-.12,.09]],.046)
  }
  g.oval(0,0,.06,.23,.276,.086)
  rosette(f,{y,size:.37,z:.135,petals:5,colour:trim})
}

// The centre light is planar. The sidelights, glazing bars and stone
// transoms all turn back together to the shared pilasters.
export function bow(model,id,s,w){
  const shop=w>6,top=11.957
  const f=model.elevation(id+'-bay',s,{width:w,base:4.3,top})
  const edge=w/2,r=.79
  const half=[[.92,.56],[1.26,.526],[1.58,.43],[1.86,.284],[2.07,.08],[edge,0]]
  const plan=[...half.map(([x,z])=>[-x,z]).reverse(),...half]
  const mid=wallPath(plan,{thickness:.2}).length/2
  const openings=[]
  for(const [i,sill] of [4.84,8.95].entries()){
    const spring=sill+1.54
    openings.push({id:'fan-'+i,at:mid,width:2*r,sill,head:spring+r,rise:r,glazing:glass})
    fan(f,0,spring,.56,r)
    for(let j=-3;j<=3;j++)f.box(j*r/3,sill+.77,.47,j===0?.128:.031,1.54,.068,j===0?trim:iron)
    for(let j=1;j<=3;j++)f.box(0,sill+j*.385,.47,2*r,.029,.06,iron)
    for(const k of sides){
      openings.push({id:(k<0?'left-':'right-')+i,at:mid+k*1.496,width:.928,sill,head:sill+2.39,
        rise:.14,glazing:glass,joinery:{lights:3,gauge:.034,colour:new Color(iron),
          transoms:[.385,.77,1.155,1.925].map(v=>sill+v)}})
      f.box(k*.91,sill+1.215,.57,.159,2.43,.186,trim)
      f.box(k*.91,spring,.59,.226,.21,.245,trim)
    }
    runMoulding(f,{path:plan.slice(1,-1).map(([x,z])=>[x,spring-.077,z]),colour:trim,
      section:[[-.13,0],[.111,0],[.142,.043],[.142,.106],[.084,.15],[-.13,.15]]})
  }
  pathWall(f,{plan,thickness:.2,base:4.3,top:top-.04,openings,wall:milton,
    courses:courses.filter(({y})=>y<11.8)})
  // On the 1900 drawing and Samuels postcard there is daylight between
  // turned balusters here. The solid fascia belongs to a later alteration.
  const foot=11.951,height=shop?.592:.748
  const path=plan.map(([x,z])=>[x,foot,z+.048])
  balustrade(f,{path,spacing:.294,height,colour:trim})
  runMoulding(f,{path:path.map(([x,y,z])=>[x,y+height+.073,z]),section:string,colour:trim})
  for(const k of sides){
    const x=k*(edge-.133)
    f.box(x,foot+height/2,.102,.281,height+.11,.299,trim)
    f.box(x,foot+height+.073,.12,.373,.139,.38,trim)
    f.ball(x,foot+height+.264,.118,.137,.166,.137,trim)
  }
  if(shop){
    repeatRelief(f,sides.map(k=>({x:k*2.53,y:10.76,z:.065})),p=>consoleBracket(p,{colour:trim}))
    for(const k of sides){
      f.box(k*2.53,10.07,.081,.235,1.88,.24,trim)
      f.box(k*2.53,6.13,.071,.202,2.67,.184,trim)
      for(let i=0;i<7;i++)f.box(k*2.53,5.09+i*.35,.106,.279,.205,.286,trim)
      f.box(k*2.53,8.16,.087,.449,.636,.22,trim)
      f.box(k*2.53,8.16,.197,.315,.485,.087,'#cdbc9e')
    }
  }
  repeatRelief(f,[{y:8.17,z:.56},...sides.map(k=>({x:k*1.55,y:8.17,z:.382,yaw:k*.42}))],reliefPanel)
  for(const k of sides){
    const x=k*(edge-.133)
    f.box(x,(top+4.3)/2,.106,.266,top-4.3,.31,trim)
    for(let j=0;j<7;j++)f.box(x,5.02+j*.36,.256,.269,.21,.204,trim)
    for(const y of [4.58,7.72,8.67,11.75,top-.13])f.box(x,y,.163,.31,.204,.488,trim)
    // The pendant bulbs sit beneath the swept consoles, on the same
    // axes as the alternating blocked orders below the carving.
    f.beam(x,9.681,.216,x,11.56,.426,.17,trim)
    revolve(f,feldon,[[9.027,.111],[9.091,.168],[9.186,.171],[9.263,.144],
      [9.366,.097],[9.438,.081],[9.521,.112],[9.617,.147],[9.691,.137]],
      {x,z:.252,steps:12,caps:true,range:480})
  }
}
