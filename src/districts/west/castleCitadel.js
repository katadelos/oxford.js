import {Color,Shape,Path,ExtrudeGeometry,Vector2} from 'three'
import {wallInfill} from '../../architecture/gable.js'
import {placed,retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {hippedRange} from '../../architecture/hipped.js'
import {run,face,pi,sides,iron,slate,oak,groundLevel,gradedSill} from '../../architecture/range.js'
import {jointedArch} from '../../architecture/masonry/jointedStone.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {loft,samples} from '../../architecture/geometry/surfaces.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {downpipe} from '../../architecture/roofs/rainwater.js'
import {dress,red,brown,os,period,window,entry,walk} from './castlePlots.js'

// Sherwood's 1888 Citadel. The Swan & Castle archive, Castle Street
// 1901: count three single sashes between the west tower and the door,
// then two narrow lights over it. The last east bay is behind the inn.
// Oxfordshire Buildings Index pp.41–42 (Chronicle 13 Oct 1888, VBII
// 163–166). Take 70 by 42 feet as the galleried hall within the longer
// OS frontage. East stair and shallow rear rooms are reconstructions.
const source=os+'Oxfordshire Buildings Index pp.41–42. The Swan & Castle, Castle Street, 1901.'
const inferred='70 by 42 ft hall within the full site. East end, rear, roof pitch and colours estimated.'
const wall=material('brick','#934631'),box=material('paint','#ddd1b9')
const stone=new Color(dress.tint),soffit=new Color('#a58a6d')
const ledge=new Color('#eadab9'),slates=new Color('#4e484a')
const hall=21.336,depth=12.802,h=9.39
const west=[72.14,413.87],east=[94.75,392.55]

// The gable is a pierced parapet. Its back remains exposed from the
// tower. The ring projects on both sides of the half-brick bevel.
function eye(f){
  const z=.253,Z=-.196,y=10.49
  f.part('oculus',{kind:'oculus',x:0,y,z,width:1.89,height:1.89})
  const ring=r=>samples(32,t=>[r*Math.sin(2*pi*t),y+r*Math.cos(2*pi*t)],true)
  const g=[[-2.036,h-.022],[2.036,h-.022],[0,12.883]]
  const trace=stoneTrace(mouldings(f,1600)),hole=ring(.719)
  const path=points=>points.map(p=>new Vector2(...p))
  const shape=new Shape(path(g))
  shape.holes.push(new Path(path(hole)))
  const {vertices,pose}=wallInfill(f,wall)
  const skin=new ExtrudeGeometry(shape,{depth:z-Z,bevelEnabled:false})
  skin.translate(0,0,Z).applyMatrix4(pose)
  vertices.push(...skin.attributes.position.array)
  trace.bevel(stone,ring(.92),z,ring(.92),.344)
  trace.bevel(ledge,ring(.92),.344,ring(.873),.397)
  trace.plane(stone,.397,ring(.873),[ring(.751)])
  trace.bevel(soffit,ring(.751),.397,hole,z)
  trace.plane(new Color('#233238'),.01,hole)
  const ironwork=retain(f,'oculus')
  for(let j=0;j<4;j++){
    const x=.73*Math.sin(j*pi/4),v=.73*Math.cos(j*pi/4)
    ironwork.beam(-x,y-v,.063,x,y+v,.063,.047,iron)
  }
  ironwork.cyl(0,y,.09,.131,.131,.082,iron,16,0,pi/2)
  for(const k of sides)f.beam(k*2.105,h-.037,.042,0,13.027,.042,.208,dress)
}

function gallery(f,x,y,id,width=1.23,height=2.37){
  window(f,id,x,y,width,height,'sash',2,4,{trim:box})
  const g=retain(f,id)
  g.box(x,y+height/2+.153,.042,width+.384,.306,.22,dress)
  g.box(x,y-height/2-.12,.067,width+.39,.16,.26,dress)
  for(const k of sides){
    g.box(x+k*(width*.5+.092),y,.014,.183,height,.107,brown)
    g.box(x+k*(width*.5+.092),y+height*.5-.128,.063,.197,.256,.188,dress)
  }
}

function gate(f){
  const sill=gradedSill(f,0,1.86,.115)
  f.door({id:'entry',width:1.86,height:2.844,paired:true,paint:'#483228',sill,trim:oak,
    fanlight:'square',fanHeight:.31})
  f.box(0,sill-.199,.176,2.35,.398,.554,dress)
  f.part('arch',{kind:'arch',x:0,y:sill+1.987,width:2.65,height:4.06,z:.24})
  jointedArch(face(f,0,.287),{width:1.934,base:sill,spring:sill+3.154,rise:.465,band:.274,depth:.429,
    count:11,rows:7,arris:.014,joint:.012})
  const cap=[[0,sill+3.154,.082]]
  for(let i=0;i<=18;i++){
    const x=(i-9)*.107
    cap.push([x,sill+2.381+Math.sqrt(1.533-x*x),.082])
  }
  const draw=mouldings(f,380),paint=new Color('#403634')
  for(let i=2;i<cap.length;i++)draw(paint,cap[0],cap[i-1],cap[i])
  for(const k of sides){
    f.box(k*1.908,h/2-.35,.074,.285,h+.7,.362,wall)
    gallery(f,k*.619,6.413,'pair-'+k,.863,2.346)
  }
  eye(f)
}

function tower(f,width){
  const d=width+.062,top=10.982
  const t=placed(f,-(hall+width)/2,.362,0,0)
  t.w=width
  const {front,left,right,rear}=hippedRange({id:'castle-street/citadel/tower',period,source,inferred,
    base:-2.06,depth:d,eaves:top,wall,roof:{rise:0,cover:slate},cornice:dress},t)
  for(const side of [front,left,right,rear]){
    const w=side.w
    side.box(0,top+.253,-.121,w,.506,.333,wall)
    for(let j=0;j<5;j++){
      const x=(w-.494)*(j/4-.5)
      side.box(x,top+.821,-.12,.494,.631,.333,wall)
      side.box(x,top+1.16,-.117,.565,.098,.406,dress)
    }
    for(const [y,dz] of [[9.75,.126],[10.69,.261],[10.86,.31]]){
      side.box(0,y,0,w+.146,.124,dz,dress)
    }
    for(let i=-2;i<=2;i++)side.box(i*.812,10.454,.091,.251,.312,.286,red)
  }
  for(const g of [front,left]){
    for(const k of sides){
      gallery(g,k*.67,6.473,'stair-'+k,.925,2.285)
      window(g,'vent-'+k,k*.67,8.889,.215,.727,'fixed',1,2)
    }
    g.box(0,4.681,.015,g.w+.176,.171,.278,dress)
  }
  entry(left,'side-door',.458,oak,1.382,2.546,{paired:true,fanlight:'square',fanHeight:.398})
  const cap=face(t,0,-d/2)
  const ring=(y,r)=>[[-r,y,r],[r,y,r],[r,y,-r],[-r,y,-r]]
  loft(cap,slates,[ring(top,width/2-.31),ring(14.988,1.144)],{smooth:false,caps:true,range:1600})
  cap.box(0,15.016,0,2.454,.147,2.454,iron)
  for(let j=0;j<4;j++){
    const rim=face(cap,0,0,j*pi/2)
    rim.box(0,15.531,1.115,2.286,.037,.054,iron)
    for(let i=-4;i<=4;i++){
      rim.box(.279*i,15.298,1.115,.037,.447,.048,iron)
      if(i<4)rim.beam(i*.279,15.1,1.115,(i+1)*.279,15.5,1.115,.023,iron)
    }
    rim.cyl(1.115,15.525,1.115,.024,.051,1.04,iron,7)
  }
  cap.cyl(0,17.1,0,.038,.081,4.54,iron,8)
  cap.ball(0,19.376,0,.088,.088,.088,dress)
}

export function citadel(){
  const line=run(...west,...east),width=(line.w-hall)/2
  const f=placed(line,0,0,0,0)
  f.w=hall
  const {front,rear}=streetRange({id:'castle-street/citadel',period,source,inferred,depth,eaves:h,wall,
    gableBase:-2.35,gableEnds:[],roof:{rise:2.5,cover:slate}},f,(s,{rise})=>{
    roofPlanes(s,{wings:[{width:hall,depth,z:-depth/2,y:h-.164,rise,hip:3.45}],
      thickness:.159,colour:slate})
  })
  gate(front)
  walk(...sides.map(k=>f.survey(k*(hall/2-.144),.678)),.96)
  for(const k of sides){
    for(let i=0;i<3;i++){
      const x=k*(3.43+i*2.832)
      gallery(front,x,2.894,'floor-'+k+'-'+i,1.253,2.38)
      gallery(front,x,6.413,'gallery-'+k+'-'+i,1.253,2.346)
      front.box(x,9.483,-.069,.317,.673,.39,red)
      front.box(x,9.86,-.062,.429,.123,.48,dress)
      window(rear,'high-'+k+'-'+i,x,6.417,1.29,2.41,'fixed',3,5)
      window(rear,'low-'+k+'-'+i,x,2.98,1.29,2.216)
    }
    front.box(k*6.332,h+.038,-.079,8.694,.201,.326,dress)
    const x=10.32*k
    downpipe(front,{path:[[x,8.88,.239],[x,8.55,.239],[x,8.35,.15],
      [x,1.2,.15],[x,1.04,.209],[x,groundLevel(front,x)+.153,.209]]})
  }
  entry(rear,'yard',0,oak,1.62,2.41,{paired:true})
  for(const [y,height,d] of [[.746,.127,.264],[4.444,.079,.298],[4.635,.169,.264],[8.331,.103,.147],[8.529,.144,.232]])
    front.course({y,height,z:.026,depth:d,material:dress})
  tower(line,width)
  // At the downhill end the land drops to the lower row. The leaner
  // rear range shares the tower's back wall and the gallery's end.
  const side=placed(line,-hall/2-width/2,-width+.3,0,0)
  side.w=width
  const office=hippedRange({id:'castle-street/citadel/office',period,source,inferred,
    base:-2.06,depth:depth-width+.3,eaves:6.391,wall:brown,roof:{rise:1.46,cover:slate}},side)
  for(const x of [-2.24,.09,2.23])window(office.left,'study-'+x,x,4.91,1.123,1.584)
  entry(office.left,'office',0,oak)
  const eastEnd=placed(line,(hall+width)/2,0,0,0)
  eastEnd.w=width
  const stair=hippedRange({id:'castle-street/citadel/stair',period,source,inferred,
    base:-2.06,depth:12.802,eaves:h,wall,roof:{rise:1.52,cover:slate}},eastEnd)
  for(const k of sides){
    gallery(stair.front,k*.897,6.413,'east-'+k,.898,2.346)
    window(stair.rear,'stair-'+k,k*.977,5.46,1.134,2.442)
  }
  entry(stair.front,'exit',0,oak,1.754,2.64,{paired:true})
  for(const y of [.746,4.635,8.529])stair.front.course({y,height:.148,z:.026,depth:.232,material:dress})
}
