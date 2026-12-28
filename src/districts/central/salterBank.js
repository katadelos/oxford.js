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
import {inscription} from '../../architecture/ornament/sculpture.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {projection} from '../../architecture/masonry/facetedBay.js'
import {carving} from '../../architecture/ornament/relief.js'
import {bow,cornice,reliefPanel} from './salterBays.js'
import {crown,lantern,coping} from './salterGables.js'

// The High 1–5 and Cornmarket 1, Oxford History. Salter's 1901 bank and
// 1902–03 shops in 1909, before the bank expanded and added the beehive.
// Jackson's Oxford Journal 1 Dec 1900 for the hall doors, c.1920 postcard
// for the two shop blinds. Street View Aug 2024 eTzmsp8xLbZ-De_QBZOW0Q
// and Jul 2026 qARA86O4zO-7SqgVTOae5Q for the surviving upper work.
const source='Oxford History, The High 1–5. Jackson’s Oxford Journal, 1 Dec 1900 drawing, c.1920 postcard and 1909 occupiers. Oxford History samuels and 01_samuels.'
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
    for(let j=0;j<4;j++){
      const y=1.233+j*.424
      f.box(x,y,.214,.401,.207,.301,limestone)
      f.box(x,y+.099,.216,.416,.052,.334,trim)
    }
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
// H. Samuel's lettering is on the fall of the blind, over the plate.
// Oxford History 01_samuels (c.1915) and samuels, before the bank took
// over the shops. Match the four stitched sections of the canvas.
function jeweller(f,w){
  const top=3.733,rail=2.376,back=.319,z=2.014
  shopBlind(f,{id:'samuel-blind',width:w-.093,head:[top,back],rail:[rail,z],pivot:[2.003,.061],drop:.191})
  const dip=.045+.065*(top-rail),rise=top-rail
  const transform=([x,y,d])=>{
    const t=.616-y/Math.hypot(z-back,rise),i=Math.floor(t*4)
    const sag=t=>4*t*(1-t)*dip
    const s=sag(i/4)+(sag((i+1)/4)-sag(i/4))*(4*t-i)
    return [x+y*.178,top-t*rise-s+.013+d,back+t*(z-back)+.009+d]
  }
  inscription(f,{text:'H. SAMUEL.',height:.498,advance:.921,colour:'#4e3029',transform,
    glyphs:{'.':[[[2.5,.5],[3.4,.5]]]}})
  // Short, densely packed trays in the photograph. Individual watches,
  // mountings and the order of display are conjectural.
  const casework=retain(f,'watch-trays'),start=-w/2+1.694,end=w/2-.266
  const length=end-start
  for(let j=0;j<5;j++){
    const y=.708+j*.341
    casework.box((start+end)/2,y,-.308,length,.074,.395,'#563930')
    casework.box((start+end)/2,y+.068,-.349,length-.042,.082,.151,'#382c2e')
    casework.box((start+end)/2,y+.029,-.119,length,.029,.032,gilt)
    const n=[12,15,18,18,15][j]
    for(let i=0;i<n;i++){
      const x=start+(i+.5)*length/n,r=[.087,.071,.057,.062,.081][j]
      if(!j||j===2&&i%6===0){
        // Small hinged cases for the closer pieces.
        casework.box(x,y+.076,-.194,.172,.071,.156,'#572e2c')
        casework.box(x,y+.156,-.253,.172,.131,.042,'#713937',0,0,-.327)
        casework.box(x,y+.117,-.153,.157,.014,.088,trim)
        casework.ball(x,y+.136,-.148,.042,.026,.028,gilt)
        continue
      }
      casework.cyl(x,y+.159,-.26,r,r,.045,i%3?gilt:'#ada99a',12,0,pi/2)
      casework.cyl(x,y+.159,-.235,r-.011,r-.011,.008,trim,12,0,pi/2)
      casework.box(x,y+.149+r+.023,-.249,.033,.042,.026,gilt)
      casework.box(x,y+.171,-.226,.008,.046,.008,iron,0,-.518)
      casework.box(x+.014,y+.165,-.225,.041,.009,.008,iron,0,.382)
    }
  }
}

