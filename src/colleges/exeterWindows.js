import {Color} from 'three'
import {costs} from '../core/inspection.js'
import {hoodMould} from '../architecture/hood.js'
import {mouldings} from '../architecture/nearby.js'
import {archPath} from '../architecture/profiles.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {face,sides} from '../architecture/range.js'

// Scott's Broad Street range, April 2026 Street View 12wCBYyeuzQY8HjEfOuqdg.
// The square sash is behind the carved cusps. Blind trefoils occupy the
// central spandrel downstairs, a pointed recess spans both attic lights.
const honey=new Color('#baa17e'),edge=new Color('#decaab'),shade=new Color('#847059')
const splay=new Color('#ae9068')
const paint='#ede9d9',trim='#d8c4a2'

// Small stone label stops. Taper the cheeks into a chin and cut back the
// eye sockets under the brow. The individual likenesses are conjectural.
function head(quad,x,y,k){
  const pt=(u,v,z)=>[x+u*k,y+v,z]
  const bands=[[.097,.079,.151],[.047,.094,.19],[.012,.077,.16],[-.044,.071,.173],[-.093,.046,.151]]
  for(let i=1;i<bands.length;i++){
    const [t,w,d]=bands[i-1],[b,r,z]=bands[i]
    quad(i===2?shade:edge,pt(-w,t,d),pt(w,t,d),pt(r,b,z),pt(-r,b,z))
    for(const j of sides)quad(honey,pt(j*w,t,d),pt(j*r,b,z),pt(j*r,b,.069),pt(j*w,t,.069))
  }
  for(const j of sides){
    quad(edge,pt(.066*j,.089,.16),pt(.109*j,.119,.116),pt(.109*j,.021,.124),pt(.073*j,-.042,.138))
    quad(honey,pt(0,.041,.19),pt(.021*j,-.024,.172),pt(0,-.029,.213))
    quad(shade,pt(.026*j,.009,.168),pt(.059*j,.014,.168),pt(.045*j,-.004,.169))
  }
  quad(shade,pt(-.03,-.049,.173),pt(.029,-.049,.173),pt(.015,-.06,.17),pt(-.015,-.06,.17))
  quad(edge,pt(-.095,.086,.164),pt(.095,.086,.164),pt(.075,.125,.09),pt(-.075,.125,.09))
}

// A half-light traced from the pointed crown to the outer jamb. Preserve
// the little re-entrant corner where the side lobe meets the main arch.
const cusp=[[0,1],[.45,.79],[.62,.57],[.61,.405],[.813,.35],[.955,.19],[1,0]]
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

function foil(y,r,lobes=3){
  return Array.from({length:6*lobes},(_,i)=>{
    const a=i*Math.PI/(3*lobes),d=r*(.78+.22*(lobes===3?Math.sin(3*a):Math.cos(4*a)))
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
    return [[-w,bottom+inset],...archPath(0,spring,w,.965-inset,true,5),[w,bottom+inset]]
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
    bevel(honey,openings[i],-.158,back,-.294)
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
    const sash={...item,width:2*w-(attic?0:.046),height:t-b+2*lift,record:f.describe&&item}
    f.box(x,y+lift,-.292,sash.width,sash.height,.06,{window:sash})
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
    bevel(attic?honey:splay,openings[i],faceZ,rebate,throat)
    bevel(shade,rebate,throat,rebate,-.357)
    if(!attic)bevel(splay,holes[i+3],faceZ,cornerLight(k,w,t,true),-.357)
  }
  if(!attic){
    wall.box(0,y-h-.049,-.018,width+.079,.098,.213,trim)
    const back=foil(t-.184,.118)
    bevel(shade,holes[2],faceZ,back,-.257)
    plane(edge,-.257,back)
    hoodMould(wall,{spring:y+h+.083,radius:r+.09,drop:.586,thickness:.103,colour:trim})
    for(const k of sides){
      const u=k*(r+.09)
      wall.box(u,y+h-.513,.068,.173,.162,.157,trim)
      head(quad,u,y+h-.575,k)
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
