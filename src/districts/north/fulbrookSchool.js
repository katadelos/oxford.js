import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {run,face,oak,iron,trim,pi,sides,slate} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {gableFace} from '../../architecture/gable.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {roofStack} from '../../architecture/roofs/assembly.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {panels} from '../../core/facade.js'
import {gradeTerrain,heightAt} from '../../landscape/terrain.js'
import {grid,world} from '../../survey/southRoads.js'
import {parcel,path,gravel} from '../../landscape/cover.js'
import {rubble,honey} from './burfordStone.js'

const stone=material('rubble',honey),interior='#d8ccb0',frame='#594637',floor=.069

// The cuts also control the limewashed inside of each jamb and the
// collision piers on either side of a door.
export function roomWall(model,id,s,width,top,rise=0,wall=stone){
  const base=-1.28,holes=[]
  if(rise)gableFace(s,{base,width,eaves:top,rise,wall})
  const f=model.elevation(id,s,{base,width,top:top+rise,wall,skin:!rise})
  const cut=f.cut
  f.cut=(x,y,w,h)=>{
    holes.push({left:x-w/2,right:x+w/2,bottom:y-h/2,head:Math.min(top,y+h/2)})
    return cut(x,y,w,h)
  }
  f.beforeBatch(()=>{
    panels(width,0,top,holes,(x,y,w,h)=>f.box(x,y,-.294,w,h,.268,interior))
    let edge=-width/2
    for(const {left,right,bottom} of holes){
      if(bottom>.35)continue
      if(left>edge)f.obstacle((edge+left)/2,-.2,left-edge,.4)
      edge=right
    }
    if(width/2>edge)f.obstacle((edge+width/2)/2,-.2,width/2-edge,.4)
  })
  return f
}

function light(f,id,x,w,h,columns=3,y=2.025){
  f.opening({id,kind:'segmental',x,y,width:w,height:h,lights:columns,rows:4,rise:.14},()=>{
    clearPane(f,x,y,w,h)
    for(let i=0;i<=columns;i++){
      const u=x+w*(i/columns-.5)
      f.box(u,y,-.127,.064,h,.077,frame)
      if(i<columns)f.box(u+w/(columns*2),y,-.132,.023,h,.036,frame)
    }
    for(let i=0;i<=4;i++)f.box(x,y+h*(i/4-.5),-.13,w,i%2?.025:.071,.081,frame)
    f.box(x,y-h/2-.06,-.129,w+.23,.122,.634,trim)
    for(let i=-4;i<=4;i++){
      const a=i/4.5
      f.box(x+a*(w+.28)/2,y+h/2+.029-.14*a*a,-.076,(w+.28)/9,.194,.298,
        i===0?trim:rubble,0,-.56*a/(w+.28))
    }
  })
}
function entry(f,id,x,width=1.02){
  f.door({id,x,width,height:2.08,sill:floor,paint:frame,kind:'boarded',walkThrough:'left'})
  f.box(x,-.094,-.11,width+.1,.326,.7,trim)
}

