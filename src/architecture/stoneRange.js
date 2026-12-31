import {facade,facingDepth} from '../core/facade.js'
import {building} from './building.js'
import {gableFace} from './gable.js'
import {masonryAssembly} from './geometry/assembly.js'
import {prism} from './geometry/solids.js'
import {stackBearing} from './roofs/chimney.js'
import {roofPlanes,roofField} from './roofs/roofPlanes.js'
import {covering,eavesBoards,wallHead,laidEaves,pitchSection,ridgeCap} from './roofs/cover.js'
import {material} from './materials.js'
import {stockSection} from './geometry/stock.js'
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
  plane.cut=(x,y,w,h,through=false)=>{
    const bottom=y-h/2,head=y+h/2
    if(upper&&bottom>=eaves)return upper(x,y,w,h)
    const crosses=upper&&head>eaves
    const seat=crosses?lower(x-centre,(bottom+eaves)/2,w,eaves-bottom,through):lower(x-centre,y,w,h,through)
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
  plane.cut.leaf=depth
}

// Carry the plate on the perimeter of a hip or custom roof. A full
// slab closes the open trusses of a workroom. The street and yard
// own the corners, as they do below the eaves.
const plate=stockSection('return-plate',[
  [-.5,-.5],[.28,-.5],[.28,-.28],[.42,-.18],[.5,-.18],[.5,.5],[-.5,.5]
])
function eavesBoard(s,depth,eaves,front,rear,ends,wall){
  const stone=wall?.role==='ashlar'||wall?.role==='rubble'
  const finish=plate(material(stone?'ashlar':'wood',trim))
  const top=eaves-.0285,out=.1095
  for(const f of [front,rear])wallHead(f,s.w+2*out,top,.237,.065,.14,finish)
  for(const k of sides){
    const f=ends[k]??face(s,k*s.w/2,-depth/2,k*pi/2)
    wallHead(f,depth-.01,top,.237,out-.07,.14,finish)
  }
}

// The deeper neighbour takes the square return. Intersect its party
// line with the yard eaves of the shorter pitched range. The ridge,
// gable, chimney and occupied edge all follow that same line.
export function splayedShop(site,s,{end,along}){
  const {id,from,to,depth,eaves,wall,roof,frontDepth=facingDepth}=site
  const {rise,cover}=roof,w=s.w,base=-1.42
  const [x,z]=end>0?to:from,dx=along[0]-x,dz=along[1]-z
  const a=to[0]-from[0],b=to[1]-from[1],shift=(a*dz-b*dx)/(a*dx+b*dz)
  const inset=-end*shift*depth
  if(!(inset>0&&inset<w))throw Error(id+': party line misses the rear')
  const at=(k,d)=>[k*w/2+(k===end?shift*d:0),-d]
  const plan=(front,back)=>[at(-1,front),at(1,front),at(1,back),at(-1,back)]
  const outline=plan(0,depth)
  const model=building(s,{...site,width:w,outline:outline.map(p=>s.survey(...p))})
  const back=face(s,shift*depth/2,-depth,pi)
  s.cut=facade(s,w,eaves,base,wall,frontDepth)
  const front=model.elevation('front',s,{base})
  front.facing={depth:frontDepth,left:0,right:0}
  const rear=model.elevation('rear',back,{base,width:w-inset,skin:true})
  masonryAssembly(s).add(id,s,prism(plan(frontDepth,depth-facingDepth),base,eaves),wall).finish()
  s.footprintPolygon(outline)
  s.obstacle(shift*depth/2,-depth/2,w-inset,depth)
  const yaw=-Math.atan(shift),length=Math.hypot(inset,depth)
  const centre=end*(w-inset)/2
  s.obstacle(centre-end*.09*Math.cos(yaw),-depth/2+end*.09*Math.sin(yaw),.18,length,yaw)
  s.obstacle(0,-.09,w,.18)
  s.gable(centre-end*.096*Math.cos(yaw),eaves,-depth/2+end*.096*Math.sin(yaw),.192,rise,length,wall,yaw)
  s.gable(-end*(w/2-.096),eaves,-depth/2,.192,rise,depth,wall)
  const {fall,thickness,reach}=pitchSection(depth,rise),top=eaves+rise+thickness/2
  const pair=d=>sides.map(k=>[at(k,d)[0],top-Math.abs(d-depth/2)*fall,-d])
  const [l,r]=pair(-reach),[u,v]=pair(depth/2),[p,q]=pair(depth+reach)
  const colour=covering(cover)
  roofPlanes(s,{faces:[...roofField([l,r,v,u]),...roofField([u,v,q,p])],colour,thickness})
  laidEaves(s,l,r,fall,colour)
  laidEaves(s,q,p,fall,colour)
  ridgeCap(s,shift*depth/4,top,-depth/2,w-inset/2,fall,colour)
  stackBearing(s,shift*depth/4,top,-depth/2,w-inset/2,depth,fall)
  if(site.eavesTrim!==false)for(const f of [front,rear])eavesBoards(f,depth,eaves,rise,cover,wall,[f])
  return {model,front,rear,ridgeEnd:k=>at(k,depth/2)[0]}
}

