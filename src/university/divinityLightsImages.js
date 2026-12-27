import {Color} from 'three'
import {sides,pi} from '../architecture/range.js'
import {mouldings} from '../architecture/nearby.js'
import {section} from '../architecture/profiles.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {roundel,cuspedHead} from '../architecture/gothic/traceryLayout.js'
import {revolve,samples} from '../architecture/geometry/surfaces.js'
import {carving} from '../architecture/ornament/relief.js'
import {armorialShield} from '../architecture/ornament/heraldry.js'
import {drapedStatue} from '../architecture/ornament/figureRelief.js'
import {ash,honey,pale} from './schoolsFabric.js'

// St John Hope, Arch. J. 71 (1914) p.231 distinguishes the lost Rood
// from Our Lady with book and Child at the opposite end. Poses, the
// order within pairs and the details of the attributes are interpretations.
// Position and canopy silhouettes from Diliff, Divinity School interiors
// 1 & 2 (2014), checked against the arch and the outer pair of pendants.
const light=new Color(pale),stone=new Color(ash),hollow=new Color('#927453')
const range=48
const lower=4.29,upper=5.50,central=5.382,neck=.187

// The square stone is let into the backing. At the centre it springs
// from the point of the blind arch, at the sides from the shaft or
// the flat cap of the hood below. The octagonal bell flares out under
// the projecting bed, leaving the entire hem on the upper surface.
function corbel(f,x,y){
  const bottom=x===0?5.053:y-neck,bed=y-.047
  f.box(x,(bottom+bed)/2,.092,.194,bed-bottom,.36,ash)
  f.box(x,(y+bed)/2,.157,.426,y-bed,.478,honey)
  revolve(f,stone,[[y-neck,.089],[y-.144,.123],[y-.079,.187],[y-.061,.208],[bed,.199]],
    {x,z:.182,steps:8,range,creases:[3]})
}

function canopy(f,x,y,h){
  const draw=mouldings(f,range)
  const crown=y+h
  const r=.181
  corbel(f,x,y)
  // Recessed niche, with the open tracery of its canted hood projecting
  // forward of the image. The lower hood carries the second pedestal.
  const frame=carving(f,{x,range,colour:honey})
  frame.tint(hollow).block(0,y+h/2,-.065,2*r,h,.163)
  for(const k of sides){
    frame.block(k*.183,y+(h+.045)/2,-.012,.047,h+.045,.286)
    revolve(f,light,[[y,.029],[crown+.054,.025]],{x:x+k*.166,z:.255,steps:6,range})
  }
  const facets=[[-.207,-.137],[-.182,.073],[-.091,.168],[.091,.168],[.182,.073],[.207,-.137]]
  for(let i=1;i<facets.length;i++){
    const [a,b]=facets[i-1],[u,v]=facets[i]
    const width=Math.hypot(u-a,v-b),w=width/2
    const q=stoneTrace((colour,...p)=>draw(colour,...p.map(([s,t,d])=>[
      x+(a+u)/2+((u-a)*s-(v-b)*d)/width,crown+t,.197+(b+v)/2+((v-b)*s+(u-a)*d)/width])))
    const eye=[[.012-w,.083],...cuspedHead(0,.165,w-.012,.087,3),[w-.012,.083]]
    const fringe=[[-w,.017],...cuspedHead(0,.017,w-.014,.047,3),[w,.017],[w,.267],[-w,.267]]
    q.plane(light,0,fringe,[eye])
    q.bevel(stone,eye,0,insetContour(eye,.011),-.042)
    q.bevel(stone,fringe,0,fringe,-.028)
  }
  f.box(x,crown+.292,.153,.422,.05,.46,honey)
}

function pages(g){
  for(const k of sides)g.slab([[0,-.081],[k*.034,-.066],[k*.105,-.079],
    [k*.105,.069],[k*.037,.078],[0,.062]],0,.033,.005)
}

