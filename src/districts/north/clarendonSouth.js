import {facade} from '../../core/facade.js'
import {light,lobby,gutter,putty,ledge} from '../../union/streetFabric.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {parcel,gravel,path} from '../../landscape/cover.js'
import {ivy} from '../../landscape/shoots.js'
import {spray} from '../../architecture/beddingPlants.js'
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
  return {id:'little-clarendon/'+id,period:1911,from,to,depth,eaves,wall,frontDepth:.812,rearDepth:.377,
    source:source+photo,inferred,roof:{kind,rise,cover:slate}}
}

function sash(f,id,x,y,width,height,lights=1,rows=2){
  light(f,id,x,y,width,height,lights,'sash',rows,putty,
    {blind:x>0&&y<6?.251:.104,lift:y<6&&x<0?.138:0,drape:y>6&&x<0?'#b59e7e':null})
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
    lobby(f,u,1.035,2.21,{id:'villa-'+id,step:.854,fan:.39,paint:k<0?green:oak,trim:oak,setback:.416})
    for(let i=0;i<5;i++){
      const height=.166*(5-i)
      const z=.195+i*.287
      f.box(u,ground+height/2-.1,z,1.31,height+.2,.34,'#918575')
      f.box(u,ground+height-.034,z+.127,1.34,.068,.142,'#ad9c87')
      f.box(u,ground+height-.049,z+.196,1.319,.018,.014,'#857561')
    }
    for(const j of sides){
      const a=u+j*.643
      f.beam(a,ground+1.72,.17,a,ground+.9,1.62,.054,iron)
      for(let i=0;i<6;i++){
        const y=ground+1.27-i*.164,z=.17+i*.29
        f.box(a,y,z,.036,.91,.036,iron)
        for(const d of [-.421,.319])f.cyl(a,y+d,z,.049,.049,.036,iron,12)
        if(i===5){
          f.cyl(a,y,z,.036,.044,1.091,iron,12)
          f.ball(a,y+.564,z,.071,.071,.071,iron)
        }
      }
    }
    sash(f,'landing-'+id,u,5.42,.76,1.79)
    const chimney=k*(r-.55)
    f.box(chimney,10.24,-4.15,1.334,.68,.736,red)
    stack(f,chimney,11.91,-4.15,3,red)
    f.cyl(k*(r-.09),5.02,.111,.058,.058,10.04,iron,9)
    for(const [i,y] of [2.35,5.45,8.54].entries())sash(rear,'back-'+id+'-'+i,-x,y,1.18,1.68,2)
    ironwork(line,{x:k<0?-r:1.53,width:r-1.53,height:1.13,rails:[.27,1]})
    line.box(k*(r+1.53)/2,.045,0,r-1.53,.39,.23,stock)
    line.box(k*(r+1.53)/2,.232,0,r-1.49,.069,.316,'#b29479')
    for(let j=-3;j<=3;j++)spray(f,x+j*.214,.119,1.343,j+4,j%2?'#e4bca6':'#b54d36')
    for(const j of sides)f.box(x+j*1.184,.021,1.319,.104,.262,.71,red)
    f.box(x,.028,1.631,2.43,.21,.109,red)
    f.box(x,.038,1.302,2.319,.166,.581,'#5c4935')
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
  g.box(0,10.72,-1.342,width,1.56,1.916,'#787268')
  g.box(0,11.53,-1.14,width+.19,.12,2.55,slate)
  g.box(0,11.462,.071,width+.154,.061,.103,'#484946')
  g.cut=facade(g,width,11.49,9.93,stock,.384)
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
  const front=face(s,-c/2,0)
  front.cut=facade(front,w-c,h,-1.3,stock,.824)
  const f=b.elevation('front',front,{width:w-c})
  f.facing={depth:.824,left:0,right:0}
  const angle=b.elevation('splay',face(s,r-c/2,-c/2,pi/4),{width:c*Math.SQRT2,skin:true})
  const side=b.elevation('square',face(s,r,-(d+c)/2,pi/2),{width:d-c,skin:true})
  const rear=b.elevation('rear',face(s,0,-d,pi),{skin:true})
  s.box(-.08,4.27,-(d+c-.16)/2,w-.16,h+1.3,d-c-.16,stock)
  s.box(-c/2,4.27,-(c+.824)/2,w-c,h+1.3,c-.824,stock)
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
    if(i===0)recessedShop(f,{id:'ward',x,width:w,setback:.417,base:-1.3,
      shop:{name:'J. WARD',trade:'tailor',entry:-1,tint:'#2f3844'}})
    if(i===1)recessedShop(f,{id:'blake',x:x+(stops[3]-stops[2])/2,width:stops[3]-a,setback:.451,base:-1.3,
      shop:{name:'G. BLAKE & CO.',trade:'chair',entry:0,tint:oak,lights:3}})
    if(i===3)recessedShop(f,{id:'court',x,width:w,setback:.391,base:-1.3,
      shop:{name:'G. F. COURT',trade:'drugs',entry:1,tint:green,lights:3,return:'bow',arched:true}})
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
  gutter(f,6.57)
  gutter(rear,6.57)
  const a=-f.w/2
  for(const [number,l,u] of [[43,a,a+5.23],[42,a+5.23,a+9.89],[41,a+9.89,a+14.66],[40,a+14.66,-a]]){
    const x=(l+u)/2,w=u-l
    if(number===41){
      recessedShop(f,{id:'bennett',x,width:w,setback:.436,
        shop:{tint:oak,trade:'boots',name:'J. BENNETT',entry:1,return:'square'}})
    }else{
      const door=number===43?l+1.07:u-1.07
      lobby(f,door,1,2.11,{id:'door-'+number,step:.194,round:true,fan:.51,
        paint:number===42?green:oak,setback:.344})
      pavedApron(f,door-.674,0,1.348,.568,2,1,.127,.076)
      brickHead(f,number===43?x+.78:x-.79,2.515,1.43,'#a77f59')
      sash(f,'ground-'+number,number===43?x+.78:x-.79,1.63,1.43,1.77,3,4)
      if(number===43)f.sign('SYMM & CO.',x+.77,3.02,.048,2.89,.39,oak,gold)
    }
    for(const k of sides){
      sash(f,'first-'+number+'-'+k,x+k*1.05,4.98,1.04,1.51,2,4)
      brickHead(f,x+k*1.05,5.735,1.04,'#a77f59')
    }
    sash(rear,'rear-'+number,-x,4.78,1.11,1.42,2,4)
    stack(f,l+.69,8.49,-3.78,3,stock)
  }
  for(const [i,x,d] of [[0,a+1.59,4.78],[1,a+8.51,2.89],[2,a+12.62,3.21]]){
    const {rear:end}=streetRange(plot('scullery-'+i,f.survey(x-1.24,-7.56),f.survey(x+1.24,-7.56),
      d,3.03,1.03,stock,'OS rear outshots.','Depth, service use and joinery.'))
    historicDoor(end,{id:'yard',width:.92,height:2.03,sill:gradedSill(end,0,.92),head:'square',paint:green})
    gutter(end,3.03)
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
    if(i===1){
      light(f,'stair',-.348,4.43,1.14,2.311,3,'fixed',6)
      brickHead(f,-.348,5.586,1.14)
      ivy(f,[[2.441,1.421,.027,.511,1.475],[2.151,2.495,.035,.714,.632]])
    }
    if(i===2)for(let j=-2;j<=2;j++){
      sash(f,'yard-'+j,j*3.13,5.17,1.17,1.45,2,4)
      if(j%2)light(f,'cellar-'+j,j*3.13,2.022,1.262,.981,3,'fixed',3)
    }
  }
  s.obstacle(1.36,-d/2,s.w-2.72,d)
  face(s,-r+1.36,-d/2,Math.atan2(-d,-2.72)).obstacle(0,-1.42,Math.hypot(d,2.72)-2.59,2.84)
  const [a,m,n,q]=plan.map(([x,z])=>[x,h,z]),l=[-r+4.84,h+2.14,-d/2],u=[r-d/2,h+2.14,-d/2]
  roofPlanes(s,{faces:[[a,m,u,l],[m,n,u],[n,q,l,u],[q,a,l]],colour:slate,thickness:.13})
  for(const x of [-3.91,4.51])stack(s,x,8.65,-d/2,3,stock)
}

