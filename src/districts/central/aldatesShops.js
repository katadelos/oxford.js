import {placed} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {hippedRange} from '../../architecture/hipped.js'
import {brickHead,face,gradedSill,groundLevel,pediment,pi,sides,stack} from '../../architecture/range.js'
import {gableFace,joinedGable} from '../../architecture/gable.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {clock} from '../../architecture/clock.js'
import {bracket,scraper} from '../../architecture/craft/wrought.js'
import {carving} from '../../architecture/ornament/relief.js'
import {band,bath,bone,brass,chalk,coping,entry,iron,lead,oak,plane,rag,red,sash,shopCase,slate,spout} from './aldatesDetail.js'

const green='#25453d',wine='#66322c',ink='#30383c',ochre=material('render','#c4aa89')
const buff=material('brick','#ba9568'),smoke=material('brick','#715249'),lime=material('render','#d0c3a7')
const shops='POX0097964 (later view, roof and windows only). Taunt, POX0106100 (Aug 1907), Graham, Oxoniensia 84 figs.5,9. Kelly’s Oxfordshire p.222 (Leicester 307788), earlier trade sequence.'
const estimate='Plot divisions, lost roofs, rear windows, finishes and merchandise. Shop depths from the surviving nearby returns. Earlier trades used as analogues only.'
const rearWall='OS 25-inch and Oxford Heritage Walks 6 pp.53–55. '
function house(id,from,to,wall,eaves,depth,rise,source,extra={}){
  return {id:'aldates/'+id,period:1907,from,to,wall,eaves,depth,source:rearWall+source,inferred:estimate,
    roof:{kind:'pitched',rise,cover:slate},...extra}
}
function returnedSash(f,id,x,y,w,h,lights=2,rows=2,colour=bone){
  sash(f,id,x,y,w,h,lights,rows,colour)
  band(f,x,y+h/2+.037,w+.272,colour,.009)
  for(const k of sides){
    f.box(x+k*(w/2+.047),y,.032,.091,h+.061,.111,colour)
    f.box(x+k*(w/2+.068),y,.091,.013,h+.054,.017,colour)
  }
}
function bay(f,id,x,width,frontWidth,projection,tiers,colour,lights=1,columns=2){
  const bottom=tiers[0][0]-tiers[0][1]/2-.201
  const top=tiers.at(-1)[0]+tiers.at(-1)[1]/2+.267
  const [front]=f.bay({id,x,width,frontWidth,projection,base:bottom,top,brackets:bottom>3.724,
    tiers:tiers.map(([y,height])=>({y,height})),courses:tiers.slice(1).map(([y,h])=>y-h/2-.256),
    surround:colour,trim:colour,lights,rows:2,columns,returnColumns:1})
  band(front,0,top-.105,frontWidth,colour)
}

function shopClock(f,x){
  const arm=placed(f,x,.038,-pi/2,3.714)
  bracket(arm,{width:1.234,height:.628,colour:iron})
  arm.cyl(1.086,-.053,0,.023,.023,1.406,iron,12)
  const wheel=face(arm,1.086,0)
  wheel.cyl(0,-.328,0,.443,.443,.246,iron,40,0,pi/2)
  for(const k of sides){
    const side=face(wheel,0,.072*k,k<0?pi:0)
    clock(side,-.328,.02,.333,{rim:iron,face:'#e4ddbe',marks:'#392f27'})
    for(let i=0;i<60;i++){
      const a=i*pi/30
      side.box(.307*Math.sin(a),-.328+.307*Math.cos(a),.165,.006,.022,.008,iron,0,-a)
    }
    side.cyl(0,-.328,.215,.026,.026,.044,brass,12,0,pi/2)
  }
}

// The bank with a round-headed street door is on the west. This is
// distinct from Buckeridge's former savings bank beside the Town Hall.
function oppositeHall(f){
  for(const k of sides){
    const x=1.132*k
    for(const [j,y] of [6.044,9.176].entries())returnedSash(f,'room-'+j+'-'+k,x,y,1.372,2.001,3,4)
    if(k<0)f.opening({id:'arch',x,y:2.447,width:1.482,height:3.311,kind:'fan',lights:3,rows:4})
    else{
      const sill=gradedSill(f,x,1.48,.213)
      f.door({id:'bank',x,width:1.482,sill,height:3.361-sill,fanlight:'round',fanHeight:.742,
        paint:oak.tint,trim:rag.tint,paired:true})
      f.box(x,sill-.117,.112,1.491,.234,.41,bath)
      f.box(x,sill-.201,.441,1.579,.182,.277,rag)
      scraper(placed(f,x+.943,.371,0,sill-.153),{width:.433,colour:iron})
    }
    for(const t of sides){
      const u=x+t*.859
      f.box(u,1.857,.052,.211,3.148,.182,rag)
      band(f,u,3.246,.276,bath,.046)
    }
    // Tie the circular boss back through its timber transom.
    f.box(x,3.336,-.027,1.487,.082,.136,oak)
    f.cyl(x,3.337,.048,.074,.074,.045,rag,12,0,pi/2)
  }
  f.course({y:.495,height:.517,depth:.249,material:rag})
  band(f,0,4.426,f.w,bath,0,true)
  band(f,0,7.612,f.w)
  for(let i=0;i<13;i++)f.box((i-6)*.402,10.751,.091,.189,.274,.253,bath)
}

