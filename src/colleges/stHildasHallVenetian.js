import {course} from '../architecture/geometry/moulding.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {material,reliefColour} from '../architecture/materials.js'
import {projection} from '../architecture/masonry/facetedBay.js'
import {gaugedHead} from '../architecture/masonry/gaugedHead.js'
import {masonryFaces} from '../architecture/mitredRange.js'
import {mouldings} from '../architecture/nearby.js'
import {archPath,section} from '../architecture/profiles.js'
import {face,pi,sides} from '../architecture/range.js'
import {bayDeck,bayEaves} from '../architecture/roofs/bayEaves.js'
import {retain} from '../core/placement.js'
import {ashlar,greyBrick,timber} from '../districts/east/cowleyPlace.js'

const stone=material('ashlar',ashlar),paint=material('paint',timber)
const rubbed=material('brick','#8d6a53'),soffit=material('paint','#64574b')
const sill=1.98,spring=4.355,r=.705,outer=.845
const arch=gaugedHead('cowley-house/venetian',33,t=>{
  const a=t*pi/2,at=d=>[.5*d*Math.sin(a)/outer,d*Math.cos(a)/outer-.5]
  return [at(r+.003),at(outer)]
})(rubbed)

// A Concise History, p.9 fig.6. The centre sash has straight bars,
// continuing to a clear round head. The side lights end under the
// impost. Read the recess over each spring as a brick arch, removed
// or exposed differently on the later (unhooded) front in fig.7.
function crown(g){
  const arc=archPath(0,spring,r,r,false,24)
  const brick=masonryFaces(g,material('brick',greyBrick))
  for(let i=1;i<arc.length;i++){
    const [x,y]=arc[i-1],[u,v]=arc[i]
    brick([x,y,0],[u,v,0],[u,spring+r,0],[x,spring+r,0])
  }
  g.box(0,spring+outer/2,.001,2*outer,outer,.064,arch)
  const draw=mouldings(g,640),frame=reliefColour(paint)
  // Radial return to the outside lining, then the staff bead,
  // rebate and putty heel against the outside sash.
  section(arc,[[0,0],[0,-.036],[-.004,-.04],[-.021,-.04],[-.024,-.045],
    [-.027,-.045],[-.03,-.04],[-.038,-.04],[-.044,-.046],[-.044,-.059],
    [-.079,-.059],[-.083,-.063],[-.083,-.071],[-.089,-.082]],
    (a,b,c,d)=>draw(frame,a,b,c,d))
}

const sillEdge=[[-.15,-.129],[.086,-.129],[.09,-.121],[.098,-.121],[.102,-.129],
  [.135,-.129],[.14,-.124],[.14,-.035],[.135,-.03],[.111,.004],[-.15,.004]]
const baseEdge=[[-.05,0],[.124,0],[.124,.038],[.119,.043],[.105,.043],
  [.105,.048],[.12,.052],[.121,.065],[.116,.072],[.088,.085],[-.05,.085]]
const impost=[[-.052,0],[.102,0],[.109,.007],[.109,.048],[.123,.054],
  [.128,.065],[.128,.069],[.122,.069],[.122,.074],[.142,.074],[.142,.099],
  [.138,.104],[.077,.12],[-.052,.12]]
const upright=stockSection('cowley-house/pier',[
  [-.5,-.5],[.46,-.5],[.5,-.46],[.5,.46],[.46,.5],[-.5,.5]
])(stone)

function shoulders(g){
  course(g,stone,[[-1.701,sill,0],[1.701,sill,0]],sillEdge)
  for(const k of sides){
    // The inner pier runs to the main spring, the outer quoin
    // stops short of the hood bracket. Keep the drip continuous.
    for(const [x,w] of [[k*.83975,.27],[k*1.605,.099]]){
      const half=w/2
      g.box(x,(sill+spring)/2,.026,spring-sill,w,.137,upright,0,pi/2)
      course(g,stone,[[x-half-.004,sill,0],[x+half+.004,sill,0]],baseEdge)
    }
    const start=k*(r+.003),end=k*1.722
    course(g,stone,[[Math.min(start,end),spring,0],[Math.max(start,end),spring,0]],impost)
  }
}

// The lower shadow in fig.6 runs past both outer jambs. A hipped
// cover leaves room at the centre for the brick ring. Guessed pitch,
// tongue-and-groove lining and two brackets set on the dark stops.
const bracket=stockSection('cowley-house/hood-knee',[
  [-.5,-.5],[-.345,-.5],[-.33,-.485],[-.33,-.377],[-.315,-.36],
  [-.28,-.36],[-.25,-.322],[-.25,-.276],[-.275,-.237],[-.275,-.155],
  [-.238,-.027],[-.162,.084],[-.03,.203],[.138,.268],[.31,.286],
  [.31,.223],[.33,.208],[.437,.208],[.455,.236],[.455,.365],[.5,.365],[.5,.5],[-.5,.5]
])(soffit)
const board=stockSection('cowley-house/hood-board',[
  [-.5,.5],[-.5,-.3],[-.464,-.5],[.464,-.5],[.5,-.3],[.5,.5]
])(soffit)
function hood(g){
  const y=5.365,bed=5.228,w=2.062,d=.615
  const bay=projection(g,[[-w,0],[-w,d],[w,d],[w,0]])
  const spec={y,out:.034,ridge:[[-1.446,5.7,0],[1.446,5.7,0]]}
  bay.roof({...spec,bed,lining:soffit,colour:bayDeck})
  bayEaves(g,bay,spec)
  course(g,soffit,bay.rail(bed),[[-.023,0],[-.023,-.029],[-.019,-.033],
    [.035,-.033],[.039,-.028],[.039,-.019],[.034,-.017],[.034,-.013],
    [.045,-.009],[.052,.002],[.052,.014],[-.023,.014]])
  const lining=retain(g,'hood')
  for(let i=0;i<5;i++)lining.box(0,bed-.009,(i+.5)*.12,2*w-.043,.021,.12,board)
  for(const k of sides){
    const x=k*1.816
    lining.box(x,bed-.217,.29,.123,.398,.589,bracket)
  }
}

export function venetian(f,x){
  const g=face(f,x,0),h=spring-sill
  f.opening({id:'venetian',x,y:sill+(h+r)/2,width:2*r,height:h+r,kind:'fan',
    lights:1,rows:4,trim:paint,sill:false},o=>{
    // A single sash behind the arch keeps the room, its lighting and
    // the sky reflection continuous through the head. The arched
    // lining laps the square head rail, hiding the upper corners.
    g.box(0,o.y,0,2*r,h+r,.06,{window:{...o,kind:'sash',rise:0,record:f.describe&&o}})
    crown(g)
  })
  for(const k of sides)f.opening({id:k<0?'left':'right',kind:'sash',trim:paint,sill:false,
    x:x+k*1.265,y:sill+h/2,width:.581,height:h,lights:1,rows:2})
  shoulders(g)
  f.part('hood',{kind:'canopy',x,y:5.465,width:4.424,height:.47,depth:.766})
  hood(g)
}
