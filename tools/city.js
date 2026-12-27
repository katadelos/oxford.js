// Offline checks on the finished static scene, before distance culling.
import {Matrix4} from 'three'
import {sceneIndex,touches} from './oxindex.js'
import {spatialIndex} from '../src/core/spatial.js'
import {heightAt} from '../src/landscape/terrain.js'
import {outlines,roads} from '../src/survey/plan.js'
import {grid} from '../src/survey/southRoads.js'
import {path} from '../src/activity/routes.js'

const round=n=>Math.round(n*100)/100
const point=(x,z)=>grid(x,z).map(round)
const cap=n=>Math.min(1,Math.max(0,n))
const inside=(b,x,z,pad=0)=>Math.abs((x-b.x)*b.c-(z-b.z)*b.s)<=b.w+pad&&
  Math.abs((x-b.x)*b.s+(z-b.z)*b.c)<=b.d+pad
const corners=b=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
  [b.x+u*b.w*b.c+v*b.d*b.s,b.z-u*b.w*b.s+v*b.d*b.c])

// An independent footprint strengthens the evidence for a building shell.
// Avoid treating every ornament, thin wall or raised canopy as a building.
export function buildings(scene,roots=new Map()){
  const matrix=new Matrix4()
  const solids=sceneIndex(scene,roots,8,(mesh,batch)=>{
    if(!mesh.isInstancedMesh||!mesh.userData.levels||mesh.userData.plant||
        mesh.userData.field||mesh.geometry.type!=='BoxGeometry')return
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix)
      const m=matrix.premultiply(mesh.matrixWorld).elements
      if(!m.every(Number.isFinite)){batch.invalid++;continue}
      if(Math.abs(m[4])+Math.abs(m[6])>.001)continue
      const x=m[12],z=m[14],h=Math.abs(m[5])
      const w=Math.hypot(m[0],m[2])/2,d=Math.hypot(m[8],m[10])/2
      if(h<.25||Math.min(w,d)<.07||Math.max(w,d)<.35)continue
      const fixed=!!mesh.userData.level,ground=heightAt(x,z)
      const y=m[13]+(fixed?0:ground),base=y-h/2,top=y+h/2
      if(base>ground+4||top<ground-4)continue
      const c=m[0]/(2*w),s=-m[2]/(2*w)
      const a=Math.abs(c*w)+Math.abs(s*d),b=Math.abs(s*w)+Math.abs(c*d)
      const box={x,z,c,s,w,d,base,top,fixed,ground,a,b}
      batch.add(box,x-a,z-b,x+a,z+b)
      if(h<2.6||Math.min(w,d)<1||4*w*d<10||top<ground+1.8||base>ground+2.5)continue
      batch.shells.push(box)
    }
  })
  const model={solids,replace}
  function replace(changes){
    if(changes)solids.replace(changes)
    // An insertion shifts all subsequent outline and shell IDs. Rejoin
    // against the new plan, including shells belonging to other builders.
    const prints=spatialIndex(8),shells=[]
    let invalidPlots=0,invalidBoxes=0
    for(const [id,poly] of outlines.entries()){
      if(!poly.every(([x,z])=>Number.isFinite(x+z))){invalidPlots++;continue}
      if(poly.length!==4)continue
      const [[x,z],[u,v],[X,Z]]=poly
      const a=(x+X)/2,b=(z+Z)/2
      const w=Math.hypot(x-u,z-v),d=Math.hypot(X-u,Z-v)
      prints.add({a,b,id,w,d},a-1,b-1,a+1,b+1)
    }
    for(const batch of solids.batches){
      invalidBoxes+=batch.invalid
      for(const box of batch.shells){
        const {x,z,w,d}=box
        const match=prints.at(x,z)?.find(p=>Math.hypot(x-p.a,z-p.b)<.8&&
          Math.abs(Math.min(p.w,p.d)-2*Math.min(w,d))<1&&Math.abs(Math.max(p.w,p.d)-2*Math.max(w,d))<1)
        if((box.footprint===undefined)!==(match===undefined))box.support=undefined
        box.footprint=match?.id
        box.id=shells.length
        shells.push(box)
      }
    }
    Object.assign(model,{shells,invalidPlots,invalidBoxes})
  }
  replace()
  return model
}

