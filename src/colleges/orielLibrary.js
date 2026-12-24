import {Color} from 'three'
import {inscription} from '../architecture/ornament/sculpture.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,run,pi,sides,ash,trim,iron,stone,lead,gradedSill} from '../architecture/range.js'
import {loft,sweep} from '../architecture/geometry/surfaces.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {columnRow} from '../architecture/classical/completeOrder.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {section,archPath} from '../architecture/profiles.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {openingContour,glassFaces} from '../architecture/masonry/deepOpening.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {ivy} from '../landscape/shoots.js'
import {facingDepth} from '../core/facade.js'

// OS city sheet XXXIII.15.23 and EA surface heights. Keep the measured
// centre lines, including the splay of the two garden buildings.
const wall=material('ashlar',ash),paint=material('paint','#e2dfd1')
const sandstone=new Color('#cdb793'),dress=new Color(trim),shadow=new Color('#a28c6b')
const bead=[[0,-.025],[0,.109],[.027,.127],[.074,.127],[.106,.085],[.147,.085],[.161,.139],[.188,.139],[.188,-.025]]
const drip=profile(-.013,-.066).projection(.17).ovolo(.064,.069).fillet(.052).weather(.125,.052).points

function block(id,a,b,d,eaves,roof,source,inferred){
  const t=Math.atan2(b[1]-a[1],b[0]-a[0])
  const edge=([x,z])=>[x-d/2*Math.sin(t),z+d/2*Math.cos(t)]
  const s=run(...edge(a),...edge(b)),width=s.w,base=-1.26
  const model=building(s,{id:'oriel/'+id,width,depth:d,eaves,base,wall,roof,period:1900,source,inferred})
  s.box(0,(base+eaves)/2,-d/2,width-2*facingDepth,eaves-base,d-2*facingDepth,wall)
  s.block(0,-d/2,width,d)
  const front=model.elevation('front',s,{skin:true})
  const rear=model.elevation('rear',face(s,0,-d,pi),{skin:true})
  const [left,right]=sides.map(k=>model.elevation(k<0?'left':'right',face(s,k*width/2,-d/2,k*pi/2),
    {width:d,skin:true}))
  return {s,front,rear,left,right,belt:perimeter([front,right,rear,left])}
}

// Country Life, A royal foundation, fig. 4 (Will Pryce) and Commons
// UK-2014-Oxford-Oriel College 02. Five recessed fans and two green
// paired doors. The semicircular arch is wider than the joinery behind.
const pitch=3.643,r=1.242,spring=2.96
function voussoirs(g){
  const trace=stoneTrace(mouldings(g,900))
  const point=(a,radius)=>[radius*Math.cos(a),spring+radius*Math.sin(a)]
  // Extend the first and last joints to meet the horizontal beds.
  const corner=Math.atan2(4.76-spring,pitch/2)
  const angles=[0,...[1,2,3,4,5].map(j=>Math.atan2((4.76-spring)*j/5,pitch/2)),
    (corner+pi/2)/2,pi/2-.137,pi/2-.064]
  const joints=[...angles,...angles.slice().reverse().map(a=>pi-a)]
  for(let j=1;j<joints.length;j++){
    const a=joints[j-1],b=joints[j],key=j===angles.length
    const end=t=>point(t,Math.min(pitch/2/Math.abs(Math.cos(t)),(4.76-spring)/Math.sin(t)))
    const path=[point(a,r),point((a+b)/2,r),point(b,r),end(b),end(a)]
    const top=insetContour(path,.021)
    trace.plane(key?dress:sandstone,key?.632:.555,top)
    trace.bevel(dress,top,key?.632:.555,path,.526)
    trace.bevel(shadow,path,.526,path,-.009)
  }
}

