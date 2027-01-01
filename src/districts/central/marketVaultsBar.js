// 134 High Street, Market Vaults Hotel. No inventory of Allen's bar
// located. Compare the curved mahogany counter, fluted pilasters and
// three mirrored bays at the George, Soho (1897, NHLE 1395110). The
// short returns, stepped cornice and all the loose stock are inferred.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {panel} from '../../architecture/craft/oak.js'
import {aleGlass,bottle,whisky,syphon} from '../../architecture/barStock.js'
import {beerEngine,tankard,goblet} from '../../architecture/innFittings.js'
import {changeDish,matchStand} from '../north/eagleRoomDetails.js'
import {old,brass,black,ebony,elm,nut,finish,edge,turned,pipe,silver,frame} from '../north/lambCabinet.js'

const mahogany=material('wood','#6d301f'),copper=material('brass','#c46a3f')
const cream=material('paint','#f0e2c3'),green=material('paint','#265249')
const range=95,top=1.017

// Flush cupboard doors on the keeper's side. Each drawer pull swings
// on a pair of screw eyes with a little stop plate behind the bow.
function press(p,w){
  panel(placed(p,0,0,0,.096),{width:w-.007,height:.578,colour:mahogany})
  p.box(0,.777,.003,w-.007,.195,.047,nut)
  frame(p,0,.777,.028,w-.088,.134,elm,.011)
  p.box(0,.788,.029,.166,.064,.006,old)
  for(const k of sides){
    p.cyl(.061*k,.798,.042,.013,.017,.024,brass,12,0,pi/2)
    p.cyl(.061*k,.798,.055,.006,.006,.005,black,8,0,pi/2)
    const x=-w/2+.009,y=.377+k*.19
    p.cyl(x,y,.017,.007,.007,.062,old,10)
    p.ball(x,y+.031,.017,.007,.007,.007,brass)
  }
  pipe(p,[[-.061,.798,.051],[-.061,.768,.063],[-.052,.756,.068],
    [.052,.756,.068],[.061,.768,.063],[.061,.798,.051]],.005,brass,[0,0,1])
  p.ball(w/2-.041,.601,.028,.018,.018,.022,brass)
}

function counter(f){
  const p=face(f,-.055,-5.68)
  p.obstacle(0,0,2.79,.566)
  p.obstacle(0,.309,2.51,.053)
  p.box(0,.46,0,2.58,.92,.284,ebony)
  p.box(0,.058,.003,2.663,.116,.373,ebony)
  p.box(0,.894,.003,2.649,.082,.374,nut)
  const pitch=.498
  for(let j=-2;j<=2;j++){
    const x=j*pitch
    panel(placed(p,x,.14,0,.108),{width:pitch-.006,height:.747,colour:mahogany})
    press(face(p,x,-.151,pi),pitch)
  }
  for(const k of sides)panel(placed(p,k*1.291,0,k*pi/2,.114),
    {width:.353,height:.741,style:'raised',colour:mahogany})
  for(let j=0;j<6;j++){
    const x=(j-2.5)*pitch
    p.box(x,.49,.161,.095,.756,.075,nut)
    for(const h of [.179,.791]){
      p.box(x,h,.174,.117,.129,.085,mahogany)
      p.box(x,h,.218,.076,.076,.012,nut,0,pi/4)
      p.ball(x,h,.223,.025,.025,.012,old)
    }
    for(let i=-1;i<=1;i++){
      const u=x+i*.022
      p.box(u,.487,.199,.011,.441,.004,ebony)
      for(const k of sides)p.cyl(u,.487+k*.22,.199,.0055,.0055,.004,ebony,10,0,pi/2)
    }
    // The outer and inner sockets bear on the same blocks. Stop the
    // rail short of the end panels where the passage turns the corner.
    if(j===1||j===4)continue
    p.cyl(x,.179,.264,.015,.017,.098,old,12,0,pi/2)
    p.cyl(x,.179,.228,.04,.042,.022,brass,16,0,pi/2)
    p.cyl(x,.179,.305,.031,.031,.054,old,16,pi/2)
    p.cyl(x,.179,.305,.032,.032,.009,brass,16,pi/2)
    turned(p,x,0,.305,brass,[[0,.03],[.013,.03],[.018,.017],[.035,.012],
      [.12,.012],[.14,.02],[.157,.02]])
  }
  p.cyl(0,.179,.305,.019,.019,2.565,brass,20,pi/2)
  for(const k of sides)p.ball(k*1.284,.179,.305,.022,.022,.022,brass)

  // Two quarter-circles turn the bullnose and its narrow brass inlay
  // round the ends. Scribe the bed moulding from the same centres.
  function rim(y,r){
    const bend=k=>samples(10,t=>{
      const a=pi/2*(k<0?1-t:t)
      return [k*(1.205+r*Math.sin(a)),y,.093+r*Math.cos(a)]
    })
    return [[-1.205-r,y,-.28],...bend(-1),...bend(1),[1.205+r,y,-.28]]
  }
  course(p,finish(nut),rim(.873,.095),profile(-.027).projection(.035).astragal(.006)
    .cymaReversa(.036,.033).fillet(.018).points,{range})
  loft(p,finish(mahogany),[rim(.931,.141),rim(.996,.153),rim(top,.15)],{caps:true,range,smooth:false})
  sweep(p,finish(nut),rim(.93,.151),[[-.018,0],[.018,0],[.029,.007],[.029,.018],
    [.022,.023],[.023,.045],[.035,.05],[.039,.061],[.037,.075],[.029,.084],
    [.019,.087],[-.01,.087]],{closed:true,caps:true,range})
  pipe(p,rim(.966,.175),.0035,brass)
  // The 140 mm trough ends 234.5 mm ahead of the keeper. Its little
  // extension and both under-braces stop inside the rolled metal lip.
  f.obstacle(.6195,-5.9905,1.108,.06)
  f.box(.6195,.997,-5.988,1.108,.04,.056,mahogany)
  for(const k of sides){
    const x=.6195+k*.442
    f.beam(x,.779,-5.855,x,.979,-5.996,.022,black)
  }
  beerEngine(f,.6195,top,-5.806,4,1,.14)
  changeDish(f,-.977,top,-5.563)
  matchStand(f,-.183,top,-5.498)
  tankard(f,-1.235,top,-5.694,false,1.32)
}

