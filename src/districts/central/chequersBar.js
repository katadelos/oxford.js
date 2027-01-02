// The Chequers, 1911. Hall's Oxford Brewery, premises department,
// drawing 67/C/6/2 (April 1952, OCC 52/02279/A_H, 812464 p.3).
// The work in colour is across the yard. Read the black plan back
// through the unaltered western range for the canted servery, service
// opening, fitted benches and three distinct hearth positions. Compare
// 14/01188/LBC, 1467423, for the contrasting lounge and club fireplaces,
// and the different wall finishes. Stock, tables and detail inferred.
// No bar upstairs (application 72/24755/A_H).
import {placed} from '../../core/placement.js'
import {face,sides,pi} from '../../architecture/range.js'
import {material,boardColour,reliefColour} from '../../architecture/materials.js'
import {samples,sweep,loft,revolve} from '../../architecture/geometry/surfaces.js'
import {upholsteredPanel} from '../../architecture/upholstery.js'
import {counterTop,boardTop,ironPedestal} from '../../architecture/publicBar.js'
import {timber} from '../../architecture/craft/timber.js'
import {crock} from '../../architecture/drinkware.js'
import {cubicPath} from '../../architecture/geometry/curves.js'
import {beerEngine,tankard,goblet} from '../../architecture/innFittings.js'
import {bottle,aleGlass,syphon,whisky} from '../../architecture/barStock.js'
import {picture} from '../../architecture/sittingRoom.js'
import {brass,old,black,nut,elm,ebony,frame,edge,finish,turned,silver} from '../north/lambCabinet.js'
import {changeDish,matchStand} from '../north/eagleRoomDetails.js'

const top=1.017,range=95
const oak=material('wood','#754829'),polish=material('wood','#5f3122')
const ivory=material('paint','#e6dfc8'),green=material('paint','#25463b')
const oxblood=material('paint','#772e24'),iron=material('iron','#383332')
const limestone=material('ashlar','#bba581'),mortar=material('render','#837867')
const tile=material('tile','#884b37'),brick=material('brick','#9d5f46')

function stud(p,x,y,z,r=.009){
  p.cyl(x,y,z,r,r,.008,old,10,0,pi/2)
  p.box(x,y,z+.004,r*1.48,.0018,.002,black)
}

function pull(p,x,y,z){
  for(const k of sides){
    p.cyl(x+.057*k,y,z,.019,.018,.012,old,28,0,pi/2)
    stud(p,x+.057*k,y,z+.009)
  }
  const handle=cubicPath([-.057,0,0],[
    [[-.057,-.026,.022],[-.061,-.041,.034],[-.033,-.041,.034]],
    [[-.011,-.041,.034],[.011,-.041,.034],[.033,-.041,.034]],
    [[.061,-.041,.034],[.057,-.026,.022],[.057,0,0]]],.00028)
  sweep(p,finish(brass),handle.map(([u,v,w])=>[x+u,y+v,z+w]),
    samples(14,t=>[.0054*Math.sin(t*2*pi),.0054*Math.cos(t*2*pi)],true),
    {closed:true,caps:true,smooth:true,range,up:[1,0,0],scale:t=>1+.21*Math.sin(t*pi)**4})
}

function cupboard(p,w){
  p.box(0,.468,0,w,.934,.053,ebony)
  p.box(0,.092,.027,w,.092,.046,oak)
  p.box(0,.422,.05,w-.009,.554,.036,nut)
  frame(p,0,.422,.069,w-.144,.413,elm,.021)
  frame(p,0,.422,.069,w-.171,.385,polish,.008)
  for(const y of [.205,.64]){
    p.box(-w/2+.038,y,.072,.061,.033,.009,old)
    p.cyl(-w/2+.013,y,.079,.008,.008,.043,brass,10)
    stud(p,-w/2+.05,y,.079,.005)
  }
  p.ball(w/2-.052,.618,.091,.017,.017,.026,brass)
  p.box(0,.816,.052,w-.01,.205,.043,oak)
  frame(p,0,.816,.077,w-.091,.142,nut,.017)
  pull(p,0,.837,.083)
}