// Taunt's view has a low pediment over the portrait case, with just
// one glazed leaf, and the cycle agent squeezed between it and the inn.
// The clock projects across the line of sight from the next bay north.
function photographer(f){
  const width=3.433,x=f.w/2-width/2
  shopCase(f,{id:'portrait',x,width,head:2.537,stall:.508,fan:0,tint:'#cbb994',entry:-1,
    lights:1,depth:.731,trade:'photographs'})
  // The upper part of the glass doubles as an exhibition. The two
  // sprung clips take the weight at the bevel of each mount.
  const rail=x+.716
  for(const k of sides){
    const X=rail+k*.439,Y=k<0?1.674:1.425
    for(const t of sides){
      const u=X+t*.131
      f.cyl(u,(Y+2.598)/2,-.139,.003,.003,2.598-Y,brass,6)
      f.box(u,Y+.117,-.115,.029,.069,.051,brass)
      f.cyl(u,Y+.117,-.084,.005,.005,.016,iron,6,0,pi/2)
    }
    f.box(X,Y,-.119,.387,.332,.009,bone)
    tradePrint(f,'portrait',X,Y-.014,-.112,.301,.243,k<0?0:1)
  }
  const crest=carving(f,{x,y:2.653,z:.126,colour:chalk})
  crest.slab([[-1.527,0],[1.527,0],[1.527,.53],[.939,.53],[.729,.702],[.456,.829],[0,.884],
    [-.456,.829],[-.729,.702],[-.939,.53],[-1.527,.53]],0,.086,.009)
  f.sign('Francis Matthews',x,2.959,.221,2.923,.401,'#e1d1ad','#3d3226',0,{font:'italic'})
  f.sign('PHOTOGRAPHER',x,3.292,.219,1.102,.156,'#e1d1ad','#483b31')
  // Moore's north passage wall runs 615 mm across the nominal lot.
  // Keep the tiled cheek exposed clear of the door and fanlight.
  const cheek=.762
  shopCase(f,{id:'cycles',x:(cheek-width)/2,width:f.w-width-cheek,head:2.915,entry:-1,stall:.561,fan:.414,
    tint:ink,lights:2,depth:.568,splay:.154,screen:'#a49a80',shelves:0})
  f.box((cheek-f.w)/2,1.553,.033,cheek,3.242,.094,rag)
  band(f,(cheek-f.w)/2,3.188,cheek,bath,.047)
  for(const [i,u] of [[0,-1.603],[1,1.406]]){
    sash(f,'lower-'+i,u,4.947,1.709,2.019,4,4)
    sash(f,'upper-'+i,u,7.638,1.668,1.639,4,3)
    band(f,u,6.026,1.972,bone)
  }
}

function clockHouse(f){
  const w=f.w,x=0
  shopCase(f,{id:'news',x,width:w,tint:'#31322e',head:2.694,entry:-1,lights:1,stall:.382,trade:'paper',
    shelves:3,depth:.702,boards:true})
  const painted=material('paint','#514133')
  bay(f,'hairdresser',x,2.953,1.893,.667,[[4.723,2.167],[7.813,1.892]],painted,2,3)
  f.sign('HAIR',x,6.347,.678,1.782,.343,painted.tint,'#decb9c')
  // A little wire rack, tucked up to the shop stall. In the photograph
  // it hides both the bottom rail and the goods behind the plate.
  for(const u of [-.222,1.323]){
    f.box(u,1.033,.204,.023,1.994,.035,oak)
    f.box(u,.049,.222,.074,.081,.297,iron)
    f.beam(u,.143,.353,u,.497,.205,.017,iron)
    f.cyl(u,2.062,.204,.011,.026,.081,brass,10)
  }
  for(let j=0;j<4;j++){
    const y=.402+j*.418
    f.box(.551,y-.189,.245,1.597,.018,.113,oak)
    f.box(.551,y+.126,.204,1.597,.019,.023,iron)
    for(let i=-1;i<=1;i++){
      const u=.551+i*.491
      const board=placed(f,u,.246,0,y)
      board.box(0,0,0,.446,.364,.018,'#cabea6',0,.066*i)
      tradePrint(board,j===2?'stationery':'paper',0,0,.012,.414,.317,i+j,{roll:.066*i})
      board.box(0,.131,.005,.033,.049,.039,brass)
      board.cyl(0,.145,.025,.006,.006,.009,iron,8,0,pi/2)
    }
    f.box(.551,y-.091,.278,1.597,.009,.009,brass)
    for(const k of sides)f.box(.551+.775*k,y-.091,.241,.009,.009,.084,brass)
  }
  band(f,x,5.997,2.146,iron,.672)
  shopClock(f,x+.582)
}

