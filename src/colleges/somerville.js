import {somervilleService} from './somervilleService.js'
import {somervilleEntrance} from './somervilleEntrance.js'
import {somervilleWalton} from './somervilleWalton.js'
import {somervilleWest} from './somervilleWest.js'
import {somervilleWaltonGate} from './somervilleWaltonGate.js'
import {gravel,lawn,parcel,path} from '../landscape/cover.js'
import {boundary,seat} from './somervilleGarden.js'
import {broadleaf} from '../landscape/trees.js'

// 1900, after the 1898 hostel and before the Library (OXSCW17 §1.3.18–19).
// OS 25-inch north sheet, checked against Somerville Library's 1879 site
// plan and photographs of House and West in "Somerville College through the
// decades". The 1903 library, Maitland and Wolfson are outside this date.
// EA 1m DSM minus DTM for surviving ridges. Rear elevations, service
// buildings, planting and the lodge detail are inferred.
export function somerville(s){
  somervilleWalton()
  somervilleWest()
  somervilleEntrance()
  somervilleService()
  somervilleWaltonGate()
  grounds(s)
}

function grounds(s){
  // The north sheet postdates the open garden. Use the standing ward
  // as the middle length of boundary, meeting its two ends between the
  // windows. The turns past the laundry and the lodge are inferred.
  boundary(s,[[68.06,-552.92],[64.26,-562.08],[36.24,-552.56]])
  boundary(s,[[4.33,-536.705],[-13.66,-532.22],[-62.26,-493.09],[-66.74,-481.62],
    [-77.39,-478.81],[-78.09,-475.23],[-82.19,-473.99],[-113.51,-444.75],[-112.59,-443.59]])
  // Turn round the small outbuilding below the drive. Leave a strip
  // of daylight against the backs of the Radcliffe Row cottages.
  boundary(s,[[67.82,-522.17],[55.5,-519.21],[46.5,-513.93],[40.22,-510.79],[8,-499.1],
    [24,-465],[-46.4,-423.97],[-80,-403.55],[-84,-400],[-110.54,-426.20],[-113.928,-430.322]])
  parcel([[-105,-429],[-69,-455],[-71,-480],[-14,-528],[7,-500],[23,-465],[-84,-401]],lawn)
  parcel([[63,-559],[68,-545],[42,-526],[16,-514],[10,-535]],gravel)
  // The approach bends inside the lodge, then fans out to the porch.
  path([[74.46,-546.15],[70.65,-544.91],[63.45,-542.58],[59.72,-541.36],[42,-527.44],
    [12.87,-512.47],[9.53,-509.1],[5.93,-507.22],[-5,-502.5]],3.34)
  // Somerville Library, June 1918, Entrance. Leave a gravel apron
  // between the low buildings and Lane's covered door as well as the
  // south approach. The fork and its width are inferred.
  path([[42,-527.44],[35.2,-523.86],[31,-522.97],[25.38,-525.12],
    [19.63,-525.48],[14,-522.9],[12.67,-522.29]],2.92)
  path([[9.53,-509.1],[8.82,-509.05],[7.74,-511.41]],2.63)
  path([[-5,-502.5],[-1,-494],[1,-485],[1.38,-477],[-1,-470],[-30,-455],
    [-72,-428],[-79,-432],[-85.27,-440.38]],2.24)
  path([[-5,-502.5],[-13,-502],[-18,-505],[-22,-513],[-23,-516],
    [-63,-482],[-61,-472],[-62,-461],[-70.8,-457.6]],1.61)
  path([[-72,-428],[-68,-443],[-65,-451],[-62,-461]],1.56)
  path([[-117.86,-429.97],[-108.44,-437.41],[-99.81,-444.24],
    [-98.2,-448.55],[-94.13,-451.83],[-90.35,-453.28],[-86.71,-452.23]],2.41)
  // Pale walk alongside the cant in POX0150653 and below the
  // oriels in the June 1918 album, no. 11. Round the projecting
  // corner before turning in to the door under the middle oriel.
  path([[-85.27,-440.38],[-85.64,-440.83]],1.49)
  path([[-84.19,-438.99],[-76.37,-445.22],[-73.68,-446.65],[-68.87,-450.25],
    [-67.25,-452.23],[-67.61,-454.13],[-70.53,-458.06],[-71.67,-457.16]],2.61)
  seat()
  for(const [x,z,h] of [[56,-541,9],[51,-538,7],[46,-535,9],[31,-525,11],[26,-515,8],
    [21,-519,10],[15,-510,9],[6,-492,9],[-16,-498,12],[-10,-485,8],[-21,-502,9],
    [-33,-502,11],[-49,-483,7],[-55,-478,9],[-59,-466,8],[-61,-450,7],
    [-55,-422,9],[-21,-447,11],[-87,-418,8],[-93,-421,9]])broadleaf(s,x,z,h)
}
