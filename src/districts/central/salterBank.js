import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {salterLine} from '../../survey/marketSurvey.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,pitch,pi,trim,stone,iron,gilt,sides} from '../../architecture/range.js'
import {runMoulding} from '../../architecture/geometry/moulding.js'
import {jointedArch} from '../../architecture/masonry/jointedStone.js'
import {mouldings} from '../../architecture/nearby.js'
import {archPath} from '../../architecture/profiles.js'
import {carving} from '../../architecture/ornament/relief.js'
import {bow,cornice,reliefPanel} from './salterBays.js'
import {crown,lantern,coping} from './salterGables.js'

// The High 1–5 and Cornmarket 1, Oxford History. Salter's 1901 bank and
// 1902–03 shops in 1909, before the bank expanded and added the beehive.
// Jackson's Oxford Journal 1 Dec 1900 for the hall doors, c.1920 postcard
// for the two shop blinds. Street View Aug 2024 eTzmsp8xLbZ-De_QBZOW0Q
// and Jul 2026 qARA86O4zO-7SqgVTOae5Q for the surviving upper work.
const source='Oxford History, The High 1–5. Jackson’s Oxford Journal, 1 Dec 1900 drawing, c.1920 postcard and 1909 occupiers.'
const limestone=material('ashlar','#cdbc9e'),tile='#805449',lead='#53545a'
const fitting={kind:'sash',lights:2,rows:4,trim,sill:stone}
const salter={period:1909,source,base:-.89,eaves:12.36,wall:limestone,storeys:4,
  inferred:'Splay stations, Feldon carving, rear roof and studio lights, shop fittings.',roof:{kind:'pitched',rise:3.18,cover:tile}}

// The new building line turns three times between the two retained
// neighbours. Keep the wall, glazing, roof and collision on those stations.
function range(s,[a,b],[x,z]){
  const f=face(s,(a+x)/2,(b+z)/2,Math.atan2(b-z,x-a))
  f.w=Math.hypot(x-a,z-b)
  return f
}
function plot(s,f,id,points,spec={}){
  const b=building(f,{...salter,id,width:f.w,depth:17.75,...spec,outline:points.map(p=>s.survey(...p))})
  s.footprintPolygon(points)
  return b
}
function flank(f,top,wall=limestone){
  f.box(0,(top-.89)/2,-.105,f.w,top+.89,.21,wall)
  f.obstacle(0,-.21,f.w,.42)
}
function entrance(model,s){
  const w=s.w
  const f=model.elevation('corner',s,{width:w,top:4.38,skin:true})
  f.door({id:'entrance',kind:'glazed',paired:true,width:1.64,height:2.51,fanlight:'square',fanHeight:.52,paint:iron,trim})
  f.obstacle(0,-.45,w,.9)
  for(const k of sides){
    const x=k*1.179
    f.box(x,1.66,.105,.325,3.44,.32,limestone)
    f.box(x,.47,.171,.47,1.12,.41,trim)
    for(const y of [1.01,3.02,3.19])f.box(x,y,.17,.505,.138,.46,trim)
    f.box(k*(w/2-.17),2,.06,.34,4.4,.24,trim)
  }
  const hood=carving(f,{y:3.285,z:.018,colour:trim})
  hood.slab([[-1.47,0],...archPath(0,0,1.47,.54,false).slice(1,-1),[1.47,0]],0,.262)
  const panel=face(f,0,.279)
  reliefPanel(panel,3.517)
  coping(f,archPath(0,3.27,1.47,.54,false),.32)
  runMoulding(f,{path:[[-1.58,3.149,.14],[1.58,3.149,.14]],section:cornice,colour:trim})
  // A continuous soffit under the projecting octagonal wall.
  const soffit=mouldings(f,640),bed=new Color(trim)
  const lip=[[-1.58,0],[-1.58,.106],[-.669,1.036],[.669,1.036],[1.58,.106],[1.58,0]]
  for(let i=1;i<lip.length;i++){
    const [x,z]=lip[i-1],[a,b]=lip[i]
    soffit(bed,[x,3.906,z],[a,3.906,b],[a,4.08,b],[x,4.08,z])
    soffit(bed,[0,3.906,0],[x,3.906,z],[a,3.906,b])
  }
  f.part('turret',{kind:'turret',x:0,y:11.26,z:-.64,width:3.62,height:14.48})
  lantern(model,s)
}
function shop(model,id,s,name,trade){
  const w=s.w
  model.elevation(id,face(s,0,-.65),{width:w-.85,top:4.31}).shop({
    name,trade,tint:iron,style:'stone',return:'bow',spacing:.61,awning:true,awningTint:'#dfcea7'})
  s.obstacle(0,-.51,w,1.02)
  s.box(0,3.99,-.167,w,.693,.417,limestone)
  for(const k of sides){
    const x=k*(w/2-.212)
    s.box(x,1.55,-.342,.429,4.3,.75,limestone)
    for(const y of [.25,3.56,3.76])s.box(x,y,.031,.512,.148,.271,trim)
  }
  bow(model,id,s,w)
  crown(model,id+'-attic',s,w)
}