// Follow the apparent change of height one window at a time. At the
// draper's brick party wall even the two three-storey bays do not agree.
function lostRow(f,i){
  switch(i){
    case 1:{
      const w=f.w-1.646
      shopCase(f,{id:'china',x:.823,width:w,head:2.761,tint:ink,lights:2,stall:.674,
        depth:.799,entry:1,trade:'china',shelves:3,splay:.075,fan:.411})
      entry(f,'rooms',.832-f.w/2,1.129,2.309,oak.tint,.457)
      band(f,.832-f.w/2,2.941,1.612,oak,.11)
      for(const [j,y] of [4.998,8.218].entries())for(const k of sides){
        const x=k*1.807
        f.opening({id:'room-'+k+'-'+j,x,y,width:1.496,height:j?1.894:2.242,
          kind:'segmental',lights:2,rows:3,trim:bone})
      }
      band(f,0,6.467,f.w)
      break
    }
    case 2:oppositeHall(f);break
    case 3:
      entry(f,'office',-1.654,1.283,2.668,oak.tint,.461)
      band(f,-1.654,3.359,1.735,bath,0,true)
      shopCase(f,{x:.861,width:f.w-1.722,tint:'#45332a',head:3.041,entry:-1,lights:1,
        fan:.217,stall:.837,depth:.594,trade:'clock',shelves:2})
      for(const k of [-1,0,1])for(const [j,y] of [5.021,7.94,10.837].entries()){
        const u=k*1.551,h=[1.899,1.817,1.458][j]
        sash(f,'sash-'+j+'-'+k,u,y,1.098,h,2,j===2?2:4)
        brickHead(f,u,y+h/2,1.098,smoke)
      }
      break
    case 4:{
      const cut=4.07-f.w/2
      shopCase(f,{id:'coat',x:(cut-f.w/2)/2,width:f.w/2+cut,head:3.234,stall:.403,tint:'#313338',entry:1,
        lights:1,depth:.702,fan:.515,trade:'tailor',shelves:2})
      recessedShop(f,{id:'cloth',x:(cut+f.w/2)/2,width:f.w/2-cut,setback:.562,
        shop:{tint:'#5f4034',entry:-1,trade:'cloth',style:'iron',return:'splay',lights:2}})
      bay(f,'cutting-room',-1.968,3.32,2.672,.686,[[5.413,2.323],[8.643,2.106]],ochre,2)
      for(const j of [0,1])for(const k of sides){
        const x=1.999+k*.883,y=j?8.917:5.598,h=j?1.652:2.215
        sash(f,'tailor-'+j+'-'+k,x,y,1.167,h,1,2)
        brickHead(f,x,y+h/2,1.167,red)
      }
      band(f,1.999,4.052,4.063,rag)
      break
    }
    case 5:
      recessedShop(f,{id:'chemist',setback:.487,shop:{tint:green,trade:'drugs',entry:0,return:'bow',
        style:'oak',lights:1,arched:true}})
      bay(f,'dispensary',-.143,3.967,2.762,.866,[[5.023,1.961]],bone,2)
      for(const k of sides)returnedSash(f,'chamber-'+k,-.147+k*1.018,7.912,1.38,1.711)
      for(let j=-4;j<=4;j++)f.box(j*.34,6.421,.639,.038,.398,.045,iron)
      f.box(0,6.591,.639,2.841,.042,.048,iron)
      f.box(0,6.224,.346,2.859,.054,.659,lead)
      break
    case 6:
      // The planted guard under the far pair in the 1907 plate.
      f.box(1.194,3.966,.841,1.938,.198,.245,oak)
      for(const k of sides){
        f.beam(1.194+.786*k,3.834,.902,1.194+.786*k,3.523,.226,.047,iron)
        f.box(1.194+.786*k,3.844,.588,.043,.046,.718,iron)
      }
      for(const y of [3.997,4.227])f.box(1.194,y,.997,2.001,.019,.019,iron)
      for(let i=-8;i<=8;i++){
        const u=1.194+i*.121
        f.cyl(u,4.107,.997,.007,.007,.274,iron,8)
        f.ball(u,4.092,.898,.128,.104+.054*Math.sin(i),.119,'#58613a')
      }
      shopCase(f,{id:'draper',x:-1.735,width:f.w-3.47,head:2.907,stall:.413,tint:'#342f2b',entry:1,
        lights:1,depth:.763,fan:0,trade:'cloth',shelves:2})
      shopCase(f,{id:'engineer',x:(f.w-3.47)/2,width:3.47,head:2.683,stall:.781,tint:green,entry:-1,
        lights:2,depth:.559,boards:true,trade:'iron'})
      bay(f,'high',-2.553,2.86,1.349,.914,[[4.825,2.308],[7.994,2.156],[11.077,2.139]],chalk)
      bay(f,'shallow',1.194,2.91,1.676,.729,[[4.997,1.913],[7.886,1.84]],ochre)
      sash(f,'top',1.194,10.897,1.842,1.716,2,2)
      for(const k of sides)sash(f,'stairs-'+k,3.341,6.383+k*1.421,.822,1.646,1,2)
      break
    case 7:{
      shopCase(f,{id:'linen',tint:ink,head:2.923,entry:1,lights:2,fan:0,stall:.398,
        screen:'#d4c8b0',shelves:0,depth:.724})
      bay(f,'deep',0,2.894,1.396,.737,[[4.763,2.082],[7.614,1.981],[10.312,1.838]],lime)
      break
    }
    case 8:photographer(f);break
  }
}