function terrain(flags,routes,elevation,coverage,cache){
  const hits=[]
  coverage.surfaceSamples=0
  coverage.invalidSamples=0
  // Compare both flanks with the middle. A constant gradient cancels out.
  function test(x,z,X,Z,U,V,span,source,index,a=elevation(X,Z),b=elevation(x,z),c=elevation(U,V)){
    if(!Number.isFinite(a+b+c)){coverage.invalidSamples++;return}
    coverage.surfaceSamples++
    const residual=b-(a+c)/2,slope=Math.max(Math.abs(b-a),Math.abs(c-b))/span
    if(Math.abs(residual)<.23||slope<.12)return
    const raw=heightAt(x,z)-(heightAt(X,Z)+heightAt(U,V))/2
    const reversal=(a-b)*(c-b)>0
    const surface=Math.abs(residual-raw)>.3
    // A cross section through a raised deck can land outside both rails.
    // Retain this for review but prioritise actual longitudinal steps.
    const penalty=surface&&source==='Crossfall'?32:surface&&source==='Pavement'?15:0
    const score=55*cap(Math.abs(residual)/1.5)+30*cap(slope/.65)+
      15*cap(Math.min(Math.abs(a-b),Math.abs(c-b))/1.2)-penalty
    hits.push({x,z,source,index,score,reason:!reversal?'Grade break':residual<0?'Dip':'Hump',
      surface,span:round(span),from:point(X,Z),to:point(U,V),
      deviation:round(residual),groundDeviation:round(raw),grade:round(slope),levels:[a,b,c].map(round)})
  }
  // All three spans share one half-metre lattice. Sample each point once
  // and keep the original centre/span order for ties in the site ranking.
  function along(route,spans,source,index){
    if(route.length<2)return
    const points=[]
    const end=source==='Walk'?Math.ceil(2*route.length)-1:Math.floor(2*route.length)
    for(let i=0;i<=end;i++){
      const t=i/2
      const {x,z}=route.at(t)
      points.push({x,z,h:elevation(x,z)})
    }
    for(let i=2;i<points.length-2;i++){
      const p=points[i]
      for(const span of spans){
        const a=points[i-2*span],b=points[i+2*span]
        if(a&&b)test(p.x,p.z,a.x,a.z,b.x,b.z,span,source,index,a.h,p.h,b.h)
      }
    }
  }
  // A replacement is admitted only if all walking decisions survive.
  // A different walking surface or route graph starts a new survey.
  if(cache?.hits){
    coverage.surfaceSamples=cache.surfaceSamples
    coverage.invalidSamples=cache.invalidSamples
    return cache.hits
  }
  for(const [index,[line,width,,sections]] of roads.entries()){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[X,Z]=line[i],len=Math.hypot(X-x,Z-z)
      if(len<.01)continue
      const dx=(X-x)/len,dz=(Z-z)/len
      for(let t=0;t<len;t+=.5){
        const a=x+t*dx,b=z+t*dz
        const w=sections?sections[i-1].width+(sections[i].width-sections[i-1].width)*t/len:width
        const r=Math.min(5,w*.42)
        if(r>=1)test(a,b,a+r*dz,b-r*dx,a-r*dz,b+r*dx,r,'Crossfall',index)
      }
    }
    along(path(line),[1,3,6],'Street',index)
  }
  for(const [i,f] of flags.entries()){
    for(const span of [1,3])test(f.x,f.z,f.x-span*f.c,f.z+span*f.s,
      f.x+span*f.c,f.z-span*f.s,span,'Pavement',i)
  }
  for(const [i,route] of [...routes].entries())along(route,[1],'Walk',i)
  if(cache)Object.assign(cache,{hits,surfaceSamples:coverage.surfaceSamples,invalidSamples:coverage.invalidSamples})
  return hits
}

