// Wheatsheaf Yard, 1913. 11 Blue Boar Street Heritage Impact Assessment
// (2024), pp.7–12, 22–23: 1900 OS, 1910 valuation, EPW052771, lane and rear.
// 97 (Vernon) and 94 (Ducker) share one long tiled roof. Keep the two
// shorter east ranges apart at the little pair of stores on the plan.
// August 2024 panoramas rqHD7coyXa-ANmUvSCkDWQ and 0fusxPuaA0yYYmyZY0H9ZA:
// compare the pale close bars and high transom with the broader black
// lights opposite. Most low joinery is replaced. Infer its earlier form
// from the openings, upper casements and the neighbouring Town Hall.
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {face,run,sides,groundLevel,gradedSill,pi} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {wallOpening,glassFaces} from '../../architecture/masonry/deepOpening.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {section} from '../../architecture/profiles.js'
import {samples,arcSteps} from '../../architecture/geometry/surfaces.js'
import {stockSection,stockLoft} from '../../architecture/geometry/stock.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {roofStack} from '../../architecture/roofs/assembly.js'
import {laidEaves} from '../../architecture/roofs/cover.js'
import {gasLantern} from '../../architecture/lampStandards.js'

const brick=material('brick','#a35940'),tiles=material('tile','#954c3b')
const stone=material('ashlar','#b6a485'),iron=material('iron','#353533')
const pale=material('paint','#e1d9c5'),black=material('paint','#303533')
const pane=reliefColour('#4b5758'),clay=reliefColour('#aa553b','brick')
const faceDepth=.31
const weather=stockSection('sheaf-works/weather',[
  [-.5,-.5],[.21,-.5],[.25,-.36],[.31,-.36],[.35,-.5],[.467,-.5],
  [.5,-.45],[.5,.19],[.474,.24],[-.25,.5],[-.5,.5]])
const lip=stockSection('sheaf-works/sill',[
  [-.5,-.5],[.47,-.5],[.5,-.44],[.5,.074],[.46,.17],[-.5,.5]])

// Alternate hands on the two reveals. Roll the bullnose back into
// the facework and take each bed round the arris to the door stop.
function jamb(hand){
  const arc=samples(6,t=>[.024-.024*Math.sin(t*pi/2),-.024+.024*Math.cos(t*pi/2)])
  const block=[...arc,[0,-.168],[.009,-.168],[.009,-.026],[.029,-.004],[.029,0]]
  const rings=sides.map(y=>block.map(([x,z])=>[hand*(x/.029-.5),y/2,z/.168+.5]))
  return stockLoft('sheaf-works/jamb-'+hand,rings)(material('tile','#a55a40'))
}
const corners=sides.map(jamb)
// The opening has a true segmental soffit. Ease the projecting jamb
// round a bullnose, then step back for the bed of the fixed frame.
function reveal(f,x,width,foot,spring,rise){
  const g=face(f,x,0),r=width/2,R=(r*r+rise*rise)/(2*rise),centre=spring+rise-R
  const angle=Math.asin(r/R),count=2*arcSteps(R,angle,.00045)
  const arc=(a,d)=>[(R+d)*Math.sin(a),centre+(R+d)*Math.cos(a)]
  const curve=d=>{
    const half=Math.asin((r+d)/(R+d))
    return samples(count,t=>arc(half*(2*t-1),d))
  }
  const roll=samples(5,t=>[.024*(1-Math.cos(pi*t/2)),.024*(1-Math.sin(pi*t/2))])
  const layers=[...roll,[.178,0],[.189,.011],[faceDepth,.011]].map(([depth,d])=>
    ({depth,cut:[[-r-d,foot],...curve(d),[r+d,foot]]}))
  const {draw}=wallOpening(g,{width:width+.12,base:foot,top:spring+rise+.055,
    depth:faceDepth,layers,front:brick,lining:reliefColour(brick),endCaps:false})
  const beds=Math.round((spring-foot)/.076),pitch=(spring-foot)/beds
  for(const [i,k] of sides.entries())for(let j=0;j<beds;j++)
    g.box(k*(r+.0115),foot+(j+.5)*pitch,-.081,.029,pitch-.008,.168,corners[i])
  // The inner edge is radial right through to the rebate. Keep the
  // undercut on the end bricks and the joints visible from below.
  const n=2*Math.round(R*angle/.076)+1
  for(let i=0;i<n;i++){
    const a=(i*2/n-1)*angle+.0037/R,b=((i+1)*2/n-1)*angle-.0037/R
    const point=(v,d,z)=>[...arc(v,d),z]
    const strip=[[.225,-.002],[.225,.004],[.222,.007],[.003,.007],[-.002,.003],
      [-.002,-.027],[.017,-.036],[.017,-.174],[.019,-.179]]
    const colour=i%4?clay:reliefColour('#9d4e37','brick')
    for(const v of [a,b]){
      const end=strip.map(([d,z])=>point(v,d,z))
      for(let j=1;j<end.length-1;j++)draw(colour,end[0],end[j],end[j+1])
    }
    for(let j=1;j<strip.length;j++){
      const p=strip[j-1],q=strip[j]
      draw(colour,point(a,...p),point(a,...q),point(b,...q),point(b,...p))
    }
  }
  return {g,draw,curve}
}

