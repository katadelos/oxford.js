import {stoneCasements,wall,dress} from './manchesterLibraryLights.js'
import {building} from '../architecture/building.js'
import {face,pi,sides,slate} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {room,gasPendant,skirting,oak} from './manchesterWalk.js'
import {floor} from './manchesterFrame.js'
import {libraryFloor} from './manchesterMosaic.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {loft} from '../architecture/geometry/surfaces.js'
import {stairs,balustrade} from '../architecture/circulation/stairs.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {gutter,downpipe,flashing} from '../architecture/roofs/rainwater.js'
import {leadRolls} from '../architecture/roofs/leadwork.js'

const lightOak=reliefColour('#a48154','wood')
const stone=reliefColour(dress)
const lead=material('lead','#706d68')
const string=profile(0,-.073,.0006).ovolo(.049,.032).fillet(.012).projection(.021)
  .drip(.016,.007).projection(.024).line(.006,.007).fillet(.029).line(-.006,.006)
  .weather(.086,.051).projection(-.024).points

function corridor(p,order,inner,source){
  const f=face(p,24.15,-19.77,-pi/2),width=16.66
  const model=building(f,{id:'manchester/corridor',width,depth:2.4,eaves:4.64,
    base:-1.2,wall,period:1901,source,inferred:'Walk width, five triplets, doors, ironwork and lead flat estimated.'})
  const court=model.elevation('court',f,{skin:true})
  f.footprint(0,-1.2,width,2.4)
  f.obstacle(0,-.13,width,.26)
  // The panelled side of the west door faces the walker. Its other
  // side meets the service building on the line z=-28.10.
  const terminal=model.elevation('west',face(f,-8.17,-1.28,pi/2),{skin:true,width:2.24})
  room(terminal,'service',0,1.17,2.48)
  f.obstacle(-8.25,-1.2,.16,2.4)
  f.box(0,4.067,-1.28,width,.974,2.24,wall)
  const bench=profile(-.008,-.062,.0007).projection(.085).ovolo(.012,.011)
    .fillet(.031).line(-.006,.006).fillet(.014).projection(-.091).points
  for(let i=0;i<5;i++){
    const x=(i-2)*3.24
    stoneCasements(order,court,'walk-'+i,x,2.293,2.55,2.266,{n:3,bar:0,rise:0,clear:true})
    course(f,lightOak,[[x+1.343,1.16,-.16],[x-1.343,1.16,-.16]],bench)
    if(i===1||i===4)room(inner,'room-'+i,x-4.22,1.26,2.57)
    else stoneCasements(order,inner,'room-'+i,x-4.22,2.29,1.66,1.89,{bar:0})
    if(i%2===0)gasPendant(face(f,x,-1.268))
  }
  for(const y of [.49,.95,3.61,4.43])court.moulding({y,colour:dress,profile:string})
  // Skirting and cornice stop at the moulded doorcases.
  inner.moulding({y:floor,colour:oak,profile:skirting,from:-12.39,to:4.11})
  terminal.moulding({y:floor,colour:oak,profile:skirting})
  course(f,lightOak,[[8.33,floor,-.16],[-8.17,floor,-.16]],skirting)
  const coving=profile(-.009,-.147).projection(.038).fillet(.024).cavetto(.064,.071)
    .fillet(.008).projection(.024).ovolo(.019,.026).fillet(.019).points
  course(f,stone,[[8.33,3.58,-.16],[-8.17,3.58,-.16],[-8.17,3.58,-2.4],[8.33,3.58,-2.4]],coving)
  // Lay the sheets down the fall. Fold up against the library and drip
  // into the gutter over the court walk.
  const roof=roofPlanes(f,{faces:[[[-8.33,4.65,-2.4],[8.33,4.65,-2.4],
    [8.33,4.572,.09],[-8.33,4.572,.09]]],thickness:.073,colour:lead})
  leadRolls(f,roof,{spacing:.64,radius:.017})
  course(f,lead,[[-8.33,4.649,-2.4],[8.33,4.649,-2.4]],[
    [0,-.014],[.106,-.014],[.106,.008],[.015,.022],[.015,.157],[0,.16]])
  gutter(f,{path:[[-8.33,4.519,.048],[8.33,4.519,.048]]})
  for(const k of sides)downpipe(f,{path:[[k*8.063,4.211,.184],[k*8.063,.283,.184],[k*8.063,.11,.376]],radius:.048})
}