// Measure exposed wall bottoms. Foundations extending below ground are
// normal, so assess burial by the rise relative to the rest of the shell.
function grounding({shells,solids},coverage,dirty){
  const hits=[]
  coverage.perimeterSamples=0
  for(const b of shells){
    if(!b.fixed)continue
    if(!b.support||touches(dirty,b.x-b.a,b.z-b.b,b.x+b.a,b.z+b.b,1))b.support=perimeter(b,solids)
    coverage.perimeterSamples+=b.support.count
    for(const hit of b.support.hits)hits.push({...hit,shell:b.id})
  }
  return hits
}

function perimeter(b,solids){
  const hits=[]
  let count=0
  const poly=corners(b),samples=[]
  for(let i=0;i<4;i++){
    const [x,z]=poly[i],[X,Z]=poly[(i+1)%4],length=Math.hypot(X-x,Z-z)
    const n=Math.ceil(length/.5),dx=(X-x)/length,dz=(Z-z)/length
    for(let j=0;j<n;j++){
      const u=x+dx*(j+.5)*length/n,v=z+dz*(j+.5)*length/n
      const h=heightAt(u,v)
      count++
      let supported=false,hidden=false
      for(const s of solids.at(u,v)??[]){
        if(s===b)continue
        const offset=s.fixed?0:h-s.ground
        if(s.top+offset>=b.base-.06&&s.base+offset<=h+.1&&inside(s,u,v,.08))supported=true
        if(s.top+offset>h+1.5&&s.base+offset<h+.3&&inside(s,u+dz*.2,v-dx*.2))hidden=true
      }
      if(!hidden)samples.push({x:u,z:v,h,gap:supported?0:b.base-h,length:length/n})
    }
  }
  if(samples.length<4)return {count,hits}
  const levels=samples.map(p=>p.h).sort((a,b)=>a-b)
  const median=levels[Math.floor(levels.length/2)]
  for(const floating of [true,false]){
    let worst,peak=0,extent=0
    for(const p of samples){
      const value=floating?p.gap:p.h-median
      if(value<(floating ? .15 : .8))continue
      extent+=p.length
      if(value>peak){peak=value;worst=p}
    }
    if(extent<.9)continue
    const score=60*cap(peak/(floating?1.25:2.8))+25*cap(extent/9)+
      (b.footprint!==undefined?15:6)
    hits.push({score,reason:floating?'Unsupported base':'High ground against wall',
      x:worst.x,z:worst.z,metres:round(peak),affected:round(extent),
      ground:round(worst.h),base:round(b.base),median:round(median)})
  }
  return {count,hits}
}

// Clip one oriented plan rectangle against the four half planes of the other.
function overlap(a,b){
  let poly=corners(a),depth=Infinity
  for(const box of [a,b]){
    const other=box===a?b:a
    for(const [u,v,r] of [[box.c,-box.s,box.w],[box.s,box.c,box.d]]){
      const extent=other.w*Math.abs(u*other.c-v*other.s)+other.d*Math.abs(u*other.s+v*other.c)
      const gap=Math.abs((other.x-box.x)*u+(other.z-box.z)*v)
      depth=Math.min(depth,r+extent-gap)
      if(depth<.35)return
      if(box===a)continue
      for(const sign of [-1,1]){
        const next=[]
        for(let i=0;i<poly.length;i++){
          const [x,z]=poly[i],[X,Z]=poly[(i+1)%poly.length]
          const p=sign*((x-b.x)*u+(z-b.z)*v)-r,q=sign*((X-b.x)*u+(Z-b.z)*v)-r
          if(p<=0)next.push([x,z])
          if((p<=0)!==(q<=0))next.push([x+(X-x)*p/(p-q),z+(Z-z)*p/(p-q)])
        }
        poly=next
      }
    }
  }
  let area=0,x=0,z=0
  for(let i=0;i<poly.length;i++){
    const [u,v]=poly[i],[U,V]=poly[(i+1)%poly.length]
    area+=u*V-v*U
    x+=u;z+=v
  }
  area=Math.abs(area)/2
  if(area<2)return
  return {area,depth,x:x/poly.length,z:z/poly.length,poly}
}

