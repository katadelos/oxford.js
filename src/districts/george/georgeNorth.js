import * as T from 'three'
import {framedSash} from '../../core/sash.js'
import {facade,facingDepth} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {hoodMould} from '../../architecture/hood.js'
import {roundel} from '../../architecture/gothic/traceryLayout.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {stoneBed} from '../../architecture/masonry/jointedStone.js'
import {archPath} from '../../architecture/profiles.js'
import {brickHead,face,groundLevel,pitch,stack} from '../../architecture/range.js'
import {gableFace} from '../../architecture/gable.js'
import {carving} from '../../architecture/ornament/relief.js'
import {bicycle} from '../central/highMagpie.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {material,masonry} from '../../architecture/materials.js'
import {placed} from '../../core/placement.js'

// Oxford History, George Street: Kelly's directory for 1896/7, the 1885
// theatre specification, Moore's brigade station and the two lost chapels.
// Frontage lines in metres from SP 51000 06500, z positive south.
const red='#a35339',clay='#a2694c',buff='#c5af87',bath='#dac49c',plaster='#d6cbb2',
      slate='#52545b',tile='#864936',iron='#2d3131',glass='#344043',gold='#efd49a'
const line=[[-58,135.9],[-18,146.8],[-14,148.15],[10,148.4],[35,148.2],
  [55,144.4],[80,139.5],[92,134.7],[112,130.8],[125,128.5],
  [138,123.4],[160,119.6],[190,112.9],[196,109.5],[211,104.7],[230,97.6],[246,91.2]]
function front(x){
  const i=line.findIndex(([a])=>a>=x)
  if(!i)return line[0][1]
  const [u,v]=line[i-1],[U,V]=line[i]
  return v+(V-v)*(x-u)/(U-u)
}
function plot(s,left,right,recess=0){
  const x=(left+right)/2,z=(front(left)+front(right))/2-recess
  const yaw=Math.atan2(front(left)-front(right),right-left)
  return frame(s,x,z,yaw,(right-left)/Math.cos(yaw))
}
function frame(s,x,z,yaw,w,level=s.level(x,z)){
  const f=placed(level,x,z,yaw,0)
  const {box,cyl}=f
  const faces=[]
  function wall(u,v,W,d,h,col,recess=false,rightReveal=0){
    const build=col===plaster?box:(a,y,b,width,height,depth)=>
      masonry(f,a,y,b,width,height,depth,col,0,col===bath||col===buff?'ashlar':'brick')
    if(recess){
      const cut=facade(f,W,h,-.65,(x,y,z,width,height,depth)=>build(x+u,y,z,width,height,depth,col))
      faces.push({u,W,cut})
    }
    const inset=recess?.16:0
    build(u-rightReveal/2,(h-.65)/2,v-inset/2,W-rightReveal,h+.65,d-inset,col)
    f.footprint(u,v,W,d)
    s.obstacle(...f.point(u,v),W,d,yaw)
  }
  function roof(u,v,W,d,h,r,col=slate,face=red){
    f.gable(u,h,v,W,r,d,face)
    for(const k of [-1,1])box(u,h+r/2,v+k*d/4,W+.24,.17,Math.hypot(d/2,r)+.23,col,0,0,k*Math.atan2(r,d/2))
    box(u,h+r,v,W+.23,.17,.24,'#73514b')
  }
  function window(a,y,v,W,H,n=2,frame=bath){
    const face=v<.16&&faces.find(face=>Math.abs(a-face.u)+W/2<=face.W/2)
    const depth=face?face.cut(a-face.u,y,W,H):undefined
    framedSash(box,a,y,face?0:v,W,H,glass,frame,bath,n,H>1.51?4:2,1,depth)
  }
  function pediment(a,y,v,W,H,col){
    f.gable(a,y,v,.46,H,W,col,Math.PI/2)
    for(const k of [-1,1])box(a+k*W/4,y+H/2,v,Math.hypot(W/2,H)+.19,.195,.62,bath,0,-k*Math.atan2(H,W/2))
  }
  function arch(a,spring,v,W,r,col=bath){
    for(let j=-9;j<=9;j++){
      const b=j*Math.PI/19,u=Math.sin(b)*W/2,h=Math.cos(b)*r
      box(a+u,spring+h/2,v,.08+W*Math.cos(b)*.09,h,.09,glass)
      box(a+u,spring+h,v+.09,.035+Math.hypot(Math.cos(b)*W/2,Math.sin(b)*r)*.17,j===0?.34:.22,.27,j%2?col:bath,0,-Math.atan2(Math.sin(b)*r,Math.cos(b)*W/2))
    }
  }
  function stack(a,v,y){
    box(a,y,v,.89,2.68,1.28,red)
    box(a,y+1.3,v,1.06,.18,1.46,clay)
    for(const k of [-1,1])cyl(a+k*.235,y+1.72,v,.144,.2,.76,'#a96642',8)
  }
  function cutDoor(x,y,width,height){
    const face=faces.find(face=>Math.abs(x-face.u)+width/2<=face.W/2)
    return face?.cut(x-face.u,y,width,height)
  }
  return {...f,level,w,wall,roof,window,pediment,arch,stack,cutDoor}
}

// The shops between Worcester Street and the exchange close the back
// of the two courts on Dispensary Road. Keep the small end of Chain
// Alley open between the George & Dragon and Halloran's return.
export function marketShops(s){
  const green='#30483b',blue='#334259',wine='#652f2c',brown='#553e32'
  for(const [a,b,no,name,h,d,col,paint] of [
    [-58,-52.4,64,'W. FORTY • SADDLER',7.1,11.5,clay,brown],
    [-52.4,-47.8,62,'J. OLIVER',6.22,9.6,plaster,green],
    [-47.8,-43,60,'W. HOSIER',6.76,10.8,red,blue],
    [-43,-37.8,58,'J. BERRY • TAILOR',8.95,12,clay,brown],
    [-37.8,-33.1,56,'HOWKINS • COAL',6.64,11,plaster,iron],
    [-33.1,-28.1,54,'A. THOMAS',7.02,12.6,clay,green],
    [-28.1,-23.05,52,'W. MATHEWS',6.71,11.8,clay,brown],
    // Oxford History pubs.html, George & Dragon (Hemmings 1890–1904).
    // The 1931 widening of Chain Alley took this end plot. Width inferred.
    [-23.05,-17.97,50,'GEORGE & DRAGON',8.86,9.1,red,wine],
    [-14.4,-8.2,48,'P. HALLORAN • CLOTHIER',9.83,14,clay,blue],
  ]){
    const f=plot(s,a,b),{w,box}=f
    const end=no===50?1:no===64||no===48?-1:0
    const {front,rear,ends}=streetRange({id:'george/'+no,period:1897,depth:d,eaves:h,
      wall:material(col===plaster?'render':'brick',col),gableEnds:end?[end]:undefined,
      roof:{rise:d*.237,cover:no%8===0?tile:slate},
      source:'Kelly 1896/7 via Oxford History, George Street shops and pubs. OS 1900 Worcester Street fig.10.',
      inferred:'Plot widths, display cases, colours, roof heights and rear joinery.'},f)
    f.stack(w/2-.68,-d/2,h+d*.235)
    const trade={64:'trunks',62:'books',60:'prints',58:'tailor',54:'books',50:'pub',48:'cloth'}[no]
    front.shop({name,tint:paint,trade,entry:no===50||no===48?0:no===52||no===56?-1:1,
      awning:no===58?'striped':undefined})
    const levels=h>8?2:1
    function sash(p,x,y,width,height){
      p.opening({id:'sash-'+x+'-'+y,x,y,width,height,lights:2,rows:4,kind:'sash'})
      p.box(x,y+height/2+.13,.032,width+.26,.18,.18,no%6?red:bath)
    }
    for(let j=0;j<levels;j++){
      const y=3.6+(h-3.6)*(j+.5)/levels
      for(const k of [-1,1])sash(front,k*w/4,y,1.42,1.64)
      // The western shed leaves a slit above the yard. At the inns the
      // upper rooms look over the lower wings and their chimney stacks.
      if(no===48||no===50||no===58){
        for(const k of [-1,1])sash(rear,k*w/4,y,1.08,1.37)
      }else sash(rear,no%4?-.48:.48,y,1.18,1.32)
    }
    if([64,56,50,48].includes(no)){
      rear.door({id:'yard',x:-1.26,width:1.04,height:2.08,paint:green,kind:'boarded'})
      sash(rear,1.12,1.67,1.12,1.29)
    }
    rear.box(0,h-.13,.15,w,.117,.135,iron)
    for(const y of [h-.24,h])box(0,y,.09,w,.17,.36,bath)
    if(end&&no!==48){
      const g=ends[end]
      for(const x of [-d/3,0,d/3])for(let j=0;j<=levels;j++)
        sash(g,x,j===0?1.78:h-1.59-(j-1)*3.12,1.21,1.54)
      for(const y of [.43,3.55,h-.26])g.course({y,height:.17,z:.045,depth:.23,material:bath})
    }
    if(no===50){
      const u=w/2-.38
      f.beam(u,5.14,.12,u,4.17,1.67,.051,iron)
      box(u,4.17,1.08,.087,.096,2.06,iron)
      for(const z of [1.07,1.91])f.cyl(u,4,z,.025,.025,.33,iron,6)
      box(u,3.37,1.49,.13,.98,1.17,paint)
      for(const k of [-1,1]){
        box(u,3.37+k*.49,1.49,.15,.072,1.25,gold)
        f.sign('G & D',u+k*.073,3.38,1.49,1.03,.53,paint,gold,k*Math.PI/2)
      }
    }
    if(no===48){
      // Chain Alley return, Oxford History pubs.html, Eurobar elevation.
      const side=ends[-1]
      for(const [u,width] of [[-5.22,1.17],[-2.12,1.26],[1.16,.65],[4.86,1.37]]){
        for(const y of [1.93,5.08,8.21])sash(side,u,y,width,1.92)
      }
      for(const u of [-3.61,3.32])side.cyl(u,4.9,.19,.067,.083,9.83,iron)
      side.sign('CHAIN ALLEY',2.63,3.05,.21,1.83,.28,iron,bath)
      f.stack(-w/2+.53,-3.23,12.16)
      for(let j=0;j<Math.floor(w/.36);j++)box(-w/2+.18+j*.36,h-.4,.19,.17,.23,.27,bath)
    }
  }
}

