// E. G. Cobb's Castle Hotel, 1888, shown in 1907. Minn 7/30
// (POX0106396, June 1919) looks along the two bays to the tall cap.
// The paired ground-floor cants, 2-1-2 upper lights, flush west tower,
// rubbed arches and pierced keys survive. Google Street View, Mar 2026
// 9xtDT4VksE3uQK4tg_yNAQ and qxipZ1LtOWCwSNNhzW4TSg, close Aug 2024
// zeeueDi_Dx9qUuOAmAokRw. Treat the door inserted through the west
// bay sill as later. Gate leaves, lettering, colours and brasswork inferred.
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {stockLoft,stockSection} from '../../architecture/geometry/stock.js'
import {loft,samples} from '../../architecture/geometry/surfaces.js'
import {gaugedHead} from '../../architecture/masonry/gaugedHead.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {halfCurtain} from '../../architecture/sittingRoom.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'
import {frame,brass,old,black,pipe} from '../north/lambCabinet.js'
import {rise,bay,throat,nose,reach} from '../../survey/castleHotel.js'

const chalk=material('ashlar','#e0ccaa'),sand=material('ashlar','#c2ab8c')
const brick=material('brick','#994f36'),rubber=material('tile','#a44e37')
const leaf=material('paint','#2c453f'),ivory=material('paint','#f4e7cc')
const red=material('wood','#753e28'),lead=material('lead','#5b5a53')
const throatCut=stockSection('castle/drip',[[-.5,-.5],[.283,-.5],[.293,-.411],[.346,-.411],
  [.355,-.5],[.467,-.5],[.5,-.414],[.5,.203],[.046,.49],[-.5,.5]])(chalk)

// The bricks fan out above a much thinner stone intrados. Project the
// same shallow curve into the reveal and across the moving sash head.
const bow=t=>1-t*t
const extrados=gaugedHead('castle/rubbers',13,t=>[[.389*t,.417*bow(t)-.5],[.5*t,.584*bow(t)-.084]])
const soffit=stockLoft('castle/soffit',samples(28,u=>{
  const t=2*u-1,h=bow(t)*.63-.5,x=.446*t
  return [[x,h,-.5],[x,h,.437],[x+.012*t,h+.042,.5],[.5*t,h+.365,.5],[.5*t,h+.365,-.5]]
}))
const head=stockLoft('castle/head',samples(28,u=>{
  const t=2*u-1,h=bow(t)*.91-.5
  return [[.5*t,h,-.5],[.5*t,h,.5],[.5*t,.5,.5],[.5*t,.5,-.5]]
}))
const topRail=stockLoft('castle/top-rail',samples(24,u=>{
  const t=2*u-1,h=bow(t)-.5
  return [[t*.5,h-.33,-.5],[t*.5,h-.33,.311],[t*.5,h-.28,.5],[t*.5,h+.041,.5],[t*.5,h+.041,-.5]]
}))
const keyStone=stockLoft('castle/key',[-.5,.5].map(z=>
  [[-.304,-.5,z],[.304,-.5,z],[.5,.5,z],[-.5,.5,z]]))

function key(p,b){
  // The diamonds narrow down to the spring of the arch. Cross two
  // rows of stone fillets over a deep unmortared recess.
  p.box(0,b+.246,.047,.225,.492,.127,keyStone(chalk))
  p.box(0,b+.245,.109,.169,.445,.009,keyStone(black))
  for(const k of sides){
    p.beam(k*.055,b+.021,.117,k*.09,b+.469,.117,.014,sand)
    for(let j=0;j<8;j++){
      const a=.025+.055*j,d=.053+j*.004
      p.beam(k*d,b+a,.119,0,b+a+.055,.119,.013,sand)
      p.beam(0,b+a,.119,k*(d+.004),b+a+.055,.119,.013,sand)
    }
  }
  p.box(0,b+.488,.066,.237,.029,.159,chalk)
}

function arch(p,w,b,r,stone){
  p.box(0,b+r/.91/2,-.099,w,r/.91,.211,head(stone))
  p.box(0,b+r/.63/2,-.066,w/.892,r/.63,.203,soffit(chalk))
  p.box(0,b+.064+r/.834,.015,w/.778,r/.417,.056,extrados(rubber))
  key(p,b+r-.058)
}