function bankingHall(model,s){
  const w=s.w
  s.obstacle(0,-.4,w,.8)
  const ground=model.elevation('front',s,{top:4.32,skin:true})
  ground.opening({id:'hall',kind:'segmental',x:0,y:2.19,width:4.29,height:3.14,
    lights:5,rows:3,bars:1,rise:.76,trim})
  jointedArch(face(s,0,.152),{width:4.31,spring:3,rise:.76,base:.37,band:.245,depth:.29,rows:7})
  for(const k of sides){
    const x=k*3.59
    ground.door({id:k<0?'west':'east',x,width:1.52,height:2.512,sill:.134,paint:iron,trim,
      kind:'panelled',paired:true,fanlight:'round',fanHeight:.814})
    jointedArch(face(s,x,.26),{width:1.643,spring:2.646,band:.333,depth:.354,rows:7})
    bow(model,k<0?'west':'east',face(s,k*w/4,0),w/2)
  }
  const guard=retain(s,'hall-balustrade')
  for(const y of [.28,.93])guard.box(0,y,.217,4.47,.127,.36,trim)
  for(let i=-7;i<=7;i++){
    guard.cyl(i*.28,.594,.227,.047,.074,.589,trim,8)
    guard.cyl(i*.28,.47,.227,.086,.054,.223,trim,8)
  }
  s.box(0,4.167,.163,w,.412,.423,iron)
  s.sign('LLOYDS   BANK   LIMITED',0,4.163,.382,w-.47,.374,iron,gilt)
  crown(model,'attic',s,w,true)
}

function stationer(s,a,b,c,d){
  const f=range(s,a,b),w=f.w
  const inn=plot(s,f,'cornmarket/1a',[a,b,c,d],{source:'Oxford History, Cornmarket 1 and 1A. Former Jolly Farmers, 1876. Vivian’s stationers in 1901 and c.1915.',
    depth:5.39,eaves:11.37,wall:material('render',trim),roof:{kind:'gable',rise:2.43,cover:lead}})
  const front=inn.elevation('front',face(f,0,-.65),{top:3.71})
  front.shop({name:'VIVIAN   •   STATIONER',trade:'stationer',spacing:.54,tint:iron})
  f.obstacle(0,-.5,w,1)
  f.box(0,6.9,-.151,w,6.48,.32,trim)
  for(const k of sides){
    f.box(k*(w/2-.079),7.5,.043,.154,7.74,.16,iron)
    f.beam(0,13.81,.18,k*w/2,11.37,.18,.215,iron)
    f.beam(k*.54,13.26,.14,k*.54,11.37,.14,.119,iron)
  }
  for(const y of [3.79,6.61,9.53,10.16,11.37])f.box(0,y,.083,w,.17,.207,iron)
  const upper=inn.elevation('casements',f,{base:3.78,top:11.37,wall:iron})
  upper.bay({id:'oriel',width:w-.47,frontWidth:w-1.97,projection:.594,surround:iron,
    lights:3,columns:2,rows:3,tiers:[{y:5.22,height:2.08},{y:8.03,height:2.08}],base:3.81,top:9.54,courses:[6.61,9.54]})
  for(let i=-3;i<=3;i++)f.box(i*.705,9.84,.069,.104,.55,.135,iron)
  const loft=inn.elevation('gable',face(f,0,.104),{width:w,base:10.14,top:11.38,skin:true,wall:trim})
  for(const k of sides)loft.opening({...fitting,id:k<0?'left':'right',kind:'casement',x:k*.864,y:10.755,width:1.54,height:1.02,lights:3})
  pitch(face(f,0,-2.62,pi/2),0,11.37,0,5.49,w,2.43,lead,trim)
  f.cyl(0,13.96,0,.051,.092,.61,iron,8)
  flank(range(s,d,a),11.37,trim)
  flank(range(s,b,c),11.37,trim)
}