// Kelly 1896/7, Oxford History /george_street/shops_1895.html.
// No. 20 was Louisa Cook, laundress. No trade is listed for Percy
// French at No. 18. Infer domestic openings as in Bellamy POX0102983.
// Align the outer party walls to the dairy and theatre.
export function theatreHouses(){
  const west=[146.8,front(146.8)],divide=[151.5,front(151.5)],east=[156.8,front(156.8)]
  for(const [no,from,to,depth,eaves,wall,tint] of [
    [20,west,divide,9.2,6.82,material('render',plaster),'#652f2c'],
    [18,divide,east,9.7,7.04,material('brick',red),'#30483b']
  ]){
    const {front:f,rear}=mitredRange({id:'george/'+no,period:1897,from,to,depth,eaves,wall,
      previous:no===18?west:undefined,next:no===20?east:undefined,
      leftBoundary:no===20?[145.1,112.03]:undefined,rightBoundary:no===18?[155.36,113.55]:undefined,
      roof:{rise:depth*.237,cover:slate},
      source:'Kelly 1896/7 via Oxford History, George Street. OS 25-inch north inset.',
      inferred:'Domestic plans, small laundry board, yard windows and party line.'})
    const side=no===20?-1:1
    f.door({id:'street-door',x:side*(f.w/2-.95),width:1.04,height:2.26,
      paint:tint,trim:iron,fanlight:'square',fanHeight:.44})
    const x=-side*.89
    f.opening({id:'parlour',x,y:1.84,width:1.65,height:2.04,kind:'sash'})
    if(no===20){
      f.sign('L. COOK  •  LAUNDRESS',x,3.21,.063,2.17,.37,tint,bath)
      for(const k of [-1,1])f.box(x+k*1.19,1.84,.044,.59,2.07,.076,tint)
    }else brickHead(f,x,2.86,1.65)
    f.course({y:.27,height:.54,depth:.182,material:material('ashlar','#baac93')})
    for(const k of [-1,1]){
      const x=k*f.w/4
      f.opening({id:'sash-'+k,x,y:5.31,width:1.32,height:1.66,kind:'sash',lights:2,rows:4})
      f.box(x,6.29,.06,1.54,.17,.21,bath)
      rear.opening({id:'back-'+k,x:k*rear.w/4,y:5.15,width:1.09,height:1.46,kind:'sash'})
    }
    rear.door({id:'court-door',x:-1.01,width:.94,height:2.13,paint:tint})
    rear.opening({id:'court',x:.96,y:1.68,width:1.09,height:1.4,kind:'sash'})
    f.box(0,eaves-.18,.09,f.w,.17,.36,bath)
    stack(f,f.w/2-.92,eaves+depth*.237-.15,-depth/2,2,material('brick',red))
  }
}
// Kelly 1896/7, Oxford History george_street/shops_1895.html. Lisemore
// trades across 28–32, while the registrar, club and Society have rooms
// rather than retail fronts. Keep the Society's shallow rear wing clear.
export function row(s){
  const green='#30483b',blue='#334259',oak='#553927'
  const houses=[
    {no:36,span:[91.3,98],h:9.1,d:11.7,col:red,xs:[-2.16,0,2.16],
      sign:['GIRLS’ FRIENDLY SOCIETY',2.8],rearLights:[[1.81,[1.79,4.88,7.68]],[-1.51,[7.68]]]},
    {no:34,span:[98,102.85],h:7.04,d:10.3,col:plaster,xs:[-1.21,1.21],levels:[5.31],
      shop:{name:'E. G. FRUIN',trade:'cloth',tint:green,entry:1}},
    {no:28,span:[102.85,109.6],h:8.82,d:12,col:clay,xs:[-2.19,0,2.19],
      shop:{name:'J. LISEMORE',trade:'jars',tint:blue,awning:'striped'}},
    // Keep the printer’s three ground sashes on the return.
    {no:24,span:[118.67,123.42],h:7.98,d:8.24,col:plaster,xs:[0],levels:[],
      shop:{name:'BRIDGE & CO.',trade:'paper',tint:iron,entry:-1},printingRoom:true,
      rearLevels:[4.87,6.81],rearHeight:1.14,side:{end:1,bays:3,levels:[4.96,6.92],height:1.21}},
    {no:14,span:[196,205.5],h:11.68,d:15,col:buff,xs:[-3.23,0,3.23],levels:[5.7,9.49],
      width:1.81,height:2.47,club:true,band:true,side:{end:-1,bays:4,door:0}},
    {no:4,span:[233.6,237.8],h:9.01,d:12,col:clay,xs:[-1.05,1.05],sign:['R. H. J. BARTLETT',1.74]},
    {no:2,span:[237.8,245],h:10.95,d:13,col:red,xs:[-2.56,0,2.56],levels:[5.45,8.86],
      shop:{name:'FREEMAN, HARDY & WILLIS',trade:'boots',tint:green,awning:true},
      height:2.08,band:true,side:{end:1,bays:4,door:3}}
  ]
  for(const house of houses){
    const {span,no,h,d,col,xs,levels=[4.97,7.48],width=1.36,height=1.56,shop,club,sign,
      rearLights,rearLevels=levels,rearHeight=1.49,side}=house
    const p=plot(s,...span),w=p.w,wall=material(col===plaster?'render':col===buff?'ashlar':'brick',col)
    const end=side?.end,rise=d*.237
    const {front:f,rear:r,ends}=streetRange({id:'george/'+no,period:1897,depth:d,eaves:h,wall,
      gableEnds:end?[end]:[],roof:{rise,cover:slate},
      source:'Kelly 1896/7 via Oxford History, George Street. OS 25-inch north inset. Minn POX0102929, Gloucester Street corner.',
      inferred:'Party lines, printer width before widening, bay counts, heights, finishes, display contents and rear openings.'},p)
    function sash(g,x,y,width,height){
      g.opening({id:'sash-'+x+'-'+y,x,y,width,height,kind:'sash',lights:2,rows:4})
      if(wall.role==='brick')brickHead(g,x,y+height/2,width)
      else g.box(x,y+height/2+.115,.027,width+.19,.14,.17,bath)
    }
    if(shop)f.shop(shop)
    else{
      const x=club?0:xs[0]
      f.door({id:'entry',x,width:club?1.84:1.07,height:club?2.66:2.24,paired:!!club,
        paint:club?oak:blue,fanlight:'square',fanHeight:.52})
      for(const u of xs)if(u!==x)sash(f,u,1.86,club?2.05:1.4,club?2.35:1.93)
      f.course({y:.29,height:.58,depth:.19,material:bath})
      if(club){
        for(const k of [-1,1])f.box(k*1.23,1.76,.17,.36,3.5,.49,bath)
        f.box(0,3.59,.19,3.17,.22,.64,bath)
        f.sign('CONSERVATIVE & UNIONIST CLUB',0,3.56,.53,3.04,.35,iron,gold)
      }else f.sign(sign[0],x,3.14,.073,sign[1],.29,blue,bath)
    }
    if(house.printingRoom){
      f.bay({id:'printing-room',width:3.38,projection:.47,lights:4,columns:2,
        y:5.16,height:1.91,surround:oak,brackets:true})
      sash(f,0,7.06,1.35,1.09)
      const g=ends[end]
      g.beam(-2.2,4.74,0,-2.2,3.84,1.52,.064,iron)
      g.box(-2.2,3.84,.91,.085,.085,2.05,iron)
      g.box(-2.2,3.33,1.05,.084,.96,1.69,iron)
      for(const k of [-1,1])g.sign('PRINTERS',-2.2+k*.05,3.33,1.05,1.57,.77,iron,gold,k*Math.PI/2)
    }
    for(const y of levels)for(const x of xs)sash(f,x,y,width,height)
    if(rearLights){
      for(const [x,ys] of rearLights)for(const y of ys)sash(r,x,y,1.23,1.73)
      r.cyl(3.11,4.43,.14,.068,.068,9.14,iron,8)
    }else{
      r.door({id:'yard',x:-w/4,width:1.05,height:2.16,kind:'boarded',paint:oak})
      sash(r,w/4,1.71,1.16,1.39)
      for(const y of rearLevels)for(const x of [-w/4,w/4])sash(r,x,y,1.13,rearHeight)
      r.cyl(w/2-.19,h/2,.14,.066,.066,h,iron,8)
    }
    for(const g of [f,r])g.box(0,h-.13,.14,w,.14,.18,iron)
    if(house.band)f.course({y:3.89,height:.19,depth:.34,material:bath})
    if(club)for(let j=0;j<Math.floor(w/.36);j++)f.box(-w/2+.18+j*.36,h-.4,.19,.17,.23,.27,bath)
    if(side){
      const g=ends[end],step=d/side.bays
      for(let i=0;i<side.bays;i++){
        const x=step*(i+.5)-d/2
        if(i===side.door)g.door({id:'side',x,width:1.14,height:2.24,paint:oak})
        else sash(g,x,1.73,1.24,1.61)
        for(const y of side.levels??levels)sash(g,x,y,1.24,side.height??1.61)
      }
      sash(g,0,h+.79,1.02,1.03)
      g.cyl(end*(d/2-.23),h/2,.12,.067,.067,h,iron,8)
    }
    p.stack(end===1?-w/2+.71:w/2-.71,-d/2,h+rise)
  }
}

