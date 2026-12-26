import {somervilleService} from './somervilleService.js'
import {somervilleEntrance} from './somervilleEntrance.js'
import {somervilleWalton} from './somervilleWalton.js'
import {somervilleWest} from './somervilleWest.js'
import {somervilleWaltonGate} from './somervilleWaltonGate.js'
import {gravel,lawn,parcel,path} from '../landscape/cover.js'
import {run,sides} from '../architecture/range.js'
import {broadleaf} from '../landscape/trees.js'

// 1900, after the 1898 hostel and before the Library (OXSCW17 §1.3.18–19).
// OS 25-inch north sheet, checked against Somerville Library's 1879 site
// plan and photographs of House and West in "Somerville College through the
// decades". The 1903 library, Maitland and Wolfson are outside this date.
// EA 1m DSM minus DTM for surviving ridges. Rear elevations, service
// buildings, planting and the lodge detail are inferred.
export const somervilleViews=[
  ['Somerville College',80.4,-546.5,259,1.7,6],
  ['Walton House',4,-501,12,1.7,14],
  ['Somerville West',-67,-424,318,1.7,12],
  ['Somerville from above',-2,-390,340,95,-49]
]

export function somerville(s){
  somervilleWalton()
  somervilleWest()
  somervilleEntrance()
  somervilleService()
  somervilleWaltonGate()
  grounds(s)
}

// POX0150653, c.1895. Through the trees the far house is almost lost.
// The empty slatted seat on the grass fixes the scale of the space.
// Its exact position, like individual trees on the 1879 plan, is estimated.
function seat(){
  const f=run(-57.5,-454.6,-55.1,-456.4)
  const wood={ornament:'#78553c'},iron={ornament:'#403e36'}
  for(const k of sides){
    const x=k*1.07
    f.beam(x,-.05,.27,x,.45,.17,.064,iron)
    f.beam(x,-.05,-.19,x,.99,-.31,.068,iron)
    f.box(x,.413,0,.068,.075,.62,iron)
    f.beam(x,.41,.21,x,.69,.18,.051,iron)
    f.box(x,.692,-.04,.089,.059,.52,wood)
  }
  for(const z of [-.18,-.05,.08,.21])f.box(0,.48,z,2.58,.063,.114,wood)
  for(const y of [.64,.81,.98])f.box(0,y,-.159-y*.12,2.61,.113,.052,wood,0,0,-.12)
  f.obstacle(0,0,2.61,.6)
}

function grounds(s){
  function boundary(points){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[X,Z]=points[i],a=Math.atan2(z-Z,X-x),d=Math.hypot(X-x,Z-z)
      const u=(x+X)/2,v=(z+Z)/2
      s.box(u,.67,v,d+.13,2.62,.42,{role:'rubble',tint:'#bdab89'},a)
      s.box(u,1.98,v,d+.2,.16,.55,'#dfd1b3',a)
      s.obstacle(u,v,d,.42,a)
    }
  }
  boundary([[68.06,-552.92],[62,-567],[-14,-532.6],[-75,-483.7],[-113,-443.25]])
  boundary([[67.82,-522.17],[43,-515],[8,-499.1],[24,-465],[-84,-400],[-107,-429],[-106.89,-435.45]])
  parcel([[-105,-429],[-69,-455],[-71,-480],[-14,-528],[7,-500],[23,-465],[-84,-401]],lawn)
  parcel([[63,-559],[68,-545],[42,-526],[16,-514],[10,-535]],gravel)
  // The approach bends inside the lodge, then fans out to the porch.
  path([[74.46,-546.15],[70.65,-544.91],[63.45,-542.58],[59.72,-541.36],[42,-527.44],
    [12.87,-512.47],[9.53,-509.1],[5.93,-507.22],[-5,-502.5]],3.34)
  path([[-5,-502.5],[-1,-494],[1,-485],[1.38,-477],[-1,-470],[-30,-455],
    [-72,-428],[-79,-432],[-85.27,-440.38]],2.24)
  path([[-5,-502.5],[-13,-502],[-18,-505],[-22,-513],[-23,-516],
    [-63,-482],[-61,-472],[-62,-461],[-70.8,-457.6]],1.61)
  path([[-72,-428],[-68,-443],[-65,-451],[-62,-461]],1.56)
  path([[-117.86,-429.97],[-108.44,-437.41],[-99.81,-444.24],
    [-98.2,-448.55],[-94.13,-451.83],[-90.35,-453.28],[-86.71,-452.23]],2.41)
  seat()
  for(const [x,z,h] of [[56,-541,9],[51,-538,7],[46,-535,9],[31,-525,11],[26,-515,8],
    [21,-519,10],[15,-510,9],[6,-492,9],[-16,-498,12],[-10,-485,8],[-21,-502,9],
    [-33,-502,11],[-49,-483,7],[-55,-478,9],[-59,-466,8],[-61,-450,7],
    [-55,-422,9],[-21,-447,11],[-87,-418,8],[-93,-421,9]])broadleaf(s,x,z,h)
}