function yard(rear,floors){
  const offset=rear.w*.237
  for(const [j,y] of floors.entries())for(const k of sides){
    const w=Math.min(1.243,rear.w*.274)
    sash(rear,'back-'+j+'-'+k,k*offset,y,w,j===floors.length-1?1.39:1.688)
  }
  entry(rear,'service',-offset,1.054,2.113,'#5b4937',0,'boarded')
  sash(rear,'kitchen',offset,1.628,Math.min(1.523,rear.w*.344),1.541,3,3)
}

// West side, reading from Boffin's rear corner to the north post of
// New Inn Yard. The 1930s plans for the bank and Therm House would give
// quite different lot divisions here. Keep the shop backs staggered at
// the workshop gable and the rooms on the north cheek of the inn entry.
export function upperShops(s){
  const corners=[[335.67041,345.22909],[336.5,353.5],[338.4,359],[340,364],[342.6,372],
    [344.7,377.5],[347.6,385.6],[350,392],[352.1,398]]
  const row=[
    [lime,9.881,10.12,3.771,0,[4.542,7.961]],
    [red,11.093,11.62,2.67,.494,[5.958,9.014]],
    [smoke,12.258,11.85,2.06,.692,[4.799,7.701,10.639]],
    [buff,10.412,14.93,2.594,.828,[5.32,8.245]],
    [chalk,9.411,11.63,1.972,.486,[4.911,7.682]],
    [lime,12.741,11.829,2.744,.785,[4.682,7.614,10.816]],
    [chalk,11.662,8.19,1.968,.515,[4.912,7.753,10.435]],
    [lime,8.924,6.31,2.272,.664,[4.762,7.612]]
  ]
  // The shoal of oriels obscures No.111's lower eaves in elevation.
  // In Taunt's oblique the parapet ends at the third light of No.112.
  const joint=[348.8655,388.975]
  const barber=mitredRange(house('clock-house',corners[7],joint,ochre,9.169,8.19,2.138,shops,
    {frontDepth:.899,previous:corners[8],next:corners[6]}),plane(s,corners[7],joint))
  clockHouse(barber.front)
  coping(barber.front,9.169,ochre,.343)
  yard(barber.rear,[4.813,7.527])
  stack(barber.front,barber.ridge[1]-.613,11.322,-4.095,2,red)
  for(const [j,[wall,h,depth,rise,parapet,floors]] of row.entries()){
    const i=j+1,from=i===7?joint:corners[i],to=corners[j]
    const spec=house('carfax-'+i,from,to,wall,h,depth,rise,shops,{frontDepth:.923,
      previous:i===7?corners[7]:corners[i+1],next:corners[j-1],leftBoundary:i===8?[348.1,399.55]:undefined,
      rightBoundary:i===1?[324.67,351.23]:undefined})
    const {front:f,rear,ridge}=mitredRange(spec,plane(s,from,to))
    lostRow(f,i)
    yard(rear,floors)
    if(i===1){
      // No.120 rises well above the wine store. Follow the skew of
      // its south party wall when setting the small attic light.
      const u=ridge[1]-f.w/2,half=Math.hypot(u,depth/2)
      const g=face(f,ridge[1],-depth/2,Math.atan2(depth/2,u))
      const plaster=face(g,0,.165)
      const leaf=gableFace(plaster,{width:2*half,eaves:h,base:h,rise,wall})
      const loft=f.elevation('attic',leaf,{width:2*half,base:h,top:h+rise})
      returnedSash(loft,'loft',-.109,11.102,1.314,1.482,2,3)
      for(const k of sides)loft.beam(k*half,h+.028,.011,0,h+rise+.028,.011,.134,bone)
      spout(f,h,-3.974)
    }else coping(f,h,wall,parapet)
    spout(rear,h,rear.w/2-.195)
    const count=i===6?5:i===3?4:3
    stack(f,ridge[1]-.27-count*.196,h+rise,-depth/2,count,red)
  }
  postalNeighbours(s)
}

