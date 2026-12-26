import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {hip,hippedRange} from '../../architecture/hipped.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {run,face,stack,gradedSill,pi,sides,iron,trim,oak,slate,brickHead} from '../../architecture/range.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {ironwork} from '../../architecture/railings.js'
import {plateGlass} from '../../architecture/plateGlass.js'
import {goods} from '../../architecture/shopStock.js'

// Kelly's Directory of Oxfordshire, 1911, p.243 (Leicester p16445coll4/51948).
// Read west to east on this side. The later photographs fix the fabric,
// not the lettering, paint, displays or use of individual doorways in 1911.
const source='OS north sheet, Kelly’s 1911 p.243. '
const stock=material('brick','#b39a73'),red=material('brick','#9f543e')
const gold='#d8b974',green='#243e39',claret='#672c27',band='#765449'
const square=[11.19,-376.36],party=[32.71,-389.76]
function plot(id,from,to,depth,eaves,rise,wall,photo,inferred,kind='pitched'){
  return {id:'little-clarendon/'+id,period:1911,from,to,depth,eaves,wall,
    source:source+photo,inferred,roof:{kind,rise,cover:slate}}
}

function sash(f,id,x,y,width,height,lights=1,rows=2){
  f.opening({kind:'sash',id,x,y,width,height,lights,rows})
}

// POX0202688, August 1971. Both flights climb between the two canted
// bays. The pairs of round heads sit on the outer axes, not over the doors.
function villas(){
  const line=run(-41.34,-345.11,-49.19,-340.56),r=line.w/2
  const {front:f,rear}=hippedRange(plot('33-34',line.survey(-r,-1.9),line.survey(r,-1.9),
    8.35,10.06,2.58,red,'POX0202688 and POX0104494, Garfield and Wellington villas.',
    'Identification with the directory pair, stair rise, rear, colours and roof pitch.','hipped'))
  for(const k of sides){
    const x=k*2.81,u=k*.76,id=k<0?'34':'33'
    const facets=f.bay({id:'bay-'+id,x,width:2.91,frontWidth:1.37,projection:.84,lights:1,
      aperture:1.08,returnAperture:.83,base:-.42,top:6.74,courses:[3.67],surround:'#d3b993',
      tiers:[{y:2.44,height:1.91},{y:5.49,height:1.93}]})
    for(const p of facets){
      p.box(0,4.07,.006,p.w-.03,.598,.022,red)
      p.box(0,.85,.006,p.w-.03,.94,.022,red)
    }
    hip(face(f,x,.397),2.92,.94,6.8,.46,slate)
    for(const j of sides){
      const a=x+j*.526
      f.opening({id:'attic-'+id+'-'+j,kind:'fan',x:a,y:8.68,width:.86,height:1.95,lights:1,rows:2})
    }
    const ground=gradedSill(f,u,1.02,.025,1.8)
    f.door({id:'villa-'+id,x:u,width:1.035,height:2.21,sill:ground+.83,fanlight:'square',
      fanHeight:.39,paint:k<0?green:oak,trim:oak})
    for(let i=0;i<5;i++){
      const height=.166*(5-i)
      f.box(u,ground+height/2-.1,.195+i*.287,1.31,height+.2,.34,'#918575')
    }
    for(const j of sides){
      const a=u+j*.643
      f.beam(a,ground+1.72,.17,a,ground+.9,1.62,.054,iron)
      for(let i=0;i<6;i++)f.box(a,ground+1.27-i*.164,.17+i*.29,.041,.91,.041,iron)
    }
    sash(f,'landing-'+id,u,5.42,.76,1.79)
    const chimney=k*(r-.55)
    f.box(chimney,10.24,-4.15,1.334,.68,.736,red)
    stack(f,chimney,11.91,-4.15,3,red)
    f.cyl(k*(r-.09),5.02,.111,.058,.058,10.04,iron,9)
    for(const [i,y] of [2.35,5.45,8.54].entries())sash(rear,'back-'+id+'-'+i,-x,y,1.18,1.68,2)
    ironwork(line,{x:k<0?-r:1.53,width:r-1.53,height:1.13,rails:[.27,1]})
    line.box(k*(r+1.53)/2,.045,0,r-1.53,.39,.23,stock)
  }
  f.box(0,3.67,.058,3.06,.28,.196,trim)
  f.obstacle(0,.75,f.w,1.5)
}

