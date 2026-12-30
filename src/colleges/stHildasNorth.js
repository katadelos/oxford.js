import {building} from '../architecture/building.js'
import {face,sides,pi,groundLevel,gradedSill} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {projection} from '../architecture/masonry/facetedBay.js'
import {loft,revolve} from '../architecture/geometry/surfaces.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {bondRun,flatArch} from '../architecture/masonry/brickwork.js'
import {airBrick} from '../architecture/masonry/terraceMasonry.js'
import {roofFootprint,roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {facingDepth} from '../core/facade.js'
import {arcade,lancet,vestibule} from './stHildasNorthPorch.js'
import {gardenSteps} from './stHildasGardenSteps.js'

const stone=material('ashlar','#c7b69c'),wall=material('brick','#ac8968')
const dark=material('brick','#864f3c'),paint=material('paint','#e1dacd')
const slate=material('slate','#56585d'),lead=material('lead','#696865')
const landing=1.55,depth=12.958,width=6.6,half=width/2,top=11.82,ridge=14.47
const end=2.54
// Keep the surveyed foot. The head of the plinth sets back to leave
// the narrow openings visible against the hall in fig. 6. That allowance
// on the north side and the exact angles of the splays are estimates.
const plan=[[-half,0],[-2.1,end],[2.1,end],[half,0]]
const porchPlan=[[-2.5,0],plan[1],plan[2],[2.5,0]]
const table=profile(-.014,-.064).projection(.075).drip(.014,.008).projection(.022)
  .fillet(.021).projection(-.006).fillet(.008).projection(.006).fillet(.05)
  .weather(.071,.043).projection(-.026).points

// POX0150673 (Taunt, 1911). Three arches below TWO lights, then
// three at the attic. The gable is striped up to the coping. The much
// later flat head in A Concise History fig. 7 does not belong here.
function porch(model,f){
  const bay=projection(f,porchPlan),base=projection(f,plan)
  f.part('north-porch',{kind:'bay',x:0,y:(landing+ridge)/2,width,height:ridge-landing,projection:end})
  loft(f,reliefColour(stone),[base.rail(-1),base.rail(1.29),bay.rail(1.46),bay.rail(landing-.018)],
    {caps:true,smooth:false})
  base.band(1.229,stone,table)
  bay.band(1.492,stone,[[-.04,-.09],[.087,-.09],[.092,-.074],[.092,.016],[.072,.031],[-.04,.032]])
  for(const p of [base.facets[0],base.facets[2]]){
    const g=p.plane
    for(const x of [-.383,0,.383])airBrick(g,x,.993)
  }
  const {leaves,front}=bay.storey(model,{id:'gable',base:landing-.019,top,wall,
    faces:[{id:'north-cant'},{base:5.24},{id:'south-cant'}]})
  arcade(model,bay,landing)
  vestibule(f,bay,landing,end)
  // The lower side arches spring off the same course as the arcade.
  for(const k of sides){
    const p=leaves[1+k]
    p.aperture({x:-k*(p.w/2-.211),width:.422,top:5.24})
    lancet(p,'lower',k*.114,1.91,1.29,2.952,true)
    lancet(p,'first',0,6.28,1.09,2.22)
    p.moulding({y:4.079,colour:stone,profile:table})
  }
  for(const k of sides)lancet(front,'first-'+k,k*1.18,6.32,.89,2.17)
  for(const a of [-1.11,0,1.11])lancet(front,'attic-'+a,a,9.82,.79,1.78)
  // Alternate beds turn the mitres and return into the window jambs.
  const belt=perimeter(leaves,{closed:false})
  for(const y of [6.153,9.66])belt.moulding({y,colour:stone,profile:table})
  const stripe={pattern:['RR','rrrr'],palette:{r:dark},joint:.008,phase:.056}
  bondRun(leaves.map(f=>({f})),{...stripe,reveal:.014,
    beds:[5.88,7.92,8.624,9.123,9.942,10.474,11.006,11.538]})
  front.gable(0,top,-.122,.244,ridge-top,front.w,wall,pi/2)
  bondRun([{f:front}],{...stripe,beds:[12.07,12.602,13.134,13.666,14.198],
    rake:[[-2.1,top],[0,ridge],[2.1,top]]})
  course(front,stone,[[-2.203,top-.13,0],[0,ridge,0],[2.203,top-.13,0]],
    [[-.086,-.254],[.043,-.254],[.059,-.22],[.059,.063],[.05,.078],[.053,.099],
      [.012,.116],[-.009,.116],[-.014,.106],[-.019,.116],[-.046,.116]],{up:[0,0,1]})
  // A separate narrow pent over the arcade. Fold the lead back over
  // the slates and turn the drip down just clear of the fascia.
  bay.band(5.185,stone,table)
  bay.weather({y:5.324,rise:.337,out:.304,thickness:.089,colour:slate,lining:'#625046'})
  bay.band(5.661,lead,[[0,.093],[.017,.093],[.017,.001],[.088,-.078],
    [.088,-.101],[.079,-.101],[.079,-.087],[-.006,.007]])
  bay.band(5.324,lead,[[.302,-.052],[.314,-.052],[.314,-.045],[.31,-.041],
    [.31,.009],[.24,.084],[.234,.075],[.302,.004]])
  f.footprintPolygon(plan)
  f.obstacle(0,end/2,5.41,end)
  gardenSteps(f,end,landing,3.55,9,2.49)
}

function shoulders(front){
  for(const k of sides){
    const x=k*2.9
    for(const [i,y] of [3.14,7.24,10.32].entries()){
      const height=i===2?1.64:2.09
      front.opening({id:'recess-'+k+'-'+i,kind:'sash',x,y,width:.506,height,
        lights:1,rows:2,trim:paint,sill:stone})
      flatArch(front,{width:.506,positions:[{x,y:y+height/2}],field:wall,brick:dark,rows:2,bearing:.03,splay:.061})
    }
  }
}

// The stack on the north wall stands well above the hip in POX0150673.
// The drive hip, depth of the ridge and flue count are deductions.
function northStack(model,f){
  const x=-2.897,z=-1.132,width=.625,length=1.172,base=11.36,crown=15.114
  const plan=roofFootprint({x,z,width,depth:length})
  model.part('north-stack',{kind:'chimney',x,y:(crown+base)/2,z,width,height:crown-base,depth:length})
  f.box(x,(base+crown)/2,z,width,crown-base,length,wall)
  for(const h of [13.248,14.342,14.936])f.box(x,h,z,width+.006,.142,length+.006,dark)
  // The narrow cap just shows two low mouths.
  const edge=plan.map(([a,b])=>[a,crown,b])
  course(f,stone,edge,[[-.009,-.03],[.057,-.03],[.057,-.018],[.077,-.018],
    [.077,.053],[.064,.067],[-.009,.067]],{loop:true,caps:false})
  f.box(x,crown+.062,z,width,.124,length,stone)
  for(const dz of [-.293,.293]){
    revolve(f,reliefColour('#914a36','brick'),[[crown+.112,.176],[crown+.19,.141],
      [crown+.211,.147],[crown+.231,.147],[crown+.236,.14],[crown+.236,.108],[crown+.121,.106]],
    {x,z:z+dz,steps:18,creases:[1,2,3,4,5]})
    f.cyl(x,crown+.126,z+dz,.112,.112,.012,'#312e29',18)
  }
  return {plan,apron:.144,upstand:.176}
}

// The two shoulders narrow to a point. A parallel hip roll misses the
// little triangular seat at the ridge. Fold each apron back towards its
// own third corner, closing the folds together at both ends of the seam.
function taperedLead(f,a,b,left,right,valley=false){
  const mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t)
  const [x,,z]=a,dx=b[0]-x,dz=b[2]-z
  const span=p=>Math.abs((p[0]-x)*dz-(p[2]-z)*dx)/Math.hypot(dx,dz)
  const cut=valley?[[.102,.012],[.098,.027],[.09,.013],[0,.008]]:
    [[.083,.006],[.032,.015],[.018,.038],[0,.046]]
  const rows=[0,.13,.87,1].map(t=>{
    const p=mix(a,b,t),k=t===0||t===1?.012:1
    const apron=c=>cut.map(([d,h])=>{
      const [u,y,v]=mix(p,c,k*d/span(c))
      return [u,y+k*h+.001,v]
    })
    return [...apron(left),...apron(right).slice(0,-1).reverse()]
  })
  loft(f,reliefColour(lead),rows,{closed:false,smooth:false,range:1600})
}

