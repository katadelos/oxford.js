import {framedSash} from '../../core/sash.js'
import * as T from 'three'
import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {masonry,material} from '../../architecture/materials.js'
import {doorway} from '../../architecture/door.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {face,pitch,arch,trim,slate,iron,oak,brick,ash,pane,sides,pi} from '../../architecture/range.js'

// Aligned on Cardigan Street at Canal Street on the 25-inch Jericho
// plate. u runs towards Walton, v downhill towards Great Clarendon.
// The bends at each end are surveyed independently of this bearing.
const angle=38*pi/180,c=Math.cos(angle),t=Math.sin(angle)
export const jerichoPoint=(u,v)=>[-475+c*u+t*v,-339-t*u+c*v]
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
function yard(s,p,x,w,d,length,i,col){
  const q=face(p.ground,x,-d,pi)
  q.box(0,-.07,length/2,w,.194,length,i%3?'#998669':'#8b874f')
  q.box(w/2,.58,length/2,.18,1.72,length,col)
  q.box(w/2,1.46,length/2,.237,.11,length,ash)
  q.obstacle(w/2,length/2,.18,length)
  q.box(0,.54,length,w,1.9,.18,dark)
  q.obstacle(0,length,w,.18)
  if(length>6){
    q.box(-w*.28,1.03,length-1.14,1.57,2.4,2.16,brick)
    q.box(-w*.28,2.29,length-1.14,1.84,.14,2.44,slate,0,0,.166)
    q.box(-w*.28,.98,length-2.28,.8,1.98,.074,oak)
    q.obstacle(-w*.28,length-1.14,1.57,2.16)
    q.box(w*.24,-.031,length*.5,1.09,.18,length-.39,'#bca687')
  }
  if(length>10){
    q.box(-.48,.031,length*.56,1.82,.122,length*.43,'#69553e')
    for(let j=0;j<4;j++)q.ball(-.48,.21,length*.38+j*1.28,.67,.28,.44,j%2?'#566336':'#707d41')
    if(i%5===1)tree(s,...p.ground.point(x-.49,-d-length+2.7),4.81)
  }
}

const wingWidth=2.05,wingEaves=2.79
function backWing(back,k,w,length,i,col){
  const ext=Math.min(length-.37,2.46+(i%3)*.63)
  const q=face(back,k*(w/2-1.03),ext)
  shell(q,wingWidth,ext,wingEaves,1.07,col)
  return q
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
      const lintel=.215
      front.box(window,y+(height+lintel)/2,0,1.51,lintel,.116,dressing)
    }
    if(overDoor==='slit'){
      front.opening({...sash,id:id+'-landing',x:door,y:eaves-1.47,width:.459,height:1.18,lights:1,rows:2})
    }else{
      front.part(id+'-landing',{kind:'blind',x:door,y:eaves-1.47,width:.86,height:1.45})
      front.box(door,eaves-1.47,.05,.86,1.45,.14,material('brick',ochre))
      for(const y of [eaves-2.22,eaves-.72])front.box(door,y,.16,1.01,.119,.21,material('brick',brick))
    }
    rear.opening({...sash,id:id+'-rear',x:-window,y:eaves-1.51,width:1.01,height:1.23,lights:2,rows:2})
    rear.door({id:id+'-door',x:-door,width:.96,height:2.03,sill:.08,
      paint:material('wood',oak),trim:ash,kind:'boarded'})
    const wing=backWing(face(rear,-x,0),hand,width,yardLength,i,buff)
    b.elevation(id+'-wing',wing,{width:wingWidth,top:wingEaves,base:-1.22})
      .opening({...sash,id:'yard',x:0,y:1.52,width:.87,height:.94,lights:2,rows:2})
    yard(s,p,x,width,depth,yardLength,i,buff)
  }
}

