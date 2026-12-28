import {jerichoPoint,jerichoAngle as angle} from '../../survey/westStreetSurvey.js'
import {houses} from './jerichoCardigan.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {throughRange} from '../../architecture/passage.js'
import {gutter,yardWall} from './jerichoWharfYards.js'
import {cranhamBays} from './jerichoCranham.js'
import {jerichoJuxon} from './jerichoJuxon.js'
import {framedSash} from '../../core/sash.js'
import {facingDepth} from '../../core/facade.js'
import * as T from 'three'
import {placed} from '../../core/placement.js'
import {tree,shrub} from '../../landscape/trees.js'
import {masonry,material} from '../../architecture/materials.js'
import {doorway} from '../../architecture/door.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {face,pitch,arch,brickHead,trim,slate,iron,oak,brick,ash,pane,sides,pi} from '../../architecture/range.js'

const red='#a45840',buff='#bc9e6d',clay='#975841',dark='#69483b',ochre='#b48b61',blue='#514941',lime='#d8c8ad'
const doors=['#424e43','#653930','#4e4537','#3a454d','#565836','#613b32']

function range(s,u,v,U,V){
  const [a,b]=jerichoPoint((u+U)/2,(v+V)/2),yaw=angle+Math.atan2(v-V,U-u)
  const p=placed(s.level(a,b),a,b,yaw,0)
  p.ground=face(s,a,b,yaw)
  p.w=Math.hypot(U-u,V-v)
  return p
}
function hip(p,w,d,h,r,cut=0){
  const x=w/2+.14,z=d/2+.14,l=x-z
  const vertices=[]
  const left=[-l,h+r,-d/2],right=[l,h+r,-d/2]
  const front=[[-x,h,.14],[x-cut,h,.14]],back=[[x,h,-d-.14],[-x,h,-d-.14]]
  const corner=[x,h,.14-cut]
  for(const [[a,b],start,end,c] of [[front,left,right,corner],[back,right,left,back[1]]]){
    vertices.push(...a,...b,...end,...a,...end,...start)
    p.beam(...a,...start,.141,iron)
    p.beam(...b,...end,.141,iron)
    if(b!==c){
      vertices.push(...b,...c,...end)
      p.beam(...c,...end,.141,iron)
    }
  }
  vertices.push(...corner,...back[0],...right,...back[1],...front[0],...left)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.computeVertexNormals()
  const roof=new T.Mesh(geo,new T.MeshLambertMaterial({color:slate,side:T.DoubleSide}))
  roof.castShadow=roof.receiveShadow=true
  p.add(roof)
  p.box(0,h+r,-d/2,2*l,.166,.165,iron)
}
function shell(p,w,d,h,r,col,hipped=false){
  if(col===lime)p.box(0,h/2-.61,-d/2,w,h+1.22,d,col)
  else masonry(p,0,h/2-.61,-d/2,w,h+1.22,d,col,0,'brick')
  p.block(0,-d/2,w,d)
  if(hipped)hip(p,w,d,h,r)
  else pitch(p,0,h,-d/2,w,d,r,slate,col)
  for(const z of [0,-d])p.box(0,h-.08,z,w+.08,.174,.32,iron)
  p.box(0,.13,.04,w,.53,.13,dark)
  return face(p,0,-d,pi)
}
function light(p,x,y,w,h,bars=2,edge=ash){
  framedSash(p.box,x,y,0,w,h,pane,trim,edge,bars,bars===3?4:2)
}
function entry(p,x,col,arched=false,id){
  // Uncut terrace walls carry continuous brick bands 124 mm proud.
  const z=p.cut?undefined:.155
  doorway(p,{id,x,z,width:1.03,height:1.98,sill:.135,paint:col,trim:ash,
    fanlight:arched?'round':'square',fanHeight:arched?.62:.29})
  p.box(x,-.038,.104,1.31,.211,.557,ash)
  if(arched){
    arch(p,x,2.31,.624,.51,.188,.154,red)
    p.box(x,2.81,.19,.19,.27,.2,trim)
  }else p.box(x,2.509,p.cut?.018:.172,1.36,.144,.194,ash)
}
function chimney(p,x,y,z,col,pot){
  p.box(x,y,z,.81,2.25,1.39,col)
  p.box(x,y+1.04,z,1.04,.217,1.55,dark)
  p.box(x,y+.8,z,.95,.134,1.46,col)
  for(const k of sides)for(const j of sides)p.cyl(x+k*.197,y+1.46,z+j*.38,.121,.158,.71,pot,7)
}
function bay(p,x,y,w,h,canted){
  const w0=canted?w-.93:w
  p.box(x,y,.43,w0,h,.86,buff)
  light(face(p,0,.86),x,y+.19,w0-.29,1.49,2)
  for(const k of sides){
    const a=face(p,x+k*(w0/2+(canted?.206:0)),.43,k*(canted?1.12:pi/2))
    a.box(0,y,-.023,canted?1:.87,h,.129,buff)
    light(a,0,y+.19,.56,1.49,1)
  }
  p.box(x,y+h/2,.54,w+.23,.168,1.19,trim)
  p.box(x,y+h/2+.18,.49,w+.34,.135,1.39,slate,0,0,canted?.07:.319)
}

