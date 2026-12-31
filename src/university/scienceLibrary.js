import {building} from '../architecture/building.js'
import {facade} from '../core/facade.js'
import {run,face,pi,sides,pitch} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {section} from '../architecture/profiles.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {carving} from '../architecture/ornament/relief.js'
import {samples} from '../architecture/geometry/surfaces.js'
import {fallPipe} from '../architecture/roofs/eavesIron.js'

// Jackson, 1901 (JOJ 22 June 1901 p8, NHLE 1047093). Doulting
// ashlar. Exclude Worthington's 1933-34 wing along Parks Road and
// the modern glass link. Keep the early OS footprint, EA ridge 14–16 m.
// POX0250443 looking west and Street View July 2026 at 465.36,-325.60
// and 484.31,-332.73. Six complete arches survive between the link
// and east pavilion. Retain the two further bays of the reconstructed
// range and paired west windows as estimates. Carry the surviving
// sections around that end. Original grilles and pane sizes uncertain.
const wall=material('ashlar','#d2bb97'),cut=material('ashlar','#dfc9a5'),bed=material('ashlar','#b59c77')
const iron=material('iron','#3f4038'),glass=reliefColour('#3d5058'),lead=material('lead','#757776')
const sill=profile(-.167,-.119,.0007).projection(.261).drip(.023,.011).projection(.031)
  .ovolo(.013,.014).fillet(.017).projection(-.006).fillet(.005).projection(.006)
  .fillet(.036).weather(.147,.047).points
const cornice=profile(-.133,-.433,.0008).projection(.212).ovolo(.067,.084)
  .projection(.039).fillet(.03).projection(-.009).fillet(.009).projection(.009)
  .fillet(.048).cavetto(.111,.079).projection(.094).drip(.026,.014).projection(.075)
  .fillet(.084).ovolo(.019,.022).fillet(.027).weather(.422,.05).points
const water=profile(-.068,-.203,.0008).projection(.144).astragal(.016).fillet(.014)
  .projection(.074).drip(.026,.012).projection(.039).ovolo(.017,.016).fillet(.08)
  .weather(.244,.059).points

// Three lights under *one* segmental head. The outside mullions
// stop short of the central pair as the soffit falls away.
function segment(r,height,rise){
  const R=rise&&(r*r+rise*rise)/(2*rise)
  return x=>R?height-R+Math.sqrt(Math.max(0,R*R-x*x)):height
}
const lower={r:.927,h:2.683,rise:.204,n:2,split:1.627,grille:true}
const middle={r:1.174,h:2.872,rise:0,n:3,split:1.678}
const upper={r:1.174,h:2.617,rise:.442,n:3,split:1.461}