// Taunt, Gloucester Green fair, 1908 (OHC POX0116262, POX0116264).
// The man at the rail gives the scale of the projecting gallery. A short
// hipped ridge, glazed room and striped stack stand above the drying shaft.
// Infer the openings away from the Green and the depth of the gallery.
function hoseTower(model,f,brick){
  const t=face(f,16.6,-17.2),a=2.05,b=2.35,base=7.72,deck=14.02,eaves=16.39
  const paint=material('paint',iron),dress=material('ashlar',bath),key={ornament:bath}
  model.part('hose-tower',{kind:'tower',x:16.6,y:(base+eaves)/2,z:-17.2,
    width:2*a,depth:2*b,height:eaves-base})
  // The shaft continues down through the engine-house roof. Keep the four
  // cut skins outside the core, with the returns between the end skins.
  t.box(0,(base+eaves)/2,0,2*(a-facingDepth),eaves-base,2*(b-facingDepth),brick)
  for(const k of [-1,1])for(const side of [false,true]){
    const p=side?face(t,k*a,0,k*Math.PI/2):face(t,0,k*b,k<0?Math.PI:0)
    const width=2*(side?b-facingDepth:a)
    const wall=model.elevation((side?'hose-side-':'hose-')+k,p,{width,base,top:eaves,skin:true})
    wall.opening({id:'drying',x:0,y:11.89,width:1.27,height:2.37,kind:'square',lights:2,bars:1})
    for(const hand of [-1,1])for(let j=0;j<5;j++){
      wall.box(hand*.766,10.8+j*.54,.014,.23,.16,.12,key)
    }
    const door=!side&&k<0
    if(door)wall.door({id:'gallery',kind:'glazed',paint:iron,x:-1.17,sill:deck,width:.82,height:2.13})
    const lights=door?1:2
    for(let i=0;i<lights;i++)wall.opening({id:'room-'+i,kind:'casement',
      x:door?.58:i===0?-.79:.79,y:15.48,width:door?1.83:1.44,height:1.02,lights:2,rows:2,trim:paint})
    for(const y of [14.37,14.8,16.14])wall.course({y,height:.135,z:.006,depth:.095,material:dress})
  }
  // Continuous deck and an open iron guard, returning against the brick.
  const lip=.72,rail={ornament:iron}
  for(const [p,width,hand] of [[face(t,lip/2,-b-lip,Math.PI),2*a+lip,1],
                              [face(t,a+lip,-lip/2,Math.PI/2),2*b+lip,-1]]){
    const inset=hand<0?lip:0
    p.box(-inset/2,deck-.1,-lip/2,width-inset,.2,lip,iron)
    for(let j=0;j<=8;j++){
      const x=(j/8-.5)*(width-.086)
      if(hand>0||j<8)p.box(x,deck+.49,-.045,.042,.98,.042,rail)
      if(j%2===1)p.beam(x,deck-.77,-lip,x,deck-.19,-.075,.084,iron)
    }
    for(const y of [.46,.99]){
      p.box(0,deck+y,-.045,width,.04,.045,rail)
      p.box(hand*(width/2-.043),deck+y,-lip/2,.044,.04,lip,rail)
    }
  }
  t.box(0,eaves-.09,0,4.77,.19,5.39,iron)
  const quad=mouldings(t,3200),slates=new T.Color('#4a5056')
  const corners=[[-2.4,eaves,2.71],[2.4,eaves,2.71],[2.4,eaves,-2.71],[-2.4,eaves,-2.71]]
  const near=[0,18.28,.77],far=[0,18.28,-.77]
  quad(slates,corners[0],corners[1],near)
  quad(slates,corners[1],corners[2],far,near)
  quad(slates,corners[2],corners[3],far)
  quad(slates,corners[3],corners[0],near,far)
  for(const point of corners)t.beam(...point,...(point[2]>0?near:far),.071,iron)
  t.beam(...near,...far,.105,iron)
  for(const z of [-.77,.77])t.box(0,18.39,z,.075,.28,.075,rail)
  const stack=face(t,-a-.37,-1.52)
  stack.box(0,13.36,0,.78,11.23,1.04,brick)
  for(let j=0;j<7;j++)stack.box(0,14.32+j*.68,0,.81,.16,1.07,bath)
  stack.box(0,18.97,0,.91,.18,1.16,buff)
  stack.box(0,19.066,0,.58,.02,.83,iron)
}

