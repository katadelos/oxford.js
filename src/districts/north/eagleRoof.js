import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {facade} from '../../core/facade.js'
import {face,pi,sides,iron} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {loft,revolve} from '../../architecture/geometry/surfaces.js'
import {masonryAssembly} from '../../architecture/geometry/assembly.js'
import {solidLoft} from '../../architecture/geometry/solids.js'
import {width,north,depth} from './eagleLevels.js'
import {casement} from './eagleJoinery.js'

export const eaves=6.46,rearEaves=7.79,top=8.89
const slate='#585e64',lead='#77787b',fall=(top-eaves)/3.31
const axes=[-7.19,-4.61,-1.54],half=.893,spring=7.536,rise=.851

// The wall stays in the street plane through the eaves (Minn 2.21–22).
// In section, each cheek dies back into the main pitch well before the
// ridge of its dormer. The lead valleys follow those actual intersections.
function dormer(model,front,f,x,i,lime,faces){
  const base=5.986,w=2*half,id='dormer-'+(i+1)
  front.aperture({x:x+width/2,width:w,base,top:eaves,part:id})
  const g=model.elevation(id,face(f,x,0),{base,width:w,top:spring})
  g.cut=facade(g,w,spring,base,lime,.32)
  casement(g,'light',0,6.121,1.218,5,1.085)
  g.gable(0,spring,-.16,.32,rise,w,lime,pi/2)
  const p=retain(g,id),peak=spring+rise
  const end=(peak-eaves)/fall,run=(spring-eaves)/fall
  for(const k of sides){
    const u=x+k*half
    loft(f,new Color(lime.tint),[u,u-k*.141].map(a=>[
      [a,spring,-.32],[a,spring,-run],[a,eaves+fall*.32,-.32]
    ]),{smooth:false,caps:true})
    faces.push([[u,spring+.078,.091],[u,spring+.078,-run],
      [x,peak+.078,-end],[x,peak+.078,.091]])
    p.beam(k*half,spring-.022,.041,0,peak-.022,.041,.086,'#c4b9a6')
    p.beam(k*half,spring+.029,.087,0,peak+.029,.087,.032,lead)
    const hopper=k*(half-.037)
    p.cyl(hopper,6.885,.063,.033,.033,.863,iron,8)
    p.cyl(hopper,7.311,.072,.103,.041,.138,iron,8)
    p.cyl(hopper,7.387,.072,.109,.109,.039,iron,8)
    p.box(hopper,7.448,.027,.071,.105,.076,iron)
  }
}

// Three chimney breasts, of which two rise at the blank north gable.
// Pot heights and the number of flues are estimated from 2.21, 3.4–7.
function chimney(f,x,z,yaw,cap,render,flues){
  const p=retain(face(f,x,z,yaw),'st-giles/49/stack')
  const red=material('brick','#874c34'),w=flues*.366+.108,d=.52
  const colour=render?material('render','#e4dac6'):red
  p.box(0,(cap+5.99)/2,0,w,cap-5.99,d,colour)
  p.box(0,cap-.146,0,w+.07,.223,d+.063,red)
  p.box(0,cap-.018,0,w+.148,.119,d+.143,red)
  for(let j=0;j<flues;j++){
    const u=(j-(flues-1)/2)*.366
    revolve(p,new Color('#975a3f'),[[.031,.148],[.111,.148],[.15,.122],
      [.54,.103],[.56,.117],[.612,.117],[.612,.079],[.42,.078]].map(([h,r])=>[cap+h,r]),{
      x:u,steps:10,creases:[1,2,3,4,5,6],range:640
    })
    p.cyl(u,cap+.43,0,.079,.079,.025,'#3a3027',10)
    p.flue(u,cap+.612,0)
  }
  return {plan:roofFootprint({x,z,width:w,depth:d,yaw}),apron:.113,upstand:.131}
}

// Insall §3.3.6. A trapezoid of lead separates two unequal Welsh
// slate slopes. The common end section follows the Wellington skew.
export function eagleRoof(model,f,front,lime){
  const profile=[[0,eaves],[-3.31,top],[-4.97,top],[-depth,rearEaves]]
  const faces=[]
  for(let i=0;i<3;i++){
    const [z,y]=profile[i],[Z,Y]=profile[i+1]
    faces.push({points:[[-width,y+.078,z],[north(z),y+.078,z],
      [north(Z),Y+.078,Z],[-width,Y+.078,Z]],colour:i===1?lead:slate})
  }
  for(const k of sides){
    const section=[...profile,[-depth,eaves]]
    const rings=[0,.20].map(t=>section.map(([z,y])=>[k<0?-width+t:north(z)-t,y,z]))
    masonryAssembly(f).add('gable',f,solidLoft(rings),lime).finish()
  }
  const partition=[[-.32,5.91],[-.32,eaves+.32*fall],...profile.slice(1),[-depth,5.91]]
  masonryAssembly(f).add('partition',f,solidLoft([-5.848,-5.716].map(x=>
    partition.map(([z,y])=>[x,y,z]))),lime).finish()
  for(const [i,x] of axes.entries()){
    casement(front,'chamber-'+(i+1),x+width/2,3.78,1.537)
    dormer(model,front,f,x,i,lime,faces)
  }
  const openings=[chimney(f,-5.785,-3.162,pi/2,10.019,false,3)]
  for(const z of [-2,-5.22])
    openings.push(chimney(f,north(z)-.271,z,pi/2+Math.atan(.16),z===-2?10.12:9.81,true,z===-2?3:2))
  roofPlanes(f,{faces,openings,colour:slate,flashing:'#838181',thickness:.085,lining:'#76604a'})
  const p=retain(f,'st-giles/49/rainwater')
  for(let i=1;i<12;i++)p.box(-width+i*.638,top+.086,-4.14,.041,.034,1.62,lead)
  // In both Minn and POX0108738 the main pipe stands just south of
  // the board. The move to the corner belongs with the 1972 signage.
  const pipe=-3.924
  p.box(-width/2,5.963,.059,width,.093,.135,iron)
  p.cyl(pipe,2.88,.076,.043,.043,5.913,iron,9)
  p.cyl(pipe,5.84,.076,.112,.051,.172,iron,8)
  for(const y of [.32,2.405,4.692])p.box(pipe,y,.062,.152,.051,.135,iron)
  p.beam(pipe,.102,.077,pipe,-.053,.197,.086,iron)
  p.cyl(pipe,-.045,.165,.055,.055,.109,iron,8,0,pi/2)
  let l=-width
  for(const r of [...axes.map(x=>x-half),0]){
    p.box((l+r)/2,eaves,.061,r-l,.094,.143,iron)
    l=r+2*half
  }
  const back=north(-depth)
  p.box((back-width)/2,rearEaves,-depth-.036,back+width,.108,.149,iron)
}
