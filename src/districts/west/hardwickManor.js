import {range,store,light,door,chimney,oak,slabs,red,freestone,yard} from './hardwickRanges.js'
import {run,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {path,parcel} from '../../landscape/cover.js'

// OS 25-inch SP3805, plot 24. SP38128 05774 identifies the range at
// the head of the yard. NHLE 1048969 places the taller, squared two-bay
// build on the left. Concrete tiles, renewed right hand lights and
// door in the listing cannot establish the earlier finish.
export const hardwickManor=()=>{
  const source='OS SP3805 Manor Farm, NHLE 1048969'
  const inferred='Farmyard orientation, pre-renewal casements, stone slate, partitions, eaves and chimneys'
  const line=[-12885.17,720.63,-12874.55,738.3],axis=run(...line)
  const join=axis.survey(7.87-axis.w/2,0)
  const west=range('hardwick/manor-high',[...line.slice(0,2),...join],5.98,5.83,2.95,
    {source,inferred,ceiling:2.91,wall:material('ashlar','#c2b392')})
  const east=range('hardwick/manor-low',[...join,...line.slice(2)],5.74,4.81,2.74,
    {source,inferred,ceiling:2.43})
  for(const k of sides){
    light(west.front,'sash-'+k,k*1.83,1.56,1.23,1.64,2,'sash',3)
    light(west.front,'chamber-'+k,k*1.83,4.47,1.19,1.52,2,'sash',3)
    light(west.rear,'service-'+k,k*2.48,1.48,.82,1.19)
    light(west.rear,'bedroom-'+k,k*2.48,4.39,.97,1.3)
    for(let i=0;i<17;i++){
      const len=i%2?.39:.61,y=(i+.5)*.338,x=k*(west.w/2-len/2+.029)
      west.s.box(x,y,.009,len,.319,.102,freestone)
      if(k<0)west.s.box(-west.w/2-.012,y,-(.97-len)/2,.084,.319,1-len,freestone)
    }
  }
  light(west.ends[-1],'end',.66,4.39,.98,1.39)
  door(east.front,'entry',.15,1.15,2.08,'#424c3f','panelled')
  for(const x of [-4.03,3.95]){
    light(east.front,'room-'+x,x,1.38,1.62,1.14,6)
    light(east.rear,'yard-'+x,-x,1.45,1.15,1.03,4)
  }
  for(const x of [-4.03,.15,3.95])light(east.front,'upper-'+x,x,3.94,1.13,.99,4)
  door(east.rear,'service',-1.85)
  light(east.ends[1],'landing',0,3.71,.94,1.05)
  const lime=material('render','#b7ab95')
  for(const [p,x] of [[west,0],[east,-1.46],[east,4.08]]){
    p.s.box(x,2.92,-p.d+.17,1.19,6.4,.99,lime)
    p.s.obstacle(x,-p.d+.17,1.19,.99)
    chimney(p.s,x,5.93,-p.d+.17,2,lime)
    p.s.box(x,1.52,-p.d+.71,1.65,.23,.28,oak)
  }
  for(const [p,k] of [[west,1],[east,-1]]){
    p.ends[k].aperture({x:0,width:1.19,base:-.19,top:2.13,part:'connecting-door'})
    p.ends[k].walk(0,1.19)
  }

  // Individual enclosed cells at either end of the long shelter.
  store('hardwick/manor-west',[-12915.8,756.8,-12922,746.3],5.7,3.32,2.12,
    [[2.59,1.23],[8.53,2.53]],{vents:[4.97],cover:slabs})
  store('hardwick/manor-fold',[-12918.8,749.8,-12896.7,736.3],4.35,2.72,1.54,
    [[2.36,1.16],[7,3.31],[12,3.31],[17,3.31],[22.6,1.28]])
  store('hardwick/manor-byre',[-12896.7,736.3,-12891.7,733.3],4.25,3.12,1.86,[[3,1.58]])
  store('hardwick/manor-orchard',[-12885,750.1,-12875.6,765],5.47,3.96,2.38,
    [[2.48,1.18],[8.55,3.18],[14.69,1.22]],{through:8.55,vents:[4.71,12.11],cover:slabs})
  store('hardwick/manor-east',[-12860.8,738.1,-12854.4,748.2],2.15,2.26,1.06,[[2.5,1.05],[8,1.14]])
  store('hardwick/manor-south',[-12857.1,819.3,-12852,828.2],4.9,2.94,2.1,
    [[1.84,1.13],[5.26,1.23],[8.46,1.12]],{wall:red})
  store('hardwick/manor-south-return',[-12843.9,833.4,-12851.6,838.7],3.4,2.52,1.49,[[4.96,2.16]])
  store('hardwick/paddock',[-12857.4,846.8,-12863.3,850.9],4.21,2.5,1.24,[[3.2,2.64]])
  parcel([[-12918,750],[-12887,730],[-12865,739],[-12876,748],[-12911,762]],yard)
  path([[-12861,730],[-12878,741],[-12915,760]],3.43,yard)
  path([[-12861,730],[-12862,742],[-12858,747],[-12847,765],[-12830,790],[-12831,797],[-12852,812],[-12841,832],[-12838,852]],2.56,yard)
}