function terrace(s,u,v,U,V,n,d,h,col,style='',depth=0){
  const p=range(s,u,v,U,V),w=p.w/n,gothic=style==='gothic',projecting=style==='bay'||style==='cant'
  const r=d*(gothic?.329:.292),rear=shell(p,p.w,d,h,r,col,style==='picket')
  const trimBrick=col===buff?red:buff
  if(style==='diaper'||gothic||projecting){
    for(const y of [.64,2.81,h-.38])p.box(0,y,.056,p.w,.135,.136,trimBrick)
    if(style==='diaper')for(const y of [.49,h-.52])p.box(0,y,.054,p.w,.11,.125,blue)
  }
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*w,k=i%2?-1:1,win=-k*.176*w,a=k*(w/2-.94)
    const f=face(p,x,0),back=face(rear,-x,0)
    entry(f,a,doors[(i+n*3)%doors.length],gothic||style==='gable')
    if(i%2===0){
      chimney(f,i===n-1?-.38*w:w*.5,h+r-.14,-d/2,clay,gothic?buff:red)
      f.cyl(i===n-1?-w*.47:w*.49,h*.49,.179,.062,.062,h+.32,iron,6)
    }
    if(projecting){
      bay(f,win,1.31,2.26,2.81,style==='cant')
      const g=face(p.ground,x,0)
      g.box(a,-.061,1.57,1.17,.195,3.17,'#bfa98c')
      g.box(-k*.69,.165,3.07,w-1.38,1.2,.246,brick)
      g.box(-k*.69,.79,3.07,w-1.34,.126,.317,trim)
      g.box(w/2,.19,1.54,.224,1.07,3.1,brick)
      g.ball(win,.49,2.18,.73,.61,.53,'#4e6336')
      g.obstacle(-k*.69,3.07,w-1.38,.23)
    }
    for(const y of [1.49,h-1.43]){
      if(y===1.49&&projecting)continue
      if(gothic){
        for(const j of sides)light(f,win+j*.46,y,.676,1.42,1)
        f.cyl(win,y,.199,.071,.079,1.66,trim,7)
        f.box(win,y+.839,.15,2.07,.174,.318,trim)
      }else{
        light(f,win,y,style==='picket'?.96:1.18,y<2?1.51:1.34)
        f.box(win,y+(y<2?.898:.814),.099,1.51,.17,.215,col===buff?red:ash)
        if(style==='diaper')f.box(win,y+(y<2?.89:.824),.183,.242,.23,.162,trim)
      }
    }
    if(style==='gable'&&(i===0||i===n-1||i===Math.floor(n/2))){
      const w0=i>0&&i<n-1?2.61:w
      pitch(face(f,0,-d*.26,pi/2),0,h-.08,0,d*.56,w0,2.26,slate,buff)
      light(face(f,0,d*.02+.02),0,h+.68,.84,1.01,2)
    }
    if(h>7)light(f,win,4.19,1.21,1.54,2)
    light(back,-win,h-1.51,1.01,1.23,2)
    back.box(-a,1.01,.087,.96,2.17,.17,oak)
    const length=Array.isArray(depth)?depth[i]:depth
    if(length>3.8){
      const q=backWing(back,k,w,length,i,col)
      light(q,0,1.52,.87,.94,2)
    }else light(back,-win,1.48,1.04,1.24)
    if(length)yard(s,p,x,w,d,length,i,col)
  }
  return p
}

