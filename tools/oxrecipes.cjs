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
  function visit(n,parent,owner){
    if(!n?.type)return
    if(n.source?.value?.startsWith('.'))imports.push(path.join(path.dirname(name),n.source.value))
    const fn=/^(FunctionDeclaration|ArrowFunctionExpression|FunctionExpression)$/.test(n.type)
    const call=n.type==='CallExpression'
    // Some sites are authored as plot records rather than functions.
    const id=n.type==='ObjectExpression'&&n.properties.find(p=>p.key?.name==='id')?.value?.value
    const plot=typeof id==='string'&&id.includes('/')
    const symbol=fn?n.id?.name??parent.id?.name??parent.key?.name:plot?id:
      call?n.callee.name??n.callee.property?.name:null
    if(symbol){
      // A chain such as order(f).label(...) shares the start of its inner
      // call. Give the outer call the address of its method.
      const from=call&&n.callee.object?.type==='CallExpression'?n.callee.property.loc.start:n.loc.start
      const arg=n.arguments?.[0]?.value
      const site=typeof arg==='string'&&arg.includes('/')?arg:null
      const options=call&&n.arguments.some(a=>a.type==='ObjectExpression'&&a.properties.some(p=>p.key))
      entries.push([symbol,fn?1:plot?2:0,from.line,from.column,n.start,n.end,fn?n.body.start:n.end,owner,site,options])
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
// Point to the meeting worth studying. Resolve by syntax on every lookup,
// never by historical line number. A name used by another order remains
// searchable but does not inherit this note.
const alexandra='new-botley/alexandra-east',terrace='districts/west/botleyRoadTerraces'
const exeter='exeter/broad/west',market='cornmarket/12',high='high-street/143'
const examples=[
  // Module, symbol, building, construction, optional enclosing caller.
  [terrace,'terrace',alexandra,'Terrace of paired doors, canted bays and triple upper windows'],
  [terrace,'door',alexandra,'Recessed door, stepped sill and fanlight below a paired head','terrace'],
  [terrace,'bay',alexandra,'Bay window with slate roof and air brick in the apron','terrace'],
  ['architecture/masonry/terraceMasonry','pairedHead',alexandra,'Paired doorway head, stop chamfer and bearing against bay'],
  ['architecture/masonry/terraceMasonry','approach',alexandra,'Door threshold, quarry tiles and step nosing'],
  ['architecture/masonry/terraceMasonry','sashDressings',alexandra,'Sash window mullions on a continuous weathered sill'],
  ['architecture/masonry/terraceMasonry','keyedHead','cowley-road/109','Five-stone flat arch over the side entrance'],
  ['architecture/masonry/terraceMasonry','airBrick',alexandra,'Perforated vent in the bay brickwork'],
  ['architecture/masonry/terraceMasonry','wallCoping',alexandra,'Garden wall coping and joints'],
  ['architecture/roofs/bayEaves','bayEaves',alexandra,'Slate roof courses cut at the hips and gutter returns'],
  ['architecture/roofs/bayEaves','bayOutlet',alexandra,'Bay gutter to rainwater pipe connection'],
  ['architecture/railings','gardenIron','new-botley/henry-parade','Garden railings, folded gate, hinge pins and latch ironwork'],
  ['architecture/doorLeaf','doorLeaf',alexandra,'Panelled door leaf, letter plate and knob'],
  ['architecture/doorcase','doorcaseShape',alexandra,'Door frame, fanlight and threshold profiles'],
  ['colleges/exeterWindows','chamberWindow',exeter,'Gothic window tracery, splayed lights and foil rebate'],
  ['colleges/exeterBroad','chamberWindow',exeter,'Chamber window spaced by bay and floor','westLight'],
  ['colleges/exeterWindows','stoneTrace',exeter,'Cut tracery and bevel the reveals of each light','chamberWindow'],
  ['colleges/exeterWindows','mouldings',exeter,'Carry the section through the chamber window head','chamberWindow'],
  ['colleges/manchesterGate','gothicOrder','manchester/gate','Gate tower, arch and projecting oriel','manchesterGate'],
  ['districts/central/cornmarketEastMarket','recessedShop',market,'Shopfront with a recessed entrance and a splayed glass return','corner'],
  ['districts/central/cornmarketEastMarket','shopBlind',market,'Striped shop blind, hinged arms and rail by a curved corner','corner'],
  ['architecture/shopfront','shopfront',high,'Shop display, doors and blind built from the tenant record'],
  ['architecture/shopJoinery','shopJoinery',market,'Shopfront joinery around entrance and display case'],
  ['architecture/shopJoinery','shelfFittings',high,'Display shelves and fittings behind the shop glass'],
  ['architecture/shopDisplays','hatBox',market,'Hatter’s display with boxes and lids'],
  ['architecture/shopDisplays','clothRolls',high,'Draper’s display of rolled cloth'],
  ['architecture/shopDisplays','pharmacySet','high-street/140','Chemist’s display of bottles'],
  ['districts/central/carfaxShops','wyatt',high,'Shopfront return and upper floors around a corner'],
  ['districts/central/carfaxShops','shop',high,'Recessed shopfront serving as a display-only return','wyatt'],
  ['districts/central/highShops',high,high,'Draper shopfront with a blind and a corner return'],
  ['districts/central/highShops','high-street/140','high-street/140','Chemist shopfront on a narrow plot']
]
const byFile=new Map()
for(const [module,symbol,building,detail,caller] of examples){
  const name='src/'+module+'.js'
  if(!byFile.has(name))byFile.set(name,new Map())
  byFile.get(name).set(symbol,{building,detail,caller})
}
const matches=[],query=terms.join(' ').toLowerCase().trim().split(/\s+/)
for(const [name,{entries}] of Object.entries(files)){
  if(example&&!example.startsWith(name+':'))continue
  const notes=byFile.get(name)
  for(const [symbol,kind,line,col,start,end,head,owner,site,options] of entries){
    const at=name+':'+line+':'+(col+1)
    const note=notes?.get(symbol)
    const study=note&&(note.caller?note.caller===owner:kind||site===note.building)?note:null
    const exact=query.includes(symbol.toLowerCase())||site&&query.includes(site.toLowerCase())
    if(!example&&kind===2&&!study&&!exact)continue
    const text=[symbol,owner,name,site,study?.building,study?.detail].join(' ').toLowerCase()
    if(example?example!==at:!query.every(q=>text.includes(q)))continue
    // Prefer the shared definition for an exact name. Among callers a
    // located example is often more useful than an unrelated homonym.
    const library=name.startsWith('src/architecture/')
    const rank=exact&&(study||kind&&library)?4:study?3:exact?2:1
    const preferred=site||options?2:Number(library===!!kind)
    matches.push({at,name,kind,start,end,head,owner,rank,preferred,study})
  }
}
function show(m){
  const source=fs.readFileSync(m.name,'utf8').slice(m.start,example?m.end:m.head)
  const {building,detail}=m.study??{}
  return {at:m.at,owner:m.owner,building,detail,source:example?source:source.replace(/\s+/g,' ').slice(0,220)}
}
if(example){
  if(!matches.length)throw Error('Location moved. Repeat recipe search.')
  console.log(JSON.stringify(show(matches[0])))
}else{
  matches.sort((a,b)=>b.rank-a.rank||b.preferred-a.preferred)
  const take=kind=>matches.filter(m=>m.kind===kind).slice(0,limit).map(show)
  const definitions=take(1),calls=take(0),plots=take(2)
  const affected=new Set([...definitions,...plots].map(d=>d.at.split(':')[0]))
  const direct=[],parents=new Map()
  for(const [name,{imports}] of Object.entries(files))for(const dep of imports){
    if(!parents.has(dep))parents.set(dep,[])
    parents.get(dep).push(name)
    if(affected.has(dep))direct.push(name)
  }
  for(const dep of affected)for(const p of parents.get(dep)??[])affected.add(p)
  console.log(JSON.stringify({definitions,calls,...(plots.length&&{plots}),
    importers:[...new Set(direct)].slice(0,limit),affectedModules:affected.size}))
}
