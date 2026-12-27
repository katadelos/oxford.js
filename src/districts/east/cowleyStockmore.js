import {Color} from 'three'
import {ironwork} from '../../architecture/railings.js'
import {placed} from '../../core/placement.js'
import {gravel,parcel} from '../../landscape/cover.js'
import {building} from '../../architecture/building.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {brickPanel} from '../../architecture/masonry/brickwork.js'
import {archPath} from '../../architecture/profiles.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {mouldings} from '../../architecture/nearby.js'
import {face,run,groundLevel,gradedSill,brickHead,stack,pi,sides,slate,iron,trim} from '../../architecture/range.js'

const red=material('brick','#a55942'),stock=material('brick','#b69668'),brown=material('brick','#8f5542')
const pale=material('render','#d9caaa'),stone=material('ashlar','#cdbc99'),cover=material('slate',slate)
const green='#32463d',port='#693934',ink='#343b45'
const plan='OS 25-inch Headington SP5206/5205, Oxford History Iffley Road numbering pp. 1–3 (Kelly’s 1890/91 and 1893). '
const swanPlate='POX0071203, 1900–10. Swan and adjoining houses. Google Street View Sept 2024, Marston Street.'
const stockmore='Google Street View May 2022, Stockmore Street. Existing turn and surviving sashes. '
const iffley='Google Street View July 2026, Iffley Road. Numbering table fixes groups, not individual 1905 businesses.'
const inferred='Roof heights, joinery, paint, scullery elevations and enclosures inferred. Later roof conversions omitted.'

function range(id,a,b,depth,eaves,rise,wall,source){
  const s=run(...a,...b)
  const {model,front,rear}=streetRange({id,from:a,to:b,period:1905,source:plan+source,inferred,
    frontDepth:.56,depth,eaves,wall,roof:{kind:'pitched',rise,cover}},s)
  for(const f of [front,rear])f.box(0,eaves-.144,.13,f.w,.133,.137,iron)
  return {model,front,rear,depth,eaves,rise,wall}
}

function pipe(f,x,h){
  const foot=groundLevel(f,x,.22)+.123
  f.cyl(x,(h+foot)/2-.13,.108,.046,.046,h-foot-.26,iron,7)
  f.cyl(x,h-.254,.114,.096,.052,.166,iron,7)
  f.beam(x,foot,.108,x,foot-.065,.246,.09,iron)
  for(const y of [foot+.32,h-.51])f.box(x,y,.09,.138,.05,.171,iron)
}
function light(f,id,x,y,w=1.08,h=1.45,lights=1,head=red){
  f.opening({id,kind:'sash',x,y,width:w,height:h,lights,rows:2})
  if(head===stone)f.box(x,y+h/2+.106,.013,w+.33,.212,.122,stone)
  else if(head)brickHead(f,x,y+h/2,w,head.tint)
}

// Spring from the same course as the panelled leaf's top rail. Carry
// the intrados back to the inner door plane, not just round the face.
function archHood(f,x,front,back,width,spring,rise,wall,pointed=false){
  const draw=mouldings(f,640),brick=new Color(wall.tint),shade=brick.clone().multiplyScalar(.65)
  const cap=spring+rise,arc=archPath(x,spring,width/2,rise,pointed,8)
  for(let j=1;j<arc.length;j++){
    const [u,y]=arc[j-1],[v,h]=arc[j]
    draw(brick,[u,y,front],[v,h,front],[v,cap,front],[u,cap,front])
    draw(shade,[u,y,front],[u,y,back],[v,h,back],[v,h,front])
  }
}

function forecourt(f,depth){
  const inner=groundLevel(f,0,.32),outer=groundLevel(f,0,depth),z=(depth+.32)/2
  const fall=groundLevel(f,f.w/2,z)-groundLevel(f,-f.w/2,z)
  // The private hard standing continues from the back of the public
  // flags to the shop step, including the splayed entrance.
  const r=f.w/2
  parcel([f.survey(-r,0),f.survey(r,0),f.survey(r,depth),f.survey(-r,depth)],gravel)
  f.box(0,(inner+outer)/2-.036,z,f.w,.15,Math.hypot(depth-.32,inner-outer),
    stone,0,Math.atan2(fall,f.w),Math.atan2(inner-outer,depth-.32))
}

