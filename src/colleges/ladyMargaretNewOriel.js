import {costs} from '../core/inspection.js'
import {retain} from '../core/placement.js'
import {face,sides} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {archPath,section,quarterRoll} from '../architecture/profiles.js'
import {mouldings} from '../architecture/nearby.js'
import {course} from '../architecture/geometry/moulding.js'
import {cap,loft} from '../architecture/geometry/surfaces.js'
import {projection,cantedPlan} from '../architecture/masonry/facetedBay.js'
import {cream} from './norhamSite.js'

const paint=material('paint',cream),lead=material('lead','#757372')
const sill=4.36,base=3.983,spring=5.985,head=6.463,top=6.77
const rail=[[-.004,-.029],[.014,-.029],[.018,-.025],[.018,-.014],
  [.029,-.014],[.033,-.009],[.033,.018],[.009,.029],[-.004,.029]]
const bead=[[0,-.023],[0,.011],[.004,.016],[.011,.017],[.016,.014],
  [.018,.009],[.023,.009],[.023,.014],[.037,.014],[.041,.01],[.041,-.023]]

// Taunt POX0089595. The broad pale underside disappears *into* the wall.
// Fit a returned bell under the panelled frieze. Choose an elliptical
// section between fillets and turn the lowest bearing back to the bricks.
function underside(bay){
  const bell=quarterRoll([3.384,.875,.081],[3.923,1,1],18)
  bay.support({colour:paint,strips:[
    [[3.326,.851,.045],[3.356,.851,.045]],
    [[3.38,.875,.081]],bell,[[3.937,1,1]],[[3.943,.996,.995]],
    [[3.953,.996,.995]],[[3.96,1,1]],[[base,1,1]]
  ]})
  bay.band(base,paint,[[-.022,-.022],[.015,-.022],[.021,-.017],[.026,-.008],
    [.026,.003],[.032,.003],[.032,.009],[.051,.009],[.057,.015],[.057,.048],
    [.052,.053],[.033,.053],[.019,.067],[-.022,.067]])
  // The throat is outside the panel bead even along the splay.
  bay.band(sill,paint,[[-.02,-.102],[.038,-.102],[.042,-.095],[.05,-.095],
    [.054,-.102],[.075,-.102],[.078,-.099],[.078,-.064],[.072,-.061],
    [.072,-.056],[.087,-.047],[.087,-.024],[.081,-.018],[.014,.003],[-.02,.003]])
}

function panel(f,x,y,w,h){
  const draw=mouldings(f,380),a=w/2,b=h/2
  const path=[[x,y-b],[x-a,y-b],[x-a,y+b],[x+a,y+b],[x+a,y-b],[x,y-b]]
  section(path,[[-.018,-.004],[-.018,.011],[-.014,.014],[-.007,.014],[-.004,.01],
    [.001,.009],[.006,.013],[.011,.013],[.015,.009],[.015,-.004]],
    (...points)=>draw(paint,...points))
}

// The fan springs from the meeting of the transoms on either side.
// A single rectangular sash is too tall here. Keep the separate squares
// above both side lights and carry that division onto the returns.
function flanking(f,x,w,id,chamber){
  const low=spring-.03,high=spring+.03
  f.opening({id,x,width:w,y:(low+sill)/2,height:low-sill,kind:'sash',
    lights:2,rows:4,trim:paint,sill:false,chamber})
  f.opening({id:id+'-transom',x,width:w,y:(high+head)/2,height:head-high,kind:'fixed',
    lights:2,rows:1,trim:paint,sill:false,chamber})
  course(f,paint,[[x-w/2-.03,spring,0],[x+w/2+.03,spring,0]],rail)
  panel(f,x,4.148,w,.139)
}

function architrave(f,arc){
  const draw=mouldings(f,640)
  section(arc,bead,(...points)=>draw(paint,...points),points=>cap(draw,paint,points))
}