function pilaster(p,x){
  p.box(x,.461,-.086,.091,.922,.087,polish)
  p.box(x,.146,-.067,.117,.208,.089,ebony)
  p.box(x,.857,-.064,.128,.107,.094,nut)
  for(const y of [.227,.806])p.box(x,y,-.053,.131,.023,.098,oak)
  for(const k of [-1,0,1]){
    p.cyl(x+k*.021,.512,-.041,.007,.007,.483,elm,10)
    for(const y of [.272,.753])p.ball(x+k*.021,y,-.041,.007,.011,.007,elm)
  }
  for(const y of [.194,.859])stud(p,x,y,-.011)
  // Post and fork supporting the rail. The brass collar bears
  // directly on the stem through the projecting mahogany plinth.
  p.cyl(x,.181,.05,.017,.017,.175,old,12,0,pi/2)
  p.cyl(x,.094,.128,.014,.014,.183,brass,12)
  p.cyl(x,.016,.128,.035,.04,.031,old,14)
  p.cyl(x,.181,.128,.029,.029,.039,brass,16,pi/2)
}

function panelled(p,w,n,depth){
  const pitch=(w-.142)/n
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*pitch
    p.box(x,.491,-.11,pitch-.072,.778,.046,nut)
    frame(p,x,.506,-.083,pitch-.171,.604,polish,.026)
    frame(p,x,.506,-.082,pitch-.194,.577,elm,.009)
    p.box(x,.506,-.081,pitch-.235,.526,.019,oak)
  }
  for(let i=0;i<=n;i++)pilaster(p,(i-n/2)*pitch)
  p.obstacle(0,-depth/2,w-.135,depth-.074)
}

// Sweep the whole carcass round the two 45 degree shoulders. The
// projecting drip edge, brass stringing and foot rail take the same
// mitres. At the gate the end grain and drawer ends come into view.
function counter(p,outline,depth){
  const path=outline.map(([x,z])=>[x,0,z])
  const band=(c,section)=>sweep(p,finish(c),path,section,{closed:true,caps:true,range})
  band(polish,[[-depth+.097,0],[-.105,0],[-.105,.957],[-depth+.097,.957]])
  band(ebony,[[-.151,0],[-.039,0],[-.039,.091],[-.048,.098],[-.056,.109],[-.151,.109]])
  band(oak,[[-.145,.854],[-.05,.854],[-.047,.872],[-.034,.886],[-.034,.911],
    [-.024,.914],[-.024,.922],[-.009,.938],[-.009,.957],[-.145,.957]])
  counterTop(p,{path,depth,level:top,colour:polish,string:brass})
  const rail=samples(32,t=>[.128+.019*Math.sin(t*2*pi),.181+.019*Math.cos(t*2*pi)],true)
  sweep(p,finish(brass),path,rail,{closed:true,smooth:true,caps:true,range})
}

// A pair of glazed, mirrored shelves at the end of the service room.
// The second face of the servery looks through into the lounge.
function shelves(p){
  p.box(0,.474,.169,1.586,.948,.321,ebony)
  p.obstacle(0,.19,1.574,.372)
  p.box(0,.962,.218,1.596,.063,.438,nut)
  for(const k of sides)cupboard(face(p,.392*k,.317),.781)
  silver(p,0,1.694,.083,1.371,1.31)
  for(const k of sides){
    const x=k*.739
    p.box(x,1.701,.111,.109,1.428,.205,ebony)
    turned(p,x,.986,.242,polish,[[0,.067],[.043,.067],[.072,.056],[.109,.043],[.157,.069],
      [.226,.045],[.275,.026],[.319,.051],[.961,.04],[1.007,.056],[1.084,.036],[1.148,.057],
      [1.223,.066],[1.239,.041],[1.291,.059],[1.353,.084],[1.389,.089]])
    for(const y of [1.103,1.297,2.091,2.266])p.cyl(x,y,.24,.056,.056,.011,brass,18)
  }
  for(const [i,h] of [1.464,1.907].entries()){
    p.box(0,h-.017,.214,1.39,.034,.258,polish)
    edge(p,0,h-.038,.342,1.387,nut)
    for(const k of [-1,0,1]){
      p.cyl(k*.641,h+.048,.33,.006,.007,.104,brass,10)
      p.ball(k*.641,h+.098,.33,.011,.011,.011,old)
    }
    p.cyl(0,h+.078,.33,.006,.006,1.291,brass,12,pi/2)
    for(let j=-4;j<=4;j++)bottle(p,j*.138,h,.202,5+j+i)
  }
  p.box(0,2.414,.179,1.61,.092,.342,polish)
  edge(p,0,2.42,.351,1.604,elm)
  p.box(0,2.496,.186,1.664,.038,.379,nut)
  for(let i=0;i<4;i++)tankard(p,-.522+i*.148,.993,.233,false,-.33)
  for(let i=0;i<3;i++)syphon(p,.163+i*.182,.994,.26,.42*i)
}

