import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {samples} from '../../architecture/geometry/surfaces.js'
import {mouldings} from '../../architecture/nearby.js'
import {light,leadLight,roundel,pierced,archOrder,plankDoors,skeletonDial} from '../../architecture/lombard.js'

// Cardigan Street and Canal Street, Google Street View June 2022
// (-483.90,-327.21 and -461.46,-349.53). Note the high loading door
// facing the street below the square light. North face inferred where hidden.
// Parish Clock and Bells: Gillett & Johnson, 1890, tubular bells.
// Jericho Online dates the lower pitch to 1893. NHLE 1299646 dates it
// to 1962–63. An intermediate pitch is used here for 1910.
const render=material('render','#d6c7aa'),brick=material('brick','#925440')
const yellow=material('brick','#c69e70'),red=material('brick','#91503d')
const quoin=material('render','#dec8a0'),iron=material('iron','#393533')
const roof=material('lead','#749188'),wood=material('wood','#584534')
const radius=3.125
function lowerStage(f,street){
  const holes=[]
  for(const k of sides){
    const x=.866*k
    holes.push(light(x,3.91,.484,6.04,.242))
    leadLight(f,x,3.91,.484,6.04,.242,-.426)
    for(const j of sides){
      f.box(x+j*.282,5.105,-.018,.083,1.72,.115,quoin)
      for(let i=0;i<3;i++)f.box(x+j*.275,5.828+i*.065,-.016,.092+i*.025,.061,.13+i*.027,quoin)
    }
    f.box(x,3.93,-.145,.482,.075,.45,quoin,0,0,.29)
    archOrder(f,x,6.04,.686,.109,.034,[red,brick],{count:27})
    archOrder(f,x,6.04,.798,.068,.051,[brick,red,brick,yellow],{count:31,depth:.065})
  }
  if(street){
    const gable=[[-1.614,8.56],[1.614,8.56],[1.614,11.53],[0,12.66],[-1.614,11.53]]
    const mouth=light(0,8.61,1.48,10.61,.74)
    pierced(f,gable,[mouth],render,.21,.203)
    holes.push(mouth)
    plankDoors(f,0,8.61,1.48,2,-.307,wood)
    pierced(f,light(0,10.6,1.48,10.61,.74),[],quoin,.11,-.345)
    archOrder(f,0,10.61,.74,.144,.231,[brick,red],{count:33})
    archOrder(f,0,10.61,.894,.255,.223,[yellow,red,yellow],{count:30})
    archOrder(f,0,10.61,1.153,.055,.254,[brick],{depth:.067})
    for(const k of sides){
      for(let j=0;j<3;j++)f.box(k*(.792+j*.115),9.61,.138-j*.083,.111,2,.256,quoin)
      for(let j=0;j<4;j++)f.box(k*.921,10.23+j*.11,.173,.35+j*.061,.089,.246,quoin)
      f.beam(k*1.634,11.54,.133,0,12.683,.133,.109,quoin)
    }
  }
  holes.push(light(0,12.962,.536,14.602,.268))
  leadLight(f,0,12.962,.536,14.602,0,-.317)
  pierced(f,light(0,14.587,.536,14.602,.268),[],quoin,.18,-.214)
  for(const k of sides)f.box(k*.348,13.782,0,.16,1.64,.071,brick)
  f.box(0,12.897,.029,.812,.167,.323,quoin)
  f.box(0,14.521,-.025,.558,.153,.167,quoin)
  archOrder(f,0,14.602,.268,.163,.035,[brick,red],{count:15})
  archOrder(f,0,14.602,.44,.215,.071,[brick,red],{count:23,depth:.094})
  for(const k of sides){
    f.box(k*.58,14.589,.02,.543,.096,.119,brick)
    for(let j=0;j<13;j++)f.box(k*(radius-.384),9.415+j*.734,.002,.768,.068,.026,brick)
  }
  pierced(f,light(0,2.58,6.25,18.832),holes,render,.46)
  if(!street)for(const y of [9.47,10.18])f.box(0,y,.015,6.25,.088,.076,brick)
}