function upper(f,axes){
  for(const [i,x] of axes.entries()){
    for(const [j,y,h] of [[1,5.19,1.97],[2,8.29,1.66]]){
      sash(f,'room-'+j+'-'+i,x,y,1.19,h)
      brickHead(f,x,y+h/2,1.19,'#b08b5d')
    }
  }
  for(const y of [3.91,6.49,7.25,9.47])f.box(0,y,.025,f.w,.087,.082,band)
  for(const [y,h,d] of [[6.72,.146,.22],[6.83,.064,.274],[9.64,.24,.27],[9.79,.089,.395]])
    f.box(0,y,.04,f.w,h,d,band)
}

// Low, flat-capped boxes in the slate. The party stacks rise *behind*
// them in Graham's view from the mouth of Wellington Square.
function attic(f,x,width,id){
  const g=face(f,x,-.51)
  g.box(0,10.72,-1.15,width,1.56,2.3,'#787268')
  g.box(0,11.53,-1.14,width+.19,.12,2.55,slate)
  const a=f.elevation(id,g,{width,base:9.93,top:11.49})
  for(const k of width>2?sides:[0])sash(a,'light-'+k,k*.54,10.81,.94,1.18)
}

// The shop entrance occupies the clipped corner. Give the bread cases
// on either side continuous glazing, without adding two extra doors.
function breadCase(f,x,w,name){
  const spec={name,tint:claret,trade:'bread',return:'square'}
  f.part('baker',{...spec,kind:'shopfront',x,width:w,y:1.84,height:3.68,projection:.66})
  f.obstacle(x,.33,w,.66)
  plateGlass(f,x,w-.32,spec,false,false)
  f.box(x,1.57,.06,w,2.85,.13,'#392923')
  f.box(x,.26,.31,w,.76,.62,claret)
  for(let j=0;j<2;j++){
    const y=.676+j*.655
    f.box(x,y,.341,w-.28,.049,.48,oak)
    for(let i=-2;i<=2;i++)goods(f,x+i*.55,y+.026,i+2,j,spec)
  }
  for(const k of [-3,-1,1,3])f.box(x+k*(w-.21)/6,1.73,.615,Math.abs(k)===3?.216:.074,2.58,.119,claret)
  f.box(x,2.54,.609,w,.089,.114,claret)
  f.box(x,3.26,.32,w,.77,.69,claret)
  f.box(x,3.66,.349,w,.13,.765,oak)
  f.sign(name,x,3.25,.673,w-.34,.409,claret,gold)
}

function squareCorner(){
  const s=run(...party,...square),w=s.w,r=w/2,c=1.62,d=10.66,h=9.84
  const plan=[[-r,0],[r-c,0],[r,-c],[r,-d],[-r,-d]]
  const b=building(s,{...plot('35-39',party,square,d,h,3.05,stock,
    'POX0012250 (1971), POX0104491 (1967), POX0033587. Splayed entrance, banded stock brick, dormers.',
    'Plot widths scaled to OS, eaves and return depth, 1911 cases and fittings.','hipped'),
    width:w,base:-1.3,outline:plan.map(p=>s.survey(...p))})
  s.footprintPolygon(plan)
  s.obstacle(0,-(d+c)/2,w,d-c)
  s.obstacle(-c/2,-c/2,w-c,c)
  const f=b.elevation('front',face(s,-c/2,0),{width:w-c,skin:true})
  const angle=b.elevation('splay',face(s,r-c/2,-c/2,pi/4),{width:c*Math.SQRT2,skin:true})
  const side=b.elevation('square',face(s,r,-(d+c)/2,pi/2),{width:d-c,skin:true})
  const rear=b.elevation('rear',face(s,0,-d,pi),{skin:true})
  s.box(-.08,4.27,-(d+c-.16)/2,w-.16,h+1.3,d-c-.16,stock)
  s.box(-c/2,4.27,-(c+.16)/2,w-c,h+1.3,c-.16,stock)
  angle.box(0,4.27,-.79,angle.w,h+1.3,1.26,stock)
  angle.obstacle(0,-.56,angle.w,1.12)
  const [a,m,n,q,t]=plan.map(([x,z])=>[x,h,z]),l=[-r+d/2,h+3.05,-d/2],u=[r-d/2,h+3.05,-d/2]
  roofPlanes(s,{faces:[[a,m,u,l],[m,n,u],[n,q,u],[q,t,l,u],[t,a,l]],colour:slate,thickness:.115})
  // Five parties at the OS cross walls. No.35 loses its last bay to the splay.
  const start=-f.w/2,stops=[start,start+4.45,start+9.14,start+13.96,start+18.84,-start]
  const axes=[]
  for(let i=0;i<5;i++){
    const a=stops[i],w=stops[i+1]-a,x=a+w/2
    axes.push(x-1.065,x+1.065)
    for(const y of [2.02,5.17,8.26])sash(rear,'back-'+i+'-'+y,c/2-x,y,1.18,1.69,2)
    if(i<4){
      stack(f,stops[i+1],12.47,-d/2,4,stock)
      f.cyl(stops[i+1],6.72,.16,.052,.052,6.07,iron,9)
    }
    if(i===0)f.shop({id:'ward',x,width:w,name:'J. WARD',trade:'tailor',entry:-1,tint:'#2f3844'})
    if(i===1)f.shop({id:'blake',x:x+(stops[3]-stops[2])/2,width:stops[3]-a,
      name:'G. BLAKE & CO.',trade:'chair',entry:0,tint:oak,lights:3})
    if(i===3)f.shop({id:'court',x,width:w,name:'G. F. COURT',trade:'drugs',entry:1,
      tint:green,lights:3,return:'bow',arched:true})
    if(i===4)breadCase(f,x,w,'C. EXON')
  }
  upper(f,axes)
  upper(angle,[0])
  upper(side,[.31,2.93])
  angle.door({id:'exon',width:1.39,height:2.45,kind:'glazed',paired:true,paint:claret,trim:claret,
    fanlight:'square',fanHeight:.42})
  for(const k of sides)angle.box(k*.97,1.45,.166,.43,3.04,.412,claret)
  angle.box(0,3.26,.24,angle.w+.52,.77,.61,claret)
  angle.box(0,3.66,.267,angle.w+.62,.13,.76,oak)
  breadCase(side,-2.41,4.22,'C. EXON')
  side.door({id:'lodging',x:.31,width:1.09,height:2.37,fanlight:'square',fanHeight:.42})
  sash(side,'parlour',2.93,1.83,1.42,1.99)
  side.sign('LITTLE CLARENDON STREET',-2.66,4.34,.095,3.1,.41,trim,iron)
  attic(f,-6.87,1.34,'east')
  attic(f,-1.94,2.38,'middle')
  attic(f,5.64,1.34,'west')
  attic(side,.31,1.34,'return')
}