function servery(f){
  counter(f,[[-5.696,-2.02],[-4.21,-2.02],[-3.67,-2.56],[-3.67,-4.05]],.599)
  panelled(face(f,-4.953,-2.02),1.486,2,.599)
  panelled(face(f,-3.94,-2.29,pi/4),Math.SQRT2*.54,1,.599)
  panelled(face(f,-3.67,-3.305,pi/2),1.49,2,.599)
  for(const k of sides){
    cupboard(face(f,-5.059+k*.316,-2.515,pi),.628)
    cupboard(face(f,-4.159,-3.411+k*.319,-pi/2),.629)
  }
  // A blind panel across the narrowing corner between the two drawer
  // runs. Its seat follows the inside offset of the same 45° shoulder.
  const inset=.502,half=inset/Math.SQRT2,w=Math.SQRT2*.54-2*inset*Math.tan(pi/8)
  const cheek=face(f,-3.94-half,-2.29-half,-3*pi/4)
  cheek.box(0,.474,.015,w,.948,.03,nut)
  cheek.box(0,.097,.04,w-.031,.082,.02,ebony)
  cheek.box(0,.537,.038,w-.089,.644,.016,oak)
  frame(cheek,0,.537,.041,w-.078,.689,elm,.015)
  frame(cheek,0,.537,.05,w-.103,.652,nut,.01)
  for(const k of sides)cheek.box(k*(w/2-.011),.474,.033,.022,.948,.053,polish)
  for(const end of [face(f,-3.974,-4.042,pi),face(f,-5.692,-2.32,-pi/2)]){
    end.box(0,.478,0,.504,.951,.027,polish)
    frame(end,0,.497,.021,.361,.681,elm,.019)
    frame(end,0,.497,.024,.311,.631,oak,.012)
  }
  // The centre tongue and the glass share the Roebuck stroke. With
  // the keeper at (-4.875,-2.903) the bearing lies at (-5.02,-2.413).
  beerEngine(f,-5.02,top,-2.454,3,1)
  changeDish(f,-4.053,top,-2.545)
  matchStand(f,-4.25,top,-2.212)
  for(const k of sides)whisky(f,-3.871+.091*k,top,-3.896,0)
  shelves(face(f,-6.681,-2.803,pi))
}

function hatch(p){
  // Taller screens at the ends let staff put glasses between the
  // rooms without exposing the cellar steps beyond the serving shelf.
  counter(p,[[-1.172,0],[1.172,0]],.463)
  panelled(p,2.344,4,.463)
  for(const x of [-.873,-.291,.291,.873])cupboard(face(p,x,-.36,pi),.579)
  for(const k of sides){
    p.box(k*1.115,1.836,-.143,.112,1.681,.275,ebony)
    p.box(k*1.115,2.476,-.13,.179,.093,.31,oak)
    for(let i=0;i<5;i++){
      const x=k*(.594+.085*i)
      turned(p,x,top,-.122,nut,[[0,.032],[.056,.034],[.087,.022],[.134,.016],
        [.199,.028],[.248,.019],[.283,.031],[.312,.014],[.698,.013],
        [.817,.027],[.867,.018],[.935,.035],[.979,.036]])
    }
    p.box(.796*k,1.997,-.12,.553,.047,.124,polish)
    for(let j=0;j<3;j++)aleGlass(p,k*(.571+.111*j),top,-.328,0)
  }
  p.box(0,2.335,-.111,2.348,.665,.105,ebony)
  for(let j=-3;j<=3;j++){
    p.box(.312*j,2.265,-.052,.291,.399,.035,nut)
    frame(p,.312*j,2.263,-.035,.227,.328,oak,.016)
    // Alternate stained and unstained oak in the raised lozenges.
    for(const k of sides)for(const i of sides)
      p.box(.312*j+.051*k,2.264+.051*i,-.026,.096,.096,.017,i===k?elm:ebony)
  }
  p.box(0,2.486,-.056,2.341,.068,.211,nut)
  edge(p,0,2.454,.047,2.34,oak)
  p.box(0,1.993,-.069,2.32,.078,.198,polish)
  edge(p,0,1.966,.021,2.317,oak)
}

