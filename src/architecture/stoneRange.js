import {facade,facingDepth,panels} from '../core/facade.js'
import {building} from './building.js'
import {gableFace} from './gable.js'
import {roofPlanes} from './roofs/roofPlanes.js'
import {eavesBoards} from './roofs/cover.js'
import {run,face,passage,pitch,pi,sides,trim} from './range.js'

// The street and rear own the corners. Keep return stations measured
// from the middle of the whole side, including those two reservations.
// Above the eaves the triangular leaf spans the full distance again.
export function returnWall(plane,{width,base,eaves,wall,rise,rakeRun},{depth,left,right}){
  const centre=(left-right)/2
  const lower=facade(plane,width-left-right,eaves,base,
    (x,y,z,w,h,d)=>plane.box(x+centre,y,z,w,h,d,wall),depth)
  if(rise)gableFace(plane,{width,base:eaves,eaves,rise,rakeRun,wall,thickness:depth})
  const upper=rise&&plane.cut
  plane.cut=(x,y,w,h)=>{
    const bottom=y-h/2,head=y+h/2
    if(upper&&bottom>=eaves)return upper(x,y,w,h)
    const crosses=upper&&head>eaves
    const seat=crosses?lower(x-centre,(bottom+eaves)/2,w,eaves-bottom):lower(x-centre,y,w,h)
    if(seat>=0){
      // The survey matches rejected cuts to openings on the original axis.
      const cut=plane.rejectedCuts.at(-1)
      Object.assign(cut,{x,y,height:h,bounds:[left-width/2,base,width/2-right,eaves]})
    }
    if(!crosses||seat>=0)return seat
    // A light straddling the spring must open both leaves. Reconstruct
    // its upper height from the centre so the cut lands exactly at eaves.
    const mid=(eaves+head)/2
    return upper(x,mid,w,2*(mid-eaves))
  }
  plane.cut.openings=lower.openings
}

// Keep the plate in one piece except where a return light cuts through
// the eaves (Oriel service wing). Match the opening through the full
// thickness of that wall, including the projecting edge of the plate.
function eavesBoard(s,depth,eaves,ends){
  const out=.1095,span=depth+.27,y=eaves-.147,h=.237
  const bottom=y-h/2,top=y+h/2
  let left=-s.w/2-out,right=s.w/2+out
  for(const k of sides){
    const f=ends[k]
    if(!f)continue
    const cuts=[]
    for(const o of f.courseStops(bottom,top)){
      const low=Math.max(bottom,o.y-o.height/2),head=Math.min(top,o.y+o.height/2)
      if(low<head)cuts.push({left:o.x-o.width/2,right:o.x+o.width/2,bottom:low,head})
    }
    if(!cuts.length)continue
    const d=f.facing.depth+out
    panels(span,bottom,top,cuts,(x,v,w,t)=>f.box(x,v,out-d/2,w,t,d,trim))
    if(k<0)left+=d
    else right-=d
  }
  s.box((left+right)/2,y,-depth/2,right-left,h,span,trim)
}

// Survey points run from left to right as seen from the pavement.
// A frame can be supplied when several wings share a surveyed datum.
export function streetRange(site,s=run(...site.from,...site.to),buildRoof){
  const {depth,eaves,wall,roof,gableEnds=[],gableWall=wall,gableBase:base=-1.42,
    frontDepth=facingDepth,rearDepth=facingDepth,endDepth,endIds,workroom}=site
  const {rise,rakeRun,cover}=roof,hip=roof.kind==='hipped'
  const end=k=>gableEnds.includes(k)?endDepth?.[k]??facingDepth:0
  const left=end(-1),right=end(1),width=s.w-left-right,span=depth-frontDepth-rearDepth
  if(!(Number.isFinite(width+span+eaves+base)&&frontDepth>0&&rearDepth>0&&width>0&&span>0&&
    left>=0&&right>=0&&gableEnds.length===Number(left>0)+Number(right>0)))
    throw Error(site.id+': check facing depths and exposed ends')
  const model=building(s,{...site,width:s.w})
  const soffit=workroom?.upstairs?eaves-.24:workroom?workroom.level-s.datum+workroom.ceiling:base
  s.box((left-right)/2,(eaves+soffit)/2,-frontDepth-span/2,width,eaves-soffit,span,wall)
  if(workroom)s.footprint(0,-depth/2,s.w,depth)
  else s.block(0,-depth/2,s.w,depth)
  if(buildRoof)buildRoof(s,{width:s.w,depth,eaves,rise,rakeRun,colour:cover})
  else if(hip)roofPlanes(s,{wings:[{width:s.w+.34,depth:depth+.34,z:-depth/2,y:eaves,
    rise,hip:Math.min(s.w,depth)/2}],thickness:.11,colour:cover})
  else pitch(s,0,eaves,-depth/2,s.w,depth,rise,cover,gableWall,sides.filter(k=>!gableEnds.includes(k)),gableEnds)

  function longWall(id,plane,d){
    plane.cut=facade(plane,s.w,eaves,base,wall,d)
    const f=model.elevation(id,plane,{base})
    f.facing={depth:d,left:0,right:0}
    return f
  }
  const front=longWall('front',s,frontDepth),rear=longWall('rear',face(s,0,-depth,pi),rearDepth)
  const ends={}
  for(const k of gableEnds){
    const plane=face(s,k*s.w/2,-depth/2,k*pi/2)
    const facing={depth:end(k),left:k>0?frontDepth:rearDepth,right:k>0?rearDepth:frontDepth}
    const id=endIds?.[k]??(k<0?'left-gable':'right-gable')
    returnWall(plane,{width:depth,base,eaves,wall:gableWall,rise:hip?0:rise,rakeRun},facing)
    ends[k]=model.elevation(id,plane,{width:depth,base,top:hip?eaves:eaves+rise,wall:gableWall})
    ends[k].facing=facing
  }
  if(site.eavesTrim!==false){
    if(!hip&&!buildRoof)eavesBoards(s,depth,eaves,rise,cover,wall)
    else if(gableEnds.length)s.beforeBatch(()=>eavesBoard(s,depth,eaves,ends))
    else eavesBoard(s,depth,eaves,ends)
  }
  return site.gableEnds?{model,front,rear,ends}:{model,front,rear}
}

export function stoneLight(f,id,x,y,width,height,lights,bars=1,options={}){
  f.opening({id,kind:'square',x,y,width,height,lights,bars,rows:Math.max(3,Math.round(height/.35)),...options})
}

// The frame is at the outer face of the bay. Keep the backing behind
// the rebate, even when the projection is only a shallow breakfront.
export function projection(b,id,s,{width,base,top,depth,wall}){
  s.box(0,(base+top)/2,-(depth+facingDepth)/2,width,top-base,depth-facingDepth,wall)
  return b.elevation(id,s,{width,base,top,wall,skin:true})
}

export function gateTower(b,s,{depth,eaves,radius,spring,rise,wall}){
  const base=spring+rise+.04
  passage(s,depth,base,radius,spring,rise,wall.tint)
  s.box(0,(base+eaves)/2,-depth/2,s.w,eaves-base,depth-2*facingDepth,wall)
  b.part('passage',{kind:'passage',x:0,y:(base-.04)/2,width:2*radius,height:base-.04,spring,rise})
  return [s,face(s,0,-depth,pi)].map((f,i)=>b.elevation(i?'court':'street',f,{base,skin:true}))
}
