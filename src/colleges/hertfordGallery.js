import {face,pi,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {openingContour,wallOpening} from '../architecture/masonry/deepOpening.js'
import {repeatColumn} from '../architecture/classical/orders.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {samples,sweep} from '../architecture/geometry/surfaces.js'
import {carvedLeaf,carving,flower} from '../architecture/ornament/relief.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {section} from '../architecture/profiles.js'

const dress=reliefColour('#e2cfac','ashlar'),bed=reliefColour('#b19a7b','ashlar')
const ash=material('weatheredAshlar','#c7b391'),lead=reliefColour('#777676','lead')
const coping=profile(-.028).projection(.091).fillet(.027).ovolo(.034,.032)
  .projection(.011).fillet(.006).projection(-.006).fillet(.004)
  .projection(.027).drip(.017,.008).projection(.018).fillet(.057).weather(.196,.028).points

// POX0125771, from the bed up. Outer panels fork into two drooping
// sprays. The two inner stems carry a pair of roses below the summit.
// Curl and back-cut are estimates, kept inside the cap overhang.
function panel(f,roses){
  const g=carving(f,{colour:dress,range:380})
  const bud=(x,y,s)=>flower(g.child(x,y,.038,s),5)
  g.tube([[0,.033,.009],[0,.31,.017],[0,.536,.018]],.014)
  bud(0,.547,roses?.154:.122)
  for(const k of sides){
    const tendril=samples(25,t=>{
      const a=t*1.94*pi,r=.119-.079*t
      return [k*(.131-r*Math.cos(a)),.147-r*Math.sin(a),.021+.013*t]
    })
    g.tube(tendril,.017,{scale:t=>1-.51*t})
    carvedLeaf(g.child(k*.022,.128,.018,.195,-k*.98),{curl:.51})
    for(const y of [.212,.341]){
      const branch=t=>[k*(.313*t),y+.17*Math.sin(t*2.19),.016]
      g.tube(samples(14,branch),.012,{scale:t=>1-.54*t})
      for(const t of [.23,.5,.78,.967]){
        const [x,v]=branch(t)
        carvedLeaf(g.child(x,v,.018,.123,-k*(t*1.65+.358)),{curl:.49})
      }
    }
    if(roses){
      bud(k*.155,.337,.178)
      bud(k*.273,.526,.097)
    }else for(let j=0;j<3;j++)g.oval(k*(.286+.037*j),.289-j*.042,.027,.017,.031,.019)
  }
}

// The impost carries the full spandrel. Below it an open slit on either
// side of each arch separates the freestanding order from the pier.
// Both shafts sit on the same stone and the gallery runs behind them.
export function loggia(f,axes){
  const pitch=axes[0]-axes[1],mid=(axes[0]+axes[1])/2
  const depth=1.72,project=face(f,0,depth),shafts=[],sprays=[],roses=[]
  const spring=2.733,top=4.036,base=2.683
  const curve=(inset=0)=>openingContour({width:1.958-2*inset,sill:base,head:3.786-inset,
    rise:3.786-spring-inset,steps:25})
  const cut=curve(),throat=curve(.043)
  for(const [i,x] of axes.entries()){
    const g=face(project,x,0)
    wallOpening(g,{width:pitch,top,base,depth:.514,
      layers:[{depth:0,cut},{depth:.051,cut:throat},{depth:.438,cut:throat},{depth:.514,cut}],
      front:ash,back:bed,lining:dress})
    const draw=mouldings(g,900)
    section(cut.slice(1,-1),[[0,-.005],[0,.039],[.049,.039],[.055,.045],[.061,.045],
      [.065,.041],[.075,.041],[.075,.064],[.118,.064],[.122,.06],[.122,.049],
      [.157,.049],[.167,.073],[.185,.073],[.192,.068],[.192,-.012]],(...p)=>draw(dress,...p))
    const key=carving(g,{y:3.743,z:-.018,colour:dress})
    key.slab([[-.089,0],[.089,0],[.133,.266],[-.133,.266]],0,.149,.006)
    for(const k of sides){
      const u=k*1.264
      g.box(u,.192,-.203,.741,.721,.687,ash)
      g.box(u,.579,-.177,.803,.134,.637,dress)
      course(g,dress,[[u-.374,.492,-.474],[u-.374,.492,.122],[u+.374,.492,.122],[u+.374,.492,-.474]],coping)
      for(const a of [1.059,1.469])shafts.push({x:x+k*a,y:.646,z:depth-.136})
      g.box(u,2.604,-.189,.738,.159,.631,ash)
      course(g,dress,[[u-.363,2.575,-.389],[u-.363,2.575,.099],[u+.363,2.575,.099],[u+.363,2.575,-.389]],coping)
      // The shoe projects past the arch. Take the walking check at the shoe.
      g.obstacle(u,-.116,.826,.809)
      sprays.push({x:x+k*1.205,y:4.199,z:depth+.034})
      roses.push({x:x+k*.452,y:4.199,z:depth+.034})
    }
    g.box(0,4.509,-.156,pitch,.683,.376,ash)
    for(const u of [-.833,0,.833]){
      const boss=carving(g,{x:u,y:4.775,z:.016,colour:dress})
      boss.block(0,0,0,.141,.052,.105,.006)
      for(const k of [-1,0,1])boss.oval(k*.035,-.034,.073,.022,.039,.035)
    }
    f.part('arcade-'+i,{kind:'arch',x,y:top/2,width:pitch,height:top,z:depth/2,depth})
  }
  repeatColumn(f,shafts,{horizon:false,height:1.879,radius:.124,order:'ionic',colour:dress,flutes:0})
  repeatRelief(f,sprays,g=>panel(g,false))
  repeatRelief(f,roses,g=>panel(g,true))
  for(const k of [-1,0,1]){
    const w=k?.219:.33,x=mid+k*(pitch-.1095)
    project.box(x,1.279,-.285,w,2.83,.521,ash)
    project.box(x,4.481,-.11,w,.787,.443,ash)
    project.obstacle(x,-.275,w,.55)
    if(k)project.box(x,4.503,-.914,w,.702,1.682,ash)
  }
  const l=mid-pitch,r=mid+pitch
  // Joints go all the way around the return. The turned lead edge
  // stands up against the chapel, short of the small lights.
  for(const y of [4.019,4.828])course(project,dress,[[l,y,-depth],[l,y,.05],[r,y,.05],[r,y,-depth]],coping)
  project.box(mid,4.066,-.871,2*pitch,.224,depth,ash)
  const fold=[[-.343,4.28],[-.343,4.26],[-.363,4.253],[-.363,4.204],
    [-.372,4.195],[-1.669,4.209],[-1.683,4.223],[-1.683,4.307],[-1.701,4.316],[-depth-.006,4.316]]
  sweep(project,lead,[[l+.213,0,0],[r-.213,0,0]],fold)
  for(let i=0;i<10;i++){
    const x=l+.283+(2*pitch-.566)*i/9
    sweep(project,lead,[[x,4.263,-.349],[x,4.191,-.364],[x,4.205,-1.688],[x,4.315,-1.688]],
      [[-.021,0],[-.017,.018],[-.008,.024],[.006,.024],[.012,.02],[.015,0]])
  }
  // Shallow recessed coffers and fascia under the landing.
  for(const x of axes){
    for(const k of sides)project.box(x+k*1.419,3.923,-1.107,.211,.127,1.214,dress)
    for(let j=0;j<5;j++)project.box(x,3.949,-.588-j*.261,2.743,.038,.068,dress)
  }
}
