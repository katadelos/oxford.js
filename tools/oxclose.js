// A single frontage can cover twenty houses. Frame a few actual joints in
// metres at their recorded positions, independently of the width of the row.
const entries=new Set(['entrance','passage','door','gate','portal','porch','arch'])
const projections=new Set(['awning','oriel','bay','porch','canopy','balcony','bracket','hood'])
const mm=x=>Math.round(x*1000)

function measured(face){
  const list=[]
  function add(p,opening){
    const x=p.x??0,w=p.width,h=p.height??p.top-p.bottom
    const y=p.y??(p.bottom??p.sill)+h/2
    if(!(w>0&&h>0&&Number.isFinite(x+y+w+h)))return
    // A through passage is often recorded at mid-depth. Inspect its mouth.
    const z=p.kind==='passage'||p.kind==='arch'?0:p.z??0
    const key=[p.kind,mm(w),mm(h),p.lights,p.rows,p.leaf,p.fanlight].join('/')
    list.push({face,p,opening,x,y,z,w,h,key,b:y-h/2,t:y+h/2})
  }
  for(const p of face.openings??[])add(p,true)
  for(const p of face.parts)add(p,false)
  return list
}
const centre=(a,b)=>Math.abs(a.station??a.x)-Math.abs(b.station??b.x)
const low=(a,b)=>a.b-b.b||centre(a,b)

// A long stretch without an attributed opening may be intentional, or have
// bespoke geometry. Report its station, never classify it as a missing door.
function unmarked(face,items){
  let left=-face.width/2,span=0,start
  const at=x=>{
    if(x-left>span){span=x-left;start=left}
  }
  for(const m of items.filter(m=>m.b+m.face.datum-face.datum<2.2&&m.t+m.face.datum-face.datum>.5&&m.p.kind!=='house')
    .sort((a,b)=>a.station-a.span/2-(b.station-b.span/2))){
    at(Math.min(face.width/2,m.station-m.span/2))
    left=Math.max(left,m.station+m.span/2)
  }
  at(face.width/2)
  if(span>=3)return [mm(start)/1000,mm(start+span)/1000]
}

