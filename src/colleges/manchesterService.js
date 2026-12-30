import {face,groundLevel,sides,pi} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {loft,sweep,samples} from '../architecture/geometry/surfaces.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {eavesGutter,pipeSocket,pipeShoe} from '../architecture/roofs/eavesIron.js'
import {retain} from '../core/placement.js'

export const stone=material('ashlar','#c7b493')
const dress=reliefColour('#d0bf9f','ashlar'),reveal=reliefColour('#b7a381','ashlar')
const iron=material('iron','#373a38'),paint=material('paint','#655f50')
const glass=material('glass','#434948')

// HMC, Shock of the new!, Tate Quad c.1893, right edge. A long splay
// below each upright and a very thin face on the mullion. The little
// single between the two pipes starts higher. Window irons, rebates,
// putty, glass divisions and masonry depths are reconstructed.
const rectangle=(x,r,b,t)=>[[x-r,b],[x-r,t],[x+r,t],[x+r,b]]
export function serviceLight(f,id,x,y,width,height,n=2){
  const rows=height>1.4?3:2
  f.opening({id,x,y,width,height,kind:'square',lights:n,rows,bars:0,trim:stone,glass},()=>{
    const g=face(f,x,0),b=y-height/2,t=b+height
    const trace=stoneTrace(mouldings(g,800)),pitch=(width-.052)/n
    const joint=rectangle(0,width/2,b,t),arris=insetContour(joint,.006)
    const mouths=Array.from({length:n},(_,i)=>rectangle((i-(n-1)/2)*pitch,pitch/2-.029,b+.033,t-.061))
    trace.bevel(dress,joint,0,arris,.006)
    trace.plane(dress,.006,arris,mouths)
    for(const mouth of mouths){
      const inset=insetContour(mouth,.056)
      for(const j of [0,3])inset[j][1]+=.059
      // Keep the 4 mm quirk behind the flat. The frame sits against
      // the deep shoulder, well behind both chamfer and throating.
      const flat=insetContour(inset,.004),stop=insetContour(flat,.013)
      trace.bevel(dress,mouth,.006,inset,-.1)
      trace.bevel(reveal,inset,-.1,inset,-.126)
      trace.bevel(dress,inset,-.126,flat,-.126)
      trace.bevel(reveal,flat,-.126,flat,-.133)
      trace.bevel(dress,flat,-.133,stop,-.133)
      trace.bevel(reveal,stop,-.133,stop,-.21)
      const [[a,l],[,h],[u]]=stop
      g.box((a+u)/2,(h+l)/2,-.126,u-a,h-l,.06,
        {window:{kind:'casement',lights:1,rows,depth:-.12,trim:paint,sill:false,glass}})
    }
    // The leaning foot dies into the water table. A separate sill on
    // the raised pantry light keeps its drip clear of the main string.
    if(Math.abs(b-1.151)>.001&&Math.abs(b-4.065)>.001)
      course(g,dress,[[-width/2-.054,b,0],[width/2+.054,b,0]],sill)
  })
}

const sill=profile(-.023,-.119).projection(.091).drip(.014,.007).projection(.018)
  .ovolo(.008,.008).fillet(.044).weather(.084,.067).points
const plinth=profile(-.012,-.91).projection(.169).fillet(.801)
  .weather(.052,.087).fillet(.013).projection(.007).fillet(.009).weather(.045,.042)
  .fillet(.557).points
const belt=profile(-.012,-.124).projection(.081).drip(.016,.007)
  .projection(.024).line(.006,.006).fillet(.031).weather(.077,.071).fillet(.016).points

export function kitchenBands({front,rear,ends}){
  // The boiler abuts the east half only. Stop at that exact cheek on
  // the back gable. There is no moulding inside the common wall.
  const band=perimeter([{face:ends[1],from:.055},rear,ends[-1],front],{closed:false})
  band.moulding({y:.536,profile:plinth,colour:stone})
  for(const y of [1.151,4.065])band.moulding({y,profile:belt,colour:dress})
  const cornice=profile(-.009,-.184).projection(.056).astragal(.012).fillet(.006)
    .cavetto(.058,.064).projection(.016).drip(.017,.008).fillet(.036)
    .line(-.006,.006).weather(.127,.049)
  for(const f of [front,rear])f.moulding({y:6.458,profile:cornice.points,colour:dress})
}

