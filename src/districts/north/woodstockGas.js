import {site} from '../../core/site.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {run,iron,pi,slate,trim} from '../../architecture/range.js'
import {parcel,path,clay} from '../../landscape/cover.js'

// OS 25-inch SP4416 NW, north of Brook Hill. The two tank outlines
// measure 11 and 8.5 m across. Frames, lift levels and plant inferred
// from contemporary small gasworks. No later company name on the gate.
const source='OS 25-inch SP4416 NW, Woodstock Gas Co., Brook Hill'
const inferred='Tank frames, heights, building uses and masonry'
const brick=material('brick','#985e46'),cover=material('slate',slate)
function holder(id,a,b,r,h,n){
  const f=site(0,0,a,b),ring=[]
  for(let i=0;i<2*n;i++){
    const t=i*pi/n
    ring.push([r*Math.cos(t),r*Math.sin(t)])
  }
  const tank=building(f,{id:'woodstock/gas-'+id,period:1905,source,inferred,
    width:2*r,depth:2*r,eaves:h,wall:material('iron','#455653'),
    outline:ring.map(p=>f.survey(...p)),roof:{kind:'conical',rise:.54,cover}})
  tank.part('standards',{kind:'frame',count:n,height:7.8})
  f.footprintPolygon(ring)
  f.cyl(0,-.52,0,r,r,2.31,brick,2*n)
  f.cyl(0,h/2,0,r-.22,r-.22,h,'#455653',2*n)
  f.cyl(0,h+.27,0,.66,r-.22,.54,'#586660',2*n)
  for(let i=0;i<n;i++){
    const [x,z]=ring[2*i],[X,Z]=ring[(2*i+2)%ring.length]
    f.cyl(x,3.59,z,.086,.122,8.42,iron,8)
    f.obstacle(x,z,.24,.24)
    for(const y of [.62,4.12,7.62])f.beam(x,y,z,X,y,Z,.09,iron)
    for(const y of [.62,4.12])f.beam(x,y,z,X,y+3.5,Z,.053,iron)
  }
  for(let i=-3;i<=3;i++){
    const z=i*r*2/7
    f.obstacle(0,z,2*Math.sqrt(r*r-z*z),2*r/7)
  }
}

function works(id,ends,depth,eaves,rise,bays){
  const f=run(...ends)
  const {front,rear}=streetRange({id:'woodstock/gas-'+id,period:1905,source,inferred,
    depth,eaves,wall:brick,roof:{kind:'pitched',cover,rise}},f)
  for(let i=0;i<bays;i++){
    const x=f.w*((i+.5)/bays-.5)
    if(i===0)front.door({id:'works-door',x,width:1.88,height:2.58,paired:true,
      kind:'boarded',paint:'#35423d'})
    else front.opening({kind:'segmental',id:'light-'+i,x,y:eaves*.59,width:1.45,
      height:eaves*.55,lights:3,rows:4})
    rear.opening({kind:'fixed',id:'vent-'+i,x,y:eaves-.86,width:1.19,height:.78,lights:3,rows:2})
  }
  return front
}

export function woodstockGas(){
  parcel([[-6524,-10454],[-6443,-10474],[-6449,-10456],[-6477,-10448],[-6520,-10445]],clay)
  path([[-6485,-10439],[-6485,-10449],[-6488,-10456]],3.3)
  holder('large',-6464.8,-10458.9,5.47,5.35,12)
  holder('small',-6455,-10460.6,4.17,3.73,10)
  const retort=works('retort',[-6475.52,-10448.49,-6469.91,-10449.51],8.14,5.66,2.34,2)
  retort.cyl(1.04,6.18,-4.73,.58,.93,14.11,brick,12)
  retort.cyl(1.04,13.12,-4.73,.76,.79,.58,brick,12)
  retort.cyl(1.04,13.43,-4.73,.78,.78,.12,trim,12)
  // Deep west block against the north boundary. The smaller shed
  // steps back behind the entrance apron. Keep the dotted road clear.
  works('west',[-6509.42,-10446.74,-6499.6,-10447.48],10.06,5.26,2.34,3)
  works('shed',[-6499.59,-10447.6,-6488.11,-10448.52],2.41,3.29,1.32,3)
  // Isolated roof on the western strip. Its connection to the works is uncertain.
  works('west-store',[-6535.1,-10453.34,-6530.28,-10454.58],3.46,2.97,1.36,1)
  works('gate',[-6519.65,-10452.13,-6510.45,-10454.53],2.78,3.78,1.88,3)
}
