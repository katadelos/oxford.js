import {detect,fitDirections,mapping,rectify,validQuad,vanishing,roofFit,ridgeLine} from './oxsurveyMath.js'

const fields=['cx','cy','width','height']
const axes={elevation:['X','Y'],plan:['X','Depth'],section:['Depth','Y']}
const fmt=n=>Number(n.toFixed(3))
const signed=n=>(n>0?'+':'')+fmt(n)+' m'
const colours=['#12f1bf','#ffc13c']
function controls(){
  const dialog=document.createElement('dialog')
  dialog.id='survey-board'
  dialog.setAttribute('aria-label','Architectural survey')
  dialog.innerHTML=`
    <canvas aria-label="Survey overlay"></canvas>
    <div class="survey-options">
      <div><h2 style="flex:1">Survey</h2><button id="su-close">Close</button></div>
      <p id="su-frame" role="alert"></p>
      <div><select aria-label="Projection" id="su-mode"><option value="elevation">Elevation</option><option value="plan">Plan</option><option value="section">Section</option></select><button id="su-reset">Fit</button></div>
      <div id="su-slice"><label>Cut X (m)<input type="number" step=".1" id="su-cut" value="0"></label><label>±0.6 m<input type="range" id="su-slide" step=".1" value="0"></label></div>
      <div><label><input type="checkbox" id="su-model" checked> Model</label><label><input type="checkbox" id="su-grid" checked> Grid</label><label id="su-ea"><input type="checkbox" id="su-lidar" checked> LiDAR</label></div>
      <p id="su-result"></p>
      <section id="su-roof">
        <div id="su-patches"><button id="su-a">Slope A</button><button id="su-b">Slope B</button><button id="su-clear">Clear</button></div>
        <p id="su-slopes"></p>
      </section>
      <hr>
      <div><button id="su-add">Add photos</button><input type="file" hidden multiple id="su-files" accept="image/*"><button id="su-copy">New plane</button></div>
      <select id="su-photo" aria-label="Photograph and plane"></select>
      <section id="su-layer">
        <div><button id="su-align">Align</button><button id="su-focus">Fit plane</button><label>Opacity<input id="su-opacity" type="range" min="0" max="1" step=".01" value=".58"></label></div>
        <div><select id="su-other" aria-label="Second reference"></select></div>
        <p id="su-baseline"></p>
        <div><label>Plane name<input id="su-name" type="text"></label></div>
        <div><select id="su-target" aria-label="Set target bounds"></select></div>
        <div><label>Centre X<input type="number" id="su-cx" step=".01"></label><label id="su-ylabel"><span>Centre Y</span><input type="number" id="su-cy" step=".01"></label></div>
        <div><label>Width (m)<input type="number" id="su-width" min=".01" step=".01"></label><label>Height (m)<input type="number" id="su-height" min=".01" step=".01"></label></div>
        <section id="su-tools">
          <div><button id="su-detect">Detect lines</button><button id="su-fit" disabled>Fit directions</button></div>
          <p id="su-vp"></p>
        </section>
        <details><summary>Source</summary><p id="su-credit"></p></details>
      </section>
      <hr>
      <div><select id="su-action" aria-label="Drawing tool"></select></div>
      <section id="su-guides">
        <div><select id="su-guide" aria-label="Measured guide"></select><button id="su-delete">Remove</button></div>
        <div><label>Guide name<input type="text" id="su-label"></label><label>Position (m)<input type="number" id="su-at" step=".01"></label></div>
        <select id="su-limit" aria-label="Compare with model datum"></select>
        <p id="su-delta"></p>
      </section>
      <p id="su-help"></p><button id="su-export">Export measurements</button>
      <p id="su-message" role="alert"></p>
    </div>`
  document.body.append(dialog)
  return dialog
}

async function photo(ref){
  const image=new Image()
  image.src=ref.src
  await image.decode()
  const {width:w,height:h}=image
  const quad=[[.12,.12],[.88,.12],[.88,.88],[.12,.88]].map(([x,y])=>[x*w,y*h])
  const {name,credit,mode,rect,pano,latlon}=ref
  return {name,credit,mode,image,rect,pano,latlon,quad:rect?null:quad}
}