function sash(wall,id,width,bottom,spring,bayLight=false,x=0){
  const r=width*.147,h=spring+r/.91-bottom,y=bottom+h/2
  wall.opening({id,x,y,width,height:h,kind:'sash',lights:1,rows:2,trim:ivory},()=>{
    const w=width-.096,m=bottom+.496*h
    const f=face(wall,x,0)
    arch(f,width,spring,r,bayLight?chalk:brick)
    for(const k of sides){
      const x=k*(width-.052)/2
      f.box(x,y,-.154,.056,h,.149,ivory)
      f.box(x-k*.026,y,-.119,.012,h,.021,ivory)
      f.box(x-k*.022,y,-.184,.009,h,.014,sand)
    }
    // Top sash runs outside the lower. Between them the 6 mm parting
    // bead stops against the bevel on the meeting rail.
    for(const upper of [false,true]){
      const z=upper?-.122:-.174,a=upper?m-.021:bottom+.017,t=upper?spring+r:m+.021
      const u=(a+t)/2,l=t-a
      if(bayLight){
        for(const k of sides)clearPane(face(f,0,z+.132*k,k<0?pi:0),0,u,w-.027,l-.032)
      }else f.box(0,u,z,w-.025,l-.022,.011,material('glass','#3d4949'))
      for(const k of sides){
        const x=k*(w-.037)/2
        f.box(x,u,z,.038,l,.044,ivory)
        f.box(x-k*.022,u,z+.014,.009,l,.012,ivory)
        f.box(x-k*.021,u,z-.014,.006,l,.009,ivory)
        if(upper)f.box(x,a-.026,z,.029,.071,.039,ivory)
      }
      f.box(0,m,z,w,.045,.051,ivory)
      f.box(0,m+.019,z+.023,w,.007,.013,ivory)
      if(upper)f.box(0,spring+r/2,z,w,r,.043,topRail(ivory))
      else{
        f.box(0,a+.047,z,w,.094,.045,ivory)
        f.box(0,a+.092,z+.021,w,.014,.018,ivory,0,0,.48)
      }
    }
    f.box(0,bottom+.012,-.139,width,.037,.224,ivory)
    if(!bayLight){
      for(const k of sides){
        f.box(k*(width/2+.055),(bottom+spring)/2,.015,.122,spring-bottom,.073,chalk)
        for(let i=0;i<4;i++)
          f.box(k*(width/2+.133),bottom+.102+(spring-bottom-.205)*i/3,.013,.172,.197,.067,chalk)
      }
      f.box(0,bottom-.069,-.014,width+.21,.142,.358,throatCut)
      return
    }
    f.box(0,bottom-.041,-.237,width+.152,.063,.229,red)
    f.cyl(0,bottom-.038,-.351,.017,.017,width+.16,red,12,pi/2)
    for(const k of sides){
      const x=w*.29*k
      f.box(x,bottom+.071,-.198,.107,.038,.009,old)
      f.cyl(x,bottom+.071,-.239,.008,.008,.081,brass,10,pi/2)
      for(const j of sides){
        f.cyl(x+j*.04,bottom+.071,-.216,.009,.009,.033,brass,10,0,pi/2)
        f.ball(x+j*.021,bottom+.071,-.204,.004,.004,.003,black)
      }
    }
    f.box(0,m+.028,-.177,.097,.012,.048,old)
    f.cyl(0,m+.041,-.181,.018,.018,.02,brass,14)
    f.beam(0,m+.053,-.181,.058,m+.058,-.149,.013,brass)
    halfCurtain(face(f,0,-.088),0,bottom+.011,width-.078,.457)
  })
}

function bayWindow(model,front,k){
  const x=k*bay,p=face(front,x,0)
  const line=[[-throat,0],[-nose,reach],[nose,reach],[throat,0]]
  const id=k<0?'east-bay':'west-bay'
  front.aperture({x,width:2*throat,base:rise,top:3.211,part:id})
  front.part(id,{x,y:1.77,z:reach/2,width:2*throat,height:3.54,depth:reach})
  // Each bed returns along both splays. Cut its ends on the bisectors
  // so the plinth and the weathering meet without a square horn.
  const slope=(throat-nose)/reach,offset=Math.hypot(1,slope)
  function bed(c,profile){
    loft(p,reliefColour(c),profile.map(([y,d])=>{
      const a=throat+d*offset,b=nose+d*(offset-slope)
      return [[-a,y,0],[-b,y,reach+d],[b,y,reach+d],[a,y,0]]
    }),{smooth:false,caps:true})
  }
  bed(brick,[[-.67,.0],[.843,0]])
  bed(sand,[[-.32,.022],[.211,.022],[.218,.059],[.291,.059],[.349,.006]])
  bed(chalk,[[.748,.011],[.748,.087],[.762,.087],[.762,.103],[.748,.103],
    [.748,.139],[.766,.147],[.824,.147],[.883,.006]])
  bed(chalk,[[3.106,.001],[3.126,.072],[3.181,.072],[3.216,.135],[3.243,.135],[3.268,.034],[3.689,.034]])
  bed(lead,[[3.681,.019],[3.701,.119],[3.749,.119],[3.771,.036]])
  for(let j=0;j<3;j++){
    const [a,b]=line[j],[u,v]=line[j+1],w=Math.hypot(u-a,v-b),middle=j===1
    const g=face(p,(a+u)/2,(b+v)/2,-Math.atan2(v-b,u-a))
    const h=model.elevation(id+'-'+j,g,{width:w,base:.843,top:3.146,skin:true,wall:chalk})
    h.obstacle(0,-.101,w,.214)
    sash(h,'saloon',middle?1.081:.711,.884,2.637,true)
    for(const s of sides){
      const post=s*(w/2-.082)
      h.box(post,.541,.006,.113,.414,.042,sand)
      h.box(post,1.989,-.156,.172,2.272,.119,ivory)
    }
    h.box(0,3.465,.042,w-.186,.305,.031,brick)
    frame(h,0,3.465,.061,w-.193,.302,sand,.03)
    h.box(0,3.46,-.069,w+.083,.439,.204,brick)
  }
}