// Compare the three-legged planished copper tea urn in Duparquet,
// Huot & Co., 1883 catalogue p.40. Leave enough space for a saucer
// between the two front feet and for a cup beneath the tap.
function urn(p){
  for(let i=0;i<3;i++){
    const q=face(p,0,0,pi*(1+2*i/3))
    q.beam(0,.015,.157,0,.14,.113,.021,old)
    q.ball(0,.013,.156,.023,.013,.023,brass)
    q.cyl(0,.157,.116,.016,.016,.059,brass,12)
  }
  turned(p,0,.119,0,copper,[[0,.105],[.009,.127],[.019,.127],[.024,.121],
    [.078,.121],[.085,.127],[.096,.123],[.331,.123],[.334,.129],[.345,.129],
    [.35,.121],[.361,.121]],36)
  for(const y of [.137,.201,.458])p.cyl(0,y,0,.13,.13,.005,old,36)
  for(let i=0;i<24;i++){
    const q=face(p,0,0,i*pi/12)
    q.box(0,.17,.121,.02,.02,.004,ebony,0,pi/4)
    q.ball(0,.17,.124,.004,.004,.003,brass)
  }
  turned(p,0,.48,0,copper,[[0,.129],[.007,.13],[.015,.116],[.036,.097],
    [.057,.057],[.062,.015]],36)
  turned(p,0,.537,0,brass,[[0,.026],[.013,.023],[.017,.009],[.031,.008],
    [.039,.017],[.054,.02],[.066,.008]])
  for(const k of sides){
    const q=face(p,0,0,k*pi/2)
    pipe(q,[[0,.3,.12],[0,.312,.154],[0,.353,.17],[0,.4,.17],[0,.403,.122]],
      .009,old,[1,0,0])
    q.cyl(0,.369,.17,.016,.016,.059,ebony,14)
  }
  p.cyl(0,.235,.123,.026,.031,.022,old,16,0,pi/2)
  p.cyl(0,.235,.169,.011,.013,.091,brass,16,0,pi/2)
  turned(p,0,.179,.21,brass,[[0,.012],[.009,.013],[.015,.01],[.048,.013],
    [.054,.017],[.078,.018],[.082,.009],[.099,.006]])
  p.cyl(0,.277,.21,.006,.006,.067,ebony,12,pi/2)
  for(const k of sides)p.ball(k*.032,.277,.21,.009,.01,.009,brass)
}
function cup(p){
  turned(p,0,0,0,cream,[[0,.034],[.006,.037],[.015,.069],[.018,.076],
    [.021,.075],[.017,.057],[.009,.035]],24)
  turned(p,0,.009,0,cream,[[0,.024],[.005,.025],[.018,.041],[.045,.048],
    [.064,.047],[.064,.044],[.042,.045],[.013,.03],[.006,.018]],24)
  for(const y of [.057,.062])turned(p,0,y,0,green,[[0,.0485],[.002,.0485],[.002,.046],[0,.046]])
  pipe(p,[[.042,.059,0],[.062,.062,0],[.073,.05,0],[.068,.034,0],[.04,.025,0]],.004,cream,[0,0,1])
}