function mantel(p,room){
  // Slip and grate stand clear of the flue wall. Spring the rubbed
  // brick head over the blade of the cast hood, without a flat back
  // at the springing. The club has dressed stone on the outer jambs.
  const club=room==='club',lounge=room==='lounge',h=club?4.75:2.837
  const body=club?limestone:lounge?ebony:oak
  p.box(0,h/2,.057,1.662,h,.114,body)
  p.box(0,(h+1.204)/2,.243,1.662,h-1.204,.271,club?limestone:lounge?ebony:polish)
  p.box(0,.026,.433,1.735,.052,.866,stoneSlab)
  p.obstacle(0,.385,1.687,.767)
  p.box(0,.559,.146,.837,1.027,.047,iron)
  const arc=samples(20,t=>[-.397+.794*t,.727+.138*4*t*(1-t)])
  loft(p,finish(mortar),[.169,.431].map(z=>[...arc,[.397,1.252],[-.397,1.252]].map(([x,y])=>[x,y,z])),
    {smooth:false,caps:true,range})
  for(const k of sides){
    p.box(k*.565,.634,.259,.346,1.159,.31,mortar)
    p.box(k*.747,.654,.301,.17,1.223,.391,body)
    for(let i=0;i<15;i++){
      const y=.098+i*.075
      for(const [x,w] of (i%2?[[.475,.164],[.61,.085]]:[[.431,.078],[.573,.163]]))
        p.box(k*x,y,.31,w,.068,.258,i%4?brick:tile)
    }
    if(club){
      for(let i=0;i<4;i++)p.box(.767*k,.183+i*.301,.48,.286,.291,.134,limestone)
    }else{
      p.box(.745*k,.652,.507,.211,1.11,.063,body)
      frame(p,.745*k,.656,.539,.111,.859,nut,.024)
      for(const y of [.145,1.166])p.box(.745*k,y,.508,.243,.139,.129,body)
    }
  }
  for(let i=0;i<13;i++){
    const wedge=t=>{
      const x=-.397+.794*t,y=.727+.552*t*(1-t),a=Math.atan(.552*(2*t-1)/.794)
      return [[x,y],[x+.165*Math.sin(a),y+.165*Math.cos(a)]]
    }
    const profile=[...wedge((i+.04)/13),...wedge((i+.96)/13).reverse()]
    loft(p,finish(i%3?brick:tile),[.172,.447].map(z=>profile.map(([x,y])=>[x,y,z])),
      {smooth:false,caps:true,range})
  }
  // Carry whole courses over the arch. In the spandrels the lower
  // edge of each cut brick dies behind the projecting arch ring.
  for(let j=0;j<5;j++){
    const n=j%2?5:4,pitch=.798/n
    const bottom=.842+.075*j
    for(let i=0;i<n;i++){
      const a=(i-n/2)*pitch+.003,b=a+pitch-.006
      const low=x=>Math.max(bottom,.998-1.177*x*x)
      const head=bottom+.068
      if(low(a)>=head||low(b)>=head)continue
      loft(p,finish((i+j)%4?brick:tile),[.413,.439].map(z=>[
        [a,low(a),z],[b,low(b),z],[b,head,z],[a,head,z]]),
      {smooth:false,caps:true,range})
    }
  }
  // The lounge shelf dies into the planked cheek of the cellar stair.
  const width=lounge?1.743:1.81
  for(const y of [1.227,1.273])p.box(0,y,.312,width-.02,.05,.502,body)
  if(club)p.box(0,1.332,.339,1.81,.071,.591,body)
  else boardTop(face(p,0,.339),{width,depth:.591,level:1.3675,thickness:.071,corner:.021,
    round:.011,colour:body})
  edge(p,0,1.263,.568,width-.022,body)
  for(const k of sides){
    const x=.259*k
    p.box(x,.246,.449,.046,.416,.047,black)
    p.box(x,.161,.335,.035,.039,.249,black)
    p.beam(x,.153,.321,x,.307,.121,.033,iron)
    p.ball(x,.458,.451,.032,.032,.032,brass)
    p.box(.655*k,.097,.55,.036,.101,.391,iron)
    p.cyl(.655*k,.139,.724,.017,.019,.181,brass,12)
    p.ball(.655*k,.229,.724,.027,.027,.027,old)
  }
  p.box(0,.094,.732,1.324,.084,.034,iron)
  p.cyl(0,.168,.732,.012,.012,1.32,brass,14,pi/2)
  for(let i=-8;i<=8;i++)stud(p,.074*i,.099,.751)
  p.box(0,.082,.346,.489,.042,.282,black)
  pull(p,0,.101,.488)
  for(let i=0;i<4;i++)p.box(0,.151+i*.068,.447,.537,.021,.021,iron)
  for(let i=-3;i<=3;i++){
    p.box(i*.071,.143,.318,.015,.028,.221,black)
    p.ball(i*.065,.178,.324,.049,.045,.062,{gas:'#cf552a'})
    for(let j=0;j<3;j++)p.box(i*.061,.22+j*.06,j%2?.34:.259,.083,.072,.102,iron,i*1.31,.33*j,.43)
  }
  // Preserve the row of crocks on the lounge shelf in photo 1467423.
  if(lounge){
    for(let i=-3;i<=3;i++){
      const x=i*.206
      crock(p,{x,y:1.3675,z:.506,body:i%2?ivory:green,band:i%2?green:ivory,
        height:[.18,.21,.19,.222,.19,.21,.18][i+3],radius:i%2?.079:.084})
    }
  }else{
    p.box(0,2.446,.403,1.697,.061,.054,body)
    picture(p,0,1.851,.379,club?3:0,.955,2.441)
    for(const k of sides)goblet(p,.674*k,1.368,.512)
  }
}