// Three rays meet a half-round hub, leaving an unbroken pane inside.
// Match the fan to the sash jambs or the paired door frame below.
function fan(f,i,x,sill){
  const y=3.045,r=.714,h=y+r-sill
  f.opening({id:'fan-'+i,x,y:sill+h/2,width:2*r,height:h,rise:r,kind:sill<2?'fan':'fixed',lights:3,rows:sill<2?3:1,trim:paint},()=>{
    const draw=mouldings(f,620),trace=stoneTrace(draw)
    const arc=archPath(x,y,r,r,false,15)
    const path=[[x-r,sill],...arc,[x+r,sill]]
    const clear=insetContour(path,.053)
    trace.plane(sandstone,0,[[x-r,y+r],...arc.slice(0,16)])
    trace.plane(sandstone,0,[[x+r,y+r],...arc.slice(15)])
    trace.bevel(shadow,path,0,path,-.056)
    trace.plane(ivory,-.056,path,[clear])
    trace.bevel(ivory,clear,-.056,clear,-.115)
    stoneTrace(glassFaces(f,650)).plane(glass,-.118,clear)
    const bar=(path,d=.014)=>section(path,[[-d,-.117],[-d,-.066],[d,-.066],[d,-.117]],draw.bind(null,ivory))
    bar([[x-r+.05,y],[x+r-.05,y]],.027)
    bar(archPath(x,y,.275,.275,false,9))
    for(let j=1;j<=3;j++){
      const point=d=>[x+d*Math.cos(j*pi/4),y+d*Math.sin(j*pi/4)]
      bar([point(.275),point(.666)])
    }
    if(sill<2)for(let j=1;j<=2;j++){
      const a=x+(j-1.5)*.442,b=sill+j*(y-sill)/3
      bar([[a,sill+.049],[a,y]])
      bar([[x-r+.05,b],[x+r-.05,b]])
    }
  })
}

function arcade(f){
  const seats=[]
  for(let i=-3;i<=3;i++){
    const x=i*pitch
    seats.push({x})
    if(Math.abs(i)===3){
      const sill=gradedSill(f,x,1.74,.19,.68)
      f.door({id:'common-door-'+i,x,sill,width:1.385,height:2.985-sill,paint:'#5c837a',trim:'#73958d',paired:true})
      fan(f,i,x,2.985)
      f.box(x,sill-.081,.311,1.875,.164,.793,stone)
    }else{
      fan(f,i,x,1.161)
      f.box(x,1.114,.016,1.57,.108,.235,trim)
    }
  }
  repeatRelief(f,seats,voussoirs)
  const axes=[]
  for(let i=0;i<=7;i++){
    const x=(i-3.5)*pitch
    axes.push({x,z:.178})
    const w=i===0||i===7?f.w/2-3*pitch-r:pitch-2*r
    const u=i===0?-f.w/2+w/2:i===7?f.w/2-w/2:x
    f.box(u,-.065,.288,w,.982,.625,stone)
    for(let j=0;j<8;j++){
      const h=(spring-.426)/8
      f.box(u,.426+(j+.5)*h,.247,w-.014,h-.019,.587,wall)
    }
    if(!i||i===7){
      const end=(f.w-7*pitch)/2
      for(let j=0;j<5;j++)f.box(Math.sign(x)*(f.w-end)/2,spring+.36*(j+.5),.248,end-.016,.342,.591,wall)
    }
  }
  f.box(0,4.956,.172,f.w,.4,1.032,wall)
  columnRow(f,axes,{base:5.156,bearing:11.785,radius:.348,order:'ionic',flutes:0,colour:ash,trim})
}

function sash(f,i,ornate){
  const x=i*pitch,w=1.479,h=2.92,base=5.958
  f.opening({id:'library-'+i,x,y:base+h/2,width:w,height:h,kind:'sash',lights:3,rows:4,trim:paint})
  if(!ornate)return
  const draw=mouldings(f,900)
  section([[x-.758,base],[x-.758,8.899],[x+.758,8.899],[x+.758,base]],bead,draw.bind(null,dress))
  course(f,dress,[[x-1.064,9.205,0],[x+1.064,9.205,0]],
    profile(-.014,-.129).projection(.172).cymaReversa(.114,.115).fillet(.07).weather(.247,.061).points)
  const frame=[[x-.898,10.279],[x-.898,11.102],[x+.898,11.102],[x+.898,10.279]]
  section([...frame,...frame.slice(0,2)],[[0,-.01],[0,.023],[.038,.044],[.064,.044],[.064,-.01]],draw.bind(null,dress))
}