function shelf(p,h){
  p.box(0,h-.017,.182,.817,.034,.234,nut)
  edge(p,0,h-.041,.293,.814,elm)
  for(const k of sides){
    const x=k*.345
    turned(p,x,h,.271,old,[[0,.015],[.009,.014],[.014,.006],[.074,.006],[.082,.012],[.09,.007]])
  }
  p.cyl(0,h+.068,.271,.005,.005,.701,brass,10,pi/2)
}

// A silvered fan over each plate. Raise the middle crest to leave
// the lower shelf clear over the lid and handles of the copper urn.
function fan(p,r){
  const arc=(a,z)=>samples(32,t=>[-a*Math.cos(t*pi),2.167+a*Math.sin(t*pi),z])
  const head=2.174+r
  loft(p,finish(mahogany),[.041,.294].map(z=>[...arc(r,z),
    [r,head,z],[-r,head,z]]),{range,caps:true,smooth:false})
  loft(p,finish(material('iron','#85a29c')),[arc(r,.081),arc(r,.071)],{range,caps:true})
  for(let i=1;i<8;i++){
    const a=i*pi/8,x=Math.cos(a),y=Math.sin(a)
    p.beam(.109*x,2.167+.109*y,.086,r*x,2.167+r*y,.086,.008,cream)
    p.box((r-.064)*x,2.167+(r-.064)*y,.091,.028,.028,.005,cream,0,a+pi/4)
  }
  for(const a of [.104,r-.039])pipe(p,arc(a,.086),.004,cream,[0,0,1])
  sweep(p,finish(nut),arc(r,.294),[[-.016,-.014],[.042,-.014],[.042,.011],
    [.018,.015],[.009,.033],[-.007,.033],[-.016,.024]],{up:[0,0,1],closed:true,caps:true,range})
  pipe(p,arc(r+.004,.326),.004,brass,[0,0,1])
  p.box(0,2.124,.181,2*r,.088,.271,mahogany)
  edge(p,0,2.124,.314,2*r,nut)
}

function cornice(p,w,h,d){
  p.box(0,h+.023,d/2,w,.086,d,mahogany)
  course(p,finish(nut),[[-w/2,h,0],[-w/2,h,d],[w/2,h,d],[w/2,h,0]],
    profile(-.012).projection(.026).astragal(.006).fillet(.012)
      .cymaRecta(.043,.047).fillet(.011).points,{range})
  p.box(0,h+.093,(d+.058)/2,w+.12,.024,d+.058,ebony)
}