// Jericho Study pp.38–45,53–55 and the three Picture Oxon views
// (c.1967) at 37 Great Clarendon, design statement Oct 2024 p.4.
// Earth obliques looking 140°/320° along Albert and 0° over Nelson.
// EA DSM–DTM: ridges 7–8 m on Victor, 8–9 m at Cranham Terrace.
// Roof repairs, yard fixtures and the precise subdivision of lost
// building plots are inferred. Keep each short lease on its own level.
function yard(s,p,x,w,d,length,i,wall){
  const q=face(p.ground,x,-d,pi)
  q.box(0,-.07,length/2,w,.194,length,i%3?'#998669':'#8b874f')
  q.box(w/2,.58,length/2,.18,1.72,length,wall)
  q.box(w/2,1.46,length/2,.237,.11,length,material('ashlar',ash))
  q.obstacle(w/2,length/2,.18,length)
  q.box(0,.54,length,w,1.9,.18,material('brick',dark))
  q.obstacle(0,length,w,.18)
  if(length>6){
    q.box(-w*.28,1.03,length-1.14,1.57,2.4,2.16,material('brick',brick))
    q.box(-w*.28,2.29,length-1.14,1.84,.14,2.44,material('slate',slate),0,0,.166)
    q.box(-w*.28,.98,length-2.28,.8,1.98,.074,material('wood',oak))
    q.obstacle(-w*.28,length-1.14,1.57,2.16)
    q.box(w*.24,-.031,length*.5,1.09,.18,length-.39,'#bca687')
  }
  if(length>10){
    q.box(-.48,.031,length*.56,1.82,.122,length*.43,'#69553e')
    // Infer low fruit bushes in the worked strips. Keep the closet
    // approach open and let the last stool stop short of its door.
    for(let j=0;j<4;j++){
      const z=length*(.39+.103*j)
      shrub(s,...q.survey(-.48,z),.59+.15*Math.sin(2.72*i+j*1.39))
    }
    if(i%5===1)tree(s,...p.ground.point(x-.49,-d-length+2.7),4.81)
  }
}

const wingWidth=2.05,wingEaves=2.79
function backWing(b,rear,id,x,length,i,wall){
  const d=Math.min(length-.37,2.46+(i%3)*.63)
  const q=face(rear,x,d)
  q.box(0,wingEaves/2-.61,-(d+facingDepth)/2,wingWidth,wingEaves+1.22,d-facingDepth,wall)
  q.block(0,-d/2,wingWidth,d)
  pitch(q,0,wingEaves,-d/2,wingWidth,d,1.07,slate,wall)
  q.box(0,wingEaves-.08,0,wingWidth+.08,.174,.32,iron)
  q.box(0,wingEaves+.103,-d+.038,wingWidth+.1,.194,.11,material('lead','#716e65'))
  const end=b.elevation(id,q,{width:wingWidth,top:wingEaves,base:-1.22,wall,skin:true})
  rear.abut(end,{base:-1.22,top:wingEaves})
  end.course({y:.13,z:.04,height:.53,depth:.13,material:dark})
  return end
}

// The two rows face on to the street without front gardens. Omit the
// likely 1976 attic gables. IDs follow plot order, not street numbers.
function cranhamTerrace(s,p,{side,depth,eaves,yardLength,overDoor}){
  const wall=material('brick',buff),rise=depth*.292
  const {building:b,front,rear,plots}=pairedTerrace(p,{
    id:'jericho/cranham-terrace/'+side,period:1901,
    source:'OS 25-inch Jericho plate. Oxford City Council, Jericho Study (2010), p.55. EA DSM–DTM ridge heights.',
    inferred:'Plot divisions, distribution of upper lights, paint, original roof and rear wings.',
    width:p.w,depth,eaves,base:-1.22,storeys:2,wall,roof:{type:'pitched',rise,cover:material('slate',slate)},
    houses:8,doorInset:.94,windowFraction:.176,overDoor,yardLength
  })
  const sash={kind:'sash',trim:material('paint',trim),glass:material('glass',pane),sill:material('ashlar',ash)}
  const dressing=material('brick',red)
  for(const z of [0,-depth])p.box(0,eaves-.08,z,p.w+.08,.174,.32,iron)
  front.course({y:.13,z:.04,height:.53,depth:.13,material:dark})
  // Polychrome courses sit behind the projecting stone sill.
  for(const y of [.64,2.81,eaves-.38])front.course({y,height:.135,depth:.052,material:dressing})
  if(overDoor==='blind')for(const y of [.49,eaves-.52])front.course({y,height:.11,depth:.044,material:material('brick',blue)})

  for(const {id,index:i,x,width,door,window,hand,party} of plots){
    const paint=material('paint',doors[i%doors.length])
    entry(front,door,paint,false,id+'-door')
    if(party!==null){
      const y=eaves+rise-.14,z=-depth/2
      b.part(id+'-stack',{kind:'chimney',x:party,y,z,width:.81,height:2.25,depth:1.39,pots:4})
      chimney(p,party,y,z,clay,red)
      p.flue(party+.197,y+1.815,z+.38)
      front.cyl(party-.01*width,eaves*.49,.179,.062,.062,eaves+.32,iron,6)
    }
    for(const [room,y,height] of [['ground',1.49,1.51],['upper',eaves-1.43,1.34]]){
      front.opening({...sash,id:id+'-'+room,x:window,y,width:1.18,height,lights:3,rows:4})
      brickHead(front,window,y+height/2,1.18,red)
    }
    if(overDoor==='slit'){
      front.opening({...sash,id:id+'-landing',x:door,y:eaves-1.47,width:.459,height:1.18,lights:1,rows:2})
      brickHead(front,door,eaves-.88,.459,red)
    }else{
      // The blind panel keeps its brick backing. Recess and rubbed
      // heads are inferred from the adjacent Jericho sash boxes.
      front.part(id+'-landing',{kind:'blind',x:door,y:eaves-1.47,width:.86,height:1.45})
      front.cut(door,eaves-1.47,.86,1.45)
      front.box(door,eaves-1.47,-.113,.86,1.45,.094,material('brick',ochre))
      for(const y of [eaves-2.22,eaves-.72])front.box(door,y,.01,1.01,.119,.21,material('brick',brick))
    }
    rear.opening({...sash,id:id+'-rear',x:-window,y:eaves-1.51,width:1.01,height:1.23,lights:2,rows:2})
    rear.door({id:id+'-door',x:-door,width:.96,height:2.03,sill:.08,
      paint:material('wood',oak),trim:ash,kind:'boarded'})
    const wing=backWing(b,rear,id+'-wing',-x+hand*(width/2-1.03),yardLength,i,wall)
    wing.opening({...sash,id:'yard',x:0,y:1.52,width:.87,height:.94,lights:2,rows:2})
    yard(s,p,x,width,depth,yardLength,i,wall)
  }
}

