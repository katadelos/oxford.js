import {seatedStatue,posedStatue} from '../../architecture/ornament/figureRelief.js'
import {bearing,attach} from '../../architecture/geometry/bearings.js'
import {carving} from '../../architecture/ornament/relief.js'
import {shield} from '../../architecture/ornament/sculpture.js'
import {arc,sample} from '../../architecture/geometry/sketch.js'

// Wikimedia Commons, Blenheim Palace (portico).jpg. The ashlar triangle
// contains the garter, winged supporters and two fans of captured arms.
// Outline and posture from the frontal view. Charges and plumage reduced,
// sculpture in the round, unseen limbs and shield depths inferred.
const limestone='#dac7a4',sides=[-1,1]

function supporter(g,k){
  const trace=path=>path.map(([x,...p])=>[k*x,...p])
  const stroke=(path,r,scale)=>g.tube(trace(path),r,{steps:7,scale})
  // Curled tail, breast and arched neck, finishing at the open jaws.
  stroke([[1.78,.79,.13],[1.56,.79,.16],[1.68,.57,.17],[1.94,.56,.19],
    [2.1,.72,.17],[2.08,.92,.17],[1.91,1.09,.17],[1.46,1.2,.19],
    [1.17,1.43,.21],[1.31,1.77,.17],[1.38,2.08,.14],[1.25,2.28,.18],[1.09,2.33,.21]],
    .304,t=>.28+.72*Math.sin(t*Math.PI)**.64)
  g.oval(k*1.29,1.34,.173,.349,.395,.276,8)
  g.slab(trace([[1.51,2.12],[1.69,2.47],[1.38,2.39],[1.17,2.55],[1,2.5],
    [.77,2.3],[.79,2.22],[1.09,2.31],[1.19,2.15]]),.029,.291,.035)
  stroke([[1.24,2.28,.189],[1.02,2.173,.225],[.829,2.165,.203]],.066)
  g.oval(k*1.107,2.411,.336,.077,.046,.047,6)
  stroke([[1.32,1.25,.32],[1.49,.988,.34],[1.34,.497,.386],[1.164,.443,.417]],.105,t=>1.29-.69*t)
  stroke([[1.23,1.51,.267],[1.029,1.26,.29],[.816,1.34,.388]],.082)
  g.block(1.37*k,.368,.01,.778,.1,.473,.025)

  // The two ranks of feathers sweep outward above the scrolled tail.
  for(let i=0;i<5;i++){
    const x=2.18+.071*i,y=1.51+.15*i
    g.slab(trace([[1.39,1.45],[x-.278,y-.105],[x-.111,y-.073],[x,y],
      [x+.025,y+.127],[x-.23,y+.035],[1.49,1.582]]),.014,.164-.019*i,.02)
  }
  g.slab(trace([[1.24,1.56],[1.83,1.61],[2.033,2.039],[1.706,1.88],[1.42,1.96]]),.031,.181,.024)
  for(let i=0;i<3;i++)stroke([[1.17,1.77+i*.195,.181],[.912,1.944+i*.166,.124]],.072,t=>1-.9*t)
}

function standards(g,k){
  for(let i=0;i<6;i++){
    const x=3.05+i*.594,y=1.894-i*.288
    g.tube([[2.128*k,.346,.058],[x*k,y,.056]],.047,{steps:5,caps:true})
    g.tube([[(x-.22)*k,y-.091,.068],[x*k,y,.068]],.112,{steps:5,scale:t=>1-.95*t})
  }
  // The reverse of a hung banner folds back across the shafts.
  const cloth=g.child(k*3.16,.97,0,1,-k*.105)
  cloth.slab([[-.326,-.201],[0,-.345],[.326,-.201],[.28,.563],[-.28,.563]],.067,.136,.028)
  cloth.block(0,.554,.113,.727,.077,.111,.014)
  for(let i=0;i<3;i++)g.tube([[2.87*k,.674,.169],[3.43*k,.524+i*.095,.184],
    [3.801*k,.566+i*.142,.165],[4.17*k,1.39,.13]],.078,{steps:5})
}