// The lead channel sits between the southern pitch and Cowley House.
// Raise its upstand over the cut slates. The last short length turns
// the exposed court corner into the gutter on the drive.
function roof(model,f,north,yard){
  const y=top+.078,peak=[0,14.213,-1.32],hip=[0,14.213,half-depth]
  const northEdge=-half-.09,southEdge=half-.193
  const faces=[[[northEdge,y,-depth-.09],[southEdge,y,-depth-.09],hip]]
  const apex=[0,ridge,end]
  for(const k of sides){
    const x=k<0?northEdge:southEdge,corner=[x,y,0]
    const cheek=[k*2.5,y,0],arris=[k*2.1,y,end]
    faces.push([corner,[x,y,-depth-.09],hip,peak],[corner,cheek,peak],
      [cheek,arris,peak],[arris,apex,peak])
    taperedLead(f,corner,peak,hip,cheek)
    taperedLead(f,cheek,peak,corner,arris,true)
    taperedLead(f,arris,peak,cheek,apex)
  }
  taperedLead(f,apex,peak,[-2.1,y,end],[2.1,y,end])
  roofPlanes(f,{faces,colour:slate,thickness:.093,openings:[northStack(model,f)],
    seams:({a,b})=>Math.max(a[2],b[2])<=peak[2]+.001})
  course(f,lead,[[half,top,-depth-.103],[half,top,0]],
    [[-.006,.25],[-.006,-.014],[.142,-.014],[.222,.079],[.226,.101],[.212,.101],
      [.208,.086],[.132,.013],[.011,.013],[.011,.254],[.006,.263],[-.006,.263]])
  f.box(half-.098,top+.065,-.022,.188,.12,.041,lead)
  const lip=top-.027
  for(const p of [north,yard]){
    const x=p===north?-5.369:-2.678
    eavesGutter(p,p.w,lip,.174)
    fallPipe(p,x,lip,groundLevel(p,x,.207),.174,.146)
  }
}