function terrace(s,id,u,v,U,V,n,d,h,col,style='',yards=0,options={}){
  // Long leases follow the hill in separate roof lengths. Split on
  // party axes, retaining the paired door sequence at the breaks.
  if(!options.steps)return houses(range(s,u,v,U,V),id,n,d,h,col,style,yards,options)
  const at=i=>[u+(U-u)*i/n,v+(V-v)*i/n]
  let start=0
  for(const count of options.steps){
    const end=start+count
    const lengths=Array.isArray(yards)?yards.slice(start,end):yards
    const first=(options.first??1)*(start%2?-1:1)
    houses(range(s,...at(start),...at(end)),id+'-'+(start+1),count,d,h,col,style,lengths,
      {first,wings:options.wings?.slice(start,end)})
    start=end
  }
  if(start!==n)throw Error('Party lines outside '+id)
}

export function jerichoCourts(s){
  jerichoJuxon(s,jerichoPoint)
  school(s)
  cranhamTerrace(s,range(s,169.64,-110.32,168.36,-146.81),{
    side:'north',depth:8.9,eaves:5.71,yardLength:15.12,overDoor:'slit'
  })
  cranhamTerrace(s,range(s,171.17,-65.75,170.16,-100.2),{
    side:'south',depth:8.45,eaves:5.68,yardLength:11.81,overDoor:'blind'
  })
  cranhamBays(range(s,164.17,-149.51,163.9,-165.35))
  // Allam, Mount and the two lengths of Cranham Street.
  terrace(s,'allam/west',99.86,-116.57,98.28,-139.13,5,7.16,5.61,buff,'band',[0,6.4,7.1,7.1,6.9])
  // Double-fronted stone house at No.7 Allam, Jericho Study p.41.
  const villa=range(s,94.41,-139.82,93.87,-148.89)
  shell(villa,villa.w,7.31,5.92,2.43,lime)
  entry(villa,0,doors[0],true)
  light(villa,0,4.31,.82,1.26)
  for(const k of sides){
    const g=face(villa,k*2.69,0)
    bay(g,0,1.31,2.54,2.83,true)
    light(g,0,4.39,1.44,1.57)
    arch(g,0,5.18,.78,.56,.117,.12,ash)
    pitch(face(g,0,-1.77,pi/2),0,5.78,0,4.02,3.59,2.27,slate,lime)
    light(face(g,0,.28),0,6.56,.67,.74,2)
    chimney(g,0,7.84,-4.43,brick,red)
    const garden=face(villa.ground,k*2.69,0)
    garden.box(0,.18,3.93,3.74,1.25,.25,brick)
    garden.obstacle(0,3.93,3.74,.25)
    shrub(s,...garden.survey(0,2.67),1.36)
  }
  terrace(s,'allam/east',109.48,-149.1,111.82,-114.92,7,7.64,5.74,buff,'band',13)
  // The Canal bend on the OS lies west of street 569. Keep both
  // end walls back from the model kerb and rake the north return
  // along it. The western two lease widths are consequently estimates.
  terrace(s,'mount/south',86.41,-147.21,44.19,-155.85,10,7.72,5.54,red,'',9.18)
  terrace(s,'mount/north-canal',50.33,-165.475,57.2,-164.02,2,6.74,5.03,brick,'',0,
    {rake:jerichoPoint(53.91,-171.63)})
  terrace(s,'mount/north',57.2,-164.02,64.26,-162.53,2,6.74,5.03,brick)
  // OS 25-inch: 18 fronts north, 17 south. Kelly's 1911 (Leicester
  // 51939) puts the Mission at 29, the baker at 43 beside Canal.
  // Jericho Study p.43 limits the pointed pairs to 32–36 and 44–55.
  // The westernmost pair narrows against the present Canal road line.
  terrace(s,'cranham/canal',19.66,-104.42,27.89,-104.55,2,8.56,5.76,buff,'gothic',0,
    {rake:jerichoPoint(23.69,-112.97)})
  terrace(s,'cranham/north-pairs',27.89,-104.55,71.18,-105.16,10,8.56,5.76,buff,'gothic',
    [5.03,9,10,10,10,10,10,10,10,10],{wings:[2.31,3.05,3.05,3.15,3.15,3.15,3.15,3.15,3.24,3.24]})
  terrace(s,'cranham/allam',71.18,-105.16,98.21,-105.39,6,7.69,5.55,buff,'band',10,{wings:[3.24,3.24,3.17,3.17,3.17,0]})
  terrace(s,'cranham/mission-east',92.05,-96.62,82.09,-96.51,2,7.54,5.49,brick,'six',[0,8.7])
  terrace(s,'cranham/mission-west',77.65,-96.46,68.2,-96.36,2,7.43,5.49,buff,'six',11.23)
  terrace(s,'cranham/south-pairs',68.2,-96.36,45.42,-96.09,5,7.54,5.48,buff,'gothic',11.12)
  terrace(s,'cranham/bakery',45.42,-96.09,16.31,-95.73,7,7.64,5.38,buff,'band',[11,11,11,11,10,10,0],{first:-1,display:6})
  terrace(s,'cranham/middle-north',111.15,-108.62,145.81,-109.39,7,6.97,5.36,red,'',[0,0,0,0,5,6,6])
  terrace(s,'cranham/middle-south',148.89,-99.2,102.88,-96.83,10,7.12,5.33,buff,'band',7,{steps:[4,6]})
  // Full depth of the narrow hatched range two doors from Albert.
  // Jericho Online calls this 27. Roof and round head conjectural.
  const mission=range(s,82.09,-96.51,77.65,-96.46)
  const {front,rear}=streetRange({id:'jericho/cranham/mission',period:1901,
    source:'OS Jericho 25-inch, Kelly’s 1911, Cranham Street. Jericho Online, 27 Cranham Street.',
    depth:18.7,eaves:4.87,storeys:1,wall:material('brick',buff),
    roof:{type:'pitched',rise:1.69,cover:material('slate',slate)},gableEnds:[],
    inferred:'Height, street door, transom and rear openings.'},mission,
    ()=>pitch(face(mission,0,-9.35,pi/2),0,4.87,0,18.7,mission.w,1.69,slate,buff))
  front.door({id:'chapel',x:0,width:1.63,height:2.31,sill:.142,paired:true,
    paint:doors[0],trim:ash,fanlight:'round',fanHeight:.826})
  front.box(0,.03,.173,1.91,.222,.547,ash)
  arch(front,0,2.452,.898,.912,.152,.165,red)
  for(const k of sides){
    front.box(k*1.973,2.19,.068,.376,5.21,.277,red)
    front.box(k*1.973,4.722,.112,.47,.201,.456,ash)
    rear.opening({id:'hall-'+k,x:k*.899,y:2.64,width:1.036,height:2.427,kind:'fixed',lights:3,rows:6})
  }
  front.sign('MISSION ROOM',0,3.91,.069,2.53,.36,dark,trim)
  // The Harcourt Arms stood here from 1869, before the 1938 rebuilding.
  // Jericho Online, “A fresh perspective on Jericho”. The shop joinery
  // and lettering here and on Victor Street are interpretations.
  shop(s,180.83,-111.42,189.84,-111.9,-1,'HARCOURT ARMS',red)
  terrace(s,'cranham/harcourt',189.84,-111.9,244.95,-115.36,12,7.37,5.66,red,'band',21.06,{steps:[4,4,4]})
  terrace(s,'cranham/walton',244.95,-115.36,270,-117.18,5,7.08,5.71,clay,'',19.7,{steps:[2,3]})
  terrace(s,'cranham/long',270,-106.9,183.43,-100.25,19,7.39,5.58,brick,'band',8.51,{steps:[3,4,4,4,4]})
  // Long back closes, garden trees and workshops along the bends.
  // Keep the lane through the middle block clear of boundary walls.
  for(const [u,v,U,V,n] of [[35,-124,88,-135,11],[131,-151,130,-117,7],[197,22,265,18,14],[110,44,150,42,8],[109,-26,173,-30,14],[-32,15,-34,64,10]]){
    const p=range(s,u,v,U,V)
    p.box(0,.43,0,p.w,1.79,.19,clay)
    p.box(0,1.34,0,p.w,.116,.27,ash)
    p.block(0,0,p.w,.19)
    for(let i=0;i<=n;i++){
      const x=p.w*(i/n-.5)
      p.box(x,.51,0,.35,1.98,.36,brick)
    }
  }
  for(const [u,v,h] of [[91,-139,6],[42,-121,5],[65,-127,4],[136,-132,7],[136,-148,4],[153,-154,5],[188,-141,5],[239,-148,6],[151,20,6],[142,19,4],[214,20,5],[244,15,6],[123,25,7],[118,22,4],[152,51,5],[-29,22,4],[-28,39,6],[-31,55,5],[64,35,5],[36,52,8]]){
    tree(s,...jerichoPoint(u,v),h)
  }
  canal(s)
  gardens(s)
  clarendon(s)
}

