import {repeatRelief} from '../../architecture/nearby.js'
import {retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {face,pi,gradedSill,groundLevel,sides,stack} from '../../architecture/range.js'
import {facingDepth} from '../../core/facade.js'
import {wall,coping,dress,loop,iron} from './countyHallStone.js'
import {roofFootprint,roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {leadRoof,ridgeLight} from '../../architecture/roofs/leadRoof.js'

// The roof deck is a separate plane. Stop the body below the roof
// light curb. A complete skin on each return allows the Assize and
// Nisi Prius sides to be opened independently.
export function range(s,id,width,depth,eaves,source,base=-3){
  const model=building(s,{id:'county-hall/'+id,period:1907,source,width,depth,eaves,base,wall})
  const d=facingDepth
  s.box(0,(base+eaves)/2,-depth/2,width-2*d,eaves-base,depth-2*d,wall)
  s.block(0,-depth/2,width,depth)
  return {model,s,width,depth,eaves,
    front:model.elevation('front',s,{skin:true}),
    rear:model.elevation('rear',face(s,0,-depth,pi),{skin:true}),
    east:model.elevation('east',face(s,-width/2,-depth/2,-pi/2),{width:depth-2*d,skin:true}),
    west:model.elevation('west',face(s,width/2,-depth/2,pi/2),{width:depth-2*d,skin:true})}
}

const plan='AHC/10019 fig.7 & fig.A4.1, OCC October 1910 valuation survey'
const slate='#5c5a57'

// Separate roofs for the Crown Court, Hall and Nisi Prius. EA 1 m DSM
// perpendicular to the ridges, c.72.1 m AOD at the parapet, 73.4 on the
// two flanks and 74.2 on the central light. Infer the hips and flashing
// below the sightline from New Road.
function courtRoof({s,width,depth,eaves}){
  const y=eaves+.014,z=-depth/2
  const support=roofFootprint({width,depth,z})
  const light=ridgeLight(face(s,0,z,pi/2),{x:0,z:0,y,width:7.17,depth:3.53,rise:1.154,upstand:.371,bars:11})
  light.plan=light.plan.map(([x,v])=>[v,z-x])
  leadRoof(s,{support,y,openings:[light],edges:support.map(()=>({
    depth:.328,gutter:.19,
    parapet(f,{length}){
      f.box(0,y+.277,-.164,length,.593,.328,wall)
      f.box(0,y+.596,-.154,length+.084,.142,.417,coping)
    }
  }))})
  roofPlanes(s,{wings:sides.map(k=>({x:10.215*k,z,y:y+.089,yaw:pi/2,
    width:depth-1.08,depth:10.088,rise:1.85,hip:3.367})),colour:slate,thickness:.086})
}

function sash(f,id,x,y,width=1.095,height=1.706,round=false){
  y=Math.max(y,gradedSill(f,x,width,.276)+height/2)
  f.opening({id,x,y,width,height,kind:round?'fan':'sash',lights:3,rows:4})
  if(!round)f.box(x,y+height/2+.103,.016,width+.367,.186,.173,dress)
  f.box(x,y-height/2-.094,.032,width+.265,.138,.298,coping)
}

function entry(f,x){
  const sill=gradedSill(f,x,1.11,.128)
  f.door({id:'service',x,width:1.11,sill,height:2.164,fanlight:'square',fanHeight:.295,paint:'#52473d'})
  f.box(x,sill-.148,.146,1.37,.278,.417,coping)
}

function drain(f,x,y){
  const low=groundLevel(f,x,.123)
  f.cyl(x,(low+y)/2,.099,.062,.071,y-low,iron,7)
  const brackets=retain(f,'pipe-and-hopper')
  brackets.box(x,y,.123,.252,.268,.253,iron)
  for(let h=y-.284;h>low;h-=2.61)brackets.box(x,h,.087,.184,.085,.165,iron)
}

function offices(s,id,l,r,front,back,eaves,rise,hip){
  const w=r-l,d=front-back,a=face(s,(l+r)/2,front)
  const b=range(a,id,w,d,eaves,plan,-3.49),z=-d/2
  const cross=d>w
  const width=cross?d:w,depth=cross?w:d
  roofPlanes(a,{wings:[{width:width-.36,depth:depth-.36,hip,z,y:eaves+.082,yaw:cross?pi/2:0,rise}],
    colour:slate,thickness:.109})
  for(const f of [b.front,b.east,b.rear,b.west]){
    f.box(0,eaves+.147,-.109,f.w,.317,.224,wall)
    f.box(0,eaves+.319,-.108,f.w+.168,.136,.344,coping)
  }
  return b
}

// 1878 OS as reproduced in AHC/10019, Fig.7. Long blank walls enclose
// the courts. A subsidiary door at the back of the Crown Court descends
// west; the stairs and two lower lights on the Judge's Room survive in
// part (plates 19 and 24). Sill levels and side glazing inferred.
export function courts(hall){
  const {s,west,east}=hall
  courtRoof(hall)
  const piers=[-7.75,-2.565,2.565,7.75]
  repeatRelief(s,sides.flatMap(k=>piers.map(z=>({x:k*15.8,z:z-9.325,yaw:k*pi/2}))),
    g=>loop(g,0,7.28,.069,.926))
  for(const f of [west,east]){
    for(const x of piers)f.box(x,6.43,.019,.874,6.167,.094,wall)
    for(const k of sides){
      f.box(k*8.928,3.531,.056,.459,11.8,.132,dress)
      drain(f,k*8.31,9.324)
    }
    f.course({y:5.82,z:.069,height:.147,depth:.185,material:coping})
    f.course({y:.152,z:.037,height:.294,depth:.231,material:coping})
  }
  for(const x of [-4.86,.22,4.89]){
    sash(east,'bench-'+x,x,4.46,1.343,2.767,true)
    sash(west,'bench-'+x,x,4.46,1.343,2.767,true)
  }
  entry(west,7.22)
  entry(east,-7.22)
  const judge=offices(s,'judge',6.73,13.86,-18.65,-26.29,4.98,1.098,2.96)
  for(const k of sides){
    sash(judge.rear,'lower-'+k,1.736*k,-.35,1.13,1.328)
    sash(judge.rear,'upper-'+k,1.736*k,2.884,1.13,1.939)
    sash(judge.west,'side-'+k,1.823*k,2.884,1.03,1.939)
  }
  loop(judge.west,0,3.464,0,.884)
  drain(judge.west,3.16,4.93)
  // OBI, Jackson's Oxford Journal 14 Oct 1871, p.6c. Raised ceiling
  // and two new windows towards the gaol in the enlarged Grand Jury Room.
  const jury=offices(s,'grand-jury',-3.8,6.73,-18.65,-29.14,8.737,2.136,2.37)
  for(const k of sides){
    sash(jury.rear,'jury-'+k,2.314*k,5.13,2.08,4.436,true)
    sash(jury.rear,'basement-'+k,2.314*k,-.386,1.29,1.856)
    drain(jury.rear,4.765*k,8.68)
  }
  stack(jury.s,4.276,9.41,-3.164,3,wall)
  // The rear rooms and narrow additional projection are on the 1910
  // survey. Assignment to the 1896 lavatory works (JOJ 17 Oct p.6g)
  // is tentative. Recover the small change of roof between them.
  const clerks=offices(s,'clerks',-13,-3.8,-18.65,-29.68,7.89,1.304,2.25)
  sash(clerks.rear,'clerk',2.33,5.828,1.216,2.041)
  sash(clerks.rear,'waiting',2.33,2.16)
  sash(clerks.east,'side',3.522,5.802)
  const rear=offices(s,'rear',-8.56,-3.8,-29.68,-33.76,4.55,.887,1.5)
  for(const k of sides)sash(rear.rear,'high-'+k,k,3.033,.713,1.019)
  drain(rear.rear,1.93,4.493)
  education(s,clerks.east)
}

// Education Office named on the 1910 plan. Preserve both open notches
// between the office wings and County Hall. The roof pitches, keeper's
// stair and the arrangement of the small yard sashes are conjectural.
function education(s,clerks){
  const link=offices(s,'education/link',-26.68,-13,-23.64,-29.41,5.22,1.212,1.357)
  const side=offices(s,'education/east',-32.08,-26.68,-23.87,-41.55,6.574,1.681,1.91)
  const end=offices(s,'education/south',-26.68,-18.89,-34.78,-41.55,6.574,1.681,2.291)
  const store=offices(s,'education/store',-22.39,-18.89,-29.41,-31.69,3.136,.461,1.078)
  entry(link.front,.811)
  for(const [i,x] of [-5.37,-2.284,.811,4.35].entries()){
    sash(link.front,'education-'+i,x,3.551,1.198,1.842)
    if(i<2)sash(link.front,'office-'+i,x,.289,1.165,1.385)
  }
  entry(end.front,-1.79)
  for(const [i,x] of [-2.416,0,2.416].entries()){
    for(const y of [.169,4.286])sash(end.rear,'yard-'+y+'-'+i,x,y,1.251,1.953)
    sash(end.front,'return-'+i,x,4.286)
  }
  for(const k of sides){
    sash(side.front,'upper-'+k,k*1.165,4.286,1.344,2.021)
    sash(side.front,'ground-'+k,k*1.165,.269)
    sash(side.rear,'yard-'+k,k*1.166,4.286)
    sash(side.west,'turn-'+k,1.221*k,4.286)
    sash(end.west,'service-'+k,1.535*k,3.376)
  }
  for(let i=-2;i<=2;i++)sash(side.east,'boundary-'+i,i*3.365,4.286)
  entry(side.west,0)
  sash(store.rear,'store',0,1.66,.709,.981)
  for(const [f,x,h] of [[side.front,2.339,6.51],[end.rear,3.561,6.51],[link.front,-6.314,5.19]])drain(f,x,h)
  stack(side.s,0,8.067,-6,4,wall)
  stack(end.s,1.291,8.024,-3.394,3,wall)
  // Twelve treads run down the face of the link in the valuation plan.
  // The surviving office stairs need not preserve the rise of this flight.
  const z=-22.22,run=4.92,start=-14.269,count=12,foot=groundLevel(s,start-run,z)
  const rise=.171,top=foot+rise*count
  clerks.door({id:'stair',x:z+24.165,width:1.09,sill:top,height:2.12,paint:'#5d5244'})
  s.box(-13.6345,top-.099,z,1.269,.198,1.379,coping)
  for(let j=0;j<count;j++){
    const x=start-run*(j+.5)/count,y=top-j*rise
    const low=groundLevel(s,x,z)-.319
    s.box(x,(y+low)/2,z,run/count,y-low,1.379,wall)
    s.box(x,y-.046,z,run/count+.051,.094,1.444,coping)
  }
  const rail=retain(s,'education-handrail')
  for(const k of sides){
    const v=z+k*.616
    rail.beam(-13,top+.936,v,start,top+.936,v,.061,iron)
    rail.beam(start,top+.936,v,start-run,foot+.936,v,.061,iron)
    for(let j=0;j<=count;j+=2)rail.box(start-run*j/count,top+.463-rise*j,v,.046,.984,.046,iron)
  }
  s.obstacle(-16.094,-22.22,6.189,1.428)
}
