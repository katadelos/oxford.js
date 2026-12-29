import {site} from '../../core/site.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {arch,face,stack,pi,sides,oak,iron} from '../../architecture/range.js'
import {house,outbuilding,stone,buff,lime,brick,boundary} from '../east/oldHeadingtonFabric.js'
import {dress,rubble,boards,paint,stoneSlates,light} from './standlakeFabric.js'
import {broadleaf} from '../../landscape/trees.js'
import {parcel,path,gravel,clay} from '../../landscape/cover.js'
import {swinfordBridge,grade} from './swinfordLevels.js'
import {bridges} from './swinfordBridge.js'

// OS SP4408 plot 604, NHLE 1048311. The front with the two thermal
// windows is down by the water, at right angles to the road. Only
// one storey shows above the raised road beside the ticket shutters.
// Position the ledges off the slope, not the lower door sill.
function gateHouse(){
  const q=swinfordBridge
  const f=site(-46,-8.63,q.a-46*q.c+8.63*q.s,q.b-46*q.s-8.63*q.c,q.angle)
  const level=x=>grade(q,x)-f.datum
  const range=(frame,id,width,depth,eaves,rise,hip)=>{
    frame.w=width
    return streetRange({id:'swinford/toll-house/'+id,period:1910,wall:hip?dress:rubble,
      depth,eaves,gableBase:-2.461,gableEnds:sides,roof:{rise,cover:stoneSlates,kind:hip?'hipped':'gable'},
      source:'OS SP4408, NHLE 1048311.',inferred:'Hatch spacing, roof pitches, floor levels and rear openings.'},frame)
  }
  const main=face(f,-43.98,-8.92,pi/2)
  const {front,rear}=range(main,'river',10.217,4.801,5.411,2.02,true)
  front.box(0,2.976,.031,10.318,.168,.207,dress)
  for(const x of [-3.381,.019,3.419]){
    light(front,'upper-'+x,x,4.126,1.416,1.329,x<0?3:2,'casement',boards)
    front.box(x,4.944,.022,1.677,.249,.243,dress)
    if(x<3){
      front.opening({id:'arched-'+x,x,y:1.79,width:2.211,height:1.22,lights:3,kind:'segmental',rise:1.105,rows:3,bars:0,trim:boards})
      arch(front,x,1.293,1.179,1.179,.141,.167,dress)
      for(const k of sides)front.box(x+k*.413,1.764,.014,.095,1.108,.119,dress)
      front.box(x,1.116,.045,2.632,.149,.267,dress)
    }
  }
  front.door({id:'river-door',x:3.419,width:1.189,sill:.121,height:2.067,paint:oak,kind:'boarded'})
  arch(front,3.419,2.189,.653,.631,.126,.169,dress)
  light(rear,'upper',3.27,4.158,1.32,1.21)
  light(rear,'lower',3.27,1.633,1.32,1.21)
  stack(main,1.972,7.062,-2.403,2,brick)
  const wing=face(f,-53.972,-3.812)
  const office=range(wing,'road',10.382,4.679,5.173,2.251,false)
  const h=level(-54)
  for(const x of [-3.518,0,3.518])for(const y of [1.524,3.847])
    light(office.rear,'yard-'+x+'-'+y,x,y,1.224,1.137,2,'casement',boards)
  for(const k of sides){
    stack(wing,k*4.378,7.213,-2.339,2,brick)
    const x=k*1.973,y=level(x-53.972)+1.224
    office.front.opening({id:'hatch-'+k,x,y,width:.575,height:.672,kind:'casement',lights:1,trim:paint})
    wing.box(x,y-.393,.154,.848,.104,.442,oak)
    wing.box(x+k*.596,y,.054,.531,.73,.083,paint)
    for(const j of sides)wing.box(x+k*.581,y+j*.228,.104,.473,.043,.037,iron)
    wing.box(x,y+.405,.056,.963,.133,.208,boards)
  }
  office.front.door({id:'office',x:-3.827,sill:level(-57.799)+.09,width:1.013,height:2.128,kind:'boarded',paint})
  // The oblique checks let the keeper look along both wheel tracks.
  wing.box(0,h+.705,.304,1.804,1.752,.702,rubble)
  wing.box(0,h+2.712,.304,1.814,.716,.702,rubble)
  for(const k of sides){
    const bay=face(wing,k*.968,.327,.599*k)
    for(const x of [-.32,0,.32])bay.box(x,h+1.96,0,.066,1.393,.086,paint)
    bay.box(0,h+1.96,0,.729,1.302,.065,'#354544')
    bay.box(0,h+2.169,.044,.784,.049,.088,paint)
    bay.box(0,h+1.204,0,.841,.118,.193,dress)
  }
  wing.box(0,h+1.96,.664,1.663,1.35,.076,'#354544')
  for(const x of [-.81,-.27,.27,.81])wing.box(x,h+1.96,.714,.079,1.413,.103,paint)
  wing.box(0,h+2.169,.714,1.783,.071,.103,paint)
  wing.box(0,h+1.204,.688,1.886,.133,.217,dress)
  wing.box(0,h+2.731,.351,2.516,.132,1.04,'#686561')
  wing.obstacle(0,.335,2.274,.77)
  // Toll gate shown swung back for an open passage. No modern booth.
  for(const k of sides){
    const x=-62.26,z=k*2.722,y=level(x)
    f.box(x,y+.477,z,.297,2.11,.297,oak)
    f.box(x,y+1.481,z,.337,.109,.337,iron)
    f.obstacle(x,z,.337,.337)
    for(const v of [.358,1.163])f.box(x+1.262,y+v,z,2.452,.094,.111,paint)
    for(let i=1;i<10;i++)f.box(x+i*.255,y+.777,z,.071,.924,.069,paint)
    f.beam(x,y+.358,z,x+2.438,y+1.163,z,.109,oak)
    f.obstacle(x+1.267,z,2.484,.105)
  }
}

