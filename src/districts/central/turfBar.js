// Turf Tavern, 1913. NHLE 1369443 describes the house but gives no
// arrangement for the fittings. The short return, stock and finish are
// conjecture. Compare the pewter counter, mirrored shelves and gravity
// spirit taps of the 1909 refit at the Haunch, Salisbury (NHLE 1273531).
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {profile,course} from '../../architecture/geometry/moulding.js'
import {loft,samples} from '../../architecture/geometry/surfaces.js'
import {panel} from '../../architecture/craft/oak.js'
import {aleGlass,whisky,syphon,bottle} from '../../architecture/barStock.js'
import {beerEngine,tankard,goblet} from '../../architecture/innFittings.js'
import {brass,old,steel,black,nut,ebony,finish,pipe,turned,frame,edge,silver} from '../north/lambCabinet.js'
import {changeDish,matchStand} from '../north/eagleRoomDetails.js'

const oak=material('wood','#72402a'),deal=material('paint','#2f5148')
const pewter=material('iron','#b6b2a4'),china=material('paint','#f2dfbb')
const top=1.017,range=95

// The thin metal facing turns down over the bullnose. Follow it round
// the end on the door side, along the bar and back to the dresser.
function counter(f){
  const rail=[[-2.058,.924,-.28],[-2.058,.924,.252],[2.058,.924,.252],[2.058,.924,-1.198]]
  const bed=profile(-.085).projection(.05).ovolo(.025,.021).fillet(.009)
    .cavetto(.029,.021).astragal(.008).fillet(.013)
  course(f,finish(oak),rail,bed.points,{range})
  course(f,finish(pewter),rail,[[0,.067],[.027,.067],[.031,.071],[.031,.086],
    [.029,.09],[.025,.093],[0,.093]],{range})
  for(const [x,z,w,d] of [[0,0,4.116,.504],[1.85,-.725,.416,.946]]){
    f.obstacle(x,z,w+.06,d+.054)
    f.box(x,.477,z,w-.095,.954,d-.084,ebony)
    f.box(x,.978,z,w,.068,d,oak)
    f.box(x,1.0145,z,w,.005,d,pewter)
  }
  // Roll the keeper's edge too, except where the drip tray projects.
  f.box(1.626,.98,-.725,.032,.074,.946,pewter)
  f.box(1.85,.903,-1.18,.414,.082,.036,oak)
  f.box(-.224,.98,-.266,3.668,.074,.028,pewter)
  panel(placed(f,1.69,-.725,-pi/2,.038),{width:.924,height:.897,colour:oak})
  f.box(.5795,.99,-.308,1.146,.054,.056,steel)
  for(const k of sides)f.beam(.5795+k*.49,.79,-.2,.5795+k*.49,.963,-.318,.029,old)

  for(let j=-3;j<=3;j++){
    const x=.661*j
    f.box(x,.504,.21,.073,.891,.076,oak)
    for(const h of [.122,.869])f.box(x,h,.217,.102,.089,.091,nut)
    for(const h of [.169,.808])edge(f,x,h-.019,.239,.11)
    if(j<3)panel(placed(f,x+.3305,.187,0,.101),{width:.608,height:.779,colour:oak})
  }
  f.box(0,.054,.218,4.03,.108,.078,ebony)
  f.box(0,.906,.203,4.03,.086,.079,nut)
  panel(placed(f,-2.014,0,-pi/2,.026),{width:.49,height:.911,colour:oak})
  for(let i=0;i<3;i++)panel(placed(f,2.014,.002-i*.479,pi/2,.026),
    {width:.476,height:.911,colour:oak})
  // The foot rail turns into its sockets on the two end stiles.
  pipe(f,[[-1.983,.177,.235],[-1.983,.177,.3],[-1.972,.177,.326],[-1.946,.177,.337],
    [1.946,.177,.337],[1.972,.177,.326],[1.983,.177,.3],[1.983,.177,.235]],.019,old)
  for(const i of [-3,-2,0,2,3]){
    const x=.661*i
    f.cyl(x,.177,.256,.037,.041,.024,brass,18,0,pi/2)
    if(Math.abs(i)===3)continue
    f.cyl(x,.177,.299,.013,.017,.09,old,12,0,pi/2)
    f.ball(x,.177,.337,.028,.028,.028,brass)
    turned(f,x,0,.337,old,[[0,.037],[.011,.037],[.019,.029],[.027,.016],[.149,.013],[.163,.021]])
  }
  // Drawer fronts, stops and finger pulls along the service side.
  for(let i=-3;i<=2;i++){
    const p=face(f,.591*i+.06,-.212,pi)
    panel(placed(p,0,0,0,.063),{width:.587,height:.57,colour:oak})
    p.box(0,.777,.009,.579,.247,.024,nut)
    frame(p,0,.777,.02,.51,.182,ebony,.01)
    pull(p,.814,.023)
  }
  beerEngine(f,.5795,top,-.126,4,1,.14)
}

