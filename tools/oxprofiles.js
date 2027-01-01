// Workshop-only contour checks before triangulation. A malformed hole can
// otherwise disappear silently or leave glass visible through a spandrel.
import * as T from 'three'
export {rows,surface} from './oxformcache.js'
import {world,angle} from '/src/survey/southRoads.js'
import {belongsTo} from './oxbuildingcost.js'
import {errors,mark,owner} from './oxowners.js'

// Record the construction commands only while an isolated component is
// being emitted. Keep the original metres rather than mesh approximations.
let active
export function capture(build){
  active=[]
  try{return {...build(),construction:active}}
  finally{active=null}
}
export function curve(f,role,points,closed=false){
  if(active)active.push({role,closed,points:points.map(([u,h,v])=>{
    const [x,z]=f.survey(u,v)
    return [x,h+f.datum,z]
  })})
}
export function radial(f,x,z,profile){
  if(active)curve(f,'radius',profile.map(([y,r])=>[x+r,y,z]))
}
export function rings(f,rows,closed){
  if(active)for(const row of rows)curve(f,'ring',row,closed)
}

// A pen has its own transform even when its vertices join a larger batch.
// Record the closed paths before triangulation destroys the hole boundaries.
const pens=new WeakMap(),outlines=new WeakMap()
export function pen(quad,vertices,pose){
  pens.set(quad,{vertices,pose})
  return quad
}
function record(quad,z,points,role){
  const pen=pens.get(quad)
  if(!pen)return
  const {vertices,pose}=pen
  if(!outlines.has(vertices))outlines.set(vertices,[])
  outlines.get(vertices).push({pose,z,points,role})
}
export function finish(mesh,vertices){
  if(outlines.has(vertices))outlines.set(mesh,outlines.get(vertices))
}

const cross=([x,y],[u,v],[a,b])=>(u-x)*(b-y)-(v-y)*(a-x)
function intersects(a,b,c,d){
  for(let i=0;i<2;i++)if(Math.max(a[i],b[i])<Math.min(c[i],d[i])||
    Math.max(c[i],d[i])<Math.min(a[i],b[i]))return false
  return cross(a,b,c)*cross(a,b,d)<=0&&cross(c,d,a)*cross(c,d,b)<=0
}
function distance([x,y],[u,v],[a,b]){
  const dx=a-u,dy=b-v
  const t=Math.min(1,Math.max(0,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy)))
  return Math.hypot(x-u-t*dx,y-v-t*dy)
}
function inside(path,[x,y]){
  let hit=false
  for(let i=0;i<path.length;i++){
    const [a,b]=path[i],[c,d]=path[(i+1)%path.length]
    if((b>y)!==(d>y)&&x<a+(c-a)*(y-b)/(d-b))hit=!hit
  }
  return hit
}
function loop(path){
  let area=0
  const edges=path.map((p,i)=>[p,path[(i+1)%path.length]])
  for(const [i,[a,b]] of edges.entries()){
    if(!Number.isFinite(a[0]+a[1]))throw Error('Invalid stone trace vertex '+i)
    if(a[0]===b[0]&&a[1]===b[1])throw Error('Zero-length stone trace edge '+i)
    area+=a[0]*b[1]-a[1]*b[0]
    for(let j=0;j<i-1;j++)if((j||i<edges.length-1)&&intersects(a,b,...edges[j]))
      throw Error('Stone trace crosses itself at edges '+j+' and '+i+' of '+path.length+' near '+a.map(v=>v.toFixed(3)).join(', '))
  }
  if(Math.abs(area)<1e-10)throw Error('Stone trace has no area')
  return {area,edges}
}
export function checkFace(outline,holes,quad,z){
  const loops=[outline,...holes].map(loop)
  for(let i=1;i<loops.length;i++){
    const hole=holes[i-1]
    if(!inside(outline,hole[0]))throw Error('Stone cut '+i+' starts outside its panel')
    for(let j=0;j<i;j++){
      if(j&&(inside(hole,holes[j-1][0])||inside(holes[j-1],hole[0])))throw Error('Nested stone cuts')
      const other=j?'cut '+j:'the panel edge'
      let gap=Infinity
      for(const [a,b] of loops[i].edges)for(const [p,q] of loops[j].edges){
        if(intersects(a,b,p,q))throw Error('Stone cut '+i+' meets '+other)
        // Each vertex starts an edge, so the two directed distances cover
        // both ends of every segment over the closed loops.
        gap=Math.min(gap,distance(a,p,q),distance(p,a,b))
      }
      // Highlight slivers in a measured stone panel without changing the
      // cut or treating a deliberately fine line as a construction error.
      if(gap<.005){
        const issue={kind:'tracery',severity:'warning',gapMm:+(1000*gap).toFixed(2)}
        issue.reason='Only '+issue.gapMm+' mm of stone between cut '+i+' and '+other
        mark(issue)
        errors.push({...issue,owner:owner(issue)})
      }
    }
  }
  record(quad,z,outline,holes.length?'front':'panel')
  for(const hole of holes)record(quad,z,hole,'cut')
}
export function checkBevel(front,back,z,depth,quad){
  if(front.length!==back.length)throw Error('Stone bevel contours have different vertex counts')
  if(z===depth&&front.some(([x,y],i)=>x===back[i][0]&&y===back[i][1]))
    throw Error('Zero-length return in stone bevel')
  if(loop(front).area*loop(back).area<=0)throw Error('Stone bevel reverses its winding')
  // A shifted start point can twist two valid contours through each other.
  loop(front.map(([x,y],i)=>[(x+back[i][0])/2,(y+back[i][1])/2]))
  record(quad,z,front,'step')
  record(quad,depth,back,'step')
}