function shop(model,id,s,name,trade){
  const w=s.w,width=w-.85,watch=trade==='silver'
  const f=model.elevation(id,face(s,0,-.65),{width,top:4.31})
  f.shop({name,trade,tint:iron,style:'stone',return:'bow',spacing:.61,entry:watch?-1:1,
    lights:3,shelves:watch?0:3})
  if(watch)jeweller(model.elevation('blind',s,{width,top:4.31}),width)
  else shopBlind(f,{id:'blind',width:width-.111,head:[3.189,.839],rail:[2.369,2.67],pivot:[2.034,.754]})
  s.obstacle(0,-.51,w,1.02)
  s.box(0,3.99,-.167,w,.693,.417,limestone)
  for(const k of sides){
    const x=k*(w/2-.212)
    s.box(x,1.55,-.342,.429,4.3,.75,limestone)
    for(const y of [.25,3.56,3.76])s.box(x,y,.031,.512,.148,.271,trim)
    s.box(x,1.941,.038,.282,2.741,.098,trim)
    s.box(x,1.941,.091,.206,2.652,.024,limestone)
    for(const j of [-1,1])s.box(x+j*.157,1.941,.089,.038,2.736,.051,trim)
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

// The Jolly Farmers, rebuilt in 1876. Oxford History 01_jolly_farmers,
// 01_01a and the shop immediately left of H. Samuel on the old postcard.
// One small segmental pediment intervenes between the separate oriels.
function stationer(s,a,b,c,d){
  const f=range(s,a,b),w=f.w
  const inn=plot(s,f,'cornmarket/1a',[a,b,c,d],{
    source:'Oxford History, Cornmarket 1 and 1A. Former Jolly Farmers, 1876. Vivian’s stationers in 1901 and c.1915.',
    inferred:'Set-out of the timber frame, shop case and stock. Rear junction of the roofs.',
    depth:5.39,eaves:11.37,wall:material('render',trim),roof:{kind:'gable',rise:2.43,cover:tile}})
  const front=inn.elevation('front',face(f,0,-.65),{top:3.724})
  front.shop({name:'VIVIAN   •   STATIONER',trade:'stationer',spacing:.56,tint:iron,
    entry:-1,style:'oak',lights:3,return:'splay',shelves:3,awning:true})
  f.obstacle(0,-.5,w,1)
  const frame='#2a2624',putty='#eee2cb',plaster=material('render','#ddd1b7')
  f.box(0,6.651,-.168,w,5.928,.33,plaster)
  for(const k of sides){
    for(const u of [w/2-.094,1.653])f.box(k*u,6.661,.047,.163,5.921,.144,frame)
    f.beam(k*1.71,8.955,.068,k*2.375,9.596,.068,.148,frame)
    f.beam(k*1.71,9.261,.069,k*2.043,9.593,.069,.122,frame)
  }
  for(const y of [3.794,5.564,6.54,8.417,9.553])f.box(0,y,.052,w,.163,.15,frame)
  const half=1.639,outer=1.102,depth=.631
  const bay=projection(f,[[-half,0],[-outer,depth],[outer,depth],[half,0]])
  for(const [id,base] of [['oriel',3.892],['upper',6.738]]){
    const top=base+2.348
    const {leaves}=bay.storey(inn,{id,base,top,wall:material('wood',frame)})
    for(const [i,leaf] of leaves.entries()){
      const n=i===1?2:1
      for(let j=0;j<n;j++){
        const x=leaf.w*((j+.5)/n-.5),width=leaf.w/n-.132
        leaf.opening({id:'lower-'+j,x,y:base+.854,width,height:1.394,kind:'casement',lights:i===1?2:1,rows:1,trim:putty})
        leaf.opening({id:'upper-'+j,x,y:base+1.927,width,height:.548,kind:'fixed',lights:i===1?3:2,rows:2,trim:putty})
      }
    }
    bay.band(base+1.536,frame,[[0,0],[.061,0],[.068,.051],[0,.084]])
    bay.band(top-.013,frame,[[0,0],[.087,.048],[.087,.112],[0,.112]])
    bay.weather({y:top+.142,rise:.082,out:.102,thickness:.039,colour:lead})
    bay.deck(base,frame,true)
    bay.deck(top+.214,lead)
  }
  const scroll=carving(f,{y:6.382,z:.115,colour:frame})
  const arc=archPath(0,0,.85,.321,false)
  scroll.slab(arc,0,.491)
  runMoulding(f,{path:arc.map(([x,y])=>[x,y+6.382,.631]),plane:'elevation',colour:frame,
    section:[[-.062,-.571],[-.062,.015],[-.04,.055],[.012,.055],[.024,-.571]]})
  // Planted timber framing continues into the jettied attic.
  const loft=inn.elevation('gable',face(f,0,.586),{width:w,base:9.588,top:11.37,skin:true,wall:plaster})
  f.box(0,10.473,.057,w,1.794,.736,plaster)
  f.box(0,9.538,.305,w,.155,.765,frame)
  for(const k of sides){
    loft.opening({...fitting,id:k<0?'left':'right',kind:'segmental',rise:.211,
      x:k*1.009,y:10.676,width:1.317,height:1.113,lights:3,rows:4,bars:2,trim:putty})
    loft.box(k*1.738,10.454,.046,.149,1.692,.148,frame)
    loft.beam(k*w/2,11.368,.179,0,13.827,.179,.174,frame)
    loft.beam(k*1.68,11.369,.123,k*.063,12.716,.123,.108,frame)
    loft.box(k*.899,12.111,.093,.11,1.493,.124,frame)
  }
  for(const x of [-.832,0,.832])loft.box(x,9.827,.042,.119,.493,.146,frame)
  loft.box(0,11.897,.057,.161,3.814,.149,frame)
  for(const y of [10.019,11.358])loft.box(0,y,.077,w,.169,.221,frame)
  pitch(face(f,0,-2.259,pi/2),0,11.37,0,5.99,w,2.43,tile,plaster)
  f.cyl(0,13.955,.713,.044,.073,.591,frame,8)
  f.ball(0,14.253,.713,.076,.096,.076,frame)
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
