// Taunt, Old Houses in Oxford pl. IX and POX0104053, 1907. A single
// run of seven lights spans two pediments. The description specifies
// *plain* mullions. Keep the worked edges on the glass side of the
// rebate. The count of blocks at the far mitre, folds of the blinds,
// joints in the tympana and the ironwork are reconstructed.
import {face,pitch,pi,sides} from '../../architecture/range.js'
import {retain} from '../../core/placement.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {sweep,loft} from '../../architecture/geometry/surfaces.js'
import {cased,elevation} from './cornmarket.js'

const oak=material('wood','#553b2b'),umber=material('wood','#3e3129')
const paint=material('paint','#b9a787'),iron=material('iron','#373732')
const slate=material('slate','#595554'),lead=material('lead','#958e82')
const cord=material('paint','#dccda6'),cloth=material('paint','#cfc4a8')
const scotia=profile(.001,0,.00045).ovolo(.026,.022).fillet(.009).projection(.007)
  .cavetto(.041,.056).fillet(.008).astragal(.006).fillet(.007).projection(.019)
  .drip(.023,.009).fillet(.038).weather(.116,.023).points
const roll=profile(-.009,0,.00035).projection(.015).ovolo(.024,.018)
  .fillet(.007).astragal(.005).projection(.013).fillet(.023).weather(.051,.014).points
function cornice(f,r,y,z,shape,c=oak){
  course(f,reliefColour(c),[[-r,y,0],[-r,y,z],[r,y,z],[r,y,0]],shape,{range:380})
}

function quarry(f,{x,y,width,height,rows},blind){
  const p=face(f,x,-.031),r=width/2,b=y-height/2,t=y+height/2
  const casing=[[-r,b,0],[r,b,0],[r,t,0],[-r,t,0]]
  sweep(p,reliefColour(oak),casing,[[.003,-.055],[.003,.032],[-.006,.032],
    [-.009,.026],[-.009,.022],[-.018,.011],[-.018,-.055]],{up:[0,0,1],loop:true,closed:true})
  p.box(0,y,-.109,width,height,.012,'#302a27')
  if(blind){
    const line=t-blind
    p.box(0,t-blind/2,-.066,width-.009,blind,.007,cloth)
    p.cyl(0,line,-.061,.013,.013,width-.014,cord,10,pi/2)
    for(let i=0;i<9;i++)p.box((i-4)*.063,t-blind/2,-.062,.004,blind,.006,'#bdb296')
    p.cyl(0,line-.062,-.063,.003,.003,.107,cord,6)
    p.ball(0,line-.123,-.063,.011,.017,.011,cord)
  }
  clearPane(face(p,0,.13),0,y,width-.018,height-.018)
  const bar=retain(p,'plough-lead',380)
  for(const j of sides)bar.box(j*width/6,y,.003,.012,height-.024,.009,lead)
  for(let j=1;j<rows;j++){
    const v=b+height*j/rows
    bar.box(0,v,.004,width-.024,.012,.009,lead)
    for(const k of sides)p.ball(k*width/6,v,.009,.012,.011,.004,lead)
  }
  if(!x&&blind){
    // Opening iron above the short fixed light. Two pintles with
    // long straps meet the same jamb, below the blind at the head.
    bar.box(0,4.052,.044,width+.066,.094,.094,umber)
    const base=4.097,top=t-.005
    sweep(p,reliefColour(iron),[[-r,base,.032],[r,base,.032],[r,top,.032],[-r,top,.032]],
      [[-.024,-.022],[-.024,.004],[-.02,.012],[.003,.012],[.003,-.022]],
      {closed:true,loop:true,up:[0,0,1]})
    for(const v of [4.211,5.02]){
      bar.cyl(-r,v,.056,.011,.011,.092,iron,10)
      bar.box(.044-r,v,.048,.117,.025,.008,iron)
      for(const d of [.029,.087])p.ball(d-r,v,.053,.005,.005,.003,paint)
    }
  }
}