// In Tate Quad the two neighbouring pipes turn forward at both plinth
// courses. The short one starts below the string and the other continues
// above it with a narrower barrel. The outlet through the wall, cast
// thicknesses, ears and open shoes are interpretations.
function hopper(g,y){
  const ring=([v,w,d])=>[[-w,y+v,d],[w,y+v,d],[w,y+v,-d],[-w,y+v,-d]]
  const rim=[[0,.058,.057],[.043,.067,.06],[.111,.131,.103],[.14,.139,.108],
    [.149,.148,.115],[.166,.148,.115],[.174,.14,.109],[.277,.14,.109],
    [.296,.16,.126],[.319,.16,.126],[.319,.148,.114],[.306,.148,.114],
    [.284,.129,.098],[.126,.122,.093],[.057,.054,.049]]
  loft(g,iron,rim.map(ring),{smooth:false})
  for(const k of sides){
    g.box(.149*k,y+.226,-.095,.089,.066,.204,iron)
    g.cyl(.17*k,y+.226,0,.011,.014,.016,iron,6,0,pi/2)
  }
}
export function kitchenWater(f){
  const gutter=6.508
  eavesGutter(f,f.w,gutter)
  const circle=samples(18,t=>[.044*Math.cos(2*pi*t),.044*Math.sin(2*pi*t)],true)
  for(const [x,head] of [[-4.01,3.36],[-.88,3.783],[9.55,3.783]]){
    const tube=retain(f,'kitchen-pipe'),foot=groundLevel(f,x,.41)+.208
    const rail=[[head,.19],[head-.103,.19],[head-.195,.155],[1.309,.155],[1.239,.169],[1.155,.225],[1.108,.238],
      [.66,.238],[.602,.249],[.539,.287],[.488,.299],[foot,.299]]
    sweep(tube,iron,rail.map(([y,z])=>[x,y,z]),circle,{up:[0,0,1],closed:true,smooth:true})
    hopper(face(tube,x,.19),head)
    if(x< -1)tube.cyl(x,head+.343,.099,.043,.043,.219,iron,16,0,pi/2)
    else{
      const top=gutter-.115,bottom=head+.272
      tube.cyl(x,gutter-.109,.174,.059,.047,.074,iron,16)
      tube.cyl(x,(top+bottom)/2,.174,.037,.037,top-bottom,iron,18)
      for(const y of [4.36,6.089])pipeSocket(tube,x,y,.174,.037,iron)
    }
    for(const y of [.403,.79,1.456,2.894])
      pipeSocket(tube,x,y,y<.48?.299:y<1?.238:.155,.044,iron)
    pipeShoe(tube,x,foot,.299,.044,iron)
    drain(f,x,.426)
  }
}

// Slotted cast plate over a shallow stone gully. Each bar has a 4 mm
// rounded shoulder. The casting and paving joint are inferred.
export function drain(f,x,z){
  const g=retain(face(f,x,z),'gully'),h=groundLevel(f,x,z)+.066
  const lip=profile(-.039,-.128).projection(.088).fillet(.122).line(-.006,.006)
    .projection(-.074).line(-.008,-.008)
  course(g,reveal,[[-.137,h,.12],[.137,h,.12],[.137,h,-.12],[-.137,h,-.12]],lip.points,
    {loop:true,caps:false})
  g.box(0,h-.035,0,.204,.018,.172,iron)
  for(let i=-4;i<=4;i++){
    const u=i*.021
    course(g,iron,[[u,h,-.083],[u,h,.083]],[[-.006,-.035],[.006,-.035],[.006,-.008],
      [.002,-.004],[-.002,-.004],[-.006,-.008]])
  }
  for(const k of sides)g.box(0,h-.014,k*.078,.198,.018,.012,iron)
}