function coachworks(){
  const {front:f,rear,ends}=streetRange({...plot('coachworks',[71.31,-414.12],[52.1,-401.89],10.26,7.89,2.63,red,
    'Kelly’s 1911 pp.243,285, Cridland (unnumbered). POX0104491, exposed brick end.',
    'Coachworks assigned to the yard behind Symm’s. Workshop doors, lights and roof pitch.'),
    gableEnds:sides,endDepth:{'-1':.392,1:.392}})
  gutter(f,7.89)
  gutter(rear,7.89)
  for(const k of sides){
    const end=ends[k]
    light(end,'turn',0,6.017,1.381,1.891,3,'fixed',4)
    brickHead(end,0,6.963,1.381)
    historicDoor(end,{id:'yard',x:k*1.944,width:1.125,height:2.229,sill:gradedSill(end,k*1.944,1.125,.113),
      head:'segmental',rise:.193,paint:oak,trim:'#8a523a',boards:8,z:-.179})
    light(end,'smithy',-k*2.447,2.198,2.336,1.463,4,'fixed',4)
    brickHead(end,-k*2.447,2.931,2.336)
  }
  for(const [j,x] of [-8.95,-4.75,-.89,3.57,8.01].entries()){
    light(f,'shop-light-'+j,x,5.91,2.11,2.13,4,'fixed',5,putty,{glass:'#394549'})
    brickHead(f,x,6.98,2.11)
    sash(rear,'yard-'+j,-x,5.77,1.27,1.76,2,4)
  }
  for(const [j,x] of [-8.95,3.57,8.01].entries()){
    const sill=gradedSill(f,x,3.27,.071)
    historicDoor(f,{id:'carriage-'+j,x,sill,width:3.27,height:3.56,head:'square',paired:true,
      paint:green,trim:oak,boards:12,z:-.266,projection:.087})
    f.box(x,3.88,.046,3.65,.23,.26,oak)
    ledge(f,x,3.997,3.737)
    pavedApron(f,x-1.779,0,3.558,.813,5,2,.086,.061)
    for(const k of sides){
      const a=x+1.463*k
      f.box(a,.235,-.021,.18,.662,.214,iron)
      f.box(a,.545,-.021,.199,.054,.243,iron)
      for(const y of [.132,.4,.556])f.cyl(a,y,.096,.021,.021,.023,iron,8,0,pi/2)
    }
  }
  lobby(f,-5.49,1.22,2.45,{id:'office',fan:.41,setback:.527,paint:oak})
  light(f,'office-light',-1.85,1.99,3.77,1.97,5,'fixed',3,putty,{blind:.286})
  // The street gap leads to an enclosed loading pocket, ending at
  // the old division against the back cottages of Bridgwater's Yard.
  const approach=run(71.31,-414.12,74.14,-416.2)
  pavedApron(approach,-1.506,-.105,3.012,1.09,4,2,.102,.042)
  parcel([[71.31,-414.12],[74.14,-416.2],[77.56,-411.18],[76.11,-408.7],[74.87,-408.63]],gravel)
  path([[72.71,-415.13],[74.69,-412.09],[76.436,-410.32]],1.651,gravel)
  f.sign('F. J. CRIDLAND',-3.02,3.67,.07,6.62,.51,green,gold)
  stack(f,-4.61,10.21,-5.13,3,red)
}

