// St Mary's south porch, Virgin and Child. Stations in metres above the
// octagonal plinth. Front and low left photographs give the weight on
// Mary's right leg, the child's bent knees and the mantle caught at the hip.
// The back of the veil and the concealed parts of the arms are inferred.
import {maryStone} from './maryStone.js'
import {carving} from '../../architecture/ornament/relief.js'
import {samples} from '../../architecture/geometry/surfaces.js'

const {sin,cos,PI}=Math,turn=2*PI,sides=[-1,1]
const limestone=maryStone.figure

// Horizontal cuts [height, centre, depth, half width, half depth, fluting].
// The direction of the folds changes as the cloth pulls over the knee.
function form(g,rows,n=18,lobes=0){
  g.skin(rows.map(([y,x,z,w,d,fold=0,phase=0])=>samples(n,t=>{
    const a=turn*t,b=lobes*a+phase
    const r=fold*(.74*cos(b)+.26*sin(2*b)+.37*cos(b-a))
    return [x+(w+r)*sin(a),y,z+(d+r)*cos(a)]
  },true)),true,true,true)
}

// Both heads have their own section traces. Keep the baby's cheek broad,
// set the eyes lower on the skull and shorten the bridge of the nose.
function features(g,baby){
  const recess=g.child(0,0,0,1,0,.54)
  form(g,baby?[
    [-.077,0,.041,.023,.036],[-.07,0,.024,.048,.057],[-.051,0,.009,.067,.077],
    [-.025,0,.003,.077,.088],[0,0,0,.078,.087],[.023,0,-.003,.08,.094],
    [.058,0,-.011,.074,.084],[.082,0,-.013,.052,.061],[.097,0,-.017,.021,.026]
  ]:[
    [-.122,0,.054,.021,.031],[-.113,0,.042,.042,.055],[-.088,0,.023,.059,.077],
    [-.057,0,.014,.074,.091],[-.028,0,.009,.086,.098],[-.008,0,.004,.089,.093],
    [.015,0,.002,.09,.101],[.052,0,-.006,.092,.11],[.083,0,-.015,.086,.104],
    [.113,0,-.018,.062,.073],[.126,0,-.021,.024,.037]
  ],24)
  const q=baby?.84:1
  for(const k of sides){
    const eye=g.child(k*.037*q,0,.088*q,q)
    eye.oval(0,-.002,.002,.02,.008,.009,8)
    eye.child(k*.002,-.004,.01,1,0,.54).oval(0,0,0,.005,.005,.003,6)
    eye.tube([[-.021*k,0,.007],[-.008*k,.005,.011],[.005*k,.006,.009],[.021*k,0,-.004]],.004)
    eye.tube([[-.027*k,.014,.012],[-.003*k,.021,.013],[.013*k,.021,.004],[.031*k,.012,-.013]],.006)
    g.oval(k*.088*q,-.015,.003,.011,.023,.014,7)
  }
  const h=baby?.62:1,d=baby?.085:.103
  form(g,[[.021,0,d-.013,.013,.011],[-.025*h,0,d-.004,.01,.016],
    [-.049*h,0,d+.006,.014,.022],[-.057*h,0,d+.007,.016,.014],[-.06*h,0,d-.002,.01,.006]],10)
  for(const k of sides)g.oval(k*.012*q,-.052*h,d+.004,.01*q,.007,.01*q,7)
  const lips=g.child(0,-.078*h,d-.004,q)
  lips.tube([[-.024,0,-.003],[-.008,.005,.006],[0,.003,.006],[.008,.005,.006],[.024,0,-.003]],.005)
  lips.oval(0,-.005,.005,.018,.005,.006,8)
  recess.tube([[-.021*q,-.077*h,d-.004],[0,-.079*h,d+.007],[.021*q,-.077*h,d-.004]],.002)
}