function step(f,x,sill,w,front){
  const count=Math.max(1,Math.ceil((sill-groundLevel(f,x,.4))/.18))
  for(let i=0;i<count;i++)f.box(x,sill-.14-i*.15,front+.125+i*.24,w,.265,.28,stone)
}

// POX0071203. One broad arch belongs to two houses. Count the three
// box lights on each side and just one chamber sash above each box.
// The crenellated brickwork survives, but its date is less certain.
function archPair(id,a,b){
  const row=range(id,a,b,7.34,5.87,2.02,red,swanPlate)
  const {front:f,eaves}=row
  const sill=gradedSill(f,0,2.17,.25),w=2.17,d=.84,top=sill+2.93
  f.aperture({x:0,width:w,base:sill-.15,top})
  const back=f.elevation('porch',face(f,0,-.4),{width:w,base:sill-.15,top,wall:red,skin:true})
  archHood(f,0,d,-.4,w,sill+1.98,.95,stone)
  f.box(0,sill-.13,(d-.4)/2,w,.25,d+.4,stone)
  const box=f.w/2-w/2
  for(const k of sides){
    const x=k*(w+box)/2
    back.door({id:'entry-'+k,x:k*.535,width:.88,height:1.97,sill,fanHeight:.35,fanlight:'square',
      paint:k<0?green:port,trim})
    f.bay({id:'box-'+k,x,width:box,projection:d,lights:3,returnLights:0,aperture:(box-.81)/3,
      base:-.72,top,plinth:red.tint,y:sill+1.51,height:1.6,surround:stone})
    f.block(x,d/2,box,d)
    light(f,'room-'+k,x,4.65,1.02,1.39,2,red)
    step(f,.532*k,sill,1.06,d)
  }
  f.box(0,top+.067,d/2,f.w,.132,d+.12,stone)
  f.box(0,top+.235,d-.094,f.w,.241,.213,red)
  for(let i=-6;i<=6;i++){
    const x=i*(f.w-.36)/12,y=top+(i?.459:.531)
    f.box(x,y,d-.094,.325,i?.21:.354,.213,red)
    f.box(x,y+(i?.126:.198),d-.094,.392,.052,.267,stone)
  }
  stack(f,f.w/2-.6,eaves+1.73,-row.depth/2,3,brown)
  pipe(f,-f.w/2+.08,eaves)
  return row
}

// The wall stops at a pair of gateposts. Leave the leaves folded in
// against the return, and grade the flags independently of the step.
function garden(f,x,hand,w,z,door,rails=false,shared=false){
  const end=x+hand*w/2,gate=end-hand*1.56
  const length=w-1.56,centre=x-.78*hand,level=groundLevel(f,gate,z)
  const h=rails?.41:.69
  f.box(centre,level+h/2-.19,z,length,h+.38,.216,red)
  f.box(centre,level+h,z,length+.05,.092,.266,stone)
  f.obstacle(centre,z,length,.25)
  if(rails){
    const fence=placed(f,0,0,0,level+.44)
    ironwork(fence,{x:centre-length/2,z,width:length,height:.706,rails:[.117,.616]})
    const hinge=placed(f,0,0,0,level)
    ironwork(hinge,{x:gate+hand*.095,z:z-.18,width:1.11,height:1.07,rails:[.155,.917],fold:1})
  }
  const post=gate-hand*.13
  f.box(post,level+.39,z,.32,1.48,.32,brown)
  f.box(post,level+1.15,z,.385,.103,.38,stone)
  if(!shared&&(hand>0||end< -f.w/2+.01)){
    f.box(end,level+.27,z/2,.135,1.11,z,brown)
    f.box(end,level+.82,z/2,.18,.083,z,stone)
    f.obstacle(end,z/2,.16,z)
  }
  const a=groundLevel(f,door,.32),b=groundLevel(f,door,z),d=z-.32
  f.box(door,(a+b)/2-.045,.32+d/2,1.066,.137,Math.hypot(d,b-a),stone,0,0,Math.atan2(a-b,d))
}