function intersections({shells,solids}){
  const hits=[]
  for(const a of shells){
    const seen=new Set()
    for(let x=a.x-a.a;x<=a.x+a.a+8;x+=8)for(let z=a.z-a.b;z<=a.z+a.b+8;z+=8){
      for(const b of solids.at(x,z)??[]){
        if(!(b.id<a.id)||seen.has(b))continue
        seen.add(b)
        if(Math.abs(a.x-b.x)>a.a+b.a||Math.abs(a.z-b.z)>a.b+b.b)continue
        const hit=overlap(a,b)
        if(!hit)continue
        const {area,depth,x,z,poly}=hit
        const ground=heightAt(x,z)
        const offset=box=>box.fixed?0:ground-box.ground
        const height=Math.min(a.top+offset(a),b.top+offset(b))-Math.max(ground,a.base+offset(a),b.base+offset(b))
        if(height<1.5)continue
        const small=4*Math.min(a.w*a.d,b.w*b.d),large=4*Math.max(a.w*a.d,b.w*b.d)
        const fraction=area/small,duplicate=area/large>.94
        const contained=fraction>.95&&!duplicate
        const traced=a.footprint!==undefined&&b.footprint!==undefined&&a.footprint!==b.footprint
        // Nested cores, corner towers and perpendicular returns commonly
        // share volume by design. Keep them reviewable at lower priority.
        const perpendicular=Math.abs(a.c*b.c+a.s*b.s)<.04
        const sharedDatum=Math.abs(a.base-b.base)<.05
        const score=30*cap(area/100)+20*cap(depth/6)+20*cap(fraction/.8)+15*cap(height/8)+
          (traced?15:5)-(duplicate?0:contained?25:perpendicular?12:sharedDatum?10:0)
        hits.push({x,z,score,reason:duplicate?'Near duplicate':contained?'Nested volumes':'Overlapping shells',
          sharedDatum,shells:[a.id,b.id],area:round(area),height:round(height),depth:round(depth),
          fraction:round(fraction),polygon:poly.map(p=>point(...p))})
      }
    }
  }
  return hits
}

export function scanCity(model,flags,routes,places,elevation,terrainCache,dirty=[]){
  const {shells}=model
  const coverage={invalidBoxes:model.invalidBoxes,invalidPlots:model.invalidPlots,streets:roads.length,flags:flags.length,routes:routes.size,footprints:outlines.length,
    shells:shells.length,rigid:shells.filter(b=>b.fixed).length,matched:shells.filter(b=>b.footprint!==undefined).length}
  const findings={}
  for(const [name,hits] of Object.entries({
    terrain:terrain(flags,routes,elevation,coverage,terrainCache),
    grounding:grounding(model,coverage,dirty),
    intersections:intersections(model)
  })){
    const sites=[],index=spatialIndex(12)
    for(const hit of hits.sort((a,b)=>b.score-a.score)){
      const {x,z,score,...details}=hit
      const radius=name==='terrain'?12:6
      const previous=index.at(x,z)?.find(p=>Math.hypot(p.x-x,p.z-z)<radius)
      if(previous){
        previous.site.hits++
        continue
      }
      let near,distance=Infinity
      for(const [label,u,v] of places){
        const d=Math.hypot(u-x,v-z)
        if(d<distance){near=label;distance=d}
      }
      const site={score:Math.max(1,Math.round(score)),near,distance:round(distance),at:point(x,z),hits:1,...details}
      index.add({x,z,site},x-radius,z-radius,x+radius,z+radius)
      sites.push(site)
    }
    findings[name]=sites
  }
  return {coverage,findings,shells:shells.map(b=>({footprint:b.footprint,polygon:corners(b).map(p=>point(...p)),
    fixed:b.fixed,base:round(b.base),top:round(b.top)}))}
}
