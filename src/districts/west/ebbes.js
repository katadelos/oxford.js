import {preview} from '../../core/inspection.js'
import {hippedRange} from '../../architecture/hipped.js'
import {stoop,eavesDrain,ebbesCourts} from './ebbesCourts.js'
import {ebbesGasStreet} from './ebbesGasStreet.js'
import {holyTrinity} from './holyTrinity.js'
import {churchSouth} from './churchSouth.js'
import {paradiseSquare} from './paradiseSquare.js'
import {paradise} from './paradise.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {placed} from '../../core/placement.js'
import {masonry,material,reliefColour} from '../../architecture/materials.js'
import {tree} from '../../landscape/trees.js'
import {face,pitch,stack,door,slate,iron,oak,trim,ash,stone,brick,pane,sides,pi} from '../../architecture/range.js'

const clay='#965742',dark='#6d4839',tile='#825443',lime='#dbcbb0',roof='#54535a'
function plot(s,x,z,a){return placed(s.level(x,z),x,z,a,0)}
function line(s,x,z,X,Z){
  const f=plot(s,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
  f.w=Math.hypot(X-x,Z-z)
  return f
}
function wall(s,x,z,X,Z,h=1.56,c=clay){
  const p=line(s,x,z,X,Z)
  masonry(p,0,h/2-.41,0,p.w,h+.82,.21,c,0,c===stone?'rubble':'brick')
  p.box(0,h,0,p.w,.11,.28,reliefColour(dark,'brick'))
  p.block(0,0,p.w,.23)
}
function shell(p,w,d,h,r,c,slates=roof){
  masonry(p,0,h/2-.68,-d/2,w,h+1.36,d,c,0,c===stone?'rubble':'brick')
  p.block(0,-d/2,w,d)
  pitch(p,0,h,-d/2,w,d,r,slates,c)
  p.box(0,h-.088,0,w+.14,.168,.267,iron)
}
const source='OS Oxford 1:500, Hassall et al., Oxoniensia 49 fig.62 and Grandpont 25-inch'
const joinery=material('paint',lime)
function light(f,id,x,y,width,height){
  f.opening({id,x,y,width,height,kind:'sash',lights:2,rows:4,trim:joinery})
}
function churchLight(f,x,y,w,h,n=3){
  const r=w/2
  f.box(x,y,.068,w,h,.18,pane)
  f.cyl(x,y+h/2,.07,r,r,.174,pane,14,0,pi/2)
  for(const k of sides)f.box(x+k*(r+.08),y,.11,.188,h+.1,.26,trim)
  f.box(x,y-h/2,.12,w+.59,.17,.39,trim)
  for(let j=1;j<n;j++){
    const u=w*(j/n-.5),rise=Math.sqrt(r*r-u*u)
    f.box(x+u,y+rise/2,.18,.108,h+rise,.15,trim)
  }
  for(let j=0;j<10;j++){
    const t=pi*(j+.5)/10
    f.box(x+(r+.092)*Math.cos(t),y+h/2+(r+.092)*Math.sin(t),.142,.196,(r+.11)*.33,.239,trim,0,t)
  }
  if(w>1.6)f.box(x,y+h/2-.01,.184,w,.14,.183,trim)
}
function aisle(p,w,d,h,r,c,n){
  const a=face(p,0,d/2)
  shell(a,w,d,h,r,stone,c)
  for(const k of sides){
    const end=face(p,k*w/2,0,k*pi/2)
    churchLight(end,0,h*.618,d*.572,h*.587,d>6?4:3)
    for(const t of sides)end.box(t*d*.445,h*.4,.153,.388,h*1.32,.79,ash)
    const side=face(p,0,k*d/2,k>0?0:pi)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      churchLight(side,x,h*.57,Math.min(2.18,w/n*.53),h*.562)
      if(j)side.box(x-w/(2*n),h*.377,.183,.44,h*1.12,.71,ash)
    }
  }
}
function churches(s){
  // HE 1047355. Fisher's nave, Street's tiled south aisle and the
  // 1904–05 Mowbray belfry. Earth and EA DSM minus DTM, 13.3 m nave
  // ridge, 10–11 m aisle ridges, about 16 m to the parapet.
  const p=plot(s,199.4,476.2,.047)
  aisle(p,20.1,7.83,8.94,4.34,slate,0)
  aisle(face(p,.71,-6.56),26.9,5.38,7.54,3.12,slate,5)
  aisle(face(p,-.15,6.24),19.8,4.69,7.33,2.82,tile,4)
  aisle(face(p,12.1,-.24),4.52,7.38,8.4,3.43,slate,0)
  const tower=face(p,-8.15,-3.64)
  masonry(tower,0,7.12,0,4.46,16.2,4.3,stone)
  tower.block(0,0,4.46,4.3)
  for(const y of [10.48,14.95])tower.box(0,y,0,4.73,.21,4.63,trim)
  for(let j=0;j<4;j++){
    const f=face(tower,0,0,j*pi/2),b=face(f,0,2.24)
    for(const k of sides)churchLight(b,k*.612,12.31,.73,2.08,1)
    b.box(0,15.29,0,4.62,.7,.29,stone)
    for(let k=-2;k<=2;k++)b.box(k*.96,15.81,0,.53,.52,.37,ash)
  }
  const gate=face(p,-10.08,.49,-pi/2)
  churchLight(gate,0,1.29,2.24,2.68,1)
  door(gate,0,1.82,2.52)
  wall(s,183,485,183,500,1.19,stone)
  wall(s,183,500,216,499,1.19,stone)
  wall(s,216,499,214,482,1.19,stone)
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    const x=187+4.57*i,z=488+3.53*j
    s.box(x,.41,z,.17,1.18,.68,ash)
    s.box(x+.91,.08,z,1.7,.21,.82,stone)
  }
  // Oxford Illustrated, p.124, and Sharpe, Church Bells of Oxfordshire
  // p.324. Holy Trinity (1845), stone nave, side aisles and bell turret.
  // The workshop registers this range independently.
  if(!preview)holyTrinity(s)
}
function terraces(s){
  churchSouth()
  paradiseSquare(s)
  ebbesCourts(s)
  ebbesGasStreet(s)
}
function hall(s,x,z,X,Z,d,h,c=brick){
  const p=line(s,x,z,X,Z),n=Math.max(2,Math.round(p.w/4))
  const school=z<700
  const {front,rear,ends}=streetRange({id:'st-ebbes/'+(school?'school-':'works-')+x+'-'+z,
    depth:d,eaves:h,wall:material('brick',c),roof:{rise:d*.417,cover:slate},gableEnds:sides,
    period:1907,source,inferred:'Roof heights, casements and goods access inferred from the building use'},p)
  for(const f of [front,rear]){
    for(let i=0;i<n;i++){
      const u=p.w*((i+.5)/n-.5)
      if(!i&&f===front)f.door({id:'door',x:u,width:school?1.39:Math.min(2.6,p.w/n-.48),
        height:school?2.66:3.48,paired:true,paint:oak,kind:'boarded'})
      else f.opening({id:'light-'+i,x:u,y:h*.55,width:1.55,height:h*.49,kind:'segmental',
        lights:3,rows:5,rise:.24,trim:school?joinery:material('iron',iron)})
    }
    f.box(0,h-.088,0,p.w+.14,.168,.267,iron)
  }
  for(const k of sides){
    const end=ends[k]
    end.opening({id:'gable',x:0,y:h*.71,width:d*.44,height:h*.49,kind:school?'pointed':'segmental',
      lights:4,rows:5,rise:school?d*.21:.46,trim:school?joinery:material('iron',iron)})
    if(!school)for(let i=0;i<5;i++)end.box(0,h+.47+i*.139,.052,1.28,.098,.164,oak,0,0,.38)
  }
}
function schools(s){
  hall(s,129,690,124,671,9.55,5.64)
  hall(s,143,675,148,691,9.1,5.78,clay)
  wall(s,123,662,144,657)
  paradise(s)
  for(const [x,z,h] of [[111,490,7],[190,495,6],[208,489,8],[139,666,6],[52,790,7]])tree(s,x,z,h)
}
export function ebbes(s){
  terraces(s)
  churches(s)
  schools(s)
  works(s)
}

