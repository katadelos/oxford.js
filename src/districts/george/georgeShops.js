import {frontage,light,lobby,ledge,fillet,cornice,ridge,gutter,back,dress,old,putty,grey,architrave,pier,iron} from '../../union/streetFabric.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {face,brickHead,gradedSill,arch,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {hoist} from './georgeMews.js'
import {spray} from '../../architecture/beddingPlants.js'
import {streetDormer} from '../../architecture/roofs/streetDormer.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {bottle} from '../../architecture/shopVessels.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {jointedArch} from '../../architecture/masonry/jointedStone.js'
import {shelfFittings} from '../../architecture/shopJoinery.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {parcel,gravel} from '../../landscape/cover.js'

const source='Kelly 1896/7 via Oxford History, george_street/shops_1895.html. OS 25 inch, SP 51000 06500.'
const inferred='Subdivisions, depth, finishes, signs and yard doors. Shop fittings and displays interpret the trades, not recorded lettering.'
const brass=material('brass','#bf9f5f'),gold='#cfb074',dark='#352721'
const paint=material('paint','#482824'),pale='#e7d5b3'

// Drinkwater's 1894 Grapes. POX0102901 (1971) shows the masonry over
// the three timber arches, the eight short dado panels and an entrance
// inside the last light. Recover the building behind the later signbox.
// The lettering, glass treatment and colour of the wood are conjecture.
function grapes(f,h,rise){
  const w=f.w,b=w/2-.544,door=1.248,a=(2*b-door)/2,x=b-door/2
  const foot=gradedSill(f,x,door,.092)
  f.aperture({part:'public-bar',x:0,width:b*2,base:-.52,top:3.506})
  f.box(0,1.487,-.506,b*2,4.034,.158,paint)
  f.box(0,foot-.197,-.157,b*2,.394,.612,old)
  // The middle mullion carries the join of the two arches above,
  // but the eight panels below follow the entire width of both lights.
  for(let i=0;i<8;i++){
    const u=-b+(i+.5)*a/4
    f.box(u,.605,-.102,a/4-.01,1.011,.141,paint)
    for(const [z,d,m] of [[-.031,.067,putty],[.008,.109,paint]]){
      f.box(u,.609,z,a/4-d,.887-d,.032,m)
    }
  }
  for(const [y,H] of [[.211,.115],[1.123,.078],[2.586,.119]])
    f.box(-door/2,y,-.027,2*a,H,.187,paint)
  ledge(f,-door/2,1.052,2*a,fillet,.036,paint,.056)
  const fog=material('paint','#76847e'),acid=material('paint','#b1baaa')
  const panes=face(f,0,.11)
  for(const [j,u,d] of [[0,-b+a/2,a],[1,-b+1.5*a,a],[2,x,door]]){
    const z=j===2?-.268:-.059
    const span=d-.119
    if(j===2){
      historicDoor(face(f,u,z-.073),{id:'bar-leaf',width:d-.08,sill:foot,height:2.573-foot,
        kind:'panelled',head:'square',paint,trim:putty,columns:1,rows:[.422,.578]})
      f.box(u,1.817,z+.041,.654,.936,.026,fog)
      f.box(u-.452,1.08,z+.099,.062,.245,.093,brass)
    }else{
      // Opaque below the rail, clear above. The narrow etched
      // border is conjectural. Keep the same spacing at the corners.
      clearPane(panes,u,1.87,span,1.384)
      f.box(u,1.662,z,span-.014,.956,.021,fog)
      for(const s of [.061,.087]){
        for(const k of sides){
          f.box(u,1.662+k*(.478-s),z+.012,span-2*s,.008,.005,acid)
          f.box(u+k*(span/2-s),1.662,z+.012,.008,.956-2*s,.005,acid)
        }
      }
      f.box(u,2.117,-.221,span,.046,.354,paint)
      for(let i=-3;i<=3;i++)bottle(f,u+.144*i,2.14,-.23,i+3,j?'wine':'beer',.901)
      f.box(u,2.149,-.066,span,.021,.019,brass)
    }
    f.box(u,2.586,z,d,.112,.144,paint)
    f.box(u,2.911,-.162,d,.587,.075,material('paint','#50453a'))
    for(const k of sides)f.box(u+k*span/2,1.377,-.046,.116,2.582,.219,paint)
    arch(f,u,2.609,span/2,.537,.014,.113,paint)
    for(let l=-2;l<=2;l++){
      const dy=.514*Math.sqrt(1-(l/3)**2)
      f.box(u+l*span/6,2.613+dy/2,-.051,.022,dy,.124,brass)
    }
  }
  for(const k of sides){
    pier(f,k*(b+.183),-.087,3.824,.363,.23,old)
    f.box(k*(b+.305),5.656,.042,.171,4.048,.143,dress)
    for(const y of [4.146,7.585])ledge(f,k*(b+.24),y,.41,fillet,.109,old,.09)
  }
  arch(f,0,2.615,b+.047,.731,.145,.214,dress)
  arch(f,0,2.615,b-.065,.627,.142,.054,old)
  f.box(0,3.733,.087,w-.315,.643,.328,old)
  ledge(f,0,3.462,w-.421,fillet,.236,dress,.166)
  f.sign('THE GRAPES',0,3.798,.258,w-.934,.432,'#bdab8c',dark)
  ledge(f,0,4.023,w-.193,cornice,.174,dress,.147)
  const span=.902
  for(let j=-1;j<=1;j++){
    for(const [row,y,H] of [[0,5.204,1.593],[1,6.643,1.019]])
      light(f,'bar-room-'+row+'-'+j,j*span,y,.772,H,1,'casement',1,paint)
  }
  for(const i of [-1.5,-.5,.5,1.5])f.box(i*span,5.787,.06,.114,2.926,.208,dress)
  f.box(0,6.07,.064,2.89,.133,.226,dress)
  architrave(f,0,5.787,2.864,2.938)
  ledge(f,0,7.306,3.47,cornice,.046,dress,.106)
  f.gable(0,7.598,.036,.201,.836,3.462,dress,pi/2)
  for(const [y,r,wid,z,col] of [[7.576,.971,1.868,.127,old],[7.493,.873,1.583,.134,dress]]){
    for(const k of sides)f.box(k*wid/2,y+r/2,z,Math.hypot(wid,r)+.042,.119,.233,col,0,-k*Math.atan2(r,wid))
  }
  f.cyl(0,h+rise+.162,.017,.064,.123,.424,dress,8)
}