export function salterBank(yard){
  const s=face(yard,-3.1,0)
  const [a,b,c,d,e,g]=salterLine
  const h=[20.24,-17.75],i=[10.66,-18.27],j=[5.39,-17.92],k=[5.39,-11.96]
  const front=range(s,d,e),door=range(s,c,d),hall=range(s,e,g)
  const corner=plot(s,front,'high-street/1',[b,c,d,e,i,j,k],{depth:14.5})
  const bank=plot(s,hall,'high-street/2-3',[e,g,h,i],{roof:{kind:'pitched',rise:4.19,cover:tile}})
  shop(corner,'front',front,'CARFAX TOBACCO CO.','cigars')
  shop(corner,'cornmarket',range(s,b,c),'H. SAMUEL   •   JEWELLER','silver')
  entrance(corner,door)
  bankingHall(bank,hall)
  stationer(s,a,b,k,j)
  const back=range(s,i,j)
  const rear=corner.elevation('rear',back,{width:back.w,top:12.36,skin:true})
  back.obstacle(0,-.3,back.w,.6)
  for(let n=-1;n<=1;n++)for(const [l,y] of [2,5.8,8.93].entries())
    rear.opening({...fitting,id:'floor-'+l+'-'+(n+2),x:1.642*n,y,width:1.05,height:l?1.52:1.97})
  for(const [p,q] of [[g,h],[h,i],[i,e],[j,k],[k,b]])flank(range(s,p,q),12.36)
  s.obstacle(12,-10,15,12)
  const draw=mouldings(s,1600),roof=new Color(tile)
  const low=([x,z])=>[x,12.36,z]
  const ridge=[15.45,16.55,-.71],end=[15.45,16.55,-14.22]
  draw(roof,low(e),ridge,end,low(i))
  draw(roof,low(g),ridge,end,low(h))
  draw(roof,low(i),end,low(h))
  // Close the valleys behind both smaller Flemish gables.
  for(const f of [front,range(s,b,c)]){
    const roofFace=mouldings(f,1600)
    for(const k of sides)roofFace(roof,[k*(f.w/2-.18),12.36,-.46],[0,15.57,-.46],[0,14.6,-4.36],[k*f.w/2,12.36,-3.27])
  }
  const apex=[6.89,15.35,-7.81],north=[7.9,14.18,-15.04]
  for(const [p,q] of [[b,c],[c,d],[d,e],[e,i],[k,b]])draw(roof,low(p),low(q),apex)
  for(const [p,q] of [[i,j],[j,k]])draw(roof,low(p),low(q),north)
  for(const p of [k,i])draw(roof,low(p),apex,north)
  // North light of the continuous photographic studio above the shops.
  const light=face(s,6.71,-9.52,.114)
  light.box(0,14.27,0,4.25,1.62,2.14,lead)
  for(const k of sides)light.gable(k*2.09,15.08,0,.072,.402,2.14,lead)
  light.box(0,15.279,1.045,4.25,.445,.062,lead)
  light.box(0,15.319,0,4.36,.091,2.36,material('glass','#68777b'),0,0,-.19)
  for(let n=-5;n<=5;n++)light.box(n*.421,15.363,0,.053,.064,2.39,iron,0,0,-.19)
  for(const [x,z] of [[10.02,-6],[6.08,-13],[19.49,-9]]){
    s.box(x,14.05,z,.789,3.46,1.414,limestone)
    s.box(x,15.73,z,.96,.227,1.57,trim)
    for(const n of [-1,0,1])s.cyl(x,16.056,z+n*.435,.151,.172,.45,tile,9)
  }
}
