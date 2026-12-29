import {row} from './coachMetal.js'

const sides=[-1,1],iron='#202125',hide='#16181a',cord='#44332d',brass='#d8a651'

// Each hoop folds about a pair of fixed irons. The cloth between two
// hoops doubles back into a valley, shallow at the pivot and deep at the
// crown. Stitching runs continuously round the two radiused corners.
export function foldingHead(s,sign,pivot,end){
  const hoop=(i,t,d)=>{
    const reach=Math.min(1,t/.52)
    const arc=Math.max(0,(t-.52)/.48)
    const round=1-Math.cos(arc*Math.PI/2)
    const fold=.5-.5*Math.cos(i*Math.PI*2)
    const length=(.99-.019*i+.038*fold)*reach
    const x=pivot+(end-pivot)*length+sign*.082*Math.sin(arc*Math.PI/2)
    const z=d*(.626+.018*Math.sin(reach*Math.PI)-.626*round)
    const y=1.496+reach*(.053+i*.056-.044*fold)+.043*round
    return [x,y,z,1-.61*fold]
  }
  // The two side runs meet on the centreline at the end, with both
  // tails finishing at the waist. Start at the nearside hinge.
  const path=i=>row(36,t=>hoop(i,1-Math.abs(2*t-1),t<=.5?1:-1))
  const folds=row(32,t=>path(t*4))
  if(sign<0)folds.reverse()
  s.sheet(hide,folds)
  s.sheet(cord,folds.map(line=>line.map(([x,y,z,k])=>[x,y-.015,z,k])).reverse())
  for(let i=0;i<=4;i++){
    const seam=path(i)
    s.pipe(seam,.014,i===4?cord:hide,8,56)
  }
  for(const d of sides){
    const hinge=[pivot,1.489,d*.641]
    for(const i of [0,4]){
      const [x,y]=hoop(i,.446,d)
      s.bar(hinge,[x,y,d*.642],.013,iron)
    }
    s.turn([pivot,1.489,d*.628],[0,0,d],brass,
      [[0,.039],[.04,.048],[.052,.046],[.053,.028],[.065,.023],[.069,0]],16)
    const x=pivot+sign*.211
    s.pipe([[x,1.439,d*.655],[x,1.542,d*.664],[x,1.603,d*.627],[x,1.56,d*.565],
      [x,1.456,d*.581],[x,1.44,d*.637]],.015,cord)
    s.box(x,1.496,d*.676,.045,.037,.01,brass)
  }
}