function queen(g){
  const head=g.child(.046,1.42,.055,1,.095)
  features(head,false)
  const hair=head.child(0,0,0,1,0,.84)
  for(const k of sides){
    for(let i=0;i<4;i++){
      const z=.103-.013*i
      hair.tube([[0,.067+.013*i,z],[k*.04,.061+.012*i,z],[k*.079,.037+.012*i,z-.019],
        [k*(.086+.006*i),.003,z-.053],[k*.096,-.046,z-.079],[k*(.085+.009*i),-.094,z-.091],
        [k*.11,-.148,z-.078],[k*.116,-.21,z-.107]],.012)
    }
  }
  // The veil covers the back and opens just beyond each temple.
  const veil=[[1.519,.054,.034,.079,.105,1.15],[1.469,.046,.03,.116,.131,1.05],
    [1.383,.055,.015,.126,.121,1.1],[1.291,.055,-.004,.147,.139,1.06],
    [1.245,.046,-.014,.218,.134,1.01],[1.132,.025,-.011,.244,.153,1.03],
    [.91,.012,-.019,.246,.17,1.14],[.634,.023,-.008,.258,.187,1.2],
    [.37,.006,.0,.264,.197,1.35],[.083,0,.01,.277,.21,1.47]]
  const cloth=veil.map(([y,x,z,w,d,a])=>samples(28,t=>{
    const b=a+t*(turn-2*a),fold=.014*cos(16*PI*t)
    return [x+sin(b)*(w+fold),y,z+cos(b)*(d+fold)]
  }))
  g.skin(cloth)
  for(const i of [0,28])g.tube(cloth.map(row=>row[i]),.01)
  const circlet=head.child(0,.094,-.004)
  form(circlet,[[0,0,0,.092,.095],[.014,0,0,.101,.103],[.024,0,0,.095,.097],[.05,0,0,.106,.109]],24)
  for(let i=0;i<8;i++){
    const a=turn*i/8,x=.107*sin(a),z=.107*cos(a)
    circlet.oval(x,.046,z,.014,.019,.014,6)
    if(i%2===0){
      circlet.tube([[x,.055,z],[1.11*x,.082,1.11*z]],.009)
      circlet.oval(1.11*x,.089,1.11*z,.012,.014,.013,6)
      for(const k of sides)circlet.oval(x*1.06+.019*k*cos(a),.069,1.06*z-.019*k*sin(a),.012,.009,.012,6)
    }
  }
}

function drapery(g){
  form(g,[
    [.003,0,.006,.267,.211,.022],[.036,0,.012,.247,.202,.028,.17],
    [.096,-.004,.014,.213,.177,.021,.46],[.254,-.014,.003,.196,.161,.022,.84],
    [.42,-.025,.022,.184,.177,.024,1.14],[.5,-.031,.047,.19,.185,.02,1.48],
    [.638,-.034,.032,.189,.171,.018,1.82],[.809,-.019,.01,.197,.151,.011,2.44],
    [.914,.003,-.004,.179,.151,.009,2.85],[.971,.017,-.003,.146,.121,.011,2.55],
    [1.036,.022,.005,.14,.123,.012,2.11],[1.151,.034,.011,.176,.154,.012,1.52],
    [1.239,.04,.004,.191,.133,.009,1.08],[1.28,.049,.002,.162,.105,.007,.87],
    [1.302,.052,0,.101,.084],[1.37,.055,.025,.064,.067]
  ],48,9)
  // The outer robe turns at the raised knee. Its hem lands on the
  // plinth and the folded edge returns under the right sleeve.
  const mantle=[
    [.959,.204,.055,.189,.042],[.893,.191,.078,.2,.066],
    [.814,.158,.118,.171,.101],[.721,.133,.123,.153,.108],
    [.628,.106,.122,.138,.119],[.481,.101,.119,.134,.12],
    [.334,.115,.103,.083,.107],[.178,.126,.107,.078,.102],
    [.054,.121,.139,.093,.14],[.007,.145,.166,.086,.17]
  ]
  g.skin(mantle.map(([y,x,w,z,d],i)=>samples(28,u=>{
    const b=u*PI,fold=.019*cos(9*b+i*.46)+.009*sin(4*b+i*.227)
    return [x+w*cos(b),y,z+(d+fold)*sin(b)]
  })))
  // Catenary gathers below the point held in the left hand.
  g.skin(samples(14,t=>samples(22,u=>{
    const b=PI*u,fall=sin(b)
    return [.243-.246*u-.054*t,.962-.144*u-.206*t*fall,
      .157+.077*fall+.03*(1-u)+.025*sin(4*PI*t-b)*fall]
  })))
  for(const k of sides){
    g.oval(k*.131,.036,.161,.063,.034,.093)
    g.oval(k*.133,.037,.207,.057,.034,.045,8)
  }
  g.skin(samples(10,t=>samples(20,u=>{
    const a=PI*u
    return [-.118+.352*u,1.277-.091*t*sin(a)-.029*u,.054+.101*sin(a)+.009*sin(5*PI*t)*sin(a)]
  })))
}