function service(yard){
  const x=-1.58,sill=gradedSill(yard,x,1.22,.33,1.08)
  yard.door({id:'service',x,sill,width:1.14,height:2.26,paint:'#453830',trim:'#6a5746'})
  flatArch(yard,{width:1.326,positions:[{x,y:sill+2.36}],field:wall,brick:dark,rows:3})
  const step=profile(-.086,-.089).projection(.108).drip(.011,.007)
    .projection(.019).ovolo(.008,.01).fillet(.051).weather(.012,.008).weather(.22,.02).points
  for(const [a,b,y] of [[0,.76,sill-.009],[.76,1.1,sill-.174]]){
    yard.box(x,(y-1.078)/2,(a+b)/2,1.79,y+.922,b-a,stone)
    course(yard,stone,[[x-.92,y,b-.123],[x+.92,y,b-.123]],step)
    const d=b-a-.209
    yard.box(x,y-.044,a+d/2,1.84,.088,d,stone)
  }
  yard.block(x,.55,1.79,1.1)
}

function serviceLights(yard,north,court){
  for(const [panel,axes] of [[yard,[-1.58,1.58]],[north,[-4.27,-.95,3.91]],[court,[0]]]){
    const width=panel===court?.85:1.29,positions=[]
    for(const x of axes){
      if(panel!==yard||x>0)airBrick(panel,x,.874)
      for(const [i,y] of [3.02,7.16,10.23].entries()){
        if(panel===yard&&!i&&x<0)continue
        const height=i===2?1.64:2.06
        panel.opening({id:'room-'+i+'-'+x,x,y,width,height,kind:'sash',lights:2,rows:4,trim:paint,sill:stone})
        positions.push({x,y:y+height/2})
      }
    }
    flatArch(panel,{width,positions,field:wall,brick:dark,rows:3,joint:.006,camber:.023})
  }
  const belt=perimeter([court,yard,north],{closed:false})
  for(const y of [1.31,5.45,8.89])belt.moulding({y,colour:stone,profile:table})
  belt.moulding({y:top,colour:stone,profile:profile(-.012,-.263).projection(.048)
    .fillet(.046).projection(.008).fillet(.009).cavetto(.052,.068)
    .projection(.014).fillet(.021).projection(-.006).fillet(.008).projection(.006)
    .fillet(.111).projection(-.122).points})
}

export function brodieWing(site,hall){
  const f=face(site,hall.north-half,hall.front)
  const model=building(f,{id:'st-hildas/north',period:'1900',width,depth,eaves:top,base:-1,wall,
    outline:[...plan,[half,-depth],[-half,-depth]].map(p=>f.survey(...p)),
    source:'OXHILD16 §6.7.1 figs 11–12, Taunt POX0150671 (1900), POX0150673 (1911), A Concise History fig. 6 (1923), NHLE 1369685',
    inferred:'North and service lights, east threshold, extent of glazing, colours, roof and drainage details, capital foliage. Stair run fitted to garden walk.'})
  f.block(0,-depth/2,width,depth)
  f.box(0,(top-1)/2,-depth/2,width-2*facingDepth,top+1,depth-2*facingDepth,wall)
  const front=model.elevation('porch',f,{skin:true})
  const yard=model.elevation('drive',face(f,0,-depth,pi),{skin:true})
  const north=model.elevation('north',face(f,-half,-depth/2,-pi/2),{skin:true,width:depth})
  const exposed=depth-(hall.front-hall.rear)
  const court=model.elevation('court',face(f,half,-depth+exposed/2,pi/2),{skin:true,width:exposed})
  shoulders(front)
  service(yard)
  serviceLights(yard,north,court)
  roof(model,f,north,yard)
  porch(model,front)
}