function rake(f,h,rise){
  const a=f.w/2,angle=Math.atan2(rise,a)
  for(const k of sides){
    for(const [dy,z,t,d] of [[.027,.027,.183,.368],[-.104,.047,.071,.258]])
      f.box(k*a/2,h+rise/2+dy,z,Math.hypot(a,rise)+.092,t,d,dress,0,-k*angle)
    ledge(f,k*(a-.127),h-.164,.391,fillet,.08,old,.114)
  }
}

// POX0102886, June 1910. Between the taller blocks the low white shop
// and the two-axis brick range have markedly different roof lines. The
// comb of ironwork stands proud of the cornice. Identifying the first
// two plots with the trades at 1 and 3 before redevelopment is tentative.
function crest(f){
  const n=Math.floor((f.w-.262)/.227),w=f.w-.262
  for(const y of [3.764,3.938])f.box(0,y,.322,w,.028,.046,iron)
  for(let i=0;i<=n;i++){
    const x=w*(i/n-.5),main=i%5===0||i===n,r=main?.023:.012,t=main?4.128:4.014
    f.cyl(x,(3.715+t)/2,.322,r,r,t-3.715,iron,8)
    f.cyl(x,t,.322,.002,r*2,.091,iron,6)
    if(main)f.cyl(x,3.965,.322,.037,.037,.029,brass,8)
    if(i<n)arch(f,x+w/(2*n),3.789,w/(2*n),.118,.322,.018,iron)
  }
}

function florist(f){
  const shelf=shelfFittings(f,true)
  shelf(-.797,2.867,.653,false)
  shelf(-.797,2.867,1.337,true)
  for(let i=0;i<6;i++){
    const x=-1.825+i*.413
    for(const j of [0,1]){
      const y=.6755+j*.684
      f.cyl(x,y+.097,.361,.117,.084,.194,j?old:'#92543c',10)
      f.cyl(x,y+.181,.361,.124,.124,.033,j?old:'#a26b50',10)
      for(let k=0;k<3;k++)
        spray(f,x+(k-1)*.058,y+.158,.318+k*.036,3*i+k+j,
          ['#cd6652','#e8d8b1','#cd9992','#dec472'][(i+j)%4],!!j)
    }
  }
}

