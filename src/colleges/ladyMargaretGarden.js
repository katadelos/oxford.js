import {placed,retain} from '../core/placement.js'
import {face,groundLevel,pi,sides} from '../architecture/range.js'
import {stockSection,stockLoft} from '../architecture/geometry/stock.js'
import {sweep,samples} from '../architecture/geometry/surfaces.js'
import {material} from '../architecture/materials.js'
import {bed} from '../landscape/cover.js'
import {ivy} from '../landscape/shoots.js'
import {shrub} from '../landscape/trees.js'
import {norhamPoint as point,norhamYaw as yaw} from '../survey/centralStreetSurvey.js'

const iron=material('iron','#393a35'),bright=material('iron','#625f54')
const flat=stockSection('lmh/gate-rail',[
  [-.5,-.41],[-.444,-.5],[.444,-.5],[.5,-.41],[.5,.41],[.444,.5],[-.444,.5],[-.5,.41]
])(iron)
const hoop=stockLoft('lmh/gate-ring',samples(28,t=>
  [[.5,-.5],[.5,.5],[.428,.5],[.428,-.5]].map(([r,z])=>[
    r*Math.cos(t*2*pi),r*Math.sin(t*2*pi),z]),true),true)(iron)

// POX0110480. Tall open ironwork against the line of ball piers.
// Keep both leaves folded to the road side of the existing gate.
// Their swing and fittings are inferred. The bottom bar clears the
// higher of the two verges, even at the free end of the leaf.
export function yardGate(s){
  const origin=point(47,-9)
  const f=placed(s.level(...origin),...origin,yaw,0)
  for(const k of sides){
    const g=retain(face(f,k*1.671,-.526),'yard-gate')
    const length=1.612,mid=k*length/2
    const bottom=.104+Math.max(groundLevel(g,0,0),groundLevel(g,mid,0),groundLevel(g,2*mid,0))
    const top=bottom+1.57
    g.obstacle(mid,0,length+.044,.076)
    for(const x of [0,2*mid]){
      g.box(x,bottom+.785,0,.044,1.57,.045,flat)
      for(const y of [bottom+.152,top-.204,top-.055])g.box(x,y,0,.064,.053,.064,flat)
      g.cyl(x,top+.013,0,.033,.027,.032,iron,12)
      g.ball(x,top+.069,0,.046,.047,.046,iron)
    }
    for(const y of [bottom+.152,top-.204,top-.055])
      g.box(mid,y,0,length-.044,.026,.041,flat)
    const pitch=length/12
    for(let i=1;i<12;i++){
      const x=k*pitch*i
      g.box(x,bottom+.758,0,.017,1.52,.017,iron)
      for(const y of [bottom+.152,top-.204])g.cyl(x,y,-.022,.009,.007,.006,bright,10,0,-pi/2)
    }
    for(let i=0;i<12;i++){
      // Riveted hoops between the two bars, pinched at the stiles.
      const a=i*pitch+(i?.0085:.022),b=(i+1)*pitch-(i===11?.022:.0085)
      g.box(k*(a+b)/2,top-.1295,0,b-a,.123,.018,hoop)
    }
    // Mortised pintles carry the leaf clear of the coping below the ball.
    for(const y of [bottom+.152,top-.204]){
      g.box(k*.434,y,.197,.13,.183,.068,iron)
      g.box(k*.217,y-.044,.156,.477,.032,.034,flat)
      g.box(0,y-.044,.075,.046,.032,.142,flat)
      g.cyl(0,y,0,.023,.023,.164,bright,14)
      g.cyl(0,y+.01,0,.037,.037,.073,iron,18)
      for(const h of [-.061,.061])g.cyl(k*.434,y+h,.15,.013,.012,.026,bright,6,0,-pi/2)
    }
    const x=2*mid
    if(k<0){
      g.box(x-k*.053,bottom+.93,-.04,.154,.173,.036,flat)
      g.box(x-k*.049,bottom+.958,-.066,.246,.023,.016,iron)
      g.cyl(x-k*.048,bottom+.931,-.082,.014,.014,.058,bright,10,0,-pi/2)
      g.ball(x-k*.048,bottom+.931,-.111,.029,.027,.022,iron)
    }else{
      for(const h of [.152,.476])g.box(x,bottom+h,-.041,.078,.028,.048,flat)
      g.cyl(x,bottom+.327,-.048,.013,.013,.596,bright,12)
      g.box(x-.04,bottom+.618,-.048,.098,.018,.022,iron)
    }
  }
}

// Taunt POX0089595 and Thomas POX0316099. Open ground under the first
// pair and a high fan between the last two windows. Follow the bare
// leaders up the piers, stopping short of both the case and the pipes.
// Species, wire and the little eyes driven into the beds are choices.
const bark=material('wood','#574835')
const rod=r=>samples(8,t=>[r*Math.sin(2*pi*t),r*Math.cos(2*pi*t)],true)
export function climbers(halls){
  const f=face(halls,9.4,6.15)
  const growth=[]
  for(const [x,h,k] of [[-4.84,1.93,1],[-.48,2.84,-1],[3.79,3.46,1],[4.83,2.46,-1],[7.94,2.19,1]]){
    const y=groundLevel(f,x,.125)
    const top=y+.72*(h-y)
    sweep(f,bark,[[x-.09*k,y-.06,.154],[x-.085*k,y+.23,.061],
      [x+.037*k,y+.54,.046],[x+.081*k,top-.45,.063],[x,top,.047]],
      rod(.021),{closed:true,smooth:true,up:[0,0,1],scale:t=>1-.69*t,range:185})
    for(const v of [.028,.719,1.412]){
      if(v>top)break
      f.box(x,v,.049,.64,.004,.004,iron)
      for(const u of [x-.311,x+.311]){
        f.cyl(u,v,.021,.005,.005,.058,iron,8,0,pi/2)
        f.cyl(u,v,.05,.009,.009,.008,bright,8,0,pi/2)
      }
    }
    growth.push([x,(y+h)/2,.052,.186,(h-y)/2])
  }
  ivy(f,growth)
}

// Both long borders have taller bushes among low bedding in the Taunt
// views. Keep a narrow strip of turf between the dark earth and gravel.
export function borders(s,plot){
  const soil={colour:'#6f573d',height:.048,priority:3}
  for(const z of [-3.94,1.41]){
    bed(plot,17.87,z,29.7,1.25,soil)
    for(let i=0;i<12;i++){
      const x=4.15+2.5*i
      shrub(s,...point(x,z),i%3===1?1.04:.64)
      for(const k of sides){
        shrub(s,...point(x+.62*k,z+.24),.38)
        shrub(s,...point(x+.84*k,z-.24),.29)
      }
    }
  }
}
