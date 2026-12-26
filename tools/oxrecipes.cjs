// Index production syntax, including nested factories. Keep source text in the checkout.
const fs=require('node:fs'),path=require('node:path')
const acorn=require('../.cache/oxford/recipes/node_modules/acorn')
const {cache,terms,example,limit}=JSON.parse(fs.readFileSync(0,'utf8'))
const file=path.join(cache,'recipes.json')
const stamp=f=>{const s=fs.statSync(f,{bigint:true});return s.mtimeNs+'-'+s.size}
const version=stamp(__filename)
const saved=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):null
let dirty=saved?.version!==version
const prior=dirty?{}:saved.files,files={}
function parse(name){
  const source=fs.readFileSync(name,'utf8')
  const tree=acorn.parse(source,{sourceType:'module',ecmaVersion:'latest',locations:true})
  const entries=[],imports=[]
  const slice=n=>source.slice(n.start,n.end)
  function visit(n,parent,owner){
    if(!n?.type)return
    if(n.source?.value?.startsWith('.'))imports.push(path.join(path.dirname(name),n.source.value))
    const fn=/^(FunctionDeclaration|ArrowFunctionExpression|FunctionExpression)$/.test(n.type)
    const symbol=fn?n.id?.name??parent.id?.name??parent.key?.name:
      n.type==='CallExpression'?n.callee.name??n.callee.property?.name:null
    if(symbol){
      const from=n.loc.start
      entries.push([symbol,fn?1:0,from.line,from.column,n.start,n.end,fn?n.body.start:n.end,owner])
      if(fn)owner=symbol
    }
    for(const v of Object.values(n)){
      if(Array.isArray(v))for(const c of v)visit(c,n,owner)
      else if(v?.type)visit(v,n,owner)
    }
  }
  visit(tree,null,null)
  return {entries,imports}
}
for(const rel of fs.readdirSync('src',{recursive:true}).sort()){
  if(!rel.endsWith('.js')||rel.startsWith('data/'))continue
  const name='src/'+rel,time=stamp(name)
  if(prior[name]?.time===time)files[name]=prior[name]
  else{
    dirty=true
    try{files[name]={time,...parse(name)}}catch(e){throw Error(name+' '+e.message)}
  }
}
if(dirty||Object.keys(prior).length!==Object.keys(files).length){
  fs.writeFileSync(file+'.tmp',JSON.stringify({version,files}))
  fs.renameSync(file+'.tmp',file)
}
const matches=[],query=terms.join(' ').toLowerCase().split(/\s+/)
for(const [name,{entries}] of Object.entries(files)){
  if(example&&!example.startsWith(name+':'))continue
  for(const [symbol,fn,line,col,start,end,head,owner] of entries){
    const at=name+':'+line+':'+(col+1)
    if(example?example!==at:!query.every(q=>(symbol+' '+owner+' '+name).toLowerCase().includes(q)))continue
    const score=(query.includes(symbol.toLowerCase())?10:0)+(name.startsWith('src/architecture/')===!!fn?3:0)
    matches.push({at,name,fn,start,end,head,owner,score})
  }
}
function show(m){
  const source=fs.readFileSync(m.name,'utf8').slice(m.start,example?m.end:m.head)
  return {at:m.at,owner:m.owner,source:example?source:source.replace(/\s+/g,' ').slice(0,220)}
}
if(example){
  if(!matches.length)throw Error('Location moved. Repeat recipe search.')
  console.log(JSON.stringify(show(matches[0])))
}else{
  matches.sort((a,b)=>b.score-a.score)
  const take=fn=>matches.filter(m=>m.fn===fn).slice(0,limit).map(show)
  const definitions=take(1),calls=take(0),affected=new Set(definitions.map(d=>d.at.split(':')[0]))
  const direct=[],parents=new Map()
  for(const [name,{imports}] of Object.entries(files))for(const dep of imports){
    if(!parents.has(dep))parents.set(dep,[])
    parents.get(dep).push(name)
    if(definitions.some(d=>d.at.startsWith(dep+':')))direct.push(name)
  }
  for(const dep of affected)for(const p of parents.get(dep)??[])affected.add(p)
  console.log(JSON.stringify({definitions,calls,importers:[...new Set(direct)].slice(0,limit),affectedModules:affected.size}))
}
