export const geometry=process.getBuiltinModule('module').createRequire(import.meta.url)('./geometry.node')

// The principal triangles in each mesh describe the shading of nearly all
// of its vertices. Re-evaluate them in welded construction order so
// any changed seams or deliberately authored normals become exact edits.
// A page collects the edits together immediately before its instances.
export function normalPage(){
  let bytes=0,last=0
  const edits=[]
  function derive({position,normal},index){
    if(!index||!position||!normal.count||normal.itemSize!==3||normal.normalized||
       position.itemSize!==3||position.normalized||position.count!==normal.count||
       !(normal.array instanceof Float32Array&&position.array instanceof Float32Array))return
    const {array}=normal,n=array.length
    const buffer=geometry.normals(position.array,array,index.array)
    // A custom normal field travels intact if its edits cost more.
    if(!buffer)return
    const changes=new Uint32Array(buffer)
    for(let i=0;i<changes.length;i+=2){
      const at=bytes/4+changes[i]
      edits.push(at-last,changes[i+1])
      last=at
    }
    const offset=bytes
    bytes+=(array.byteLength+7)&~7
    return [['IndexedNormals',offset,n],3,false]
  }
  function finish(store,charge){
    if(!bytes)return
    const [,offset]=store(new Uint32Array(edits))
    charge(bytes-edits.length*4)
    return {offset,size:bytes}
  }
  return {derive,finish,get bytes(){return bytes}}
}

// Commands refer to the raw, aligned byte ranges of one street page.
// Rust overwrites each in place, retaining the exact vertex footprint.
export function attributeColumn(a,store,commands,kind){
  const {array,itemSize,normalized}=a
  const descriptor=store(array)
  if(commands){
    let op=0
    if(kind==='index')op=array.BYTES_PER_ELEMENT
    else if(kind==='position'&&itemSize===3&&array instanceof Float32Array&&array.length>=192){
      op=5
      descriptor[0]='Float32Delta'
    }
    if(op)commands.push(op,descriptor[1],array.byteLength)
  }
  return [descriptor,itemSize,normalized]
}