// POX0033586 (40, 1950), POX0033568 (42, 1955) and POX0033583
// preserve plain brick jambs, doorstep and sash beside the entrance.
// The alphabetical list (Kelly's p.281) resolves Bennett's number as 41.
function cottages(){
  const axis=run(52.1,-401.89,...party),r=axis.w/2
  const {front:f,rear}=streetRange(plot('40-43',axis.survey(-r+2.85,.93),axis.survey(r,.93),
    7.56,6.57,2.26,stock,'POX0033586, POX0033568 and POX0033583. Kelly’s p.281.',
    'Offset at No.40, upper lights, handedness and Symm’s office.'))
  const a=-f.w/2
  for(const [number,l,u] of [[43,a,a+5.23],[42,a+5.23,a+9.89],[41,a+9.89,a+14.66],[40,a+14.66,-a]]){
    const x=(l+u)/2,w=u-l
    if(number===41){
      f.shop({id:'bennett',x,width:w,tint:oak,trade:'boots',name:'J. BENNETT',entry:1,return:'square'})
    }else{
      const door=number===43?l+1.07:u-1.07
      f.door({id:'door-'+number,x:door,width:1,height:2.11,sill:gradedSill(f,door,1,.197),
        paint:number===42?green:oak,fanlight:'round',fanHeight:.51})
      sash(f,'ground-'+number,number===43?x+.78:x-.79,1.63,1.43,1.77,3,4)
      if(number===43)f.sign('SYMM & CO.',x+.77,3.02,.048,2.89,.39,oak,gold)
    }
    for(const k of sides)sash(f,'first-'+number+'-'+k,x+k*1.05,4.98,1.04,1.51,2,4)
    sash(rear,'rear-'+number,-x,4.78,1.11,1.42,2,4)
    stack(f,l+.69,8.49,-3.78,3,stock)
  }
  for(const [i,x,d] of [[0,a+1.59,4.78],[1,a+8.51,2.89],[2,a+12.62,3.21]]){
    const {rear:end}=streetRange(plot('scullery-'+i,f.survey(x-1.24,-7.56),f.survey(x+1.24,-7.56),
      d,3.03,1.03,stock,'OS rear outshots.','Depth, service use and joinery.'))
    end.door({id:'yard',width:.92,height:2.03,kind:'boarded'})
  }
}

