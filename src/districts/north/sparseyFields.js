import {path,parcel,clay} from '../../landscape/cover.js'
import {run,pitch,oak,iron} from '../../architecture/range.js'
import {barn,boundary,rubble,stoneSlate,tile} from './wolvercotHouses.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {sparseyEdges} from '../../survey/eatonCloses.js'
import {timber} from './eatonWoods.js'

// NLS OS 25-inch SP 527 118, Sparsey Buildings, plot 80. Dashed
// lines on the two flanking ranges interpreted as open sheds. The
// roofing, framing, fold gate and shed heights are conjectural.
function cartBay(a,b,A,B,d,n){
  const f=run(a,b,A,B),w=f.w
  f.footprint(0,-d/2,w,d)
  f.box(0,1.01,-d+.19,w,4.22,.38,rubble)
  f.obstacle(0,-d+.19,w,.38)
  for(const k of [-1,1]){
    const x=k*(w/2-.18)
    f.box(x,1.06,-d/2,.36,4.12,d,rubble)
    f.obstacle(x,-d/2,.36,d)
  }
  for(let i=1;i<n;i++){
    const x=w*(i/n-.5)
    f.box(x,1.58,-.17,.206,3.11,.22,oak)
    f.box(x,.07,-.17,.5,.73,.5,rubble)
    f.obstacle(x,-.17,.47,.47)
    f.box(x,2.97,-d/2,.146,.185,d,oak)
    for(const k of [-1,1])f.beam(x,2.09,-.17,x+k*.91,3.01,-.17,.133,oak)
  }
  f.box(0,3.01,-.16,w,.24,.27,oak)
  pitch(f,0,3.12,-d/2,w,d,d*.38,stoneSlate,rubble)
}

function sparsey(){
  cartBay(1721.7,-5361,1734.4,-5357.6,8.34,3)
  barn(1734.8,-5359.6,1756.1,-5354,6.25,3.49,tile)
  cartBay(1756.1,-5354,1768.9,-5350.5,6.21,3)
  barn(1762.5,-5347.3,1759.8,-5333,5.37,2.81,stoneSlate)
  boundary([[1734.6,-5358.9],[1726.2,-5334.9],[1764.1,-5325.9],[1765.1,-5332.1]],1.27)
  parcel([[1734.6,-5358.9],[1768.9,-5350.5],[1764.1,-5325.9],[1726.2,-5334.9]],clay)
  // Open into the fold, leaving the lane free.
  const g=run(1768,-5347,1769,-5350.5)
  for(const x of [-g.w/2,g.w/2]){
    g.box(x,.51,0,.246,1.96,.246,oak)
    g.obstacle(x,0,.25,.25)
  }
  const leaf=run(1768,-5347,1765,-5348.11)
  for(let i=0;i<5;i++)leaf.box(0,.26+i*.233,0,leaf.w,.113,.074,'#907457')
  for(const x of [-1.47,1.47])leaf.box(x,.73,.05,.124,1.21,.114,oak)
  for(const y of [.3,1.18])leaf.box(-1.36,y,.123,.49,.072,.047,iron)
  leaf.beam(-1.49,.19,-.06,1.49,1.22,-.06,.095,oak)
  leaf.obstacle(0,0,leaf.w,.16)
  path([[1773,-5348],[1767,-5349],[1756,-5348],[1744,-5346]],2.68)
}

// Tree symbols on the western approach to Woodeaton, plots 90 and
// 94. Spacing follows the two groups and the gap at the footpath.
function treeLine(s){
  timber(s,[
    [1630,-5938,13],[1631,-5925,11],[1629,-5914,15],[1630,-5899,12],
    [1628,-5887,14],[1629,-5869,11],[1627,-5853,17],[1640,-5789,9],
    [1647,-5777,10],[1653,-5768,8],[1660,-5756,11],[1666,-5745,10],
    [1670,-5735,8],[1677,-5724,11],[1687,-5709,14],[1693,-5698,10],
    [1702,-5684,10],[1712,-5670,13],[1722,-5661,12],[1731,-5651,10],
    [1740,-5641,9],[1749,-5632,14],[1760,-5617,11],[1767,-5608,13],
    [1798,-5536,11],[1804,-5522,15],[1825,-5505,14],[1839,-5500,13],
    [1863,-5483,10],[1873,-5476,13],[1894,-5461,12],[1906,-5455,16],
    [1922,-5443,11]
  ].map(([a,b,h])=>[h>=14?'oak':'ash',a,b,h]))
}

export function sparseyFields(s){
  farmlandV2(s,{boundaries:sparseyEdges})
  sparsey()
  treeLine(s)
  path([[1781,-5514],[1794,-5476],[1793,-5451],[1784,-5405],[1773,-5348],
    [1767,-5308],[1754,-5276]],3.38)
}
