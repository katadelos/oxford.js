import {building} from './building.js'
import {face,gradedSill,pi,sides} from './range.js'
import {facade,facingDepth} from '../core/facade.js'
import {stockSection} from './geometry/stock.js'
import {material} from './materials.js'

// Chamfer the exposed arris, leaving the full bearing behind it.
const passageHead=stockSection('passage-head',[[-.5,-.5],[.33,-.5],[.425,-.406],
  [.425,.24],[.5,.31],[.5,.402],[.24,.5],[-.5,.5]])
const lining=material('render','#c2b79e')

// Street stations govern both ends. Each pier runs from its footing to
// the plate. Only the chamber between them bears on the passage head.
function passageCore(s,spec,{id,x=0,width,height,clearance=height,soffit,cheekWall=spec.wall,reveals=[]}){
  const {depth,eaves,wall,base=-1.42,frontDepth=facingDepth,rearDepth=facingDepth}=spec
  const span=depth-frontDepth-rearDepth,z=-frontDepth-span/2
  const head=height+(soffit?.thickness??0)
  const name=spec.id+'/'+id
  if(!(Number.isFinite(s.w+base+depth+eaves)&&width>0&&frontDepth>0&&rearDepth>0&&span>0&&base<height&&
    clearance>0&&clearance<=height&&head<eaves&&(!soffit||head>height&&soffit.material)))
    throw Error(name+': check passage depth, clear height, soffit and eaves')
  const cheeks=sides.map(side=>{
    const edge=x+side*width/2,w=s.w/2-side*edge
    if(!(w>0))throw Error(name+': no bearing on side '+side)
    return {side,edge,x:edge+side*w/2,width:w}
  })
  const inner={}
  for(const reveal of reveals){
    const {side}=reveal
    if(!sides.includes(side)||inner[side])throw Error(name+': use each reveal side (-1 or 1) once')
    inner[side]=reveal
  }
  const model=building(s,{...spec,base,width:s.w})
  const section={x,width,height,clearance,head,depth,cheeks,from:s.survey(x,0),to:s.survey(x,-depth)}
  for(const {side,edge,x:u,width:w} of cheeks){
    const reveal=inner[side],cut=reveal?facingDepth:0
    if(w<=cut)throw Error(name+': no backing behind cheek '+side)
    const centre=u+side*cut/2,room=reveal?.room
    if(room){
      // The floor and ceiling meet the front leaf.
      const {floor,ceiling,depth:back}=room,d=back-frontDepth
      if(!(base<floor&&floor<ceiling&&ceiling<eaves&&d>0&&d<span&&w>cut+facingDepth))
        throw Error(name+': room outside passage cheek')
      s.box(centre,(base+floor)/2,z,w-cut,floor-base,span,cheekWall)
      s.box(centre,(ceiling+eaves)/2,z,w-cut,eaves-ceiling,span,cheekWall)
      s.box(centre,(floor+ceiling)/2,z-d/2,w-cut,ceiling-floor,span-d,cheekWall)
      s.box(edge+side*(w-facingDepth/2),(floor+ceiling)/2,-frontDepth-d/2,
        facingDepth,ceiling-floor,d,cheekWall)
    }else s.box(centre,(eaves+base)/2,z,w-cut,eaves-base,span,cheekWall)
    if(room&&reveal.doors.some(door=>door.walkThrough)){
      // Preserve the survey footprint. Split the solid around the
      // public room and the actual gaps in its carriageway wall.
      s.footprint(u,-depth/2,w,depth)
      s.obstacle(u,-frontDepth/2,w,frontDepth)
      s.obstacle(u,-(room.depth+depth)/2,w,depth-room.depth)
      s.obstacle(edge+side*(w-facingDepth/2),-room.depth/2,facingDepth,room.depth)
      const wall=(a,b)=>s.obstacle(edge+side*cut/2,-(a+b)/2,cut,b-a)
      let from=0
      for(const door of reveal.doors.filter(d=>d.walkThrough).sort((a,b)=>a.at-b.at)){
        wall(from,door.at-door.width/2)
        from=door.at+door.width/2
      }
      wall(from,room.depth)
    }else s.block(u,-depth/2,w,depth)
    if(!reveal)continue
    // The two outer facings own the arrises. Measure door stations from
    // the street even when the rear skin is deeper than the front.
    const plane=face(s,edge,z,-side*pi/2)
    const f=model.elevation(reveal.id,plane,{width:span,skin:true,wall:cheekWall})
    for(const {at,step,sill,...door} of reveal.doors){
      const station=side*(-z-at),fan=door.fanHeight??0
      // Allow the projecting ends of the stock doorcase step as well
      // as the leaf. The station is always measured into the lane.
      if(!(door.width>0&&door.height>0&&Math.abs(station)+door.width/2+.098<=span/2&&
        (door.fanlight?fan>0:fan===0)))
        throw Error(name+'/'+door.id+': case outside the clear reveal')
      const level=sill??gradedSill(f,station,door.width,step)
      if(!(level>=base&&level+door.height+fan<=height))
        throw Error(name+'/'+door.id+': door outside the clear reveal')
      f.door({...door,x:station,sill:level})
    }
  }
  // An inferred lime soffit between the two facings. The finished
  // underside remains on the measured head, clear of the reveal doors.
  const bed=!soffit&&eaves-head>.2?.086:0
  s.box(x,(head+bed+eaves)/2,z,width,eaves-head-bed,span,wall)
  if(bed)s.box(x,head+bed/2,z,width,bed,span,lining)
  if(soffit)s.box(x,(height+head)/2,-depth/2,width,head-height,depth,soffit.material)
  return {model,section,base,frontDepth,rearDepth}
}