function glazing(g,{r,h,rise,n,split,grille}){
  const head=segment(r,h,rise),draw=mouldings(g,1200)
  const trace=stoneTrace(draw),glaze=stoneTrace(glassFaces(g,1200))
  const pieces=[],pitch=(2*r-.086)/n
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*pitch,a=x-pitch/2+.064,b=x+pitch/2-.064
    pieces.push([[a,.086],[a,split-.063],[b,split-.063],[b,.086]])
    pieces.push([[a,split+.063],...samples(rise?10:1,t=>{
      const u=a+(b-a)*t
      return [u,head(u)-.097]
    }),[b,split+.063]])
  }
  const outer=[[-r,0],...samples(rise?32:1,t=>{
    const x=r*(t*2-1)
    return [x,head(x)]
  }),[r,0]]
  if(rise){
    for(const k of sides){
      const line=outer.slice(1,-1).filter(([x])=>k*x>=0)
      trace.plane(wall,0,[...line,[k*r,h]])
    }
  }
  trace.bevel(bed,outer,0,outer,-.112)
  trace.plane(cut,-.112,outer,pieces)
  for(const [i,field] of pieces.entries()){
    const throat=insetContour(field,.033),lip=insetContour(field,.048)
    trace.bevel(cut,field,-.112,throat,-.152)
    trace.bevel(wall,throat,-.152,throat,-.293)
    trace.bevel(iron,throat,-.293,lip,-.31)
    trace.bevel(iron,lip,-.31,lip,-.328)
    glaze.plane(glass,-.328,lip)
    const [[a,y],[,u]]=lip,b=lip.at(-1)[0],v=lip.at(-2)[1]
    const fillet=carving(g,{colour:iron,range:185})
    const rows=i%2?4:6,cols=grille?4:3
    for(let j=1;j<cols;j++){
      const x=a+(b-a)*j/cols,t=i%2===1?head(x)-.141:u
      fillet.block(x,(y+t)/2,-.329,.013,t-y,.021,.002)
    }
    for(let j=1;j<rows;j++){
      const t=y+(Math.min(u,v)-y)*j/rows
      fillet.block((a+b)/2,t,-.328,b-a,.013,.022,.002)
    }
  }
  section(outer,[[0,-.011],[0,.018],[.014,.032],[.027,.032],[.027,.027],[.034,.027],
    [.034,.032],[.137,.032],[.163,.011],[.163,-.015]],(...p)=>draw(cut,...p))
  course(g,cut,[[-r-.12,0,0],[r+.12,0,0]],sill)
  if(!grille)return
  const bars=carving(g,{colour:iron,range:260})
  for(let j=-5;j<=5;j++){
    const x=j*.168,t=head(x)-.289
    bars.block(x,t/2,.059,.021,t,.022,.003)
    for(const k of sides)bars.tube([[x,t-.037,.068],[x+k*.042,t-.018,.068],
      [x+k*.066,t+.019,.068],[x+k*.068,t+.055,.068]],.008)
    bars.oval(x,t+.039,.069,.011,.043,.012,6)
    for(const y of [.161,split-.032])bars.oval(x,y,.093,.012,.012,.007,6)
  }
  for(const y of [.161,split-.032]){
    bars.block(0,y,.027,r*2+.231,.032,.033,.004)
    for(const k of sides)bars.block(k*(r+.091),y,-.022,.044,.122,.073,.006)
  }
}

function arcade(g){
  const draw=mouldings(g,1200),cap=carving(g,{colour:cut,range:640})
  const head=segment(1.765,11.406,1.623)
  const path=samples(46,t=>{
    const u=1.765*(t*2-1)
    return [u,head(u)]
  })
  section(path,[[0,-.018],[0,.139],[.019,.157],[.133,.157],[.133,.175],[.142,.181],
    [.157,.181],[.157,.175],[.164,.175],[.164,.181],[.194,.181],[.21,.159],[.21,-.04]],
    (...p)=>draw(cut,...p))
  for(const y of [11.438,3.342]){
    cap.slab([[-.097,y-.042],[-.162,y+.352],[.162,y+.352],[.097,y-.042]],.006,.195,.008)
  }
  for(const k of sides){
    cap.block(k*1.891,8.615,-.029,.26,2.336,.194,.007)
    cap.block(k*1.877,9.774,-.021,.353,.104,.254,.007)
    cap.block(k*.377,7.863,-.031,.088,.81,.087,.009)
  }
  cap.tint(iron).block(0,7.833,.003,.337,.147,.013,.004)
}

function buttress(f,x){
  f.box(x,1.551,.179,.786,4.684,.562,wall)
  f.box(x,5.91,.171,.688,3.644,.493,wall)
  f.box(x,8.876,.196,.833,2.298,.451,bed)
  for(const [y,w] of [[.684,.93],[3.768,.809],[4.297,.967],[7.844,.836],[9.968,.891]]){
    const a=w/2
    course(f,cut,[[x-a,y,-.031],[x-a,y,.416],[x+a,y,.416],[x+a,y,-.031]],water)
  }
  f.gable(x,10.02,.237,.544,.31,.82,cut,pi/2)
  for(const k of sides)f.beam(x,10.359,.534,x+k*.467,10.005,.534,.071,bed)
}

function glazingRow(f,bays,end=false){
  for(const [name,spec,y] of [['basement',lower,.737],['middle',middle,4.355],['upper',upper,8.228]]){
    const mounts=[]
    for(const [i,x] of bays.entries()){
      f.opening({id:name+'-'+(i+1),kind:spec.rise?'segmental':'square',x,y:y+spec.h/2,width:2*spec.r,
        height:spec.h,rise:spec.rise,lights:spec.n,bars:1},()=>mounts.push({x,y}))
    }
    repeatRelief(f,mounts,g=>glazing(g,spec))
  }
  repeatRelief(f,bays.map(x=>({x})),arcade)
  const step=bays[1]-bays[0]
  for(let j=0;j<=bays.length;j++){
    const x=bays[0]+step*(j-.5)
    buttress(f,x)
    if(j%2===0&&!end)fallPipe(f,x+(j===bays.length?-.655:.655),11.883,.027,.366,.217)
  }
}