// A dog-leg within the 2.92 m eastern pocket leaves the whole angle
// clear. The short westward flight from the professors' landing makes
// up the difference to the library level (Appendix E). Exact disposition,
// rise and treads conjectural. Keep the non-public stair out of the route.
function flights(landing,inner){
  const first=4.002,library=4.76,half=(first+floor)/2
  const axis=-.616,run=3.093,width=1.211
  const turn=face(landing,axis,-1.536,-pi/2)
  stairs(turn,{style:'dogleg',width,y:floor,rise:first-floor,run,
    count:22,nosing:.025,guards:[1],colour:lightOak,railColour:lightOak})
  // Bed the half-landing on the north wall. The two projecting bearers
  // pick up the sloping strings one tread short of the turn.
  const start=axis+run/2,stop=start+width
  landing.box((stop+2.345)/2,half-.0675,-1.536,2.345-stop,.135,2*width+.22,oak)
  for(const z of [-2.713,-.359]){
    const head=start-.22
    landing.box((head+2.345)/2,half-.21,z,2.345-head,.155,.146,oak)
    landing.box(2.258,half-.628,z,.174,.717,.15,oak)
    landing.beam(1.348,half-.288,z,2.246,half-.917,z,.118,oak)
  }
  const mould=[[-.048,-.116],[.043,-.116],[.053,-.106],[.053,-.078],[.049,-.078],
    [.049,-.071],[.053,-.071],[.053,.048],[-.048,.048]]
  for(const k of sides){
    const z=-1.536+k*.119,l=axis-run/2,y=k>0?first:floor
    course(landing,lightOak,[[l,y-.048,z],[start,half-.048,z]],mould)
  }
  landing.box(0,.178,-1.542,4.69,.372,2.757,wall)
  landing.box(-2.254,first-.119,-.685,.182,.238,1.04,oak)
  // A projecting landing square across the last riser, stopping
  // before the low end of the first flight below.
  landing.box(-1.53,first-.119,-2.074,1.63,.238,1.738,oak)
  stairs(face(landing,-1.53,-3.51),{width:1.56,y:first,rise:library-first,run:1.136,
    count:4,nosing:.024,guards:[1],colour:lightOak,railColour:lightOak})
  landing.box(0,library-.152,-4.694,4.69,.304,1.232,oak)
  landing.box(.794,library-.152,-6.793,3.102,.304,2.986,oak)
  balustrade(landing,{path:[[-.759,library,-4.08],[2.345,library,-4.08]],style:'wood',colour:lightOak})
  inner.door({id:'library',x:7.67,sill:library,width:1.56,height:2.559,paired:true,paint:oak})
  room(inner,'common',8.601,1.186,2.47)
  // The compartment between the walk and the stair windows is behind
  // this lining. Leave room for the turn of the corridor, not a solid
  // core running into the first window.
  landing.box(-1.091,1.927,-5.607,2.186,3.852,.183,wall)
  landing.box(-.083,1.927,-6.992,.17,3.852,2.774,wall)
  landing.box(-1.091,.133,-6.959,2.185,.462,2.644,wall)
  landing.box(-1.091,3.738,-6.959,2.185,.237,2.644,wall)
}