function pull(p,y,z){
  for(const k of sides)p.cyl(k*.056,y,z,.017,.017,.013,old,12,0,pi/2)
  pipe(p,[[-.056,y,z],[-.056,y-.014,z+.026],[-.047,y-.018,z+.032],
    [.047,y-.018,z+.032],[.056,y-.014,z+.026],[.056,y,z]],.006,brass,[1,0,0])
}

// Recess the glasses behind the raised lip on the drainer. The three
// draw-offs sit higher than the measures so they can lift out sideways.
function spirits(p){
  silver(p,0,1.51,.064,1.126,.84)
  p.box(0,1.26,.181,1.25,.168,.091,oak)
  for(const y of [1.184,1.333])p.box(0,y,.226,1.203,.007,.006,brass)
  p.box(0,.927,.303,.844,.021,.221,steel)
  for(let i=-11;i<=11;i++)p.box(i*.035,.938,.303,.022,.007,.193,black)
  for(const k of sides)p.box(k*.421,.936,.304,.012,.026,.229,old)
  for(let i=-1;i<=1;i++){
    const x=i*.267
    p.cyl(x,1.258,.228,.056,.056,.015,old,24,0,pi/2)
    p.cyl(x,1.258,.241,.034,.048,.018,brass,24,0,pi/2)
    for(const k of sides)p.ball(x+.043*k,1.258,.236,.004,.004,.003,steel)
    p.cyl(x,1.258,.288,.018,.021,.092,brass,14,0,pi/2)
    turned(p,x,1.18,.331,brass,[[0,.012],[.007,.016],[.011,.016],[.014,.011],
      [.046,.014],[.057,.026],[.09,.026],[.095,.031],[.103,.03],[.11,.015],[.14,.01]])
    p.cyl(x,1.179,.331,.009,.009,.002,black,12)
    p.cyl(x,1.32,.331,.011,.011,.105,old,10,pi/2)
    for(const k of sides)p.ball(x+k*.051,1.32,.331,.021,.015,.015,i?ebony:china)
    if(i!==1)whisky(p,x,.9415,.331,0)
  }
}

// Two rows of bottles and a low gallery for the glass. Carry one
// rail round the exposed shelf ends to keep the first bottle in place.
function rack(p,side){
  for(let i=-5;i<=5;i++){
    const x=i*.117
    p.box(x,1.424,.036,.115,1.04,.031,deal)
    p.cyl(x-.055,1.424,.053,.004,.004,1.036,ebony,8)
  }
  for(const y of [1.222,1.614]){
    p.box(0,y-.021,.158,1.282,.042,.228,nut)
    edge(p,0,y-.042,.261,1.284)
    for(const k of [-1,0,1]){
      p.cyl(.535*k,y+.043,.251,.006,.009,.096,brass,10)
      p.ball(.535*k,y+.092,.251,.011,.011,.011,old)
    }
    pipe(p,[[-.535,y+.081,.048],[-.535,y+.081,.251],[.535,y+.081,.251],[.535,y+.081,.048]],.005,brass)
  }
  for(let i=0;i<8;i++){
    const x=(i-3.5)*.129
    if(side<0){
      bottle(p,x,1.614,.148,i<5?0:3,'beer')
      if(i<4)syphon(p,x,1.222,.163,i*.27)
      else bottle(p,x,1.222,.166,6,'beer')
    }else{
      bottle(p,x,1.614,.147,[2,2,7,7,7,4,5,5][i])
      bottle(p,x,1.222,.166,i<3?3:0)
    }
    if(side>0)aleGlass(p,x,.916,.143,0)
    else if(i<5)whisky(p,x,.916,.138,0)
  }
  if(side<0)for(let i=0;i<5;i++)tankard(p,-.43+i*.19,.916,.329,false,-.61)
  else for(let i=0;i<4;i++)goblet(p,-.416+i*.114,.916,.308)
}