function office(f,name,tint){
  lobby(f,-1.532,1.232,2.38,{setback:.597,round:true,fan:.726,paint:tint,paired:true})
  for(const k of sides)pier(f,-1.532+k*.923,-.08,3.453,.257,.189)
  light(f,'office',1.067,1.964,2.303,1.984,3,'sash',4,putty,{blind:.385})
  architrave(f,1.067,1.964,2.303,1.984,true)
  f.sign(name,0,3.636,.162,f.w-.197,.486,tint,pale)
  ledge(f,0,3.883,f.w,fillet,.177,dress,.152)
  for(const [i,title] of ['OXFORD INDUSTRIAL','& PROVIDENT LAND','& BUILDING SOCIETY'].entries())
    f.sign(title,1.064,.689-i*.113,.068,1.071,.113,'#af8c57',dark)
}

// Huggins's boarded carriage doors and smaller side entrance. The wheel
// is a sample set against the intervening pier, outside the sweep of the
// leaves. Build an open felloe and shrunk tyre around the same spokes.
function coach(f,name,tint){
  historicDoor(f,{id:'carriage-doors',x:-1.331,width:3.433,sill:.064,height:3.423,paired:true,
    kind:'boarded',head:'segmental',rise:.443,boards:10,paint:tint,trim:old,z:-.272})
  lobby(f,2.465,.992,2.244,{fan:.482,paint:tint,setback:.468})
  ledge(f,0,3.638,f.w,fillet,.079)
  f.sign(name,0,3.971,.134,f.w-.078,.437,tint,gold)
  ledge(f,0,4.207,f.w,fillet,.164,old,.133)
  const x=1.126,y=1.925
  for(const k of sides){
    arch(f,x,y,.568,k*.568,.126,.079,'#7d4a32')
    arch(f,x,y,.615,k*.615,.126,.023,iron)
  }
  for(let i=0;i<12;i++){
    const a=i*pi/6
    f.beam(x,y,.185,x+.557*Math.cos(a),y+.557*Math.sin(a),.126,.046,'#84553c')
  }
  for(const [z,r,d,c] of [[.12,.127,.237,iron],[.196,.094,.103,'#835439'],[.263,.043,.045,brass]])
    f.cyl(x,y,z,r,r,d,c,12,0,pi/2)
}

const cases={
  1:{entry:-1,lights:3,style:'paint',return:'square'},
  3:{entry:1,lights:3,style:'oak',arched:true,return:'splay'},
  5:{entry:0,style:'paint',return:'bow',displayTrades:['bread','confectioner'],lodging:true},
  9:{entry:-1,lights:2,style:'iron',return:'splay'},
  11:{entry:-1,lights:2,style:'paint',return:'square'},
  13:{entry:1,lights:2,style:'oak',arched:true},
  15:{entry:1,lights:1,shelves:0,awning:'striped',awningTint:'#6d7651'},
  17:{entry:-1,lights:1,return:'bow',style:'iron'},
  19:{entry:1,lights:2,style:'oak',return:'square'},
  25:{entry:0,lights:1,style:'oak',return:'splay'},
  27:{entry:1,lights:1,style:'paint',return:'square'},
  29:{entry:-1,lights:2,style:'oak',return:'bow'}
}