// Survey points run from left to right as seen from the pavement.
// A frame can be supplied when several wings share a surveyed datum.
export function streetRange(site,s=run(...site.from,...site.to),buildRoof){
  const {depth,eaves,wall,roof,gableWall=wall,
    frontDepth=facingDepth,rearDepth=facingDepth,endDepth,endIds,workroom}=site
  const {rise,rakeRun,cover,cornice,extendRight=0}=roof,hip=roof.kind==='hipped'
  const base=site.base??(cornice?-1.3:-1.42),gableEnds=cornice?sides:site.gableEnds??[]
  const end=k=>gableEnds.includes(k)?endDepth?.[k]??facingDepth:0
  const left=end(-1),right=end(1),width=s.w-left-right,span=depth-frontDepth-rearDepth
  if(!(Number.isFinite(width+span+eaves+base)&&frontDepth>0&&rearDepth>0&&width>0&&span>0&&
    left>=0&&right>=0&&gableEnds.length===Number(left>0)+Number(right>0)))
    throw Error(site.id+': check facing depths and exposed ends')
  const model=building(s,{...site,width:s.w,...(cornice&&{base})})
  const soffit=workroom?.upstairs?eaves-.24:workroom?workroom.level-s.datum+workroom.ceiling:base
  // A mill with exposed trusses carries its ceiling on the rafters.
  if(!workroom?.openRoof)s.box((left-right)/2,(eaves+soffit)/2,-frontDepth-span/2,width,eaves-soffit,span,wall)
  if(workroom)s.footprint(0,-depth/2,s.w,depth)
  else s.block(0,-depth/2,s.w,depth)
  if(cornice)s.box(0,eaves-.1,-depth/2,s.w+.32,.22,depth+.32,cornice)
  if(buildRoof)buildRoof(s,{width:s.w,depth,eaves,rise,rakeRun,colour:cover})
  else if(hip&&!rise)s.box(0,eaves+.02,-depth/2,s.w+.26,.12,depth+.26,covering(cover))
  else if(hip){
    // An extension carries the roof alone across a neighbouring range.
    const span=s.w+extendRight,out=cornice?.22:.34
    roofPlanes(s,{wings:[{width:span+out,depth:depth+out,x:extendRight/2,z:-depth/2,y:eaves,
      rise,hip:Math.min(span,depth)/2+(cornice?.11:0)}],thickness:cornice?Math.min(.096,rise*.18):.11,colour:cover})
  }
  else pitch(s,0,eaves,-depth/2,s.w,depth,rise,cover,gableWall,
    sides.filter(k=>!gableEnds.includes(k)),gableEnds,roof.crossings)

  function longWall(id,plane,d){
    plane.cut=facade(plane,s.w,eaves,base,wall,d)
    const f=model.elevation(id,plane,{base})
    f.facing={depth:d,left:0,right:0}
    return f
  }
  const front=longWall('front',cornice?{...s}:s,frontDepth),rear=longWall('rear',face(s,0,-depth,pi),rearDepth)
  const ends={}
  for(const k of gableEnds){
    const plane=face(s,k*s.w/2,-depth/2,k*pi/2)
    // Corniced hips carry continuous brick courses around the corner.
    // Their mitred returns need the full wall, including the arrises.
    const facing=cornice?{depth:end(k),left:0,right:0}:
      {depth:end(k),left:k>0?frontDepth:rearDepth,right:k>0?rearDepth:frontDepth}
    const id=endIds?.[k]??(k<0?'left':'right')+(cornice?'':'-gable')
    returnWall(plane,{width:depth,base,eaves,wall:gableWall,rise:hip?0:rise,rakeRun},facing)
    ends[k]=model.elevation(id,plane,{width:depth,base,top:hip?eaves:eaves+rise,wall:gableWall})
    ends[k].facing=facing
  }
  if(!cornice&&site.eavesTrim!==false){
    if(!hip&&!buildRoof)eavesBoards(s,depth,eaves,rise,cover,wall,[front,rear])
    else s.beforeBatch(()=>eavesBoard(s,depth,eaves,front,rear,ends,wall))
  }
  return {model,front,rear,ends,left:ends[-1],right:ends[1]}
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
  passage(s,depth,base,radius,spring,rise,wall)
  s.box(0,(base+eaves)/2,-depth/2,s.w,eaves-base,depth-2*facingDepth,wall)
  b.part('passage',{kind:'passage',x:0,y:(base-.04)/2,width:2*radius,height:base-.04,spring,rise})
  return [s,face(s,0,-depth,pi)].map((f,i)=>b.elevation(i?'court':'street',f,{base,skin:true}))
}
