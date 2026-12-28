import {face,pi,sides} from '../range.js'
import {material} from '../materials.js'
import {stockSection} from '../geometry/stock.js'
import {retain} from '../../core/placement.js'
import {pitchSection} from './cover.js'

const lime=material('render','#d9d0bd'),paint=material('paint','#e2d5bd')
const lead=material('lead','#777673')
const cheek=stockSection('dormer-cheek',[[-.5,.5],[.5,-.5],[.5,.5]])(lime)
const apron=stockSection('dormer-apron',[
  [-.5,-.42],[.5,-.42],[.5,-.32],[-.31,-.24],[-.39,.5],[-.5,.5]
])(lead)
const barge=stockSection('dormer-rake',[
  [-.5,-.5],[.25,-.5],[.25,-.04],[.4,-.04],[.4,.22],[.5,.22],[.5,.5],[-.5,.5]
])(paint)

// Minn, Friar's Entry (POX0102768, 1913) and St Giles (POX0108692,
// 1911). Retain the surveyed axes and paired fronts. The cheek length,
// joinery and pitch are inferred. Keep the cill above the parapet and
// leave a strip of the main pitch clear below its ridge and stacks.
export function streetDormer(x,{eaves,depth,roof},{
  width=1.829,lights=2,maxRise=.641,maxHeight=1.295,z=-.408,id,frontage
}={}){
  const {fall,angle,cos,thickness}=pitchSection(depth,roof.rise)
  const seat=eaves+thickness/2-z*fall,top=eaves+roof.rise+thickness/2
  const sill=Math.max(seat+.162,eaves+(roof.parapet?.821:0))
  const room=top-.54*fall-sill-.12-thickness
  const height=Math.min(maxHeight,room*.68),rise=Math.min(maxRise,room-height)
  const half=width/2,spring=sill+height+.12
  const y=spring+thickness,run=(y+rise-seat)/fall
  if(height<.6)throw Error('No room for a dormer below the ridge')
  const wing={x,z:z-run/2,y,width:run,depth:width,rise,yaw:pi/2}
  function build(b,front,i){
    const f=b.elevation(id??'dormer-'+(i+1),face(front,x,z),
      {width,base:seat-.041,top:spring,wall:lime,skin:true})
    const g=retain(f,'dormer',800)
    if(frontage)frontage(f,{width,height,sill,spring,rise})
    else{
      f.opening({id:'light',kind:'casement',x:0,y:sill+height/2,width:width-.358,
        height,lights,rows:3,trim:paint,sill:paint})
      g.gable(0,spring,-.08,.16,rise,width,lime,pi/2)
      const rake=Math.atan2(rise,half)
      for(const k of sides)g.box(k*half/2,spring+rise/2+.028,.038,Math.hypot(half,rise)+.093,
        .187,.124,barge,0,-k*rake)
      g.box(0,spring-.045,.023,width+.061,.092,.147,paint)
    }
    // Bend the apron down the roof. The cill throat stays above its
    // turn-up, even on the steepest pitch on Wallingford High Street.
    g.box(0,seat+.019,.064,width+.211,.122,.163,apron,0,0,angle)
    const lift=spring-seat,length=lift/fall
    for(const k of sides){
      // Keep all three edges of the lining in bearing. The outer plane
      // of each cheek runs from the lead up to the underside of the slate.
      g.box(k*(half-.061),seat+lift/2,-length/2,.122,lift,length,cheek)
      g.box(k*(half+.055),seat+lift/2+.034,-length/2,length/cos,.135,.141,apron,k*pi/2,k*angle)
      g.box(k*half,spring+.026,-length/2,length,.146,.109,paint,k*pi/2)
    }
  }
  return {wing,build}
}