// Moore & Axtell, c.1897. Oxford History /george_street/fire_station.html,
// Jackson's Oxford Journal 12 Oct 1895 (vestibule, north hall and 60 ft hose
// tower), May 2009 views from both ends and ofs_cornexchange.jpg (oriels,
// gables, banding). Retain the EA 12–15 m roof range and OS Fire Sta. plot.
// Shop order, glazing and northern bays inferred. The OS cinema is later.
export function brigade(s){
  const f=plot(s,-8.2,34.7),{w,box,wall,roof}=f
  const gate=2.66,brick=material('brick',red)
  const model=building(f,{id:'george-corn-exchange',width:w,depth:21.96,eaves:9.3,wall:brick,
    period:'1897',source:'Oxford History, George Street, Fire Station and Corn Exchange. OHC POX0116262 and POX0116264 (1908)',
    inferred:'Alley elevations, gallery depth, concealed tower openings and shop displays'})
  const street=model.elevation('george-street',f)
  street.cut=f.cutDoor
  function light(p,id,x,y,width,height,lights,kind='square',rise=0){
    p.opening({id,x,y,width,height,lights,kind,rise,bars:height>1.65?1:0})
  }
  for(const [left,right] of [[-w/2,gate-2.12],[gate+2.12,w/2]]){
    wall((left+right)/2,-5.3,right-left,10.6,9.3,red,true,right===w/2?facingDepth:0)
    for(const y of [3.88,9.21])box((left+right)/2,y,.045,right-left,.16,.31,bath)
  }
  // The alley runs past two separate gables. Use a cut return on
  // each range, stopping at the masonry facing of the main elevation.
  function flank(id,x,z,length,top,hand){
    const end=model.elevation(id,face(f,x,z,hand*Math.PI/2),{width:length,base:-.65,top,skin:true})
    for(const y of [.43,3.88,top-.24])end.course({y,height:.16,z:.027,depth:.19,material:bath})
    return end
  }
  const side=flank('brigade-alley',w/2,-5.38,10.6-facingDepth,9.3,1)
  for(const x of [-3.31,0,3.31]){
    for(const y of [2.19,5.44,8.02])light(side,'sash-'+x+'-'+y,x,y,1.29,y===8.02?1.46:1.78,2,'sash')
  }
  wall(gate,-6.88,4.24,7.44,9.3,red)
  roof(0,-5.3,w,10.6,9.3,3.6,tile)
  const rear=model.elevation('gloucester-green',face(f,0,-21.96,Math.PI))
  for(const [x,width,h,r,cover] of [[-4.54,25.9,8,3.2,slate],[14.84,12.85,7.8,2.42,tile]]){
    const p=face(rear,-x,0)
    const hand=Math.sign(x)
    p.box(hand*facingDepth/2,(h-.65)/2,-5.76,width-facingDepth,h+.65,11.2,brick)
    p.block(0,-5.68,width,11.36)
    roof(x,-16.28,width,11.36,h,r,cover)
    const cut=facade(p,width,h,-.65,brick)
    const north=model.elevation(x<0?'exchange':'engine-room',p,{width,top:h})
    north.cut=cut
    const end=flank(x>0?'appliance-yard':'hall-yard',x+hand*width/2,-16.2,11.2,h,hand)
    // The mews meets the western end of the hall at the north corner.
    for(const u of x>0?[-3.52,0,3.52]:[.28,3.68]){
      light(end,'clerestory-'+u,u,5.79,1.73,2.39,3,'segmental',.36)
      if(x>0&&u===0)end.door({id:'yard',width:1.41,height:2.43,paint:'#782a21',kind:'boarded'})
      else light(end,'service-'+u,u,2.27,1.41,1.48,2,'sash')
    }
    for(const y of [.45,3.98,h-.15])p.box(0,y,.055,width,.19,.32,bath)
    if(x>0){
      for(const u of [-3.1,3.1]){
        engine(north,u)
        light(north,'club-'+u,u,5.71,3.28,2.32,3)
      }
      continue
    }
    for(let j=-3;j<=3;j++){
      const u=j*3.65
      light(north,'hall-'+j,u,5.88,2.29,2.88,3)
      if(j!==-2&&j!==2)light(north,'office-'+j,u,2.01,1.62,1.95,2)
      else{
        north.door({id:'market-'+j,x:u,sill:.23,width:1.94,height:2.52,paired:true,
          kind:'glazed',fanlight:'square',fanHeight:.59})
        p.box(u,.1,.28,2.37,.22,.64,buff)
      }
      for(const k of j===3?[-1,1]:[-1]){
        const a=u+k*1.825
        p.box(a,3.76,.09,.35,7.92,.38,brick)
        for(const y of [.51,3.99,6.66,7.65])p.box(a,y,.16,.43,.17,.34,bath)
        p.box(a,.1,.19,.51,.55,.43,buff)
      }
    }
  }
  // 1900 OS (Fire Sta.) and Britain from Above EPW024628, 1928.
  // Interpret the long raised ridge behind the shop gables as a lantern.
  box(-4.54,11.35,-16.28,16.45,1.54,2.35,slate)
  for(const k of [-1,1]){
    box(-4.54,11.53,-16.28+k*1.18,16.18,.78,.06,glass)
    for(let j=-7;j<=7;j++)box(-4.54+j*1.15,11.53,-16.28+k*1.21,.09,.83,.09,buff)
  }
  roof(-4.54,-16.28,16.48,2.37,12.08,.52,slate,slate)
  hoseTower(model,f,brick)

  // Shaped cross roofs. Carry each cheek back to the main pitch.
  function peak(x,width,rise,lights){
    const depth=rise*5.3/3.6
    const g=model.elevation('gable-'+x,face(f,x,.24),{width,base:9.3,top:9.3+rise})
    gableFace(g,{width,base:9.3,eaves:9.3,rise,wall:brick})
    if(lights)light(g,'attic',0,10.11,width*.46,1.26,lights)
    for(const k of [-1,1]){
      const angle=-k*Math.atan2(2*rise,width)
      const length=Math.hypot(width/2,rise)
      box(x+k*width/4,9.3+rise/2,.13-depth/2,length,.15,depth+.25,tile,0,angle)
      box(x+k*width/4,9.3+rise/2,.26,length+.12,.16,.3,bath,0,angle)
    }
    box(x,9.3+rise,.12-depth/2,.17,.18,depth+.34,clay)
  }
  // Kelly's 1896/7, Oxford History /george_street/shops_1895.html.
  const shops=[['KIRK, LATIMER & CO.','iron','#323b48'],['R. H. GIRDLESTONE','tea','#39483a'],
    ['J. T. TIMMS','photographs','#583b31'],['E. C. BINT','bread','#603129']]
  for(const [j,[name,trade,tint]] of shops.entries()){
    const x=-18.86+5.21*j
    street.shop({id:'shop-'+j,x,width:5.18,name,trade,tint,entry:j<2?-1:1,arched:true,shelves:1})
    if(j===1||j===2){
      peak(x,5.18,3.04,3)
      for(let k=-1;k<=1;k++)light(street,'arcade-'+j+'-'+k,x+1.39*k,5.35,1.04,2.37,1,'segmental',.51)
    }else{
      street.bay({id:'oriel-'+j,x,width:2.5,frontWidth:1.28,projection:.62,lights:2,
        y:5.29,height:2.27,joinery:'casement',brackets:true})
      for(const k of [-1,1]){
        light(street,'flank-'+j+'-'+k,x+k*1.77,5.29,.86,2.27,1)
        const u=x+k*1.09
        box(u,9.98,-.79,1.4,1.56,1.87,plaster)
        box(u,10.84,-.81,1.68,.15,2.33,tile,0,0,.17)
        f.window(u,10.02,.21,1.16,1.21,2)
      }
      f.stack(x,-4.2,12.49)
    }
    light(street,'residence-'+j,x,8.02,3.67,1.54,4)
    box(x+2.49,5.4,.06,.19,3.03,.32,brick)
    for(const y of [4.08,5.42,6.09,6.76])box(x+2.49,y,.09,.24,.13,.32,bath)
  }

  // The exchange steps rise to an enclosed vestibule.
  // Leave the arched head above the inscription open to the recessed wall.
  const crown=model.elevation('entrance',face(f,gate,.63),{width:5.94,top:12.66})
  crown.box(0,9.84,-3.35,5.94,5.64,6.38,brick)
  crown.cut=facade(crown,5.94,12.66,7.02,brick)
  box(gate,5.76,-2.82,4.24,2.52,.68,brick)
  box(gate,4.43,-1.45,4.24,.34,2.8,buff)
  for(const k of [-1,1]){
    wall(gate+k*2.545,-.19,.85,1.64,4.57,red)
    box(gate+k*2.545,5.78,-.94,.85,2.48,3.14,brick)
    for(let i=0;i<8;i++)box(gate+k*2.54,.24+i*.46,.53,.83,.43,.36,bath)
  }
  for(let i=0;i<5;i++)box(gate,.075+i*.15,.68-i*.33,4.17,.15,.34,bath)
  box(gate,.32,-1.97,4.17,.86,2.4,bath)
  const vestibule=model.elevation('vestibule',face(f,gate,-3.16),{width:4.24})
  street.part('recess',{kind:'entrance',x:gate,y:2.13,width:4.24,height:4.26,depth:3.16})
  vestibule.door({id:'exchange',width:2.95,sill:.75,height:2.76,paired:true,kind:'glazed',fanlight:'square',fanHeight:.76})
  box(gate,4.1,.42,4.35,1.03,.54,bath)
  for(const y of [3.6,4.6])box(gate,y,.5,4.55,.13,.62,buff)
  f.sign('CORN EXCHANGE',gate,4.11,.71,3.94,.62,bath,iron)
  // Use the same 28 angular intervals as the segmental fan in
  // windowShapes. Each bed joint is normal to the intrados.
  function archRing(p,x,spring,radius,rise,width,depth){
    const quad=mouldings(p),soffit=new T.Color('#74432f'),faceBrick=new T.Color(red)
    const stone=new T.Color(bath),archBrick=new T.Color('#903e2a')
    function edge(i){
      const t=i*Math.PI/28,u=Math.sin(t),v=Math.cos(t)
      const a=x+radius*u,b=spring+rise*v
      const n=Math.hypot(rise*u,radius*v)
      return (r,z)=>[a+r*rise*u/n,b+r*radius*v/n,z]
    }
    let left=edge(-14)
    for(let i=-14;i<14;i++){
      const right=edge(i+1),j=Math.floor(Math.abs(i+.5)/2)
      const tint=j%2?archBrick:stone,z=j===0?.122:.083
      const inner=depth?0:.035,outer=width+(j?0:.06)
      quad(tint,left(inner,z),right(inner,z),right(outer,z),left(outer,z))
      quad(soffit,left(inner,z),right(inner,z),right(inner,-depth),left(inner,-depth))
      quad(tint,left(outer,z),right(outer,z),right(outer,0),left(outer,0))
      if(depth){
        const a=left(0,0),b=right(0,0)
        quad(faceBrick,a,b,[b[0],7.02,0],[a[0],7.02,0])
      }
      if(i===-14||i===13){
        const jamb=i<0?left:right
        quad(tint,jamb(inner,z),jamb(outer,z),jamb(outer,0),jamb(inner,0))
      }
      if(i===-2||i===1){
        const end=i<0?left:right
        quad(stone,end(inner,z),end(outer,z),end(outer,0),end(inner,0))
      }
      left=right
    }
  }
  archRing(crown,0,4.61,2.12,2.12,.26,3.12)
  for(const k of [-1,1]){
    const u=gate+k*2.54
    box(u,.39,.52,.89,.91,.48,buff)
    box(u,.88,.55,.92,.13,.49,bath)
    box(u,3.49,.58,.95,.16,.56,bath)
    box(u,3.34,.55,.89,.14,.51,buff)
    box(gate+k*2.04,4.1,.706,.115,.93,.15,buff)
    for(let i=0;i<7;i++)box(gate+k*2.12,.26+i*.49,-1.23,.045,.47,3.06,bath)
  }
  for(const y of [3.74,4.47])box(gate,y,.71,4.11,.069,.12,buff)
  for(const y of [7.16,9.27,9.96,12.34,12.64])box(gate,y,-2.73,6.13,.16,6.9,bath)
  light(crown,'landing',0,8.2,3.69,1.63,3)
  for(const k of [-1,1]){
    for(const y of [5.06,6.1,8.17,10.81,11.63]){
      box(gate+k*2.61,y,.615,.69,.16,.14,bath)
      box(gate+k*2.96,y,.23,.11,.16,.83,bath)
    }
    box(gate+k*.69,11.14,.638,.14,2.2,.16,brick)
  }
  for(const i of [-1,0,1])light(crown,'belfry-'+i,i*1.38,11.14,.87,2.06,1,'segmental',.43)
  f.cyl(gate,15.34,-2.73,1.34,4.85,5.54,tile,4,0,0,Math.PI/4)
  for(const k of [-1,1])f.cyl(gate+k*.85,18.43,-2.73,.026,.13,.83,gold)

  function engine(p,x){
    const paint='#842e28'
    p.opening({id:'fan-'+x,kind:'segmental',x,y:3.02,width:4.47,height:.96,
      rise:.67,lights:4,bars:0,sill:false,trim:material('paint',paint)})
    archRing(p,x,2.83,2.235,.67,.19,0)
    // Two pairs share a central post under the full-width fanlight.
    for(const k of [-1,1])p.door({id:'appliance-'+x+'-'+k,x:x+k*1.166,width:2.14,
      sill:.045,height:2.396,paired:true,kind:'glazed',trim:paint,paint})
    p.box(x,2.54,.027,4.56,.105,.18,paint)
  }
  for(const y of [.54,1.83,4.48,6.16,7.42]){
    for(const x of [5.94,8.77,10.73,16.05,21.27]){
      if(y>4&&x===16.05)continue
      box(x,y,.046,x===16.05?.88:.34,.14,.127,bath)
    }
  }
  peak(8.13,4.96,2.69,3)
  light(street,'watch',7.31,1.94,2.08,2.33,2,'segmental',.41)
  street.door({id:'watch-door',x:9.62,width:1.15,height:2.54,paint:'#782a21',fanlight:'square',fanHeight:.55})
  for(const y of [5.42,8.09])light(street,'quarters-'+y,8.09,y,2.94,y<6?2.18:1.47,3)
  for(const x of [13.34,18.76]){
    engine(street,x)
    light(street,'brigade-'+x,x,5.46,3.67,2.31,4)
    light(street,'upper-'+x,x,8.17,1.34,1.67,1)
  }
  peak(16.05,6.22,3.22,0)
  street.bay({id:'brigade-oriel',x:16.05,width:2.13,frontWidth:1.08,projection:.72,
    tiers:[{y:5.48,height:2.25},{y:8.21,height:1.85}],courses:[6.97],lights:1,
    joinery:'casement',base:4.21})
  // Follow the three facets of the projecting windows. The lead rolls
  // and bell cast meet at the same mitres as the window frame.
  function hood(x,y,width,front,projection,profile,tint){
    const quad=mouldings(street),colour=new T.Color(tint)
    let last
    for(const [scale,h] of profile){
      const w=width*scale/2,u=front*scale/2,z=projection*scale
      const rim=[[x-w,y+h,0],[x-u,y+h,z],[x+u,y+h,z],[x+w,y+h,0]]
      if(last)for(let i=0;i<3;i++)quad(colour,last[i],last[i+1],rim[i+1],rim[i])
      last=rim
    }
  }
  for(const x of [-18.86,-3.23])hood(x,6.547,2.5,1.28,.62,
    [[1.07,0],[1.07,.06],[1,.09],[.91,.33],[.66,.51],[.35,.61],[0,.65]],'#777980')
  hood(16.05,9.257,2.13,1.08,.72,
    [[1.1,0],[1.1,.09],[1,.11],[.84,.38],[.89,.4],[.86,.46],[.62,.68],
      [.66,.7],[.64,.76],[.39,.94],[.42,.97],[.39,1.01],[0,1.15]],'#676970')
  hood(16.05,4.21,2.13,1.08,.72,
    [[1,0],[1.06,-.02],[1.06,-.081],[.91,-.116],[.77,-.19],[.71,-.24],[.42,-.36],[0,-.46]],buff)
  for(const k of [-1,1]){
    const u=16.05+k*2.77
    box(u,3.945,.139,4.69,.322,.21,brick)
    f.sign(k<0?'VOLUNTEER':'FIRE BRIGADE',u,3.943,.253,4.32,.304,red,bath)
  }
  for(const x of [-16.27,-5.83,10.65,21.17]){
    f.cyl(x,6.55,.261,.064,.064,5.42,iron,8)
    f.beam(x,3.84,.261,x,3.67,0,.116,iron)
    f.cyl(x,9.08,.261,.152,.081,.26,iron,8)
    for(const y of [4.38,6.97,8.81])box(x,y,.17,.164,.068,.34,iron)
  }
}