function stairCap(landing,stair,order){
  const turret=face(landing,1.69,-.27)
  const top=stair.elevation('turret',turret,{base:8.3,top:13.34,skin:true,width:1.64})
  turret.box(0,10.82,-1.09,1.64,5.04,1.86,wall)
  for(const [id,y] of [['slit-9.41',9.646],['slit-11.9',11.975]])
    stoneCasements(order,top,id,0,y,.302,1.149,{n:1,bar:0,rise:.088})
  for(const y of [10.49,13.12,13.35]){
    const ring=[[-.82,y,0],[.82,y,0],[.82,y,-2.02],[-.82,y,-2.02]]
    course(turret,stone,ring,string,{loop:true,caps:false})
  }
  // Hills & Saunders n72: the stair tower interrupts the eastern
  // slope. Carry the return of the lower course under its lead apron.
  const cap=(y,r)=>[[-r,y,-1-r],[-r,y,-1+r],[r,y,-1+r],[r,y,-1-r]]
  loft(turret,stone,[cap(13.42,1.02),cap(13.57,.91),cap(13.61,.96),
    cap(13.73,.82),cap(14.51,.11)],{smooth:false,caps:true,range:1300})
  for(const k of sides)for(const j of sides)
    turret.box(k*.819,13.512,-1+j*.819,.259,.276,.262,dress)
  order.pinnacle(top,{y:14.48,z:-1,width:.22,shaft:.19,height:.39,panel:false,crockets:1})
  const plan=[[.87,-2.29],[2.51,-2.29],[2.51,-.27],[.87,-.27]]
  // At x=21.86 the shallower link shares the front eaves but its ridge
  // finishes 1.52 m further forward. Step the lead down the exposed cheek.
  landing.gable(-2.249,8.3,-4.22,.192,2.383,8.44,wall)
  flashing(face(landing,-2.345,0,-pi/2),{path:[[-5.4,8.389,.006],[-3.49,10.08,.006]],width:.117})
  roofPlanes(landing,{wings:[{width:4.69,depth:8.64,y:8.287,rise:2.443,z:-4.22}],
    colour:material('slate',slate),thickness:.153,openings:[{plan,apron:.133,upstand:.133}]})
  gutter(landing,{path:[[-2.345,8.219,.041],[2.345,8.219,.041]]})
  gutter(landing,{path:[[2.345,8.219,-8.481],[-2.345,8.219,-8.481]]})
  downpipe(face(landing,0,-8.44,pi),{path:[[2.13,7.926,.19],[2.13,.321,.19],[2.13,.154,.362]],radius:.046})
  downpipe(landing,{path:[[-2.214,7.926,.204],[-2.214,.321,.204],[-2.214,.154,.382]],radius:.046})
}

export function passage(p,order,inner,source){
  libraryFloor(p)
  corridor(p,order,inner,source)
  const landing=face(p,24.205,-3)
  const stair=building(landing,{id:'manchester/stair',width:4.69,depth:8.44,eaves:8.3,
    wall,period:1901,source,base:-1.2,inferred:'Flight arrangement, upper landing, stair windows towards court and hidden roof intersection estimated.'})
  landing.footprint(0,-4.22,4.69,8.44)
  landing.obstacle(0,-1.46,4.69,2.92)
  landing.obstacle(-1.2,-7.05,2.29,2.78)
  const street=stair.elevation('street',landing,{skin:true})
  const end=stair.elevation('end',face(landing,0,-8.44,pi),{skin:true})
  const side=stair.elevation('court',face(landing,-2.345,-6.92,-pi/2),{skin:true,width:3.04})
  for(const k of sides)
    stoneCasements(order,street,'landing-'+k,k*1.04,2.387,.795,1.988,{n:1,bar:1.174,rise:.099})
  stoneCasements(order,street,'study',-1.04,6.357,1.412,1.957,{bar:0,rise:.114})
  stoneCasements(order,street,'turn',1.04,6.357,.726,1.957,{n:1,bar:0,rise:.114})
  // The covered walk passes through this wall. Keep the lower string
  // on the pier and the upper string continuous above the ceiling.
  end.cut(-1.145,1.79,2.4,3.58)
  stoneCasements(order,end,'stairs',1.13,5.181,1.64,2.621,{bar:1.513})
  stoneCasements(order,side,'stairs',0,2.377,1.83,2.188,{bar:1.182})
  for(const y of [.86,4.4,5.26,8.18]){
    street.moulding({y,profile:string,colour:dress})
    end.moulding({y,profile:string,mitres:[0,1],from:y<4.5?.055:-2.345,colour:dress})
    side.moulding({y,profile:string,mitres:[1,0],colour:dress})
  }
  flights(landing,inner)
  stairCap(landing,stair,order)
}
