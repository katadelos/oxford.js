// Development browser only. Keep model IDs alongside the real workshop
// batches without modifying vertex formats, shader keys or production data.
module.exports=function costTrace(path,source){
  let changed=false
  function hook(needle,replacement){
    const next=source.replace(needle,replacement)
    if(next===source)throw Error('Missing cost hook in '+path+': '+needle)
    source=next
    changed=true
  }
  if(path.endsWith('/architecture/building.js')){
    hook('s.describe?.(model)','oxCost.model(s,spec);s.describe?.(model)')
    hook('const bottom=y-height/2,top=y+height/2',m=>m+';oxCost.joints.course(f,face,y,[[z-depth/2,-height/2],[z+depth/2,height/2]])')
    hook('if(face.skin)','oxCost.tag(f,spec.id,id);if(face.skin)')
  }
  if(path.endsWith('/architecture/geometry/junctions.js')){
    hook('const first=spans[0],last=spans.at(-1)',m=>m+';oxCost.joints.course(f,face,y,profile,first,last)')
  }
  if(path.endsWith('/architecture/classical/orders.js')){
    hook('  plinth(f,c,y,r,[[0,', "  oxCost.joints.load(f,'column',0,y,0,plinthRadius(r))\n  plinth(f,c,y,r,[[0,")
  }
  if(path.endsWith('/architecture/ornament/figureRelief.js')){
    hook('const scale=height/1.73',m=>m+";oxCost.joints.load(f,'statue',pose.x,y,pose.z,.125*scale)")
  }
  if(path.endsWith('/core/placement.js')){
    hook('  return {','  return oxCost.child(builder,{')
    hook('  return result','  return oxCost.assembly(frame,result,id,minimum)')
    hook('builder.add(o)}\n  }','builder.add(o)}\n  })')
  }
  if(path.endsWith('/architecture/shopfront.js')){
    hook('const f=offset?face(s,offset,0):s','s=oxCost.part(s,id);const f=offset?face(s,offset,0):s')
  }
  if(path.endsWith('/colleges/balliolWindows.js')){
    hook('function flower(order,f,id,x){',m=>m+'f=oxCost.part(f,id);')
  }
  if(path.endsWith('/colleges/exeterWindows.js')){
    // The stone relief, sill and label stops extend beyond the glazier callback.
    for(const name of ['chamberWindow','stairWindow'])
      hook(new RegExp('export function '+name+'\\(f,id,[^)]*\\)\\{'),m=>m+'f=oxCost.part(f,id);')
  }
  if(path.endsWith('/colleges/meadowDormers.js')){
    hook('function dormerLights(f,id,triple){',m=>m+'f=oxCost.part(f,id);')
  }
  if(path.endsWith('/colleges/meadowLights.js')){
    hook(/export function meadowLight\(f,id,[^)]*\)\{/,m=>m+'f=oxCost.part(f,id);')
  }
  if(path.endsWith('/colleges/cathedralGlass.js')){
    for(const name of ['wheel','latinLight','chapelEast','northLight'])
      hook(new RegExp('export function '+name+'\\(f,id[^)]*\\)\\{'),m=>m+'f=oxCost.part(f,id);')
  }
  if(path.endsWith('/colleges/tomTower.js')){
    hook('function greatLight(f,id,court){',m=>m+'f=oxCost.part(f,id);')
  }
  if(path.endsWith('/colleges/tomQuad.js')){
    hook('function hallLight(f,id,x,tall){',m=>m+'f=oxCost.part(f,id);')
  }
  if(path.endsWith('/colleges/tomStreet.js')){
    hook('function chamber(f,id,x,y,n){',m=>m+'f=oxCost.part(f,id);')
  }
  if(path.endsWith('/colleges/magdalenWindows.js')){
    for(const name of ['gothicWindow','squareLight'])
      hook(new RegExp('export function '+name+'\\(f,id,[^)]*\\)\\{'),m=>m+'f=oxCost.part(f,id);')
  }
  if(path.endsWith('/districts/radcliffe/maryWindows.js')){
    hook(/export function maryWindow\(f,stained,[^)]*\)\{/,m=>m+'f=oxCost.part(f,id);')
  }
  if(path.endsWith('/districts/radcliffe/maryGlass.js')){
    // Painted lights share an atlas mesh. Associate each strip with the
    // actual aperture when measuring a section through the tracery.
    hook('const positions=[],uv=[],colours=[],openings=[]',m=>m+';const panes={vertices:positions,indices:[]};if(!painting)for(const _ of prepareGlass()){}')
    hook('function add(f,outline,x,y,w,h,kind,triplet,depth=.035){',m=>m+"oxCost.slice(panes,f,'painted');")
    hook('return windows','oxCost.merged(windows,panes);return windows')
  }
  if(path.endsWith('/architecture/stoneTrace.js')){
    hook('const points=[outline', 'trace.checkFace(outline,holes,quad,z);const points=[outline')
    hook('function bevel(colour,front,z,back,depth){',m=>m+'trace.checkBevel(front,back,z,depth,quad);')
    source="import * as trace from '/tools/oxprofiles.js';"+source
  }
  if(path.endsWith('/architecture/craft/historicDoor.js')){
    hook('const r=width/2,b=sill', 'f=oxCost.part(f,id);const r=width/2,b=sill')
  }
  if(path.endsWith('/architecture/door.js')){
    hook('const total=height+fanHeight','s=oxCost.part(s,id);const total=height+fanHeight')
  }
  if(path.endsWith('/architecture/bay.js')){
    hook('const f=face(s,x,0)','const f=face(oxCost.part(s,id),x,0)')
  }
  // Shared indexed courses and unindexed gable panels append to one
  // buffer. Remember each contributor's slice before appending geometry.
  if(path.endsWith('/architecture/classical/shaft.js')){
    hook('function strip(a,b,steps,hollow)',m=>"shaftTrace.radial(f,0,0,rows.map(({y,d})=>[y,d]));"+m)
    source="import * as shaftTrace from '/tools/oxprofiles.js';"+source
  }
  if(path.endsWith('/architecture/geometry/surfaces.js')){
    hook('const {rows,tangents}=sweepSections(path,section,',m=>"trace.curve(f,'rail',path,loop);"+m)
    hook('const wrap=Math.abs(angle-tau)',m=>"trace.radial(f,x,z,profile);"+m)
    // Record the full bearing before revolve splits it into creased
    // strips. bed recognises the same rows passing through loft.
    hook('let first=0',m=>'if(wrap)oxCost.joints.bed(f,rings,creases);'+m)
    hook('const surface=patch(f,range),n=rings[0].length',m=>"trace.rings(f,rings,closed);if(closed)oxCost.joints.bed(f,rings);"+m)
    hook('const surface=patch(f,range),breaks=[]',m=>'if(closed&&!loop)oxCost.joints.bed(f,rows);'+m)
    source="import * as trace from '/tools/oxprofiles.js';"+source
  }
  if(path.endsWith('/architecture/nearby.js')){
    hook('    recipe(local)',"    oxCost.joints.pattern(f,placements,local,recipe)")
    hook('collect(distant)',m=>'oxCost.joints.horizon(()=>'+m+')')
    hook('return {...batch,pose:', 'oxCost.slice(batch,f,material);return {...batch,pose:')
    hook('const mesh=finish(batch)', 'const mesh=finish(batch);oxCost.merged(mesh,batch)')
    // Associate the source contours with this particular relief batch,
    // including its local-to-batch transform. No effect on production data.
    hook('return (c,...points)=>{','const quad=(c,...points)=>{')
    hook('if(points.length===4)indices.push(i,i+2,i+3)\n  }',m=>m+';return trace.pen(quad,vertices,pose)')
    hook('const mesh=new T.Mesh(g,finish)',m=>m+';trace.finish(mesh,batch.vertices)')
    source="import * as trace from '/tools/oxprofiles.js';"+source
  }
  if(path.endsWith('/architecture/range.js')){
    hook('function stack(s,x,y,z,n=3,c=shadow){',m=>m+"s=oxCost.stack(s,'stack',x,z);")
  }
  if(path.endsWith('/architecture/roofs/assembly.js')){
    hook('const g=face(f,x,z,yaw),spacing=',"const g=oxCost.stack(face(f,x,z,yaw),'roofStack',x,z),spacing=")
  }
  if(path.endsWith('/architecture/portal.js')){
    hook('instances.push(pose.', 'oxCost.portal(instances,f,id);instances.push(pose.')
    hook('f.add(mesh)', "oxCost.batch(mesh,instances.owners,'portal');f.add(mesh)")
  }
  if(path.endsWith('/core/scene.js')){
    hook('band.push(used++)',';(group.owners[bandIndex]??=[]).push(oxCost.active);band.push(used++)')
    hook('group={geometry:shapes.get(key)',"group={key,cell:id.split(':').slice(-3).join(':'),owners:[],geometry:shapes.get(key)")
    hook('fittings,bands,count} of batches.values()', 'fittings,bands,count,key,owners,cell} of batches.values()')
    hook('mesh.userData.levels=levels','oxCost.batch(mesh,owners.flat(),key,cell);mesh.userData.levels=levels')
    hook('lamps.forEach((lamp,i)=>','oxCost.globes(mesh,lamps);lamps.forEach((lamp,i)=>')
    hook('add(o){','add(o){oxCost.custom(o);')
  }
  // Collected walls, panes and doors are emitted much later, possibly
  // after a different building has been declared. Carry the original tag
  // through the cut. A stationary leaf represents each interactive door.
  if(path.endsWith('/core/reveals.js')){
    hook(/(const part=|\.push\()\{x,y,z,w,h,d([,:])/g,'$1{owner:oxCost.active,x,y,z,w,h,d$2')
    hook('const f={x:x+r*s','const f={owner:wall.owner,x:x+r*s')
    hook(/\bbox\(p\.x/g,'oxCost.emit(p.owner,box,p.x')
    hook('=>{\n    box(x+c*u','=>{\n    oxCost.emit(f.owner,box,x+c*u')
    hook('registerDoor(parent,p)','fixedDoor(p)')
    hook(/\bfixedDoor\(p\)/g,'oxCost.emit(p.owner,fixedDoor,p)')
    hook('fitWindow(p,p.shift','oxCost.emit(p.owner,fitWindow,p,p.shift')
  }
  return changed?"import * as oxCost from '/tools/oxbuildingcost.js';"+source:source
}