// Rolled T sections backed by the glass flange, with a sloping bed
// of putty either side of the narrow outside edge. A deeper horizontal
// takes the shorter ventilators, stopping at the jamb on both sides.
function light(f,id,x,foot,width,height,lights,rows,paint){
  const r=width/2,top=foot+height,rise=.044+.027*width,spring=top-rise
  f.opening({id,kind:'segmental',x,y:(foot+top+.055)/2,width:width+.12,
    height:height+.055,lights,rows,rise,trim:paint},()=>{
    const {g,draw,curve}=reveal(f,x,width,foot,spring,rise)
    const trim=reliefColour(paint),stroke=(p,profile)=>section(p,profile,(...q)=>draw(trim,...q))
    const glass=[[-r+.03,foot+.042],...curve(-.032),[r-.03,foot+.042]]
    stoneTrace(glassFaces(g,1600)).plane(pane,-.227,glass)
    g.box(0,(spring+foot)/2,-.283,width,height,.032,'#292824')
    stroke([[-r,foot],...curve(0),[r,foot]],
      [[.006,-.245],[.006,-.179],[-.013,-.179],[-.017,-.173],[-.032,-.173],
        [-.034,-.18],[-.034,-.206],[-.046,-.222],[-.046,-.233],[-.034,-.245]])
    const bar=[[-.022,-.232],[-.022,-.222],[-.009,-.211],[-.009,-.188],
      [-.006,-.185],[.006,-.185],[.009,-.188],[.009,-.211],[.022,-.222],[.022,-.232]]
    const rail=bar.map(([u,v])=>[u*1.72,v+.007])
    const mid=spring-(height-rise)*.196,span=width-.072
    const divides=Array.from({length:lights+1},(_,i)=>span*(i/lights-.5))
    stroke([[-r,foot+.036],[r,foot+.036]],rail)
    stroke([[-r+.032,mid],[r-.032,mid]],rail)
    for(const a of divides.slice(1,-1)){
      stroke([[a,foot+.056],[a,mid-.016]],bar)
      stroke([[a,mid+.016],[a,top-.031-rise*(a/r)**2]],bar)
    }
    for(let j=1;j<rows-1;j++){
      const y=foot+.058+(mid-foot-.058)*j/(rows-1)
      for(let i=0;i<lights;i++)stroke([[divides[i]+.008,y],[divides[i+1]-.008,y]],bar)
    }
    if(lights>4){
      // The two short central ventilators have their own frames within
      // the fixed light. Pivot ends sit in lugs on the stout transom.
      const outer=span/2-span/lights
      for(const k of sides){
        const l=k<0?-outer:.018,u=k<0?-.018:outer,low=mid+.033
        const over=a=>top-.049-rise*(a/r)**2
        stroke([[l,low],[l,over(l)],...samples(9,t=>{
          const a=l+(u-l)*t
          return [a,over(a)]
        }).slice(1),[u,low],[l,low]],bar.map(([a,z])=>[a,z+.021]))
        for(const a of [l+.067,u-.067]){
          g.box(a,mid+.019,-.165,.033,.068,.022,paint)
          g.cyl(a,mid+.032,-.153,.009,.009,.045,paint,12,pi/2)
          g.ball(a,mid-.004,-.151,.004,.004,.004,iron)
        }
      }
    }
    // Brick-on-edge sill with individually sloping noses and a
    // projecting painted timber weathering beneath the lower rail.
    const n=Math.round((width+.052)/.076),pitch=(width+.052)/n
    g.box(0,foot-.062,-.081,width+.052,.107,.235,material('render','#978476'))
    for(let i=0;i<n;i++)g.box((i+.5-n/2)*pitch,foot-.06,-.07,pitch-.006,.117,.23,
      lip(material('tile',i%3?'#915341':'#834c3e')))
    g.box(0,foot+.023,-.11,width,.082,.253,weather(paint))
  })
}

