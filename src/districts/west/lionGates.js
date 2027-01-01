import {retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {run,face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {repeatRelief} from '../../architecture/nearby.js'
import {carving} from '../../architecture/ornament/relief.js'
import {inscription,beastHead} from '../../architecture/ornament/sculpture.js'
import {samples} from '../../architecture/geometry/surfaces.js'

const iron='#282c31',gilt='#edbe61'
const round=[[-1,-1],[1,-1],[1,1],[-1,1]]

// The paws, projecting ears and returning tail are read in silhouette
// against sky in Taunt HT181. Details of the manes and paws inferred.
function finial(f,x,k){
  const g=carving(f,{x,y:4.02,colour:gilt,range:185})
  g.block(0,0,-.14,.36,.059,.28,.012)
  g.oval(k*.032,.171,0,.102,.138,.088)
  g.oval(-k*.009,.314,0,.119,.149,.117)
  const base=retain(f,'lion-paws')
  for(const t of sides){
    g.tube([[k*.044,.184,t*.057],[-k*.04,.089,t*.065],[-k*.017,.054,t*.074]],.038)
    base.ball(x-k*.047,4.087,t*.069,.081,.034,.044,gilt)
    const paw=.337+t*.073
    g.tube([[-k*.048,.328,t*.062],[-k*.16,paw-.019,t*.069],[-k*.23,paw,t*.083]],.032)
    g.oval(-k*.227,paw+.01,t*.083,.038,.044,.033,7)
  }
  g.tube([[k*.069,.145,0],[k*.166,.19,0],[k*.168,.31,0],[k*.214,.372,0],[k*.18,.451,0]],.02)
  g.oval(k*.178,.449,0,.035,.054,.024,7)
}

// Paired C-scrolls with a free inner eye. The piers are hollow cages,
// with three stacked pairs on each cheek, then four ogee ribs to the die.
function scroll(g,x,y,k,r){
  g.skin(samples(13,t=>{
    const a=2.62*pi*t,d=r*(1-.84*t)
    return [-.012,.012].map(w=>[x+k*(r-(d+w)*Math.cos(a)),y+(d+w)*Math.sin(a),0])
  }))
}

function post(f,k){
  const x=3.1*k
  const p=retain(face(f,x,0),'lion-pier')
  repeatRelief(p,[0,1,2,3].map(i=>({yaw:i*pi/2})),q=>{
    const g=carving(q,{z:.253,colour:iron})
    for(const sign of sides)for(const y of [2.49,2.84,3.19])scroll(g,0,y,sign,.108)
  })
  for(const i of [0,1,2,3]){
    const side=face(p,0,0,i*pi/2),g=carving(side,{z:.253,colour:iron})
    side.box(.25,1.63,.25,.06,3.4,.06,iron)
    side.box(0,2.817,.25,.035,1.048,.035,iron)
    g.tube([[.25,3.32,0],[.23,3.51,-.02],[.12,3.68,-.13],[.072,3.85,-.178],[.072,3.95,-.178]],
      .033,{section:round})
  }
  for(const y of [.12,.46,1.48,2.11,2.31,3.35,3.94,3.992]){
    const a=y>3.9?.42:.586
    for(const i of [0,1,2,3])face(p,0,0,i*pi/2).box(0,y,a/2-.025,a,.06,.053,iron)
  }
  p.box(0,3.971,0,.38,.1,.38,iron)
  p.box(0,.034,0,.659,.143,.659,'#746c62')
  for(const i of sides)for(const j of sides){
    p.box(.236*i,.11,.236*j,.144,.043,.144,iron)
    p.cyl(.249*i,.139,.249*j,.029,.029,.044,iron,6)
  }
  for(const sign of sides)for(const i of [0,1,2,3]){
    const q=face(p,0,0,i*pi/2)
    q.box(sign*.083,1.196,.25,.022,2.229,.024,iron)
    for(const y of [.459,1.48,2.11,2.321,3.356])
      q.cyl(sign*.225,y,.277,.017,.022,.037,'#515358',8,0,pi/2)
  }
  finial(f,x,k)
  p.block(0,0,.565,.565,false)
  // Both leaves folded back against their returns, tips clear of
  // the through line. The pintle stands inboard of the pier.
  const leaf=retain(face(f,x-.29*k,-.16),'lion-leaf')
  for(let j=0;j<=19;j++){
    const z=-j*.143
    leaf.box(0,1.19,z,.032,2.22,.032,iron)
    leaf.cyl(0,2.365,z,.003,.039,.139,iron,5)
  }
  for(const y of [.14,.31,1.37,2.12])leaf.box(0,y,-1.35,.064,.066,2.76,iron)
  // The heel pin hangs on two ears of the post. The drop bolt is
  // raised in its guides and hooked into the upper staple.
  for(const y of [.31,2.12]){
    leaf.box(.093*k,y,0,.215,.111,.18,iron)
    leaf.cyl(0,y,0,.061,.061,.216,iron,12)
    leaf.cyl(0,y+.115,0,.039,.039,.039,'#505359',12)
    leaf.box(k*.047,y,-.281,.034,.083,.562,iron)
    for(const z of [-.158,-.289,-.431])leaf.cyl(k*.056,y,z,.014,.018,.045,'#575953',6,pi/2)
  }
  for(const y of [.149,.316,.767]){
    leaf.box(.031*k,y,-2.635,.083,.056,.226,iron)
    leaf.cyl(.077*k,y,-2.584,.041,.041,.079,iron,10)
  }
  leaf.cyl(.077*k,.53,-2.584,.02,.02,.821,'#61605c',10)
  leaf.cyl(.077*k,.911,-2.477,.022,.022,.238,iron,10,0,pi/2)
  for(let i=0;i<19;i++){
    const z=-(i+.5)*.143
    leaf.box(0,.208,z,.019,.238,.02,iron)
    for(const y of [.302,1.374,2.118])leaf.cyl(k*.032,y,z+.071,.014,.014,.017,'#515358',8,pi/2)
  }
  leaf.block(0,-1.35,.09,2.76,false)
}

function crest(f){
  // The individual letters stand between two rolled arcs. The 1897
  // negative and Graham's 1972 slide both predate the change of name
  // on the arch to THE LION BREWERY.
  const g=carving(f,{colour:iron}),r=3.97,half=2.85,cy=.045
  const limit=Math.asin(half/r)
  for(const radius of [r,r+.248]){
    const span=Math.asin(half/radius)
    g.tube(samples(32,t=>[radius*Math.sin((2*t-1)*span),cy+radius*Math.cos((2*t-1)*span),0]),
      .021,{section:round})
  }
  const legend="MORRELL'S BREWERY"
  for(const [i,text] of Array.from(legend).entries()){
    const a=(i-8)*limit/10
    inscription(f,{text,x:(r+.024)*Math.sin(a),y:cy+(r+.024)*Math.cos(a),angle:-a,z:.006,colour:gilt,
      height:.201,scale:1.85,glyphs:{"'":[[[4,8],[3,6]]]}})
  }
  const ironwork=retain(f,'lion-scrolls')
  for(let i=-9;i<=9;i++){
    const a=i*limit/10,x=(r+.248)*Math.sin(a),y=cy+(r+.248)*Math.cos(a)
    const crown=g.child(x,y,0,1,-a)
    crown.tube([[0,0,0],[0,.265,0]],.013,{section:round})
    for(const k of sides)scroll(crown,0,.124,k,.081)
    ironwork.ball(x+.26*Math.sin(a),y+.26*Math.cos(a),0,.033,.042,.033,iron)
  }
  for(const k of sides)scroll(g,k*2.835,2.997,-k,.112)
}

export function gates(){
  // In HT181 daylight is visible through the post's outer cheek.
  // Step the cages fully forward of the two brick corner returns.
  const f=face(run(-150.94,363.96,-157.14,364.9),0,.351)
  const b=building(f,{id:'lion-brewery/gates',width:6.78,depth:3,eaves:4.68,period:1907,
    wall:material('iron',iron),source:'Lucy & Co, 1877. Taunt POX0116802 (1897), POX0116803 HT181. Graham POX0202407, July 1972, retained ironwork.',
    inferred:'Pier section, lion modelling and scroll profiles scaled from the frontal view.'})
  const street=b.elevation('front',f)
  street.part('arch',{x:0,y:3.59,width:5.7,height:1.98,kind:'arch'})
  street.part('passage',{x:0,y:1.42,width:5.54,height:2.84,kind:'passage'})
  for(const k of sides){
    street.part(k<0?'east-lion':'west-lion',{x:3.1*k,y:4.305,width:.56,height:.61,kind:'statue'})
    post(f,k)
  }
  repeatRelief(f,sides.map(k=>({x:3.035*k,y:4.487,z:.028})),
    q=>beastHead(carving(q,{size:.333,colour:gilt})))
  crest(f)
}