// Minn POX0107712 (1911) shows two high shop windows at Gillman's
// end but four equal, quite narrow sashes above. The party walls follow
// Gillman's south wall and the north gable of the Post Office.
function postalNeighbours(s){
  const a=[358.75,417.1],b=[357.182,411.115]
  const {front:f,rear,ridge}=mitredRange(house('between',a,b,chalk,9.782,13.3,2.29,
    'POX0107712, Kelly’s p.222 (Nos.105 and 106).',{
      frontDepth:.917,leftBoundary:[340.85,424.85],rightBoundary:[353.182,412.665]}),plane(s,a,b))
  const joint=2.657
  recessedShop(f,{id:'wheels',x:(joint-f.w)/2,width:joint,setback:.635,
    shop:{trade:'cycles',style:'iron',arched:true,tint:ink,entry:-1,lights:2}})
  shopCase(f,{id:'books',x:joint/2,width:f.w-joint,head:3.178,stall:.693,fan:0,tint:wine,trade:'books',
    entry:0,lights:1,shelves:2,splay:.142,depth:.704,screen:'#726954'})
  for(const [i,y] of [5.262,8.218].entries()){
    for(const [j,x] of [-2.319,-1.161,.846,2.342].entries()){
      if(i)sash(f,'upper-'+j,x,y,.879,1.657,2,3)
      else returnedSash(f,'lower-'+j,x,y,.829,2.175,1,2)
    }
  }
  coping(f,9.782,chalk,.474)
  yard(rear,[5.162,8.004])
  stack(f,ridge[1]-.87,12.071,-6.65,3,red)
  oldTom(s)
}