function desks(s){
  const f=retain(s,'fulbrook-classroom')
  // Elford, 15 May 1906 POX0164824–26, 35. Opposing views show
  // the desk falls parallel to the grating. Split for the cross aisle
  // opposite the playground door. The infant seats are an estimate.
  function row(x,z,w,desk=true){
    f.box(x,.49,z,.239,.053,w,'#77533b')
    if(desk)f.box(x-.365,.763,z,.318,.051,w,'#745139',0,-.128)
    for(const k of sides){
      const v=z+k*(w/2-.249)
      f.box(x-.046,.264,v,.046,.453,.043,iron)
      if(desk){
        f.box(x-.426,.408,v,.039,.693,.046,iron)
        f.box(x-.22,.444,v,.476,.043,.047,iron)
      }
      f.box(x-.192,.097,v,.726,.055,.069,iron)
      for(const b of sides)f.beam(x-.046,.257,v,x-.046+b*.128,.114,v,.041,iron)
    }
    f.obstacle(x-.184,z,.721,w)
  }
  for(const [z,w] of [[-3.396,4.87],[-9.229,2.96]]){
    for(const x of [2.066,2.98,3.894])row(x,z,w)
  }
  for(const x of [-3.68,-2.846])row(x,-7.338,1.532,false)
  for(const z of [-.448,-11.033]){
    f.box(2.15,.602,z,5.24,1.082,.057,'#624936')
    f.box(2.15,1.144,z,5.23,.077,.105,'#503a2c')
  }
  for(const [z,w] of [[-3.291,5.688],[-9.453,3.106]]){
    f.box(4.74,.477,z,.05,.841,w,'#624936')
    f.box(4.689,.9,z,.12,.078,w,'#503a2c')
  }
  const fire=retain(face(s,-.53,-6.98,pi/2),'fulbrook-grate')
  fire.box(0,1.716,-.014,1.62,3.451,.47,interior)
  fire.box(0,.746,.238,1.1,1.33,.05,iron)
  fire.box(0,1.596,.227,1.86,.12,.37,trim)
  for(const k of sides)fire.box(k*.642,.804,.223,.174,1.47,.252,trim)
  fire.box(0,.099,.566,2.087,.081,1.103,'#62534c')
  fire.cyl(0,.563,.608,.241,.227,.88,iron,14)
  for(const y of [.221,.809,.994])fire.cyl(0,y,.608,.258,.258,.067,'#534740',14)
  fire.cyl(0,1.768,.608,.084,.084,1.506,'#484243',10)
  fire.box(0,2.485,.238,.155,.16,.868,iron)
  for(let i=-8;i<=8;i++)fire.box(i*.12,.524,1.036,.021,.858,.023,iron)
  fire.box(0,.965,1.036,1.947,.042,.05,iron)
  for(const k of sides){
    fire.box(k*.96,.965,.539,.042,.046,1.046,iron)
    for(let i=1;i<=7;i++)fire.box(k*.96,.524,1.036-i*.124,.021,.858,.023,iron)
  }
  fire.obstacle(0,.562,1.982,1.082)
  const corner=retain(face(s,-1.527,-6.1,-pi*.75),'fulbrook-infant-stove')
  corner.box(0,1.74,-.11,1.08,3.49,.598,interior)
  corner.box(0,.59,.201,.76,1.028,.06,iron)
  corner.box(0,1.274,.126,1.211,.093,.45,trim)
  corner.obstacle(0,.053,.967,.423)
  f.box(.06,1.503,-9.86,.074,1.146,1.459,'#353831')
  for(const k of sides)f.beam(.166,.07,-9.86+k*.567,-.04,2.213,-9.86+k*.443,.064,oak)
  f.obstacle(.047,-9.86,.246,1.48)
  f.box(.042,.6,-1.232,.624,1.14,1.449,oak)
  f.obstacle(.042,-1.232,.624,1.449)
  for(let i=0;i<7;i++){
    const z=-.75-i*1.68
    f.box(2.17,3.41,z,5.49,.162,.13,frame)
    for(const k of sides)f.beam(2.17+k*2.66,3.4,z,2.17,5.95,z,.126,frame)
  }
}