function entrance(f,id,x,width,paired=false){
  const sill=gradedSill(f,x,width,.13),h=2.22,fan=.493,head=sill+h+fan
  const clear=width+.194
  f.aperture({x,width:clear+.12,base:sill,top:head+.224})
  const {g}=reveal(f,x,clear,sill,head+.097,.072)
  g.box(0,head+.107,-.237,clear,.14,.052,black)
  f.door({id,x,z:-.206,width,height:h,sill,trim:black,paint:'#534030',
    kind:paired?'boarded':'panelled',paired,fanlight:'square',fanHeight:fan})
  g.box(0,sill-.225,-.073,clear+.12,.328,.422,weather(stone))
}

function range(id,from,to,depth,eaves,rise,hip=false){
  const site={id:'blue-boar/'+id,period:1913,from,to,depth,eaves,wall:brick,gableEnds:sides,
    frontDepth:faceDepth,rearDepth:faceDepth,endDepth:{'-1':faceDepth,1:faceDepth},
    roof:{kind:hip?'hipped':'pitched',rise,cover:tiles},eavesTrim:!hip,
    source:'Heritage Impact Assessment 11 Blue Boar Street (2024), pp.7–12, 22–23. OS 1900, district valuation 1910, Britain from Above EPW052771, Minn POX0145251. EA 1 m DSM and Street View Aug 2024 for surviving openings.',
    inferred:'Opening spacing, pre-conversion joinery, warehouse partitions, stack and roof heights.'}
  return streetRange(site,undefined,hip?warehouseRoof:undefined)
}

// The old south end reads nearly blind on EPW052771. Retain the hip
// recorded in the assessment, omit the later projecting timber oriel.
function warehouseRoof(f,{width:w,depth:d,eaves:h,rise,colour}){
  const fall=2*rise/d,out=.144,run=d/2+out,top=h+rise+.09
  const x=w/2-8.82,z=-d/2
  const stack=roofStack(f,{x,z,width:1.01,depth:.54,flues:2,base:top-1.21,
    shoulder:top-.51,sill:top+.374,top:top+.984,colour:reliefColour(brick)})
  roofPlanes(f,{wings:[{x:-out/2,z,width:w+out,depth:2*run,y:top-run*fall,rise:run*fall,hip:[run,0]}],
    colour,thickness:.152,openings:[stack]})
  f.gable(w/2-.112,h,z,.224,rise,d,brick)
  const y=top-run*fall,left=-w/2-out
  for(const k of sides)laidEaves(f,[k>0?left:w/2,y,z+k*run],[k>0?w/2:left,y,z+k*run],fall,colour)
  laidEaves(f,[left,y,-d-out],[left,y,out],fall,colour)
}