const stoneSlab=material('ashlar','#77695b')
// The deep drawn buttons in the lounge photograph (1467423, upper
// right) suggest a tied leather back. The covers, spacing and fitted
// seat rails in 1911 are inferred, with a plain box underneath.
function bench(p,w,n,pad){
  p.obstacle(0,-.038,w,.546)
  p.box(0,.192,-.027,w,.384,.467,polish)
  p.box(0,.519,-.269,w,1.038,.058,nut)
  const rake=.102,depth=.455,thickness=.059
  const land=.737,back=-.218
  for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*w/n,q=face(p,x,0),bay=w/n
    frame(p,x,.219,.208,bay-.092,.232,oak,.025)
    const end=j===0||j===n-1
    const width=bay-.004-(end?.081:0),offset=j===0?.0405:j===n-1?-.0405:0
    q.box(offset,.393,.024,width,.02,.438,nut)
    upholsteredPanel(q,{origin:[offset,.403,.027],width,depth:.426,thickness:.038,
      roll:.023,crown:.016,colour:pad})
    for(let i=0;i<Math.floor(width/.058);i++)
      q.ball(offset-width/2+.03+i*.058,.393,.243,.0047,.0047,.0038,old)
    // Each tack is sunk through a fold. Alternate the centre-row ties
    // with those above and below to give the panels a diamond set.
    const spacing=width/3
    const buttons=[-1,1].flatMap(k=>[-spacing,0,spacing].map(u=>[u,k*.125]))
    buttons.push([-spacing/2,0],[spacing/2,0])
    upholsteredPanel(q,{origin:[offset,land,back],width,depth,thickness,crown:.029,
      roll:.035,buttons,back:true,rake,colour:pad})
    // Wedge-shaped packing carries the rake back to the wall board.
    loft(q,reliefColour(nut),[-1,1].map(k=>{
      const x=k*(bay-.01)/2
      return [[x,.451,-.24],[x,.451,-.189],[x,.512,-.195],[x,.954,-.24]]
    }),{range,caps:true,smooth:false})
  }
  p.box(0,1.006,-.238,w+.015,.076,.147,oak)
  edge(p,0,.989,-.163,w,elm)
  boardTop(placed(p,0,-.238,0,0),{width:w+.03,depth:.169,level:1.063,
    thickness:.019,corner:.016,round:.006,colour:oak})
  for(const k of sides){
    const x=k*(w/2-.043)
    timber(p,[x,0,.187],[x,.635,.187],{width:.065,depth:.07,colour:nut,chamfer:.006})
    const arm=placed(p,x,-.005,0,0)
    boardTop(arm,{width:.077,depth:.517,level:.68,thickness:.047,corner:.036,
      round:.015,colour:polish})
    timber(p,[x,.414,-.208],[x,.944,-.253],{width:.076,depth:.069,colour:nut,chamfer:.006})
    p.box(x,.955,-.244,.078,.027,.075,oak)
    p.box(x,.37,-.006,.068,.058,.379,nut)
  }
}