// Plan 89 (POX0580764–65). The 34'6" x 17'3" main room runs N–S.
// Infants 12' x 17' project farther west than the cloakroom. OS SP2513
// plot 98 gives the orientation and yards. 1906 POX0164831/34 confirm
// the cross-roof and lateral chimney. Heights and platform inferred.
export function fulbrookSchool(){
  const level=heightAt(...world(-25030.64,-6537.93))
  gradeTerrain(-25043,-6550,-25018,-6526,(X,Z,h)=>{
    const [x,z]=grid(X,Z)
    const r=Math.min(1,Math.max(0,Math.max(Math.abs(x+25030.64)-6.81,Math.abs(z+6537.93)-7.22)/4))
    return level+(h-level)*r*r*(3-2*r)
  })
  const f=run(-25035.86,-6532.6,-25025.48,-6532.14)
  const footprint=[[-3.9,0],[5.19,0],[5.19,-11.48],[-5.19,-11.48],[-5.19,-5.33],[-3.9,-5.33]]
  const model=building(f,{id:'fulbrook/school',period:1913,source:'OS SP2513 98, Elford POX0580764–65, POX0164824–34 (1906)',
    inferred:'Eaves, stone and wood finishes, desk spacing',width:f.w,depth:11.48,eaves:3.38,wall:stone,
    roof:{rise:3.14,cover:slate},outline:footprint.map(p=>f.survey(...p))})
  f.footprintPolygon(footprint)
  for(const [x,z,w,d] of [[.645,-2.665,9.09,5.33],[0,-8.405,10.38,6.15]])
    f.box(x,floor-.14,z,w-.15,.28,d+.007,'#967857')
  const south=roomWall(model,'south',face(f,2.15,0),6.08,3.38,3.14)
  const north=roomWall(model,'north',face(f,2.15,-11.48,pi),6.08,3.38,3.14)
  for(const g of [south,north])light(g,'end',0,2.29,2.03,3,2.17)
  const east=roomWall(model,'playground',face(f,5.19,-5.74,pi/2),11.48,3.38)
  entry(east,'girls',1.23,1.08)
  light(east,'playground-south',-2.49,2.12,2.08)
  light(east,'playground-north',3.36,1.84,2.08)
  const west=roomWall(model,'road',face(f,-5.19,-8.405,-pi/2),6.15,3.38,2.99)
  light(west,'infants',0,1.83,1.96)
  roomWall(model,'infants-north',face(f,-3.04,-11.48,pi),4.3,3.38)
  roomWall(model,'infants-shoulder',face(f,-4.545,-5.33),1.29,3.38)
  const lobby=roomWall(model,'cloakroom',face(f,-3.9,-2.665,-pi/2),5.33,2.84)
  entry(lobby,'boys',.05,1.05)
  for(const k of sides)light(lobby,'small-'+k,k*1.53,.845,1.26,2,1.83)
  roomWall(model,'lobby-end',face(f,-2.395,0),3.01,2.84,1.63)
  const spine=roomWall(model,'partition',face(f,-.89,-5.74,-pi/2),11.48,3.38,0,interior)
  for(const x of [-3.03,3.125]){
    spine.aperture({x,width:1.08,base:floor,top:2.36})
    spine.box(x,floor-.081,-.27,1.102,.177,.861,'#836446')
  }
  roomWall(model,'cloaks',face(f,-2.395,-5.33),3.01,3.38,0,interior)
  roofPlanes(f,{colour:slate,lining:frame,thickness:.132,wings:[
    {x:2.15,z:-5.74,width:11.85,depth:6.46,rise:3.34,y:3.28,yaw:pi/2},
    {x:-1.64,z:-8.405,width:7.49,depth:6.51,rise:3.165,y:3.28},
    {x:-2.395,z:-3.5,width:7.4,depth:3.39,rise:1.85,y:2.76,yaw:pi/2}
  ]})
  roofStack(f,{x:-.91,z:-6.65,width:1.06,depth:.62,base:2.44,shoulder:4.25,sill:5.72,top:7.32,
    colour:new Color(rubble),flues:2})
  desks(f)
  // POX0164827/28/30/32. Bare playgrounds divided up to the privies.
  parcel([[-25043,-6531],[-25040,-6547],[-25014.7,-6545.9],[-25012,-6530.2]],gravel)
  path([[-25047,-6539],[-25041,-6539],[-25039,-6535.4],lobby.survey(.05,0)],1.44)
  path([east.survey(1.23,0),[-25022,-6538.9],[-25020,-6541],[-25016,-6540]],1.42)
}