// Eynsham Wharf. The long north side of the Talbot follows the
// railway embankment. Match the length of the public house on the
// NLS 25-inch inset and keep the shorter wing clear of the bend.
// Wall colours, stacks, window positions and rear uses inferred.
function eynshamWharf(s){
  house(-7032,-2432,-7007,-2418,7.82,5.532,3.122,lime)
  outbuilding(-6998,-2425,-6984,-2432,4.71,2.981)
  parcel([[-7041,-2428],[-7031,-2429],[-7003,-2411],[-7010,-2409]],gravel)
  outbuilding(-6923,-2500,-6912,-2494,4.187,3.16)
  house(-6910,-2493,-6903,-2489,6.21,4.947,2.421,stone)
  outbuilding(-6876,-2478,-6862,-2489,5.148,3.91)
  path([[-6930,-2460],[-6925,-2471],[-6915,-2496]],2.331,clay)
  boundary([[-6910,-2467],[-6896,-2478]],1.087)
  boundary([[-6886,-2487],[-6872,-2500]],1.087)
  for(const p of [[-6932,-2474,11.933],[-6983,-2354,9.321],[-6978,-2359,7.12]])broadleaf(s,...p)
}

function hamlet(s){
  // NLS plots 600, 604 and 606. Two long terraces are at right
  // angles to the turnpike. The one facing the northeast abuts the
  // yard. The eastern roof ridge and door hands are estimates.
  house(-6566,-2030,-6576,-2012,12.032,4.88,3.711,stone,3)
  outbuilding(-6573,-2005,-6574,-2000,3.544)
  house(-6610,-2043,-6616,-2039,4.976,4.492,2.462,lime)
  house(-6610,-1986,-6618,-1994,5.14,4.591,2.281,stone)
  house(-6625,-1953,-6613,-1963,5.37,4.38,2.66,brick,2)
  house(-6613,-1963,-6594,-1971,4.139,4.481,2.376,stone,3)
  outbuilding(-6593,-1971,-6586,-1957,3.52)
  outbuilding(-6639,-1926,-6624,-1947,6.018,3.55)
  outbuilding(-6620,-1948,-6600,-1937,4.913)
  outbuilding(-6609,-1907,-6594,-1936,6.187,4.032)
  house(-6634,-1909,-6640,-1890,8.611,5.113,3.647,stone)
  outbuilding(-6643,-1879,-6662,-1887,5.363)
  outbuilding(-6655,-1895,-6651,-1908,3.354)
  outbuilding(-6681,-1891,-6675,-1904,4.542)
  outbuilding(-6665,-1880,-6672,-1858,4.018)
  parcel([[-6639,-1928],[-6622,-1949],[-6597,-1935],[-6609,-1908],[-6630,-1905]],clay)
  path([[-6564,-1904],[-6612,-1895],[-6624,-1898],[-6620,-1916],[-6615,-1928]],3.041,clay)
  // The short turn to the lodge stops at the garden wall.
  house(-6531,-1778,-6533,-1788,7.72,4.814,3.213,buff,1,'villa')
  boundary([[-6541,-1778],[-6543,-1795],[-6529,-1793]],1.091)
  path([[-6556,-1786],[-6549,-1774],[-6531,-1775]],2.483,gravel)
  for(const p of [[-6505,-2073,10.1],[-6519,-2064,8.12],[-6521,-2082,11.26],
    [-6539,-1766,9.53],[-6613,-1937,8.412]])broadleaf(s,...p)
  // Boat slide below the flash weir, as labelled on SP4408 before
  // the pound lock. Timber runners and intervals of rollers inferred.
  const f=site(0,0,-6510,-2185,.584),head=-4.179-f.datum
  for(let i=0;i<29;i++){
    const x=(i-14)*.439,y=head-.119*x
    f.cyl(x,y,0,.126,.126,2.813,boards,12,0,pi/2)
  }
  for(const k of sides){
    f.beam(-6.47,head+.663,k*1.402,6.47,head-.874,k*1.402,.194,oak)
    for(const x of [-6.24,-2.08,2.08,6.24]){
      f.box(x,head-.68-.119*x,k*1.402,.174,1.953,.173,oak)
      f.obstacle(x,k*1.402,.175,.176)
    }
  }
}