function ironwork(f,h,pipes,hip=false){
  const lip=h-.137,z=hip?.187:.161
  if(hip){
    f.box(0,h-.154,.027,f.w+.16,.176,.144,black)
    f.box(0,h-.221,.051,f.w+.16,.039,.111,weather(black))
  }
  eavesGutter(f,f.w,lip,z)
  for(const x of pipes)fallPipe(f,x,lip,groundLevel(f,x,.2),z,.125)
}
function footing(f,mitres,colour=brick){
  const end=mitres[0]&&mitres[1]
  f.course({y:-.227,height:1.266,z:-.013,depth:.086,material:colour,
    from:-f.w/2-(end?0:.03*mitres[0]),to:f.w/2+(end?0:.03*mitres[1])})
  f.moulding({y:0,mitres,colour,profile:[[-.021,.406],[.03,.406],
    [.043,.409],[.043,.469],[.039,.475],[.002,.501],[-.021,.501]]})
}
function string(f,h,mitres=[0,0]){
  f.moulding({y:h,mitres,colour:brick,profile:[[-.032,-.112],[.036,-.112],[.036,-.061],[-.032,-.061]]})
  f.moulding({y:h,mitres,colour:stone,profile:[[-.032,-.061],[.045,-.061],[.049,-.052],
    [.056,-.052],[.059,-.061],[.07,-.061],[.073,-.057],[.073,.028],[.068,.035],[-.032,.061]]})
}

function lamp(f,x){
  const y=2.65
  f.box(x,y-.18,.027,.124,.617,.052,iron)
  for(const k of sides)for(const j of sides)
    f.cyl(x+k*.039,y-.18+j*.256,.06,.009,.012,.023,iron,6,0,pi/2)
  f.box(x,y,.308,.033,.043,.556,iron)
  f.beam(x,y-.399,.049,x,y-.018,.441,.028,iron)
  f.cyl(x,y+.052,.525,.055,.067,.093,iron,20)
  gasLantern(face(f,x,.525,pi/4),{y:y+.418,h:.373,r:.212,base:.143,tint:'#ffdfa2'})
}

function warehouses(){
  const h=8.87
  const {front:f,rear,left}=range('warehouses',[438.4,372.5],[434.21,352.48],4.6,h,2.114,true)
  // Work northwards. A pair of broad lights by the inn, then a
  // narrower one and a second delivery door in the longer tenancy.
  entrance(f,'97-store',9.02,1.196)
  entrance(f,'94-loading',.74,1.66,true)
  entrance(f,'94-store',-8.82,1.15)
  for(const [i,[x,width]] of [[6.17,2.22],[3.17,2.18],[-1.6,1.42],[-4.51,2.36],[-6.815,1.39]].entries())
    light(f,'bench-'+i,x,.984,width,1.897,Math.round(width/.29),4,pale)
  for(const [i,x] of [9.02,6.17,3.17,.74,-1.6,-4.51,-6.815,-8.82].entries()){
    const width=i===0||i===7?1.08:i===4||i===6?1.31:1.716
    light(f,'first-'+i,x,4.07,width,1.87,width>1.4?4:3,4,pale)
    if(i!==4)light(f,'top-'+i,x,6.88,width-.166,1.481,width>1.4?4:2,3,pale)
  }
  // The high almost windowless back is important seen from the
  // Town Hall. Keep the stair lights tight to the public house.
  for(const [i,y] of [1.47,4.52,7.021].entries())
    light(rear,'rear-'+i,-8.86,y,.903,1.262,2,3,pale)
  for(const wall of [f,rear,left]){
    footing(wall,wall===f?[1,0]:wall===rear?[0,1]:[1,1])
    ironwork(wall,h,wall===f?[4.68,-2.82,-9.82]:wall===rear?[-8.12,9.28]:[],true)
  }
  // The blocked ground-level opening and surviving narrow light on
  // p.22 are below the return of the old string (p.23). Read the
  // square patch down to the flags as a service door in 1913.
  entrance(left,'94-yard',-1.046,.919)
  light(left,'94-yard-light',1.304,.89,.672,1.758,2,3,pale)
  string(f,3.316,[1,0])
  string(left,3.316,[0,1])
  lamp(f,1.893)
  lamp(f,-7.804)
}