export function jerichoCourts(s){
  // Juxon, before the twentieth-century changes behind the south side.
  terrace(s,64.1,-201.1,95.9,-201.1,6,8.27,5.91,buff,'bay',23.6)
  terrace(s,101,-201.9,162,-202.1,12,8.4,5.91,buff,'bay',32.4)
  terrace(s,164.4,-202.1,226.38,-202.5,12,8.72,5.75,buff,'bay',28.6)
  terrace(s,230.3,-203.21,270,-203.23,8,8.72,5.85,buff,'cant',25.3)
  terrace(s,96.5,-185.29,66.6,-185.29,6,7.8,5.72,buff,'bay',13.76)
  terrace(s,165.28,-185.46,107.33,-185.12,12,7.83,5.92,buff,'gable',14.97)
  terrace(s,238,-185.27,174.47,-185.14,12,8.04,5.83,buff,'bay',24)
  school(s)
  cranhamTerrace(s,range(s,169.64,-110.32,168.36,-146.81),{
    side:'north',depth:8.9,eaves:5.71,yardLength:15.12,overDoor:'slit'
  })
  cranhamTerrace(s,range(s,171.17,-65.75,170.16,-100.2),{
    side:'south',depth:8.45,eaves:5.68,yardLength:11.81,overDoor:'blind'
  })
  terrace(s,164.17,-149.51,163.9,-165.35,3,9.24,5.85,buff,'bay',15)
  // Allam, Mount and the two lengths of Cranham Street.
  terrace(s,99.86,-116.57,98.28,-139.13,5,7.16,5.61,buff,'diaper')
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
    garden.ball(0,.71,2.67,1.21,.86,.94,'#526136')
  }
  terrace(s,109.48,-149.1,111.82,-114.92,7,7.64,5.74,buff,'diaper',13)
  terrace(s,86.41,-147.21,40.53,-156.6,10,7.72,5.54,red,'',9.18)
  terrace(s,46.75,-166.23,64.26,-162.53,4,6.74,5.03,brick)
  terrace(s,16.45,-104.37,57.18,-105.04,9,8.56,5.76,buff,'gothic',10)
  terrace(s,57.18,-105.04,98.21,-105.39,9,7.69,5.55,buff,'gothic',10)
  terrace(s,92.05,-96.62,55.94,-96.21,7,7.54,5.49,buff,'gothic',[0,8.7,11,11,11,11,11])
  terrace(s,111.15,-108.62,145.81,-109.39,7,6.97,5.36,red,'',[0,0,0,0,5,6,6])
  terrace(s,148.89,-99.2,102.88,-96.83,10,7.12,5.33,buff,'diaper',7)
  terrace(s,49.63,-96.13,15.5,-95.73,7,7.64,5.38,red,'diaper',11.12)
  // The Wesleyan Mission Room at 27 Cranham (Jericho Online, 27
  // Cranham Street). The height and round-headed lights are inferred.
  const mission=range(s,55.94,-96.21,49.63,-96.13)
  shell(mission,mission.w,10.88,4.87,2.01,buff)
  for(const x of sides){
    light(mission,x*1.93,2.25,.86,2.23)
    arch(mission,x*1.93,3.44,.51,.54,.14,.136,red)
  }
  entry(mission,0,doors[0],true)
  mission.sign('MISSION ROOM',0,3.48,.19,2.53,.36,dark,trim)
  // The Harcourt Arms stood here from 1869, before the 1938 rebuilding.
  // Jericho Online, “A fresh perspective on Jericho”. The shop joinery
  // and lettering here and on Victor Street are interpretations.
  shop(s,180.83,-111.42,189.84,-111.9,-1,'HARCOURT ARMS',red)
  terrace(s,189.84,-111.9,244.95,-115.36,12,7.37,5.66,red,'diaper',21.06)
  terrace(s,244.95,-115.36,270,-117.18,5,7.08,5.71,clay,'',19.7)
  terrace(s,270,-106.9,183.43,-100.25,19,7.39,5.58,brick,'diaper',8.51)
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
  shell(p,w,d,h,2.37,col)
  chimney(p,w*.28*k,h+2,-d/2,clay,red)
  const wood=label==='BOOKBINDERS ARMS'?'#334239':label==='BAKER’S ARMS'?'#394453':'#5e332d'
  const side=face(p,k*w/2,-d/2,k*pi/2)
  for(const [f,length] of [[p,w],[side,d]]){
    // Jericho Echo 47 (July 2000), No.23. The Albert Street side
    // was blind at ground level to keep the beer cellar cool.
    const cellar=f===side&&label==='BAKER’S ARMS'
    const b=length/3
    for(const x of [-b,0,b]){
      light(f,x,4.64,1.29,1.53,3)
      if(cellar)continue
      if(x===0&&f===p)entry(f,0,wood)
      else{
        f.box(x,1.39,.097,b-.23,2.67,.22,wood)
        light(face(f,0,.184),x,1.65,b-.56,1.72,3,wood)
        f.box(x,.399,.213,b-.48,.44,.08,oak)
      }
    }
    if(cellar)continue
    f.box(0,2.91,.152,length+.14,.53,.366,wood)
    f.box(0,3.23,.21,length+.34,.14,.58,trim)
    f.sign(label,0,2.914,.36,length*.72,.425,wood,'#efda9a')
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
  terrace(s,14.83,-88.12,9.14,-65.36,5,6.12,5.5,buff,'gothic')
  terrace(s,9,-57,47.77,-57.14,8,7.49,5.36,red,'',12.02)
  terrace(s,47.77,-57.14,91.55,-57.48,9,7.92,5.67,buff,'diaper',[11,11,11,11,11,11,11,10,8])
  terrace(s,92,-47.6,60.37,-47.38,7,7.2,5.4,clay,'',12.92)
  terrace(s,60.37,-47.38,14.11,-47.13,10,7.12,5.33,buff,'diaper',13.13)
  shop(s,14.11,-47.13,4.28,-47.12,1,'BOOKBINDERS ARMS',lime)
  terrace(s,4.33,-38.81,4.7,-3.03,8,7.92,5.45,brick,'diaper')
  terrace(s,-4.64,65.8,-5.67,10.62,12,7.72,5.26,ochre,'',11.41)
  // Cardigan Street to the north of the schools, with the deep
  // party walls visible through the breaks in the roof line.
  terrace(s,12.8,-3.01,62.59,-5.47,11,7.52,5.51,buff,'diaper',11.85)
  terrace(s,62.59,-5.47,92.27,-7.09,6,8.31,5.69,red,'',11.33)
  terrace(s,101.37,-9.1,139.94,-11.41,9,6.82,5.15,clay,'',10.72)
  terrace(s,139.94,-11.41,179.44,-13.84,9,6.61,5.21,red,'',10.6)
  terrace(s,180.13,-4.69,143.04,-2.11,8,6.91,5.36,brick,'',7.33)
  terrace(s,143.04,-2.11,111.75,.12,7,7.31,5.23,buff,'diaper',6.19)
  // No.23 Albert, with a cart entrance to the yard before the chapel.
  shop(s,111.75,.12,102.42,.78,1,'BAKER’S ARMS',brick)
  const passage=range(s,102.42,8.87,102.5,12.31)
  passage.box(0,3.32,-3.16,passage.w,.61,6.34,brick)
  passage.box(0,3.6,-3.16,passage.w+.23,.17,6.75,slate)
  for(const k of sides){
    passage.box(k*1.52,1.39,-3.14,.39,3.57,6.28,brick)
    passage.block(k*1.52,-3.14,.39,6.28)
  }
  // Albert and the short court between Cardigan and Jericho Street.
  terrace(s,102.03,-39.24,102.01,-32.64,1,9.38,4.31,red)
  terrace(s,102.3,29.97,102.01,58.57,6,7.41,5.46,red,'',5.62)
  terrace(s,144,-64.19,149.57,-64.77,1,6.05,5.02,buff,'',8.98)
  terrace(s,101.09,-60.02,144,-64.19,9,7.38,5.43,clay,'diaper',10.33)
  terrace(s,147.96,-55.64,102.58,-51.03,10,6.13,5.19,brick,'',9.27)
  terrace(s,164.92,-57.1,147.96,-55.64,4,6.12,5.02,buff,'',8.47)
  terrace(s,180.16,-21.76,181.26,-52.42,7,7.33,5.25,clay,'',8.48)
}

