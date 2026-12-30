import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {face,gradedSill,groundLevel,pi,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {gableFace} from '../architecture/gable.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {loft,revolve,sweep} from '../architecture/geometry/surfaces.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {costs} from '../core/inspection.js'

const dress=material('ashlar','#d4bd96'),stone=reliefColour(dress)
const timber=material('wood','#574538')
export const drip=profile(0,-.063).projection(.047).drip(.014,.007)
  .line(.015,0).line(.007,.01).fillet(.047).line(-.005,.005)
  .fillet(.009).weather(.078,.055).points

// The two stone knees sit on the slope of each little gable. A narrow
// water table and the turned crown follow the built silhouette in pl. 2.
// Section, stepped bearings and fillets are estimates.
const coping=[[-.126,-.21],[-.126,.114],[-.117,.124],[-.084,.124],
  [-.08,.119],[-.08,.113],[-.071,.113],[-.064,.119],[-.064,.124],
  [-.021,.124],[.004,.092],[.021,.092],[.021,-.21]]
export function peak(f,width,y,rise,wall,vent=false){
  const a=width/2,crest=y+rise
  if(vent){
    // Small round vent through the lighter gable on Walton Street.
    const glazed=vent==='glass'
    const g=face(f,0,0),h=y+(glazed?.913:.65),r=glazed?.342:.178
    const bore=glazed?.277:.118
    gableFace(g,{base:y,eaves:y,rise,width,wall,thickness:.226})
    g.cut(0,h,2*r,2*r)
    // The outer square dies into the four corners of the cut.
    const ring=(d,z,square=false)=>Array.from({length:32},(_,i)=>{
      const t=i*pi/16,c=Math.cos(t),s=Math.sin(t),v=square?d/Math.max(Math.abs(c),Math.abs(s)):d
      return [v*c,h+v*s,z]
    })
    loft(g,stone,[ring(r,0,true),ring(r,.021),ring(bore+.039,.043),ring(bore+.028,.043),
      ring(bore+.028,.037),ring(bore+.019,.037),ring(bore,.015),ring(bore,-.226)],{smooth:false})
    if(glazed){
      const paint=material('paint','#d4c5a8')
      loft(g,reliefColour(paint),[ring(bore,-.071),ring(.258,-.071),ring(.254,-.075),
        ring(.254,-.08),ring(.246,-.085),ring(.241,-.092),ring(.241,-.116)],{smooth:false})
      glassFaces(g,900)(reliefColour('#627985'),...ring(.251,-.116))
      g.box(0,h,-.1,.49,.023,.032,paint)
      for(const k of sides)g.box(k*.079,h,-.1,.018,.474,.028,paint)
    }else for(const k of sides)g.box(k*.035,h,-.13,.014,.23,.013,material('iron','#47443c'))
  }else f.gable(0,y,-.113,.226,rise,width,wall,pi/2)
  sweep(f,stone,[[-a,y,0],[0,crest,0],[a,y,0]],coping,{up:[0,0,1],closed:true,caps:true})
  for(const k of sides){
    const leg=face(f,k*(a-.094),0)
    leg.box(0,y-.004,.006,.239,.294,.312,dress)
    course(leg,stone,[[-.145,y-.109,0],[.145,y-.109,0]],[[0,-.079],[.121,-.079],
      [.158,-.051],[.158,-.042],[.174,-.038],[.174,.012],[.158,.021],[0,.021]])
    const u=k*a*.78,h=y+.22*rise
    const cheek=z=>[[u-k*.147,h+.13,z],[u+k*.119,h-.126,z],
      [u+k*.119,h+.09,z],[u+k*.04,h+.096,z],[u-k*.021,h+.124,z],[u-k*.147,h+.234,z]]
    loft(f,stone,[cheek(-.164),cheek(.143)],{smooth:false,caps:true})
  }
  f.box(0,crest+.061,-.041,.219,.234,.32,dress)
  revolve(f,stone,[[.147,.118],[.177,.118],[.187,.1],[.189,.078],
    [.241,.064],[.263,.049],[.279,.049],[.298,.07],[.316,.074],[.354,.057],
    [.383,.029],[.397,.005]].map(([v,r])=>[v+crest,r]),
    {z:-.035,creases:[1,2,3,6,8],caps:true,tolerance:.0007})
}

// Follow each exposed eave, stopping short of the stepped gable.
// The pipe stays clear of the projecting drip and bends into the shoe.
export function gutter(f,y,left,right,...pipes){
  const width=right-left,x=(left+right)/2
  course(f,reliefColour(timber),[[left,y,0],[right,y,0]],
    [[-.009,-.18],[.041,-.18],[.053,-.169],[.053,-.142],[.064,-.142],[.069,-.136],
      [.069,-.117],[.063,-.111],[.063,-.104],[.069,-.104],[.069,-.034],[-.009,-.034]])
  eavesGutter(f,width,y-.071,.114,x)
  for(const u of pipes)fallPipe(f,u,y-.071,groundLevel(f,u,.205),.114,.145)
}

// Doorcase and leaf use the common panel, fan and ironwork sections.
// Set the tread on the local grade. The tight door on the return has
// no room for the central garden door's extra order (plate 2).
export function entry(f,x,width=1.08,garden=false){
  const g=costs?costs.part(f,'door'):f
  const sill=gradedSill(f,x,width+.21,.117,.37),a=width/2
  const head=sill+2.73
  f.door({id:'door',x,width,height:2.26,sill,fanlight:'square',fanHeight:.47,trim:dress})
  course(g,stone,[[x-a-.124,sill,0],[x+a+.124,sill,0]],
    [[-.086,-.252],[.382,-.252],[.382,-.073],[.418,-.073],[.432,-.067],
      [.432,-.019],[.424,-.011],[.261,0],[-.086,0]])
  const b=a+.116
  course(g,stone,[[x-b,head+.062,0],[x+b,head+.062,0]],drip)
  if(!garden)return
  for(const k of sides){
    const u=x+k*(a+.171)
    g.box(u,(head+sill)/2,.063,.153,head-sill,.145,dress)
    g.box(u,sill+.196,.083,.198,.392,.181,dress)
    course(g,stone,[[u-.117,head-.107,.104],[u+.117,head-.107,.104]],drip)
  }
  course(g,stone,[[x-b-.226,head+.211,0],[x+b+.226,head+.211,0]],
    profile(0,-.123).projection(.191).ovolo(.069,.061).fillet(.013)
      .projection(.034).drip(.021,.007).projection(.021).fillet(.059)
      .weather(.295,.053).projection(-.041).points)
}
