// Only catalogue specimens are editable. Changes are local to this tab
// and can be exported as the same arguments used by the production call.
const node=(tag,text)=>{
  const el=document.createElement(tag)
  if(text!==undefined)el.textContent=text
  return el
}
function button(label,click){
  const b=node('button',label)
  b.onclick=click
  return b
}
const nameOf=k=>k.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,c=>c.toUpperCase())
const points=a=>Array.isArray(a)&&a.length>=2&&a.every(p=>Array.isArray(p)&&[2,3].includes(p.length)&&p.every(Number.isFinite))
function drawing(values,key,edit){
  const canvas=node('canvas')
  canvas.width=480
  canvas.height=300
  canvas.style.cssText='display:block;width:100%;touch-action:none;cursor:crosshair;background:#0e1b19'
  const ctx=canvas.getContext('2d')
  const plan=values[0].length===3&&values.every(p=>p[1]===values[0][1])
  const axis=plan?2:1
  let x,y,scale,drag
  const px=p=>240+(p[0]-x)*scale,py=p=>150-(p[axis]-y)*scale
  function draw(fit=true){
    if(fit){
      const bounds=i=>[Math.min(...values.map(p=>p[i])),Math.max(...values.map(p=>p[i]))]
      const [a,b]=bounds(0),[c,d]=bounds(axis)
      x=(a+b)/2;y=(c+d)/2
      scale=Math.min(411/Math.max(.001,b-a),218/Math.max(.001,d-c))
    }
    ctx.clearRect(0,0,480,300)
    ctx.strokeStyle='#355046'
    const step=10**Math.ceil(Math.log10(24/scale))
    ctx.beginPath()
    for(let a=px([0])%(step*scale);a<480;a+=step*scale){ctx.moveTo(a,0);ctx.lineTo(a,300)}
    for(let b=py([0,0,0])%(step*scale);b<300;b+=step*scale){ctx.moveTo(0,b);ctx.lineTo(480,b)}
    ctx.stroke()
    ctx.lineWidth=3;ctx.strokeStyle='#e6be80';ctx.beginPath()
    for(const p of values)ctx.lineTo(px(p),py(p))
    ctx.stroke()
    ctx.lineWidth=1
    ctx.fillStyle='#f2e6ca';ctx.font='20px system-ui'
    ctx.fillText((plan?'Plan':nameOf(key))+' · '+Math.round(step*1000)+' mm grid',12,286)
    for(const p of values){
      ctx.beginPath();ctx.arc(px(p),py(p),drag===p?10:6,0,Math.PI*2);ctx.fill()
    }
  }
  const at=e=>{
    const r=canvas.getBoundingClientRect()
    return [(e.clientX-r.left)*480/r.width,(e.clientY-r.top)*300/r.height]
  }
  canvas.onpointerdown=e=>{
    const [a,b]=at(e)
    drag=values.find(p=>Math.hypot(px(p)-a,py(p)-b)<20)
    if(drag)canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
    if(!drag)return
    const [a,b]=at(e)
    drag[0]=+(x+(a-240)/scale).toFixed(3)
    drag[axis]=+(y-(b-150)/scale).toFixed(3)
    draw(false)
    edit(false)
  }
  canvas.onlostpointercapture=()=>{drag=null;draw();edit(true)}
  draw()
  return canvas
}

// A relief grid is stored from the bottom row up. Paint heights directly
// in the emitter's units, keeping a whole brush gesture as one undo step.
function heightBrush(values,edit){
  const host=node('div'),canvas=node('canvas'),height=node('input')
  const n=values[0].length,m=values.length
  height.type='number';height.min=0;height.max=100;height.value=24
  height.setAttribute('aria-label','Brush height')
  canvas.width=n*24;canvas.height=m*24
  canvas.style.cssText='display:block;width:100%;cursor:crosshair;touch-action:none'
  const ctx=canvas.getContext('2d')
  function draw(){
    values.forEach((row,j)=>row.forEach((z,i)=>{
      ctx.fillStyle='hsl(38 34% '+Math.min(97,9+z*1.75)+'%)'
      ctx.fillRect(i*24,24*(m-1-j),23,23)
    }))
  }
  function paint(e){
    if(!canvas.hasPointerCapture(e.pointerId)||!height.checkValidity()||!height.value)return
    const r=canvas.getBoundingClientRect()
    const i=Math.floor(n*(e.clientX-r.left)/r.width),j=m-1-Math.floor(m*(e.clientY-r.top)/r.height)
    if(i<0||i>=n||j<0||j>=m)return
    if(e.shiftKey){height.value=values[j][i];return}
    values[j][i]=height.valueAsNumber
    draw();edit(false)
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);paint(e)}
  canvas.onpointermove=paint
  canvas.onlostpointercapture=()=>edit(true)
  host.append(canvas,'Brush height ',height,node('p','Shift-click to sample a height.'))
  draw()
  return host
}