// Farmoor, OS 554 and 538. A pair of angular yards behind the
// hedged fork. The trees, ditch and laid boundary are in botleyOutskirts
// and oxfordWestFields. Keep the spring and west footpath open.
function farmoor(){
  house(-5782,-154,-5763,-163,7.217,5.08,3.191,stone,2)
  outbuilding(-5762,-171,-5748,-177,4.141)
  outbuilding(-5747,-173,-5743,-163,6.02)
  outbuilding(-5757,-143,-5736,-153,4.63)
  outbuilding(-5760,-135,-5770,-145,5.32)
  outbuilding(-5733,-110,-5723,-114,5.291)
  parcel([[-5782,-153],[-5748,-170],[-5743,-156],[-5773,-142]],clay)
  path([[-5823,-183],[-5804,-166],[-5785,-148],[-5762,-156]],3.157,clay)
  house(-5735,-71,-5708,-82,8.37,5.26,3.53,stone)
  outbuilding(-5720,-69,-5713,-55,6.622)
  outbuilding(-5744,-56,-5737,-33,6.342)
  outbuilding(-5730,-33,-5706,-41,5.097,3.71)
  outbuilding(-5700,-30,-5698,-17,4.016)
  outbuilding(-5697,23,-5691,49,6.656)
  parcel([[-5745,-66],[-5723,-73],[-5707,-42],[-5734,-33]],gravel)
  path([[-5791,-69],[-5756,-68],[-5745,-65],[-5731,-51]],3.442)
  // Keeper's house below Rough Copse.
  house(-5337,-647,-5329,-642,6.18,4.425,2.783,brick)
  outbuilding(-5379,-599,-5370,-605,4.126)
}

export function swinford(s){
  bridges()
  gateHouse()
  eynshamWharf(s)
  hamlet(s)
  farmoor()
}