function chair(p){
  const trace=[[0,.019],[.006,.022],[.02,.023],[.039,.022],[.045,.018],[.057,.016],
    [.161,.018],[.177,.02],[.184,.023],[.192,.025],[.198,.025],[.212,.021],[.22,.019],
    [.233,.02],[.258,.026],[.264,.025],[.272,.02],[.309,.017],[.319,.02],[.323,.024]]
  p.obstacle(0,0,.433,.433)
  boardTop(face(p,0,.026),{width:.449,depth:.381,level:.455,thickness:.042,corner:.042,
    round:.01,colour:oak,dish:.012})
  for(const k of sides){
    const x=k*.178
    revolve(p,boardColour(nut,([a,h,b])=>[h,a+b]),trace,
      {x,z:.174,range,caps:true,creases:[4,10,15],tolerance:.00017})
    timber(p,[x,.323,.174],[x,.413,.174],{width:.049,depth:.049,colour:nut,chamfer:.003})
    timber(p,[x,0,-.159],[x,.932,-.23],{width:.045,depth:.045,colour:oak,chamfer:.004})
    timber(p,[x,.369,-.163],[x,.369,.15],{width:.03,depth:.088,colour:nut,chamfer:.003})
    const az=k>0?.174:-.18
    timber(p,[-.154,.369,az],[.154,.369,az],{width:.088,depth:.028,colour:oak,chamfer:.003})
    p.cyl(x,.188,.001,.013,.013,.315,oak,18,0,pi/2)
    for(const z of [-.145,.14])p.cyl(x,.188,z,.017,.017,.009,nut,18,0,pi/2)
    p.ball(x,.933,-.23,.0225,.018,.0225,nut)
    for(const y of [.346,.39])p.cyl(x,y,.198,.004,.004,.002,oak,14,0,pi/2)
  }
  const bow=(x,h)=>-.159-.071*h/.932-.019*(1-(x/.156)**2)
  for(const [h,d] of [[.864,.046],[.601,.023]]){
    const path=samples(14,t=>{const x=(2*t-1)*.156;return [x,h,bow(x,h)]})
    sweep(p,boardColour(nut,([x,y])=>[x,y]),path,
      [[-.017,-d],[.014,-d],[.017,-d+.004],[.017,d-.004],[.014,d],[-.017,d]],
      {range,closed:true,caps:true,crease:pi})
  }
  for(let i=-2;i<=2;i++){
    const x=i*.061
    timber(p,[x,.624,bow(x,.624)],[x,.818,bow(x,.818)],
      {width:.022,depth:.018,colour:oak,chamfer:.004,stop:.009})
  }
}

function table(p,w,d,stock=false){
  p.obstacle(0,0,w,d)
  ironPedestal(p,{height:.683,foot:.236,iron,dark:black,stud:old})
  boardTop(p,{width:w-.02,depth:d-.02,level:.718,thickness:.035,corner:.021,round:.005,colour:nut})
  boardTop(p,{width:w+.018,depth:d+.018,level:.762,thickness:.044,corner:.031,round:.009,colour:oak})
  const a=w/2-.017,b=d/2-.017
  sweep(p,boardColour(elm,([x,h,z])=>[x+z,h]),[[-a,.716,b],[a,.716,b],[a,.716,-b],[-a,.716,-b]],
    [[-.013,-.018],[.007,-.018],[.011,-.014],[.012,-.011],[.011,-.008],
      [.009,-.006],[.009,-.002],[.007,0],[-.013,0]],
    {loop:true,closed:true,range})
  if(stock){
    tankard(p,-.204,.762,.094,true,-.545)
    aleGlass(p,.151,.762,.113,.615)
  }
}