// On the rear the kitchen sash and door change hands. The scullery wall
// returns down the narrow side yard under the fall of a lean-to roof.
function yard(f,id,x,hand,w,yardLength,wing){
  const width=Math.min(2.48,w*.48),u=x-hand*(w-width)/2,v=x+hand*width/2
  light(f,id+'-kitchen',v,1.48,1.02,1.26,2,null)
  light(f,id+'-bed',v,4.18,1.04,1.36,2,null)
  const d=Math.min(yardLength-1.34,wing),top=2.57
  f.box(u-hand*.08,top/2-.39,(d-.16)/2,width-.16,top+.78,d-.16,brown)
  const end=f.elevation(id+'-end',face(f,u,d),{base:-.78,top,width,skin:true,wall:brown})
  const side=f.elevation(id+'-side',face(f,u+hand*width/2,(d-.16)/2,hand*pi/2),
    {base:-.78,top,width:d-.16,skin:true,wall:brown})
  side.opening({id:'casement',kind:'casement',x:0,y:1.45,width:1.06,height:1.04,lights:2,rows:2})
  const sill=gradedSill(end,0,1,.12)
  end.door({id:'yard',x:0,sill,width:.85,height:1.91,kind:'boarded',paint:green})
  step(end,0,sill,1,0)
  const rise=d*.124
  f.box(u,top+rise/2-.32,d/2,width,.675,d,brown,0,0,.1234)
  f.box(u,top+rise/2+.074,d/2+.06,width+.027,.135,Math.hypot(rise,d)+.18,cover,0,0,.1234)
  f.box(u,top-.058,d+.14,width,.116,.139,iron)
  f.block(u,d/2,width,d)
  const y=groundLevel(f,x,yardLength)
  f.box(x,y+.46,yardLength,w,1.94,.162,brown)
  f.box(x,y+1.45,yardLength,w,.092,.219,stone)
  f.obstacle(x,yardLength,w,.16)
  const party=x+w/2
  f.box(party,y+.34,yardLength/2,.128,1.86,yardLength,brown)
  f.obstacle(party,yardLength/2,.128,yardLength)
}

function entry(f,id,x,paint,wall,sill,shape){
  const opening=1.25,rise=shape==='lancet'?.84:shape==='round'?.58:0,top=sill+2.34+rise
  f.aperture({x,width:opening,base:sill-.11,top})
  const p=f.elevation(id,face(f,x,-.4),{base:sill-.11,top,width:opening,wall,skin:true})
  p.door({id:'door',x:0,sill,width:.942,height:2,fanHeight:.34,fanlight:'square',paint})
  if(rise)archHood(f,x,0,-.4,opening,sill+2.34,rise,wall,shape==='lancet')
  else brickHead(f,x,top,opening,wall===red?brown.tint:red.tint)
  f.box(x,sill-.082,-.17,opening,.156,.46,stone)
  step(f,x,sill,1.25,0)
}

function bay(f,id,x,width,style,wall,h){
  const square=style==='box',two=style==='villa'||style==='oriel',high=style==='oriel'
  const top=two?5.92:2.87,depth=two?.99:.85
  const tiers=[{y:1.695,height:1.675}]
  if(two)tiers.push({y:4.645,height:1.59})
  const span=square?width:Math.min(width-.68,high?1.48:1.34)
  const masonry=style==='villa'||square?stone:wall
  f.bay({id,x,width,projection:depth,frontWidth:span,lights:square?3:1,returnLights:square?0:1,
    tiers,aperture:square?(width-.65)/3:span-.226,base:-.66,top,plinth:wall.tint,
    courses:two?[3.06]:[],surround:masonry,
    roof:high?undefined:{colour:slate,y:top+.055,out:.104,ridge:[[-span*.37,top+.49,0],[span*.37,top+.49,0]]}})
  f.block(x,depth/2,width,depth)
  if(high){
    const g=crossGable(f,id+'-gable',{x,z:depth-.09,width:width+.12,eaves:h-.24,rise:1.71,
      depth:3.68,wall,cover,coping:iron})
    f.box(x,(h-.24+top)/2,(depth-.09)/2,width,h-.24-top,depth-.09,wall)
    light(g,'loft',0,h+.246,.86,.846,2,null)
  }
}