function dresser(f){
  const p=face(f,0,-1.66)
  p.obstacle(0,.24,4.172,.48)
  p.box(0,.429,.176,4.102,.858,.352,ebony)
  p.box(0,.887,.231,4.172,.058,.462,nut)
  p.box(0,1.443,.012,4.11,1.054,.024,oak)
  edge(p,0,.855,.45,4.17)
  // Stop the doors short of the return.
  for(let i=-3;i<=2;i++){
    const door=face(p,.597*i+.045,.37)
    panel(placed(door,0,0,0,.034),{width:.592,height:.814,colour:oak})
    door.cyl(.224,.735,.033,.009,.013,.066,old,12,0,pi/2)
    door.ball(.224,.735,.075,.018,.018,.022,brass)
    for(const y of [.163,.721]){
      door.box(-.257,y,.016,.069,.039,.009,old)
      door.cyl(-.291,y,.023,.008,.008,.062,brass,10)
    }
  }
  for(const k of sides)rack(face(p,k*1.327,0),k)
  spirits(p)
  for(const x of [-1.99,-.663,.663,1.99]){
    p.box(x,1.43,.115,.097,1.032,.23,oak)
    p.box(x,.967,.261,.11,.102,.113,ebony)
    turned(p,x,1.018,.26,nut,[[0,.056],[.017,.061],[.03,.044],[.049,.046],[.062,.03],
      [.096,.037],[.151,.042],[.19,.032],[.22,.045],[.237,.039],[.246,.026],
      [.767,.021],[.79,.031],[.812,.024],[.831,.044],[.847,.045],[.856,.058],[.872,.058]])
    for(const y of [1.058,1.244,1.805])p.cyl(x,y,.26,.047,.046,.009,brass,18)
    p.box(x,1.925,.258,.133,.071,.147,ebony)
  }
  p.box(0,1.952,.158,4.079,.05,.316,nut)
  course(p,finish(oak),[[-2.033,1.949,0],[-2.033,1.949,.31],[2.033,1.949,.31],[2.033,1.949,0]],
    profile(-.009).projection(.022).astragal(.006).cymaRecta(.029,.031).fillet(.009).points,{range})
  p.box(0,2.011,.184,4.17,.02,.368,ebony)
}

// Clean glasses stand on the zinc slats. The drying cloth runs over
// the tray rim and the short end facing the room.
function rinse(f){
  const p=placed(f,1.85,-.725,pi/2,top)
  p.box(0,.014,0,.614,.028,.301,steel)
  p.box(0,.027,0,.576,.008,.262,black)
  for(let i=-8;i<=8;i++)p.box(i*.032,.035,0,.016,.01,.263,pewter)
  for(const k of sides){
    p.box(k*.297,.033,0,.02,.031,.299,pewter)
    p.box(0,.033,k*.14,.578,.031,.018,pewter)
  }
  for(const x of [-.207,-.096,.015])aleGlass(p,x,.04,-.024,0)
  const fold=(z,h)=>samples(24,t=>{
    const a=t-.5,r=.008*Math.cos(t*6*pi)
    return [.15+.145*a,h+r,z+r]
  })
  const hem=fold(.236,-.207),rows=[fold(-.104,.048),fold(.091,.052),fold(.139,.057),
    fold(.164,.052),fold(.191,.029),fold(.213,.014),fold(.232,.011),fold(.24,-.004),
    fold(.24,-.14),fold(.239,-.16),fold(.238,-.171),fold(.238,-.179),fold(.237,-.184),hem]
  for(let i=1;i<rows.length;i++)loft(p,finish(i===10||i===12?deal:china),rows.slice(i-1,i+1),{closed:false,range})
  for(const [x,y,z] of hem)p.beam(x,y,z,x+.002,y-.013,z,.002,china)
}

export function turfBar(f){
  counter(f)
  dresser(f)
  rinse(f)
  // Leave the handover at x=-.47 clear from both sides of the counter.
  const p=placed(f,0,0,0,top)
  changeDish(p,-1.012,0,.059)
  tankard(p,-1.358,0,.103,true,-.37)
  bottle(p,-1.479,0,-.072,3,'beer')
  tankard(p,-1.692,0,-.102,false,-.91)
  matchStand(p,-1.862,0,.117)
  syphon(p,1.472,0,-.103,-.8)
  whisky(p,1.578,0,.049,.18)
  aleGlass(p,1.825,0,.129,.38)
}
