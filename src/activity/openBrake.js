import {axis,row} from './coachMetal.js'
import {gold,iron,oak,silver,sides} from './coachGear.js'
import {leather} from './coachTrim.js'

// The Carriage Foundation, /item/wagonette and /item/canoe-landau-maidstone.
// A rolling bar under the body leaves the step clear. Crank throw, the
// take-up rod and the released gap to the running surface are inferred.
export function openBrake(s,axle,lever){
  const bar=axle+.806
  s.bar([bar,.698,-.914],[bar,.698,.914],.021,iron,14)
  for(const d of sides){
    const z=d*.85
    // The inside face of the wooden shoe is bored to the tyre radius.
    const block=row(12,u=>{
      const a=-.18+.279*u
      return [[.749,-.036],[.749,.036],[.756,.044],[.792,.044],
        [.797,.038],[.797,-.038],[.792,-.044],[.756,-.044]]
        .map(([r,t])=>[axle+r*Math.cos(a),.73+r*Math.sin(a),z+t])
    })
    s.sheet(oak,block,true)
    for(const ring of [block[0].slice().reverse(),block.at(-1)])
      s.sheet(oak,[ring,ring.map(()=>[ring[1][0]+.023,ring[1][1],z])],true)
    s.box(bar,.698,z,.029,.163,.101,iron)
    for(const y of [.639,.752]){
      s.box(bar-.018,y,z,.038,.021,.099,iron)
      s.turn([bar+.014,y,z],axis.x,silver,[[0,.01],[.007,.01],[.009,0]],7)
    }
    s.turn([bar,.698,z],[0,0,d],iron,[[.047,.031],[.062,.032],[.065,.02]],14)
    s.turn([bar,.698,z],[0,0,d],silver,[[.064,.021],[.076,.021],[.079,0]],6)
    s.box(bar,.732,d*.487,.095,.031,.088,iron)
    s.turn([bar,.698,d*.487],axis.z,iron,[[-.037,.022],[-.037,.038],[.037,.038],[.037,.022]],16)
  }
  const foot=[bar+.041,.597,.554],end=[lever+.056,.591,.554]
  s.beam(bar,.699,.554,...foot,.03,iron)
  s.bar(foot,end,.011,silver)
  for(const p of [foot,end]){
    s.turn(p,axis.z,iron,[[-.03,0],[-.03,.022],[.025,.022],[.025,0]],12)
    s.turn(p,axis.z,gold,[[.025,.011],[.033,.011],[.035,0]],8)
  }
  s.pipe([end,[lever,.77,.566],[lever,.824,.648],[lever+.085,.955,.682],
    [lever+.158,1.062,.692],[lever+.177,1.281,.695],[lever+.239,1.44,.694]],.014,iron,8,27)
  s.turn([lever,.816,.547],axis.z,iron,[[0,.024],[.11,.026],[.114,.041],[.128,.041]],14)
  s.turn([lever,.816,.547],axis.z,silver,[[.126,.019],[.135,.019],[.14,0]],6)
  // Rack at the coachman's right, with a separate spring catch. Leave
  // the thumb release bright against the turned leather hand grip.
  const rack=t=>[lever+.157+.204*t,1.131-.098*t*t,.652]
  s.pipe(row(18,u=>rack(u*2-1)),.016,iron,8,24)
  for(const k of sides){
    const [x,y,z]=rack(k)
    s.bar([x,y,.48],[x,y,z],.012,iron)
    s.turn([x,y,z],axis.z,gold,[[0,.016],[.016,.016],[.021,0]],8)
  }
  for(let i=-7;i<=7;i++){
    const t=i/8,[x,y,z]=rack(t)
    s.box(x,y+.019,z,.012,.022,.021,iron,0,-.65*t-.178)
  }
  const top=[lever+.182,1.288,.695],direction=[.34,.94,0]
  s.pipe([[lever+.144,1.146,.653],[lever+.136,1.178,.69],
    [lever+.154,1.3,.689],[lever+.209,1.449,.691]],.005,silver)
  s.turn(top,direction,leather,[[0,.015],[.014,.025],[.036,.02],[.127,.022],[.147,.027],[.159,.022]],16)
  for(const t of [.008,.148])
    s.turn(top,direction,gold,[[t,.027],[t+.006,.027],[t+.008,.021]],16)
  s.turn(top,direction,silver,[[.155,.022],[.16,.021],[.161,.011],[.18,.01],[.184,0]],12)
}
