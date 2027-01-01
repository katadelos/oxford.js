// Taunt POX0104053 (1907). The name rises above THE and INN. The
// brewery fills the second line. Letterforms redrawn to suit the space,
// with the counters left open to the cream ground. The bottom of the
// case turns the corner. No projecting sign in this view or pl. IX.
import {pi,sides,face} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {sweep,samples} from '../../architecture/geometry/surfaces.js'
import {retain} from '../../core/placement.js'
import {frame,pipe,turned,brass,old,ebony} from '../north/lambCabinet.js'
import {frontDoor} from '../../survey/plough.js'

const coat=material('paint','#e3cfa8'),paint=material('paint','#34251e')
const gold=material('paint','#c19350'),oak=material('wood','#664734')
const lead=material('lead','#77736c'),green=material('paint','#24362b')

// Trace the broad downstrokes and hairlines separately. Scale in the
// plane of the board so the small capitals share the same paint film.
function letter(f,glyph,x,y,z,w,h,colour){
  const stroke=(line,b=.68,loop=false)=>{
    const r=w*b/12
    sweep(f,reliefColour(colour),line.map(([u,v])=>[x+w*(u/6-.5),y+h*v/8,z]),
      [[-r,0],[r,0],[r,.002],[-r,.002]],{up:[0,0,1],closed:true,caps:!loop,loop,range:380})
  }
  const rule=(v,a,b,t=.38)=>stroke([[a,v],[b,v]],t)
  const stem=(u,thick=1.15)=>{
    stroke([[u,0],[u,8]],thick)
    for(const v of [.17,7.83])rule(v,u-1.28,u+1.28)
  }
  function bowl(a,b,r=5.7){
    const mid=(b+a)/2
    const curve=samples(14,t=>[3.1+(r-3.1)*Math.sin(pi*t),mid+(b-a)*.5*Math.cos(pi*t)])
    stroke([[.5,b],...curve,[.5,a]],.62)
    stroke(curve.slice(3,-3),1.02)
  }
  if('BRPDLEFHN'.includes(glyph))stem(.63)
  if('BRP'.includes(glyph))bowl(4.13,7.74,5.38)
  if('HIN'.includes(glyph))stem(glyph==='I'?3:5.37,glyph==='N'?.55:1.15)
  if('EFT'.includes(glyph)){
    stroke([[glyph==='T'?0:.5,7.77],[6,7.77],[6.11,6.34]],.46)
    if(glyph==='T'){stem(3);stroke([[0,7.83],[-.17,6.32]],.41)}
  }
  if('EF'.includes(glyph)){rule(4.13,.5,4.6,.57);stroke([[4.41,3.31],[4.41,4.92]],.41)}
  if('EL'.includes(glyph))stroke([[.5,.25],[5.82,.25],[6.1,1.88]],.53)
  if(glyph==='B')bowl(.26,4.13)
  if(glyph==='D')bowl(.26,7.74)
  if(glyph==='H')rule(4,.5,5.38,.57)
  if(glyph==='N')stroke([[.49,7.74],[5.32,.18]],.88)
  if(glyph==='R'){stroke([[2.64,4.14],[5.66,.23]],1.01);rule(.18,4.99,6.52)}
  if(glyph==='A'){
    stroke([[.19,.16],[2.97,7.96]],.51)
    stroke([[2.95,7.96],[5.75,.19]],1.08)
    rule(.18,-.54,1.33);rule(.18,4.52,6.64);rule(2.67,1.12,4.68,.47)
  }
  if(glyph==='X'||glyph==='Y'){
    stroke([[.13,7.81],glyph==='Y'?[3,3.76]:[5.91,.26]],1.07)
    stroke([[5.84,7.83],glyph==='Y'?[3,3.76]:[.12,.18]],.51)
    for(const u of [.24,5.76]){
      rule(7.84,u-.91,u+.91)
      if(glyph==='X')rule(.16,u-1.07,u+1.07)
    }
    if(glyph==='Y'){stroke([[3,4],[3,0]],1.15);rule(.18,1.71,4.29)}
  }
  if(glyph==='W'){
    stroke([[-.14,7.82],[1.43,.18],[3,6.76],[4.73,.18],[6.41,7.82]],.46)
    for(const u of [-.14,3]){
      stroke([[u,7.84],[u+1.65,.17]],.98)
      rule(7.84,u-.87,u+.89)
    }
    rule(7.84,5.55,7.13)
  }
  if(glyph==='U'){
    stroke([[.58,7.83],...samples(14,t=>[3.15-2.57*Math.cos(pi*t),2.69-2.39*Math.sin(pi*t)]),
      [5.72,7.83]],.53)
    stroke([[.58,7.86],[.58,2.58]],1.09)
    rule(7.84,-.52,1.81);rule(7.84,4.69,6.68)
  }
  if(glyph==='O'||glyph==='G'){
    const open=glyph==='G'
    const curve=samples(32,t=>{
      const a=open?.21*pi+1.61*pi*t:2*pi*t
      return [3+2.61*Math.cos(a),4+3.81*Math.sin(a)]
    },!open)
    stroke(curve,.52,!open)
    for(const k of open?[-1]:sides)stroke(samples(16,t=>{
      const a=(t-.5)*.77*pi
      return [3+k*2.61*Math.cos(a),4+3.81*Math.sin(a)]
    }),1.06)
    if(open){rule(3.57,3.72,6.43,.56);stroke([[5.4,3.57],[5.4,1.33]],1.07)}
  }
  if(glyph==='S'){
    stroke([[5.51,6.04],[5.18,7.13],[4.28,7.64],[3.26,7.85],[1.73,7.58],[.72,6.85],
      [.47,5.94],[.84,5.14],[1.88,4.58],[4.13,3.59],[5.33,2.88],[5.58,1.91],[5.02,.88],
      [4.12,.34],[2.87,.15],[1.64,.39],[.67,.98],[.21,2.19]],.58)
    stroke([[.75,5.27],[1.89,4.51],[4.08,3.58],[5.32,2.74]],1.04)
  }
  if(glyph==="'")stroke([[2.6,7.93],[2.58,7.07],[1.65,6.14]],.81)
}