function bench(g){
  const oak=new Color('#69513e')
  function timber(x,y,z,w,h,d){
    const ring=t=>sides.flatMap(k=>[[x+k*w/2,t,z+k*d/2],[x+k*w/2,t,z-k*d/2]])
    loft(g,oak,[ring(y-h/2),ring(y+h/2)],{range:410,smooth:false,caps:true})
  }
  for(const k of sides){
    for(const z of [-.204,.204])timber(k*.992,.213,z,.076,.53,.076)
    timber(k*.992,.65,-.209,.077,.626,.077)
    timber(k*.992,.581,0,.081,.06,.508)
    timber(k*.992,.51,.206,.071,.148,.071)
  }
  for(let j=-2;j<=2;j++)timber(0,.439,.081*j,2.05,.051,.074)
  for(let j=-9;j<=9;j++)timber(.102*j,.691,-.211,.057,.436,.043)
  timber(0,.946,-.209,2.061,.081,.067)
  g.obstacle(0,0,2.04,.485)
}

function library(){
  const d=10.64,eaves=13.48,rise=2.34,cover=material('lead','#739088')
  const {s,front,rear,left,right,belt}=block('library',[603.48,321.08],[630.67,319.78],d,eaves,{rise,cover,style:'hip'},
    'Country Life, A royal foundation, fig. 4. Commons UK-2014-Oxford-Oriel College 02.',
    'Rear sash schedule, end walls, seam spacing and seating inferred.')
  arcade(front)
  for(let i=-3;i<=3;i++){
    sash(front,i,true)
    sash(rear,i,false)
    if(Math.abs(i)<3)rear.opening({id:'ground-'+i,x:i*pitch,y:2.41,width:1.43,height:2.56,kind:'fan',lights:3,rows:3,trim:paint})
  }
  for(const f of [left,right]){
    for(const k of sides)f.box(k*(d/2-.53),8.363,.075,.851,6.49,.166,wall)
    f.box(0,8.382,.029,d-3.57,4.71,.092,wall)
    for(const x of [-3.726,3.726])downpipe(f,{path:[[x,13.3,.144],[x,5.44,.144],[x,5.08,.866],[x,4.636,.866],[x,4.33,.144],[x,.33,.144]]})
  }
  for(const [y,p] of [
    [4.756,profile(-.015).projection(.707).ovolo(.081,.08).fillet(.163).weather(.092,.045).fillet(.112)],
    [5.912,profile(-.014,-.072).projection(.159).fillet(.097).weather(.098,.033)],
    [11.784,profile(-.015).projection(.636).fillet(.138).ovolo(.048,.05).fillet(.135)
      .cymaReversa(.083,.086).fillet(.071).weather(.205,.044).fillet(.442)
      .ovolo(.125,.115).projection(.117).fillet(.113).cymaRecta(.097,.095).fillet(.113)],
    [13.445,profile(-.015,-.294).projection(.621).fillet(.296).weather(.387,.056)]
  ])belt.moulding({y,profile:p.points,colour:trim,range:1200})
  roofPlanes(s,{wings:[{width:s.w,depth:d,y:eaves,z:-d/2,rise,hip:d/2}],colour:cover,flashing:'#48645f'})
  for(const k of sides){
    for(let i=-16;i<=16;i++){
      const x=i*.798,t=Math.min(1,(s.w/2-Math.abs(x))/(d/2))
      sweep(s,new Color('#506b63'),[[x,eaves+.02,(k-1)*d/2],[x,eaves+t*rise+.02,((1-t)*k-1)*d/2]],
        [[-.026,-.043],[-.026,.02],[.026,.02],[.026,-.043]],{range:850})
    }
    bench(face(front,k*1.55*pitch,1.146))
    const v=face(front,k*1.5*pitch,.601)
    for(const l of sides)sweep(v,new Color('#735c44'),
      [[0,0,0],[l*.069,1.314,0],[-l*.182,2.194,0],[l*.214,3.465,0],[l*.406,4.357,.133],[l*1.837,4.689,.145]],
      [[-.029,-.027],[.029,-.027],[.025,.031],[-.025,.031]],{up:[0,0,1],closed:true})
  }
  ivy(front,[[-5.46,2.12,.566,.344,1.98],[5.46,2.17,.566,.297,1.88],
    [-5.63,4.66,.697,3.67,.182],[5.57,4.65,.697,3.26,.205],[0,4.723,.716,3.41,.104]])
}

