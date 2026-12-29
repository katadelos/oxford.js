import {retain} from '../../core/placement.js'
import {face,sides,pi} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {roofWing,roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {carving} from '../../architecture/ornament/relief.js'
import {ash,trim,slate,tile,iron} from './townHallCivicWork.js'
import {oriels} from './townHallCivicWings.js'
import {ox} from './townHallCivicPorch.js'

const copper=material('lead','#709188'),verdigris=material('lead','#5f7975')
const oak=material('wood','#403630')

// A square curb on the ridge; eight clear openings between timber posts
// in both stages. Earth oblique 200° from E451394 N206129, and 2026-07
// Street View from 352.68,362.81. Section of the metal seams inferred.
function lantern(f){
  const g=retain(face(f,0,-5.5),'assembly-lantern',380)
  g.box(0,18.32,0,2.286,2.31,2.286,copper)
  for(const y of [19.047,19.303,19.473])g.box(0,y,0,2.412,.118,2.412,verdigris)
  for(let j=0;j<4;j++){
    const p=face(g,0,0,j*pi/2)
    for(const x of [-1.029,1.029]){
      p.box(x,20.174,1.038,.128,1.461,.134,oak)
      p.beam(x,20.01,1.038,x*.598,20.647,1.038,.086,oak)
    }
    for(let i=0;i<10;i++){
      const x=(i-4.5)*.197
      p.box(x,19.813,1.053,.061,.562,.064,oak)
      p.box(x,18.914,1.144,.023,1.072,.031,verdigris)
    }
    for(const y of [19.631,20.058])p.box(0,y,1.06,2.256,.054,.095,oak)
  }
  for(const [r,y,h] of [[1.031,19.531,1.577],[.734,21.501,1.038]]){
    g.cyl(0,y,0,r+.122,r+.112,.169,oak,8,0,0,pi/8)
    for(let i=0;i<8;i++){
      const a=i*pi/4+pi/8,p=face(g,0,0,a)
      p.box(0,y+h/2,r,.133,h,.153,oak)
      for(const t of [.127,h-.184,h-.093])p.box(0,y+t,r,.181,.079,.197,iron)
      for(const k of sides)p.beam(0,y+.68*h,r,.211*k,y+h-.15,r-.074,.071,oak)
    }
    const top=y+h
    revolve(g,reliefColour(copper),[[top-.103,r+.137],[top-.021,r+.173],[top+.049,r+.151],
      [top+.091,r+.077],[top+.319,r*.798],[top+.35,r*.746]],{steps:8,start:pi/8,faceted:true,caps:true})
    for(let i=0;i<8;i++){
      const p=face(g,0,0,i*pi/4+pi/8)
      p.beam(0,top+.024,r+.182,0,top+.368,r*.742,.029,verdigris)
    }
  }
  g.cyl(0,23.326,0,.048,.106,.943,verdigris,12)
  g.cyl(0,24.301,0,.021,.033,1.162,iron,10)
  for(const y of [23.87,24.191])g.ball(0,y,0,.074,.085,.074,copper)
  const vane=face(g,0,0,-.39),gold=material('brass','#c6a354')
  vane.box(0,24.277,0,1.169,.029,.037,gold)
  ox(carving(vane,{y:24.601,z:-.026,size:1.418,colour:gold,range:860}))
  for(const k of sides)face(g,0,0,k*pi/4).box(0,24.023,0,.897,.023,.024,iron)
}

function stack(f,x,z,y,top,w,d){
  const g=face(f,x,z)
  g.box(0,(top+y)/2,0,w,top-y,d,ash)
  for(const [a,b] of [[.039,.471],[.066,.214],[.133,.069]]){
    g.box(0,top-b,0,w+a,.102,d+a,trim)
  }
  for(const k of sides){
    g.box(w*k*.239,top+.019,0,w*.31,.054,d*.661,'#48423a')
    g.box(w*k*.39,(top+y-.443)/2,d*.503,.143,top-y-.464,.085,trim)
  }
}

// EA profile peaks at c.19 m above the assembly room, dropping some
// two metres either side. Earth vertical shows the grey street slope,
// red rear half north of the library, and four transverse dormer ridges.
export function civicRoof(f,north,south){
  const a=8.142,h=13.6,top=18.77
  const faces=[]
  function roof(l,r,y,ridge,back){
    const [east,west]=roofWing({x:(l+r)/2,z:-5.5,width:r-l,depth:11,y,rise:ridge-y})
    faces.push({points:east,colour:back},{points:west,colour:slate})
  }
  roof(north,-a,12.54,16.75,tile)
  roof(-a,a,h,top,tile)
  roof(a,south,12.54,16.75,slate)
  f.box(0,(12.54+h)/2,-5.5,2*a,h-12.54,11,ash)
  for(const k of sides){
    f.gable(k*(a-.109),h,-5.5,.217,top-h,11,ash)
    f.gable(k<0?north+.094:south-.094,12.54,-5.5,.187,4.21,11,ash)
    stack(f,k*7.852,-4.031,14.783,19.864,.822,2.239)
  }
  for(const x of oriels){
    faces.push(...roofWing({x,z:-2.733,width:5.397,depth:4.092,yaw:pi/2,y:12.54,rise:2.956}))
    f.gable(x,12.54,-.154,.291,2.963,4.092,ash,pi/2)
  }
  for(const points of roofWing({x:0,z:-8.255,width:5.712,depth:5,yaw:pi/2,y:h,rise:3.189}))
    faces.push({points,colour:tile})
  f.gable(0,h,-10.91,.18,3.189,5,ash,pi/2)
  roofPlanes(f,{faces,colour:slate,thickness:.109,valleyWidth:.268,
    openings:[{plan:roofFootprint({z:-5.5,width:2.267,depth:2.267}),upstand:.162}]})
  stack(f,north+.403,-4.061,13.69,17.627,.803,1.969)
  stack(f,4.834,-8.901,13.52,17.797,1.199,1.044)
  lantern(f)
  f.cyl(0,18.907,-.884,.023,.066,5.67,trim,12)
  f.ball(0,21.792,-.884,.058,.071,.063,trim)
  for(const k of sides)f.beam(0,21.519,-.884,5.948*k,14.815,-.13,.009,iron)
}
