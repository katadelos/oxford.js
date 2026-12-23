import * as T from 'three'

// Near and horizon meshes share the same planted positions. Keep a
// stable slot for each tree or hedge until its source leaves the city.
export function standRecords(){
  const free=[],m=new T.Matrix4()
  const pool={data:new Float32Array(16*8192),end:0,first:Infinity,last:0}
  function reserve(source){
    const count=source.count,bin=free[count]??=[]
    const start=bin.length?bin.pop():pool.end
    if(start===pool.end)pool.end+=count
    if(pool.end*16>pool.data.length){
      const data=new Float32Array(Math.max(pool.data.length*2,pool.end*16))
      data.set(pool.data)
      pool.data=data
    }
    const {data}=pool,c=source.instanceColor
    for(let i=0,k=start*16;i<count;i++,k+=16){
      source.getMatrixAt(i,m)
      m.premultiply(source.matrixWorld)
      const e=m.elements
      for(let j=0;j<12;j+=4){
        data[k+j]=e[j];data[k+j+1]=e[j+1];data[k+j+2]=e[j+2]
        data[k+j+3]=e[12+(j>>2)]
      }
      data[k+12]=c.getX(i);data[k+13]=c.getY(i);data[k+14]=c.getZ(i)
    }
    pool.first=Math.min(pool.first,start)
    pool.last=Math.max(pool.last,start+count)
    return start
  }
  function release(source,start){free[source.count].push(start)}
  return {pool,reserve,release}
}
