import {eastYards} from './witneyGreenYards.js'
import {path} from '../../landscape/cover.js'
import {caseMould,eavesLine,ledge,mullions,quoins} from './witneyDressings.js'
import {pediment} from '../../architecture/classical/portico.js'
import {column} from '../../architecture/classical/orders.js'
import {crossGable} from '../../architecture/gable.js'
import {streetRange,stoneLight,projection} from '../../architecture/stoneRange.js'
import {throughRange} from '../../architecture/passage.js'
import {hip} from '../../architecture/hipped.js'
import {hoodMould,keyedSurround} from '../../architecture/hood.js'
import {material} from '../../architecture/materials.js'
import {face,run,pitch,stack,sides,oak,iron,brick} from '../../architecture/range.js'

// OS SP3509N/S, c.1912–13. Retain the survey's historic street line.
// EA SP35NE 1 m surface sections inform the ridge breaks. Party lines,
// rear windows and paint are estimates where hidden in photographs.
const buff=material('rubble','#c2b397'),ashlar=material('ashlar','#d4c4a5')
const stucco=material('render','#e0d8c6'),pale=material('paint','#eae5d8')
const slates=material('slate','#776d5e'),green='#35463b'
function plot(id,from,to,depth,eaves,rise,wall,source){
  return {id:'witney-east/'+id,period:1905,from,to,depth,eaves,wall,source,roof:{rise,cover:slates}}
}
function sash(f,id,x,y,w=1.31,h=1.71,lights=3,rows=4){
  f.opening({id,kind:'sash',x,y,width:w,height:h,lights,rows,bars:0,trim:pale,sill:ashlar})
}
function overlight(f,x,paint=green){
  f.door({id:'entrance',x,width:1.16,height:2.11,fanHeight:.39,fanlight:'square',paint,trim:pale})
}
function attic(model,f,x,h,n=2){
  const g=face(f,x,-.69),width=n===2?1.43:1.82
  const light=projection(model,'dormer-'+x,g,{base:h+.24,top:h+1.91,width,depth:2.14,wall:pale})
  light.opening({id:'casement',kind:'casement',x:0,y:h+1.08,width:width-.24,height:1.29,
    lights:n,rows:3,bars:0,trim:pale})
  hip(face(g,0,-1.07),width,2.14,h+1.91,.59,slates.tint)
}
function bay(f,x,width,depth){
  f.bay({id:'bay-'+x,x,width,frontWidth:width*.63,projection:depth,base:-.31,
    top:2.95,y:1.82,height:1.86,lights:1,columns:4,returnColumns:2,rows:4,bars:0,
    trim:pale,surround:ashlar,courses:[.8]})
  f.obstacle(x,depth/2,width*.82,depth)
}
function passage(spec,x,width){
  const s=run(...spec.from,...spec.to),{depth,eaves,roof,wall}=spec
  path([s.survey(x,4.59),s.survey(x,-depth-1.25)],width-.16)
  const {model,ends:[front,rear]}=throughRange(s,spec,{id:'carriage',x,width,height:3.1,lintel:oak})
  pitch(s,0,eaves,-depth/2,s.w,depth,roof.rise,roof.cover,wall)
  for(let z=-.32;z>-depth;z-=1.46)s.box(x,3.01,z,width,.188,.21,oak)
  for(const k of sides)s.box(x+k*(width/2-.04),1.5,-.1,.12,3.19,.25,oak)
  for(const u of [-4,0,4])sash(rear.upper,'yard-'+u,u,4.59,1.12,1.42)
  return {model,upper:front.upper,right:front.flanks[1]}
}