// The 1899 OS shows a school and enclosed yard where Shirley Place
// appears on the later plate. Jericho Echo 5, p.6 and Study p.54.
// The arrangement of the cross wing and classroom windows is conjectural.
function school(s){
  const p=range(s,268,-186,241,-186)
  shell(p,27,9.6,5.13,3.62,red)
  for(let i=-3;i<=3;i++){
    const x=i*3.81
    light(p,x,2.69,1.94,3.12,3)
    p.box(x,4.42,.082,2.32,.23,.26,buff)
    p.box(x+1.79,2.19,.17,.42,5.17,.46,brick)
    p.box(x+1.79,4.76,.17,.57,.17,.53,ash)
  }
  const wing=range(s,268,-176.4,268,-156)
  shell(wing,20.4,8.31,4.47,2.99,buff)
  for(let i=-2;i<=2;i++)light(wing,i*3.91,2.5,1.88,2.77,3)
  entry(wing,1.92,doors[0],true)
  for(const [a,b,A,B] of [[240,-190,270,-190],[240,-190,240,-150],[240,-150,270,-150],[270,-150,270,-161],[270,-164,270,-190]]){
    const wall=range(s,a,b,A,B)
    wall.box(0,.63,0,wall.w,2.15,.32,brick)
    wall.box(0,1.73,0,wall.w+.1,.17,.43,ash)
    wall.block(0,0,wall.w,.32)
  }
}

