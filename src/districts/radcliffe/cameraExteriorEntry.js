import {pi,sides} from '../../architecture/range.js'
import {retain} from '../../core/placement.js'
import {course} from '../../architecture/geometry/moulding.js'
import {revolve,samples} from '../../architecture/geometry/surfaces.js'
import {doorPlane,threshold,treads,halfFlight,nosing} from './cameraExteriorStair.js'
import {pane,stonework,colour,lip,stone,ash,soffit,iron} from './cameraExteriorStone.js'

// 1863 insertion (NHLE 1099146). The concentric door arch and the
// low swept cheeks can be seen from Hertford in POX0119058. Sullivan
// (2003) shows the barred opening beneath the balusters from the side.
// North panorama t2AXXFlzErqVuMDD6movHw (2017) shows a divided
// glazed head. Treat it as fixed so the leaves clear the curved soffit.
function door(f,s){
  const oak='#513423',mould='#755137'
  for(const [r,R,z,c] of [[.94,.991,14.928,lip],[.991,1.046,14.889,stone],
    [1.046,1.113,14.917,lip],[1.113,1.291,14.811,ash],[1.291,1.37,14.878,stone]]){
    s.arch(c,4,[[r,doorPlane],[r,z],[R,z],[R,doorPlane]])
    for(const k of sides)s.block(c,k*r,k*R,threshold,4,doorPlane,z)
  }
  // Enough room to pass directly under the transom. The jambs
  // beyond take the swung leaves against the wider internal reveal.
  s.arch(ash,4,[[.94,doorPlane],[1.37,doorPlane]])
  s.arch(oak,4,[[.844,14.656],[.844,14.757],[.944,14.757],[.944,14.65]])
  s.block(oak,-.943,.943,3.993,4.089,14.632,14.779)
  s.block(oak,-.071,.071,4.089,4.853,14.636,14.752)
  pane(f,14.693,.875,4,4,true)
  for(const k of sides){
    s.block(stone,k*1.111,k*1.372,3.817,4,doorPlane,14.962)
    s.block(ash,k*1.165,k*1.37,threshold,3.818,doorPlane,14.858)
    s.block(oak,k*.932,k*1.018,threshold+.008,3.993,13.743,14.681)
    s.block(mould,k*.902,k*.936,threshold+.144,3.861,13.852,14.553)
    s.block(oak,k*.887,k*.908,threshold+.199,3.806,13.904,14.501)
    s.block(mould,k*.881,k*.911,threshold+.26,3.742,13.967,14.443)
    for(const y of [2.078,2.981,3.837]){
      f.cyl(k*.931,y,14.668,.024,.024,.155,iron,8)
      f.box(k*.915,y,14.571,.027,.066,.176,iron)
    }
    f.box(k*.886,2.904,13.809,.033,.257,.064,iron)
    f.ball(k*.838,2.964,13.809,.057,.057,.057,'#b09048')
    f.obstacle(k*1.157,14.618,.444,1.045)
  }
}

function flight(s){
  let rear={spread:halfFlight,run:doorPlane,bow:0,top:threshold},rebate=0
  for(const step of treads){
    const y=step.top,n=step.bow?24:1
    const edge=(o,t,h,d=0)=>{
      const x=o.spread*Math.sin((t-.5)*pi)
      return [x,h,nosing(o,x)+d]
    }
    const riser=(c,h,H,d,D)=>s.strip(c,n,t=>[edge(step,t,h,d),edge(step,t,H,D)])
    s.strip(stone,n,t=>[edge(rear,t,y,rebate),edge(step,t,y)])
    riser(lip,y,y-.019,0,.014)
    riser(ash,y-.019,y-.044,.014,.014)
    riser(soffit,y-.044,y-.055,.014,-.012)
    riser(ash,y-.055,y-.214,-.012,-.012)
    // Each tread enters the rebate above it. The underside runs
    // continuously behind the grilles, including the middle landing.
    const underside=t=>[edge(rear,t,rear.top-.214,rebate),edge(step,t,y-.214,-.012)]
    for(const t of [0,1])s.plane(ash,edge(step,t,y),edge(rear,t,y,rebate),...underside(t))
    s.strip(soffit,n,underside)
    rear=step
    rebate=-.012
  }
}

function cheek(f,s,k){
  const x=k*1.682
  const start=16.064,end=19.373
  const rail=t=>[x,1.001+1.012*(1-t)**2,end*t+start*(1-t)]
  for(const [z,h] of [[15.747,2.013],[end+.129,1.001]]){
    const w=.267
    s.block(ash,x-w,x+w,-.37,h,z-.335,z+.335)
    s.block(stone,x-.31,x+.31,h-.073,h+.029,z-.367,z+.367)
    s.block(stone,x-.222,x+.222,h+.029,h+.74,z-.284,z+.284)
    s.block(lip,x-.267,x+.267,h+.682,h+.792,z-.339,z+.339)
    s.block(ash,x-.284,x+.284,h+.792,h+.846,z-.352,z+.352)
    f.obstacle(x,z,.534,.67)
  }
  const path=samples(12,rail)
  course(f,colour(ash),path,[[-.226,-.23],[.226,-.23],[.226,-.043],[.264,-.023],[.264,.052],[-.226,.052]])
  course(f,colour(stone),path,[[-.155,.681],[.155,.681],[.181,.739],[.213,.751],
    [.213,.814],[.142,.85],[-.142,.85],[-.213,.814],[-.213,.751],[-.155,.681]])
  for(let i=1;i<=9;i++){
    const [,y,z]=rail(i/10)
    revolve(f,colour(stone),[[y-.055,.119],[y+.084,.119],[y+.103,.083],
      [y+.154,.107],[y+.252,.136],[y+.34,.11],[y+.509,.063],[y+.559,.066],
      [y+.598,.091],[y+.638,.086],[y+.65,.117],[y+.764,.117]],
      {x,z,steps:9,creases:[1,2,9,10],range:185})
  }
  // Grated void below the sloping string. The bottom scroll returns
  // to the paving clear of the widening ends of the lowest steps.
  for(let i=1;i<24;i++){
    const [,y,z]=rail(i/24)
    f.box(x+k*.144,(y-.26)/2,z,.043,y-.161,.035,iron)
  }
  s.block(soffit,x-.203,x+.203,-.28,.11,start,end)
  course(f,colour(stone),samples(8,t=>[x+.12*k*t,.054+.866*(1-t)**2,19.77+.671*t]),
    [[-.13,-.19],[.13,-.19],[.13,.034],[.114,.061],[-.114,.061],[-.13,.034]])
  f.obstacle(x,(start+end)/2,.451,end-start)
  f.obstacle(x+.061*k,20.086,.292,.653)
}

export function northEntry(f){
  const s=stonework(f)
  const fittings=retain(f,'Camera north entry')
  s.block(ash,-1.37,1.37,-.51,threshold-.214,13.12,14.85)
  door(fittings,s)
  flight(s)
  for(const k of sides)cheek(fittings,s,k)
  f.footprint(0,17.99,3.88,5.81,0)
}