// Bellamy POX0107619 (1899), carried forward on the south side of the
// Post Office rebuild. No.101's little blind fits between the narrow
// door to the rooms and the wider pub entrance.
function oldTom(s){
  const source='Bellamy POX0107619, Kelly’s p.222. Street View July 2026, 377.79 432.45.'
  const tom=[368.1,439.3],tailor=[369.7,443.7],end=[373.3,453.1]
  const {front:f,rear}=mitredRange(house('old-tom',tailor,tom,lime,8.927,10.87,2.343,source,{
    frontDepth:.884,previous:end,rightBoundary:[364.7,440.9]}),plane(s,tailor,tom))
  const x=-.507,width=2.151
  shopCase(f,{id:'bar',x,width,tint:'#413830',head:2.588,stall:.929,fan:.431,display:true,lights:3,
    splay:0,depth:.562,trade:'pub',boards:true,screen:'frost'})
  for(const k of sides){
    const u=k<0?-2.003:1.337,w=k<0?.655:1.171
    const sill=gradedSill(f,u,w,.093)
    f.door({id:k<0?'rooms':'tap',x:u,width:w,height:2.144,sill,z:-.185,trim:oak.tint,
      paint:oak.tint,kind:k<0?'panelled':'glazed',paired:k>0,fanlight:'square',fanHeight:.299})
    f.box(u,sill-.078,-.043,w,.156,.51,rag)
  }
  for(const u of [-1.543,.569,2.073]){
    f.cyl(u,1.483,.138,.096,.129,2.314,oak,16)
    f.box(u,.159,.126,.294,.412,.308,oak)
    for(const [y,r,h] of [[.397,.153,.092],[.474,.136,.042],[2.352,.124,.024],[2.417,.14,.079],[2.516,.166,.117]])
      f.cyl(u,y,.138,r,r-.007,h,oak,20)
    f.cyl(u,2.405,.138,.134,.134,.011,brass,20)
  }
  band(f,0,2.73,f.w,oak,.089,true)
  shopBlind(f,{id:'stripe',x,width,head:[2.748,.246],rail:[2.572,.661],pivot:[2.143,.149],
    striped:true,stripePitch:.311,tint:green,drop:.116})
  f.box(0,3.265,.064,1.885,.737,.141,oak)
  f.sign('OLD TOM',0,3.389,.137,1.697,.278,oak.tint,'#e3c481')
  for(const y of [3.028,3.551])f.box(0,y,.145,1.693,.009,.023,brass)
  for(const [j,y] of [4.807,7.717].entries()){
    sash(f,'bar-'+j,0,y,1.374,j?1.674:1.963,2,4)
    band(f,0,y+(j?.847:1.017),1.579,bone)
  }
  coping(f,8.927,lime,.713)
  spout(f,8.927,-2.339,true)
  stack(f,.938,11.27,-5.435,3,red)
  yard(rear,[4.609,7.331])
  // A single four-storey brick house, not two unrelated rooflines.
  // The high stall under the dark iron shop survives to the central
  // entrance. The other side holds two pale, almost full-height blinds.
  const suit=streetRange(house('south-shop',end,tailor,buff,12.374,10.311,2.164,source,{
    frontDepth:.928,roof:{kind:'hipped',rise:2.164,cover:slate}}),plane(s,end,tailor))
  const g=suit.front,w=g.w
  shopCase(g,{id:'smith',x:-.172*w,width:.656*w,head:3.016,stall:.573,entry:1,lights:7,depth:.685,splay:.091,
    fan:.663,tint:'#3e352e',trade:'iron',screen:'#493b31'})
  shopCase(g,{id:'tailor',x:.328*w,width:.344*w,head:3.016,stall:.382,display:true,lights:2,depth:.629,
    fan:0,tint:'#554335',screen:'#bfaf93',shelves:0})
  band(g,0,3.497,w,oak,.081)
  for(const [j,[y,width,height]] of [[5.032,2.103,2.318],[8.237,2.296,2.203],[11.071,2.531,1.612]].entries()){
    for(const k of sides){
      const u=k*2.313
      sash(g,'room-'+j+'-'+k,u,y,width,height,j?4:3,j===2?3:4,bone)
      brickHead(g,u,y+height/2,width,smoke)
    }
  }
  band(g,0,12.147,w,bath,0,true)
  yard(suit.rear,[4.924,7.779,10.591])
  // Five pots directly above the exposed north cheek of the hip.
  const chimney=face(g,w/2-.308,-5.153,pi/2)
  chimney.box(0,13.509,0,2.113,2.516,.613,smoke)
  stack(chimney,0,14.598,0,5,smoke)
}

// POX0089628 (1900), Manchester Fire Office. The projecting cornice
// fits over three lettered panels and the pair of closed end shutters.
// No sign is inferred on the return into Blue Boar Street.
function fireOffice(f,x,w){
  const board=material('paint','#35302d')
  const bottom=.941,h=1.724
  f.aperture({x,width:w,base:bottom,top:bottom+h,part:'insurance'})
  f.part('insurance',{x,y:bottom+h/2,width:w,height:h,kind:'shopfront',projection:.225})
  f.box(x,bottom+h/2,-.176,w,h,.084,board)
  for(let i=-2;i<=2;i++){
    const X=x+i*w/5,l=w/5
    if(Math.abs(i)===2){
      for(const k of sides){
        f.box(X+k*(l/2-.05),bottom+h/2,-.037,.091,h,.083,oak)
        f.box(X,bottom+h/2+k*.397,-.078,l-.115,.731,.047,board)
        band(f,X,bottom+h/2+k*.412-.354,l-.157,oak,-.106)
      }
      f.box(X,bottom+h/2,-.053,l,.109,.094,oak)
    }else{
      f.box(X,bottom+h/2,-.112,l-.061,h,.032,material('glass','#2f3031'))
      for(let j=1;j<4;j++){
        const y=bottom+j*h/4
        f.box(X,y,-.063,l,.028,.061,board)
        f.box(X,y+.017,-.035,l,.006,.008,brass)
      }
    }
    f.box(X-l/2,bottom+h/2,-.026,.068,h,.163,board)
    for(const y of [bottom+.032,bottom+h-.032])f.box(X,y,.061,l,.068,.109,board)
  }
  f.box(x+w/2,bottom+h/2,-.026,.068,h,.163,board)
  band(f,x,bottom-.149,w+.174,rag)
  f.box(x,2.89,.067,w+.328,.446,.223,board)
  f.sign('MANCHESTER FIRE OFFICE',x,2.884,.181,w+.122,.298,board.tint,'#dfcaa0')
  band(f,x,3.063,w+.349,board,.076,true)
}