function shop(s,u,v,U,V,k,label,col){
  const p=range(s,u,v,U,V),d=8.08,h=6.19,w=p.w
  const book=label==='BOOKBINDERS ARMS',baker=label==='BAKER’S ARMS'
  const wood=book?'#334239':baker?'#394453':'#5e332d'
  const {front,rear,ends}=streetRange({id:'jericho/'+(book?'victor/bookbinders':baker?'albert/bakers':'cranham/harcourt-arms'),
    period:1901,depth:d,eaves:h,storeys:2,gableEnds:[k],wall:material(col===lime?'render':'brick',col),
    source:'OS 25-inch Jericho. '+(book?'POX0105523 (1968), Canal Street return.':
      baker?'Jericho Echo 47, July 2000, No.23 Albert Street.':'Jericho Online, A fresh perspective on Jericho.'),
    inferred:'Pre-rebuilding fenestration, bar joinery and colours.',
    roof:{type:'pitched',cover:material('slate',slate),rise:2.37}},p)
  chimney(p,w*.28*k,h+2,-d/2,clay,red)
  p.flue(w*.28*k+.197,h+3.815,-d/2+.38)
  const sash={kind:'sash',lights:3,rows:4,width:1.29,height:1.53,sill:material('ashlar',ash)}
  function upper(f,x){
    f.opening({...sash,id:'upper-'+x,x,y:4.64})
    f.box(x,5.523,.042,1.531,.231,.162,ash)
  }
  const bay=w/(book?2:3)
  for(const j of book?[-.5,.5]:[-1,0,1])upper(front,j*bay)
  front.door({id:'bar',x:0,width:1.092,sill:.125,height:2.055,paint:wood,trim,fanlight:'square',fanHeight:.328})
  front.box(0,.012,.143,1.361,.226,.537,ash)
  for(const j of sides){
    const x=j*(w/4+.351),width=w/2-1.472
    front.opening({id:'bar-'+j,x,y:1.627,kind:'fixed',lights:4,rows:3,width,height:1.689,trim:wood})
    for(const sign of sides)front.box(x+sign*(width/2+.096),1.36,.049,.195,2.64,.194,wood)
    front.box(x,.391,.046,width+.11,.776,.138,wood)
    front.box(x,.734,.129,width+.18,.125,.238,oak)
    rear.opening({...sash,id:'upper-'+j,x:j*w*.271,y:4.61})
  }
  rear.door({id:'yard',x:0,width:1.063,sill:.096,height:2.149,paint:wood,kind:'boarded'})
  front.box(0,2.91,.152,w+.14,.53,.366,wood)
  front.box(0,3.23,.21,w+.34,.14,.58,trim)
  front.sign(label,0,2.914,.36,w*.72,.425,wood,'#efda9a')
  gutter(front,h,-w/2,w/2,[k*(w/2-.15)])
  gutter(rear,h,-w/2,w/2,[k*(w/2-.15)])
  // Jericho Echo 47. The Albert Street side was blind beside the
  // cellar. POX0105523 shows a much plainer end on Canal than Victor.
  const end=ends[k]
  for(const x of book?[0]:baker?[2.29]:[-2.297,2.297])upper(end,x)
  if(!baker){
    end.door({id:'side',x:k*2.717,width:1.017,height:2.078,sill:.109,paint:wood,fanlight:'square',fanHeight:.265})
    end.opening({...sash,id:'room',x:k*.73,y:1.623})
    if(!book)end.opening({...sash,id:'tap',x:2.32,y:1.623})
  }
  const bracket=face(p,k*(w/2-.68),0)
  bracket.box(0,3.85,.82,.102,.099,1.73,iron)
  bracket.beam(0,3.43,0,0,3.85,.7,.067,iron)
  bracket.box(0,3.29,1.14,.137,.95,.99,wood)
  for(const j of sides)bracket.sign(label,j*.082,3.33,1.14,.92,.28,wood,trim,j*pi/2)
}