// Plain two-room cottages, the taller houses and the paired returns
// share the set-out of a party wall, service wing and gate. An explicit
// break in the run starts another roof and a new surveyed datum.
function terrace(id,a,b,n,{wall=red,h=5.88,d=7.46,rise=d*.298,style='flat',first=1,
  yardDepth=10,wing=3.52,frontage=2.91,head=red,shape='square',landing=true,
  rails=false,lift=.21,gables=false,source='Google Street View, Marston Street, Sept 2024.'}={}){
  const row=range(id,a,b,d,h,rise,wall,source)
  const {front:f,rear,model}=row,w=f.w/n
  if(style==='oriel'||style==='villa'||style==='tall'){
    f.course({y:3.17,height:.157,depth:.092,material:wall===red?stock:red})
  }
  for(let i=0;i<n;i++){
    const hand=i%2?-first:first,x=w*(i+.5-n/2),ref='house-'+(i+1)
    const tall=h>7.55,door=x+hand*(w/2-.84)
    const window=x-hand*(style==='flat'||style==='tall'?Math.min(.755,w/2-1.09):.82)
    model.part(ref,{kind:'house',x,y:h/2,width:w,height:h,door,window})
    const sill=gradedSill(f,door,1.28,lift)
    entry(f,ref+'-entry',door,hand<0?green:port,wall,sill,shape)
    if(style==='flat'||style==='tall')light(f,ref+'-parlour',window,1.62,1.27,1.56,2,head)
    else bay(f,ref+'-bay',window,Math.min(w-1.99,2.73),style,wall,h)
    if(style!=='oriel'&&style!=='villa')light(f,ref+'-chamber',window,tall?4.65:h-1.365,1.04,1.48,2,head)
    if(landing)light(f,ref+'-landing',door,tall?4.65:h-1.365,.86,1.47,1,head)
    if(tall){
      for(const t of [window,door])light(f,ref+(t===door?'-small':'-attic'),t,h-1.31,.943,1.24,1,head)
      light(rear,ref+'-upper',-window,h-1.31,1.03,1.33,2,null)
    }
    if(gables){
      const g=crossGable(f,ref+'-gable',{x:window,z:.083,width:w-2.04,eaves:h,rise:2.17,
        depth:3.75,wall,cover,coping:stone})
      light(g,'loft',0,h+.618,1.015,1.155,2,null)
    }
    if(i===0||hand===1&&i<n-1)pipe(f,i===0?-f.w/2+.087:x+w/2,h)
    if(hand<0)stack(f,x+w/2-(i===n-1?.61:0),h+rise-.271,-d/2,tall?4:3,brown)
    if(!i&&hand>0)stack(f,x-w/2+.61,h+rise-.29,-d/2,3,brown)
    garden(f,x,hand,w,frontage,door,rails)
    yard(rear,ref,-x,hand,w,yardDepth,wing)
  }
  return row
}
// Kelly's Oxford p.232, Boulger, Swan Inn, 32 Marston St (Leicester
// 51987). POX0071203 catalogues a Star. The PH beside this
// double arch is the Swan, now the Oxford Blue (Oxford Drinker 126, p.25).
// Its present single-storey bar extension and dormers are absent.
function swan(id,a,b){
  const {front:f,rear,depth}=range(id,a,b,8.28,6.42,2.18,pale,swanPlate)
  f.shop({id:'bar',width:f.w-.09,trade:'pub',name:'SWAN INN',tint:green,arched:true,
    entry:'both',shelves:0,lights:3,return:'square',font:'roman'})
  for(const k of sides){
    light(f,'room-'+k,1.48*k,4.987,1.167,1.52,2,stone)
    light(rear,'bedroom-'+k,1.47*k,4.83,1.16,1.52,2,null)
  }
  forecourt(f,4.86)
  pipe(f,f.w/2-.117,6.42)
  stack(f,-f.w/2+.71,8.36,-depth/2,4,brown)
  rear.door({id:'bar-yard',x:1.5,width:.961,sill:gradedSill(rear,1.5,1),height:2.09,paint:green})
  light(rear,'service',-1.47,1.67,1.19,1.41,2)
  // Set the low fence down the exposed flank, clear of both entrances.
  const side=face(f,-f.w/2,-depth/2,-pi/2)
  side.box(-2,.44,1.46,depth+6.32,1.96,.21,brown)
  side.box(-2,1.45,1.46,depth+6.38,.136,.263,stone)
  side.obstacle(-2,1.46,depth+6.32,.21)
}