function rooms(f,no,h,n,upper){
  for(let j=0;j<upper.length;j++){
    const y=upper[j]
    if(!j&&no===17){
      f.bay({id:'bow',width:3.497,frontWidth:2.286,projection:.641,lights:3,
        columns:1,y,height:1.918,surround:old,trim:putty,brackets:true})
      continue
    }
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5),id='chamber-'+j+'-'+i
      const w=Math.min(f.w/n-.716,j?1.287:1.419),H=j?1.479:1.826
      // The pale range next to the Grapes in POX0102901 has three
      // narrow round heads and two gabled dormers, no second floor.
      if(no===5){
        f.opening({id,x,y:5.387,width:1.394,height:2.338,kind:'fan',lights:2,rows:3})
        arch(f,x,5.859,.782,.782,.066,.151,dress)
        for(const k of sides)f.box(x+k*.782,5.024,.069,.151,1.67,.146,dress)
        ledge(f,x,4.077,1.966,fillet,.022,old,.048)
      }else if(no===9||no===19||no===23){
        const span=no===9?3.832:w+.188
        f.opening({id,x,y,width:span,height:H,kind:'segmental',rise:no===9?.516:.232,
          lights:no===9?3:2,rows:3,trim:putty})
        ledge(f,x,y-H/2-.124,span+.243,fillet)
        if(no===9)jointedArch(face(f,x,.065),{width:span+.052,base:y-H/2,
          spring:y+H/2-.516,rise:.516,depth:.185,band:.174,count:17,rows:4,key:false})
        else arch(f,x,y+H/2-.232,span/2+.046,.291,.034,.109,old)
      }else{
        light(f,id,x,y,w,H,no===3||no===21?3:2,'sash',no===27?2:4,putty,
          {blind:no===3&&i===0?.492:(no+i+j)%5===0?.266:0,drape:no===17?'#b48778':null})
        if([11,15,21,27].includes(no))architrave(f,x,y,w,H,no===21)
        else brickHead(f,x,y+H/2,w)
      }
    }
  }
  if(no===3){
    crest(f)
    // The little outstretched blind is on the sash, not the fascia.
    shopBlind(f,{id:'chamber-blind',x:-f.w*.25,width:1.608,
      head:[5.484,.069],rail:[4.587,.533],pivot:[4.518,.022],drop:.136})
  }
  if(no===5||no===9||no===21){
    ledge(f,0,h-.353,f.w,cornice,.015)
    f.box(0,h+.281,0,f.w,.633,.354,no===9?old:dress)
    ledge(f,0,h+.562,f.w,fillet,.123,old,.144)
    for(let j=.184;j<f.w;j+=.397)f.box(j-f.w/2,h-.417,.091,.151,.192,.208,dress)
  }
}

// The two loft doors on each workshop use a common hoist.
// Leave the upper frame clear of the jib and its iron strap.
function loading(f,h,upper){
  historicDoor(f,{id:'stores',x:0,width:2.492,sill:.07,height:2.784,paired:true,
    kind:'boarded',head:'segmental',rise:.347,boards:8,paint:dark,trim:old,z:-.164})
  for(const [j,y] of upper.entries()){
    historicDoor(f,{id:'loft-'+j,width:1.694,sill:y-1.084,height:2.036,paired:true,
      kind:'boarded',head:'square',boards:6,paint:dark,trim:old,z:-.142})
    ledge(f,0,y-1.213,1.984,fillet,.074,old,.076)
    for(const k of sides)light(f,'shop-'+k+'-'+j,k*(f.w*.334),y,.913,1.538,2,'casement',4)
  }
  hoist(f,0,h-.384)
}

function yard(f,no){
  const strip=no===19?3.721:f.w-.432
  const depth=no===19||no===25?1.522:no===9?.598:1.052
  if(no===15)pavedApron(f,-strip/2,0,strip/2,depth,2,1,.053,.034)
  else pavedApron(f,-strip/2,0,strip,depth,Math.round(strip/.928),depth>1.1?2:1,.053,.034)
  // A little potted stock sheltered at the back of the florist's,
  // beside rather than in front of the yard door.
  if(no!==15)return
  const x=f.w*.247
  const brick=material('brick','#9a5841')
  for(const z of [.217,.654]){
    for(const u of [x-.794,x+.794])f.box(u,.383,z,.109,.764,.103,dark)
    f.box(x,.671,z,1.793,.113,.097,dark)
  }
  for(let i=-2;i<=2;i++)f.box(x,.749,.437+.141*i,1.932,.044,.13,'#876447')
  for(let i=0;i<5;i++){
    const u=x+(i-2)*.365,z=i%2?.533:.317
    f.cyl(u,.902,z,.147,.088,.262,brick,14)
    f.cyl(u,1.017,z,.161,.161,.062,'#a36648',14)
    f.cyl(u,1.047,z,.137,.137,.007,'#433027',14)
    for(let k=0;k<4;k++)spray(f,u+.04*(k-1.5),1.049,z,k+i,['#b8544c','#c38171','#ded2a1'][i%3])
  }
  f.obstacle(x,.437,1.932,.701)
}