// OS 1899 (Jericho Study appendix 1, p.4), not the later playground.
// Study pp.23,51 records 24 two-room cottages. The through passage,
// wider break halfway down and two flanking street rows are legible.
// Two floors, individual doors, wash yard fittings and finishes inferred.
function gardens(s){
  terrace(s,191.54,-69.67,231.04,-70.61,9,7.12,5.09,clay,'',7.61)
  terrace(s,235.02,-70.71,266.31,-71.54,7,6.48,5.29,buff,'diaper',8.37)
  terrace(s,208.44,-60.35,192.54,-59.85,4,6.54,5.21,red,'',11.57)
  terrace(s,265.87,-61.64,224.38,-60.46,9,6.56,5.31,buff,'diaper',14.73)
  terrace(s,191.77,-15.4,208.03,-16.17,4,6.41,4.96,brick,'',14.2)
  terrace(s,224.17,-16.94,266.75,-18.91,10,7.26,5.25,red,'',12.93)
  for(const k of sides){
    const u=216.14+k*1.98
    for(const [v,V] of [[-60.4,-39.99],[-37.39,-16.72]]){
      terrace(s,u,k>0?v:V,u,k>0?V:v,6,4.69,4.65,k>0?clay:brick,'',1.19)
    }
    const p=range(s,u,-39.99,u,-37.39)
    p.box(-.23,.49,-k*4.54,1.83,1.11,1.31,ash)
    p.box(-.23,1.06,-k*4.54,1.53,.09,1.12,'#534b3c')
    p.cyl(.87,.76,-k*4.54,.106,.166,1.88,iron,8)
    p.beam(.87,1.51,-k*4.54,.33,1.42,-k*4.54,.117,iron)
  }
}