// The pointed group on the old hall side is quite different from
// the plain returns opposite. Counted from the open drive in Street
// View (Sept 2024, 1632/781, 1644/753): double doors, paired pointed
// lights above three narrow canted faces, single light up in the gable.
function lancets(id,a,b,n){
  const {front:f,rear,depth,eaves,rise}=range(id,a,b,8.59,6.42,2.63,stock,
    'Google Street View Sept 2024, Marston Street, old hall side. POX0147141 for junction.')
  const w=f.w/n
  const light={kind:'pointed',lights:1,bars:1,rows:2,trim:stone}
  for(let i=0;i<n;i++){
    const k=i%2?1:-1,x=w*(i+.5-n/2),u=x-.77*k,door=x+k*(w/2-.89),ref='pair-'+i
    const width=Math.min(w-2.11,2.85),projection=.95
    entry(f,ref,door,green,stock,gradedSill(f,door,1.2,.43),'lancet')
    f.bay({id:ref+'-bay',x:u,width,projection,base:-.51,frontWidth:1.39,lights:1,
      joinery:'pointed',rows:2,bars:1,aperture:1.106,returnAperture:.81,
      y:1.91,height:1.83,top:3.004,plinth:stock.tint,surround:stock,
      roof:{colour:slate,y:3.075,out:.089,ridge:[[-.45,3.641,0],[.45,3.641,0]]}})
    f.block(u,projection/2,width,projection)
    for(const j of sides)f.opening({...light,id:ref+'-upper-'+j,x:u+j*.556,y:4.91,width:.84,height:1.78})
    const g=crossGable(f,ref+'-attic',{x:u,z:.079,width:3.18,eaves,rise:1.958,depth:3.31,wall:stock,cover,coping:iron})
    g.opening({...light,id:'loft',x:0,y:.631+eaves,width:.821,height:1.184})
    if(k<0){
      stack(f,x+w/2,eaves+rise-.27,-depth/2,5,brown)
      pipe(f,x+w/2,eaves)
    }
    garden(f,x,k,w,1.853,door,true)
    yard(rear,ref,-x,k,w,9.72,3.18)
  }
}

// Kelly's earlier entries for 147 and 149 were both grocers. Retain
// the separate shop widths below two bedrooms and a higher room apiece.
// The present fascia and trade names don't determine their 1905 signs.
function grocers(id,a,b){
  const {front:f,rear,depth}=range(id,a,b,9.36,8.83,2.04,brown,iffley)
  for(const k of sides){
    const x=k*f.w/4
    f.shop({id:'grocer-'+k,x,entry:k,trade:k<0?'jars':'parcels',tint:k<0?green:ink,
      awning:k>0?'striped':false,return:'splay',width:f.w/2-.05})
    f.bay({id:'room-'+k,x,width:2.71,frontWidth:1.52,projection:.72,lights:1,base:3.72,
      top:5.98,tiers:[{y:4.93,height:1.81}],surround:stone,
      roof:{colour:slate,y:6.05,out:.085,ridge:[[-.49,6.41,0],[.49,6.41,0]]}})
    light(f,'loft-'+k,x,7.404,1.19,1.56,2,stone)
    yard(rear,'shop-'+k,-x,k,f.w/2,10.8,4.579)
    light(rear,'attic-'+k,-x,7.35,1.08,1.37,2,null)
  }
  forecourt(f,4.61)
  pipe(f,0,8.83)
  stack(f,0,10.63,-depth/2,4,brown)
}