// Turn a small call pull from the wall and seat four slotted screws in
// its escutcheon. The thin collar stays proud of the recessed centre.
function bell(p){
  p.box(0,1.279,.014,.121,.227,.028,leaf)
  p.box(0,1.279,.032,.103,.207,.013,old)
  frame(p,0,1.279,.039,.091,.192,brass,.004)
  for(const k of sides)for(const j of sides){
    p.cyl(k*.036,1.279+j*.078,.041,.006,.005,.004,brass,10,0,pi/2)
    p.box(k*.036,1.279+j*.078,.043,.008,.0015,.002,black,0,k*j*.62)
  }
  for(const [z,r,h,c] of [[.045,.039,.012,brass],[.054,.028,.009,old],
    [.077,.011,.052,brass],[.11,.027,.017,old],[.123,.031,.011,brass]])
    p.cyl(0,1.279,z,r,r,h,c,20,0,pi/2)
  p.ball(0,1.279,.131,.026,.026,.014,red)
}

function entrance(front){
  const width=1.112,head=rise+2.169
  front.door({id:'entrance',kind:'clear',walkThrough:'left',x:0,width,sill:rise,height:head-rise,
    trim:leaf.tint,paint:leaf.tint,z:-.079})
  front.obstacle(-width/2+.036,-.634,.073,1.112)
  front.aperture({width,base:head,top:head+.336,part:'fanlight'})
  for(const k of sides){
    clearPane(face(front,0,-.134+k*.132,k<0?pi:0),0,head+.169,width,.335)
    front.box(.176*k,head+.164,-.133,.023,.285,.038,leaf)
    const x=k*(width/2+.104)
    front.box(x,head/2,-.074,.207,head,.257,chalk)
    for(let j=0;j<7;j++){
      const w=j%2?.155:.247
      front.box(k*(width/2+.044+w/2),.32+j*.312,.039,w,.304,.044,chalk)
    }
    front.box(k*.609,1.228,-.234,.115,2.209,.18,red)
    front.box(k*.609,1.228,-.323,.131,2.261,.026,leaf)
    front.box(k*.645,1.228,-.342,.009,2.216,.009,old)
    front.box(k*.653,.226,.06,.247,.248,.185,sand)
  }
  arch(front,width,head+.105,.21,brick)
  front.box(0,head+.047,-.116,width,.04,.112,leaf)
  front.box(0,.014,.021,1.714,.292,.678,throatCut)
  front.box(0,rise+.001,.092,1.126,.005,.086,old)
  for(let i=-6;i<=6;i++){
    front.cyl(i*.084,rise+.004,.092,.005,.006,.003,brass,12)
    front.box(i*.084,rise+.006,.092,.008,.002,.002,black)
  }
  bell(face(front,.918,0))
  const board=face(front,0,.072)
  board.box(0,3.368,0,2.273,.407,.087,leaf)
  board.sign('CASTLE  HOTEL',0,3.37,.047,2.097,.275,leaf.tint,'#f6dd9b')
  frame(board,0,3.368,.046,2.181,.337,old,.012)
  for(const k of sides)for(const j of sides)board.ball(1.106*k,3.368+j*.17,.047,.011,.011,.009,brass)
}