function cornerShop(s){
  const p=range(s,165.54,64.14,174.83,63.72),w=p.w/2,d=8.08,cut=1.42
  const plan=[[-w,0],[w-cut,0],[w,cut],[w,d],[-w,d]]
  const shape=new T.Shape(plan.map(([x,z])=>new T.Vector2(x,z)))
  const geometry=new T.ExtrudeGeometry(shape,{depth:6.75,bevelEnabled:false})
  const wall=new T.Mesh(geometry.rotateX(-pi/2),new T.MeshLambertMaterial({color:lime}))
  wall.position.y=-.72
  wall.castShadow=wall.receiveShadow=true
  p.add(wall)
  p.block(-cut/2,-cut/2,p.w-cut,cut)
  p.block(0,-(d+cut)/2,p.w,d-cut)
  hip(p,p.w,d,6.03,2.23,cut+.09)
  chimney(p,-2.28,7.71,-d/2,clay,red)
  const door=face(p,w-cut/2,-cut/2,pi/4)
  entry(door,0,doors[0])
  door.box(0,5.92,0,cut*1.42,.189,.34,iron)
  for(const [f,l] of [[face(p,-cut/2,0),p.w-cut],[face(p,w,-(d+cut)/2,pi/2),d-cut]]){
    const wood='#474938'
    f.box(0,1.29,.014,l*.74,3.03,.33,wood)
    light(face(f,0,.193),0,1.56,l*.74-.4,1.99,6,wood)
    for(const y of [1.01,2.1])f.box(0,y,.37,l*.74-.4,.052,.037,trim)
    for(const j of sides)light(f,l*.226*j,4.38,1.21,1.56,3)
    f.box(0,2.94,.18,l,.31,.46,wood)
    f.box(0,3.14,.19,l,.119,.58,trim)
    f.box(0,5.92,0,l,.189,.34,iron)
  }
  light(door,0,4.43,1.01,1.41)
  door.box(0,3.76,.96,.089,.103,2.03,iron)
  door.beam(0,3.28,0,0,3.76,1.12,.074,iron)
  door.cyl(0,3.63,1.69,.09,.41,.27,iron,4)
  door.cyl(0,3.17,1.69,.39,.23,.66,'#dec699',4)
  door.cyl(0,2.81,1.69,.239,.09,.18,iron,4)
}

// Jericho Online, No.35 Albert Street (2 Nov 1998). The former boys'
// school housed horses below a coal loft. Leave off the 1917 shoring.
function coalLoft(s){
  const f=range(s,91.35,-76.31,92.05,-88.87)
  shell(f,f.w,5.85,5.91,1.95,clay)
  for(const x of [-3.91,0,3.91]){
    f.box(x,1.19,.035,3.15,2.85,.139,oak)
    for(const k of sides){
      f.box(x+.726*k,1.23,.119,1.39,2.74,.075,doors[0])
      f.beam(x+.13*k,.29,.18,x+1.26*k,2.19,.18,.104,oak)
    }
    f.box(x,2.68,.13,3.43,.188,.32,ash)
    if(x)light(f,x,4.31,1.22,1.06,3)
    else{
      f.box(x,4.08,.067,1.72,2.12,.2,oak)
      f.box(x,5.33,.81,.195,.19,2.01,iron)
      f.beam(0,4.94,.09,0,5.32,.94,.135,iron)
      f.cyl(0,5.17,1.57,.218,.218,.116,iron,12,pi/2)
      f.cyl(0,4.74,1.72,.023,.023,.82,oak,6)
      f.beam(0,4.34,1.72,0,4.28,1.55,.063,iron)
    }
  }
}

