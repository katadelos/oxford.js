// Incremental publication reads the last complete survey and the latest
// published address records. It never writes into either input.
const fs=require('node:fs')
const path=require('node:path')
const {promisify}=require('node:util')
const {pathToFileURL}=require('node:url')
const gzip=promisify(require('node:zlib').gzip)
const light=require('./unit-light.cjs')
const temp=process.argv[2],city=path.resolve('.cache/oxford/city')
const readJSON=file=>JSON.parse(fs.readFileSync(file))
const object=id=>path.join(city,'objects',id)
const json=JSON.stringify

async function rebuild(){
  const previous=readJSON(path.join(temp,'previous.json'))
  const {state}=previous
  const {survey}=state
  if(!Object.values(survey).every(id=>fs.existsSync(object(id))))return false
  // If an author adds imports, let the main compiler record the new
  // dependency edges before accepting a subsequent schedule-only build.
  const source=fs.readFileSync(path.resolve(__dirname,'../src/districts/central/highShops.js'),'utf8')
  if(/\bimport\b|\bfrom\s*['"]/.test(source))return false
  const {highPlans}=await import('../src/districts/central/highPlans.js')
  const data=await import('../src/districts/central/highShops.js')
  if(json(Object.keys(data))!==json(Object.keys(previous.data).sort()))return false
  const before=highPlans(previous.data),current=highPlans(data)
  if(current.length!==before.length||current.some((plan,i)=>plan.id!==before[i].id))return false
  const changes=current.filter((plan,i)=>json(plan)!==json(before[i]))
  // A moved party line or datum requires another floor and pavement survey.
  if(changes.some(plan=>{
    const old=before.find(p=>p.id===plan.id)
    return plan.depth!==old.depth||plan.width!==old.width||json(plan.site)!==json(old.site)
  }))return false
  console.log('Independent construction:',changes.map(p=>p.id).join(', ')||'unchanged plans')
  const packets={},writes=[],lighting={}
  const read=name=>fs.promises.readFile(object(survey[name]))
  const script=path.join(temp,'compiler.mjs')
  const program=await read('unit-compiler')
  if(require('node:crypto').createHash('sha256').update(program).digest('hex')!==survey['unit-compiler'])return false
  fs.writeFileSync(script,program)
  for(const layout of ['mobile','desktop']){
    // Module state (including Three materials and door registrations) is
    // private to the target, just as it is in the two survey pages.
    const {compile}=await import(pathToFileURL(script).href+'?'+layout)
    const context=readJSON(object(survey['unit-context-'+layout]))
    const products=state[layout]??={}
    if(layout==='mobile')for(const r of context.records){
      const old=products[r.id]
      if(old)r.doors.forEach((d,i)=>d.color=old.colors[i])
    }
    const edits=await compile(changes,context,(name,bytes,tile)=>{
      const file=layout+'-'+name
      packets[layout+'/'+name]={file,tile}
      writes.push(gzip(bytes,{level:6,chunkSize:128*1024}).then(buffer=>fs.promises.writeFile(path.join(temp,file),buffer)))
    })
    if(!edits){await Promise.all(writes);return false}
    for(const {id,walls} of edits){
      products[id]={walls:walls.toString('base64')}
      if(layout==='mobile')products[id].colors=context.records.find(r=>r.id===id).doors.map(d=>d.color)
    }
    const walls=Object.entries(products).map(([id,item])=>({id,walls:Buffer.from(item.walls,'base64')}))
    const updated=await light.update(temp,fs.readFileSync(object(survey['unit-light-'+layout])),walls,layout,read)
    if(!updated){await Promise.all(writes);return false}
    Object.assign(lighting,updated)
  }
  // The light kernel returns differences from the survey. A reverted
  // page must therefore be explicitly restored in the published world.
  for(const name of state.lighting??[])if(!lighting[name]){
    const file='restore-'+name.replaceAll('/','-')
    packets[name]={file}
    writes.push(read(name).then(data=>fs.promises.writeFile(path.join(temp,file),data)))
  }
  state.lighting=Object.keys(lighting)
  Object.assign(packets,lighting)
  await Promise.all(writes)
  fs.writeFileSync(path.join(temp,'units.json'),json({data,state,packets}))
  return true
}
rebuild().then(done=>{
  if(!done){
    console.log('Building inputs require a fresh city survey')
    process.exitCode=2
  }
}).catch(error=>{console.error(error);process.exitCode=1})