function rake(f,r,y,top,z){
  const path=[[-r,y,z],[0,top,z],[r,y,z]]
  sweep(f,reliefColour(umber),path,[[-.087,-.124],[-.087,.035],[-.043,.035],[-.036,.022],
    [-.024,.022],[-.013,.033],[.066,.033],[.092,.017],[.092,-.124]],
    {closed:true,caps:true,up:[0,0,1]})
  sweep(f,reliefColour(paint),path,[[-.072,.023],[-.072,.045],[-.064,.051],[-.049,.051],
    [-.044,.046],[-.044,.023]],{closed:true,caps:true,up:[0,0,1]})
  sweep(f,reliefColour(oak),path,[[.038,.022],[.038,.042],[.048,.047],[.052,.061],
    [.064,.065],[.071,.065],[.084,.041],[.084,.009]],{closed:true,caps:true,up:[0,0,1]})
}

function pediment(f,x,r){
  const p=face(f,x,0),b=retain(p,'plough-pediment',380)
  pitch(face(p,0,-.346,pi/2),0,5.46,0,2.378,2*r,1.411,slate,umber,sides,[-1])
  // Separate boarded faces. Stop each tongue under the rake.
  for(let j=0;j<8;j++){
    const y=5.494+.159*j,a=(6.871-y)*r/1.411,h=.155
    loft(p,reliefColour(oak),[.838,.858].map(z=>[[-a,y,z],[a,y,z],
      [a-h,y+h,z],[h-a,y+h,z]]),{caps:true,smooth:false})
  }
  rake(p,r,5.461,6.872,.918)
  for(const k of sides)for(let i=0;i<4;i++){
    const u=.225+.261*i,v=6.648-u
    b.box(k*u,v,.897,.079,.131,.124,umber,0,-k*pi/4)
    b.box(k*u,v,.961,.074,.112,.008,oak,0,-k*pi/4)
    p.ball(k*u,v,.967,.007,.007,.004,paint)
  }
}

export function ploughJetty(f){
  const a=f.w/4,w=f.w-.861,step=w/7,r=w/2+.0985
  const b=retain(f,'plough-jetty',380)
  rake(f,2*a,6.371,9.331,.105)
  const high=cased(f.model,'attic',face(f,0,.032),{base:6.38,top:9.31},umber)
  high.opening({id:'light',x:0,y:7.171,width:1.271,height:.911,kind:'casement',lights:3,rows:3,
    trim:oak},o=>quarry(high,o))
  cornice(f,.719,7.662,.208,roll)
  cornice(f,.708,6.637,.189,roll)
  const bay=elevation(f.model,'jetty',face(f,0,.638),
    {width:2*r,base:3.35,top:5.332,skin:true,wall:umber})
  b.box(0,4.34,.186,2*r,1.974,.594,umber)
  for(let i=-3;i<=3;i++){
    bay.opening({id:'light-'+(i+4),x:i*step,y:4.338,width:step-.066,height:1.558,kind:'casement',
      lights:3,rows:6,trim:umber,sill:false},o=>quarry(bay,o,[1.124,.493,.426,.397,.475,.448,1.08][i+3]))
  }
  for(let i=0;i<8;i++){
    const x=(i-3.5)*step
    for(const v of [3.533,5.149])b.cyl(x,v,.642,.01,.009,.016,oak,10,0,pi/2)
  }
  cornice(f,r,3.391,.634,roll)
  cornice(f,r,3.47,.652,roll,umber)
  // Carry each cheek to the wall behind the forward posts. Mortise
  // the projecting ends of the plate onto short diagonal knee braces.
  for(const k of sides){
    const end=face(f,k*r,.297,k*pi/2)
    for(const x of [-.223,0,.223])end.box(x,4.354,.007,.211,1.602,.027,oak)
    for(const v of [3.591,5.095])end.box(0,v,.034,.609,.095,.049,umber)
    b.beam(k*(2*a-.228),4.797,.017,k*(2*a-.228),5.241,.71,.119,oak)
    b.box(k*(2*a-.228),5.177,.411,.157,.17,.828,umber)
    pediment(f,k*a,a)
  }
  b.box(0,5.337,.4,f.w,.19,.935,umber)
  cornice(f,r,5.112,.641,roll)
  for(let i=-7;i<=7;i++){
    const x=i*.359
    b.box(x,5.224,.739,.104,.133,.316,oak)
    b.box(x,5.228,.899,.082,.097,.014,paint)
    b.box(x,5.283,.741,.133,.024,.347,umber)
    b.cyl(x,5.236,.911,.008,.008,.009,iron,8,0,pi/2)
  }
  cornice(f,2*a-.067,5.291,.861,scotia)
  cornice(f,2*a-.017,5.449,.923,roll,paint)
}