function dresser(f){
  const p=face(f,.175,-7.5),base=.934
  p.obstacle(0,.26,3.25,.52)
  p.box(0,.438,.181,3.087,.876,.362,ebony)
  p.box(0,.049,.207,3.162,.098,.414,nut)
  p.box(0,.905,.26,3.25,.058,.52,mahogany)
  p.box(0,1.522,.027,3.098,1.176,.054,ebony)
  edge(p,0,.873,.481,3.238,nut)
  for(let i=0;i<6;i++)press(face(p,(i-2.5)*.52,.394),.52)
  for(const k of sides){
    panel(placed(p,k*1.546,.213,k*pi/2,.105),{width:.411,height:.751,colour:nut})
    const q=face(p,k*1.04,0)
    silver(q,0,1.509,.073,.815,1.133)
    fan(q,.405)
    cornice(face(p,k*1.08,0),.968,2.573,.343)
    for(const h of [1.337,1.735])shelf(q,h)
    for(let j=-2;j<=2;j++){
      const x=.134*j
      bottle(q,x,1.735,.166,k<0?j+2:5+Math.floor(j/2),'wine',.92)
      if(k<0)bottle(q,x,1.337,.166,j<0?3:0,'beer')
      else if(j<1)syphon(q,x,1.337,.165,j*.38)
      else goblet(q,x,1.337,.168)
      tankard(q,x,base,.177,false,pi/2)
      if(k<0)aleGlass(q,x,base,.407,0)
      else whisky(q,x,base,.378,0)
    }
    for(const u of [.581,1.499]){
      const x=k*u,h=u<1?2.693:2.573
      p.box(x,(h+base)/2,.133,.112,h-base,.211,mahogany)
      p.box(x,.995,.298,.138,.122,.167,ebony)
      p.box(x,(h+2.036)/2,.253,.13,h-2.036,.179,nut)
      turned(p,x,1.052,.291,nut,[[0,.071],[.018,.074],[.032,.058],[.047,.062],
        [.06,.044],[.082,.038],[.119,.052],[.155,.055],[.226,.036],[.254,.047],
        [.284,.035],[.312,.038],[.824,.029],[.852,.045],[.868,.038],[.896,.051],
        [.933,.065],[.945,.057],[.964,.077],[.99,.079]])
      for(const [y,r] of [[1.097,.064],[1.308,.049],[1.904,.047],[1.994,.065]])
        p.cyl(x,y,.291,r,r,.008,brass,18)
      p.box(x,2.09,.25,.158,.102,.247,ebony)
      p.ball(x,2.092,.376,.027,.032,.015,old)
      frame(p,x,2.343,.343,.077,.325,elm,.011)
    }
  }
  silver(p,0,1.509,.073,1.047,1.133)
  fan(p,.527)
  cornice(p,1.303,2.675,.402)
  for(const k of sides)turned(p,k*.58,2.78,.289,nut,[[0,.063],[.018,.066],[.034,.04],
    [.062,.033],[.094,.056],[.124,.049],[.164,.022],[.181,.012]])
  urn(placed(p,-.26,.218,0,base))
  cup(placed(p,-.26,.428,0,base))
  for(const x of [.046,.236,.426])cup(placed(p,x,.413,pi/2,base))
  syphon(p,.39,base,.192,-.31)
  for(let i=0;i<2;i++)bottle(p,.066+.145*i,base,.173,4+i)
}

// One feed from the ceiling rose. A pair of rising stays takes the
// weight of the two globes off the long horizontal supply pipe.
function lights(f){
  const p=face(f,-.055,-5.615)
  turned(p,0,3.194,0,cream,[[0,.039],[.013,.045],[.044,.065],[.054,.099],
    [.071,.11],[.084,.095],[.111,.173],[.126,.188]],24)
  p.cyl(0,2.932,0,.015,.015,.561,old,16)
  p.cyl(0,2.656,0,.014,.014,1.65,brass,16,pi/2)
  for(const h of [2.656,3.085])p.ball(0,h,0,.043,.046,.043,brass)
  for(const k of sides){
    const x=k*.825
    pipe(p,[[0,3.09,0],[x*.71,2.67,0]],.007,old,[0,0,1])
    p.ball(x*.71,2.656,0,.024,.024,.024,old)
    const q=face(p,x,0)
    q.ball(0,2.656,0,.024,.024,.024,brass)
    q.ball(0,2.27,0,.139,.153,.139,{gas:'#ffe4a9',burner:3})
    turned(q,0,2.38,0,brass,[[0,.095],[.017,.114],[.026,.111],[.062,.058],
      [.069,.062],[.082,.034],[.12,.021],[.135,.031],[.147,.019],[.28,.014]])
    q.cyl(0,2.547,.03,.011,.011,.072,old,10,0,pi/2)
    q.ball(0,2.547,.069,.025,.014,.009,ebony)
    for(let i=0;i<4;i++){
      const r=face(q,0,0,i*pi/2)
      pipe(r,[[0,2.12,.029],[0,2.154,.101],[0,2.235,.144],[0,2.312,.144],
        [0,2.394,.105]],.004,brass,[1,0,0])
      r.ball(0,2.394,.109,.009,.009,.008,old)
    }
    turned(q,0,2.061,0,old,[[0,.007],[.014,.017],[.023,.009],[.038,.022],[.055,.045],[.062,.053]])
  }
}

export function marketVaultsBar(f){
  counter(f)
  dresser(f)
  lights(f)
}