function unicorn(s,from,to){
  const source='NHLE 1100339, 6–7. POX0089628. Street View 371.32 413.64 (July 2026) for southern gable and stair.'
  const spec=house('unicorn',from,to,lime,6.781,14.46,4.161,source,{
    gableEnds:[-1],frontDepth:.421,eavesTrim:false,
    inferred:'Finish before later repaint, lane fenestration, service side, pitch and southern ground-floor window before alteration.'})
  const station=3.537
  const tops=sides.map(k=>joinedGable(spec,{id:k<0?'fire':'lodgings',x:k*station,width:5.695,
    rise:4.031,coping:oak}))
  spec.roof.crossings=tops.map(t=>t.wing)
  const {front:f,rear,ends}=streetRange(spec,plane(s,from,to))
  for(const [i,k] of sides.entries()){
    const g=tops[i].build(f)
    for(const t of sides){
      returnedSash(g,'attic-'+t,t*.933,7.764,1.106,1.527,k<0?3:4,k<0?2:4)
      const x=k*station+t*1.022
      returnedSash(f,'first-'+i+'-'+t,x,4.941,1.271,1.83,1,2)
      band(f,x,5.908,1.673,oak,.03)
    }
    for(const t of sides){
      g.beam(2.823*t,6.789,.139,0,10.919,.139,.036,lead)
      g.beam(2.841*t,6.727,.094,0,10.857,.094,.029,bone)
    }
  }
  fireOffice(f,-station,4.891)
  returnedSash(f,'landing',0,4.907,1.293,1.817,1,2)
  pediment(f,0,5.956,1.57,.342,bone)
  entry(f,'lodgings',0,1.642,2.484,oak.tint,.227)
  for(const k of sides){
    f.box(k*.928,1.528,.069,.136,2.866,.194,bone)
    f.box(k*.939,.252,.085,.174,.501,.242,bone)
  }
  scraper(placed(f,1.194,.174,0,.036),{width:.409,colour:iron})
  band(f,2.647,3.086,7.411,bone,.047,true)
  returnedSash(f,'office',1.954,1.849,1.211,1.659,2)
  returnedSash(f,'parlour',4.583,1.752,2.183,1.829,4)
  const lane=ends[-1]
  // The conspicuously blank first stretch survives in the 1900 view.
  // Take the openings back behind the small sign and the downpipe.
  for(const [i,x] of [-5.389,-2.961,-.562].entries()){
    sash(lane,'lane-'+i,x,4.881,1.182,1.894,3,4)
    if(i===1)entry(lane,'service',x,1.161,2.222,oak.tint,.341)
    else sash(lane,'kitchen-'+i,x,1.758,1.258,1.547,3,4)
  }
  returnedSash(lane,'loft',-1.569,8.155,1.421,1.633,3,4)
  lane.box(5.918,3.582,.026,1.897,.284,.074,oak)
  lane.sign('BLUE BOAR STREET',5.918,3.582,.068,1.863,.273,oak.tint,bone.tint)
  spout(lane,6.649,3.961,true)
  yard(rear,[4.742])
  for(const k of sides)band(rear,k*rear.w*.237,5.609,1.726,bath)
  stack(f,-4.839,10.942,-7.23,3,red)
  stack(f,5.652,10.942,-7.23,2,red)
}

// The former Bull site. At No.8 the two shallow *blind* upper
// openings align with an arched sash below. The projecting window is
// round the corner in the garden, where the door also belongs.
function bull(s,from,to){
  const source='POX0106136 from Tom Tower. Street View July 2026 (371.32 413.64 and 374.16 421.93), central panels and garden bay.'
  const spec=house('bull',from,to,bath,10.227,9,1.948,source)
  spec.roof.kind='hipped'
  const {front:f,right:g,rear}=hippedRange(spec,plane(s,from,to))
  for(const [i,y] of [2.169,5.543,8.761].entries()){
    const h=[2.287,2.135,1.679][i]
    for(const k of sides)sash(f,'sash-'+i+'-'+k,-.751+3.198*k,y,1.464,h,3,4)
    if(!i)f.opening({id:'centre',kind:'fan',x:-.751,y,width:1.869,height:h+.207,lights:4,rows:4})
    else{
      f.aperture({x:-.751,width:1.399,base:y-h/2,top:y+h/2,part:'blind-'+i})
      f.box(-.751,y,-.112,1.399,h,.041,bath)
      band(f,-.751,y-h/2-.144,1.544,rag)
    }
  }
  for(const x of [4.457,-5.937])f.box(x,5.277,.041,.139,9.637,.128,bath)
  for(const side of [f,g]){
    side.moulding({y:.162,colour:rag,mitres:side===f?[0,1]:[1,0],profile:[
      [-.011,-.289],[.103,-.289],[.103,.167],[.097,.187],[.097,.199],[.103,.207],
      [.103,.247],[.061,.271],[.037,.275],[-.011,.286]]})
    band(side,0,3.64,side.w)
    band(side,0,9.962,side.w,bath,.01,true)
  }
  entry(g,'garden',2.278,1.369,2.452,oak.tint,.348)
  pediment(g,2.278,3.122,1.756,.395)
  bay(g,'garden-bay',-1.78,3.812,2.643,.681,[[2.053,2.393],[5.383,2.089]],bone,3)
  for(const [i,x] of [-2.836,-1.134,2.278].entries())sash(g,'attic-'+i,x,8.666,1.201,1.66)
  sash(g,'chamber',2.278,5.481,1.39,2.191)
  for(const x of [-4.971,-2.695]){
    for(const y of [2.072,5.432,8.729])sash(rear,'house-'+x+'-'+y,x,y,1.433,y>7?1.582:1.924)
  }
  stack(f,-2.163,12.111,-4.5,4,red)
  stack(f,2.166,12.111,-4.5,3,red)
}

