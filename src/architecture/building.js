import {joinedCourse} from './geometry/junctions.js'
import {facade,panels} from '../core/facade.js'
import {doorway} from './door.js'
import {shopfront} from './shopfront.js'
import {cantedBay} from './bay.js'
import {material} from './materials.js'
import {trim,pane,cream,stone} from './range.js'

const glass=material('glass',pane),paint=material('paint',trim)
const dress=material('ashlar',trim),cill=material('ashlar',stone)
const timber=new Set(['sash','casement','fixed','fan'])
const kinds=new Set([...timber,'square','pointed','tracery','segmental'])

function frame(s){
  return {origin:s.survey(0,0),yaw:s.yaw,datum:s.datum}
}

// One rigid frame per measured range. The workshop's survey observer sees
// the same description that builds the scene. No catalogue in viewer tiles.
export function building(s,spec){
  const {width,depth,eaves,wall}=spec
  const model={...spec,...frame(s),parts:[],elevations:[],
    outline:spec.outline??[[-width/2,0],[width/2,0],[width/2,-depth],[-width/2,-depth]].map(p=>s.survey(...p))}
  s.describe?.(model)
  const part=list=>(id,properties)=>{
    const item={...properties,id}
    list.push(item)
    return item
  }
  function elevation(id,plane,options={}){
    const face={width,base:spec.base??0,top:eaves,wall,...options,...frame(plane),id,parts:[],openings:[]}
    model.elevations.push(face)
    const f={...plane,w:face.width,part:part(face.parts),opening}
    f.door=spec=>doorway(f,spec)
    f.shop=spec=>shopfront(f,spec)
    f.bay=spec=>cantedBay(f,spec)
    f.moulding=spec=>joinedCourse(f,face,spec)
    // Returns on a projecting window have their own measured wall planes.
    f.elevation=(child,frame,options)=>elevation(id+'-'+child,frame,options)
    // Stop courses and plinths at doors and windows regardless of the
    // order in which they were declared. Keep the bond across the join.
    f.course=({y,z=0,height,depth,material})=>f.beforeBatch(()=>{
      const bottom=y-height/2,top=y+height/2
      const cuts=[]
      for(const o of [...face.openings,...face.parts.filter(p=>p.leaf)]){
        const low=Math.max(bottom,o.y-o.height/2),high=Math.min(top,o.y+o.height/2)
        if(low>=high)continue
        const jamb=o.leaf?.092:0
        cuts.push({left:o.x-o.width/2-jamb,right:o.x+o.width/2+jamb,bottom:low,head:high})
      }
      panels(face.width,bottom,top,cuts,(x,v,w,h)=>f.box(x,v,z,w,h,depth,material))
    })
    if(face.skin)f.cut=facade(f,face.width,face.top,face.base,face.wall)
    // Centre and height include the head. Authors work in metres. Only the
    // instanced shape stores the head rise as a fraction of the aperture.
    function opening(o,glazier){
      const {kind,x,y,width:w,height:h}=o
      if(!kinds.has(kind))throw Error(spec.id+'/'+id+'/'+o.id+': unknown window '+kind)
      const wood=timber.has(kind)
      const rise=kind==='fan'?w/2:kind==='segmental'?.23:kind==='tracery'||kind==='pointed'?w*.56:0
      const item={lights:3,rows:4,bars:wood?0:1,glass,trim:wood?paint:dress,
        sill:wood?material('ashlar',cream):cill,rise,...o,depth:f.cut?.(x,y,w,h)}
      face.openings.push(item)
      // A painted panel with its own leading still takes the same wall
      // cut and survey dimensions as an instanced window.
      if(glazier)return glazier(item,face.wall)
      f.box(x,y,0,w,h,.06,{window:{...item,rise:item.rise/h,wall:face.wall,record:s.describe&&item}})
    }
    return f
  }
  return {part:part(model.parts),elevation}
}
