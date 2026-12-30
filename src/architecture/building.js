import {costs} from '../core/inspection.js'
import {retain} from '../core/placement.js'
import {joinedCourse,courseStops} from './geometry/junctions.js'
import {facade,panels} from '../core/facade.js'
import {doorway} from './door.js'
import {shopfront,shopHeight} from './shopfront.js'
import {cantedBay} from './bay.js'
import {material} from './materials.js'
import {rubbleJambs} from './masonry/rubble.js'
import {domesticFoot} from './masonry/domesticFoot.js'
import {stockSection} from './geometry/stock.js'
import {trim,pane,cream,stone} from './range.js'

const glass=material('glass',pane),paint=material('paint',trim)
const dress=material('ashlar',trim),cill=material('ashlar',stone)
const timber=new Set(['sash','casement','fixed','fan'])
const kinds=new Set([...timber,'square','pointed','tracery','segmental'])
const waterTable=stockSection('water-table',[[-.5,-.5],[.26,-.5],[.29,-.41],
  [.34,-.41],[.37,-.5],[.46,-.5],[.5,-.443],[.5,.22],[-.25,.5],[-.5,.5]])

function frame(s){
  return {origin:s.survey(0,0),yaw:s.yaw,datum:s.datum}
}

// One rigid frame per measured range. The workshop's survey observer sees
// the same description that builds the scene. No catalogue in viewer tiles.
export function building(s,spec){
  const {width,depth,eaves,wall}=spec
  const model={...spec,...frame(s),parts:[],elevations:[],
    outline:spec.outline??[[-width/2,0],[width/2,0],[width/2,-depth],[-width/2,-depth]].map(p=>s.survey(...p))}
  costs?.model(s,spec)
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
    // One rectangular cut for the full depth of an applied reveal.
    const abut=stop=>{
      const stops=face.abutments??=[]
      stops.push(stop)
    }
    f.aperture=({x=0,width,base=face.base,top,part,through=false})=>{
      const y=(base+top)/2,height=top-base,depth=f.cut(x,y,width,height,through)
      if(depth<0)abut({x,y,width,height,part})
      return depth
    }
    f.courseStops=(bottom,top)=>courseStops(face,bottom,top)
    // A projecting order has its own openings but stops courses on the
    // backing elevation. Measure it in that plane, including datum shifts.
    f.abut=(child,{x=0,width=child.w,base,top})=>{
      const [a,b]=child.survey(x,0),[u,v]=face.origin
      if(Math.abs(Math.sin(child.yaw-face.yaw))>1e-7)throw Error('Expected parallel abutment on '+face.id)
      const station=(a-u)*Math.cos(face.yaw)-(b-v)*Math.sin(face.yaw)
      abut({x:station,width,y:(base+top)/2+child.datum-face.datum,height:top-base})
    }
    f.door=spec=>doorway(f,spec)
    f.shop=shop=>{
      shopfront(f,shop)
      // POX0103632 (High Street, 1900). A lime finish stops at each
      // independently refaced house. Thickness above the fascia inferred.
      if(face.wall?.role==='render'&&id==='front'&&f.cut?.leaf&&face.top>shopHeight){
        const run=face.parts.reduce((n,p)=>p.kind==='shopfront'?n+p.width:n,0)
        if(run>=face.width-.001)f.cut.coat={from:shopHeight,depth:spec.coatDepth??.022}
      }
    }
    f.bay=spec=>cantedBay(f,spec)
    let dressedBase=false
    f.moulding=spec=>{
      if(spec.y<.8)dressedBase=true
      return joinedCourse(f,face,spec)
    }
    // Returns on a projecting window have their own measured wall planes.
    f.elevation=(child,frame,options)=>elevation(id+'-'+child,frame,options)
    // Stop courses and plinths at doors and windows regardless of the
    // order in which they were declared. Keep the bond across the join.
    f.course=spec=>{
      if(spec.y-spec.height/2<.8)dressedBase=true
      f.beforeBatch(()=>course(spec))
    }
    function course({y,z=0,height,depth,material,assembly,from=-face.width/2,to=face.width/2}){
      const bottom=y-height/2,top=y+height/2
      costs?.joints.course(f,face,y,[[z-depth/2,-height/2],[z+depth/2,height/2]])
      const cuts=[]
      for(const o of f.courseStops(bottom,top)){
        const low=Math.max(bottom,o.y-o.height/2),high=Math.min(top,o.y+o.height/2)
        if(low>=high)continue
        cuts.push({left:o.x-o.width/2,right:o.x+o.width/2,bottom:low,head:high})
      }
      if(from> -face.width/2)cuts.push({left:-face.width/2,right:from,bottom,head:top})
      if(to<face.width/2)cuts.push({left:to,right:face.width/2,bottom,head:top})
      // A narrow remnant between adjacent jambs still belongs to the
      // continuous course. Apply its distance band after clipping.
      const host=assembly?retain(f,assembly):f
      // Keep the full masonry bed at clipped stops. A projecting stone
      // string has a weathered top and a throat just behind its nose.
      const dressed=height>=.08&&height<=.26&&depth>=.14&&z>=0&&z<depth/2&&
        (material?.role==='ashlar'||material?.role==='weatheredAshlar')
      panels(face.width,bottom,top,cuts,(x,v,w,h)=>{
        const paint=dressed&&Math.abs(h-height)<1e-6?waterTable(material):material
        host.box(x,v,z,w,h,depth,paint)
      })
    }
    costs?.tag(f,spec.id,id)
    if(face.skin)f.cut=facade(f,face.width,face.top,face.base,face.wall)
    if(f.rejectedCuts)face.rejectedCuts=f.rejectedCuts
    // Use the actual cuts, including unlabelled apertures, once doors,
    // bays, yard wings and any explicitly designed plinth are in place.
    if(f.cut?.openings&&face.base<0&&face.top>=3.8&&!spec.workroom&&!spec.roof?.cornice&&
      (face.wall?.role==='brick'||face.wall?.role==='render'))f.beforeBatch(()=>{
      if(f.facing&&f.cut?.openings&&!dressedBase)domesticFoot(f,face,model)
    })
    // Only plain timber openings in a cut rubble wall. Custom glazing,
    // stone orders and bay cheeks have their own surrounds.
    const jambs=face.wall?.role==='rubble'&&f.cut&&face.base<=0&&[]
    if(jambs)f.beforeBatch(()=>{
      for(const p of face.parts)if(p.leaf==='boarded'&&p.depth<0&&!p.fanHeight)jambs.push(p)
      if(jambs.length)rubbleJambs(f,face,jambs)
    })
    // Centre and height include the head. Authors work in metres. Only the
    // instanced shape stores the head rise as a fraction of the aperture.
    function opening(o,glazier){
      const {kind,x,y,width:w,height:h}=o
      if(!kinds.has(kind))throw Error(spec.id+'/'+id+'/'+o.id+': unknown window '+kind)
      const wood=timber.has(kind)
      const rise=kind==='fan'?w/2:kind==='segmental'?.23:kind==='tracery'||kind==='pointed'?w*.56:0
      const item={lights:3,rows:4,bars:wood?0:1,glass,trim:wood?paint:dress,
        sill:wood?material('ashlar',cream):cill,rise,...o,depth:f.cut?.(x,y,w,h)}
      if(s.describe&&!glazier&&f.cut?.leaf&&item.depth<0&&!item.blind)item.leaf=f.cut.leaf
      face.openings.push(item)
      // A painted panel with its own leading still takes the same wall
      // cut and survey dimensions as an instanced window.
      if(glazier)return glazier(item,face.wall)
      if(jambs&&kind==='casement'&&item.depth<0&&!item.blind)jambs.push(item)
      const coat=id==='front'&&y-h/2>=shopHeight?spec.coatDepth:undefined
      f.box(x,y,0,w,h,.06,{window:{...item,rise:item.rise/h,wall:face.wall,coat,record:s.describe&&item}})
    }
    return f
  }
  return {part:part(model.parts),elevation}
}