function works(s){
  speedwellCorner()
  // Kelly’s 1911 p.232, Commercial Road, beer retailer at 15.
  const {front:pub,rear,ends}=streetRange({id:'st-ebbes/commercial-15',
    from:[191.18,750.24],to:[190.02,740.14],depth:7.63,eaves:6.34,wall:material('brick',brick),
    roof:{rise:2.59,cover:slate},gableEnds:sides,source:source+', Kelly’s 1911 p.232 Commercial Road',
    period:1907,inferred:'Public bar, upper windows and roof pitch'})
  for(const x of [-3.44,0,3.44]){
    light(pub,'chamber-'+x,x,4.96,1.12,1.49)
    light(rear,'rear-'+x,x,4.96,1.04,1.42)
  }
  for(const k of sides){
    pub.opening({id:'bar-'+k,x:k*3,y:1.73,width:2.23,height:1.84,kind:'fixed',lights:4,rows:2})
    light(ends[1],'side-'+k,k*1.74,4.96,1.12,1.49)
  }
  pub.door({id:'bar-entry',width:1.32,height:2.23,fanlight:'square',fanHeight:.33,paint:oak})
  rear.door({id:'service',width:1.08,height:2.08,paint:oak,kind:'boarded'})
  eavesDrain(pub,6.34,-4.84)
  eavesDrain(rear,6.34,4.84)
  stack(pub,3.9,8.72,-3.8,4)
  // North gasworks. Oxford History, St Ebbe's Gasworks: retorts on
  // this bank, additional holders across the river from the 1880s.
  // Shed outlines follow OS 25-inch; the stack heights are inferred.
  hall(s,168,751,131,768,9.58,5.54)
  hall(s,100,799,128,789,7.91,5.49,clay)
  hall(s,121,807,94,817,8.91,6.01,dark)
  hall(s,90,806,95,816,6.68,5.44,brick)
  hall(s,87,822,79,826,6.67,5.67,clay)
  // OS Grandpont plate. The outer shed stops at the yard return,
  // the other two at the oblique river wall, short of the channel.
  for(const [i,x,z] of [[0,132,841.5],[1,125.6,850.2],[2,118.2,856.5]])
    hall(s,122-i*8.7,819+i*3.44,x,z,9.01,9.43,clay)
  for(let i=0;i<3;i++)hall(s,90+i*3.25,846+i*8.48,21+i*3.25,873+i*8.48,8.87,8.91,brick)
  for(const [x,z,h] of [[116,831,24],[58,867,29],[105,810,15.5]]){
    const p=plot(s,x,z,0)
    p.cyl(0,h/2-.67,0,.93,1.97,h+1.34,'#854f3c',12)
    for(const y of [h-.67,h-.19])p.cyl(0,y,0,1.2,1.21,.31,dark,12)
    p.block(0,0,3.75,3.75)
  }
  wall(s,61,802,126,771.5,2.36)
  wall(s,143,785,154,813,2.49)
  for(let i=0;i<12;i++){
    const x=70+(i%6)*5.77,z=819-(i%6)*2.35+Math.floor(i/6)*6
    s.cyl(x,.98,z,.48,3.03,2.23,iron,9)
  }
}

