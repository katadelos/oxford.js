// Parse source without executing it. The browser owns the actual building
// catalogue, including IDs produced by loops and functions in other modules.
const fs=require('node:fs'),path=require('node:path')
const acorn=require('../.cache/oxford/recipes/node_modules/acorn')
const {files}=JSON.parse(fs.readFileSync(0,'utf8'))
function inspect(name,file){
  const source=fs.readFileSync(file,'utf8')
  const tree=acorn.parse(source,{sourceType:'module',ecmaVersion:'latest',locations:true})
  const imports=[],symbols=[],functions={},ids=[],points=[],anchors=[],calls=new Set()
  for(const node of tree.body){
    if(node.source?.value?.startsWith('.')){
      const dep=path.join(path.dirname(name),node.source.value)
      const names=(node.specifiers||[]).map(s=>s.imported?.name??s.local?.name).filter(Boolean)
      imports.push([dep,node.loc.start.line,node.type==='ImportDeclaration'?
        node.specifiers.flatMap(s=>s.imported?[s.imported.name]:s.type==='ImportDefaultSpecifier'?['default']:[]):names])
    }
    if(node.type==='ExportDefaultDeclaration')symbols.push('default')
    if(node.type!=='ExportNamedDeclaration')continue
    const d=node.declaration
    for(const s of node.specifiers)symbols.push(s.exported.name)
    if(d?.id)symbols.push(d.id.name)
    for(const {id} of d?.declarations??[]){
      if(id.name)symbols.push(id.name)
      if(id.type==='ObjectPattern')for(const p of id.properties)symbols.push(p.value.name)
    }
    if(d?.type==='FunctionDeclaration'&&!d.generator&&d.params.length<=1&&(!d.params.length||d.params[0].type==='Identifier')){
      functions[d.id.name]=[d.loc.start.line,d.loc.end.line,d.params[0]?.name]
    }
  }
  if(/^src\/(districts|colleges|university|rail|water)\//.test(name)){
    const number=n=>n?.type==='Literal'&&typeof n.value==='number'?n.value:
      n?.type==='UnaryExpression'&&n.operator==='-'?-number(n.argument):NaN
    function visit(n){
      if(!n?.type)return
      if(n.type==='CallExpression'&&n.callee.name)calls.add(n.callee.name)
      if(typeof n.value==='string'&&/^[\w-]+\/[\w./-]*$/.test(n.value))ids.push([n.value,n.loc.start.line])
      // Coarse scheduling hints only. A plot enters a spatial result only
      // after the builder emits a measured outline in survey coordinates.
      if(n.type==='CallExpression'&&['run','site'].includes(n.callee.name)){
        const args=n.arguments.slice(n.callee.name==='site'?2:0),x=number(args[0]),z=number(args[1])
        if(Number.isFinite(x+z))anchors.push([x,z])
      }
      const items=n.type==='ArrayExpression'&&n.elements.length===2?n.elements:
        n.type==='CallExpression'&&['site','level','run','placed','face','frontage','range','terrace','station'].includes(n.callee.name??n.callee.property?.name)?n.arguments:null
      if(items){
        for(let i=0;i<Math.min(3,items.length-1);i++){
          const a=number(items[i]),b=number(items[i+1])
          if(Number.isFinite(a+b)&&Math.max(Math.abs(a),Math.abs(b))>=30){
            points.push([a,b])
            break
          }
        }
      }
      for(const value of Object.values(n)){
        if(Array.isArray(value))value.forEach(visit)
        else if(value?.type)visit(value)
      }
    }
    visit(tree)
  }

  // A street assembler can include a registered range from this same
  // file alongside unmeasured returns. Record direct calls with the
  // original builder argument. Check the emitted outlines before merging.
  const children={}
  for(const {declaration:fn} of tree.body){
    const name=fn?.id?.name
    if(!functions[name])continue
    for(const {expression:e} of fn.body.body){
      if(e?.type!=='CallExpression'||!functions[e.callee.name]||e.arguments.length!==1||
          e.arguments[0].name!==functions[name][2])continue
      ;(children[name]??=[]).push(e.callee.name)
    }
  }
  // Only entry points that the city actually passes a workshop. The
  // argument and frame are properties of the call, not of its spelling
  // in an imported module. A private helper taking 's' is not a plot.
  const builders=[]
  const assemblers={
    'src/city.js':{centre:{builder:'world'}},
    'src/districts/west.js':{westSteps:{lots:'survey',s:'world'},outskirts:{lots:'survey'}},
    'src/districts/south.js':{southSteps:{builder:'survey'}},
    'src/districts/north/northOxford.js':{northOxfordSteps:{g:'world'}}
  }[name]
  if(assemblers){
    const refs=new Map()
    for(const n of tree.body)if(n.type==='ImportDeclaration')
      for(const s of n.specifiers)if(s.imported)refs.set(s.local.name,
        [path.join(path.dirname(name),n.source.value),s.imported.name])
    function take(ref,mode){
      const target=refs.get(ref?.name)
      if(target&&mode&&/^src\/(districts|colleges|university|rail|water)\//.test(target[0]))
        builders.push([...target,mode])
    }
    for(const declaration of tree.body){
      const fn=declaration.declaration
      const modes=assemblers[fn?.id?.name]
      if(!modes)continue
      for(const stmt of fn.body.body){
        const call=stmt.expression?.type==='YieldExpression'?stmt.expression.argument:stmt.expression
        if(call?.type!=='CallExpression')continue
        const [first]=call.arguments
        if(call.callee.name==='streets'&&first?.type==='ArrayExpression'){
          for(const street of first.elements)take(street,'survey')
        }else if(call.arguments.length<=1)take(call.callee,first?modes[first.name]:'survey')
      }
    }
  }
  return {symbols,imports,functions,children,ids,points,anchors,calls:[...calls],builders}
}
const result={}
for(const [name,file] of files){
  try{result[name]=inspect(name,file)}catch(e){result[name]={error:e.message}}
}
process.stdout.write(JSON.stringify(result))
