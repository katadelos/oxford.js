import {placed,retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {face,sides,pi} from '../architecture/range.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {samples,sweep} from '../architecture/geometry/surfaces.js'
import {clearPane} from '../architecture/plateGlass.js'
import {panel} from '../architecture/craft/oak.js'

const oak=material('wood','#6b3a23'),ebony=material('wood','#362115'),wax=material('wood','#8e552f')
const paint=material('paint','#e5d7b4'),white=material('paint','#f1e7c9')
const sand=material('paint','#d6c4a2'),bronze=material('brass','#a07139'),gold=material('brass','#dda861')
const brass=material('brass','#bd8e44'),shade=material('paint','#70624c')
const glazing=[[-.015,-.036],[.015,-.036],[.015,.003],[.007,.015],[.007,.025],[-.007,.025],[-.007,.015],[-.015,.003]]
const rail=stockSection('frewin-sash-rail',[
  [-.5,-.5],[.5,-.5],[.5,.18],[.41,.21],[.38,.31],[.383,.37],[.313,.46],[.27,.5],[-.5,.5]])
const bolection=[[-.018,-.034],[.005,-.034],[.016,-.006],[.025,.002],
  [.039,.003],[.046,.021],[.077,.021],[.099,-.032],[.099,-.064],[-.018,-.064]]

// The upper sash runs in front of the lower. Stop each ovolo bar in
// the rebate of its neighbour. Glaze the two sliding lights separately.
function slide(f,b,t,w,n,rows,high){
  const z=high?-.148:-.213,r=w/2,l=r-.049
  const frame=retain(f,'sash')
  for(const k of sides)frame.box(k*(r-.024),.5*(b+t),z,.049,t-b,.063,paint)
  const foot=high?.042:.086,head=high?.056:.046
  frame.box(0,b+.5*foot,z,2*l,foot,.067,rail(paint))
  frame.box(0,t-.5*head,z,2*l,head,.067,rail(paint))
  const low=b+foot,top=t-head
  const pane=face(f,0,z+.13)
  clearPane(pane,0,(low+top)/2,2*l,top-low)
  const step=2*l/n
  for(let j=1;j<n;j++){
    const x=-l+j*step
    sweep(f,white,[[x,low,z],[x,top,z]],glazing,{up:[0,0,1],closed:true,range:185})
  }
  for(let j=1;j<rows;j++){
    const y=low+j*(top-low)/rows
    for(let i=0;i<n;i++){
      const a=-l+i*step+(i?.008:0),c=-l+(i+1)*step-(i===n-1?0:.008)
      sweep(f,white,[[a,y,z],[c,y,z]],glazing,{up:[0,0,1],closed:true,range:185})
    }
  }
  if(!high)for(const k of sides){
    frame.box(k*w*.273,b+.043,z-.039,.111,.033,.015,bronze)
    frame.box(k*w*.273,b+.039,z-.056,.096,.009,.024,brass)
  }
}

function head(f,r,y){
  // Brick spandrels and pale reveals over a real round hole. The pane
  // is cut off by the wood on the inside as well as by the stone arch.
  const trace=stoneTrace(mouldings(f,640))
  const arc=samples(32,t=>[-r*Math.cos(t*pi),y+r*Math.sin(t*pi)])
  for(const k of sides){
    const half=arc.slice(0,17).map(([x,y])=>[-k*x,y])
    const cut=[...half,[k*r,y+r]]
    trace.plane(shade,-.019,cut)
    trace.plane(sand,-.469,cut)
    trace.bevel(sand,cut,-.02,cut,-.469)
  }
  sweep(f,paint,arc.map(p=>[...p,-.14]),bolection,{up:[0,0,1],closed:true,range:640})
  const d=r-.055,z=-.178
  clearPane(face(f,0,z+.13),0,y+r/2,2*r,r)
  for(const radius of [.165,d*.688,d]){
    const points=samples(24,t=>[-radius*Math.cos(t*pi),y+radius*Math.sin(t*pi),z])
    sweep(f,paint,points,glazing,{up:[0,0,1],closed:true,range:380})
  }
  for(let i=1;i<8;i++){
    const theta=i*pi/8,at=a=>[a*Math.cos(theta),y+a*Math.sin(theta),z]
    sweep(f,white,[at(.16),at(d)],glazing,{up:[0,0,1],closed:true,range:380})
  }
  const p=retain(f,'arched-head')
  p.box(0,y,-.176,2*r,.088,.168,rail(paint))
  p.cyl(0,y+.027,-.145,.079,.079,.083,brass,14,0,pi/2)
}

export function courtWindow(f,{id,x,b,top,width,arched=false,rows=4,lights=3}){
  const r=width/2,h=top-b,rise=arched?r:0,headY=top-rise
  f.opening({id,x,y:(b+top)/2,width,height:h,lights,rows,kind:arched?'fan':'sash',sill:false},()=>{
    const g=face(f,x,0),p=retain(g,'linings')
    const y=.5*(headY+b)
    // Inside sill board and paired staff beads, with a central parting
    // slip between them. The front arris follows the curve of each fan.
    p.box(0,b-.023,-.387,width+.146,.067,.273,paint)
    for(const k of sides){
      p.box(k*(r-.041),y,-.227,.086,headY-b,.247,sand)
      for(const z of [-.112,-.181,-.257])
        p.box(k*(r-.091),y,z,.029,headY-b,.023,white)
      p.box(k*(r-.019),y,-.398,.047,headY-b,.194,paint)
    }
    if(arched)head(g,r,headY)
    else p.box(0,headY-.032,-.224,width,.067,.248,rail(paint))
    slide(g,b,y+.024,width-.177,lights,rows/2,false)
    slide(g,y-.023,headY-.052,width-.177,lights,rows/2,true)
    p.box(0,y+.027,-.235,.141,.042,.059,bronze)
    p.cyl(0,y+.067,-.231,.023,.026,.038,brass,10)
  })
}

// The lobby's front arris stops at the jambs, allowing the hinged pair
// to be set back a full tread beyond the boxed pilasters. The secondary
// entrance has plain glazing and shorter, painted leaves.
export function doors(f,{x,w,width,setback,top,height,sill,fanHeight,publicDoor,wall}){
  const g=placed(f,x,-setback,0,sill)
  const p=retain(g,'panelled-doors'),r=w/2,light=sill+height+fanHeight
  f.aperture({part:'entry',x,width,base:sill,top})
  f.part('entry',{kind:'porch',x,y:(sill+top)/2,z:-setback/2,width,height:top-sill,depth:setback})
  const back=f.elevation('recess',face(f,x,-setback),{width,base:sill,top,wall})
  back.part('paired-leaves',{kind:'entrance',x:0,y:sill+height/2,width:w,height,sill,paired:true,leaf:'panelled',leafHeight:height})
  f.box(x,sill-.195,.123-setback/2,width,.39,.246+setback,wall)
  f.box(x,top+.095,.11-setback/2,width+.494,.19,.226+setback,wall)
  const depth=setback-.282,mid=(top-sill)/2
  for(const k of sides){
    p.box(k*(width/2+.048),mid,depth/2-.046,.096,top-sill,depth+.091,wall)
    p.box(k*(r+width/2)/2,mid,-.066,width/2-r,top-sill,.152,wall)
    const a=k*(r+.031)
    p.box(a,mid,.032,.078,top-sill,.104,oak)
    sweep(g,publicDoor?wax:paint,[[a,0,.083],[a,top-sill,.083]],
      bolection.map(([u,v])=>[u*k,v]),{closed:true,caps:true,up:[0,0,1]})
  }
  const finish=publicDoor?oak:material('paint','#35443f')
  p.box(0,light-sill+.027,0,w,.098,.126,oak)
  p.box(0,height,0,w+.138,.111,.133,oak)
  for(const k of sides){
    const u=k*(r/2+.003),leaf=placed(g,u,0,0,0)
    p.box(u,height/2,-.042,r-.006,height,.083,finish)
    for(const [base,t] of [[.17,height*.392],[height*.461,height*.679],[height*.679,height-.103]]){
      const cols=base<.2?1:2
      for(let i=0;i<cols;i++){
        const step=(r-.118)/cols,v=(i+.5-cols/2)*step
        const frame=placed(leaf,v,.021,0,base)
        if(publicDoor)panel(frame,{width:step,height:t-base,style:'raised',colour:oak})
        else{
          const a=step/2-.042,h=t-base-.064
          sweep(frame,finish,[[-a,.054,0],[-a,h,0],[a,h,0],[a,.054,0]],
            [[0,0],[-.004,.019],[-.032,.036],[-.064,.02],[-.064,-.026],[0,-.026]],
            {up:[0,0,1],closed:true,loop:true,range:185})
        }
      }
    }
    p.box(u,.086,.008,r-.037,.107,.02,bronze)
    for(let j=1;j<=5;j++)p.ball(u+(j-3)*r*.16,.083,.021,.006,.006,.006,gold)
    const v=k*.104
    p.box(v,1.062,.026,.067,.238,.036,bronze)
    p.cyl(v,1.117,.058,.037,.031,.067,gold,12,0,pi/2)
    p.ball(v,1.117,.097,.046,.045,.029,brass)
    p.ball(v,1.009,.048,.012,.021,.006,ebony)
    for(const y of [.329,1.092,height-.331])p.cyl(k*r,y,.047,.016,.016,.178,bronze,10)
    if(publicDoor){
      p.ball(u,1.474,.071,.046,.052,.025,brass)
      p.ball(u,1.345,.079,.062,.042,.024,bronze)
      const ring=samples(20,t=>[u+.069*Math.cos(t*2*pi),1.41+.081*Math.sin(t*2*pi),.097],true)
      sweep(leaf,brass,ring.map(([x,y,z])=>[x-u,y,z]),
        samples(7,t=>[.013*Math.sin(2*pi*t),.013*Math.cos(2*pi*t)],true),
        {up:[0,0,1],loop:true,closed:true,smooth:true,range:185})
    }
  }
  clearPane(face(g,0,.101),0,height+fanHeight/2,w,fanHeight)
  if(publicDoor){
    const d=fanHeight-.018
    for(const scale of [.331,.674,.96]){
      const path=samples(28,t=>[-scale*r*Math.cos(t*pi),height+scale*d*Math.sin(t*pi),-.018])
      sweep(g,brass,path,glazing,{up:[0,0,1],closed:true,range:380})
    }
    for(let i=1;i<8;i++){
      const t=i*pi/8
      p.beam(0,height,-.022,r*.95*Math.cos(t),height+.956*d*Math.sin(t),-.022,.022,brass)
    }
    for(const k of sides){
      const loop=samples(18,t=>[k*(.773*r+.143*Math.cos(t*2*pi)),height+.789*d+.097*Math.sin(t*2*pi),-.016],true)
      sweep(g,gold,loop,glazing,{up:[0,0,1],closed:true,loop:true,range:380})
    }
  }else for(let j=-1;j<=1;j++)p.box(j*w/4,height+fanHeight/2,-.014,.033,fanHeight,.058,paint)
}