export function orielLibrary(){
  library()
  gardenRange(true)
  gardenRange(false)
}

// Commons Oriel Carter.jpg and Oriel Robinson.jpg, showing the seven
// matched scrolls, central tablet and two wall lanterns of each house.
// Street View March 2026 looking north from 588.383,361.848 shows the
// blind openings and crenellated link on the Oriel Street side.
const rows=[[1.918,1.449],[5.071,1.581],[8.367,1.507]]
const ivory=new Color('#ded7c8'),glass=new Color('#626d76')
const capping=[[0,-.298],[0,.072],[.036,.097],[.062,.095],[.095,.054],[.103,-.302]]
function scroll(f,id,x,w,y){
  const draw=mouldings(f,900),trace=stoneTrace(draw)
  const half=[[.5,0],[.49,.136],[.437,.207],[.39,.302],[.344,.426],[.309,.58],
    [.294,.763],[.222,.763],[.216,.94],[.194,1.093],[.16,1.224],[.119,1.336],
    [.068,1.429],[.068,1.519]].map(([u,h])=>[w*u,y+h])
  const path=[...half.map(([u,h])=>[x-u,h]),...half.reverse().map(([u,h])=>[x+u,h])]
  trace.plane(sandstone,0,path)
  trace.plane(sandstone,-.263,path)
  trace.bevel(sandstone,path,0,path,-.263)
  section(path,capping,draw.bind(null,dress))
  f.part(id,{kind:'gable',x,y:y+.812,width:w,height:1.624})
}

function lights(f,id,x,y,h,blind=false,n=2){
  const w=n*.672+.086
  const emit=()=>{
    const draw=mouldings(f,660),trace=stoneTrace(draw),cuts=[]
    const glazing=!blind&&stoneTrace(glassFaces(f,630)),b=y-h/2+.061,t=y+h/2-.057
    for(let j=0;j<n;j++){
      const u=x+(j-(n-1)/2)*.672
      const cut=d=>openingContour({x:u,width:.557-2*d,sill:b+d,head:t-d,rise:.204-d,steps:7})
      const rim=cut(0),seat=cut(.036),inside=cut(.062)
      cuts.push(rim)
      trace.bevel(dress,rim,.049,seat,-.011)
      trace.bevel(shadow,seat,-.011,seat,-.098)
      if(blind)trace.plane(shadow,-.098,seat)
      else{
        trace.bevel(ivory,seat,-.098,inside,-.114)
        glazing.plane(glass,-.119,inside)
        const rail=(a,v,c,d)=>draw(ivory,[a,v,-.094],[c,v,-.094],[c,d,-.094],[a,d,-.094])
        rail(u-.013,b+.042,u+.013,t-.056)
        for(let k=1;k<=3;k++){
          const v=b+(t-b-.047)*k/4,r=k===2?.028:.012
          rail(u-.245,v-r,u+.245,v+r)
        }
      }
    }
    const a=x-w/2,c=x+w/2
    trace.plane(sandstone,.049,[[a,y-h/2],[a,y+h/2],[c,y+h/2],[c,y-h/2]],cuts)
    section([[a,y-h/2],[a,y+h/2],[c,y+h/2],[c,y-h/2]],bead,draw.bind(null,dress))
    f.box(x,y-h/2-.029,.017,w+.166,.089,.219,trim)
  }
  if(blind){
    f.cut(x,y,w,h)
    f.part(id,{kind:'blind',x,y,width:w,height:h})
    emit()
  }else f.opening({id,x,y,height:h,width:w,lights:n,rows:4,bars:0,kind:'square'},emit)
}

