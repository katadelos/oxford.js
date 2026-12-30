import {belt} from './ladyMargaretWordsworth.js'
import {courtStair,serviceStep} from './ladyMargaretCourtSteps.js'
import {courtRoof} from './ladyMargaretCourtRoof.js'
import {building} from '../architecture/building.js'
import {returnWall} from '../architecture/stoneRange.js'
import {gableFace} from '../architecture/gable.js'
import {facade,facingDepth} from '../core/facade.js'
import {retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides,brickHead} from '../architecture/range.js'
import {stockLoft,stockSection} from '../architecture/geometry/stock.js'
import {airBrick} from '../architecture/masonry/terraceMasonry.js'
import {brick,red,tile,stone,cream,oak} from './norhamSite.js'

const wall=material('brick',brick),dress=material('ashlar',stone),paint=material('paint',cream)
const width=12.2,depth=10,base=-1.42,eaves=7.18,rise=2.73
const cross={x:3.08,half:2.63,rise:2.41}
const wing={width,depth,base,eaves,rise,wall,cross}

// White margins in The Builder (1897), right edge. The head returns
// into the sash box. The narrow splay, 4 mm quirk and the depth of the
// stone stools are choices, repeated on the yard side.
const reveal=sides.map(k=>stockLoft('lmh/court-reveal/'+k,[-.5,.5].map(y=>
  [[0,-.16],[0,-.016],[.019,.006],[.029,.006],[.031,.002],[.035,.002],
   [.038,.008],[.038,.019],[.042,.023],[.067,.023],[.072,.018],[.072,-.16]]
    .map(([u,z])=>[k*(u/.072-.5),y,(z+.0685)/.183])))(dress))
const head=stockSection('lmh/court-head',[[-.5,-.5],[.31,-.5],[.386,-.345],
  [.422,-.345],[.428,-.286],[.45,-.286],[.458,-.345],[.48,-.345],
  [.5,-.293],[.5,.384],[.22,.5],[-.5,.5]])(dress)
const sill=stockSection('lmh/court-stool',[
  [-.5,-.5],[.342,-.5],[.349,-.45],[.36,-.432],[.375,-.432],[.389,-.5],
  [.48,-.5],[.5,-.443],[.5,.317],[.483,.361],[.127,.5],[-.5,.5]
])(dress)

function sash(f,id,x,y,w,h,rows=4,use=y<4?'kitchen':'chamber'){
  const g=retain(f,'court-case'),bottom=y-h/2,top=bottom+h
  f.opening({id,x,y,width:w,height:h,kind:'sash',lights:w<1?2:3,rows,trim:paint,sill:false,
    chamber:{station:f.survey(x,0),use}})
  for(const [i,k] of sides.entries()){
    // Remove the brick arris on both sides before seating the splay.
    f.cut(x+k*(w/2+.024),y,.048,h)
    g.box(x+k*(w/2+.036),y,-.0685,.072,h,.183,reveal[i])
  }
  g.box(x,top+.043,-.065,w+.144,.086,.19,head)
  g.box(x,bottom-.055,-.029,w+.218,.11,.262,sill)
  brickHead(g,x,top+.086,w,red)
}

// The two returns own the corners below the rake. On the east the
// long stair light breaks the eaves. Cut it once through the whole
// gabled leaf. The two plain fields end on its jamb piers.
function eastWall(model,f){
  const plane=face(f,0,-depth,pi),{x,half}=cross
  const gable=gableFace(face(plane,x,0),{width:2*half,base,eaves,rise:cross.rise,wall})
  const left=-width/2,right=x-half,centre=(left+right)/2
  const straight=face(plane,centre,0),cuts=facade(straight,right-left,eaves,base,wall)
  const tail=width/2-x-half
  plane.box(width/2-tail/2,(eaves+base)/2,-facingDepth/2,tail,eaves-base,facingDepth,wall)
  plane.cut=(u,y,w,h)=>u<right?cuts(u-centre,y,w,h):gable.cut(u-x,y,w,h)
  plane.cut.leaf=facingDepth
  plane.rejectedCuts=straight.rejectedCuts
  return model.elevation('rear',plane,{top:eaves+cross.rise})
}

// Wright & Wright, 17 Norham Gardens p.12, 1898 OS inset. Keep the
// northward projection on the detached block. The Builder's eastern
// view shows the lower *outward* gable behind the hip, a tall light
// on the belt over a short one. Read this as a half-landing. The
// entrance, kitchen below chambers, other lights and concealed pitch are inferred.
export function wordsworthCourt(p){
  const f=face(p,-2,-12.4,-pi/2)
  const model=building(f,{
    id:'lady-margaret/service',period:1898,width,depth,base,eaves,wall,roof:{rise,cover:tile},
    source:'Wright & Wright 17 Norham Gardens p.12, 1898 inset. The Builder, Wordsworth Building, 1897. Taunt POX0110480.',
    inferred:'Service use, height and concealed faces. Stair gable, yard steps and bank set out from the two photographs.'
  })
  f.block(0,-depth/2,width,depth)
  const front=model.elevation('front',f,{skin:true}),rear=eastWall(model,f)
  const end=face(f,-width/2,-depth/2,-pi/2)
  returnWall(end,{...wing,width:depth},{depth:facingDepth,left:facingDepth,right:facingDepth})
  const street=model.elevation('left-gable',end,{width:depth,top:eaves+rise})
  // Stop at the hall wall. Its approach elevation supplies the fourth
  // leaf up to and beyond the ridge. Neither core nor lintel crosses glass.
  const door=-.75
  const threshold=serviceStep(face(f,door,0))
  front.door({id:'service-door',x:door,sill:threshold,width:1.22,height:2.29,
    paint:oak,trim:cream,fanlight:'square',fanHeight:.41})
  brickHead(front,door,threshold+2.7,1.43,red)
  for(const [i,x] of [-4.3,door,1.57,4.59].entries()){
    if(x!==door)sash(front,'yard-'+i,x,2.78,1.08,1.83)
    sash(front,'upper-'+i,x,5.99,1.08,1.47)
    if(x!==door)airBrick(front,x,.768)
  }
  for(const [i,x] of [-4.59,-2.47,-.46,cross.x].entries()){
    if(x===cross.x){
      sash(rear,'lower-'+i,x,2.34,1.07,1.29,4,'landing')
      sash(rear,'upper-'+i,x,6.78,1.27,3.16,8,'landing')
    }else{
      sash(rear,'lower-'+i,x,2.81,1.15,1.86)
      sash(rear,'upper-'+i,x,6,1.15,1.43)
    }
    airBrick(rear,x,.768)
  }
  for(const [i,x] of [-3.1,0,3.1].entries()){
    sash(street,'ground-'+i,x,2.77,1.14,1.89)
    sash(street,'chamber-'+i,x,5.96,1.14,1.49)
    airBrick(street,x,.768)
  }
  sash(street,'loft',0,8.17,.89,1.22,4,'loft')
  for(const g of [front,rear,street]){
    belt(g,{mitres:[g===rear?-1:1,g===front?-1:1]})
    g.moulding({y:.42,colour:wall,mitres:[g===rear?0:1,g===front?0:1],
      profile:[[-.012,-.078],[.059,-.078],[.059,-.055],[.055,-.053],[.055,-.047],
        [.059,-.045],[.059,.026],[.054,.033],[.012,.078],[-.012,.078]]})
  }
  courtRoof(f,front,rear,wing)
  courtStair(face(f,door,5.75,pi))
}
