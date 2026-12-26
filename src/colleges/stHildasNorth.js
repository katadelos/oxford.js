import {Color} from 'three'
import {building} from '../architecture/building.js'
import {face,sides,pi,slate,gradedSill} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {archPath,section} from '../architecture/profiles.js'
import {projection} from '../architecture/masonry/facetedBay.js'
import {loft,revolve} from '../architecture/geometry/surfaces.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {chimney} from '../districts/east/cowleyPlace.js'
import {gardenSteps} from './stHildasRiver.js'

const stone=material('ashlar','#c7b69c'),wall=material('brick','#a07e62')
const dress='#ddc8a7',dark='#815b47',paint=material('paint','#e1dacd')
const landing=1.55,depth=12.958,width=6.6,half=width/2,top=11.82
const plan=[[-half,0],[-2.1,2.54],[2.1,2.54],[half,0]]

function lancet(f,id,x,sill,w,h){
  f.opening({id,kind:'pointed',x,y:sill+h/2,width:w,height:h,lights:1,bars:2,trim:stone})
  const quad=mouldings(f,420)
  const path=archPath(x,sill+h-.56*w,w/2,.56*w,true,8)
  let i=0
  section(path,[[0,.016],[.115,.083],[.18,.042],[.18,0]],(a,b,c,d)=>{
    quad(new Color(Math.floor(i++/6)%2?dark:dress),a,b,c,d)
  })
}

// Plate 6, A Concise History p.9. Three open arches below TWO
// pointed lights and three attic lights. The cant has a much taller
// ground light. A band changes from slate to brick at the spring.
function porch(model,f){
  const bay=projection(f,plan),soffit=new Color('#b19c82')
  const end=plan[1][1],ridge=14.47
  f.part('north-porch',{kind:'bay',x:0,y:(landing+ridge)/2,width,height:ridge-landing,projection:end})
  loft(f,new Color('#cab89c'),[bay.rail(-1),bay.rail(landing)],{caps:true,smooth:false})
  bay.deck(5.24,soffit,true)
  bay.weather({y:5.32,thickness:.08,rise:.32,out:.22,colour:slate})
  const {leaves}=bay.storey(model,{id:'gable',base:landing,top,wall,
    faces:[{id:'north-cant'},{base:5.64},{id:'south-cant'}]})
  const {plane,width:span}=bay.facets[1]
  const g=model.elevation('arcade',plane,{width:span,base:landing,top:5.24})
  for(const x of [-2.1,-.7,.7,2.1]){
    g.box(x,landing+.21,-.14,.46,.42,.48,stone)
    // Carry the bell right up to the abacus even at touch detail.
    revolve(g,new Color(dress),[[1.96,.216],[2.04,.216],[2.092,.174],[3.81,.143],
      [3.85,.183],[3.91,.183],[3.96,.167],[4.07,.237],[4.114,.237]],
      {x,z:-.14,steps:12,creases:[1,2,3,4,5,6,7]})
    g.box(x,4.18,-.14,.49,.15,.47,stone)
  }
  for(const [i,x] of [-1.4,0,1.4].entries()){
    const arch=archPath(x,4.25,.7,.79,true)
    g.part('arch-'+i,{kind:'arch',x,y:4.645,width:1.4,height:.79,spring:4.25,rise:.79,depth:.32})
    const draw=mouldings(g,640)
    section(arch,[[0,-.32],[0,0],[.04,.05],[.11,.05],[.15,0]],(a,b,c,d)=>draw(soffit,a,b,c,d))
    for(let j=1;j<arch.length;j++){
      const [u,h]=arch[j-1],[v,H]=arch[j]
      for(const z of [0,-.32])draw(soffit,[u,h,z],[v,H,z],[v,5.24,z],[u,5.24,z])
    }
  }
  // The gable ridge runs straight into the long roof. Only the drive
  // end is hipped. Take each pitch to the same arris over the cant.
  const peak=[0,ridge,-.27],hip=[0,ridge,half-depth],apex=[0,ridge,end]
  const faces=[[[-half,top,-depth],[half,top,-depth],hip]]
  for(const k of sides){
    const rear=[k*half,top,-depth]
    faces.push([[k*half,top,0],rear,hip,peak])
    f.beam(k*half,top,0,...peak,.097,slate)
    f.beam(...rear,...hip,.097,slate)
  }
  bay.roof({y:top,colour:slate,ridge:[apex,peak],gable:true,faces})
  f.beam(...apex,...hip,.126,slate)
  for(const [i,p] of leaves.entries()){
    const w=p.w
    if(i===1){
      for(const k of sides)lancet(p,'first-'+k,k*1.21,6.32,.89,2.17)
      for(const a of [-1.11,0,1.11])lancet(p,'attic-'+a,a,9.86,.79,1.89)
      p.gable(0,top,-.083,.17,2.65,w,wall,pi/2)
      for(const k of sides){
        p.beam(k*2.19,top-.07,.06,0,14.52,.06,.14,stone)
      }
      for(const y of [12.08,12.65,13.22,13.79])p.box(0,y,.016,w*(14.39-y)/2.65,.153,.04,dark)
    }else{
      lancet(p,'lower',0,1.81,1.45,3.25)
      lancet(p,'first',0,6.28,1.16,2.22)
    }
    for(const y of [5.91,8.74,9.25,9.75,10.32,10.89,11.46])
      p.course({y,height:.145,z:.009,depth:.038,material:dark,assembly:'porch-bands'})
  }
  f.footprintPolygon(plan)
  f.obstacle(0,end/2,5.41,end)
  gardenSteps(f,end,landing,3.55,9,2.49)
}