// Both layouts keep a measured facing. Its back meets the core even
// where a recessed door requires more than the stock wall thickness.
function wallFace(parent,id,plane,wall,depth,width,base,top,panel=wall){
  plane.cut=facade(plane,width,top,base,panel,depth)
  const f=parent.elevation(id,plane,{width,base,top,wall})
  f.facing={depth,left:0,right:0}
  return f
}

// Whole elevations for a through house. One cut through each facing,
// in opposite hands, leaves the first-floor window schedule independent
// of the lane. The caller supplies the roof, paving and visible carpentry.
export function throughPassage(s,spec,way){
  const {model,section,base,frontDepth,rearDepth}=passageCore(s,spec,way)
  const {x,width,height,clearance,depth,head}=section
  s.footprint(x,-depth/2,width,depth)
  function end(id,plane,u,thickness){
    // The aperture divides the facing at the head. At Pembroke the
    // red brick jambs meet a different stock at the chamber floor.
    const panel=way.cheekWall?(x,y,z,w,h,d)=>plane.box(x,y,z,w,h,d,y<head?way.cheekWall:spec.wall):spec.wall
    const f=wallFace(model,id,plane,spec.wall,thickness,s.w,base,spec.eaves,panel)
    f.aperture({x:u,width,top:head})
    // Both inward normals lead to the same centre of the covered way.
    f.part(way.id,{kind:'passage',x:u,y:height/2,z:-depth/2,width,height,depth,clearance})
    return f
  }
  const front=end(way.frontName??'front',{...s},x,frontDepth)
  const rear=end(way.rearName??'rear',face(s,0,-depth,pi),-x,rearDepth)
  return {model,front,rear,section}
}

// Split elevations for ranges with independent ground-floor tenancies.
// Flank keys refer to the street, so the rear door stays in the same
// room as its street window.
export function throughRange(s,spec,{id,x=0,width,height,lintel}){
  const {model,section,base,frontDepth,rearDepth}=passageCore(s,spec,{id,x,width,height})
  model.part(id,{kind:'passage',x,y:height/2,z:-spec.depth/2,width,height,depth:spec.depth})
  const ends=[]
  for(const k of sides){
    const name=k===1?'rear':'front',plane=k===1?face(s,0,-spec.depth,pi):{...s}
    const depth=k===1?rearDepth:frontDepth
    const upper=wallFace(model,name,plane,spec.wall,depth,s.w,height,spec.eaves)
    upper.box(-k*x,height+.125,.045,width+.4,.25,.28,passageHead(lintel))
    const flanks={}
    for(const {side,x:u,width:w} of section.cheeks){
      flanks[side]=wallFace(upper,side===1?'right':'left',face(upper,-k*u,0),
        spec.wall,depth,w,base,height)
    }
    ends.push({upper,flanks})
  }
  return {model,ends,section}
}