// The photograph shows a short lifted centre to each oriel hood,
// distinct from the pierced, broken pediments on the attic above.
function hood(f,bay){
  bay.band(top,paint,[[-.02,-.21],[.037,-.21],[.043,-.203],[.043,-.187],
    [.031,-.186],[.031,-.173],[.042,-.167],[.068,-.144],[.071,-.12],
    [.083,-.12],[.083,-.114],[.105,-.114],[.112,-.108],[.112,-.064],
    [.094,-.064],[.094,-.052],[.11,-.048],[.11,.005],[-.02,.005]])
  bay.roof({y:top+.026,out:.123,bed:top,lining:paint,colour:lead,
    ridge:[[-.811,top+.17,0],[.811,top+.17,0]],thickness:.014})
  bay.band(top,lead,[[.089,.016],[.119,.016],[.119,-.025],[.125,-.031],
    [.134,-.031],[.138,-.025],[.138,-.019],[.13,-.014],[.13,.026],[.089,.03]])
  const arc=archPath(0,top+.026,.687,.262,false,16)
  loft(f,paint,[-.23,.09].map(z=>arc.map(([u,v])=>[u,v,z])),{smooth:false,caps:true})
  const draw=mouldings(f,640)
  section(arc,[[-.057,.082],[-.057,.109],[-.051,.115],[-.036,.115],
    [-.029,.107],[-.023,.107],[-.017,.117],[-.014,.128],[0,.144],[.008,.161],
    [.023,.161],[.031,.154],[.031,-.24],[-.057,-.24]],
    (...points)=>draw(paint,...points),points=>cap(draw,paint,points))
  for(const k of sides){
    const u=k*(f.w/2-.07)
    f.box(u,6.522,.011,.134,.105,.096,paint)
    f.box(u,6.443,.019,.072,.054,.082,paint)
  }
}

// POX0089595 and POX0110480, confirmed on the left of The Builder's
// Wordsworth plate (1897). Tripartite box, arched central light, shallow
// raised pediment. Return divisions, sweep of bell and moulds inferred.
export function oriel(f,x,id){
  const width=2.7,frontWidth=2.54,reach=.91
  f.part(id,{kind:'bay',x,y:(top+3.326)/2,height:top-3.326,width,frontWidth,projection:reach})
  f.aperture({x,width:2.34,base:sill,top:head,part:id})
  const p=face(costs?costs.part(f,id):f,x,0)
  const bay=projection(p,cantedPlan({width,frontWidth,projection:reach}))
  const {front,leaves}=bay.storey(f,{id:id+'-front',base,top,wall:paint,
    faces:[{id:id+'-left'},{},{id:id+'-right'}]})
  const station=p.survey(0,reach)
  const chamber=(shift,turn=0)=>({station,shift,turn,use:'college'})
  underside(bay)
  front.opening({id:'tier-1-light-2',kind:'fan',x:0,y:(sill+head)/2,width:.956,
    height:head-sill,lights:3,rows:4,trim:paint,sill:false,chamber:chamber(0)})
  architrave(front,[[-.478,sill],...archPath(0,spring,.478,.478,false,20),[.478,sill]])
  panel(front,0,4.148,.956,.139)
  for(const k of sides){
    const u=k*.857
    flanking(front,u,.568,'tier-1-light-'+(k+2),chamber(u))
    const side=leaves[k+1]
    flanking(side,-k*.068,.534,'tier-1-light-1',chamber(k*1.317,Math.atan2(reach,.08)))
    for(const [g,x,w] of [[front,u,.568],[side,-k*.068,.534]]){
      architrave(g,[[x-w/2,sill],[x-w/2,head],[x+w/2,head],[x+w/2,sill]])
    }
    // Along the front face the projecting corner post stops at the
    // springing bed of the cornice, outboard of the two sash weights.
    const post=retain(front,'corner-post')
    post.box(k*1.222,5.41,.013,.074,2.1,.062,paint)
    post.box(k*1.222,5.41,.045,.035,2.1,.012,paint)
  }
  hood(front,bay)
}