// Inspect finished, unlit triangles. The survey cut's depth is a placement
// flag, not the position of the sash. Undo the survey rotation and apply
// the measured joinery offsets used in daylight.js before taking sections.
const mm=m=>Math.round(m*1000)
export function measure(unit,face,aperture,backing){
  const detail=unit.detail,{x,y,height}=aperture
  const [a,b]=world(...face.origin)
  const local=new T.Matrix4().makeRotationY(face.yaw-angle).setPosition(a,face.datum,b)
  local.multiply(new T.Matrix4().makeTranslation(x,y,0)).invert()
  const depths=new Set(),facets=[],steps=new Map(),paths=[]
  const cut=aperture.fanHeight?height/2-aperture.fanHeight*.48:
    detail.assembly?0:height*.14
  let front=-Infinity,rear=Infinity,stone=Infinity
  unit.root.traverse(mesh=>{
    if(!mesh.isMesh)return
    const g=mesh.geometry,{position,sectionOffset,color}=g.attributes
    const count=g.index?.count??position.count
    for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      const pose=new T.Matrix4()
      if(mesh.isInstancedMesh)mesh.getMatrixAt(i,pose)
      const scale=new T.Vector3().setFromMatrixScale(pose)
      pose.premultiply(mesh.matrixWorld).premultiply(local)
      for(const line of outlines.get(mesh)??[]){
        const matrix=pose.clone().multiply(line.pose)
        const pts=line.points.map(([u,v])=>new T.Vector3(u,v,line.z).applyMatrix4(matrix))
        const round=n=>+n.toFixed(6)
        paths.push({role:line.role,z:round(pts[0].z),points:pts.map(p=>[round(p.x),round(p.y)])})
      }
      const pts=[]
      for(let j=0;j<position.count;j++){
        const p=new T.Vector3().fromBufferAttribute(position,j)
        if(sectionOffset){
          p.x+=sectionOffset.getX(j)*(1/scale.x-1/1.2)
          p.y+=sectionOffset.getY(j)*(1/scale.y-1/1.8)
        }
        p.applyMatrix4(pose)
        if(!Number.isFinite(p.x+p.y+p.z))throw Error('Non-finite vertex on '+detail.part)
        pts.push(p)
      }
      // A fanlight uses a fixed inset box above the moving leaf. Its two
      // faces bound one pane, unlike the two sliding sheets of a sash.
      const inset=aperture.fanlight&&g.type==='BoxGeometry'&&
        pose.elements[13]>height/2-aperture.fanHeight&&Math.abs(scale.x-aperture.width)<.001
      const index=j=>g.index?g.index.getX(j):j
      for(let j=0;j<count;j+=3){
        const points=[pts[index(j)],pts[index(j+1)],pts[index(j+2)]]
        const selected=belongsTo(mesh,i,j,detail)
        const paint=mesh.material.defines
        const kind=!selected?'wall':g.type==='WindowGlass'||paint?.LEADED_GLASS||paint?.SHOP_PLATE||paint?.BOND===-.25||inset?'glass':mesh.userData.relief?'stone':
          g.type==='Doorcase'||g.type==='WindowFrame'?'frame':'solid'
        if(selected)for(const p of points){
          front=Math.max(front,p.z)
          rear=Math.min(rear,p.z)
          if(kind==='glass')depths.add(mm(inset?-pose.elements[14]:-p.z))
          if(kind==='stone')stone=Math.min(stone,p.z)
        }
        const section=slice(points,cut)
        // Find a shared bevel edge spanning the cut. Ignore the diagonal
        // through each quad, which would invent an extra step in the section.
        if(kind==='stone')for(const [n,p] of points.entries()){
          const q=points[(n+1)%3]
          if((p.y>cut)===(q.y>cut)||Math.abs(p.z-q.z)>1e-6)continue
          const hit=p.clone().lerp(q,(cut-p.y)/(q.y-p.y))
          const depth=mm(-p.z)
          if(!steps.has(depth))steps.set(depth,[])
          steps.get(depth).push(hit)
        }
        facets.push({kind,points,section,tint:color?.getX(index(j))})
      }
    }
  })
  const glassMm=[...depths].sort((a,b)=>a-b)
  if(!Number.isFinite(front+rear))throw Error('No measurable geometry for '+detail.part)
  detail.depth={frontMm:mm(front),rearMm:mm(-rear),glassMm}
  if(Number.isFinite(stone))detail.depth.stoneMm=mm(-stone)
  if(steps.size)detail.depth.stepsMm=[...steps.keys()].sort((a,b)=>a-b)
  if(backing){
    detail.depth.backingMm=mm(backing)
    if(rear< -backing-.001)unit.issues.push({part:detail.part,reason:'Component enters the solid backing'})
  }
  if((aperture.lights&&!aperture.blind||aperture.fanlight)&&!depths.size)
    unit.issues.push({part:detail.part,reason:'No glass in aperture'})
  const construction=unit.construction.map(({points,...line})=>({...line,points:points.map(([a,y,b])=>{
    const [x,z]=world(a,b)
    return new T.Vector3(x,y,z).applyMatrix4(local).toArray().map(v=>+v.toFixed(6))
  })}))
  unit.drawing={facets,cut,steps,paths,construction}
}

