import {range,door,window,shed,chimney,stone,oak} from './swinbrookStone.js'
import {hoodMould} from '../../architecture/hood.js'
import {iron,sides} from '../../architecture/range.js'
import {fieldWall,gate} from './swinbrookWalls.js'
import {dryWall} from './duckWalls.js'
import {tree,willow,standard} from '../../landscape/trees.js'
import {path,parcel,lawn,clay,gravel} from '../../landscape/cover.js'

// NHLE 1200748. The main range meets a hipped cross-wing with a
// two-bay end. Retain the timber lights beside the stone ones. The
// opening described as C20 is shown with a plain timber casement.
const source='OS SP2712 plot 55, NHLE 1200748, Widford Manor House'
const inferred='Exact light widths, minor return openings, rise, service wings and extent of 1913 repairs uncertain'
export function widfordManor(s){
  const {front:f,rear}=range('widford/manor',[-23905.62,-5503.23,-23892.31,-5518.18],
    6.92,5.62,3.12,{source,inferred})
  door(f,-6.3,1.26,'panelled',2.29)
  for(const k of sides)f.box(-6.3+k*.748,1.28,.045,.145,2.45,.2,stone)
  hoodMould(f,{x:-6.3,radius:.89,spring:2.68,thickness:.144})
  for(const [x,n,t] of [[-8.26,1],[-4.19,2],[.04,2],[4.11,2,true],[8.04,1]]){
    window(f,'upper-'+x,x,4.14,.55*n,1.27,n,t?'mullion':'casement')
    if(!t)hoodMould(f,{x,radius:n*.275+.18,spring:4.94,drop:.19,colour:stone})
  }
  for(const x of [-3.96,1.42,7.16]){
    window(f,'lower-'+x,x,1.51,1.79,1.62,3,x>5?'mullion':'casement')
    if(x<5)hoodMould(f,{x,radius:1.074,spring:2.49,drop:.214,colour:stone})
    window(rear,'court-'+x,x,3.97,1.08,1.26)
  }
  door(rear,-1.76)
  chimney(f,-1.46,-3.46,8.74,1.31)
  chimney(f,8.91,-3.46,8.74,.93,1.33)
  const {front:w,ends}=range('widford/manor-1696',[-23927.02,-5516.94,-23910.71,-5498.66],
    6.12,6.09,3.27,{wall:stone,hip:3.04,source,inferred})
  // Hipped wing ends need cut faces up to the cornice.
  for(const x of [-9.26,-4.8,-.81,4.18,8.75]){
    window(w,'garden-'+x,x,1.64,1.68,1.93,3,'mullion')
    window(w,'upper-'+x,x,4.61,1.22,1.57,2,'mullion')
  }
  for(let x=-11.91;x<12.1;x+=.245)w.box(x,5.78,.079,.107,.137,.15,oak)
  chimney(w,-4.84,-3.06,9.36,1.26,1.35)
  const g=ends[1]
  for(const x of [-1.39,1.39]){
    window(g,'cross-'+x,x,4.47,1.3,1.57,2,x<0?'cross':'mullion')
    window(g,'lower-'+x,x,1.56,1.21,1.48,2)
    hoodMould(g,{x,radius:.796,spring:2.46,drop:.21,colour:stone})
  }
  g.box(-2.43,2.63,.061,.59,.52,.124,stone)
  g.beam(-2.43,2.78,.14,-2.43,2.56,.344,.032,iron)

  // Two separate groups either side of the orchard lane.
  shed('widford/manor-dairy',[-23935.36,-5531.41,-23922.05,-5521.81],5.29,3.21,1.83)
  shed('widford/manor-store',[-23940.15,-5530.77,-23915.26,-5545.65],3.13,2.82,1.55)
  shed('widford/manor-loft',[-23919.27,-5526.16,-23907.7,-5536.73],4.37,3.81,2.36,1)
  shed('widford/manor-well',[-23856.68,-5524.28,-23851.11,-5530.39],5.56,3.09,2.02)
  shed('widford/orchard',[-23891.51,-5569.73,-23901.4,-5578.5],6.2,3.76,2.38,1)
  path([[-23935,-5512],[-23923,-5521],[-23918,-5533],[-23890,-5569]],2.04)
  shed('widford/fold-west',[-23967.09,-5497.95,-23977.11,-5514.73],5.23,3.43,2.64,-1)
  shed('widford/fold-north',[-23981.67,-5512.03,-23965.16,-5521.78],4.27,3.3,2.04)
  shed('widford/fold-cart',[-23962.65,-5510.45,-23948.79,-5518.52],5.87,3.57,2.68,1)
  shed('widford/fold-south',[-23965.81,-5484.99,-23951.7,-5492.77],4.57,3.04,2.18,-1)
  shed('widford/fold-byre',[-23981.04,-5501.32,-23995.76,-5492.03],3.93,2.73,1.74)
  parcel([[-23984,-5514],[-23953,-5521],[-23938,-5503],[-23966,-5488]],clay)
  parcel([[-23906,-5501],[-23890,-5520],[-23874,-5508],[-23894,-5489]],lawn)
  parcel([[-23936,-5534],[-23918,-5546],[-23904,-5532],[-23924,-5517]],gravel)
  path([[-23909,-5487],[-23899,-5494],[-23902,-5508]],1.42)
  path([[-23939,-5516],[-23951,-5511],[-23971,-5501]],3.1)
  fieldWall([[-23980,-5499],[-23968,-5472],[-23956,-5474],[-23934,-5489]],1.19)
  gate([-23941,-5511],[-23945,-5515],1)
  fieldWall([[-23941,-5511],[-23933,-5504]],.92)
  fieldWall([[-23945,-5515],[-23948.79,-5518.52]],.92)
  dryWall([[-23889,-5519],[-23873,-5508],[-23893,-5491]],.98)
  for(const p of [[-23940,-5478,4.12],[-23930,-5468,4.81],[-23921,-5473,4.94],
    [-23930,-5454,4.16],[-23913,-5463,4.34],[-23918,-5448,5.18],
    [-23917,-5434,4.32],[-23907,-5438,4.46]])standard(s,...p,'orchard',{spread:.61})
  tree(s,-23902,-5477,8.12)
  // Plot 34. Only the short eastern building is stippled on
  // SP2712. Leave the adjacent enclosed ground open to the sky.
  shed('widford/east-store',[-23534.71,-5559.57,-23537.77,-5569.08],4.33,3.39,1.96)
  parcel([[-23552,-5561],[-23537,-5567],[-23527,-5546],[-23541,-5540]],lawn)
  fieldWall([[-23552,-5561],[-23537,-5567]],.87)
  fieldWall([[-23553,-5556],[-23549,-5552],[-23542,-5540],[-23523,-5546],[-23527,-5557]],.87)
  path([[-23567,-5581],[-23560,-5572],[-23556,-5558],[-23536,-5561]],1.32)
  willow(s,-23518,-5552,6.7)
}