// Oxford Drinker 127 p.12 and Kelly’s 1911 p.256 (25 Speedwell Street).
// POX0109196 and POX0109223, 1967, show the blank upper corner with
// a single sash on the wharf. Omit the later brewery boards.
function speedwellCorner(){
  const record={period:1907,source:source+', POX0109196, POX0109223; Oxford Drinker 127 p.12; Kelly’s 1911 p.256',
    inferred:'Earlier colours, hipped roof and bar glazing, exact lot width and rear access'}
  const {front:f,right,rear}=hippedRange({...record,id:'st-ebbes/jolly-bargeman',
    from:[206.79,733.724],to:[201.31,734.3],eaves:8.21,depth:8.57,
    roof:{rise:1.36,cover:slate},wall:material('render','#d9cbae'),cornice:'#51463a'})
  for(const [p,x] of [[f,-.75],[right,-2.67]]){
    p.opening({id:'bar',kind:'fan',x,y:1.964,width:1.28,height:1.99,lights:2,rows:2,trim:material('paint',oak)})
    stoop(p,'entry',p===f?1.9:.74,oak,{fan:.27,kind:'glazed',height:2.17})
    const mitres=p===f?[0,1]:[1,0]
    p.moulding({y:-.11,mitres,colour:'#524139',profile:[[0,-.375],[.047,-.375],[.047,.352],[0,.375]]})
    p.moulding({y:3.26,mitres,colour:'#c5b493',profile:[[0,-.056],[.067,-.056],[.067,.028],[0,.056]]})
  }
  for(const y of [4.78,7.16]){
    light(f,'sash-'+y,-.78,y,1.243,y<5?1.55:1.23)
    light(rear,'back-'+y,.78,y,1.09,1.28)
  }
  light(right,'landing',2.32,4.78,.95,1.41)
  eavesDrain(f,8.21,-2.63)
  eavesDrain(right,8.21,1.86)
  stack(face(f,-2.17,-4.23,pi/2),0,9.32,0,4,material('brick',dark))

  const {front:n,rear:r}=streetRange({...record,id:'st-ebbes/speedwell-26',
    from:[213.49,733.02],to:[206.79,733.724],eaves:8.21,depth:8.57,wall:material('brick',dark),
    roof:{rise:1.86,cover:slate}})
  stoop(n,'entry',-2.41,oak,{round:true,fan:.52,height:2.09})
  stoop(r,'service',2.33,oak,{kind:'boarded',fan:0})
  for(const y of [1.61,4.77,7.12]){
    light(n,'sash-'+y,.63,y,1.34,y>7?1.22:1.54)
    light(r,'back-'+y,-.63,y,1.12,1.29)
  }
  eavesDrain(n,8.21,-3.14)
  stack(face(n,-2.93,-4.24,pi/2),0,9.87,0,4,material('brick',dark))
}
