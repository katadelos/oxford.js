import {firstPebble,layPaving} from './flagstones.js'

// Pitch along local Z. Keep a common bed at every joint, including the
// wavy transverse joints between courses of unequal stone. The height
// supplied by the yard is the top of the rubbed heads, in its own frame.
export function pitchedCobbles(f,left,right,start,end,height,seed=1){
  const data=[],width=right-left,depth=end-start
  const n=Math.max(1,Math.round(width/.137)),m=Math.max(1,Math.round(depth/.108))
  const lot=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)>>>8)/16777216
  function course(j){
    const z=start+depth*(j+(j&&j<m?.27*(lot()-.5):0))/m
    const shift=j%2?.18:-.18
    const row=[]
    for(let i=0;i<=n;i++){
      const x=left+width*(i+(i&&i<n?shift+.31*(lot()-.5):0))/n
      const v=j&&j<m?z+.018*(lot()-.5):z
      row.push([x,height(x,v),v])
    }
    return row
  }
  let p=course(0)
  for(let j=1;j<=m;j++){
    const q=course(j)
    for(let i=0;i<n;i++)
      data.push(...p[i],...p[i+1],...q[i+1],...q[i],firstPebble+Math.floor(9*lot()))
    p=q
  }
  layPaving(f,data)
}