export function cowleyStockmore(){
  const a=[1521.12,865.06],b=[1526.66,861.75],c=[1533.59,857.61]
  swan('marston-street/swan',a,b)
  const pair=archPair('marston-street/arch-pair',b,c)
  for(const k of sides){
    garden(pair.front,k*pair.front.w/4,-k,pair.front.w/2,3.65,k*.535,true,true)
    yard(pair.rear,'pair-'+k,-k*pair.front.w/4,-k,pair.front.w/2,15.89,3.81)
  }
  terrace('marston-street/swan-east',c,[1558.24,842.86],7,{landing:false,first:-1,source:swanPlate,
    wall:red,h:5.69,frontage:3.48,yardDepth:16.05,rails:true})
  terrace('marston-street/upper-pair',[1562.38,840.34],[1571.33,835.02],2,
    {style:'cant',h:6.29,shape:'round',frontage:3.11,yardDepth:15.6,landing:false})
  terrace('marston-street/nursery-end',[1571.33,835.02],[1585.41,826.64],3,
    {h:5.97,frontage:2.88,first:-1,landing:false,yardDepth:15.88,wall:brown})
  terrace('marston-street/bend',[1598.44,817.77],[1609.05,807.03],3,
    {style:'oriel',shape:'round',h:6.33,frontage:2.17,rails:true,yardDepth:9.01,wall:stock,landing:false})
  const hall=terrace('marston-street/hall-pair',[1612.39,801.18],[1617.81,788.51],2,
    {style:'cant',h:6.47,frontage:2.36,head:red,wall:stock,yardDepth:8.82})
  hallDrive(hall)
  lancets('marston-street/hall-side',[1623.46,773.99],[1639.13,736.74],8)
  // Between the old school and the Mission House. Preserve the
  // narrow side access and the discontinuity at the last cottage.
  terrace('marston-street/school-wall',[1649.78,756.9],[1642.17,775.81],4,
    {d:7.74,h:5.67,first:-1,frontage:3.08,wall:brown,yardDepth:7.86})
  terrace('marston-street/school-end',[1642.17,775.81],[1634.5,794.06],4,
    {style:'box',wall:pale,h:5.53,frontage:3.13,yardDepth:7.11})
  terrace('marston-street/twin-peaks',[1634.5,794.06],[1629.99,805.09],2,
    {style:'cant',wall:stock,gables:true,shape:'round',h:7.97,head:stone,frontage:3.08,yardDepth:9.66})
  terrace('marston-street/mission-bend',[1627.77,809.34],[1619.46,818.35],2,
    {h:6.21,shape:'round',head:stone,wall:red,frontage:1.57,yardDepth:9.38})
  terrace('marston-street/mission-side',[1596.28,839.57],[1576.21,851.44],4,
    {h:6.18,style:'cant',landing:false,d:7.8,frontage:1.64,yardDepth:14.2})
  terrace('marston-street/mission-lane',[1574.82,852.27],[1565.53,857.91],2,
    {h:5.81,style:'flat',landing:false,wall:brown,frontage:1.59,yardDepth:14.32})
  terrace('marston-street/mission-west',[1565.53,857.91],[1547.67,869.1],4,
    {style:'cant',h:5.93,d:7.04,landing:false,frontage:1.61,yardDepth:15.07,first:-1})

  // Stockmore east. The continuous house line on the old plan finishes
  // above the nursery. Keep the gap behind the third outshed, the skew
  // at the street bend and the paired canted bays in the middle.
  terrace('stockmore-street/hall-end',[1574,718],[1568.7,728.6],2,
    {h:5.68,wall:brown,d:6.93,frontage:2.12,yardDepth:6.11,source:stockmore+'Upper pair conjectural.'})
  terrace('stockmore-street/middle',[1565.89,733.24],[1553.63,749.56],4,
    {h:5.93,style:'cant',wall:red,frontage:2.046,first:-1,yardDepth:10.06,source:stockmore})
  terrace('stockmore-street/nursery',[1553.63,749.56],[1539.98,762.95],4,
    {h:5.87,style:'box',wall:brown,frontage:1.87,first:-1,yardDepth:11.49,source:stockmore})
  terrace('stockmore-street/nursery-end',[1539.98,762.95],[1530.35,772.4],3,
    {h:5.77,landing:false,wall:red,frontage:1.72,yardDepth:10.39,source:stockmore})

  // Merton and Christ Church Terraces. Kelly's four + five divisions
  // on the long hatching. Avoid projecting the former nursery through
  // the shift in the end of the second frontage.
  terrace('iffley-road/merton-77-83',[1449.02,820.77],[1461.38,841.69],4,
    {style:'tall',d:9.33,h:8.53,frontage:4.78,wall:stock,yardDepth:19.94,head:stone,source:iffley})
  terrace('iffley-road/christ-church-85-93',[1463.43,840.48],[1475.63,860.63],5,
    {style:'villa',d:9.7,h:8.69,frontage:7.08,wall:red,head:stone,yardDepth:16.58,rails:true,source:iffley})
  terrace('iffley-road/95-101',[1474.03,865.25],[1487.85,886.33],4,
    {h:6.431,wall:brown,head:stone,frontage:3.93,d:10.11,yardDepth:13.47,source:iffley})
  // Far side of Marston. Leave the church site open between Henley
  // and Carlton Terraces, as well as the long entrance to the Mission.
  const end=[1504.71,914.88]
  terrace('iffley-road/henley-103-107',[1497.64,902.02],end,3,
    {h:6.16,d:9.9,head:stone,wall:brown,frontage:4.35,yardDepth:11.04,first:-1,source:iffley})
  terrace('iffley-road/henley-109',end,[1507.31,919.61],1,
    {h:6.33,d:11.16,head:stone,wall:stone,frontage:4.32,yardDepth:9.78,source:iffley})
  terrace('iffley-road/carlton-111-119',[1524.91,949.49],[1533.24,980.16],5,
    {style:'villa',shape:'round',h:8.934,head:stone,d:9.61,wall:pale,
      lift:.73,frontage:5.47,rails:true,yardDepth:12.21,source:iffley})

  // Nos. 121 and 123 break separately into the slate roof, while
  // Prospect Villa stands clear. Leave the unlisted plot of 129 empty.
  const joint=[1535.14,1005.71]
  terrace('iffley-road/121',[1534.22,999.92],joint,1,
    {style:'villa',gables:true,d:9.56,wall:stock,h:8.26,frontage:2.57,yardDepth:11.65,first:-1,source:iffley})
  terrace('iffley-road/123',joint,[1536.21,1012.43],1,
    {style:'villa',gables:true,d:10.73,wall:stock,h:8.77,frontage:2.62,yardDepth:10.48,source:iffley})
  detached('iffley-road/prospect-villa',[1536.84,1015.46],[1538.32,1025.07],3)
  const start=[1540.02,1036.08],shops=[1547.56,1083.04]
  terrace('iffley-road/131-137',start,[1543.83,1059.81],4,
    {style:'villa',d:9.75,wall:pale,h:8.57,frontage:4.27,yardDepth:12.87,head:stone,source:iffley})
  terrace('iffley-road/139-145',[1543.83,1059.81],shops,4,
    {style:'cant',wall:brown,d:8.63,h:6.33,head:stone,frontage:3.64,yardDepth:13.2,source:iffley})
  grocers('iffley-road/147-149',shops,[1549.27,1093.72])
  detached('iffley-road/151',[1552.07,1096.67],[1553.46,1104.51],2)
  terrace('iffley-road/153-155',[1554.79,1107.74],[1557.15,1119.68],2,
    {style:'villa',wall:stock,d:10.22,h:8.92,head:stone,frontage:4.23,rails:true,yardDepth:12.33,first:-1,source:iffley})
  terrace('iffley-road/157-159',[1556.88,1122.37],[1558.61,1131.78],2,
    {style:'cant',wall:red,d:10.74,h:8.51,head:stone,frontage:3.09,yardDepth:10.13,first:-1,source:iffley})
  detached('iffley-road/161',[1559.32,1134.52],[1560.59,1141.03],2)
  firTree('iffley-road/fir-tree')
}