// The little bell is anchored to the till shelf by the rim of
// its foot, above a drawer with a brass bale handle.
function till(p){
  p.box(0,.087,.004,.435,.172,.412,ebony)
  p.box(0,.092,.212,.397,.113,.015,polish)
  pull(p,0,.114,.225)
  p.box(0,.178,0,.446,.029,.427,nut)
  p.box(0,.196,0,.429,.013,.413,green)
  turned(p,.117,.203,.055,old,[[0,.052],[.011,.058],[.018,.046],[.024,.027],
    [.037,.032],[.044,.055],[.051,.053],[.072,.037],[.083,.017],[.089,.009]])
  p.ball(.117,.303,.055,.016,.014,.016,brass)
  for(let i=-1;i<=1;i++)stud(p,.124*i,.161,.218)
}

function pubSeats(f){
  // The north tap window benches stop short of the path from the
  // door to the stair and of the service wicket opposite it.
  bench(face(f,-1.734,-.56,pi),2.446,4,green)
  table(face(f,-1.641,-1.226),.69,.69)
  chair(face(f,-1.641,-1.892))
  bench(face(f,-1.949,-5.876),1.018,2,green)
  table(face(f,-1.911,-5.191),.657,.664,true)
  bench(face(f,-6.463,-.563,pi),1.693,3,green)
  table(face(f,-6.752,-1.245),.613,.648,true)
  // A separate booth off the lounge, its high back returning
  // along the partition to the hall (external entrance at −8.91).
  bench(face(f,-11.552,-4.568,pi/2),1.618,2,oxblood)
  table(face(f,-10.87,-4.635),.73,.73)
  chair(face(f,-10.188,-4.635,-pi/2))
  bench(face(f,-10.505,-3.104,pi),1.99,3,oxblood)
  // Keep the club entry and the length of the eastern aisle clear.
  table(face(f,-19.01,-5.48),.76,.76)
  table(face(f,-17.029,-5.48),.73,.77,true)
  for(const k of sides){
    chair(face(f,-19.01+k*.7,-5.48,-k*pi/2))
    chair(face(f,-17.029+k*.669,-5.48,-k*pi/2))
  }
  bench(face(f,-19.144,-6.85),3.767,6,oxblood)
  bench(face(f,-19.503,-3.401,pi),3.146,5,oxblood)
  for(const x of [-18.713,-20.138]){
    const t=face(f,x,-6.234)
    table(t,.612,.51,true)
    matchStand(t,.08,.762,-.161)
  }
}

// Hanging chequered shield by the tall club-room windows. See the
// right hand photograph on the lower row of 1467423. Keep the visible
// chequer and omit the later brewery notices and painted menu panels.
function chequer(p){
  const path=[[-.341,.303],[.341,.303],[.319,-.172],[.24,-.29],[0,-.454],[-.24,-.29],[-.319,-.172]]
  loft(p,finish(polish),[-.046,.033].map(z=>path.map(([x,y])=>[x,y,z])),{caps:true,smooth:false,range})
  for(const k of sides){
    const q=face(p,0,.033*k,k<0?pi:0)
    sweep(q,finish(old),path.map(([x,y])=>[x*.906,y*.901,.01]),
      [[-.01,-.014],[-.01,.007],[0,.014],[.01,.009],[.01,-.011]],
      {up:[0,0,1],loop:true,closed:true,range})
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)
      q.box(i*.097,j*.097,.008,.096,.096,.019,(i+j)%2?ebony:ivory)
    for(const y of [-.303,-.255])q.box(0,y,.009,y<-.272?.093:.174,.046,.02,ebony)
    q.ball(k*.257,.206,.047,.017,.017,.015,brass)
    p.cyl(k*.209,.448,0,.009,.009,.309,old,12)
    p.ball(k*.209,.343,0,.021,.024,.021,brass)
  }
  p.box(-.121,.608,0,1.179,.058,.07,ebony)
  p.beam(-.695,.198,0,-.282,.602,0,.038,iron)
  p.box(-.679,.399,0,.049,.491,.153,black)
  p.ball(.445,.608,0,.054,.059,.054,old)
}

export function chequersBar(f){
  servery(f)
  hatch(face(f,-7.876,-3.945,-pi/2))
  till(placed(f,-7.734,-4.799,pi/2,top))
  mantel(face(f,-.23,-3,-pi/2),'tap')
  mantel(face(f,-8.95,-6.58),'lounge')
  mantel(face(f,-21.92,-5.15,pi/2),'club')
  pubSeats(f)
  chequer(placed(f,-18.146,-3.764,pi/2,2.895))
}
