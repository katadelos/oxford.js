// Turl Street, May 1908. POX0108203, 28 May and Minn POX0109270,
// August: four blind gables and a jetty carried uninterrupted above
// the shop and hotel. The two lamps are still out over the pavement.
// Oxford History, The Turl (1911 closure) differs from Oxford Heritage
// Walks II p.20 (1899). Follow the 1908 photographs for the frontage.
import {run,face,pi,sides,stack,slate,brick} from '../../architecture/range.js'
import {placed} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {crossGable} from '../../architecture/gable.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {downpipe} from '../../architecture/roofs/rainwater.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {finish} from '../north/lambCabinet.js'
import {front,depth,rise} from '../../survey/maidenhead.js'
import {hotelFront} from './maidenheadFront.js'
import {maidenheadRoom} from './maidenheadRoom.js'
import {maidenheadBar} from './maidenheadBar.js'

const wall=material('render','#e4d8bc'),plaster=material('render','#e8d2aa')
const paint=material('paint','#554337'),cream=material('paint','#f2e6c9')
const eaves=8.743,jetty=.23,over=6.39,top=rise+3.24

// NHLE 1047097. The first-floor northern pair are three-light sashes.
// The four windows in the projection are casements. Keep the narrow
// stiles of the flanking sashes independent of the centre boxes.
function upper(model,f,rear){
  const {w}=f,span=w/4
  const attic=model.elevation('jetty',face(f,0,jetty),{base:over,skin:true})
  for(const k of sides)f.box(k*(w/2-.082),(over+eaves)/2,jetty/2,.164,eaves-over,jetty,wall)
  f.box(0,over-.065,.042,w,.163,.476,paint)
  course(f,finish(paint),[[-w/2,over-.155,.218],[w/2,over-.155,.218]],
    profile(0,0).ovolo(.042,.032).fillet(.025).cymaRecta(.043,.049).fillet(.032).points)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*span,rise=2.218
    crossGable(f,'gable-'+i,{x,width:span,eaves,rise,depth:depth+jetty,wall,cover:slate,z:jetty,coping:paint})
    f.gable(x,eaves,-depth+.08,.16,rise,span,wall,pi/2)
    const north=i>=2
    for(const j of north?[-1,0,1]:[0]){
      const width=north?j?.493:1.144:1.312,u=x+j*.876
      f.opening({kind:'sash',id:'lower-'+i+(j?'-'+j:''),x:u,y:5.026,width,height:2.015,
        lights:north&&j?1:3,rows:4,trim:cream})
    }
    const b=north?2.325:1.43
    f.box(x,3.991,.012,b,.075,.226,cream,0,0,.079)
    f.box(x,3.952,.093,b,.009,.012,paint)
    attic.opening({kind:'casement',id:'upper-'+i,x,y:7.502,width:1.958,height:1.53,lights:4,rows:4,trim:cream})
    for(const k of sides)attic.box(x+k*.997,7.502,.012,.046,1.637,.059,paint)
    attic.box(x,8.294,.02,2.038,.053,.079,paint)
    // Only the north gable looks into the yard. The other three back
    // onto the market service ranges, including their pitched roofs.
    if(i===3)for(const y of [5.026,7.5])rear.opening({id:'yard-'+i+'-'+y,kind:'sash',x:-x,y,
      width:1.04,height:1.31,lights:2,rows:2,trim:cream})
  }
  // Modillions stop just short of the quirk under the corona.
  f.box(0,eaves-.187,.286,w,.152,.128,paint)
  f.box(0,eaves-.057,.347,w,.086,.258,paint)
  course(f,finish(paint),[[-w/2,eaves-.103,.456],[w/2,eaves-.103,.456]],
    profile().drip(.023,.007).fillet(.036).ogee(.041,.05).fillet(.017).weather(.069,.019).points)
  for(let j=0;j<44;j++){
    const x=((j+.5)/44-.5)*w
    f.box(x,eaves-.166,.4,.098,.133,.114,paint)
    f.box(x,eaves-.212,.402,.103,.043,.126,paint,0,0,-.34)
  }
  // Keep the shafts in the body of their own transverse roof.
  for(const [i,z] of [[1,-4.83],[2,-5.41],[3,-2.01]]){
    const p=face(f,(i-1.5)*span,z,pi/2)
    stack(p,0,eaves+1.98,0,i===1?3:2,brick)
  }
  downpipe(f,{path:[[w/2-.102,8.469,.316],[w/2-.102,6.18,.316],
    [w/2-.102,5.965,.102],[w/2-.102,3.79,.102],[w/2-.102,3.53,.432],
    [w/2-.102,.202,.432],[w/2-.102,.118,.54]],radius:.044})
}

export function maidenheadHotel(){
  const f=run(...front[0],...front[1]),{w}=f
  const model=building(f,{id:'turl-street/10',period:1908,from:front[0],to:front[1],width:w,depth,
    base:-.78,eaves,wall,roof:{kind:'cross-gabled',rise:2.218,cover:slate},
    source:'OS 25-inch. POX0108203, POX0109270, POX0070116. NHLE 1047097. Oxford History, The Turl, quoting Jackson’s Oxford Journal, 31 July 1841.',
    inferred:'Division from No. 10, trade colours and lettering, pane and door widths, rear, flues, room plan, furniture, gas fittings and service.'})
  const street=model.elevation('front',f,{skin:true,top:over})
  const back=model.elevation('yard',face(f,0,-depth,pi),{skin:true})
  f.footprint(0,-depth/2,w,depth)
  // Solid upper floors stop at the two reveal backs. Only No. 10
  // remains solid below. The party with the shop carries the fire.
  f.box(0,(top+eaves)/2,-depth/2,w,eaves-top,depth-.32,wall)
  f.box(-3*w/8,(top-.78)/2,-depth/2,w/4,top+.78,depth-.32,wall)
  f.obstacle(-3*w/8,-depth/2,w/4,depth)
  for(const x of [-w/4+.15,w/2-.15]){
    f.box(x,(top-.78)/2,-depth/2,.30,top+.78,depth-.32,plaster)
    f.obstacle(x,-depth/2,.3,depth-.32)
  }
  street.shop({id:'south',x:-w*.375,width:w*.25,tint:'#513225',entry:-1})
  upper(model,street,back)
  hotelFront(street)
  back.door({id:'yard-entry',x:-5.673,width:1.038,height:2.14,sill:rise,kind:'panelled'})
  f.box(0,(top-.78)/2,-depth+.24,w,top+.78,.16,plaster)
  f.obstacle(0,-depth+.16,w,.32)
  lineWall(street,{base:-.78,top,depth:.14,material:plaster})
  wallPiers(street,.3)
  const pub=placed(f,0,0,0,rise)
  model.part('servery',{x:2.42,y:rise+.5085,z:-4.7725,width:4.6,height:1.017,depth:.605})
  maidenheadRoom(pub,-w/4+.30,w/2-.30)
  maidenheadBar(pub)
}