function lantern(f,x){
  const g=face(f,x,.462),y=3.736
  const black=new Color(iron)
  const bar=(a,b,r)=>sweep(g,black,[a,b],[[-r,-r],[r,-r],[r,r],[-r,r]],{up:[1,0,0],closed:true})
  bar([0,y+.263,-.51],[0,y+.263,0],.025)
  bar([0,y+.045,-.494],[0,y+.263,-.101],.016)
  g.cyl(0,y,0,.238,.146,.392,{gas:'#eed4a1'},4,0,0,pi/4)
  g.cyl(0,y+.244,0,.047,.291,.147,iron,4,0,0,pi/4)
  for(const k of sides)for(const l of sides)
    bar([k*.105,y-.199,l*.105],[k*.17,y+.199,l*.17],.014)
  const ring=(h,r)=>sides.flatMap(k=>[[k*r,y+h,k*r],[k*r,y+h,-k*r]])
  loft(g,black,[ring(-.227,.122),ring(-.184,.122)],{smooth:false,caps:true})
  g.ball(0,y+.352,0,.047,.079,.047,iron)
}

// Street View 613.22,348.09, August 2015, looking west and east.
// Abbreviate the tablets to legible lines. Robinson's inscription in
// Rannie, Oriel College, p.124 records the date of gift as MDCCXIX.
function chamberDoor(f,x,west){
  const sill=gradedSill(f,x,1.48,.13)
  f.door({id:'stair',x,sill,width:1.122,height:2.117-sill,kind:'glazed',paint:'#573b32'})
  const draw=mouldings(f,670)
  f.opening({id:'stair-head',x,y:2.364,width:1.122,height:.494,rise:.279,kind:'fixed',lights:1,rows:1},()=>{
    const rim=archPath(x,2.332,.561,.279,false,10)
    stoneTrace(draw).plane(sandstone,0,[[x-.561,2.611],...rim.slice(0,11)])
    stoneTrace(draw).plane(sandstone,0,[[x+.561,2.611],...rim.slice(10)])
    const ring=[[x-.561,2.117],...rim,[x+.561,2.117]]
    section(ring,bead,draw.bind(null,dress))
    stoneTrace(glassFaces(f,540)).plane(new Color('#323c3b'),-.106,ring)
  })
  f.box(x,sill-.076,.142,1.606,.152,.545,stone)
  f.box(x,3.453,.025,1.348,.935,.168,west?stone:'#988e7f')
  section([[x-.633,3.017],[x-.633,3.886],[x+.633,3.886],[x+.633,3.017]],
    [[0,.099],[0,.132],[.028,.149],[.06,.149],[.06,0]],draw.bind(null,dress))
  course(f,dress,[[x-.762,3.962,0],[x+.762,3.962,0]],drip)
  const lines=west?['F C','GEORGIUS CARTER S T P','PRAEPOSITUS','MDCCXXIX']:
    ['DEI GLORIAM','JOHANNES ROBINSON S T P','HORTANTE MARIA','A D MDCCXIX']
  for(const [i,text] of lines.entries())inscription(f,{x,y:3.624-i*.131,z:.111,text,
    height:.064,advance:.746,colour:'#71675b',range:95})
}