function clarendon(s){
  // Upper Union Street (Hart), terraces and their long east gardens.
  terrace(s,175,53.92,179.28,2.36,11,7.38,5.63,red,'diaper',12.19)
  terrace(s,189.91,2.13,185.73,53.87,11,7.89,5.33,brick,'',11.13)
  terrace(s,266.87,-9.59,190.51,-5.49,17,7.41,5.39,buff,'diaper',[17,17,19,19,20,21,19,20,21,21,20,19,19,19,0,0,0])
  terrace(s,185.23,62.02,198.83,61.4,3,7.09,5.24,clay)
  terrace(s,198.83,61.4,237.86,59.74,9,7.54,5.68,brick,'',23.24)
  terrace(s,237.86,59.74,267.83,58.3,6,7.4,5.96,buff,'diaper',21.66)
  // No.24 Great Clarendon: former shop on the return, lintels and
  // lantern (Jericho Online house history and Study p.39). No tenant
  // assumed for the 1897 fascia.
  cornerShop(s)
  terrace(s,112.73,66.97,141.62,65.46,6,7.57,5.51,buff,'diaper',17.88)
  terrace(s,141.62,65.46,157.52,64.62,4,6.21,5.21,red,'',11.16)
  terrace(s,101.76,67.51,107.37,67.22,1,8.15,5.93,lime)
  const yard=range(s,157.52,64.62,165.54,64.14)
  for(const k of sides){
    yard.box(k*2.86,.68,-.2,2.31,2.16,.39,red)
    yard.box(k*2.86,1.83,-.2,2.4,.16,.52,trim)
    yard.block(k*2.86,-.2,2.31,.39)
  }
  terrace(s,91.56,77.67,47.34,78.57,10,7.16,5.6,red,'diaper',10.92)
  terrace(s,47.34,78.57,5.68,79.44,9,7.83,5.46,brick,'',10.88)
  terrace(s,5.92,88,5.73,106.92,4,6.97,5.36,red)
  terrace(s,6.52,117.52,49.57,116.01,9,7.65,5.67,buff,'diaper',[0,0,9,9,10,10,10,10,10])
  terrace(s,49.57,116.01,90.82,114.56,9,7.07,5.39,clay,'',10.46)
  terrace(s,144.62,75.93,101.29,77.71,9,7.45,5.61,red,'diaper',10.08)
  terrace(s,100.05,114.22,144.73,112.08,10,7.47,5.27,buff,'',10.02)
  const pickets=terrace(s,167.14,111.08,170.48,75.02,8,7.35,5.1,lime,'picket',13.7)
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