// The tower rises on the flat wall over the west cant. Its two recessed
// brick panels carry the dentils above the main eaves. The square cap
// ends in a small iron enclosure with a spike at each corner.
function turret(f){
  const p=face(f,bay,-1.749)
  p.box(0,10.002,0,3.517,1.604,3.517,brick)
  for(const [y,h,w,c] of [[9.382,.126,3.689,chalk],[9.491,.062,3.626,sand],
    [10.514,.231,3.616,chalk],[10.679,.125,3.847,sand],[10.772,.086,3.941,lead]])
    p.box(0,y,0,w,h,w,c)
  const ring=(y,a)=>[[-a,y,a],[a,y,a],[a,y,-a],[-a,y,-a]]
  loft(p,reliefColour('#794737','slate'),[ring(10.792,1.994),ring(11.041,1.82),
    ring(13.348,.577),ring(13.421,.563)],{smooth:false,caps:true})
  p.box(0,13.428,0,1.19,.096,1.19,lead)
  for(let j=0;j<4;j++){
    const g=face(p,0,0,j*pi/2)
    g.beam(1.983,10.807,1.983,1.815,11.044,1.815,.086,lead)
    g.beam(1.815,11.044,1.815,.556,13.45,.556,.081,lead)
    for(const k of sides)frame(g,.807*k,9.956,1.763,1.286,.42,sand,.058)
    for(let i=-6;i<=6;i++)g.box(i*.27,10.409,1.831,.124,.264,.237,sand)
    const rail=face(g,0,.51)
    for(const y of [13.541,13.888])rail.box(0,y,0,1.042,.031,.035,black)
    for(let i=-2;i<=2;i++){
      const x=.204*i
      for(const k of sides)rail.beam(x,13.527,0,x+k*.1,13.867,0,.018,black)
      rail.ball(x,13.561,0,.034,.034,.034,black)
    }
    rail.cyl(.51,13.802,0,.014,.027,.741,black,10)
    rail.ball(.51,14.114,0,.042,.056,.042,black)
    rail.cyl(.51,14.213,0,.001,.034,.132,black,10)
    pipe(g,[[.51,13.914,.51],[.299,14.025,.299],[.12,14.296,.12],[.02,14.71,.02]],.022,black,[1,0,-1])
  }
  p.cyl(0,14.368,0,.016,.048,1.858,black,12)
  for(const y of [14.816,15.143])p.ball(0,y,0,.078,.09,.078,black)
  p.cyl(0,15.332,0,.001,.042,.282,black,10)
}

function gates(f,lot){
  for(const k of sides){
    const w=(lot-f.w)/2,p=face(f,k*(f.w+w)/2,-.299)
    const h=k<0?2.07:2.46
    p.obstacle(0,0,w,.143)
    for(const j of sides){
      p.box(j*(w/2-.051),h/2-.06,0,.102,h+.22,.157,leaf)
      p.box(0,h/2+j*(h/2-.177),.019,w-.161,.111,.079,leaf)
    }
    if(k<0){
      for(let j=-4;j<=4;j++)p.box((w-.204)*j/9,h/2,-.043,(w-.204)/9-.003,h,.051,red)
      p.beam(-.39,.213,-.097,.39,h-.207,-.097,.092,leaf)
      p.box(0,h+.024,0,w,.062,.228,lead)
      for(const y of [.178,h-.178]){
        p.box(-.273,y,.066,.469,.04,.014,black)
        for(let i=0;i<3;i++)p.ball(-.132-i*.148,y,.076,.007,.007,.006,old)
      }
    }else{
      for(let i=-4;i<=4;i++){
        const y=h+.246-.017*i*i
        p.cyl(i*.098,y/2,0,.012,.012,y,black,9)
        p.cyl(i*.098,y,0,.002,.029,.111,black,8)
      }
      pipe(p,samples(20,t=>[.92*t-.46,h+.155-.37*(t*2-1)**2,0]),.023,black,[0,0,1])
    }
  }
}

export function castleFront(f,{model,front},lot){
  entrance(front)
  for(const k of sides)bayWindow(model,front,k)
  for(const [i,b] of [4.063,6.948].entries()){
    const spring=b+(i?1.349:1.397)
    sash(front,'landing-'+i,.844,b,spring,false,0)
    for(const k of sides)for(const j of sides)
      sash(front,'room-'+i+'-'+k+'-'+j,.807,b,spring,false,k*bay+j*.512)
  }
  front.box(0,6.514,.019,f.w,.173,.114,sand)
  for(let i=-19;i<=19;i++){
    const x=i*.247
    front.box(x,6.516,.077,.172,.083,.014,brick)
    front.box(x,6.516,.09,.064,.064,.018,black,0,pi/4)
  }
  for(const y of [6.407,6.622,8.998,9.223])front.box(0,y,.016,f.w,.064,.176,chalk)
  for(let i=-2;i<=2;i++){
    const x=i*2.251
    front.box(x,8.842,.066,.703,.222,.207,chalk)
    for(let j=-1;j<=1;j++)front.box(x+.212*j,8.736,.091,.133,.154,.269,sand)
  }
  gutter(f,{path:[[-4.93,9.247,.117],[1.04,9.247,.117]]})
  for(const x of [-1.136,4.692]){
    const y=x<0?9.229:10.725
    downpipe(f,{path:[[x,y,.203],[x,y-.284,.203],[x,y-.398,.139],
      [x,3.923,.139],[x,3.756,.223],[x,3.089,.223],[x,2.962,.141],
      [x,.244,.141],[x,.124,.298]],head:false,radius:.048})
  }
  turret(f)
  gates(f,lot)
}