// POX0572093 (1974), BLB 102388 and NHLE 1212014. The three hipped
// dormers skip the doorway. The surviving door and casements are later.
function numberOne(){
  const spec=plot('1',[-15366.44,-3021.7],[-15363.35,-3005.89],10,6.09,3.7,buff,'NHLE 1212014, POX0572093')
  const {model,upper:f,right}=passage(spec,-5.73,3.62)
  for(const x of [-5.73,-1.96,1.25,4.61]){
    sash(f,'sash-'+x,x,4.57,1.51,1.98)
    f.box(x,5.64,.047,1.94,.153,.19,oak)
    if(x!==1.25)attic(model,f,x,6.09)
  }
  const offset=(f.w-right.w)/2
  for(const x of [-1.96,4.61])bay(right,x-offset,3.24,.61)
  eavesLine(f,6.09,[1])
  caseMould(right,1.25-offset,.1,1.16,2.64)
  overlight(right,1.25-offset,'#663833')
  for(const j of [-2,-1,0,1,2])right.box(1.25-offset+j*.326,2.81,.052,.315,j?.34:.53,.17,ashlar)
  stack(f,6.96,9.61,-5,2,ashlar)
}

// NHLE 1053083 and BLB 102862. Mullioned upper lights, transoms
// below, hood on the first bay and pediments on the others. The
// blocked central arch and carved southern door are simplified.
function hermitage(){
  // Street View oYev88vq63O3OAKajamH0w, April 2025. The pediments
  // stand proud of the hooded first group, with short stone transoms.
  const {model,front:f,rear}=streetRange(plot('hermitage',[-15363.31,-3005.82],
    [-15359.64,-2983.54],9.26,6.51,3.44,buff,'NHLE 1053083, BLB 102862'))
  for(let j=-2;j<=2;j++){
    const x=j*4.29
    mullions(f,'upper-'+j,x,4.87,1.59,1.39,3,{hood:true})
    mullions(f,'lower-'+j,x,1.78,2.16,2.09,4,{cross:true})
    if(j===-2)hoodMould(f,{x,spring:2.99,radius:1.32,drop:.26})
    else pediment(f,{x,y:3.081,z:.28,width:2.504,rise:.733,colour:ashlar.tint,stonework:buff.tint})
    if(j%2===0)attic(model,f,x,6.51,3)
    stoneLight(rear,'upper-'+j,x,4.54,1.16,1.51,2,0)
  }
  for(const x of [-6.45,-2.15,6.45]){
    if(x!==-2.15)path([f.survey(x,0),f.survey(x,5.72)],1.46)
    const height=x>0?2.75:2.64
    f.opening({id:'arch-'+x,x,y:height/2,width:1.24,height,kind:'pointed',lights:1,
      rows:1,bars:0,rise:.49,trim:ashlar,glass:x===-2.15?buff:material('wood',oak)})
    hoodMould(f,{x,radius:.715,spring:height-.49,rise:.613,pointed:true,drop:height-.53,colour:ashlar})
    ledge(f,height+.188,1.82,x)
    if(x===-2.15){
      for(let i=0;i<6;i++)f.box(x,.181+i*.36,-.067,1.212,.347,.057,buff)
    }
    if(x!==-2.15)for(const y of [.61,1.54])f.box(x-.24,y,-.061,.65,.063,.052,iron)
  }
  for(const k of sides)stack(f,k*10.54,9.88,-4.63,3,k>0?ashlar:brick)
  ledge(f,6.155,f.w,0,0,true)
  eavesLine(f,6.51,sides)
}