// Plan cut across the upper sash or fanlight. The section uses the same
// horizontal and depth scale, with the pavement at the foot of the image.
function slice(points,cut,axis='y'){
  const out=[]
  for(let i=0;i<3;i++){
    const a=points[i],b=points[(i+1)%3]
    if((a[axis]>cut)!==(b[axis]>cut))out.push(a.clone().lerp(b,(cut-a[axis])/(b[axis]-a[axis])))
  }
  return out
}
const ink={wall:'#b7b5a9',glass:'#5d94ad',stone:'#ac743b',frame:'#294b44',solid:'#80746a'}
// Project the actual face normals. A single stone colour would hide the
// blind trefoil, carved stops and chamfers within the silhouette.
function wash(kind,points,tint){
  if(kind==='glass')return ink.glass
  const [a,b,d]=points
  const n=new T.Triangle(a,b,d).getNormal(new T.Vector3())
  if(n.z<0)n.negate()
  const light=.78*n.z+.35*n.y-.22*n.x
  if(kind==='stone')return 'hsl(32 39% '+(15+37*light+29*(tint??.5))+'%)'
  if(kind==='frame')return 'hsl(162 20% '+(20+25*light)+'%)'
  return 'hsl(31 13% '+(29+38*light)+'%)'
}
export function diagram(unit,view,w,h,{cutX=0,cutY}={}){
  const {facets,cut,steps}=unit.drawing,{width,height,depth,y}=unit.detail
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const c=canvas.getContext('2d'),section=view==='section'
  c.fillStyle='#faf8ef'
  c.fillRect(0,0,w,h)
  const font=Math.max(8,Math.min(16,w/31,h/17))
  c.font=font+'px system-ui'
  c.textAlign='center'
  c.fillStyle='#21342f'
  const vertical=view==='vertical'
  const level=cutY==null?cut:cutY-y
  const label=vertical?'Vertical cut at '+mm(cutX)+' mm from centre':section?'Cut at '+mm(y+level)+' mm above datum':mm(width)+' × '+mm(height)+' mm'
  c.fillText(label,w/2,font*1.55,w*.95)
  const {frontMm,rearMm,backingMm,glassMm}=depth
  const rear=Math.max(rearMm,backingMm??0)
  const scale=vertical?Math.min(.92*w/((frontMm+rear)/1000+.04),(h-5*font)/height):Math.min(w/(width+.64),(h-6*font)/(section?(frontMm+rear)/1000+.14:height+.54))
  const cx=w/2,cy=section?h/2+(rear-frontMm)*scale/2000:h/2
  const X=p=>cx+scale*p.x,Y=p=>cy+scale*(section?p.z:-p.y)
  function line(x,y,u,v){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
  if(vertical){
    const horizontal=p=>cx+scale*(p.z+(rear-frontMm)/2000)
    c.save()
    c.beginPath();c.rect(0,2*font,w,h-5*font);c.clip()
    c.strokeStyle='#bbb8ae'
    c.setLineDash([4,4])
    const wall=horizontal({z:0})
    line(wall,0,wall,h)
    c.setLineDash([])
    c.lineCap='round'
    for(const {points,kind} of facets){
      const [a,b]=slice(points,cutX,'x')
      if(!a)continue
      c.strokeStyle=ink[kind]
      c.lineWidth=kind==='glass'?2.4:1.5
      line(horizontal(a),Y(a),horizontal(b),Y(b))
    }
    c.restore()
  }else if(section){
    c.save()
    const top=cy-rear*scale/1000
    c.beginPath();c.rect(w*.035,Math.max(font*2,top-3),w*.93,h-4.5*font);c.clip()
    c.strokeStyle='#bbb8ae'
    c.setLineDash([4,4])
    line(0,cy,w,cy)
    c.setLineDash([])
    c.lineCap='round'
    for(const {kind,points,section:edges} of facets){
      const [a,b]=level===cut?edges:slice(points,level)
      if(!a)continue
      c.strokeStyle=ink[kind]
      c.lineWidth=kind==='glass'?2.4:1.5
      line(X(a),Y(a),X(b),Y(b))
    }
    c.restore()
    // Fit leaders into the spare space above and below the section.
    // Coordinates remain metric even on a tightly cropped sheet.
    function mark(text,x,y,tx,ty){
      c.strokeStyle='#877862'
      c.lineWidth=.8
      line(x,y,tx,ty+(ty>y?-font:font*.25))
      c.fillStyle='#445649'
      c.fillRect(x-1.6,y-1.6,3.2,3.2)
      c.fillText(text,tx,ty)
    }
    if(backingMm&&top>4.1*font)mark('Backing '+backingMm,cx,cy-backingMm*scale/1000,cx,top-1.1*font)
    if(level===cut&&steps.size>1&&steps.size*font*2.7<w&&w>190&&cy<h-6*font){
      // Read from the outside face to the rebate. Prefer the left jamb,
      // then the mullion and the right jamb, keeping leaders in order.
      let last=-Infinity
      for(const [i,z] of depth.stepsMm.entries()){
        const ratio=i/(steps.size-1),xs=steps.get(z).map(X)
        const forward=xs.filter(x=>x>=last-.01)
        const target=w*(.08+.82*ratio*ratio)
        const x=(forward.length?forward:xs).reduce((a,b)=>Math.abs(a-target)<Math.abs(b-target)?a:b)
        mark(z,x,cy-z*scale/1000,w*(.1+.8*ratio),cy+font*3)
        last=x
      }
    }
  }else{
    const visible=facets.filter(f=>f.kind!=='wall').map(({points,kind,tint})=>{
      const [a,b,c]=points
      return {points,colour:wash(kind,points,tint),z:(a.z+b.z+c.z)/3}
    }).sort((a,b)=>a.z-b.z)
    c.lineWidth=.65
    for(const {points:[a,b,d],colour} of visible){
      if(Math.abs((b.x-a.x)*(d.y-a.y)-(d.x-a.x)*(b.y-a.y))<1e-9)continue
      c.fillStyle=c.strokeStyle=colour
      c.beginPath();c.moveTo(X(a),Y(a));c.lineTo(X(b),Y(b));c.lineTo(X(d),Y(d));c.closePath()
      c.fill();c.stroke()
    }
    c.strokeStyle='#d15a3e'
    c.setLineDash([5,4])
    line(w*.06,cy-scale*level,w*.94,cy-scale*level)
  }
  c.setLineDash([])
  c.fillStyle=c.strokeStyle='#21342f'
  const note=glassMm.length?'Glass '+glassMm.map(Math.abs).join(' / ')+(glassMm[0]<0?' mm out':' mm in'):'Projection '+frontMm+' mm'
  c.fillText(note,w*.34,h-font*.9,w*.62)
  const ticks=[1000,500,250,100,50,25,10,5,2,1].find(n=>n*scale<=w*260)??1
  const half=ticks*scale/2000,x=w*.82,v=h-2.2*font
  c.lineWidth=1.2
  line(x-half,v,x+half,v)
  for(const end of [x-half,x+half])line(end,v-2.5,end,v+2.5)
  c.fillText(ticks+' mm',x,h-font*.9,w*.29)
  return canvas.toDataURL().split(',')[1]
}

// Joinery without a stoneTrace still has a useful outline. Project the
// measured frame into a single coverage mask. Following its perimeter
// removes internal diagonals and overlaps at intersections of glazing bars.
// The fixed sampling pitch is independent of the requested preview size.
function silhouette(facets){
  const joinery=facets.some(f=>f.kind==='frame')
  const frames=facets.filter(f=>joinery?f.kind==='frame':f.kind!=='wall')
  if(!frames.length)throw Error('No silhouette for this component')
  const image=document.createElement('canvas'),n=1536
  image.width=image.height=n
  const ctx=image.getContext('2d')
  let extent=0
  for(const f of frames)for(const p of f.points)extent=Math.max(extent,Math.abs(p.x),Math.abs(p.y))
  const s=(n/2-4)/extent
  ctx.setTransform(s,0,0,-s,n/2,n/2)
  ctx.beginPath()
  for(const {points:[a,b,c]} of frames){
    ctx.moveTo(a.x,a.y)
    if((b.x-a.x)*(c.y-a.y)>(c.x-a.x)*(b.y-a.y)){
      ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y)
    }else{
      ctx.lineTo(c.x,c.y);ctx.lineTo(b.x,b.y)
    }
    ctx.closePath()
  }
  ctx.fill()
  const pixels=ctx.getImageData(0,0,n,n).data,edges=new Map()
  const filled=i=>pixels[4*i+3]>=128
  function add(a,b){
    if(!edges.has(a))edges.set(a,[])
    edges.get(a).push(b)
  }
  for(let i=n;i<n*n-n;i++)if(filled(i)){
    if(!filled(i-n))add(i,i+1)
    if(!filled(i+1))add(i+1,i+n+1)
    if(!filled(i+n))add(i+n+1,i+n)
    if(!filled(i-1))add(i+n,i)
  }
  const paths=[]
  for(const start of edges.keys()){
    const loop=[]
    let i=start
    do{
      const next=edges.get(i)
      loop.push([i%n,Math.floor(i/n)])
      if(next.length===1)edges.delete(i)
      i=next.pop()
    }while(i!==start)
    loop.push(loop[0])
    // Drop sub-pixel stair steps, retaining sharp changes of direction.
    const points=[]
    function simplify(left,right){
      const a=loop[left],b=loop[right]
      let gap=1.1,split
      for(let j=left+1;j<right;j++){
        const p=loop[j]
        const d=a===b?Math.hypot(p[0]-a[0],p[1]-a[1]):distance(p,a,b)
        if(d>gap){gap=d;split=j}
      }
      if(split){simplify(left,split);simplify(split,right)}
      else points.push([+((a[0]-n/2)/s).toFixed(6),+((n/2-a[1])/s).toFixed(6)])
    }
    simplify(0,loop.length-1)
    if(points.length>2)paths.push({role:'derived',name:'Frame '+(paths.length+1),z:null,points})
  }
  return paths
}