// At the hall drive red headers set out lozenges in stock brick.
// The panel stops at the gate, short of the first pointed pair.
function hallDrive({front:f,eaves}){
  const g=crossGable(f,'drive-gable',{x:0,z:.06,width:2.37,eaves,rise:1.43,
    depth:2.27,wall:stock,cover,coping:iron})
  g.cyl(0,eaves+.412,.049,.317,.317,.082,stone,16,0,pi/2)
  g.cyl(0,eaves+.412,.093,.25,.25,.056,'#545452',16,0,pi/2)
  f.course({y:3.177,height:.162,depth:.119,material:red})
  f.course({y:5.993,height:.146,depth:.111,material:red})
  const line=run(...f.survey(f.w/2,2.36),1623.46,778.85)
  line.box(0,.52,-.119,line.w,2.03,.239,stock)
  line.box(0,1.57,-.119,line.w+.1,.152,.315,stone)
  line.obstacle(0,-.12,line.w,.24)
  brickPanel(line,{surface:true,width:line.w-.08,positions:[{x:0,y:.341}],rows:14,
    palette:{r:red.tint,s:stock.tint},pattern:[
      'RRSSSSSSR','sRSSSSSRs','sSRSSSRSs','sSSRSRSSs','SSSRRRSSS','sSSRSRSSs','sSRSSSRSs','sRSSSSSRs'
    ]})
}