// POX0412502 (1987–98) shows the keyed lintels and offset dormer at
// No.7. POX0170175 (1920–30) gives the tall gables north of the inn.
// Their upper detail is indistinct. Do not carry back modern hotel use.
function neighbours(){
  const seven=streetRange(plot('7',[-15359.64,-2983.54],[-15358.39,-2976.11],
    7.72,5.55,2.51,buff,'POX0412502'))
  const f=seven.front
  eavesLine(f,5.55)
  overlight(f,0)
  caseMould(f,0,.1,1.16,2.64)
  for(const x of [-2.22,0,2.22]){
    sash(f,'upper-'+x,x,4.19,1.16,1.65)
    if(x)sash(f,'lower-'+x,x,1.62,1.21,1.64)
    ledge(f,2.504,1.66,x,0,true)
    f.box(x,2.74,.104,.32,.57,.11,ashlar)
  }
  attic(seven.model,f,1.12,5.55)
  stack(f,-3.12,8.07,-3.86,2,ashlar)
  const nine=streetRange(plot('9',[-15358.39,-2976.11],[-15356.91,-2967.06],
    9.83,8.68,3.27,buff,'POX0170175, POX0572088, SP35NE'))
  const g=nine.front
  overlight(g,0)
  pediment(g,{y:2.816,z:.207,width:1.79,rise:.51})
  eavesLine(g,8.68,sides)
  for(const k of sides){
    const x=k*2.24
    bay(g,x,2.57,.74)
    sash(g,'sashes-'+k,x,4.72,1.56,2.11,2,2)
    caseMould(g,x,3.66,1.56,5.792)
    caseMould(g,x,6.629,1.42,8.43)
    sash(g,'attic-'+k,x,7.53,1.42,1.78,2,2)
    const apex=crossGable(g,'gable-'+k,{x,width:4.38,eaves:8.68,rise:2.58,depth:4.15,
      wall:buff,cover:slates})
    apex.opening({id:'vent',x:0,y:9.62,width:.65,height:.77,kind:'fixed',lights:2,rows:2})
    stack(g,k*3.82,11.32,-4.83,2,ashlar)
  }
}

// NHLE 1053084, BLB 102473. POX0087419 (Taunt), POX0170175
// (1920–30), POX0572088 (1974). Keep the wrought iron above the
// paired bays and the adjoining coach entry. Date of attic light
// uncertain, omitted. Lettering follows the later postcard in part.
function fleece(){
  const {front:f,rear}=streetRange(plot('fleece',[-15356.73,-2966.8],[-15354.39,-2954.91],
    11.09,6.67,3.12,stucco,'NHLE 1053084, POX0170175, POX0572088'))
  // POX0572088 and Z3CWqGstbH-xKuqi0tjkCw. The covered entrance
  // and both dining bays share one cornice, returning to the wall.
  overlight(f,0,'#332521')
  path([f.survey(0,0),f.survey(0,3.81)],1.78)
  caseMould(f,0,.13,1.16,2.642)
  for(const k of sides){
    f.box(k*.91,-.116,.813,.369,.412,.369,pale)
    f.obstacle(k*.91,.813,.369,.369)
    column(f,{x:k*.91,z:.813,y:.09,height:2.77,order:'tuscan',radius:.112,colour:pale.tint})
  }
  ledge(f,2.824,10.63,0,1.061,true,pale.tint)
  eavesLine(f,6.67,[])
  for(const x of [-3.57,0,3.57]){
    sash(f,'upper-'+x,x,4.94,1.43,1.87)
    sash(rear,'yard-'+x,x,4.67,1.19,1.48)
    if(x)bay(f,x,3.239,.946)
    ledge(f,5.943,1.766,x,0,false,pale.tint)
  }
  for(const k of sides){
    for(let j=0;j<16;j++)f.box(k*(f.w/2-.23),.21+j*.406,.042,j%2?.45:.65,.398,.109,pale)
    f.cyl(k*5.35,3.31,.139,.052,.055,6.66,iron,8)
  }
  f.box(0,3.06,.51,10.62,.18,1.19,pale)
  for(const y of [3.19,3.51,3.67])f.box(0,y,1.063,10.24,.047,.061,iron)
  const scroll={ornament:iron}
  for(let i=-20;i<=20;i++){
    const x=i*.247
    for(const k of sides)f.beam(x,3.75,1.065,x+k*.1235,3.17,1.065,.031,scroll)
  }
  f.sign('FLEECE HOTEL',0,3.032,1.312,4.18,.264,'#38312a','#e5d2a2')
  stack(f,-3.04,9.15,-7.29,3,brick)
  const {upper,right}=passage(plot('fleece-yard',[-15354.25,-2954.77],[-15351.04,-2940.94],
    8.99,6.31,3.09,stucco,'POX0170175, NHLE 1053084'),-4.61,3.5)
  eavesLine(upper,6.31,[1])
  ledge(upper,3.278,4.19,-4.61,0,true,pale.tint)
  for(const k of sides)upper.box(-4.61+k*1.83,1.611,.032,.146,3.282,.21,pale)
  for(const x of [-4.61,-.8,3.62])sash(upper,'sash-'+x,x,4.74,1.36,1.65)
  right.door({id:'stable',x:-1.87,width:3.41,height:2.92,paired:true,kind:'boarded',paint:green})
  sash(right,'office',2.19,1.61,1.61,1.43)
}

