import {Color} from 'three'
import {costs} from '../core/inspection.js'
import {face,sides} from '../architecture/range.js'
import {reliefColour} from '../architecture/materials.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {mouldings} from '../architecture/nearby.js'
import {openingContour,glassFaces} from '../architecture/masonry/deepOpening.js'
import {archPath,section} from '../architecture/profiles.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {samples} from '../architecture/geometry/surfaces.js'

const dress=reliefColour('#dcc7a3','ashlar'),bed=reliefColour('#b8a484','ashlar')
const metal=reliefColour('#44413b','iron'),lead=reliefColour('#504d46','lead')
const pane=new Color('#708083')
const rebate=[[0,.001],[.011,.017],[.048,.017],[.048,.022],[.056,.027],[.069,.027],
  [.073,.023],[.077,.023],[.077,.034],[.091,.048],[.111,.048],[.118,.041],[.118,-.014]]
const stool=profile(-.103).projection(.215).drip(.018,.009).projection(.017)
  .fillet(.052).beak(.008,.004).fillet(.019).weather(.163,.031).points

// Taunt POX0125771. Six vertical divisions meet pointed loops under
// a scalloped fan. Lead sections, glass tint and internal splay inferred.
// The rectangular iron vent in the older library is the small pre-1960s
// casement described in Insall §3.2, not the enlarged replacement.
function leadwork(f,cut,{library=false,columns=6,rows,fan=false}){
  const [[l,b],[,spring]]=cut,r=-l,h=cut[1+((cut.length-3)/2)][1]-spring
  const glass=stoneTrace(glassFaces(f,1200)),draw=mouldings(f,380)
  glass.plane(pane,-.217,cut)
  const came=[[-.008,-.218],[-.008,-.211],[-.005,-.208],[.005,-.208],[.008,-.211],[.008,-.218]]
  const bar=[[-.016,-.209],[-.016,-.184],[-.012,-.18],[.012,-.18],[.016,-.184],[.016,-.209]]
  const stroke=(path,iron=false)=>section(path,iron?bar:came,(...p)=>draw(iron?metal:lead,...p))
  const dx=2*r/columns,dy=(spring-b)/rows
  for(let j=1;j<columns;j++)stroke([[l+j*dx,b],[l+j*dx,spring]])
  for(let j=1;j<=rows;j++)stroke([[l,b+j*dy],[r,b+j*dy]],j===rows||j%3===0)
  if(library){
    const y=b+dy,Y=y+dy*Math.min(4,rows-2)
    for(const k of sides){
      stroke([[k*dx,y],[k*dx,Y]],true)
      stroke([[-dx,k<0?y:Y],[dx,k<0?y:Y]],true)
      f.box(-dx,(k<0?y+.065:Y-.065),-.17,.044,.077,.019,metal)
    }
    f.box(dx,y+.14,-.181,.034,.078,.032,metal)
    f.cyl(dx,y+.14,-.159,.012,.012,.052,metal,12,0,Math.PI/2)
    f.box(dx-.049,y+.14,-.136,.113,.014,.012,metal)
  }
  if(!h)return
  if(fan){
    for(let j=0;j<columns;j++){
      const x=l+(j+.5)*dx
      stroke([[x-dx/2,spring-.123],[x,spring-.035],[x+dx/2,spring-.123]])
    }
    for(const t of [.28,.77])stroke(archPath(0,spring,t*r,t*h,false,14))
    for(let i=0;i<10;i++){
      const angle=i*Math.PI/10
      if(i)stroke([.28,1].map(d=>[d*r*Math.cos(angle),spring+d*h*Math.sin(angle)]))
      stroke(samples(8,t=>{
        const a=angle+t*Math.PI/10,d=.77-.113*Math.sin(t*Math.PI)
        return [r*d*Math.cos(a),spring+h*d*Math.sin(a)]
      }))
    }
  }else{
    for(let j=1;j<columns;j++){
      const x=l+j*dx
      stroke([[x,spring],[x,spring+h*Math.sqrt(1-x*x/(r*r))]])
    }
    for(let v=dy;v<h;v+=dy){
      const u=r*Math.sqrt(1-v*v/(h*h))
      stroke([[-u,spring+v],[u,spring+v]])
    }
  }
}

export function leadLight(f,{id,x,bottom,top,width,rise=width/2,rows=10,columns=6,library=false,fan=false}){
  const height=top-bottom,kind=rise===0?'square':rise===width/2?'fan':'segmental'
  f.opening({id,x,y:(top+bottom)/2,width,height,kind,rise,rows,lights:columns},()=>{
    const b=face(costs?costs.part(f,id):f,x,0),draw=mouldings(b,1200)
    const trace=stoneTrace(draw),r=width/2
    const cut=openingContour({width,sill:bottom,head:top,rise,steps:18})
    // Fill only the two reaches outside the curve. Return the bevel
    // through the thickness of the lining and widen towards the room.
    if(rise)for(const k of sides){
      const side=[...(k<0?cut.slice(1,20):cut.slice(19,-1)),[k*r,top]]
      trace.plane(dress,0,side)
      trace.plane(bed,-.16,side)
    }
    const throat=insetContour(cut,.052),glass=insetContour(cut,.073)
    trace.bevel(dress,cut,0,throat,-.062)
    trace.bevel(bed,throat,-.062,throat,-.181)
    trace.bevel(dress,throat,-.181,glass,-.193)
    trace.bevel(metal,glass,-.193,glass,-.236)
    trace.bevel(bed,glass,-.236,cut,-.405)
    trace.bevel(bed,cut,-.405,cut,-.16)
    section(cut,rebate,(...p)=>draw(dress,...p))
    course(b,dress,[[-r-.128,bottom-.087,0],[r+.128,bottom-.087,0]],stool)
    leadwork(b,glass,{library,columns,rows,fan})
    if(rise){
      const spring=top-rise
      const key=[[-.085,top-.032],[.085,top-.032],[.12,top+.145],[-.12,top+.145]]
      trace.plane(dress,.088,key)
      trace.bevel(dress,key,.088,key,-.005)
      for(const k of sides)b.box(k*(r+.049),spring,.023,.171,.074,.127,dress)
    }
  })
}