export function clarendonSouth(){
  villas()
  // North face of Wellington Square's long garden wall. The gap
  // between the coping and the flag edge closes up towards the square.
  // Only wall climbers will fit here, rooted at the wider western end.
  const closure=run(-39.88,-346.12,-41.34,-345.11)
  closure.box(0,.617,0,closure.w+.097,2.214,.313,stock)
  closure.box(0,1.726,0,closure.w+.142,.123,.398,'#bca985')
  closure.obstacle(0,0,closure.w,.313)
  const fence=run(-41.34,-345.11,-40.387,-343.466)
  fence.box(0,.046,0,fence.w,.391,.232,stock)
  fence.box(0,.232,0,fence.w,.073,.311,'#b29479')
  ironwork(fence,{x:-fence.w/2,width:fence.w,height:1.131,rails:[.27,1]})
  const garden=run(-1.15,-370.61,-39.88,-346.12)
  for(const x of [-16.14,-14.357,-9.682,-.841,1.456,8.942,11.708,13.188,19.32]){
    ivy(garden,[[x,.894,.161,.298,.927],[x-.243,1.451,.187,.673,.442],
      [x-.97,1.132,.152,.58,.467],[x+.562,.258,.158,.782,.273]])
  }
  squareCorner()
  const {front:f}=streetRange(plot('square-return',[17.09,-367.25],[20.11,-362.64],6.62,6.14,1.98,stock,
    'OS Wellington Square return.','Service building and upper windows.'))
  f.door({id:'gate',x:-.57,width:2.34,height:2.82,paired:true,kind:'boarded',paint:oak})
  for(const k of sides)sash(f,'upper-'+k,k*1.27,4.64,1.14,1.56,2,4)
  cottages()
  coachworks()
  yard()
}
