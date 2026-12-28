import {panels} from '../../core/facade.js'
import {retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {face,gradedSill,groundLevel,run,sides} from '../../architecture/range.js'

const brick=material('brick','#94503b'),tile=material('tile','#854939')
const timber=material('wood','#715740'),post=material('wood','#584331')
const weatherboard=stockSection('garden-lap',[
  [-.5,-.5],[.5,-.5],[.5,-.397],[-.28,.5],[-.5,.5]
])(timber)
const cope=stockSection('garden-saddle',[
  [-.5,-.5],[.5,-.5],[.5,.053],[0,.5],[-.5,.053]
])(tile)

// OS North Ward SP505075. The long divisions carry down to the
// boundary behind Southmoor. Changes of level are taken in brick
// courses. Coping section and lost timber sheds inferred from local
// yards, cf. POX0138160, Middle Way, c.1900–09.
export function yardWall(s,x,z,width,bearing=0){
  const f=face(s,x,z,bearing)
  const n=Math.ceil(width/5.7)
  let start=-width/2,level
  for(let i=0;i<n;i++){
    const u=width*((i+.5)/n-.5),next=Math.round(groundLevel(f,u,0)/.077)*.077
    if(level==null)level=next
    if(i&&level!==next){
      section(start,u-width/(2*n),level)
      start=u-width/(2*n)
      level=next
    }
  }
  section(start,width/2,level)
  function section(a,b,y){
    const u=(a+b)/2
    f.box(u,y+.403,0,b-a,1.991,.144,brick)
    f.box(u,y+1.444,0,b-a,.094,.221,cope)
    f.obstacle(u,0,b-a,.144)
  }
}

// A fixed light beside the ledged door. Centre the door in the
// clear space left by the light and turn the siding around both
// jambs. The exposed end post sits over a low masonry footing.
export function gardenShed(p,id,z,width,hand){
  const f=run(...p.survey(-width/2,z),...p.survey(width/2,z))
  const u=-hand*width*.164,sill=gradedSill(f,u,.846,.126)
  const eaves=sill+1.989,depth=2.71
  const {front,rear,ends}=streetRange({id,period:1905,source:'OS North Ward SP505075, POX0138160 Middle Way.',
    inferred:'Shed use, stations, heights, framing and light inferred.',wall:timber,depth,eaves,
    gableEnds:sides,eavesTrim:false,roof:{rise:.632,cover:material('slate','#585755')}},f)
  front.door({id:'yard',x:u,width:.846,height:1.817,sill,kind:'boarded',paint:timber,trim:post})
  const x=hand*width*.207
  front.opening({id:'bench',kind:'fixed',x,y:sill+1.218,chamber:{station:f.survey(x,0),use:'works'},
    width:Math.min(1.12,width*.291),height:.846,lights:2,rows:2,trim:timber,sill:post})
  f.box(u,sill-.207,.134,1.026,.414,.399,brick)
  f.box(0,sill-.419,-depth/2,width+.124,.838,depth+.124,brick)
  const frame=retain(f,'shed-frame')
  for(const g of [front,rear,...Object.values(ends)]){
    const boards=retain(g,'siding')
    // The gable faces have their own corner reservations. Butt the
    // boards into the same exposed post on both faces of each corner.
    const span=g.w-(g===front||g===rear?.142:.123)
    const lap=(eaves-sill)/12
    for(let i=0;i<12;i++){
      const low=sill+i*lap,top=low+lap
      const cuts=g.cut.openings.filter(o=>o.head>low&&o.bottom<top).map(o=>({
        left:o.left-.033,right:o.right+.033,bottom:Math.max(low,o.bottom),head:Math.min(top,o.head)
      }))
      panels(span,low,top,cuts,(x,y,w,h)=>boards.box(x,y,.025,w,h,.063,weatherboard))
    }
  }
  for(const t of [0,-depth]){
    frame.box(0,eaves-.048,t,width+.18,.127,.158,post)
    for(const k of sides)frame.box(k*(width/2-.014),(eaves+sill)/2,t,.114,eaves-sill,.123,post)
  }
  for(const k of sides)for(const t of [0,-depth])
    frame.beam(k*(width/2+.061),eaves-.067,t,k*(width/2+.061),eaves+.562,-depth/2,.152,post)
}
