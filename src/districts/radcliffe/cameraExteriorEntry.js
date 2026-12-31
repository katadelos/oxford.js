import {pi,sides} from '../../architecture/range.js'
import {reliefColour} from '../../architecture/materials.js'
import {retain} from '../../core/placement.js'
import {course} from '../../architecture/geometry/moulding.js'
import {revolve,samples} from '../../architecture/geometry/surfaces.js'
import {doorPlane,threshold,treads,halfFlight,nosing} from './cameraExteriorStair.js'
import {pane,stonework,colour,lip,stone,ash,soffit,iron} from './cameraExteriorStone.js'

const oak=reliefColour('#513423','wood'),mould=reliefColour('#755137','wood'),brass='#ac8642'
// The leaves fold back against the reveal. The arrangement of the
// fielded panels, the lock rail and the fixing of the butts are
// conjectural. Follow the same rebate round both faces of a panel.
function leaf(f,s,k){
  const l=13.743,r=14.681,a=l+.122,b=r-.129,low=threshold+.013,high=3.975
  const stile=(y,Y,z,Z)=>s.block(oak,k*.932,k*1.018,y,Y,z,Z)
  stile(low,high,l,a)
  stile(low,high,b,r)
  for(const [y,Y] of [[low,2.082],[2.797,3.013],[3.836,high]])stile(y,Y,a,b)
  for(const [y,Y] of [[2.082,2.797],[3.013,3.836]])for(const d of sides){
    const ring=(t,h)=>{
      const x=k*(.975+d*h)
      return [[x,y+t,a+t],[x,Y-t,a+t],[x,Y-t,b-t],[x,y+t,b-t]]
    }
    let last=ring(0,.043)
    for(const [t,h,c] of [[.004,.048,mould],[.015,.048,mould],[.019,.045,mould],
      [.021,.038,oak],[.029,.034,mould],[.034,.025,oak],[.034,.012,oak],
      [.051,.012,oak],[.087,.032,mould],[.093,.032,mould],[.095,.028,oak]]){
      const next=ring(t,h)
      for(let j=0;j<4;j++){
        const i=(j+1)%4
        s.plane(c,last[j],last[i],next[i],next[j])
      }
      last=next
    }
    s.plane(oak,...last)
  }
  for(const y of [2.078,2.981,3.837]){
    f.cyl(k*.922,y,14.672,.012,.012,.177,iron,12)
    for(let i=-2;i<=2;i++)f.cyl(k*.922,y+i*.032,14.672,.022,.022,.03,iron,12)
    for(const d of sides)f.cyl(k*.922,y+d*.09,14.672,.017,.017,.009,brass,10)
    f.box(k*.926,y,14.616,.012,.156,.112,iron)
    f.box(k*.941,y,14.706,.067,.156,.016,iron)
    for(const dy of [-.054,0,.054])f.cyl(k*.919,y+dy,14.587,.006,.006,.006,brass,8,pi/2)
  }
  const z=l+.063
  f.box(k*.926,2.899,z,.013,.202,.075,iron)
  for(const d of sides)for(const h of [2.814,2.984])
    f.cyl(k*.918,h,z+d*.027,.005,.005,.005,brass,8,pi/2)
  for(const [x,w,r] of [[.919,.013,.031],[.904,.019,.024],[.88,.034,.011],[.864,.01,.021]])
    f.cyl(k*x,2.943,z,r,r,w,brass,14,pi/2)
  f.ball(k*.832,2.943,z,.041,.048,.048,brass)
  f.cyl(k*.917,2.878,z,.011,.011,.007,'#150f0c',10,pi/2)
  f.box(k*.917,2.863,z,.007,.026,.01,'#150f0c')
}

// 1863 insertion (NHLE 1099146). The concentric door arch and the
// low swept cheeks can be seen from Hertford in POX0119058. Sullivan
// (2003) shows the barred opening beneath the balusters from the side.
// North panorama t2AXXFlzErqVuMDD6movHw (2017) shows a divided
// glazed head. Treat it as fixed so the leaves clear the curved soffit.
function door(f,s){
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
  // A planted bead against the glass. Return the short ends into
  // the transom and the central muntin under the circular head.
  s.arch(mould,4,[[.846,14.699],[.821,14.699],[.821,14.714],[.827,14.725],[.844,14.733]])
  s.block(mould,-.827,.827,4.089,4.109,14.698,14.728)
  for(const k of sides)s.block(mould,k*.071,k*.089,4.107,4.821,14.698,14.728)
  pane(f,14.693,.875,4,4,true)
  for(const k of sides){
    s.block(stone,k*1.111,k*1.372,3.817,4,doorPlane,14.962)
    s.block(ash,k*1.165,k*1.37,threshold,3.818,doorPlane,14.858)
    leaf(f,s,k)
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
    course(f,colour(ash),[[x-.284,h,z],[x+.284,h,z]],
      [[-.352,.792],[-.331,.792],[-.328,.801],[-.321,.801],[-.318,.792],
        [.318,.792],[.321,.801],[.328,.801],[.331,.792],[.352,.792],
        [.352,.831],[.345,.838],[.055,.858],[-.055,.858],[-.345,.838],[-.352,.831]])
    f.obstacle(x,z,.534,.67)
  }
  const path=samples(12,rail)
  course(f,colour(ash),path,[[-.226,-.23],[.226,-.23],[.226,-.043],[.264,-.023],[.264,.052],[-.226,.052]])
  course(f,colour(stone),path,[[-.155,.681],[.155,.681],[.181,.739],[.213,.751],
    [.213,.814],[.142,.85],[-.142,.85],[-.213,.814],[-.213,.751],[-.155,.681]])
  for(let i=1;i<=9;i++){
    const [,y,z]=rail(i/10)
    revolve(f,colour(stone),[[y-.055,.119],[y+.084,.119],[y+.089,.114],[y+.089,.094],
      [y+.097,.094],[y+.102,.084],[y+.116,.084],[y+.14,.097],[y+.191,.127],
      [y+.243,.136],[y+.269,.135],[y+.315,.123],[y+.402,.081],[y+.468,.066],
      [y+.509,.063],[y+.529,.063],[y+.533,.072],[y+.541,.074],[y+.548,.066],
      [y+.561,.066],[y+.588,.081],[y+.598,.094],[y+.619,.095],[y+.633,.088],
      [y+.64,.088],[y+.64,.112],[y+.645,.117],[y+.764,.117]],
      {x,z,steps:16,creases:[1,2,3,4,5,15,18,19,21,23,24,25,26],range:185})
  }
  // Grated void below the sloping string. The bottom scroll returns
  // to the paving clear of the widening ends of the lowest steps.
  const grille=x+k*.144
  course(f,colour(iron),path.map(([,y,z])=>[grille,y-.231,z]),
    [[-.032,-.016],[.032,-.016],[.032,.016],[-.032,.016]],{range:185})
  f.box(grille,.117,(start+end)/2,.073,.031,end-start,iron)
  for(let i=1;i<24;i++){
    const [,y,z]=rail(i/24)
    f.box(grille,(y-.101)/2,z,.043,y-.335,.035,iron)
    for(const h of [.148,y-.26])f.box(grille,h,z,.052,.021,.046,iron)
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