const styles={
  radius:['Meridian','#b34f29',1.8],rail:['Rail','#164849',1.6],ring:['Section','#87734b',.85],
  step:['Step','#95784b',1],
  rebate:['Rebate','#4375a2',1.1],
  front:['Face','#173d35',1.8],
  cut:['Cut','#b64628',1.7],
  derived:['Derived silhouette','#173d35',1.15]
}
function contours({facets,paths}){
  if(!paths.length)return silhouette(facets)
  const face=paths.find(p=>p.role==='front')
  const unique=new Map()
  for(const {role,z,points} of paths){
    // A bevel and its panel share one line. Keep the authored cut, then
    // the nearest step when a vertical return has coincident projections.
    if(role==='panel'&&face)continue
    const key=JSON.stringify(points),old=unique.get(key)
    if(role==='step'&&old&&old.z>=z)continue
    const type=role==='panel'?'front':role==='step'&&z<face?.z?'rebate':role
    unique.set(key,{role:type,z,points})
  }
  const result=[]
  for(const [role,[label]] of Object.entries(styles)){
    let number=0
    for(const path of unique.values())if(path.role===role)
      result.push({...path,name:label+' '+(++number)})
  }
  return result
}

// The image, transparent overlay and SVG all use the front camera's exact
// centre and span. Keep editable SVG coordinates in aperture metres, y up.
export function traceDrawing(unit,width,height,span,view='path'){
  const detail=unit.detail
  span??=1.34*Math.max(detail.width,width/height*detail.height)
  if(!(Number.isFinite(span)&&span>0))throw Error('The path view requires a positive camera span')
  const reflected=view==='reflected'
  const construction=view!=='path'
  const traces=unit.drawing.construction
  const paths=construction?traces.filter(line=>view!=='radial'||line.role==='radius')
    .map(({role,closed,points},i)=>({role,name:role+' '+(i+1),closed,z:null,spatial:points,
      points:points.map(([x,y,z])=>[x,reflected?z:y])})):
    (unit.drawing.contours??=contours(unit.drawing))
  if(construction){
    let r=0
    for(const path of paths)for(const [x,y] of path.points)r=Math.max(r,Math.abs(x),Math.abs(y)*width/height)
    span=2.45*(r||1)
    if(!paths.length)throw Error('No '+view+' construction curves recorded on '+detail.part)
  }
  if(!paths.length)throw Error('No front contours for '+detail.part)
  const derived=paths[0]?.role==='derived'
  const scale=width/span,style=Math.max(.7,Math.min(2,width/400,height/390))
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  const ctx=canvas.getContext('2d')
  const X=u=>width/2+u*scale,Y=v=>height/2-v*scale
  const xml=['<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'">',
    '<desc>Metres relative to component, '+(reflected?'Z up. ':'Y up. ')+(construction?'Construction curves.':derived?'Derived silhouette.':'Authored stone contours.')+'</desc>',
    '<g fill="none" stroke-linejoin="round" transform="translate('+width/2+' '+height/2+') scale('+scale+' '+(-scale)+')">']
  const shapes=paths.map(({points,name,role,z,closed=true},i)=>{
    const line=new Path2D()
    for(const [u,v] of points)line.lineTo(X(u),Y(v))
    if(closed)line.closePath()
    const [,colour,weight]=styles[role]
    xml.push('<path id="'+role+'-'+i+'" stroke="'+colour+'" stroke-width="'+weight*style/scale+'"'+
      (z===null?'':' data-z="'+z+'"')+' d="M'+points.join(' L')+(closed?' Z':'')+'"><title>'+name+
      (z===null?'':' at '+mm(z)+' mm')+'</title></path>')
    return {line,colour,weight,role,points}
  })
  xml.push('</g></svg>')
  const svg=xml.join('\n')
  ctx.lineJoin='round'
  function draw(overlay){
    for(const {line,colour,weight,role,points} of shapes){
      if(overlay){
        ctx.strokeStyle='#ffffffc0'
        ctx.lineWidth=(weight+1.4)*style
        ctx.stroke(line)
      }
      ctx.strokeStyle=colour
      ctx.lineWidth=weight*style
      ctx.stroke(line)
      if(!overlay&&(role==='front'||role==='cut')){
        ctx.fillStyle='#fffdf7'
        ctx.lineWidth=1.1*style
        for(const [x,y] of points){
          ctx.beginPath()
          ctx.arc(X(x),Y(y),2*style,0,Math.PI*2)
          ctx.fill();ctx.stroke()
        }
      }
    }
  }
  draw(true)
  const overlay=canvas.toDataURL().split(',')[1]
  ctx.fillStyle='#faf8ef'
  ctx.fillRect(0,0,width,height)
  const pitch=scale*(span>5?.25:.1)
  ctx.fillStyle='#e5e4d9'
  for(let i=width/2%pitch;i<width;i+=pitch)ctx.fillRect(i,0,.7,height)
  for(let i=height/2%pitch;i<height;i+=pitch)ctx.fillRect(0,i,width,.7)
  draw(false)
  ctx.font=12*style+'px system-ui'
  ctx.textAlign='center'
  const roles=[...new Set(paths.map(p=>p.role))]
  for(const [i,role] of roles.entries()){
    const [label,colour]=styles[role]
    ctx.fillStyle=colour
    ctx.fillText(label,width*(i+.5)/roles.length,17*style,width/roles.length*.9)
  }
  ctx.fillStyle='#173d35'
  ctx.fillText(construction?paths.length+' curves':mm(detail.width)+' × '+mm(detail.height)+' mm',width*.26,height-10*style,width*.48)
  const bar=[1000,500,250,100,50,25,10].find(n=>n<=span*280)??1
  const dx=bar*scale/2000,x=width*.77,y=height-24*style
  ctx.fillRect(x-dx,y,dx*2,style)
  for(const end of [x-dx,x+dx])ctx.fillRect(end,y-2*style,style,5*style)
  ctx.fillText(bar+' mm',x,height-10*style,width*.4)
  return {png:canvas.toDataURL().split(',')[1],overlay,svg,paths,derived,span}
}