// Two narrow service compartments interrupt the east eaves (1910
// valuation). The jambs and meeting ledges each serve one pair of
// doors. Roof falls to the court behind. Heights and locks inferred.
function stores(from,to){
  const s=run(...from,...to),a=s.w/2,d=3.68,h=2.483
  const model=building(s,{id:'blue-boar/service-stores',period:1913,width:s.w,depth:d,eaves:h,wall:brick,
    source:'1910 valuation, 11 Blue Boar Street Heritage Impact Assessment p.8.',
    inferred:'Party wall, low roof and two pairs of boarded doors.'})
  const f=model.elevation('front',s)
  f.block(0,-d/2,f.w,d)
  f.box(0,.774,-d/2-.139,f.w,2.95,d-.278,brick)
  for(const x of [-a+.09,0,a-.09])f.box(x,.852,-.141,.182,3.04,.282,brick)
  for(const k of sides){
    const x=k*a/2
    f.door({id:'store-'+k,x,z:-.157,width:a-.363,height:2.064,
      sill:gradedSill(f,x,a-.18,.11),paint:'#494136',trim:black,kind:'boarded',paired:true})
    f.box(x,2.306,-.114,a-.169,.212,.219,brick)
    f.box(x,-.036,-.036,a-.179,.24,.329,weather(stone))
  }
  f.box(0,h-.134,-d/2,f.w,.188,d+.07,material('lead','#77777b'),0,0,-.051)
  f.box(0,h-.062,-.066,f.w,.153,.369,weather(stone))
  const back=face(f,0,-d,pi)
  eavesGutter(back,f.w,h-.248,.087)
  fallPipe(back,-a+.211,h-.248,groundLevel(back,-a+.211),.087)
}

function east(){
  const first=[435.56,348.32],last=[440.56,372.02]
  const at=t=>[first[0]+t*5,first[1]+t*23.7]
  const {front:f,rear,right:yardEnd}=range('store-96',first,at(.364),4.1,6.67,1.77)
  for(const [i,x] of [-2.96,-.31,2.83].entries()){
    if(i===1)entrance(f,'96-store',x,1.173)
    else light(f,'yard-'+i,x,1.055,2.056,1.698,4,3,black)
    light(f,'upper-'+i,x,4.019,i===1?1.234:1.941,1.822,i===1?2:4,3,black)
    light(rear,'court-'+i,-x,4.015,1.37,1.62,3,3,black)
  }
  string(f,3.191)
  for(const wall of [f,rear]){
    footing(wall,wall===f?[0,1]:[1,0])
    ironwork(wall,6.67,[wall.w/2-.21])
  }
  footing(yardEnd,[1,1])
  stores(at(.364),at(.477))
  // Keep the warehouse square at the south-east corner of the walk.
  // The splayed return visible beyond the yard follows later work.
  const {front:g,right,rear:back}=range('store-92',at(.477),last,4.3,9.81,2.207)
  entrance(g,'92-store',-5.173,1.182)
  entrance(g,'92-loading',.128,1.975,true)
  for(const [i,x] of [-5.13,-2.913,.128,2.963,4.986].entries()){
    if(i!==0&&i!==2)light(g,'lower-'+i,x,.91,i===1?1.371:1.293,1.898,4,5,black)
    for(const [j,foot] of [4.063,7.112].entries()){
      const w=i===2?1.835:1.251
      light(g,'store-'+j+'-'+i,x,foot,w,1.939,i===2?4:2,4,pale)
      if(i!==0)light(back,'rear-'+j+'-'+i,-x,foot,w,1.819,3,4,black)
    }
  }
  for(const k of sides){
    const x=k*.882
    light(right,'floor-'+k,x,1.033,1.24,1.735,4,4,black)
    light(right,'first-'+k,x,4.062,1.039,1.792,2,4,pale)
    light(right,'top-'+k,x,7.384,1.072,1.859,2,3,pale)
  }
  for(const wall of [g,right,back])footing(wall,wall===g?[0,1]:wall===back?[1,0]:[1,1],stone)
  for(const wall of [g,back])ironwork(wall,9.81,[-4.102,1.693])
  string(g,3.312,[0,1])
  string(right,3.312,[1,0])
}

export function sheafWorks(){
  warehouses()
  east()
}