function pavilion(f,entrance){
  if(entrance){
    f.door({id:'entrance',x:0,width:1.58,sill:.118,height:2.592,paired:true,kind:'panelled',
      paint:'#644032',trim:'#decca2',fanlight:'square',fanHeight:.515})
    f.box(0,3.36,.093,2.072,.162,.342,cut)
    for(const k of sides)f.opening({id:k<0?'left':'right',kind:'square',x:k*1.334,y:2.078,width:.472,height:1.951,lights:1,bars:0})
  }else{
    f.opening({id:'basement',kind:'segmental',x:0,y:.737+lower.h/2,width:lower.r*2,height:lower.h,
      rise:lower.rise,lights:2,bars:1},()=>repeatRelief(f,[{y:.737}],g=>glazing(g,lower)))
  }
  for(const [name,spec,y] of [['middle',middle,4.355],['upper',upper,8.228]]){
    f.opening({id:name,kind:spec.rise?'segmental':'square',x:0,y:y+spec.h/2,width:spec.r*2,height:spec.h,
      rise:spec.rise,lights:spec.n,bars:1},()=>repeatRelief(f,[{y}],g=>glazing(g,spec)))
  }
  arcade(f)
  const arc=segment(f.w/2,13.637,1.116)
  const head=samples(52,t=>[(t-.5)*f.w,arc((t-.5)*f.w)])
  const draw=mouldings(f,1200)
  const panel=[[-f.w/2,12.318],...head,[f.w/2,12.318]]
  stoneTrace(draw).plane(wall,.007,panel)
  stoneTrace(draw).bevel(wall,panel,.007,panel,-1.06)
  section(head,[[-.041,-.77],[-.041,.074],[.004,.139],[.072,.139],[.087,.104],[.087,-.77]],(...p)=>draw(cut,...p))
}

export function scienceLibrary(){
  const m=run(446.9,-328.2,493.3,-344.63)
  const w=m.w,d=11.1,height=12.521,step=4.81,span=8*step,side=(w-span)/2
  const model=building(m,{id:'university-museum/science-library',period:1907,width:w,depth:d,eaves:height,wall,
    source:'OS north. JOJ 22 June 1901, 8. NHLE 1047093. POX0250443. Street View July 2026.',
    inferred:'Western and rear elevations estimated from the surviving Jackson wing. No 1930s Parks Road extension.'})
  function host(id,g,width){
    const f=model.elevation(id,g,{width,base:-1.42,top:height})
    f.cut=facade(f,width,height,-1.42,wall,.427)
    return f
  }
  m.box(0,(height-1.42)/2,-d/2,w-.854,height+1.42,d-.854,wall)
  m.block(0,-d/2,w,d)
  pitch(m,0,11.46,-d/2,w,d,3.21,'#697372',wall)
  for(const k of sides){
    const g=k>0?m:face(m,0,-d,pi),name=k>0?'south':'north'
    const f=host(name,g,span)
    glazingRow(f,Array.from({length:8},(_,i)=>(i-3.5)*step))
    for(const t of sides){
      const x=t*(span+side)/2
      const p=host(name+(t<0?'-left':'-right'),face(g,x,.59),side)
      g.box(x,(height-1.42)/2,-.09,side,height+1.42,.545,wall)
      pavilion(p,k>0&&t>0)
    }
    const end=host(k<0?'west':'east',face(m,k*w/2,-d/2,k*pi/2),d-.854)
    glazingRow(end,[-2.38,2.38],true)
    const a=w/2
    for(const [y,lip] of [[3.779,water],[4.297,water],[7.469,water],[12.074,cornice],[height,water]]){
      course(g,cut,[[-a,y,-d/2],[-a,y,.59],[-span/2,y,.59],[-span/2,y,0],
        [span/2,y,0],[span/2,y,.59],[a,y,.59],[a,y,-d/2]],lip)
    }
    g.box(0,height+.021,.024,w,.054,.132,lead)
  }
}