// Taunt POX0116192 (1900) and POX0170261, looking east past the
// Town Hall. The tall three-bay block has window pediments and
// rusticated corners. Shop divisions behind the blinds are inferred.
function marketEnd(){
  const range=streetRange({...plot('market-end',[-15374.54,-3078.31],[-15373.46,-3065.39],
    7.84,11.22,1.42,ashlar,'POX0170261, POX0170166'),gableEnds:[1]})
  const f=range.front
  for(const x of [-3.66,0,3.66]){
    sash(f,'first-'+x,x,5.29,1.61,2.16)
    pediment(f,{x,y:6.598,z:.243,width:2.12,rise:.463})
    caseMould(f,x,4.19,1.61,6.391)
    caseMould(f,x,7.01,1.43,8.704)
    sash(f,'second-'+x,x,7.86,1.43,1.66)
    sash(f,'third-'+x,x,10.03,1.36,1.21,3,3)
  }
  for(const k of sides)for(let j=0;j<22;j++)
    f.box(k*(f.w/2-.43),.25+j*.501,.056,j%2?.82:1.04,.473,.168,ashlar)
  ledge(f,11.114,f.w+.25,0,.123,true)
  f.box(0,11.66,.05,f.w,.66,.36,ashlar)
  ledge(f,11.955,f.w+.19,0,.203)
  f.shop({width:f.w-1.88,tint:green,entry:0,awning:'plain'})
  for(const x of [-1.97,1.97])for(const y of [1.87,5.21,7.86,10.03])
    sash(range.ends[1],'return-'+x+'-'+y,x,y,1.2,1.61)
  const row=streetRange(plot('market-south',[-15372.04,-3056.27],[-15369.97,-3037.21],
    9.72,7.17,3.21,stucco,'POX0116192, POX0170166'))
  for(const x of [-7.63,-3.81,0,3.81,7.63]){
    sash(row.front,'first-'+x,x,5.27)
    if(x>0)sash(row.front,'ground-'+x,x,1.67,1.56,2.09)
  }
  ledge(row.front,6.894,row.front.w,0,0,true,stucco.tint)
  eavesLine(row.front,7.17,sides)
  caseMould(row.front,1.53,.1,1.16,2.64)
  row.front.shop({id:'shop',x:-4.81,width:8.88,entry:-1,tint:oak,awning:'striped'})
  overlight(row.front,1.53)
  stack(row.front,-6.23,10.18,-4.86,3,brick)
  const corner=streetRange({...plot('market-corner',[-15369.88,-3036.98],[-15368.66,-3025.69],
    7.68,6.27,3.34,buff,'POX0572093 left edge, remainder inferred'),gableEnds:[1]})
  // The hall beside No. 1. The tall window is visible at the
  // edge of POX0572093. Apr 2025 5jFJKzrUcXQn-BlCGIvWhA and the
  // oblique from the north give its projecting gable and offset door.
  const g=crossGable(corner.front,'hall',{x:-1.889,width:7.382,base:-.73,eaves:5.72,
    rise:3.78,depth:4.82,wall:buff,cover:slates,z:.474})
  mullions(g,'cross',-1.32,3.364,2.512,3.18,3,{cross:true,hood:true})
  g.door({id:'hall',x:1.799,width:1.66,height:2.533,paired:true,kind:'boarded',paint:oak})
  keyedSurround(g,{x:1.799,base:.113,width:1.723,spring:2.56,rise:.206,colour:ashlar})
  ledge(g,3.226,2.42,1.799,0,true)
  g.box(1.799,3.788,.083,1.268,.573,.21,ashlar)
  g.cyl(-.934,6.72,.049,.447,.447,.18,ashlar,24,0,Math.PI/2)
  g.cyl(-.934,6.72,.149,.334,.334,.083,iron,24,0,Math.PI/2)
  for(const k of sides)g.box(k*3.59,2.732,-.296,.21,5.91,.571,buff)
  g.obstacle(0,-.251,g.w,.501)
  for(const y of [1.72,4.65])mullions(corner.front,'south-'+y,3.684,y,2.47,1.759,3,{hood:true})
  for(const y of [1.64,4.63,7.31])stoneLight(corner.ends[1],'side-'+y,0,y,1.47,1.52,2,0)
}