export function parameters(sample,store){
  const details=node('details'),fields=node('div'),message=node('output')
  const style=node('style')
  style.textContent=`
    .recipe{border-block:1px solid #d3b98850;margin:12px 0;padding:10px 0;font-size:13px}
    .recipe summary{font-size:15px}.recipe details{margin:6px 0 6px 4px;padding-left:6px;border-left:1px solid #d3b98844}
    .recipe label{display:flex;justify-content:space-between;align-items:center;margin-block:5px;gap:5px;overflow-wrap:anywhere}
    .recipe input,.recipe textarea{min-width:0;width:47%;color:inherit;background:#21372f;border:1px solid #688073;border-radius:4px;padding:4px}
    .recipe textarea{width:100%;resize:vertical}.recipe button{font-size:12px;padding:4px 6px;margin:3px}
    .recipe output{color:#ffd7aa}`
  details.className='recipe'
  const key=store+'/arguments'
  let args=JSON.parse(sessionStorage.getItem(key)??'null')??structuredClone(sample.args)
  let revision=0
  const history=[]
  let saved=JSON.stringify(args)
  let rendered=saved
  const text=node('textarea')
  text.rows=6
  text.setAttribute('aria-label','Builder arguments')
  function changed(commit=true){
    const json=JSON.stringify(args)
    if(json!==rendered||commit&&json!==saved){
      rendered=json
      revision++
      text.value=JSON.stringify(args,null,2)
      if(commit){
        history.push(saved)
        if(history.length>32)history.shift()
        saved=json
        sessionStorage.setItem(key,json)
      }
    }
    message.textContent=''
  }
  function validate(obj){
    for(const [key,v] of Object.entries(obj)){
      if(v&&typeof v==='object')validate(v)
      if(typeof v!=='number')continue
      if(!Number.isFinite(v)||Math.abs(v)>500)throw Error('Out of range '+key)
      if(/^(spacing|pitch|tread|gauge)$/.test(key)&&v<.005)throw Error(key+' must be at least 5 mm')
      if(/^(count|rows|steps|columns|bays|sides|flutes|flues|lobes)$/.test(key)&&(!Number.isInteger(v)||v<0||v>128))
        throw Error('Use a whole number up to 128 for '+key)
    }
  }
  function group(host,obj,path){
    for(const [key,value] of Object.entries(obj)){
      const label=Array.isArray(obj)?String(+key+1):nameOf(key)
      const route=path+' '+label
      if(value&&typeof value==='object'){
        const section=node('details')
        section.append(node('summary',label))
        if(key==='heights'&&Array.isArray(value)&&value[0]?.length){
          section.open=true
          section.append(heightBrush(value,commit=>{changed(commit);if(commit)refresh()}))
        }else if(points(value)){
          section.open=true
          section.append(drawing(value,key,commit=>{changed(commit);if(commit)refresh()}))
        }
        group(section,value,route)
        if(Array.isArray(value)&&value.length){
          section.append(button('Add row',()=>{value.push(structuredClone(value.at(-1)));changed();refresh()}),
            button('Remove last',()=>{if(value.length>1){value.pop();changed();refresh()}}))
        }
        host.append(section)
        continue
      }
      if(value===null)continue
      const row=node('label',label),input=node('input')
      input.setAttribute('aria-label',route.trim())
      const type=typeof value
      input.type=type==='number'?'number':type==='boolean'?'checkbox':/^#[a-f0-9]{6}$/i.test(value)?'color':'text'
      if(type==='boolean')input.checked=value
      else input.value=value
      if(type==='number')input.step=/count|steps|sides|flutes|flues|lobes/i.test(key)?'1':'.01'
      input.onchange=()=>{
        if(type==='number'&&!Number.isFinite(input.valueAsNumber)){input.value=value;return}
        const before=obj[key]
        obj[key]=type==='boolean'?input.checked:type==='number'?input.valueAsNumber:input.value
        try{validate(args)}catch(e){obj[key]=before;input.value=before;message.textContent=e.message;return}
        changed()
        if(Array.isArray(obj))refresh()
      }
      row.append(input);host.append(row)
    }
  }
  function refresh(){
    const expanded=[...fields.querySelectorAll('details')].map(d=>d.open)
    fields.replaceChildren()
    group(fields,args,'')
    fields.querySelectorAll('details').forEach((d,i)=>{if(i<expanded.length)d.open=expanded[i]})
    text.value=JSON.stringify(args,null,2)
  }
  const raw=node('details')
  raw.append(node('summary','Builder arguments'),text,button('Apply',()=>{
    try{
      const next=JSON.parse(text.value)
      if(!next||Array.isArray(next)||typeof next!=='object')throw Error('Expected a settings object')
      validate(next)
      args=next;changed();refresh()
    }catch(e){message.textContent=e.message}
  }),button('Export',()=>{
    const a=node('a')
    a.href=URL.createObjectURL(new Blob([text.value],{type:'application/json'}))
    a.download='component.json';a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }))
  details.append(style,node('summary','Edit component'),fields,raw,button('Undo',()=>{
    if(!history.length)return
    rendered=saved=history.pop();args=JSON.parse(saved);sessionStorage.setItem(key,saved);revision++;refresh()
  }),button('Restore defaults',()=>{args=structuredClone(sample.args);changed();refresh()}),message)
  document.querySelector('aside').insertBefore(details,document.getElementById('error'))
  refresh()
  return {get revision(){return revision},get args(){return structuredClone(args)}}
}