function word(f,text,x,y,z,w,h,c=paint){
  const widths=Array.from(text,g=>g==='I'?.59:g==="'"?.35:g==='W'?1.14:1)
  const unit=w/widths.reduce((a,b)=>a+b)
  let u=x-w/2
  for(const [i,g] of Array.from(text).entries()){
    const advance=unit*widths[i]
    letter(f,g,u+advance/2,y,z,.701*unit,h,c)
    u+=advance
  }
}

export function barLettering(p){
  word(p,'BAR',0,1.023,.007,.323,.115)
  word(p,'BAR',-.002,1.026,.01,.323,.115,coat)
}

function lamp(f){
  // Inferred gas fitting sheltered in the soffit above the public door.
  const p=face(f,frontDoor,.425),h=2.516
  turned(p,0,h,0,old,[[.069,.046],[.079,.077],[.085,.078],[.094,.058],[.113,.047],
    [.114,.021],[.132,.014],[.153,.02],[.163,.048],[.168,.069],[.177,.069]])
  p.ball(0,h,0,.097,.103,.097,{gas:'#ffe49c',burner:3})
  turned(p,0,h,0,brass,[[-.147,.006],[-.134,.016],[-.12,.011],[-.105,.027],[-.097,.046],[-.087,.048]])
  for(let j=0;j<4;j++){
    const q=face(p,0,0,j*pi/2)
    pipe(q,samples(12,t=>[.113*Math.cos(-1.19+t*2.012),h+.116*Math.sin(-1.19+t*2.012),0]),
      .0035,old,[0,0,1])
  }
}

export function fascia(f){
  const b=retain(f,'plough-fascia',380),r=f.w/2
  b.box(0,3.067,.306,f.w,.676,.759,ebony)
  b.box(0,2.739,.334,f.w,.083,.824,oak)
  const lip=profile(-.012,0,.0004).projection(.026).astragal(.006).fillet(.007)
    .ovolo(.018,.024).fillet(.014).weather(.027,.012).points
  const rail=(y,z,c,shape)=>course(f,reliefColour(c),[[-r,y,0],[-r,y,z],[r,y,z],[r,y,0]],shape)
  rail(2.724,.742,oak,lip)
  rail(3.339,.694,oak,lip)
  rail(3.402,.684,lead,[[0,-.017],[.067,-.017],[.067,-.039],[.076,-.039],[.076,-.012],[0,.007]])
  const z=.705
  b.box(0,3.06,.687,f.w-.194,.564,.034,coat)
  frame(f,0,3.06,.71,f.w-.218,.553,oak,.039)
  word(f,'THE',-1.82,3.068,z,1.026,.179)
  word(f,'PLOUGH',0,3.063,z,2.419,.244)
  word(f,'INN',1.82,3.068,z,.993,.179)
  word(f,"HALL'S",-1.914,2.836,z,1.149,.151)
  word(f,'OXFORD',-.573,2.836,z,1.254,.151)
  word(f,'BREWERY',1.012,2.836,z,1.533,.151)
  word(f,'LTD',2.15,2.878,z,.466,.113)
  b.box(2.15,2.85,z,.411,.009,.004,paint)
  b.box(0,3.028,.706,4.956,.005,.004,gold)
  for(const k of sides){
    for(const y of [2.818,3.303])b.cyl(k*(r-.155),y,.71,.009,.009,.012,old,10,0,pi/2)
    const end=face(f,k*r,.329,k*pi/2)
    end.box(0,3.069,.007,.582,.465,.024,green)
    frame(end,0,3.069,.022,.566,.45,oak,.033)
  }
  for(let i=0;i<6;i++)b.box(0,2.692,.053+i*.121,f.w-.039,.013,.118,oak)
  lamp(f)
}