function statue(f,x,y,role,k){
  const mother=role==='mother',lady=role==='virgin'||mother
  const turn=k*(role==='paul'?.21:-.145)
  const hands=mother?[[-.196,1.102,.211],[.169,.889,.229]]:
    role==='virgin'?[[-.049,1.233,.219],[.047,1.192,.234]]:
    role==='john'?[[-.156,.967,.154],[.076,1.317,.197]]:
    [[-.136,k<0?1.16:.908,.208],[.115,k<0?.904:1.168,.207]]
  const h=mother?.717:.643
  const statue=drapedStatue(f,{x,y,z:.245,height:h,range,colour:pale,detail:2,
    folds:5,cope:lady?1.085:.874,look:turn*1.063,bow:mother?.205:.036,
    twist:turn,bend:lady?.038:0,step:turn*.203,shift:turn*.157,lady,hands})
  const g=carving(f,{x,y,z:.245,colour:pale,range})
  if(mother){
    // Hold the child above one forearm and turn the open book towards it.
    const child=g.child(-.075,.431,.092,.224,.104)
    child.skin([[0,.137],[.213,.267],[.537,.189],[.65,.208],[.742,.115]]
      .map(([v,r])=>samples(7,t=>[r*Math.cos(2*pi*t),v,.78*r*Math.sin(2*pi*t)],true)),true)
    child.oval(.018,.827,0,.156,.183,.163,7)
    child.tube([[.186,.563,0],[.306,.369,.046],[.398,.162,.121]],.047,{steps:5})
    const [u,v,d]=statue.hands[1]
    pages(carving(f,{x:u-.014,y:v+.032,z:d,angle:-.238,colour:honey,range}))
    const tiara=carving(f,{transform:statue.onHead,scale:statue.scale,range,colour:honey})
    tiara.tube(samples(8,t=>[.115*Math.sin(2*pi*t),1.674,.108*Math.cos(2*pi*t)],true),
      .022,{steps:4,loop:true})
    for(const i of [-1,0,1])tiara.slab([[.068*i-.034,1.666],[.068*i,1.784],[.068*i+.034,1.666]],.049,.036)
  }else if(role==='peter'){
    g.tube([[.046,.34,.088],[.046,.174,.088]],.012,{steps:5})
    g.tube(samples(7,t=>[.046+.039*Math.sin(2*pi*t),.372+.039*Math.cos(2*pi*t),.088],true),
      .01,{steps:5,loop:true})
    g.block(.033,.19,.079,.049,.027,.022)
  }else if(role==='paul'){
    g.slab([[-.06,.382],[-.056,.107],[-.041,.041],[-.031,.107],[-.024,.382]],.072,.022,.005)
    g.block(-.045,.315,.061,.128,.024,.042)
  }else if(!lady){
    const angle=k*.357
    const volume=g.child(role==='john'?-.044:.004,.379,.086,1,angle)
    volume.block(0,0,-.017,.122,.152,.043,.011)
    volume.tint(honey).block(-.048,0,.018,.021,.158,.014)
  }
}

function spandrel(f,k){
  const x=1.974*k,y=5.621
  const g=carving(f,{x,y,z:.123,range,colour:honey})
  const loop=p=>g.tube(p.map(([u,v])=>[u,v,.006]),.024,{steps:5,loop:true})
  const rim=samples(24,t=>[.401*Math.cos(2*pi*t),.401*Math.sin(2*pi*t)],true)
  g.tint(ash).slab(rim,-.177,.17)
  loop(roundel(0,0,.348,4))
  loop(rim)
  // A half figure peers over a blank shield. Keep each subcusp clear.
  g.oval(0,.224,.064,.061,.079,.059,6)
  g.oval(0,.119,.038,.138,.064,.072,7)
  for(const i of sides){
    g.tube([[i*.111,.124,.074],[i*.159,.069,.134],[i*.102,.084,.19]],.023,{steps:5})
    g.oval(i*.104,.083,.185,.034,.034,.033,5)
  }
  armorialShield(f,{x,y:y-.055,z:.223,size:.304,colour:pale,range})
}

