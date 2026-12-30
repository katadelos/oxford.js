import {face,pi,sides,groundLevel} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {retain} from '../core/placement.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {loft} from '../architecture/geometry/surfaces.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {pitchSection,ridgeCap,verge} from '../architecture/roofs/cover.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {tile,cream} from './norhamSite.js'

const clay=material('tile',tile),lead=material('lead','#736f6e')
const board=stockSection('lmh/plate',[
  [-.5,-.38],[.268,-.38],[.283,-.478],[.309,-.5],[.467,-.5],[.5,-.47],
  [.5,-.307],[.475,-.292],[.475,-.269],[.5,-.255],[.5,.5],[-.5,.5]
])(material('paint',cream))
const iron=material('iron','#413e39'),rim=material('ashlar','#a8977e')

// At the shoe a socketed iron grate lifts out of the stone frame.
// The outlet positions and the service drainage are inferred.
function gulley(f,x,y){
  const g=retain(f,'yard-drain'),z=.263
  g.box(x,y-.026,z,.31,.063,.36,material('iron','#201f1c'))
  for(const k of sides){
    g.box(x+.179*k,y-.046,z,.049,.144,.456,rim)
    g.box(x,y-.046,z+.204*k,.31,.144,.048,rim)
    g.box(x+.145*k,y+.013,z,.016,.018,.356,iron)
    g.box(x,y+.013,z+.168*k,.276,.018,.02,iron)
    g.box(x,y+.011,z+.068*k,.277,.01,.014,iron)
    g.cyl(x+.145*k,y+.024,z-.13,.006,.006,.004,iron,8)
  }
  for(let i=-5;i<=5;i++)g.box(x+i*.024,y+.017,z,.009,.013,.328,iron)
}

function drain(f,a,b,x,eaves,lip){
  f.box((a+b)/2,eaves-.099,.035,b-a,.209,.148,board)
  eavesGutter(f,b-a,lip,.178,(a+b)/2)
  const y=groundLevel(f,x,.27)
  fallPipe(f,x,lip,y,.178,.141)
  gulley(f,x,y)
}

// The head of the wing dies into the north wall below Wordsworth's
// cornice. Fold a soaker onto each tile slope and chase the cover
// flashing into horizontal brick beds. Roll the bottom 6 mm clear.
function abutment(g,run,top,fall){
  for(const k of sides){
    const at=u=>top-u*fall
    const fold=(x,z,y)=>[k*x,at(x)+y,z]
    loft(g,lead,[0,run].map(u=>[[.166,.009],[.029,.013],[.016,.026],
      [.016,.138],[-.011,.142]].map(([z,y])=>fold(u,z,y))),{closed:false,smooth:false})
    const count=Math.ceil(run*fall/.152)
    for(let i=0;i<count;i++){
      const a=i*run/count,b=(i+1)*run/count
      loft(g,lead,[a,b].map(u=>[[k*u,at(a)+.158,-.007],[k*u,at(a)+.158,.022],
        fold(u,.022,.058),fold(u,.028,.048),fold(u,.034,.048)]),{closed:false,smooth:false})
    }
  }
}

export function courtRoof(f,front,rear,{width,depth,eaves,rise,cross}){
  const half=width/2,r=depth/2,{fall,reach,thickness}=pitchSection(depth,rise)
  const run=r+reach,top=eaves+rise+thickness/2,edge=top-run*fall
  const pitch=pitchSection(2*cross.half,cross.rise)
  const crest=eaves+cross.rise+pitch.thickness/2,span=(crest-edge)/pitch.fall
  // Intersect both valleys, right back to where the shorter ridge
  // actually hits the main pitch. Stop the rake clear of the gutter.
  const meeting=r-(top-crest)/fall
  const wings=[
    {x:-.03,z:-r,width:width+.06,depth:2*run,y:edge,rise:top-edge},
    {x:-cross.x,z:-depth+(meeting-reach)/2,width:meeting+reach,depth:2*span,
      y:edge,rise:crest-edge,yaw:pi/2}
  ]
  roofPlanes(f,{wings,colour:clay,thickness,valleyWidth:.237,seams:j=>j.kind!=='ridge'})
  ridgeCap(f,-.037,top,-r,width+.074,fall,clay)
  const g=face(f,-cross.x,-depth,-pi/2)
  ridgeCap(g,(meeting-reach)/2,crest,0,meeting+reach,pitch.fall,clay)
  for(const k of sides){
    verge(f,-half,eaves,-r,r,rise,k,-1,clay)
    verge(g,0,eaves,0,cross.half,cross.rise,k,-1,clay)
  }
  abutment(face(f,half,-r,-pi/2),run,top,fall)
  const lip=edge-.056
  drain(front,-half-.064,half-.012,-half+.29,eaves,lip)
  drain(rear,-half+.012,cross.x-span,-half+.52,eaves,lip)
  drain(rear,cross.x+span,half+.064,half-.21,eaves,lip)
}