function gardenRange(west){
  const [a,b,d,link,eaves,rise]=west?
    [[599.42,361.66],[602.17,334.38],6.73,4.81,9.48,2.26]:
    [[636.31,340.77],[637.57,364.33],11.71,5.389,9.91,2.67]
  const {s,front,rear,left,right,belt}=block(west?'second-west':'second-east',a,b,d,eaves,
    {rise,cover:material('lead',lead)},'Commons Oriel Carter.jpg, Oriel Robinson.jpg. Oriel Street panorama March 2026.',
    'Stack sections, rear of Robinson, end lights and link divisions inferred.')
  const side=west?-1:1,p=(s.w-link)/7,x0=-side*link/2
  const wings=[{width:s.w,depth:d,z:-d/2,y:eaves,rise,hip:d*.43}]
  for(const [f,k] of [[front,1],[rear,-1]]){
    const start=k*x0-3.5*p,end=k*x0+3.5*p
    const axes=Array.from({length:7},(_,i)=>k*x0+(i-3)*p)
    for(const [i,x] of axes.entries()){
      scroll(f,'scroll-'+i,x,p,eaves)
      if(k===1)wings.push({x,z:-d/2,y:eaves,width:d-.411,depth:p*.942,yaw:pi/2,rise:1.172})
    }
    for(const [j,[y,h]] of rows.entries()){
      const head=y+h/2+.233,label=[[start,head-.389]]
      for(const [i,x] of axes.entries()){
        if(!j&&i===3&&k===1)chamberDoor(f,x,west)
        else lights(f,'room-'+j+'-'+i,x,y,h,k<0&&west&&!j&&(i===3||i===6))
        label.push([x-.972,head-.389],[x-.972,head],[x+.972,head],[x+.972,head-.389])
      }
      label.push([end,head-.389])
      section(label,bead,mouldings(f,820).bind(null,dress))
    }
    for(const sign of sides){
      if(k===1)lantern(f,x0+sign*2*p)
      else downpipe(f,{path:[[k*x0+sign*1.5*p,eaves-.228,.222],[k*x0+sign*1.5*p,.183,.222]]})
    }
    const centre=side*k*(s.w-link)/2
    const linkRows=west?rows:[[1.602,1.318],[4.202,2.045],[6.709,1.409],[8.829,1.299]]
    for(const sign of sides)for(const [j,[y,h]] of linkRows.entries()){
      const x=centre+sign*link*.234
      if(k<0&&west&&!j&&sign>0){
        f.door({id:'street-door',x,width:1.127,height:2.093,kind:'boarded'})
        lights(f,'overdoor',x,2.637,.67,false,3)
      }else lights(f,'link-'+sign+'-'+j,x,y,h+(j===1?.287:0))
    }
    const count=Math.round(link/.938)
    for(let i=0;i<count;i++)
      f.box(centre+link*((i+.5)/count-.5),eaves+.244,-.145,link/count*.568,.503,.336,wall)
    f.box(centre,eaves,-.128,link,.117,.414,trim)
  }
  ivy(front,[[x0-2*p,3.249,.174,1.234,.19],[x0+1.97*p,3.766,.142,1.069,.194]])
  const end=west?right:left,n=west?2:3
  for(let i=0;i<n;i++)scroll(end,'end-'+i,(i+.5-n/2)*d/n,d/n,eaves)
  for(const [j,[y,h]] of rows.entries())lights(end,'return-'+j,0,y,h,!west,1)
  roofPlanes(s,{wings,colour:lead,thickness:.088})
  for(const k of sides)roofStack(s,{x:x0+k*2.36*p,z:-d/2,base:eaves+.27,shoulder:eaves+1.74,
    sill:eaves+rise+.662,top:eaves+rise+1.608,width:1.237,depth:.754,flues:3})
  belt.moulding({y:.816,profile:drip,colour:trim})
  if(!west)belt.moulding({y:eaves-.114,profile:drip,colour:trim})
}