// Minn: the handle swings beside the case, clear of the spout and tub.
// Keep the draw side inside the yard and the lane open beyond the lever.
function yardPump(wall){
  const x=.74,z=1.05
  const p=placed(wall,x,z,0,groundLevel(wall,x,z))
  const oak='#584431',edge='#766049'
  p.obstacle(.13,.18,.79,.96)
  p.box(0,.79,0,.32,1.74,.31,oak)
  p.box(0,1.68,0,.39,.09,.38,edge)
  for(const y of [.22,1.28,1.54])p.box(0,y,0,.345,.048,.332,iron)
  const fittings=carving(p,{colour:iron,range:105})
  fittings.tube([[-.2,1.32,0],[.25,1.32,0]],.043,{caps:true})
  fittings.tube([[.24,1.32,0],[.44,1.1,0],[.55,.78,0],[.61,.64,0]],.026,{caps:true})
  fittings.oval(.24,1.32,0,.052,.052,.052)
  fittings.tube([[0,1,.12],[0,.95,.4],[0,.91,.45],[0,.82,.45]],.046,{steps:10})
  const ring=(y,r)=>Array.from({length:16},(_,i)=>[r*Math.cos(i*Math.PI/8),y,.46+r*Math.sin(i*Math.PI/8)])
  const tub=carving(p,{colour:edge,range:105})
  tub.skin([ring(-.05,.23),ring(.39,.28),ring(.39,.25),ring(.28,.238)],true,false)
  for(const y of [.07,.34])fittings.tube(ring(y,.24+y*.116),.016,{loop:true})
  fittings.skin([ring(.27,.24),ring(.29,.24)],true,false,true)
}

// OS 1900, 38–40 George Street Statement of Significance fig. 3. Register
// against the Fire Station and George Street, before the 1912 cinema and
// 1935 redevelopment. Keep the two modelled walks east of the works clear.
// Oxford History george_street/chapels.html and shops_1895.html (Kelly
// 1896/7): Harrison's Decorated nave, east chancel and SW bell turret.
// The small NW projection is interpreted as a vestry. Bay counts, stone,
// roof pitches and all rear openings inferred from the plan and style.
export function chapels(s){
  const stone=material('rubble','#bda989'),brick=material('brick','#975943')
  function range(f,id,w,d,h,r,wall,cover=slate,corner=0){
    const model=building(f,{id:'george/'+id,width:w,depth:d,eaves:h,wall,base:-1.15,
      period:1897,source:'38–40 George Street, Statement of Significance, fig. 3. Oxford History, George Street.'+
        (id==='society-return'?' Minn POX0102908 (1893), pump and yard wall, position inferred.':''),
      inferred:'Heights, roof form, materials and fenestration'})
    // The porch occupies the south-west corner under the nave roof.
    const inset=corner?2.7:0
    f.block(0,-(d+inset)/2,w,d-inset)
    f.box(0,(h-1.15)/2,-(d+inset)/2,w-.32,h+1.15,d-inset-.32,wall)
    if(corner){
      f.block(corner/2,-inset/2,w-corner,inset)
      f.box(corner/2,(h-1.15)/2,-inset/2-.16,w-corner-.32,h+1.15,inset,wall)
    }
    if(r)pitch(f,0,h,-d/2,w,d,r,cover,wall)
    function plane(name,p,width){
      return model.elevation(name,p,{width,skin:true})
    }
    // Return skins stop inside both long walls.
    return {
      south:plane('street',face(f,corner/2,0),w-corner),north:plane('market',face(f,0,-d,Math.PI),w),
      west:plane('west',face(f,-w/2,-(d+inset)/2,-Math.PI/2),d-inset-.32),
      east:plane('east',face(f,w/2,-d/2,Math.PI/2),d-.32)
    }
  }
  function light(p,x,y,width,height,lights=3){
    // Simple forked heads on the small paired openings. Keep the
    // cusped lights and roundels for the large traceried windows.
    p.opening({id:'light-'+x,kind:lights===1?'pointed':'tracery',pattern:lights===2?'y':'geometric',
      x,y,width,height,lights,rise:width*.69,rows:lights<=2?4:8,bars:lights<=2?1:2})
  }
  function buttress(p,x){
    p.block(x,.29,.71,.58)
    for(const [base,top,d] of [[-.96,1.2,.66],[1.2,4.46,.51],[4.46,7.61,.36]]){
      p.box(x,(base+top)/2,d/2,.61,top-base,d,stone)
      p.box(x,top,d/2,.72,.21,d+.09,bath,0,0,.24)
    }
  }
  const f=plot(s,39,58.6,1.73),w=f.w
  const nave=range(f,'st-george',w,15,8.76,5.4,stone,slate,3.74)
  for(const p of [nave.north,nave.south]){
    p.box(0,8.61,.035,p.w+.09,.25,.34,bath)
    p.box(0,1.13,.03,p.w,.19,.23,buff)
    for(let i=0;i<=5;i++){
      const x=(i/5-.5)*(w-.72)-(p===nave.south?1.87:0)
      if(p===nave.south&&!i)continue
      if(p===nave.north&&i===5)continue
      buttress(p,x)
      if(i===5)continue
      if(p===nave.north&&i===4)light(p,x+(w-.72)/10,6.51,1.48,2.26,2)
      else light(p,x+(w-.72)/10,4.81,2.23,5.32)
    }
  }
  light(nave.west,1.35,5.06,4.28,6.6,4)
  for(const k of [-1,1])buttress(nave.west,k*3.31+1.35)
  const choir=range(face(f,w/2+2.68,-2.22),'st-george-chancel',5.36,10.56,7.77,4.19,stone)
  light(choir.east,0,4.53,3.91,5.84,4)
  for(const k of [-1,1])buttress(choir.east,k*4.16)
  for(const p of [choir.north,choir.south])light(p,0,4.28,1.91,4.61,2)
  const vestry=range(face(f,-w/2+1.94,-15),'st-george-vestry',3.88,3.15,3.85,1.24,stone)
  light(vestry.north,0,2.08,1.57,2.24,2)
  light(vestry.west,0,2.41,.79,1.62,1)
  vestry.east.door({id:'vestry',width:1.08,height:2.21,sill:.39})
  const t=face(f,-w/2+1.87,1.04)
  const tower=range(t,'st-george-turret',3.74,3.74,12.9,0,stone)
  for(const p of Object.values(tower))light(p,0,11.21,1.48,2.26,2)
  for(const y of [3.81,8.44,9.72,12.85])t.box(0,y,-1.87,4.02,.22,4.02,bath)
  tower.south.door({id:'porch',width:1.92,height:2.72,paired:true})
  t.cyl(0,15.55,-1.87,.1,2.54,5.35,slate,8)
  t.box(0,18.64,-1.87,.09,1.13,.09,iron)
  t.box(0,18.82,-1.87,.76,.09,.09,iron)
  // Low coping along the street, broken at the porch.
  const length=w+1.18
  f.block(2.88,1.36,length,.35)
  f.box(2.88,-.21,1.36,length,1.64,.35,stone)
  f.box(2.88,.63,1.36,length,.16,.43,bath)
  f.box(2.88,1.43,1.36,length,.062,.064,iron)
  for(let i=0;i<=84;i++)f.box(2.88+length*(i/84-.5),1.13,1.36,.036,1,.036,iron)

  // Former coach factory (Statement of Significance, historical background).
  // Leave an open loading court beside the long return. Occupier uncertain.
  const a=plot(s,66.35,80.32,.61)
  const works=range(a,'coach-works',a.w,9.4,6.78,2.38,brick)
  const loft=range(face(a,2.56,-9.4),'coach-loft',6.62,12.19,5.69,2.14,brick,tile)
  function casement(p,x,y,width,height){
    p.opening({id:'casement-'+x+'-'+y,kind:'segmental',x,y,width,height,lights:3,bars:2,rise:.24})
  }
  for(const p of [works.south,works.north]){
    for(const x of [-4.68,0,4.68]){
      if(p===works.north&&x<3.4)continue
      casement(p,x,5.02,2.37,2.01)
      if(x===0)p.door({id:'carriage',width:3.38,height:3.24,paired:true})
      else casement(p,x,1.96,2.72,2.23)
    }
    p.box(0,6.67,.06,a.w,.17,.26,iron)
  }
  for(const p of [works.east,works.west,loft.west,loft.east]){
    const high=p===works.east||p===works.west
    for(const x of high?[-2.27,1.82]:[-4,0,4]){
      casement(p,x,high?5.02:4.18,1.95,1.74)
      if(x===0)p.door({id:'yard',width:2.56,height:2.61,paired:true})
      else casement(p,x,1.77,1.76,1.63)
    }
  }
  const back=loft.north
  back.door({id:'loading',width:2.73,height:2.62,paired:true,sill:.44})
  back.door({id:'loft',width:1.83,height:2.12,paired:true,sill:3.29})
  for(const x of [-2.19,2.19])casement(back,x,4.29,1.42,1.61)
  back.box(0,5.65,.72,.18,.24,1.65,iron)
  back.beam(0,5.67,.19,0,5.05,1.36,.063,iron)
  back.box(0,5.05,1.36,.11,1.23,.11,iron)

  // Yard behind the Girls’ Friendly Society. The school range further
  // north belongs to greenRanges. Keep its southern court open.
  const society=plot(s,91.3,98)
  // OS 1900 (Worcester Street fig. 10): hatching runs west from No. 36,
  // with a small open court towards the school. Kelly 1896/7 groups
  // Nos. 36–38. Infer the division and a separate side entrance.
  const wing=face(society,-society.w/2-2.42,0)
  const annex=range(wing,'society-west',4.84,11.7,8.43,2.24,material('brick',clay))
  annex.south.door({id:'entrance',x:-1.34,width:1.08,height:2.29,
    fanlight:'square',fanHeight:.58,paint:'#344355'})
  const sash=(p,x,y)=>p.opening({id:'sash-'+x+'-'+y,kind:'sash',x,y,width:1.16,height:1.63,lights:2,rows:4})
  for(const x of [-1.12,1.12]){
    for(const y of [4.36,6.92]){
      sash(annex.south,x,y)
      sash(annex.north,x,y)
    }
  }
  casement(annex.south,.77,1.82,2.33,2.06)
  annex.south.box(0,3.15,.073,4.84,.18,.33,bath)
  annex.south.box(0,8.36,.063,4.84,.16,.26,bath)
  for(const x of [-4.09,-1.17,2.76]){
    for(const y of [4.36,6.92])sash(annex.west,x,y)
    if(x===-1.17)annex.west.door({id:'side',x,width:1.09,height:2.28,sill:.28})
    else sash(annex.west,x,1.82)
  }
  annex.west.cyl(5.37,4.18,.13,.065,.065,8.43,iron,8)
  // Kelly 1896/7 puts St George’s Place (Bown’s Yard) west of 36–38.
  // Minn POX0102908, 1893: low stopped arch, small high light above
  // boarded door, pantiles and square pump case. The view has no fixed
  // street control. Assign the low wall to the west face provisionally.
  const washFrame=face(wing,-2.42,-13.83,-Math.PI/2)
  const wash=range(washFrame,'society-return',4.26,3.68,4.17,1.92,stone,tile)
  wash.east.door({id:'yard',x:-.94,width:.96,height:2.12,sill:.19,kind:'boarded'})
  sash(wash.east,.76,1.93)
  casement(wash.north,0,1.92,1.83,1.57)
  const yard=wash.south
  yard.door({id:'boarded',x:.98,width:1.02,height:1.86,kind:'boarded',paint:'#504536',trim:'#655c4c'})
  yard.box(.98,2.07,.025,1.48,.17,.23,'#847660')
  yard.opening({id:'loft',kind:'fixed',x:1.28,y:3.51,width:.44,height:.51,lights:1,rows:1})
  // The lower masonry seals the arch. Recess the infill behind the ring.
  yard.cut(-.9,.45,1.88,1.62)
  yard.box(-.9,.45,-.105,1.88,1.62,.08,material('rubble','#857964'))
  const {block}=stoneBed(yard,{scale:'coarse'})
  const head=archPath(-.9,.57,.94,.69,false)
  block([...head,[.04,1.34],[-1.84,1.34]],.006,.16,new T.Color('#bda989'))
  block([...head,...archPath(-.9,.57,1.07,.82,false).reverse()],.035,.12,new T.Color('#a69780'))
  stack(yard,-1.32,5.52,-1.09,1,stone)
  yard.box(0,4.11,.084,4.32,.098,.12,iron)
  yard.cyl(2.06,2,.104,.055,.061,4.22,iron,8)
  yardPump(yard)

  const rooms=range(face(society,1.33,-11.7),'society-yard',4.02,4.39,5.82,1.43,brick)
  rooms.north.door({id:'entry',x:.88,width:1.04,height:2.26,sill:.33})
  casement(rooms.north,-.89,1.72,1.38,1.55)
  for(const p of [rooms.north,rooms.west,rooms.east])casement(p,0,4.31,1.65,1.81)
  congregationalChapel(plot(s,109.6,118.67,.65))
}