function canal(s){
  coalLoft(s)
  // Victor Street: POX0110232–34, POX0555389 and POX0065580.
  // The broad display faces Canal, with a smaller case on Victor.
  // Kelly 1911 p.230 lists a shopkeeper at 25 beyond the junction.
  // Use the photographed case, leaving its earlier occupation open.
  terrace(s,'canal/north',14.83,-88.12,9.14,-65.36,5,6.12,5.5,buff,'gothic',[0,0,6.3,6.3,5.55])
  terrace(s,'victor/canal',9,-57,47.77,-57.14,8,7.49,5.36,red,'six',12.02,{corner:-1,wings:[0,3.33,3.33,3.18,3.18,3.24,3.24,2.98]})
  terrace(s,'victor/upper',47.77,-57.14,91.55,-57.48,9,7.92,5.67,brick,'six',[11,11,11,11,11,11,11,10,8],{wings:[2.98,3.26,3.26,3.2,3.2,3.06,3.06,0,0],steps:[4,5]})
  terrace(s,'victor/albert',92,-47.6,60.37,-47.38,7,7.2,5.4,clay,'six',12.92,{wings:[0,2.76,2.76,3.14,3.14,3.31,3.31]})
  terrace(s,'victor/lower',60.37,-47.38,14.11,-47.13,10,7.12,5.33,brick,'six',13.13,{first:-1,steps:[4,6]})
  shop(s,14.11,-47.13,4.28,-47.12,1,'BOOKBINDERS ARMS',lime)
  terrace(s,'canal/victor',4.33,-38.81,4.7,-3.03,8,7.92,5.45,brick,'band',6.34)
  terrace(s,'canal/clarendon',-4.64,65.8,-5.67,10.62,12,7.72,5.26,ochre,'',11.41)
  // Cardigan Street to the north of the schools, with the deep
  // party walls visible through the breaks in the roof line.
  terrace(s,'cardigan/school',12.8,-3.01,62.59,-5.47,11,7.52,5.51,brick,'six',11.85,{first:-1,steps:[5,6]})
  terrace(s,'cardigan/canal-east',62.59,-5.47,92.27,-7.09,6,8.31,5.69,red,'',11.33)
  terrace(s,'cardigan/albert-west',101.37,-9.1,139.94,-11.41,9,6.82,5.15,clay,'six',10.72,{wings:[0,2.99,2.99,3.36,3.36,2.32,2.32,0,0],steps:[4,5]})
  terrace(s,'cardigan/union-west',139.94,-11.41,179.44,-13.84,9,6.61,5.21,red,'',10.6,{steps:[4,5]})
  terrace(s,'cardigan/union-return',180.13,-4.69,143.04,-2.11,8,6.91,5.36,brick,'',7.33)
  terrace(s,'cardigan/bakers',143.04,-2.11,111.75,.12,7,7.31,5.23,buff,'band',6.19)
  // No.23 Albert, with a cart entrance to the yard before the chapel.
  shop(s,111.75,.12,102.42,.78,1,'BAKER’S ARMS',brick)
  const passage=range(s,102.42,8.87,102.5,12.31)
  // Jericho Study p.40 identifies the cart-way. The 3.44 m plot
  // leaves 2.65 m between brick cheeks. Roof and beam depth inferred.
  throughRange(passage,{id:'jericho/albert/cartway',period:1901,depth:6.28,
    eaves:3.58,storeys:1,base:-1.22,wall:material('brick',brick),
    source:'OS Jericho 25-inch. Jericho Study p.40, No.23 Albert.',
    inferred:'Pier thickness, headroom and slate cover.',
    roof:{type:'pitched',rise:1.024,cover:material('slate',slate)}},
    {id:'yard',x:0,width:2.65,height:3.015,lintel:oak})
  pitch(passage,0,3.58,-3.14,passage.w,6.28,1.024,slate,brick)
  gutter(passage,3.58,-passage.w/2,passage.w/2,[1.523])
  passage.ground.box(0,-.065,-3.14,2.65,.17,6.34,'#8b7f69')
  for(const k of sides){
    passage.box(k*1.507,1.401,.049,.346,3.207,.157,brick)
    passage.box(k*1.509,2.889,.061,.441,.244,.289,ash)
    passage.box(k*1.507,.162,.093,.403,.584,.378,'#77685c')
    passage.box(k*.821,3.018,-3.14,.159,.043,6.28,oak)
  }
  // Albert and the short court between Cardigan and Jericho Street.
  terrace(s,'albert/court',102.03,-39.24,102.01,-32.64,1,9.38,4.31,red)
  terrace(s,'albert/chapel',102.3,29.97,102.01,58.57,6,7.41,5.46,red,'',5.62)
  terrace(s,'jericho/end',144,-64.19,149.57,-64.77,1,6.05,5.02,buff,'',8.98)
  terrace(s,'jericho/albert',101.09,-60.02,144,-64.19,9,7.38,5.43,clay,'band',10.33)
  terrace(s,'jericho/south',147.96,-55.64,102.58,-51.03,10,6.13,5.19,brick,'',9.27)
  terrace(s,'jericho/union',164.92,-57.1,147.96,-55.64,4,6.12,5.02,buff,'',8.47)
  terrace(s,'hart/lower',180.16,-21.76,181.26,-52.42,7,7.33,5.25,clay,'',8.48)
}

// OS 1899 (Jericho Study appendix 1, p.4), not the later playground.
// Study pp.23,51 records 24 two-room cottages. The through passage,
// wider break halfway down and two flanking street rows are legible.
// Two floors, individual doors, wash yard fittings and finishes inferred.
function gardens(s){
  terrace(s,'jericho/east',191.54,-69.67,231.04,-70.61,9,7.12,5.09,clay,'',7.61,{steps:[4,5]})
  terrace(s,'jericho/king',235.02,-70.71,266.31,-71.54,7,6.48,5.29,buff,'band',8.37,{steps:[4,3]})
  terrace(s,'jericho/gardens-west',205.98,-60.35,192.54,-59.85,3,6.54,5.21,red,'',11.57)
  terrace(s,'jericho/gardens-east',265.87,-61.64,226.3,-60.46,9,6.56,5.31,buff,'band',14.73,{steps:[5,4]})
  terrace(s,'cardigan/gardens-west',191.77,-15.4,205.98,-16.17,3,6.41,4.96,brick,'',14.2)
  terrace(s,'cardigan/gardens-east',226.3,-16.94,266.75,-18.91,10,7.26,5.25,red,'',12.93,{steps:[4,6]})
  gardensCourt(s)
}