function serviceCourt(s){
  const source='OS 25-inch, Blue Boar Street and college yard. Use of loft and garden rooms inferred.'
  const west=[393.23,398.81],east=[397.74,398.26]
  const {front:f,rear,left}=hippedRange(house('yard',east,west,red,4.884,9.769,1.494,source,{
    roof:{kind:'hipped',rise:1.494,cover:slate}}),plane(s,east,west))
  const sill=gradedSill(f,0,3.087,.062)
  f.door({id:'cart',width:3.087,height:2.739,paired:true,sill,kind:'boarded',trim:oak.tint,paint:oak.tint})
  f.box(0,sill+2.791,.019,3.637,.197,.294,oak)
  for(const k of sides){
    f.box(1.664*k,.288,.031,.264,.724,.321,rag)
    for(const y of [.523,2.394]){
      f.box(1.57*k,y,.074,.179,.117,.083,iron)
      f.cyl(1.521*k,y,.114,.027,.027,.171,iron,12)
    }
  }
  sash(f,'loft',0,3.829,1.239,1.074,2,3)
  brickHead(f,0,4.366,1.239,smoke)
  spout(f,4.884,-1.955)
  for(const y of [1.626,3.684])sash(left,'yard-'+y,-1.173,y,1.265,1.141,2,3)
  entry(rear,'workshop',-.994,1.109,2.039,oak.tint,0,'boarded')
  sash(rear,'bench',.813,1.745,1.729,1.31)
  const a=[392.198,418.389],b=[399.83,416.03]
  const link=streetRange(house('link',a,b,rag,7.641,5.243,2.686,source,
    {gableEnds:[1]}),plane(s,a,b))
  for(const [i,x] of [-2.371,.326,2.602].entries()){
    if(!i)entry(link.front,'service',x,1.297,2.256,oak.tint,.324)
    else sash(link.front,'ground-'+i,x,1.955,1.276,1.845)
    sash(link.front,'upper-'+i,x,5.185,1.429,1.917)
  }
  link.ends[1].opening({id:'lantern',kind:'casement',x:0,y:8.217,width:1.284,height:1.184,lights:2,rows:3})
  yard(link.rear,[5.256])
  stack(link.front,-2.379,10.327,-2.622,3,red)
}

// Carry the outer face round the kink into the long garden boundary.
// The stone slabs step down on level beds. The two weathered faces
// meet in a flat ridge with a small throat on either side.
function gardenWall(s,from,to){
  const f=plane(s,from,to),n=Math.ceil(f.w/.846),l=f.w/n
  f.block(0,-.24,f.w,.598)
  const block=material('rubble','#b29f7f')
  for(let i=0;i<n;i++){
    const x=l*(i+.5)-f.w/2,h=Math.round((groundLevel(f,x)+2.826)/.069)*.069
    f.box(x,(h-1)/2,-.24,l,h+1,.594,block)
    f.box(x,h-.082,-.24,l,.173,.627,rag)
    const w=l-.007
    f.box(x,h+.063,-.24,w,.123,.773,bath)
    f.box(x,h+.134,-.24,w,.119,.109,bath)
    for(const k of sides){
      f.box(x,h+.126,-.24+k*.213,w,.077,.356,bath,0,0,-k*.174)
      f.box(x,h+.022,-.24+k*.371,w,.075,.037,bath)
    }
  }
}

export function blueBoarCorner(s){
  const a=[377.93,402.66],b=[381.71,414.93],c=[385.74,427.96],d=[386,431]
  unicorn(s,a,b)
  bull(s,b,c)
  serviceCourt(s)
  gardenWall(s,c,d)
  gardenWall(s,d,[396.4,459.49])
}