// The last range must narrow behind No.31 St Giles. Keep a broad yard
// entrance west of it and clear the diagonal boundary all the way back.
function yard(){
  const from=[90.91,-427.66],to=[74.14,-416.2],s=run(...from,...to),r=s.w/2,d=6.03,h=6.97
  const plan=[[-r,0],[r,0],[r,-d],[-r+2.72,-d]]
  const b=building(s,{...plot('yard',from,to,d,h,2.14,stock,'OS adjoining 31 St Giles.',
    'Unnumbered eastern sheds, use, heights, distribution of lights and doors.','hipped'),
    width:s.w,base:-1.3,outline:plan.map(p=>s.survey(...p))})
  s.footprintPolygon(plan)
  for(const [i,p] of plan.entries()){
    const q=plan[(i+1)%4],u=q[0]-p[0],v=q[1]-p[1]
    const g=face(s,(p[0]+q[0])/2,(p[1]+q[1])/2,Math.atan2(-v,u))
    const f=b.elevation(['front','west','rear','party'][i],g,{width:Math.hypot(u,v),skin:true})
    if(!i){
      for(const [j,x] of [-8.16,-5.46,-2.69,.25,2.75,5.39,8.26].entries())
        sash(f,'upper-'+j,x,5.34,1.12,1.61,2,4)
      for(const [j,x] of [-5.46,-2.69,2.75,5.39].entries())sash(f,'room-'+j,x,1.76,1.38,1.84,3,4)
      for(const [id,x,width] of [['east',-8.16,1.18],['middle',.25,1.11],['store',8.26,2.74]])
        f.door({id,x,width,height:id==='store'?3.03:2.15,kind:id==='store'?'boarded':'panelled',
          paired:id==='store',paint:green,fanlight:id==='store'?null:'square',fanHeight:id==='store'?0:.43})
    }
    if(i===2)for(let j=-2;j<=2;j++)sash(f,'yard-'+j,j*3.13,5.17,1.17,1.45,2,4)
  }
  s.obstacle(1.36,-d/2,s.w-2.72,d)
  face(s,-r+1.36,-d/2,Math.atan2(-d,-2.72)).obstacle(0,-1.42,Math.hypot(d,2.72)-2.59,2.84)
  const [a,m,n,q]=plan.map(([x,z])=>[x,h,z]),l=[-r+4.84,h+2.14,-d/2],u=[r-d/2,h+2.14,-d/2]
  roofPlanes(s,{faces:[[a,m,u,l],[m,n,u],[n,q,l,u],[q,a,l]],colour:slate,thickness:.13})
  for(const x of [-3.91,4.51])stack(s,x,8.65,-d/2,3,stock)
}

function coachworks(){
  const {front:f,rear}=streetRange(plot('coachworks',[71.31,-414.12],[52.1,-401.89],10.26,7.89,2.63,red,
    'Kelly’s 1911 pp.243,285, Cridland (unnumbered). POX0104491, exposed brick end.',
    'Coachworks assigned to the yard behind Symm’s. Workshop doors, lights and roof pitch.'))
  for(const [j,x] of [-8.95,-4.75,-.89,3.57,8.01].entries()){
    f.opening({id:'shop-light-'+j,kind:'fixed',x,y:5.91,width:2.11,height:2.13,lights:4,rows:5})
    brickHead(f,x,6.98,2.11)
    sash(rear,'yard-'+j,-x,5.77,1.27,1.76,2,4)
  }
  for(const [j,x] of [-8.95,3.57,8.01].entries()){
    f.door({id:'carriage-'+j,x,width:3.27,height:3.56,kind:'boarded',paired:true,paint:green})
    f.box(x,3.88,.046,3.65,.23,.26,oak)
  }
  f.door({id:'office',x:-5.49,width:1.22,height:2.45,fanlight:'square',fanHeight:.41})
  f.opening({id:'office-light',x:-1.85,y:1.99,width:3.77,height:1.97,kind:'fixed',lights:5,rows:3})
  f.sign('F. J. CRIDLAND',-3.02,3.67,.07,6.62,.51,green,gold)
  stack(f,-4.61,10.21,-5.13,3,red)
}

export function clarendonSouth(){
  villas()
  squareCorner()
  const {front:f}=streetRange(plot('square-return',[17.09,-367.25],[20.11,-362.64],6.62,6.14,1.98,stock,
    'OS Wellington Square return.','Service building and upper windows.'))
  f.door({id:'gate',x:-.57,width:2.34,height:2.82,paired:true,kind:'boarded',paint:oak})
  for(const k of sides)sash(f,'upper-'+k,k*1.27,4.64,1.14,1.56,2,4)
  cottages()
  coachworks()
  yard()
}