export function brodieWing(site){
  const f=face(site,-10.147-half,-.391)
  const model=building(f,{id:'st-hildas/north',period:'1900',width,depth,eaves:top,base:-1,wall,
    outline:[...plan,[half,-depth],[-half,-depth]].map(p=>f.survey(...p)),
    source:'OXHILD16 §6.7.1 and fig 11 (1876), A Concise History figs 6–7',
    inferred:'North and service lights, rear stack, bands and hipped junction. Stair run fitted to garden walk.'})
  f.block(0,-depth/2,width,depth)
  f.box(0,(top-1)/2,-depth/2,width-.32,top+1,depth-.32,wall)
  const front=model.elevation('porch',f,{skin:true})
  front.door({id:'porch-door',sill:landing,width:1.46,height:2.55,paired:true})
  for(const k of sides)front.opening({id:'side-'+k,x:k*1.78,y:3.1,width:.88,height:2.19,kind:'sash',lights:1,rows:4})
  const yard=model.elevation('drive',face(f,0,-depth,pi),{skin:true})
  const north=model.elevation('north',face(f,-half,-depth/2,-pi/2),{skin:true,width:depth})
  const end=model.elevation('court',face(f,half,-depth+2.285/2,pi/2),{skin:true,width:2.285})
  // The little projection towards Cowley Place on both OS editions
  // is read as a service threshold. The head and leaf are conjectural.
  const sill=gradedSill(yard,-1.58,1.22,.33,1.08)
  yard.door({id:'service',x:-1.58,sill,width:1.14,height:2.26,paint:'#453830'})
  yard.box(-1.58,sill-.56,.38,1.79,1.12,.76,stone)
  yard.box(-1.58,sill-.73,.93,1.79,1.12,.34,stone)
  yard.block(-1.58,.55,1.79,1.1)
  for(const [i,y] of [3.02,7.16,10.23].entries()){
    for(const [panel,axes] of [[yard,[-1.58,1.58]],[north,[-4.27,-.95,3.91]],[end,[0]]]){
      for(const x of axes)if(panel!==yard||i||x>0)panel.opening({id:'room-'+i+'-'+x,x,y,width:panel===end?.85:1.29,
        height:i===2?1.64:2.06,kind:'sash',lights:2,rows:4,trim:paint})
    }
  }
  const belt=perimeter([end,yard,north],{closed:false})
  for(const y of [1.31,5.45,8.89,11.66])
    belt.moulding({y,colour:stone,profile:[[-.01,-.072],[.075,-.072],[.075,.03],[-.01,.072]]})
  chimney(f,-2.12,-4.48,13.43,'#96735e',3)
  porch(model,front)
}