function archBed(x){
  if(x<3.48)return [6.91-.16*x-.053*x*x,.16+.106*x]
  const a=Math.atan(.16+.106*3.48),r=.88/(1-Math.sin(a))
  const u=x-4.36+r,v=Math.sqrt(r*r-u*u)
  return [6.91-.16*3.48-.053*3.48**2-r*Math.cos(a)+v,u/v]
}

// The heads of the opposing figures point towards the ridge. Set each
// along the tangent to its own housing in the transverse hollow.
function archivolt(f,k,west){
  const draw=mouldings(f,range)
  const path=[0,.72,1.42,2.03,2.55,3.06,3.48,3.71,3.932,4.104,4.243,4.33,4.36]
    .map(x=>[x*k,archBed(x)[0]])
  section(k<0?path.reverse():path,[[-.282,-.058],[-.282,.132],[-.26,.153],[-.233,.152],
    [-.204,.074],[-.049,.074],[-.03,.141],[.032,.157],[.032,-.029]],
    (a,b,c,d)=>draw(a[2]===.074?hollow:stone,a,b,c,d))
  for(const [i,x] of [.703,1.921,3.081,3.969].entries()){
    const [h,m]=archBed(x),a=k*Math.atan2(1,m)
    const g=carving(f,{x:k*x,y:h-.139*Math.hypot(1,m),z:.061,angle:a,range,colour:honey})
    const angel=i%2===0
    g.block(0,-.384,-.049,.25,.046,.196,.016)
    // Deep ridges of the hanging alb stop at the feet. A short collar
    // catches the light just under the chin.
    g.skin([[-.342,.109],[-.29,.112],[-.031,.069],[.149,.1],[.189,.055],[.212,.032]]
      .map(([y,w])=>samples(8,(t,j)=>[(2*t-1)*w,y,.025+.083*Math.sin(pi*t)+(j%2?.016:0)])))
    g.oval(0,.244,.072,.055,.071,.06,6)
    for(const j of sides){
      g.tube([[j*.076,.127,.052],[j*.095,.018,.09],[j*.038,.062,.146]],.031,{steps:5})
      if(angel)g.slab([[.081*j,.126],[.144*j,.187],[.148*j,.026],[.077*j,-.19]],
        .009,.049,.009)
    }
    if(i===0){
      for(const j of sides)g.tube([[.07*j,.074,.09],[.041*j,-.081,.123],[.088*j,-.264,.072]],
        .014,{steps:4})
    }else if(i===1){
      if(west||k<0){
        g.block(0,.294,.026,.146,.045,.113,.009)
        g.block(0,.316,.038,.094,.031,.082)
      }
      g.tube([[-.048,.073,.138],[.021,.116,.151],[.067,.167,.133]],.017,{steps:4})
    }else if(i===2){
      g.slab([[-.118,.106],[-.034,.076],[.108,.118],[.128,.077],[.055,.021],[-.104,.052]],
        .135,.019,.005)
    }else{
      if(west||k>0)g.slab([[-.063,.278],[0,.394],[.063,.278]],.051,.057,.009)
      else g.block(0,.293,.027,.187,.046,.128,.009)
      g.block(.005,.051,.123,.13,.127,.054,.009)
    }
  }
}

export function divinityNiches(f,west){
  for(const k of sides){
    const x=1.37*k
    const pier=carving(f,{x,range,colour:ash})
    pier.block(0,(lower-neck+.074)/2,-.069,.188,lower-neck-.074,.25)
    pier.block(0,.34,-.08,.288,.555,.259)
    revolve(f,light,[[.125,.142],[.587,.142],[.672,.115],[.707,.119],[.781,.078],
      [3.972,.078],[4.069,.116],[lower-neck,.111]],{x,z:.184,range,steps:8,creases:[2,4,5]})
    canopy(f,x,lower,upper-neck-.317-lower)
    canopy(f,x,upper,.685)
    statue(f,x,lower,west?'evangelist':k<0?'peter':'paul',k)
    statue(f,x,upper,west?'evangelist':k<0?'virgin':'john',k)
    spandrel(f,k)
    archivolt(f,k,west)
  }
  canopy(f,0,central,.841)
  if(west)statue(f,0,central,'mother',1)
}