// POX0097104, looking NW during demolition in 1935. The two tall lights
// sit *between* the door bays. The outer piers finish below the inner
// pair, leaving the eye of the gable clear. The neighbour conceals the
// first part of the long brick wall in 1897.
function congregationalChapel(g){
  const w=g.w,d=20,h=10.34,rise=2.93,base=-1.15
  const brick=material('brick','#925944'),dress=material('render','#cdc0a6')
  const model=building(g,{id:'george/congregational',period:1897,width:w,depth:d,eaves:h,base,
    wall:brick,roof:{rise,cover:slate},
    source:'Oxford Archaeology Worcester Street fig.10, OS 1900. Oxford History chapels.html, brick and 1885 reslating. POX0097104 (1935), front and east flank.',
    inferred:'Assume frontage predates 1911 repairs. Heights, render, glazing pattern, west and rear elevations inferred.'})
  g.block(0,-d/2,w,d)
  g.box(0,(h+base)/2,-d/2,w-2*facingDepth,h-base,d-2*facingDepth,brick)
  const roof=face(g,0,-d/2,Math.PI/2)
  pitch(roof,0,h,0,d,w,rise,slate,brick,[])
  function end(id,p,wall){
    gableFace(p,{width:w,base,eaves:h,rise,wall})
    return model.elevation(id,p,{top:h+rise,wall})
  }
  const f=end('street',face(g,0,0),dress)
  end('rear',face(g,0,-d,Math.PI),brick)
  function eye(x,y,r){
    const outer=roundel(x,y,r*.97),inner=roundel(x,y,r*.73)
    const trace=stoneTrace(mouldings(f)),stone=new T.Color(bath)
    const square=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+r*u,y+r*v])
    f.opening({id:'eye-'+x,x,y,width:2*r,height:2*r,kind:'fixed',lights:1,rows:1},()=>{
      trace.plane(new T.Color(dress.tint),0,square,[outer])
      trace.bevel(stone,outer,.14,outer,0)
      trace.plane(stone,.14,outer,[inner])
      trace.bevel(stone,inner,.14,inner,-.1)
      trace.plane(new T.Color(glass),-.1,inner)
      for(let j=0;j<3;j++)f.box(x,y,-.064,.045,1.45*r,.052,bath,0,j*Math.PI/3)
    })
  }
  eye(0,11.25,.66)
  for(const k of [-1,1]){
    const x=k*3.41
    historicDoor(f,{id:'door-'+k,x,width:1.32,height:3.12,rise:.88,paired:true,trim:bath,paint:'#45372e'})
    eye(x,6.53,.71)
    f.opening({id:'lancet-'+k,x:k*.93,y:5.79,width:1.47,height:5.44,kind:'pointed',rise:1.19,lights:2,bars:4,rows:12})
    hoodMould(f,{x:k*.93,spring:7.32,radius:.79,rise:1.25,pointed:true,drop:4.25,colour:bath})
    f.box(k*.93,2.93,.12,1.76,.19,.4,bath)
    for(const inner of [true,false]){
      const u=k*(inner?2.14:w/2-.23),top=inner?11.91:10.81
      f.box(u,top/2,.26,.56,top,.62,dress)
      for(const y of [.49,2.74,3.01,6.11,6.38,top-.41,top])
        f.box(u,y,.29,.73,.142,.76,bath)
      f.box(u,top+.16,.26,.68,.18,.72,bath)
      f.ball(u,top+.45,.26,.16,.21,.16,bath)
    }
    f.box(x,h-.11,.12,1.83,.27,.39,bath)
    f.beam(k*w/2,h+.06,.06,0,h+rise+.06,.06,.19,bath)
    const side=model.elevation(k<0?'west':'east',face(g,k*w/2,-d/2,k*Math.PI/2),{width:d-2*facingDepth,skin:true})
    for(const station of [11.64,15.07,18.48]){
      side.opening({id:'chapel-'+station,x:k*(station-d/2),y:5.93,width:1.64,height:5.34,
        kind:'pointed',rise:1.06,lights:2,bars:4,rows:11})
    }
    side.box(0,h-.08,.12,d,.16,.18,iron)
  }
  f.box(0,9.38,.14,4.31,.24,.41,bath)
  for(let j=-6;j<=6;j++)f.box(j*.289,9.11,.12,.13,.31,.24,bath)
}