// The carrying arm comes forward under the child. The other sleeve
// turns inside out at the wrist, leaving the fingers clear of the cloth.
function arms(g){
  form(g,[[.864,-.195,.092,.058,.061],[.921,-.201,.16,.091,.164,.011],
    [1.06,-.183,.043,.089,.126,.009,.45],[1.218,-.143,.016,.086,.092,.006],
    [1.267,-.121,.002,.068,.069]],20,5)
  g.tube([[-.223,.942,.103],[-.202,.931,.185],[-.139,.938,.276],[-.079,.951,.28]],.049,
    {steps:10,scale:t=>1-.303*t})
  g.oval(-.112,.93,.283,.092,.031,.051)
  for(let i=0;i<4;i++){
    const y=.915+.012*i
    g.tube([[-.147,y,.319],[-.096,y,.335],[-.049,y+.014,.32]],.007,{caps:true})
  }
  g.tube([[-.173,.946,.308],[-.163,.971,.323],[-.12,.983,.327]],.012)
  form(g,[[.899,.247,.104,.057,.08],[.949,.241,.121,.092,.113,.014],
    [1.005,.253,.106,.073,.107,.009,.6],[1.139,.224,.046,.064,.083,.011,1.15],
    [1.224,.191,.011,.073,.078,.009,1.81],[1.272,.156,0,.062,.06]],24,5)
  g.tube([[.264,.957,.151],[.225,.951,.2],[.191,.949,.209]],.037)
  g.oval(.173,.937,.218,.048,.028,.03)
  for(let i=0;i<4;i++){
    const x=.138+.016*i
    g.tube([[x,.941,.232],[x-.012,.918,.249],[x-.019,.899,.242]],.009,{caps:true})
  }
  g.tube([[.17,.95,.211],[.14,.963,.208],[.111,.955,.233]],.012)
  g.skin(samples(10,t=>samples(22,u=>{
    const v=u*PI
    return [.255-.133*u-.057*t,.961-.317*t-.096*sin(v),.163+.079*sin(v)+.022*cos(7*v+1.8*t)]
  })))
}

function child(g){
  // The Child sits side-on and faces the street. An infant's cranium
  // occupies nearly a third of the seated height, with loose curls above.
  const head=g.child(-.195,1.228,.235,1,.106)
  features(head,true)
  const curls=head.child(0,0,0,1,0,.87)
  curls.oval(0,.06,-.021,.085,.049,.089)
  for(let i=0;i<12;i++){
    const a=turn*i/12
    curls.oval(.065*sin(a),.056+.014*cos(a*4),.076*cos(a)-.005,.022,.026,.023,7)
    if(cos(a)<.7)curls.oval(.069*sin(a),.023,.076*cos(a)-.005,.018,.022,.021,6)
  }
  form(g,[[.956,-.153,.201,.078,.066],[.984,-.164,.201,.104,.097,.009],
    [1.039,-.171,.212,.087,.087,.009,.4],[1.118,-.196,.224,.099,.089,.007,.83],
    [1.151,-.203,.221,.082,.062,.005,1.09],[1.169,-.204,.224,.046,.049],[1.191,-.206,.228,.041,.044]],24,7)
  // Short bent legs emerge from the gathered tunic above Mary's palm.
  for(const i of [0,1]){
    const x=-.074+i*.064,z=.309-i*.083
    g.tube([[-.156,.999,z-.048],[x,1.025,z],[x+.019,.966,z+.017],[x+.008,.93,z+.022]],
      .041,{steps:9,scale:t=>1-.453*t})
    g.oval(x+.019,.919,z+.033,.032,.02,.041,8)
  }
  g.skin(samples(8,t=>samples(20,u=>{
    const a=PI*u
    return [-.235+.275*u,1.054-t*.079+.009*sin(a*3),.213+(.099+t*.067)*sin(a)+.014*cos(7*a+t)]
  })))
  // Raised blessing hand and the hand placed against Mary's bodice.
  g.tube([[-.264,1.129,.22],[-.314,1.091,.229],[-.348,1.132,.259]],.033,
    {steps:9,scale:t=>1-.36*t})
  g.oval(-.354,1.15,.26,.022,.026,.016,8)
  for(let i=0;i<3;i++){
    const x=-.37+.012*i
    g.tube([[x,1.156,.259],[x-.004,1.177,.262],[x-.007,1.192-.009*i,.26]],.006,{caps:true})
  }
  g.tube([[-.131,1.131,.223],[-.095,1.078,.27],[-.063,1.155,.225]],.033,
    {steps:9,scale:t=>1-.411*t})
  g.oval(-.052,1.157,.205,.027,.019,.034,7)
}

export function madonna(f){
  const g=carving(f,{y:5.417,z:.535,colour:limestone,range:165})
  drapery(g)
  queen(g)
  arms(g)
  child(g)
}