// The head is two tangent-sided arcs. Cut through the tympanum as well
// as the outer render, leaving daylight between the tilted louvre blades.
function belfry(f){
  const r=1.678,h=2.056,y=29.114,base=22.56
  const R=(r*r+h*h)/(2*r),theta=Math.asin(h/R)
  function head(t,d=0){
    const a=(t>.5?1-t:t)*theta*2,sign=t>.5?-1:1
    return [sign*((R+d)*Math.cos(a)+r-R),y+(R+d)*Math.sin(a)]
  }
  const mouth=[[ -r,base],[r,base],...samples(56,t=>head(t))]
  pierced(f,light(0,22.32,6.25,33.075),[mouth],render,.362)
  const holes=[]
  for(const x of [-1.019,0,1.019]){
    holes.push(light(x,22.95,.774,28.174,.387))
    for(let j=0;j<11;j++){
      const v=23.167+j*.466
      f.box(x,v,-.557,.774,.086,.485,wood,0,0,.491)
      f.box(x,v-.074,-.329,.776,.032,.075,quoin,0,0,.491)
    }
    archOrder(f,x,28.174,.388,.112,-.201,[brick,red],{count:17,depth:.067})
    for(const k of sides)f.box(x+k*.435,25.562,-.241,.088,5.224,.076,brick)
  }
  for(const [x,v,a] of [[-.69,29.23,.507],[.69,29.23,.507],[0,30.19,.436]]){
    holes.push(roundel(x,v,a))
    archOrder(f,x,v,a,.082,-.214,[yellow],{angle:2*pi,depth:.094})
    const sexfoil=samples(96,t=>{
      const u=t*2*pi,d=a*(.45+.47*Math.abs(Math.sin(3*u)))
      return [x+d*Math.cos(u),v+d*Math.sin(u)]
    },true)
    pierced(f,roundel(x,v,a),[sexfoil],quoin,.243,-.222)
  }
  pierced(f,mouth,holes,brick,.335,-.243)
  const draw=mouldings(f,1600)
  for(let j=0;j<78;j++){
    const a=(j+.033)/78,b=(j+.967)/78
    for(const [from,to,z] of [[0,.088,.094],[.094,.36,.037]]){
      const p=(t,d,w=z)=>[...head(t,d),w]
      draw(j%3?red:brick,p(a,from),p(a,to),p(b,to),p(b,from))
      draw(red,p(a,from),p(b,from),p(b,from,-.002),p(a,from,-.002))
    }
  }
  for(const k of sides){
    f.box(k*2.407,25.78,.061,1.458,6.694,.161,render)
    f.box(k*2.407,29.035,.095,1.587,.177,.289,brick)
    f.box(k*2.407,29.16,.117,1.663,.073,.331,quoin)
    for(let i=0;i<24;i++){
      const d=i%2?1.458:.442
      for(const t of i%2?[0]:sides)f.box(k*2.407+t*(1.458-d)/2,22.686+i*.257,.143,d,.067,.021,brick)
    }
    for(let i=0;i<4;i++)f.box(k*2.778,29.578+i*.659,.002,.7+i*.05,.074,.022,brick)
  }
  f.box(0,22.774,-.069,3.423,.346,.48,quoin)
  for(let i=0;i<13;i++){
    const x=(i-6)*.485
    f.box(x,32.716,.083,.215,.329,.296,brick)
    f.box(x,32.874,.121,.27,.11,.319,yellow)
  }
}

export function campanile(f){
  f.block(0,0,6.25,6.25)
  f.box(0,.61,0,6.25,3.988,6.25,brick)
  f.box(0,20.605,0,6.25,3.574,6.25,render)
  for(const y of [8.364,18.954,22.319,32.071,33.155]){
    for(const [v,s,c] of [[-.161,6.321,brick],[-.087,6.4,yellow],[0,6.513,red],[.096,6.596,brick],[.175,6.722,yellow]])
      f.box(0,y+v,0,s,.079,s,c)
  }
  for(const y of [2.62,9.86,17.51,31.657])f.box(0,y,0,6.286,.074,6.286,brick)
  for(let i=0;i<4;i++){
    const a=face(f,0,radius,0)
    lowerStage(a,i===0)
    for(const k of sides){
      const x=k*2.324
      a.box(x,20.619,.054,1.584,2.991,.133,render)
      for(const j of sides){
        a.box(x+j*.59,20.619,.095,.386,2.991,.208,brick)
        for(let n=0;n<18;n++)a.box(x+j*.339,19.23+n*.159,.111,.121,.071,.167,brick)
      }
    }
    skeletonDial(a,0,20.633,1.171)
    belfry(a)
    for(let j=-6;j<=6;j++){
      const u=j*.514
      f.beam(u,33.438,3.487,u,35.28-Math.abs(u)*1.842/3.487,Math.abs(u),.038,roof)
    }
    f.beam(-3.487,33.438,3.487,0,35.28,0,.074,roof)
    a.box(0,33.343,.227,6.981,.164,.366,roof)
    f=face(f,0,0,pi/2)
  }
  f.cyl(0,34.344,0,.02,4.947,1.872,roof,4,0,0,pi/4)
  f.cyl(0,35.381,0,.081,.244,.351,iron,16)
  f.cyl(0,36.071,0,.041,.062,1.252,iron,16)
  f.box(0,36.24,0,.86,.072,.081,iron)
  f.ball(0,35.578,0,.116,.116,.116,roof)
}