export function closeStudy(model,face,request){
  // A recessed shop or porch can be a separate child elevation. Keep the
  // child's own basis. An explicit --elevation never jumps to a side street.
  const [a0,b0]=face.origin
  // The arch at Manchester and the street range above it occupy one plane
  // but have independent names. Include a coincident survey frame by default.
  const roots=[face]
  if(!request.elevation)for(const f of model.elevations){
    if(f!==face&&Math.hypot(f.origin[0]-a0,f.origin[1]-b0)<.01&&Math.cos(f.yaw-face.yaw)>.99999)roots.push(f)
  }
  const faces=[...roots,...model.elevations.filter(f=>!roots.includes(f)&&roots.some(r=>f.id.startsWith(r.id+'-')))]
  const items=faces.flatMap(measured)
  if(model.elevations.length&&(face===model.elevations[0]||request.part&&model.parts.some(p=>p.id===request.part)))
    items.push(...measured(model))
  const chosen=request.part&&items.find(m=>m.p.id===request.part&&
    (m.face===face||m.face===model))
  if(request.part&&!chosen)throw Error('Need measured bounds for '+request.part+' on '+face.id)
  // On a terrace every bay light can have local x=0. Project the parts to
  // stations along the parent so a whole row of such lights can be compared.
  const repeats=new Map()
  for(const m of items){
    const [x,z]=m.face.origin,k=Math.cos(m.face.yaw-face.yaw)
    m.station=(x-a0)*Math.cos(face.yaw)-(z-b0)*Math.sin(face.yaw)+m.x*k+m.z*Math.sin(m.face.yaw-face.yaw)
    m.span=m.w*Math.abs(k)
    repeats.set(m.key,(repeats.get(m.key)??0)+1)
  }
  const nearest=items.filter(m=>m.opening).sort(low)
  const shops=items.filter(m=>m.p.kind==='shopfront').sort(centre)
  let entry=items.filter(m=>entries.has(m.p.kind)).sort((a,b)=>
    Number(b.p.kind==='entrance')-Number(a.p.kind==='entrance')||centre(a,b))[0]
  if(!entry&&!request.elevation)entry=model.elevations
    .filter(f=>/^(left|right)(-gable)?$/.test(f.id)).flatMap(measured)
    .filter(m=>m.p.kind==='entrance').sort(low)[0]
  const other=items.filter(m=>m.p.kind!=='house').sort(low)[0]
  const assembly=chosen||entry||shops[0]||nearest[0]||other
  // Pick an exception to the regular rhythm for the window view. The
  // lowest opening remains available for the hand-scale detail.
  const window=chosen||nearest.slice().sort((a,b)=>repeats.get(a.key)-repeats.get(b.key)||low(a,b))[0]
  const projection=chosen||items.filter(m=>projections.has(m.p.kind)||m.p.projection>0)
    .sort((a,b)=>(b.p.projection??0)-(a.p.projection??0)||centre(a,b))[0]
  const joint=chosen||entry||nearest[0]||projection||shops[0]||other
  const wall={face,x:0,y:Math.min(1.5,face.top*.6),z:0,w:face.width,h:face.top,b:0,t:face.top}
  const shots={}
  // Offset towards the light so the cheek remains visible inside the cut.
  function look(name,m,label,x,y,z,distance,offset,drop,fov){
    const target={elevation:m.face.id,part:m.p?.id,label}
    shots[name]={face:m.face,target,x,y,z,distance,offset,drop,fov}
  }
  const a=chosen||(assembly?.face===face?assembly:wall)
  look('approach',a,'On foot',a.x,Math.min(a.t,2.1),0,3.5,(a.x<0?1:-1)*Math.min(4,face.width*.52),0,58)
  const m=assembly||wall
  const title=m.opening?'Opening':m.p?.kind==='shopfront'?'Display':
    entries.has(m.p?.kind)?'Entrance':m.p?'Assembly':'Lower wall'
  look('assembly',m,title,m.x,m.y,m.z,Math.min(5.6,Math.max(1.5,m.h*1.12)),.48,.13,58)
  const r=window||shops[0]||projection||other||wall
  const side=r.x<0?-1:1
  const edge=(r.p?.frontWidth??r.w)/2-Math.min(.22,r.w*.23)
  look('reveal',r,r.opening?'Sill and jamb':r.p?'Return':'Wall end',
    r.x+side*edge,r.opening?r.b+.24:r.y,r.z+(r.p?.projection??0),1.09,-side*.89,-.24,51)
  const u=projection||window||entry||other||wall
  const outer=u.x>0?1:-1,lip=u.p?.projection??0
  // Look along the lower edge of an awning or balcony. A ground-floor bay
  // stands on its base, so look up at its cornice rather than under the floor.
  const underside=lip>0&&u.b>1.65
  const width=u.p?.frontWidth??u.w
  look('underside',u,underside?'Underside':u.p?'Head':'Eaves',
    u.x+(u.p?outer*Math.max(0,width/2-.35):0),underside?u.b:u.t-.05,u.z+lip*.72,
    1.09,outer*.84,1.18,51)
  const j=joint||wall
  const jamb=j.x>0?1:-1
  const fan=j.p?.fanHeight>0
  const head=j.opening||j.p?.kind==='passage'||j.p?.kind==='arch'
  const y=fan?j.t-j.p.fanHeight:head?j.p.spring??j.t-(j.p.rise||.07):Math.min(j.t-.07,j.b+1.1)
  const edgeX=(j.p?.frontWidth??j.w)/2-.075
  if(j.p?.kind==='entrance'&&j.p.leafHeight&&!j.p.hardware){
    // The lock rail on a stock leaf is just below half height. Paired
    // leaves meet at the centre, a right-hand hinge reverses the lock.
    const hand=j.p.hinged==='right'?-1:1
    look('joint',j,j.p.paired?'Meeting stiles':'Lock and jamb',
      j.x+(j.p.paired?0:hand*j.w*.39),j.b+j.p.leafHeight*.46,j.z+.043,.46,-hand*.20,-.085,48)
  }else look('joint',j,fan?'Transom':head?'Head joint':j.p?'Edge joint':'Arris',
    j.x+jamb*Math.max(0,edgeX),y,j.z+(j.p?.projection??0),.46,-jamb*.20,.085,48)

  function scope(tiles){
    const targeted=tiles.filter(t=>t.name!=='approach').map(t=>t.camera?.targetPart).filter(Boolean)
    const sampled=new Set(targeted.filter(t=>t.part).map(t=>t.elevation+'/'+t.part))
    const unframed=items.filter(m=>!sampled.has(m.face.id+'/'+m.p.id))
    const repeated=items.slice().sort((a,b)=>repeats.get(b.key)-repeats.get(a.key))[0]
    return {
      face:face.id,focused:[...sampled],otherMeasured:unframed.length,
      ...(!items.length&&{basis:'Face bounds only'}),
      stockOpenings:nearest.filter(m=>m.p.leaf).length,
      ...(repeated&&repeats.get(repeated.key)>1&&{sameDimensions:{example:repeated.face.id+'/'+repeated.p.id,count:repeats.get(repeated.key)}}),
      unlabelledGroundSpan_m:unmarked(face,items)
    }
  }
  return {shots,scope}
}