export function georgeShops(s,plots){
  // Meet the back of Saunders's at Cornmarket. The shop is recessed
  // from that corner by 0.94 m along its party wall.
  const points=[[237.33502,111.22],...plots.map(row=>row[0]),[137.12,139.07]]
  // The low ancillary ranges behind George Street leave a sequence
  // of narrow working yards. Surface and pot planting are inferred.
  parcel([[118.83,151.12],[149.18,141.28],[177.44,136.52],[201.78,130.96],
    [236.09,116.94],[243.99,133.84],[243.51,141.68],[212.96,150.18],
    [180.91,163.255],[152.84,167.51],[122.21,164.72]],gravel)
  const fixed=style=>['grapes','gable','dormer'].includes(style)
  for(const [i,[stop,depth,h,rise,col,name,trade,tint,style]] of plots.entries()){
    const no=2*i+1,p=frontage(s,points[i],stop),w=p.w
    const spec={id:'george/south-east/'+no,period:1900,source:source+
      (no<=3?' POX0102886 (1910), east end.':no<=9?' POX0102901 (1971), surviving Grapes and neighbours.':''),
      inferred,depth,eaves:h,wall:material([1,5,11,17,21,27].includes(no)?'render':'brick',col),
      frontDepth:.877,rearDepth:.403,roof:{rise,cover:grey}}
    let f,rear
    if(style==='grapes'||style==='gable'){
      const seam=frontage(s,p.survey(-w/2,-depth),points[i])
      const range=streetRange({...spec,depth:w,gableEnds:sides,endDepth:{'-1':.403,1:.877},
        frontDepth:.164,rearDepth:.164},seam)
      f=range.right
      rear=range.left
      rake(f,h,rise)
      ridge(range.front,-depth*.183,h+rise,-w/2,3)
      if(no===7)grapes(f,h,rise)
      else light(f,'garret',0,h+.893,1.054,1.249,2,'casement',3)
      light(rear,'garret',0,h+.899,.829,1.187,2,'casement',3)
    }else{
      if(style==='dormer'){
        spec.roof.parapet=no===5
        const attics=sides.map(k=>streetDormer(w*k*.223,spec,{width:1.742,z:-.494}))
        spec.roof.crossings=attics.map(attic=>attic.wing)
        const range=streetRange(spec,p)
        f=range.front
        rear=range.rear
        attics.forEach((a,i)=>a.build(range.model,f,i))
      }else{
        const prev=plots[i-1],next=plots[i+1]
        if(no===1)spec.leftBoundary=[239.1091,117.0009]
        else if(prev&&fixed(prev[8])){
          const left=frontage(s,points[i-1],points[i])
          spec.leftBoundary=left.survey(left.w/2,-prev[1])
        }else spec.previous=points[i-1]
        if(next&&fixed(next[8])){
          const right=frontage(s,points[i+1],points[i+2])
          spec.rightBoundary=right.survey(-right.w/2,-next[1])
        }else spec.next=points[i+2]
        const range=mitredRange(spec,p)
        f=range.front
        rear=range.rear
      }
      if(![5,9,21].includes(no)){
        gutter(f,h,w/2-.125)
        ledge(f,0,h-.322,w,fillet,.014,old)
      }
      gutter(rear,h)
      if(no!==1)ridge(f,(no%4===1?1:-1)*(w/2-.807),h+rise,-depth/2,w>5.37?3:2)
    }
    if(no===21)office(f,name,tint)
    else if(no===23)coach(f,name,tint)
    else if(no!==7){
      const g=recessedShop(f,{id:'shop-'+no,setback:no===3?.413:no===15?.604:no%4===1?.538:.394,
        shop:{name,number:no,tint,trade,...cases[no]}})
      if(no===15)florist(g)
    }
    const n=no===9||no===27?1:no===5||no===25?3:2
    const upper=h<5?[]:h<8.4?[5.473]:[3.8+(h-3.8)*.256,3.8+(h-3.8)*.743]
    if(no!==7)rooms(f,no,h,n,upper)
    if(no===19||no===25)loading(rear,h,upper)
    else back(rear,Math.max(2,n),upper,no%4===1?1:0)
    yard(rear,no)
  }
}