// Raised paired bays flank a central entrance at 161 beside the Fir Tree.
// The basement and step heights are inferred from the July 2026 view.
function detached(id,a,b,storeys){
  const h=storeys===3?9.42:7.021
  const {front:f,rear,depth}=range(id,a,b,9.8,h,2.38,stock,iffley)
  const sill=gradedSill(f,0,1.26,.836)
  entry(f,'entry',0,ink,stock,sill,'round')
  light(f,'landing',0,4.993,.803,1.481,1,stone)
  const gate=1.016,d=3.156
  for(const k of sides){
    const x=k*(f.w/2-1.616)
    f.bay({id:'parlour-'+k,x,projection:1,frontWidth:1.407,width:Math.min(2.537,2*x*k-1.41),lights:1,
      base:-.68,top:4.041,plinth:brown.tint,tiers:[{y:2.655,height:1.956}],surround:stone})
    f.block(x,.5,Math.min(2.537,2*x*k-1.41),1)
    light(f,'chamber-'+k,x,h>9?5.18:5.339,1.12,1.51,2,stone)
    if(storeys===3)light(f,'upper-'+k,x,8.011,1.124,1.44,2,stone)
    stack(f,k*(f.w/2-.61),h+2.09,-depth/2,3,brown)
    const w=f.w/2-gate,wall=k*(gate+w/2)
    f.box(wall,.32,d,w,1.37,.216,brown)
    f.box(wall,1.037,d,w,.112,.271,stone)
    f.obstacle(wall,d,w,.225)
    light(rear,'room-'+k,-x,4.72,1.13,1.48,2,null)
    light(rear,'back-'+k,-x,1.88,1.17,1.42,2,null)
  }
  f.box(0,.043,2.2,1.63,.137,1.985,stone)
  pipe(f,f.w/2-.085,h)
  rear.door({id:'service',x:0,sill:gradedSill(rear,0,1.04,.123),width:1,height:2.08,paint:green})
  rear.box(0,.427,10.02,f.w,2,.19,brown)
  rear.obstacle(0,10.02,f.w,.19)
}

// The PH on the acute plot tapers along Bullingdon Road. Keep the
// southern corner on its survey line and the pointed end of the yard.
// The hip, exposed flank and rear lights are inferred.
function firTree(id){
  const s=run(1560.91,1142.74,1562.61,1150.71),r=s.w/2,d=12.82,h=6.21
  const corners=[[-r,0],[r,0],[-r+1.834,-d],[-r,-d]]
  const b=building(s,{id,period:1905,wall:pale,base:-.86,width:s.w,depth:d,eaves:h,
    roof:{kind:'hipped',rise:1.89,cover},source:plan+iffley,inferred,outline:corners.map(p=>s.survey(...p))})
  s.footprintPolygon(corners)
  for(let i=0;i<6;i++){
    const width=s.w-(s.w-1.834)*i/6
    s.obstacle((width-s.w)/2,-d*(i+.5)/6,width,d/6)
  }
  const [f,flank,back]=corners.map(([a,c],i)=>{
    const [u,v]=corners[(i+1)%4]
    const p=face(s,(u+a)/2,(v+c)/2,Math.atan2(c-v,u-a))
    const e=b.elevation(['front','bullingdon','yard','north'][i],p,{width:Math.hypot(u-a,v-c),skin:true})
    e.box(0,h-.094,.093,e.w,.149,.173,iron)
    return e
  })
  for(let k=-1;k<=1;k++)light(f,'upper-'+k,k*2.617,4.767,.993,1.351,2,null)
  const sill=gradedSill(f,0,1.25,.13)
  f.door({id:'bar',x:0,width:1.04,sill,height:2.15,fanlight:'square',fanHeight:.372,paint:green})
  step(f,0,sill,1.32,0)
  forecourt(f,3.26)
  for(const k of sides){
    f.bay({id:'bar-'+k,x:k*2.591,width:2.322,projection:.55,frontWidth:1.59,lights:2,
      tiers:[{y:1.742,height:1.869}],base:-.59,top:3.098,plinth:green,surround:green})
    f.block(k*2.591,.275,2.322,.55)
    light(flank,'room-'+k,k*2.64,4.73,1,1.43,2,null)
  }
  f.sign('FIR TREE',0,3.27,.063,3.19,.418,green,trim)
  back.door({id:'yard-door',x:0,width:.925,height:2.055,paint:green})
  const edge=corners.map(([x,z])=>[x,h,z])
  roofPlanes(s,{colour:slate,thickness:.133,faces:edge.map((v,i)=>[v,edge[(i+1)%4],[-1,8.1,-3.64]])})
  stack(s,-2.231,7.84,-3.96,4,brown)
}