// Drinkwater, 1886. The contemporary account gives a 50 × 54 ft auditorium,
// 33 ft stage, hexagonal entrance on the angle and a Victoria Place gallery door.
export function theatre(s){
  const f=plot(s,156.8,189.4),{box,wall,window,arch,sign,pediment}=f
  const ivory='#d4c6aa'
  const half=f.w/2
  wall(-2.6,-3.38,f.w-5.2,6.76,11.52,ivory,true)
  // Keep the auditorium between the two aisles. The stage abuts its
  // north wall and shares the George Street datum across the full depth.
  wall(3.45,-14.45,17.2,15.38,13.54,ivory)
  pitch(f,3.45,13.54,-14.45,17.2,15.38,3.38,slate,material('brick',ivory))
  const stage=face(f,4,-32.24,Math.PI)
  stage.w=15.36
  const {front:loading,ends}=streetRange({id:'red-lion/stage',period:1911,
    source:'OS 25-inch north inset. Oxford History, George Street, New Theatre (1885).',
    inferred:'Rear wall height, scenery doors, loft lights and backstage returns.',
    depth:10.1,eaves:15.43,wall:material('brick',clay),gableEnds:[-1,1],
    roof:{rise:2.24,cover:material('slate',slate)}},stage)
  for(const x of [-5,0,5]){
    loading.door({id:'dock-'+x,x,width:2.74,height:4.25,kind:'boarded',paired:true,paint:'#554236',trim:iron})
    loading.opening({id:'loft-'+x,x,y:8.7,width:1.56,height:3.5,kind:'segmental',lights:2,rows:6})
    loading.opening({id:'head-'+x,x,y:13.12,width:2.07,height:1.28,kind:'casement',lights:2,rows:3})
  }
  for(const y of [5.1,11.66,15.12])loading.course({y,height:.17,depth:.32,material:material('brick','#7d4636')})
  for(const side of [-1,1]){
    const end=ends[side]
    for(const x of [-2.93,0,2.93]){
      end.opening({id:'side-'+x,x,y:12.97,width:1.13,height:2.05,kind:'sash',lights:3,rows:4})
      brickHead(end,x,14,1.13)
    }
    end.box(0,15.89,.023,1.59,1.32,.085,iron)
    for(let i=-3;i<=3;i++)end.box(0,15.89+i*.174,.086,1.51,.083,.14,slate,0,0,.39)
    loading.cyl(side*7.44,7.64,.132,.077,.077,15.42,iron,8)
  }
  // The west return and Victoria Place egress flank the raised auditorium.
  for(const side of [-1,1]){
    const X=side*(half+.05)
    for(const y of [.64,4.17,9.04,11.52])box(X,y,-12.1,.32,.19,10.69,bath)
    for(const v of [-7.61,-10.49,-13.37,-16.25]){
      box(X,5.82,v,.38,11.24,.33,bath)
      if(v< -15)continue
      for(const y of [5.8,7.73]){
        box(X+.13*side,y,v-1.44,.17,1.68,1.55,bath)
        box(X+.24*side,y,v-1.44,.095,1.46,1.27,glass)
        box(X+.3*side,y,v-1.44,.064,1.48,.07,bath)
        box(X+.3*side,y+.16,v-1.44,.064,.069,1.28,bath)
      }
    }
    const inner=side<0?-5.15:12.05,mid=(inner+side*half)/2,width=half-Math.abs(inner)
    wall(mid,-12.1,width,10.68,11.52,ivory)
    box(mid,11.54,-12.1,width,.24,10.71,slate)
  }
  for(const v of [-7.95,-10.21,-12.47,-14.73]){
    box(12.11,12.46,v,.2,1.37,1.21,iron)
    for(let j=-3;j<=3;j++)box(12.25,12.46+j*.17,v,.16,.064,1.31,slate)
  }
  box(-2.65,11.62,-3.34,f.w-5.23,.21,6.85,slate)
  f.obstacle(-2.62,.215,f.w-5.12,.43,0)
  for(const y of [.45,4.07,9.02,10.92,11.58])box(-2.62,y,.14,f.w-5.12,.27,.58,bath)
  for(let i=0;i<6;i++){
    const a=-half+.5+i*(f.w-6.2)/5
    f.obstacle(a,.367,.93,.735,0)
    box(a,5.47,.29,.64,11.03,.58,bath)
    for(const y of [.68,4.18,8.72,10.63])box(a,y,.38,.93,.29,.71,bath)
    if(i===5)continue
    const u=a+(f.w-6.2)/10
    window(u,5.96,.06,2.63,2.72,3)
    arch(u,7.38,.22,2.71,1.13)
    box(u,1.55,.09,2.74,3.33,.24,'#413129')
    for(const k of [-1,1])window(u+k*.63,2,.25,.98,1.44,2)
  }
  sign('NEW THEATRE',-2.59,9.92,.52,14.51,1.21,bath,'#524131')
  pediment(-2.59,11.78,.04,15.4,2.35,ivory)
  // Entrance tower with paired doors on the chamfer and a lantern over the dome.
  const a=half-3.49
  // The rear two facets disappear into the foyer and east aisle. Carry
  // only the exposed perimeter down to the street, keeping the complete
  // hexagon for the lantern above their roofs.
  const ring=Array.from({length:6},(_,i)=>{
    const t=.21+i*Math.PI/3
    return [a+3.91*Math.sin(t),-3.38+3.91*Math.cos(t)]
  })
  const jamb=half-5.2,back=-6.76
  const [A,B,C,D,,F]=ring
  const start=[jamb,F[1]+(A[1]-F[1])*(jamb-F[0])/(A[0]-F[0])]
  const stop=[C[0]+(D[0]-C[0])*(back-C[1])/(D[1]-C[1]),back]
  const faces=[start,A,B,C,stop]
  f.footprintPolygon([...faces,[jamb,back]])
  f.obstacle(a,-3.38,5.53,5.53,.21)
  const surface=mouldings(f,3200),colour=new T.Color(ivory)
  for(let i=1;i<faces.length;i++){
    const [x,z]=faces[i-1],[X,Z]=faces[i]
    surface(colour,[x,-.5,z],[X,-.5,Z],[X,11.64,Z],[x,11.64,z])
  }
  f.cyl(a,12.25,-3.38,3.91,3.91,1.22,ivory,6,0,0,.21)
  for(const y of [4.25,10.66,12.37])f.cyl(a,y,-3.38,4.19,4.19,.32,bath,6,0,0,.21)
  f.cyl(a,13.39,-3.38,1.1,4.19,1.91,slate,6,0,0,.21)
  f.cyl(a,14.89,-3.38,.86,.86,1.17,iron,6)
  f.cyl(a,15.94,-3.38,.06,1.23,.99,slate,6)
  const phi=.21+Math.PI/6
  function facet(x,y,v,w,h,d,col){
    box(a+x*Math.cos(phi)+v*Math.sin(phi),y,-3.38-x*Math.sin(phi)+v*Math.cos(phi),w,h,d,col,phi)
  }
  facet(0,1.76,3.46,3.48,3.63,.21,'#532d22')
  for(const k of [-1,1]){
    facet(1.81*k,4.82,3.47,.31,10.22,.45,bath)
    facet(k*.77,2.27,3.6,1.21,1.93,.11,glass)
    facet(k*.77,6.63,3.52,1.18,3.17,.24,glass)
    for(const y of [1.29,2.7,3.27,5.02,6.14,7.22,8.25])facet(k*.77,y,3.68,1.29,.074,.085,bath)
    facet(k*.77,6.64,3.69,.062,3.23,.071,bath)
    facet(k*.77,2.25,3.69,.062,1.96,.071,bath)
    facet(k*.22,1.25,3.72,.065,.42,.09,gold)
    for(const y of [.36,.8])facet(k*.77,y,3.64,1.16,.36,.08,'#693925')
  }
  facet(0,3.94,4.26,4.32,.24,2.14,iron)
  f.sign('STALLS  •  DRESS CIRCLE',a+5.39*Math.sin(phi),3.84,-3.38+5.39*Math.cos(phi),4.16,.43,iron,gold,phi)
  box(half,1.62,-11.2,.34,3.48,2.68,'#473227')
  f.sign('GALLERY',half+.22,3.67,-11.2,3,.56,iron,gold,Math.PI/2)
  {
    const u=half-6.95
    box(u,1.76,.58,1.89,2.47,.13,'#593427')
    box(u,1.76,.7,1.68,2.21,.11,bath)
    sign('NEW THEATRE',u,2.47,.78,1.57,.28,bath,red)
    sign('OXFORD',u,2.09,.78,1.11,.32,bath,iron)
    sign('BOX OFFICE',u,1.56,.78,1.41,.32,bath,red)
    sign('STALLS & CIRCLE',u,1.12,.78,1.47,.18,bath,iron)
  }
}

export function georgeNorth(s){
  marketShops(s)
  row(s)
  brigade(s)
  chapels(s)
  theatreHouses()
  theatre(s)
  returns(s)
  dairy(s)
  stGeorgesHall(s)
}

// No. 22 before the widening at Gloucester Street. The paired gables
// are read as two deep roofs, the western shop taking the corner.
// Kelly 1896/7, Oxford History george_street/george_street_24_and_26.html
// (Grimsley vignette described in the account) and Minn POX0102929.
export function dairy(s){
  const f=plot(s,138,146.8),w=f.w,depth=10,eaves=6.13,wall=material('render',plaster)
  const model=building(f,{id:'george/22',period:1897,width:w,depth,eaves,wall,
    source:'Minn POX0102929 (1890–1900). Jackson’s Oxford Journal 6 Oct 1900 via Oxford History, 24 & 26 George Street.',
    inferred:'Pre-widening corner line, paired roof section, sign positions, shop joinery and court.'})
  f.block(0,-depth/2,w,depth)
  f.box(facingDepth/2,2.55,-depth/2,w-facingDepth,7.16,depth-2*facingDepth,wall)
  const street=model.elevation('front',f,{base:-1.03,skin:true})
  const yard=model.elevation('rear',face(f,0,-depth,Math.PI),{base:-1.03,skin:true})
  const lane=model.elevation('gloucester',face(f,-w/2,-depth/2,-Math.PI/2),{width:depth,base:-1.03,skin:true})
  const oak='#50392d',green='#29493b'
  for(const k of [-1,1]){
    const x=k*w/4,rise=k<0?2.53:2.34
    pitch(face(f,x,-depth/2,Math.PI/2),0,eaves,0,depth,w/2,rise,tile,wall,[])
    for(const p of [street,yard]){
      const plane=face(p,p===street?x:-x,0)
      gableFace(plane,{width:w/2,base:eaves,eaves,rise,wall})
      const attic=p.elevation('gable-'+k,plane,{width:w/2,base:eaves,top:eaves+rise})
      attic.opening({id:'garret',x:0,y:eaves+.86,width:1.04,height:1.03,kind:'casement',lights:2,rows:3})
      for(const hand of [-1,1])plane.beam(hand*w/4,eaves,.04,0,eaves+rise,.04,.124,oak)
    }
    street.bay({id:'chamber-'+k,x,width:2.46,projection:.43,lights:3,columns:2,
      y:4.73,height:1.57,rows:4,surround:oak,brackets:true})
    const door=k*.79
    street.door({id:'entry-'+k,x:door,width:1.01,height:2.19,paint:k<0?green:oak,fanlight:'square',fanHeight:.39})
    street.opening({id:'lower-'+k,x:k*2.83,y:1.84,width:2.19,height:1.91,kind:'fixed',lights:4,rows:4})
    yard.opening({id:'bedroom-'+k,x:-x,y:4.61,width:1.39,height:1.53,kind:'casement',lights:3,rows:4})
    yard.door({id:'yard-'+k,x:-k*.93,width:.95,height:2.05,kind:'boarded',paint:oak})
    yard.opening({id:'scullery-'+k,x:-k*2.86,y:1.63,width:1.24,height:1.28,kind:'casement',lights:2,rows:3})
  }
  for(const x of [-3.4,.29,3.36]){
    lane.opening({id:'upper-'+x,x,y:4.65,width:1.32,height:1.59,kind:'casement',lights:2})
    if(x===.29)lane.door({id:'delivery',x,width:1.43,height:2.31,paired:true,kind:'boarded',paint:green})
    else lane.opening({id:'lower-'+x,x,y:1.76,width:1.56,height:1.54,kind:'fixed',lights:3})
  }
  lane.cyl(-4.74,3,.11,.067,.067,6.18,iron,8)
  lane.cyl(0,6.07,.11,.084,.084,depth,iron,8,Math.PI/2)
  street.box(-w/4,3.36,.115,w/2,.59,.26,green)
  street.sign('VICTORIA DAIRY',-w/4,3.36,.257,w/2-.21,.48,green,bath)
  // The hanging boards are seen edge-on from across the road.
  for(const [x,name] of [[-4.07,'PEARS'],[-.26,'BEECHAM’S PILLS']]){
    street.beam(x,4.37,0,x,3.78,1.29,.048,iron)
    street.box(x,3.78,.75,.072,.077,1.52,iron)
    for(const z of [.41,1.32])street.cyl(x,3.67,z,.021,.021,.25,iron,6)
    street.box(x,3.23,.87,.085,.64,1.16,oak)
    for(const k of [-1,1])street.sign(name,x+k*.05,3.23,.87,1.08,.53,bath,iron,k*Math.PI/2)
  }
  f.stack(-w/4,-5.3,8.39)
}

