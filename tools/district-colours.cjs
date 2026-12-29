// Input is esbuild's formatted ESM. Only mark a complete colour argument
// on an ordinary receiver.method(...) call. Keep the other tokens intact:
// the unmarked source is also the dependency boundary for a paint edit.
const hex=/^["']#[0-9a-fA-F]{6}["']$/
const name=/^[$_a-zA-Z][$\w]*$/
const method=/^(?:box|beam|cyl|ball|gable)$/
const part=/\s+|\/\/[^\r\n]*|\/\*[^]*?\*\/|"(?:\\[^]|[^"\\])*"|'(?:\\[^]|[^'\\])*'|[$\w]+|\.\.\.|\?\.|[^]/gy
const beforeRegexp=/^(?:return|throw|yield|await|void|typeof|delete|new|in|of|instanceof|extends|else|do|case|default)$/

module.exports=function colours(source,file){
  const unchanged={contents:source,paints:[]}
  if(!/["']#[0-9a-fA-F]{6}["']/.test(source)||!/\.(?:box|beam|cyl|ball|gable)\b/.test(source))return unchanged
  const words=[],offsets=[],ends=[],stack=[]
  part.lastIndex=0
  for(let match;(match=part.exec(source));){
    const word=match[0],i=words.length
    if(/^(?:\s|\/\/|\/\*)/.test(word))continue
    // Decline interpolations, escaped identifiers, dynamic scope and any
    // slash that could open a regexp instead of a division. Otherwise an
    // apparent call or a reference to a local name could be source text.
    if(word==='`'||word==='\\'||word==='eval'||word==='globalThis'||word.charCodeAt(0)>127)return unchanged
    if(word==='/'){
      const prev=words[i-1]
      if(prev===')'){
        if(/^(?:if|for|while|with|catch|switch|await)$/.test(words[ends[i-1]-1]))return unchanged
      }else if(prev!==']'&&(!prev||!/^[$\w]/.test(prev)||beforeRegexp.test(prev)))return unchanged
    }
    if(word==='('||word==='['||word==='{')stack.push(i)
    if(word===')'||word===']'||word==='}'){
      const start=stack.pop()
      if(start===undefined)return unchanged
      ends[start]=i
      ends[i]=start
    }
    words.push(word)
    offsets.push(match.index)
  }
  if(stack.length)return unchanged

  // Walk only top-level separators. Commas in a nested Math call, array
  // or function body do not advance the argument or declarator number.
  function end(start,limit){
    let i=start
    while(i<limit&&words[i]!==','&&words[i]!==';')i=ends[i]>i?ends[i]+1:i+1
    return i
  }
  const slots=new Set(),constants=new Map()
  for(let i=0;i<words.length;i++){
    const word=words[i]
    if(word==='const'&&words[i-1]!=='export'){
      for(let j=i+1;j<words.length;){
        const binding=words[j]
        if(!name.test(binding)&&binding!=='{'&&binding!=='[')break
        if(words[(ends[j]??j)+1]!=='=')break // for (const x of list)
        const k=end(j,words.length)
        if(k===j+3&&name.test(words[j])&&words[j+1]==='='&&hex.test(words[j+2]))
          constants.set(words[j],{token:j+2,uses:0,other:0})
        if(words[k]!==',')break
        j=k+1
      }
    }
    if(word!=='('||!method.test(words[i-1])||words[i-2]!=='.'||!name.test(words[i-3])||
      ['.','?.','new','#'].includes(words[i-4]))continue
    const position=words[i-1]==='beam'?7:6
    let slot=-1
    for(let arg=0,j=i+1;j<ends[i];arg++){
      if(words[j]==='...'){slot=-1;break}
      const k=end(j,ends[i])
      if(arg===position&&k===j+1)slot=j
      j=k+1
    }
    if(slot>=0)slots.add(slot)
  }

  // Count even property names and declarations. In particular shadowed
  // bindings, re-exports, shorthand objects and comparisons disqualify a
  // constant. Its own declaration must be its only non-colour occurrence.
  if(constants.size)for(let i=0;i<words.length;i++){
    const entry=constants.get(words[i])
    if(entry){
      if(slots.has(i))entry.uses++
      else entry.other++
    }
  }
  for(const {token,uses,other} of constants.values())if(uses&&other===1)slots.add(token)

  const paints=[],parts=[]
  let start=0
  for(const i of [...slots].sort((a,b)=>a-b)){
    if(!hex.test(words[i]))continue
    const colour=words[i].slice(1,-1),key=file+'#'+paints.length
    parts.push(source.slice(start,offsets[i]),'globalThis.oxfordPaint('+JSON.stringify(key)+",'"+colour+"')")
    paints.push(colour)
    start=offsets[i]+words[i].length
  }
  if(!paints.length)return unchanged
  parts.push(source.slice(start))
  return {contents:parts.join(''),paints}
}