// OS 1876 and 1899, Jericho Study appendix 1 pp.3–4. The narrow
// strip is BETWEEN facing forecourts. Six divisions each side of the
// middle space. The 1899 central hatched island is displaced to one
// side here to keep the surveyed 2.2 m walk open. Use and height unknown.
function gardensCourt(s){
  const wall=material('brick',clay)
  for(const k of sides){
    const u=216.14+k*4.53
    for(const [end,v,V] of [['jericho',-60.4,-40.02],['cardigan',-37.28,-16.72]]){
      const p=terrace(s,'gardens/'+end+(k<0?'-west':'-east'),u,k>0?v:V,u,k>0?V:v,6,5.63,4.65,k>0?clay:brick,'court')
      const w=p.w/6,g=p.ground
      for(let i=0;i<6;i++){
        const x=(i-2.5)*w,hand=i%2?-1:1,a=x+hand*(w/2-.731)
        const mid=x-hand*.644
        g.box(a,-.031,1.634,1.063,.146,3.25,'#ad9477')
        yardWall(g,x-w/2,0,x-w/2,3.24,.97,wall)
        yardWall(g,mid-(w-1.288)/2,3.24,mid+(w-1.288)/2,3.24,.855,wall)
        g.box(a-hand*.538,.4,3.24,.21,1.47,.236,wall)
        g.box(a-hand*.538,1.147,3.24,.262,.1,.295,ash)
      }
      yardWall(g,p.w/2,0,p.w/2,3.24,.97,wall)
    }
  }
  const island=range(s,217.69,-38.64,220.19,-38.64)
  island.box(0,.98,0,2.5,2.64,2.08,wall)
  island.box(0,2.326,0,2.68,.127,2.34,slate,0,0,.138)
  island.block(0,0,2.5,2.08)
  const end=face(island,-1.25,0,-pi/2)
  end.box(0,1.01,.044,.831,1.965,.093,oak)
  end.box(0,2.053,.053,1.064,.123,.147,ash)
}

function clarendon(s){
  // Upper Union Street (Hart), terraces and their long east gardens.
  terrace(s,'hart/union-west',175,53.92,179.28,2.36,11,7.38,5.63,red,'band',12.19)
  terrace(s,'hart/union-east',189.91,2.13,185.73,53.87,11,7.89,5.33,brick,'',11.13)
  terrace(s,'cardigan/king',266.87,-9.59,190.51,-5.49,17,7.41,5.39,buff,'band',[17,17,19,19,20,21,19,20,21,21,20,19,19,19,0,0,0],{steps:[5,4,4,4]})
  terrace(s,'clarendon/union',185.23,62.02,198.83,61.4,3,7.09,5.24,clay)
  terrace(s,'clarendon/walton-west',198.83,61.4,237.86,59.74,9,7.54,5.68,brick,'',23.24,{steps:[4,5]})
  terrace(s,'clarendon/walton-east',237.86,59.74,267.83,58.3,6,7.4,5.96,buff,'band',21.66)
  // No.24 Great Clarendon: former shop on the return, lintels and
  // lantern (Jericho Online house history and Study p.39). No tenant
  // assumed for the 1897 fascia.
  cornerShop(s)
  terrace(s,'clarendon/chapel',112.73,66.97,141.62,65.46,6,7.57,5.51,buff,'band',17.88)
  terrace(s,'clarendon/yard',141.62,65.46,157.52,64.62,4,6.21,5.21,red,'',11.16)
  terrace(s,'clarendon/albert',101.76,67.51,107.37,67.22,1,8.15,5.93,lime)
  const yard=range(s,157.52,64.62,165.54,64.14)
  for(const k of sides){
    yard.box(k*2.86,.68,-.2,2.31,2.16,.39,red)
    yard.box(k*2.86,1.83,-.2,2.4,.16,.52,trim)
    yard.block(k*2.86,-.2,2.31,.39)
  }
  terrace(s,'clarendon/nelson',91.56,77.67,47.34,78.57,10,7.16,5.6,red,'band',10.92,{steps:[6,4]})
  terrace(s,'clarendon/canal',47.34,78.57,5.68,79.44,9,7.83,5.46,brick,'',10.88,{steps:[4,5]})
  terrace(s,'canal/south',5.92,88,5.73,106.92,4,6.97,5.36,red)
  terrace(s,'nelson/canal',6.52,117.52,49.57,116.01,9,7.65,5.67,buff,'band',[0,0,9,9,10,10,10,10,10])
  terrace(s,'nelson/albert',49.57,116.01,90.82,114.56,9,7.07,5.39,clay,'',10.46,{steps:[4,5]})
  terrace(s,'clarendon/hart',144.62,75.93,101.29,77.71,9,7.45,5.61,red,'band',10.08,{steps:[4,5]})
  terrace(s,'nelson/hart',100.05,114.22,144.73,112.08,10,7.47,5.27,buff,'',10.02,{steps:[4,6]})
  const pickets=terrace(s,'hart/pickets',167.14,111.08,170.48,75.02,8,7.35,5.1,lime,'picket',13.7,{hip})
  for(let i=0;i<8;i++){
    const x=(i-3.5)*pickets.w/8,k=i%2?-1:1,b=x+k*(pickets.w/16-.94)
    pickets.box(b,2.63,.39,1.64,.12,.91,slate,0,0,.24)
    for(const j of sides)pickets.beam(b+.56*j,2.22,.15,b+.56*j,2.54,.75,.085,oak)
    const g=face(pickets.ground,x-.59*k,3.18)
    for(const y of [.29,.79])g.box(0,y,0,3.35,.117,.092,trim)
    for(let j=-8;j<=8;j++)g.box(j*.193,.43,0,.114,1.27,.069,trim)
    g.obstacle(0,0,3.35,.11)
    g.ball(.01,.63,-1.76,1.07,.72,.81,'#596132')
  }
}