// F. W. Albury, 1891. Oxford History george_street/ymca.html, May 2009
// elevation and carved panels, with the account of the oriel, turret
// and three tenancies under one hall. Kelly 1896/7 via shops_1895.html.
// The 1917 and 1966 fires and rebuilding make the top storey, corona
// and roof profile conjectural. EA DSM puts the surviving cornice at
// about 13 m. Earth oblique from the south, heading 340, over Victoria Ct.
export function stGeorgesHall(s){
  const west=plot(s,196,205.5),east=plot(s,233.6,237.8)
  const granite='#655b55',cream='#e2d4b9',oak='#52362c'
  // The surveyed shop line includes the plate cases. Set their backing
  // inside that line along both party walls. Keep the service court open.
  const caseDepth=.64
  const {front:f,rear}=mitredRange({id:'george/10',period:1897,
    from:west.point(west.w/2,-caseDepth),to:east.point(-east.w/2,-caseDepth),
    leftBoundary:west.point(west.w/2,-15),rightBoundary:east.point(-east.w/2,-12),
    depth:12.53-caseDepth,eaves:15.5,wall:material('brick',red),roof:{rise:3.42,cover:slate},
    source:'Oxford History george_street/ymca.html, 2009 elevation and detail. Kelly 1896/7.',
    inferred:'Shop fit, upper storey, corona, roof, rear depth and yard windows.'})
  const {w,box,cyl,beam,sign}=f
  const left=-w/2,right=w/2,entry=-4.6
  for(const [a,b,no,name,trade,tint] of [
    [left,entry-1.6,12,'TAPHOUSE & CO.  •  WORKS OF ART','prints','#593129'],
    [entry+1.6,5.63,8,'W. CHENNELL  •  CYCLES','cycles','#253e4c'],
    [5.63,right,6,'J. W. HUNT  •  LEATHER MERCHANT','trunks','#384333']
  ]){
    const x=(a+b)/2
    f.shop({id:'shop-'+no,x,width:b-a-.33,name,trade,tint,lights:no===8?1:undefined})
    if(no===8){
      // Chennell's stock is inferred. Keep the wheel rims above the sill.
      repeatRelief(f,[{x:x-2.41},{x:x+2.41}],bicycle)
      for(const u of [x-2.41,x+2.41])box(u,.718,.372,2.12,.15,.38,oak)
    }
  }
  for(const x of [left+.17,entry-1.6,entry+1.6,5.63,right-.17]){
    box(x,1.72,.42,.38,3.51,.89,granite)
    for(const [y,width] of [[.29,.48],[.57,.53],[2.86,.46],[3.05,.51],[3.27,.58]])
      box(x,y,.49,width,y<.4?.61:.17,.94,granite)
  }
  f.door({id:'hall-entry',x:entry,width:2.32,height:2.22,paired:true,kind:'glazed',
    fanlight:'festoon',fanHeight:.86,paint:oak,trim:bath})
  box(entry,3.51,.17,3.14,.35,.78,bath)
  sign('ST GEORGE’S HALL',entry,3.51,.57,3.14,.32,bath,iron)
  for(const y of [3.85,7.29,8.86,12.62,13.08,15.48,15.82])
    box(0,y,.16,w,y===13.08?.54:.21,.79,bath)
  for(const x of [left+.37,-8.93,5.65,right-.37]){
    box(x,8.16,.18,.53,8.64,.62,bath)
    for(const k of [-1,0,1])box(x+k*.125,8.05,.503,.038,7.94,.054,buff)
    for(const y of [3.99,4.25,12.06,12.31])box(x,y,.21,.74,.17,.77,cream)
  }
  const tiers=[{y:5.55,height:2.94},{y:8.08,height:1.17},{y:10.74,height:2.89},{y:14.38,height:1.57}]
  const stone=material('ashlar',cream)
  for(const x of [-11.82,-7.89,-.47,3.17,8.1,12]){
    for(const {y,height} of tiers){
      const width=x===-7.89?1.18:2.44
      f.opening({id:'hall-'+x+'-'+y,x,y,width,height,kind:'square',lights:x===-7.89?1:2,
        rows:Math.round(height/.47),bars:1,trim:stone})
      for(const k of [-1,1])box(x+k*(width/2+.079),y,.048,.154,height+.28,.28,bath)
    }
  }
  for(const x of [-11.6,-7.8,-3.9,0,3.9,7.8,11.6]){
    for(const y of [5.55,10.74,14.38])rear.opening({id:'yard-'+x+'-'+y,x,y,width:1.74,
      height:y===14.38?1.49:2.83,kind:'sash',lights:3,rows:y===14.38?4:6})
    if(x===0)rear.door({id:'service',width:1.72,height:2.63,paired:true,paint:oak})
    else rear.opening({id:'shop-back-'+x,x,y:1.96,width:1.36,height:1.68,kind:'sash',lights:2})
  }
  for(const x of [-13.29,1.94,13.3])rear.cyl(x,7.61,.14,.079,.079,15.52,iron,8)
  for(const [y,h,text] of [[5.55,2.94,'1891'],[8.08,1.17,'YMCA'],[10.74,2.89,'']]){
    box(10.05,y,.13,.84,h+.31,.41,bath)
    box(10.05,y,.35,.62,h-.14,.06,granite)
    for(const k of [-1,1]){
      box(10.05,y+k*(h/2-.24),.4,.213,.213,.076,cream,0,Math.PI/4)
      box(10.05+k*.257,y,.4,.045,h-.14,.079,cream)
    }
    if(text)sign(text,10.05,y,.42,.51,.31,granite,cream)
  }
  f.bay({id:'oriel',x:entry,width:4.92,frontWidth:2.69,projection:1.17,lights:3,columns:1,
    returnLights:1,returnColumns:2,rows:4,surround:stone,trim:oak,base:3.73,top:15.67,
    courses:[3.85,7.29,8.86,12.62,13.15,15.67],tiers})
  cyl(entry,18.29,-.83,.17,3.74,5.22,slate,4,0,0,Math.PI/4)
  for(const k of [-1,1])beam(entry+k*2.63,15.69,1.8,entry,20.97,-.83,.094,iron)
  cyl(entry,22.32,-.83,.039,.074,3.52,iron)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=Math.sin(a),z=Math.cos(a)
    beam(entry+.08*x,20.7,-.83+.08*z,entry+.59*x,21.54,-.83+.59*z,.053,iron)
    cyl(entry+.59*x,21.64,-.83+.59*z,.014,.075,.29,gold)
    box(entry+.46*x,21.33,-.83+.46*z,.41,.069,.072,iron,a)
  }
  cyl(entry,24.14,-.83,.085,.12,.17,gold)
}

// Victoria Place bends behind the hall. Respect the skew back wall
// of the Magdalen Street shops at the eastern end of the yard.
export function returns(){
  for(const [id,from,to,depth,eaves,n,col] of [
    ['victoria-place',[187.6,81.62],[190.16,92.24],8.74,7.91,3,clay],
    ['victoria-yard',[199.32,90.87],[221.2,84.94],7.2,7.98,6,red],
    ['east-store',[221.2,84.94],[228.9,82.48],5.2,7.63,2,clay]
  ]){
    const rise=depth*.24
    const {front:f,rear,ends}=mitredRange({id:'george/'+id,period:1897,from,to,depth,eaves,
      previous:n===2?[199.32,90.87]:undefined,next:n===6?[228.9,82.48]:undefined,
      wall:material('brick',col),roof:{rise,cover:n===3?slate:tile},
      source:'OS 25-inch north inset. Bellamy POX0102983 (1899), Gloucester Street, local brick and sash analogue.',
      inferred:'Yard uses, return depths, subdivisions, roofing and fenestration.'})
    const oak='#503e30'
    function sash(p,x,y){
      p.opening({id:'sash-'+x+'-'+y,x,y,width:1.25,height:1.51,kind:'sash',lights:3,rows:4})
      brickHead(p,x,y+.755,1.25)
    }
    for(let j=0;j<n;j++){
      const x=f.w*((j+.5)/n-.5)
      sash(f,x,eaves-1.64)
      if(j===0||j===4)f.door({id:'entry-'+j,x,width:j?1.08:1.84,height:j?2.24:2.73,
        paint:oak,kind:'boarded',paired:!j})
      else sash(f,x,1.76)
      const u=rear.w*((j+.5)/n-.5)
      sash(rear,u,eaves-1.84)
      if(n===6&&j===2)rear.door({id:'rear',x:u,width:1.13,height:2.13,kind:'boarded',paint:oak})
      else if(n!==2)sash(rear,u,1.71)
    }
    for(const g of [f,rear]){
      for(const k of [-1,1])g.cyl(k*(g.w/2-.17),eaves/2,.13,.065,.071,eaves,iron,8)
      g.cyl(0,eaves-.07,.13,.083,.083,g.w,iron,8,Math.PI/2)
    }
    if(n===3){
      const g=ends[1]
      g.door({id:'yard',x:-2.16,width:1.27,height:2.28,paint:oak})
      for(const x of [-2.16,1.94])sash(g,x,6.15)
      sash(g,1.94,1.76)
      sash(ends[-1],0,6.15)
    }
    stack(f,f.w*.32,eaves+rise-.17,-depth/2,2,material('brick',red))
  }
}