export async function surveyBoard(studio,id,token){
  const pack=token?await (await fetch('/survey?key='+token)).json():null
  const refs=await Promise.all((pack?.refs||[]).map(photo)),projects=new Map()
  const dialog=controls(),$=name=>dialog.querySelector('#su-'+name)
  const canvas=dialog.querySelector('canvas'),ctx=canvas.getContext('2d')
  let face,project,depth,height,targets,datums,cells,layer,guide,align,drag,view,metric,ratio
  let clay,dirty=false,queued=false,sectionReadings,patch
  const mode=()=>$('mode').value
  const all=()=>project.layers
  const activeAxes=()=>axes[mode()]
  const relevant=()=>project.guides.filter(g=>activeAxes().includes(g.axis))
  function options(name,items,value){
    $(name).replaceChildren(...items.map(([label,v])=>new Option(label,v)))
    if(value!==undefined)$(name).value=value
  }
  function measurement(g){
    const d=datums[g.axis].find(([key])=>key===g.datum)
    return d?{model:d[1],delta:fmt(g.value-d[1])}:{}
  }
  function data(){
    return {building:id,elevation:face.id,origin:face.origin,yaw:face.yaw,datum:face.datum,
      patches:project.patches,slopes:project.slopes,ridge:ridgeLine(...project.slopes),
      guides:project.guides.map(g=>({...g,...measurement(g)})),
      layers:all().map(({name,credit,mode,rect,quad,rawIndex,ready,image,pano,latlon})=>
        ({name,credit,mode,rect,quad,rawIndex,ready,pano,latlon,size:[image.width,image.height]}))}
  }
  const key=()=>'ox-survey/'+id+'/'+face.id+'/'+(token||'')
  function save(){
    const state=data()
    state.layers=state.layers.filter(r=>r.rawIndex!=null)
    sessionStorage.setItem(key(),JSON.stringify(state))
  }
  $('export').onclick=()=>{
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify({...data(),sectionReadings},null,2)],{type:'application/json'}))
    link.download='survey.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }
  function dimensions(model,f){
    face=f
    const stale=pack?.elevation===f.id&&Object.entries(pack.frame).some(([k,v])=>
      JSON.stringify(v)!==JSON.stringify(f[k]))
    $('frame').textContent=stale?'The elevation moved. Reopen the survey from the CLI to update the reference frame.':''
    const [a,b]=f.origin,c=Math.cos(f.yaw),s=Math.sin(f.yaw)
    depth=Math.max(.1,...model.outline.map(([u,v])=>s*(a-u)+c*(b-v)))
    height=Math.max(f.top,model.eaves+(model.roof?.rise||0),...f.parts.map(p=>(p.y||0)+(p.height||0)/2))
    datums={X:[['Left',-f.width/2],['Centre',0],['Right',f.width/2]],
      Depth:[['Face',0],['Rear',depth]],Y:[['Datum',0],['Top',f.top],['Eaves',model.eaves],['Peak',height]]}
    targets=[['Whole elevation',[0,f.top/2,f.width,f.top]]]
    for(const {x=0,y,width:w,height:h,id:name} of [...f.parts,...f.openings]){
      if(!(w>0&&h>0&&Number.isFinite(x+y)))continue
      targets.push([name,[x,y,w,h]])
      datums.X.push([name+' left',x-w/2],[name+' right',x+w/2])
      datums.Y.push([name+' foot',y-h/2],[name+' head',y+h/2])
    }
    for(const other of model.elevations){
      if(other.id===f.id||Math.abs(Math.cos(other.yaw-f.yaw)-1)>.0001)continue
      const x=other.origin[0]-a,z=other.origin[1]-b
      datums.Depth.push([other.id,-s*x-c*z])
      targets.push([other.id,[c*x-s*z,other.datum-f.datum+other.top/2,other.width,other.top]])
    }
    $('slide').min=-Math.floor(5*f.width)/10
    $('slide').max=Math.floor(5*f.width)/10
    $('slide').value=$('cut').value
    options('target',[['Set bounds from model…',''],...targets.map(([name,[,,w,h]],i)=>[name+' · '+fmt(w)+' × '+fmt(h),i])])
  }
  function open(model,f){
    dimensions(model,f)
    const packed=pack?.elevation===f.id
    cells=packed?pack.cells:[]
    if(!projects.has(f.id)){
      const prior=JSON.parse(sessionStorage.getItem(key())||'{}')
      const layers=prior.layers?.map(l=>({...l,image:refs[l.rawIndex].image}))||
        (packed?refs.map((r,rawIndex)=>({...r,rawIndex,rect:r.rect||[...targets[0][1]]})):[])
      projects.set(f.id,{layers,guides:prior.guides||[],patches:prior.patches||[],slopes:prior.slopes||[]})
    }
    project=projects.get(f.id)
    $('mode').value='elevation'
    dialog.showModal()
    switchMode()
  }
  function refresh(model,f){
    if(!dialog.open)return
    dimensions(model,f)
    guideInfo()
    draw(true)
  }
  $('close').onclick=()=>dialog.close()
  dialog.onclose=()=>studio.redraw()
  function switchMode(){
    patch=null
    metric=null
    $('ea').hidden=!cells.length||mode()==='elevation'
    $('patches').hidden=mode()!=='plan'
    $('slice').hidden=mode()!=='section'
    $('add').disabled=mode()==='section'
    $('ylabel').firstElementChild.textContent=mode()==='plan'?'Centre depth':'Centre Y'
    options('action',[['Pan or drag a guide','pan'],...activeAxes().map(a=>['Add '+a+' guide',a])])
    guide=relevant().at(-1)
    guideInfo()
    select(all().find(r=>r.mode===mode()))
  }
  $('mode').onchange=switchMode
  function list(){
    const optionsFor=filter=>all().flatMap((l,i)=>l.mode===mode()&&filter(l)?[[l.name,i]]:[])
    options('photo',[['Model only',''],...optionsFor(()=>true)],layer?all().indexOf(layer):'')
    options('other',[['Compare another plane…',''],...optionsFor(l=>l!==layer&&(!l.quad||l.ready))])
  }
  function bounds(){
    fields.forEach((k,i)=>$(k).value=fmt(layer.rect[i]))
    $('target').value=''
  }
  function select(next){
    layer=next
    list()
    $('layer').hidden=!layer
    $('copy').disabled=!layer
    if(layer){
      $('name').value=layer.name
      $('credit').textContent=layer.credit
      $('align').hidden=!layer.quad
      $('target').hidden=mode()!=='elevation'
      bounds()
    }
    calibrate(!!layer?.quad&&!layer.ready)
  }
  $('photo').onchange=()=>select(all()[$('photo').value])
  $('name').onchange=()=>{layer.name=$('name').value;list();save()}
  $('copy').onclick=()=>{
    const other={...layer,name:layer.name+' · '+(all().length+1),ready:false,flat:null}
    all().push(other)
    select(other)
    save()
  }
  $('add').onclick=()=>$('files').click()
  $('files').onchange=async()=>{
    const dest=project,projection=mode(),rect=projection==='plan'?[0,depth/2,face.width,depth]:targets[0][1]
    for(const file of $('files').files){
      const src=URL.createObjectURL(file)
      try{
        const l=await photo({name:file.name,credit:file.name,mode:projection,src})
        dest.layers.push({...l,rect:[...rect]})
      }catch{$('message').textContent='Could not open '+file.name}
      finally{URL.revokeObjectURL(src)}
    }
    $('files').value=''
    if(project===dest&&mode()===projection)select(all().at(-1))
  }
  function setRect(rect){
    if(rect.every(Number.isFinite)&&rect[2]>.001&&rect[3]>.001){
      layer.rect=rect
      layer.flat=null
      draw()
      save()
    }
    bounds()
  }
  fields.forEach((k,i)=>$(k).onchange=()=>setRect(layer.rect.map((v,j)=>i===j?$(k).valueAsNumber:v)))
  $('target').onchange=()=>{if($('target').value)setRect([...targets[$('target').value][1]])}
  function calibrate(yes){
    align=yes
    $('message').textContent=''
    $('align').textContent=yes?'Rectify':'Align'
    $('tools').hidden=!yes
    $('action').hidden=yes
    $('other').hidden=yes
    $('opacity').disabled=yes
    $('focus').hidden=yes
    $('help').textContent=yes?'Drag the four corners onto the same physical rectangle as the bounds. Fit directions holds top left and bottom right fixed. Wheel to zoom.':
      'Wheel to zoom. Guides share metres across projections and photos. Use independent features to check the fit.'
    guideInfo()
    if(!yes&&metric){view=metric;draw(true)}
    else fit()
  }
  $('align').onclick=()=>{
    if(align){layer.ready=true;save()}
    calibrate(!align)
  }
  $('detect').onclick=()=>{
    const c=document.createElement('canvas'),im=layer.image,scale=Math.min(1,680/Math.max(im.width,im.height))
    c.width=im.width*scale
    c.height=im.height*scale
    const context=c.getContext('2d')
    context.drawImage(im,0,0,c.width,c.height)
    layer.lines=detect(context.getImageData(0,0,c.width,c.height),scale)
    draw()
  }
  $('fit').onclick=()=>{
    const q=fitDirections(layer.quad,layer.lines.map(group=>group.vp))
    if(!validQuad(q)||q.some(([x,y])=>x<0||y<0||x>layer.image.width||y>layer.image.height)){
      $('message').textContent='Rays miss the image. Move the diagonal anchors or set the corners manually.'
      return
    }
    layer.quad=q
    layer.flat=null
    $('message').textContent=''
    save()
    draw()
  }
  function guideInfo(){
    $('guides').hidden=align||!guide
    if(!guide)return
    const entries=datums[guide.axis]
    options('guide',relevant().map(g=>[g.label,project.guides.indexOf(g)]),project.guides.indexOf(guide))
    $('label').value=guide.label
    $('at').value=guide.value
    options('limit',entries.map(([name,x])=>[name+' · '+fmt(x)+' m',name]),guide.datum)
    delta()
  }
  function delta(){
    const {delta}=measurement(guide)
    const lines=[guide.source,delta==null?'Choose a model datum.':guide.axis+' measured − model  '+signed(delta)]
    for(const other of relevant()){
      if(guide!==other&&guide.axis===other.axis&&guide.datum===other.datum)
        lines.push('Difference from '+other.label+'  '+signed(guide.value-other.value))
    }
    $('delta').textContent=lines.join('\n')
  }
  $('guide').onchange=()=>{guide=project.guides[$('guide').value];guideInfo();draw()}
  $('delete').onclick=()=>{
    project.guides.splice(project.guides.indexOf(guide),1)
    guide=relevant().at(-1)
    guideInfo()
    save()
    draw()
  }
  $('label').onchange=()=>{guide.label=$('label').value;guideInfo();save();draw()}
  $('limit').onchange=()=>{guide.datum=$('limit').value;delta();save();draw()}
  $('at').onchange=()=>{
    if(Number.isFinite($('at').valueAsNumber))guide.value=$('at').valueAsNumber
    guideInfo()
    save()
    draw()
  }
  $('cut').onchange=()=>{$('slide').value=$('cut').value;$('cut').value=$('slide').value;draw(true)}
  $('slide').oninput=()=>{$('cut').value=$('slide').value;draw(true)}
  for(const k of ['opacity','other','grid','model','lidar'])$(k).oninput=()=>draw()
  const W=()=>canvas.clientWidth,H=()=>canvas.clientHeight
  function fit(plane=false){
    let rect
    if(align){
      const {width:w,height:h}=layer.image
      rect=[w/2,h/2,w,h]
    }else if(plane)rect=layer.rect
    else if(mode()==='plan')rect=[0,depth/2,face.width,depth]
    else if(mode()==='section')rect=[depth/2,height/2,depth,height]
    else rect=[0,height/2,face.width,height]
    const [x,y,w,h]=rect
    view={x,y,s:.9*Math.min(W()/w,H()/h)}
    if(!align)metric=view
    draw(true)
  }
  $('reset').onclick=()=>fit()
  $('focus').onclick=()=>fit(true)
  new ResizeObserver(()=>{if(dialog.open)draw(true)}).observe(canvas)
  const px=x=>W()/2+(x-view.x)*view.s
  const py=y=>H()/2+(y-view.y)*view.s*(align?1:-1)
  const coords=e=>[view.x+(e.offsetX-W()/2)/view.s,view.y+(e.offsetY-H()/2)*(align?1:-1)/view.s]
  function line(x,y,u,v,colour,width=1){
    ctx.strokeStyle=colour
    ctx.lineWidth=width
    ctx.beginPath()
    ctx.moveTo(x,y)
    ctx.lineTo(u,v)
    ctx.stroke()
  }
  function text(str,x,y,colour='#fff'){
    ctx.fillStyle='#11241fe5'
    ctx.fillRect(x,y-14,ctx.measureText(str).width+8,19)
    ctx.fillStyle=colour
    ctx.fillText(str,x+4,y)
  }
  function showPhoto(){
    const {image,quad,lines}=layer
    ctx.drawImage(image,px(0),py(0),image.width*view.s,image.height*view.s)
    $('fit').disabled=!lines?.every(l=>l.vp)
    lines?.forEach((group,i)=>{
      for(const [a,b,c] of group.lines){
        if(i)line(px(-c/a),py(0),px((-c-b*image.height)/a),py(image.height),colours[i]+'99')
        else line(px(0),py(-c/b),px(image.width),py((-c-a*image.width)/b),colours[i]+'99')
      }
    })
    const vps=vanishing(quad).map(([x,y,z])=>Math.abs(z)<1e-7?'∞':Math.round(x/z)+', '+Math.round(y/z))
    $('vp').textContent='Vanishing points (px)  '+vps.join(' / ')+(lines?'\nInliers  '+lines.map(l=>l.lines.length).join(' / '):'')
    const [a,b,c,d,e,f,g,h]=mapping(quad)
    function project(u,v){
      const w=g*u+h*v+1
      return [px((a*u+b*v+c)/w),py((d*u+e*v+f)/w)]
    }
    const [x,y,w,t]=layer.rect
    for(const l of relevant()){
      const vertical=l.axis===activeAxes()[0],p=vertical?.5+(l.value-x)/w:.5-(l.value-y)/t
      if(p<0||p>1)continue
      const at=s=>vertical?project(p,s):project(s,p)
      line(...at(0),...at(1),'#ff728a',2)
    }
    quad.forEach(([x,y],i)=>{
      const [u,v]=quad[(i+1)%4]
      line(px(x),py(y),px(u),py(v),colours[i%2],2)
      ctx.fillStyle=colours[i%2]
      ctx.beginPath()
      ctx.arc(px(x),py(y),7,0,2*Math.PI)
      ctx.fill()
      text(['TL','TR','BR','BL'][i],px(x)+9,py(y)-8)
    })
  }
  function overlay(ref,alpha){
    const [x,y,w,h]=ref.rect
    const source=ref.quad?(ref.flat??=rectify(ref.image,ref.quad,ref.rect)):ref.image
    ctx.globalAlpha=alpha
    ctx.drawImage(source,px(x-w/2),py(y+h/2),w*view.s,h*view.s)
    ctx.globalAlpha=1
  }
  function baseline(a,b){
    if(!b)return ''
    if(a.image===b.image||a.pano&&a.pano===b.pano)return 'Same camera position. Use a different viewpoint to check depth.'
    if(!a.latlon||!b.latlon)return 'Camera separation unknown.'
    const [lat,lon]=a.latlon,[lat2,lon2]=b.latlon
    const distance=111195*Math.hypot(lat2-lat,(lon2-lon)*Math.cos(lat*Math.PI/180))
    return 'Camera separation ≈ '+distance.toFixed(1)+' m'
  }
  function guides(){
    if($('grid').checked){
      const step=10**Math.ceil(Math.log10(20/view.s))
      for(let i=0;i<2;i++){
        const centre=i?view.y:view.x,span=(i?H():W())/(2*view.s)
        for(let j=Math.ceil((centre-span)/step);j<=(centre+span)/step;j++){
          const p=(i?py:px)(j*step),ink=j?'#133b3a55':'#082725bb'
          if(i)line(0,p,W(),p,ink)
          else line(p,0,p,H(),ink)
          if(j%Math.ceil(62/(view.s*step))===0)text(fmt(j*step),i?3:p+2,i?p-4:H()-10)
        }
      }
    }
    for(const g of relevant()){
      const vertical=g.axis===activeAxes()[0],pos=vertical?px(g.value):py(g.value)
      const mark=(p,colour)=>vertical?line(p,0,p,H(),colour,2):line(0,p,W(),p,colour,2)
      if(g===guide){
        const {model}=measurement(g)
        if(model!=null){
          ctx.setLineDash([4,5])
          mark(vertical?px(model):py(model),'#ff5580')
          ctx.setLineDash([])
        }
      }
      const colour=g===guide?colours[0]:colours[1]
      mark(pos,colour)
      text(g.label+' '+g.value,vertical?pos+4:30,vertical?24:pos-5,colour)
    }
  }
  function samples(){
    const cut=Number($('cut').value)
    if(mode()==='plan'){
      line(px(cut),py(0),px(cut),py(depth),'#ff4c87',2)
      for(const [x,d,y] of cells){
        ctx.fillStyle='hsl('+(215-200*y/height)+' 95% 47%)'
        ctx.fillRect(px(x)-2,py(d)-2,4,4)
      }
      $('result').textContent='EA 1 m · '+cells.length+' samples · blue to red by height. Click a point with Shift to cut.'
      return
    }
    if(mode()!=='section')return
    const section=cells.filter(([x])=>Math.abs(x-cut)<=.6)
    const diff=[]
    sectionReadings=[]
    for(const [x,d,y,ground] of section){
      const u=px(d)
      for(const [v,colour] of [[py(y),'#00d9fb'],[py(ground),'#99532f']]){
        ctx.fillStyle=colour
        ctx.beginPath()
        ctx.arc(u,v,4,0,2*Math.PI)
        ctx.fill()
      }
      const row=clay.profile[Math.min(clay.profile.length-1,Math.floor(d/depth*clay.profile.length))]
      const roof=row.values[Math.floor(((x-cut)/1.2+.5)*row.values.length)]
      if(roof==null)continue
      sectionReadings.push({x,d,y,ground,model:fmt(roof),delta:fmt(y-roof)})
      diff.push(y-roof)
      line(u,py(y),u,py(roof),'#d63361',2)
    }
    const mean=f=>signed(diff.reduce((s,x)=>s+f(x),0)/diff.length)
    $('result').textContent='EA 1 m · cyan surface / brown ground\n'+(diff.length?
      diff.length+' of '+section.length+' matches · surface − model '+mean(x=>x)+' mean · '+mean(Math.abs)+' mean absolute':'No matching samples')+
      '\nSmall features may be absent from the surface scan.'
  }
  for(const [i,id] of ['a','b'].entries())$(id).onclick=()=>{
    patch=patch===i?null:i
    $('action').value='pan'
    draw()
  }
  $('clear').onclick=()=>{
    patch=null
    project.patches=[]
    project.slopes=[]
    save()
    draw()
  }
  function slopes(){
    const plan=mode()==='plan',cut=Number($('cut').value)
    const {patches,slopes}=project,ridge=ridgeLine(...slopes)
    const lines=[]
    for(const [i,id] of ['a','b'].entries()){
      $(id).setAttribute('aria-pressed',String(patch===i))
      const box=drag?.patch===i?drag.box:patches[i]
      if(!box)continue
      const [u,v,x,d]=box,p=slopes[i],colour=colours[i]
      if(plan){
        ctx.strokeStyle=colour
        ctx.lineWidth=2
        ctx.strokeRect(px(u),py(v),px(x)-px(u),py(d)-py(v))
      }else if(p){
        const at=z=>py(p.a*cut+p.b*z+p.c)
        line(px(v),at(v),px(d),at(d),colour,3)
      }
      const label=id.toUpperCase()+' · '
      lines.push(label+(p?p.count+'/'+p.total+' cells · '+fmt(p.pitch)+'° · '+fmt(p.median)+' m median error':'Select a wider, consistent surface.'))
    }
    if(ridge){
      const d=ridge.depth+ridge.slope*cut,h=ridge.height+ridge.rise*cut
      if(plan){
        const r=face.width/2
        line(px(-r),py(ridge.depth-ridge.slope*r),px(r),py(ridge.depth+ridge.slope*r),'#aa1270',3)
      }else text('×',px(d)-7,py(h)+4,'#ffaaf0')
      lines.push('Intersection at X '+fmt(cut)+' m · depth '+fmt(d)+' m · Y '+fmt(h)+' m · skew '+fmt(ridge.angle)+'°')
      if(d<0||d>depth)lines.push('Intersection outside the footprint.')
    }
    if(patch!=null)lines.unshift('Drag across a single roof slope. Exclude stacks and trees.')
    else if(!lines.length&&plan)lines.push('Select two roof slopes to estimate their intersection.')
    $('slopes').textContent=lines.join('\n')
  }
  function draw(rebuild=false){
    dirty||=rebuild
    if(queued)return
    queued=true
    requestAnimationFrame(()=>{
      queued=false
      if(!dialog.open||!W()||!H())return
      ratio=Math.min(devicePixelRatio,2200/Math.max(W(),H()))
      const w=Math.round(W()*ratio),h=Math.round(H()*ratio)
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;dirty=true}
      ctx.setTransform(ratio,0,0,ratio,0,0)
      ctx.fillStyle='#283c37'
      ctx.fillRect(0,0,W(),H())
      ctx.font='12px system-ui'
      $('result').textContent=''
      $('baseline').textContent=''
      sectionReadings=undefined
      $('roof').hidden=align||!cells.length||!$('lidar').checked||mode()==='elevation'
      if(align){showPhoto();return}
      if(dirty){
        clay=studio.survey(face,mode(),[view.x,view.y,W()/view.s,H()/view.s],Number($('cut').value),w,h,depth)
        dirty=false
      }
      const model=$('model').checked
      if(model)ctx.drawImage(clay,0,0,W(),H())
      if(model&&clay.profile){
        let last
        for(const {d,values} of clay.profile){
          const roof=values[(values.length-1)/2]
          if(roof!==null&&last)line(last.x,last.y,px(d),py(roof),'#143932',2)
          last=roof===null?null:{x:px(d),y:py(roof)}
        }
      }
      if(layer){
        const other=all()[$('other').value]
        $('baseline').textContent=baseline(layer,other)
        if(other)overlay(other,1)
        overlay(layer,!model&&!other?1:Number($('opacity').value))
      }
      if(cells.length&&$('lidar').checked)samples()
      if(!$('roof').hidden)slopes()
      guides()
    })
  }
  canvas.onwheel=e=>{
    e.preventDefault()
    const [x,y]=coords(e)
    view.s=Math.min(8000,Math.max(.005,view.s*Math.exp(-e.deltaY*.0015)))
    const [u,v]=coords(e)
    view.x+=x-u
    view.y+=y-v
    draw(true)
  }
  canvas.onpointerdown=e=>{
    const [x,y]=coords(e)
    if(!align&&mode()==='plan'&&e.shiftKey){
      $('cut').value=fmt(x)
      $('mode').value='section'
      $('slide').value=fmt(x)
      switchMode()
      return
    }
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.offsetX,y:e.offsetY,cx:view.x,cy:view.y}
    if(patch!=null&&!$('roof').hidden){
      drag.patch=patch
      drag.box=[x,y,x,y]
      return
    }
    if(align){
      drag.index=layer.quad.findIndex(([u,v])=>Math.hypot(x-u,y-v)*view.s<15)
      return
    }
    const axis=$('action').value
    const at=a=>fmt(a===activeAxes()[0]?x:y)
    if(axis!=='pan'){
      const value=at(axis)
      const nearest=datums[axis].reduce((a,b)=>Math.abs(a[1]-value)<Math.abs(b[1]-value)?a:b)
      guide={axis,value,label:axis+' '+(project.guides.length+1),datum:nearest[0],source:layer?.name||'Model'}
      project.guides.push(guide)
      $('action').value='pan'
    }else{
      const hit=relevant().find(g=>Math.abs(at(g.axis)-g.value)*view.s<8)
      if(!hit)return
      guide=hit
    }
    drag.guide=guide
    guideInfo()
    draw()
  }
  canvas.onpointermove=e=>{
    if(!drag)return
    const [x,y]=coords(e)
    if(drag.patch!=null){
      drag.box[2]=x
      drag.box[3]=y
    }else if(drag.index>=0){
      const q=layer.quad.slice()
      q[drag.index]=[Math.min(layer.image.width,Math.max(0,x)),Math.min(layer.image.height,Math.max(0,y))]
      if(validQuad(q)){layer.quad=q;layer.flat=null}
    }else if(drag.guide){
      guide.value=fmt(guide.axis===activeAxes()[0]?x:y)
      $('at').value=guide.value
      delta()
    }else{
      view.x=drag.cx-(e.offsetX-drag.x)/view.s
      view.y=drag.cy+(e.offsetY-drag.y)*(align?-1:1)/view.s
      draw(true)
      return
    }
    draw()
  }
  canvas.onlostpointercapture=()=>{
    if(drag?.patch!=null){
      project.patches[drag.patch]=drag.box
      project.slopes[drag.patch]=roofFit(cells,drag.box)
      patch=null
      draw()
    }
    drag=null
    save()
  }
  return {open,refresh}
}
