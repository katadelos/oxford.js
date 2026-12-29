const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')
const colours=require('./district-colours.cjs')
const districtModules=require('./district-modules.cjs')

// Elide only the recognised argument values. Method, receiver, argument
// order, imports and every other token belong to the drawing boundary.
function record({contents,paints}){
  const shape=contents.replace(/(globalThis\.oxfordPaint\("[^"]+",)'#[0-9a-fA-F]{6}'/g,'$1')
  return {shape:createHash('sha256').update(shape).digest('hex'),paints}
}

function link(records,palette){
  const marked=new Map()
  function instrument(source,file,offline){
    if(source.includes('districtPlan')||file==='src/districts/north/eagle.js'||
      file.startsWith('src/districts/central/high'))return source
    if(!marked.has(file))marked.set(file,colours(source,file))
    const result=marked.get(file)
    if(!result.paints.length)return source
    if(offline){
      // The download runs the actual builders. Expose the original CSS
      // strings and keep the much larger executable stable on paint edits.
      palette[file]=result.paints
      let i=0
      return result.contents.replace(/globalThis\.oxfordPaint\("[^"]+",'#[0-9a-fA-F]{6}'\)/g,
        ()=>'globalThis.oxfordPaints['+JSON.stringify(file)+']['+(i++)+']')
    }
    records[file]=record(result)
    const helper=path.relative(path.dirname(file),'tools/district-paint.js')
    return 'import {districtPaint as __streetTint} from '+JSON.stringify(helper)+';\n'+
      result.contents.replaceAll('globalThis.oxfordPaint(','__streetTint(')
  }
  return {survey:(source,file)=>instrument(source,file,false),offline:(source,file)=>instrument(source,file,true)}
}

async function publish({state,files,city,object,packer,temp,packets}){
  const {survey}=state,active=state.paints??={}
  const desktop=JSON.parse(fs.readFileSync(object(survey['paint-slots-desktop'])))
  const mobile=JSON.parse(fs.readFileSync(object(survey['paint-slots-mobile'])))
  const changed=new Set(),affected=new Set()
  const {Color}=await import('../lib/three.module.min.js')
  const {finishCode}=await import('./finishes.js')
  function tint(css){
    const linear=new Color(css).toArray()
    const rgb=linear.map(Math.fround)
    // Glazing participates in the joinery and lamp survey, including
    // the compact layout's eight-bit threshold.
    const glazed=[linear,rgb,rgb.map(v=>Math.round(v*255)/255)]
      .some(([r,g,b])=>r<=.09&&g>=r&&b>1.09*r)
    return {rgb,code:finishCode(...rgb),glazed}
  }
  const modules=await districtModules(path.resolve(__dirname,'..'),city)
  const edits=await Promise.all(files.map(async file=>{
    const {code}=await modules.get(file)
    return [file,record(colours(code.toString(),file))]
  }))
  for(const [file,current] of edits){
    const base=state.colours[file]
    if(current.shape!==base.shape||current.paints.length!==base.paints.length)return false
    for(const [i,css] of current.paints.entries()){
      const key=file+'#'+i,old=base.paints[i]
      if((active[key]??old)===css)continue
      if(!desktop[key]?.length||mobile[key]===null)return false
      const a=tint(old),b=tint(css)
      if(a.glazed||b.glazed||(a.code&7)!==(b.code&7))return false
      for(const [street] of desktop[key])affected.add(street)
      if(css===old)delete active[key]
      else active[key]=css
      changed.add(key)
    }
  }
  await modules.finish()
  if(!affected.size)return true
  // Several authors may own a single packet. Reapply every live edit
  // touching it to the immutable survey, even on a partial revert.
  const tiles=new Map([...affected].map(i=>[i,[]]))
  for(const [key,css] of Object.entries(active)){
    const {rgb,code}=tint(css)
    for(const [i,batch,row] of desktop[key])
      tiles.get(i)?.push([batch,row,...rgb,code])
  }
  const index=path.join(city,'city.json')
  if(!fs.existsSync(index))return false
  const {bakes,checksums}=JSON.parse(fs.readFileSync(index))
  if(bakes['paint-slots-desktop']!==survey['paint-slots-desktop']||
     checksums['pages/src/data/desktop/tiles.json']!==survey['paint-index'])return false
  const manifest=JSON.parse(fs.readFileSync(object(survey['paint-index'])))
  const repaint=require('./repaint.cjs')
  const jobs=[...tiles].map(([i,changes])=>({i,changes,id:checksums['pages/src/data/desktop/'+i+'.bin']}))
  if(jobs.some(({id})=>!id||!fs.existsSync(object(id))))return false
  const queue=jobs.values()
  async function worker(){
    for(const {i,changes,id} of queue){
      const file='street-'+i+'.bin',dest=path.join(temp,file)
      let bytes=manifest[i].bytes
      if(changes.length){
        const {data,adjustment}=await repaint(packer,await fs.promises.readFile(object(id)),changes)
        bytes+=adjustment
        await fs.promises.writeFile(dest,data)
      }else await fs.promises.link(object(id),dest)
      packets['desktop/'+file]={file,bytes}
    }
  }
  await Promise.all(Array.from({length:Math.min(8,jobs.length)},worker))
  console.log('Independent streets:',files.length,'modules,',changed.size,'paint edits,',jobs.length,'tiles')
  return true
}

module.exports={link,publish}