export function witneyGreenEast(){
  eastYards()
  marketEnd()
  numberOne()
  hermitage()
  neighbours()
  fleece()
}

// Island south of the Butter Cross. OS SP3509N: the first cross wall
// runs through both ridges, with narrower shops before the library end.
// Taunt POX0116195 and POX0116190 (1900), NHLE 1213349, BLB 103583.
// Retain rubble on the north gables, not the replacement shop window.
// The blind divisions, east side joinery and counter heights are inferred.
export function southIsland(){
  const s=run(-15400.64,-3056.79,-15398.06,-3028.44)
  function range(id,start,end,z,depth,eaves,rise,wall,source,gableEnds){
    const centre=(start+end-s.w)/2
    const frame=face(s,centre,-z)
    frame.w=end-start
    const from=frame.survey(-frame.w/2,0),to=frame.survey(frame.w/2,0)
    return streetRange({...plot(id,from,to,depth,eaves,rise,wall,source),gableEnds},frame)
  }
  const source='POX0116195, POX0116190, NHLE 1213349'
  const west=range('52',0,8.98,0,5.92,6.07,2.89,buff,source,[-1])
  const east=range('woodcote',0,8.98,5.92,5.08,5.52,2.38,buff,source,[-1])
  for(const [block,h] of [[west,6.07],[east,5.52]]){
    const end=block.ends[-1]
    sash(end,'ground',0,1.7,1.24,1.54,3,4)
    sash(end,'upper',0,h-1.42,1.33,1.64,3,4)
    end.box(0,h-.49,.058,1.68,.16,.17,oak)
    for(const k of sides)end.beam(0,h+(block===west?2.94:2.43),.084,
      k*(end.w/2+.075),h,.084,.13,slates)
  }
  west.ends[-1].opening({id:'loft',kind:'casement',x:0,y:7.17,
    width:.66,height:.92,lights:2,rows:2,trim:oak})
  const f=west.front
  // C19 stucco facing and two unequal transverse gables on the west.
  ledge(f,3.737,f.w,0,0,false,stucco.tint)
  caseMould(f,1.37,.119,1.07,2.51)
  f.shop({id:'shop',x:-1.87,width:4.96,entry:1,style:'oak',tint:'#4b3830',awning:'plain'})
  f.door({id:'house',x:1.37,width:1.07,height:2.39,paint:green,trim:pale})
  sash(f,'lower',3.16,1.88,1.74,1.97)
  for(const [x,w,rise] of [[-2.09,4.78,2.82],[2.53,3.62,2.19]]){
    sash(f,'upper-'+x,x,4.88,1.47,1.93)
    const g=crossGable(f,'attic-'+x,{x,width:w,eaves:6.07,rise,depth:3.09,
      wall:stucco,cover:slates,coping:slates})
    g.opening({id:'light',kind:'pointed',x:0,y:7.09,width:.64,height:1.04,
      rise:.31,lights:1,rows:2,bars:0,trim:ashlar})
  }
  stack(f,-1.54,8.53,-3.18,2,brick)
  stack(east.front,2.54,7.87,-2.45,2,brick)
  const back=east.rear
  for(const x of [-2.54,.24,2.83])sash(back,'first-'+x,x,4.21,1.16,1.58)
  overlight(back,.24)
  for(const x of [-2.54,2.83])sash(back,'ground-'+x,x,1.62)

  // Taunt's view along the green shows the change to the much higher
  // parapet and the end of a draper's painted sign. The name is obscured.
  const link=range('island-shop',8.98,13.38,0,10.24,5.97,2.36,stucco,source)
  link.front.shop({id:'shop',width:4.21,entry:-1,tint:oak,awning:'plain'})
  sash(link.front,'first',0,4.81,1.58,1.57)
  overlight(link.rear,0)
  sash(link.rear,'first',0,4.51)
  const shops=range('island-draper',13.38,18.04,0,10.67,10.68,1.92,ashlar,
    'POX0116190, SP35NE DSM',[-1])
  shops.front.shop({id:'shop',width:4.44,entry:-1,tint:green,awning:'plain'})
  for(const x of [-1.04,1.04]){
    sash(shops.front,'first-'+x,x,5.08,1.28,1.95)
    sash(shops.front,'second-'+x,x,8.09,1.28,1.92)
  }
  shops.ends[-1].sign('DRAPER',2.59,9.64,.076,4.14,.77,'#d7c4a1','#403529')
  const last=range('island-library',18.04,s.w,0,9.65,10.68,1.92,stucco,
    'OS SP3509N Lib., SP35NE DSM, south elevation inferred',[1])
  last.front.shop({width:8.24,x:-.88,entry:0,style:'oak',tint:'#4a3430',awning:'plain'})
  last.front.door({id:'side',x:4.21,width:1.19,height:2.54,paint:oak})
  for(const side of [last.front,last.ends[1],last.rear]){
    for(const x of [-3.05,0,3.05]){
      for(const y of [5.08,8.09])sash(side,'sash-'+x+'-'+y,x,y,1.46,1.93)
      if(side===last.ends[1])sash(side,'ground-'+x,x,1.79,1.44,1.99)
    }
  }
  ledge(link.front,5.72,link.front.w,0,0,true)
  for(const block of [shops,last]){
    const side=block.front
    ledge(side,10.048,side.w,0,.059,true)
    side.box(0,10.92,.048,side.w,.69,.32,ashlar)
    ledge(side,11.258,side.w,0,.147)
    stack(side,0,12.34,-4.81,3,brick)
  }
  for(const y of [1.65,5.08,8.09])sash(shops.rear,'yard-'+y,0,y,1.34,1.81)
  // NHLE 1213350 and BLB 103790. The narrow, lower return has its
  // own south door. Depth estimated from the OS jog. C20 door leaf.
  const small=range('55b',18.04,24.16,9.65,3.14,2.71,1.65,buff,
    'NHLE 1213350, BLB 103790',[1])
  const end=small.ends[1]
  end.opening({id:'display',kind:'casement',x:-.57,y:1.51,width:1.46,height:1.57,
    lights:3,rows:2,bars:1,trim:pale})
  end.door({id:'shop',x:.86,width:.88,height:1.99,kind:'glazed',
    fanlight:'square',fanHeight:.31,paint:pale,trim:pale})
  end.box(0,2.56,.041,2.95,.17,.19,oak)
  for(const k of sides)end.beam(k*1.68,2.69,.104,0,4.4,.104,.118,ashlar)
  small.rear.opening({id:'return',kind:'casement',x:-1.08,y:1.59,width:1.44,height:1.51,
    lights:3,rows:2,bars:0,trim:pale})
  crossGable(small.rear,'gablet',{x:-1.08,width:1.92,eaves:2.71,rise:.89,
    depth:1.23,wall:buff,cover:slates})
}