function garter(f,g,base){
  const ring=r=>sample([arc([0,1.332],r,0)],.009)
  g.contour([[0,.711,.868],[.26,.711,.868],[.298,.745,.842]]
    .map(([z,inside,outside])=>({path:ring(outside),z,holes:[ring(inside)]})))
  shield(f,{x:0,y:base+1.361,z:-.042,size:1.026,colour:limestone,range:380,charge(s){
    s.block(0,.014,0,.034,.957,.053)
    s.block(0,.033,.003,.9,.041,.062)
    for(const k of sides)for(let i=0;i<3;i++){
      const u=.095+.12*i
      s.tube([[k*u,.076,.045],[k*.074,.475-.107*i,.049]],.018,{steps:4})
      s.block(k*u,-.154,.014,.036,.311-.037*i,.047)
    }
  }})
  g.block(0,.397,.02,1.195,.14,.267,.028)
  g.slab([[-.358,2.218],[-.516,2.56],[-.212,2.394],[0,2.676],[.212,2.394],[.516,2.56],[.358,2.218]],0,.247,.031)
  g.block(0,2.222,.015,.839,.108,.296,.019)
  for(const k of sides){
    g.tube([[k*.331,2.48,.109],[k*.446,2.697,.127],[k*.651,2.733,.109],[k*.721,2.606,.116]],
      .104,{scale:t=>1-.62*t})
    g.oval(k*.61,.477,.12,.22,.162,.179,7)
  }
  g.slab([[-.13,2.74],[0,3.177],[.13,2.74]],-.012,.157,.025)
}

function summit(f,y,rake){
  const g=carving(f,{y,z:.04,colour:limestone,range:640})
  const seat=-.35
  f.box(0,y+.236,seat,1.235,.472,1.044,limestone)
  f.box(0,y+.515,seat,1.314,.086,1.156,limestone)
  // Britannia's right hand carries the trident. Keep both attributes
  // attached to the posed hands when adjusting the figure's stature.
  const cap=bearing({id:'apex',y:y+.558,z:seat,width:1.314,depth:1.156})
  const foot=attach(cap,{id:'britannia',width:.66,depth:.51,height:2.02})
  const {hands,onHead}=posedStatue(f,{...foot,lady:true,
    hands:[[-.298,1.771,.153],[.328,.779,.162]],look:-.27,bow:-.03,
    colour:limestone,range:640})
  const [x,h,z]=hands[0]
  const grip=carving(f,{x,y:h,z,colour:limestone,range:640})
  grip.tube([[0,y+.563-h,0],[0,.574,0]],.023)
  for(const k of sides)
    grip.tube([[0,.277,0],[k*.115,.349,0],[k*.131,.501,0]],.023)
  const [u,v,w]=hands[1]
  g.oval(u,(v-y+.558)/2,w-.04,.166,(v-y-.558)/2,.131,10)
  const [a,b,c]=onHead([0,1.684,.023])
  const casque=carving(f,{x:a,y:b,z:c,colour:limestone,range:640})
  casque.oval(0,0,0,.162,.092,.197,10)
  casque.tube([[-.099,.042,.129],[-.066,.146,.001],[.029,.089,-.092],
    [.086,-.177,-.172]],.057)
  // Sit against the upper fillet, with the feet hanging forward of
  // the rake. The seat falls by rise/run for each metre off the apex.
  for(const k of sides){
    const back=[-.28*k,.911,.087],lap=[k*.148,.973,.379]
    seatedStatue(f,{x:k*.963,y:rake(k*.963),z:.058,height:1.92,colour:limestone,
      legs:sides.map(side=>({thigh:-.074-side*k*.121,shin:.058+side*k*.12})),
      detail:1,range:640,yaw:k*.885,look:-.526*k,bow:.172,
      hands:k>0?[back,lap]:[lap,back]})
  }
}

export function northArms(f,base,rise,rake){
  const g=carving(f,{y:base,z:-.047,colour:limestone,range:380})
  for(const k of sides){
    standards(g,k)
    supporter(g,k)
  }
  garter(f,g,base)
  summit(f,base+rise,rake)
}
