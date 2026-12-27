import {villageEnd,northPlace,monkton} from './oldHeadingtonOldHigh.js'
import {masonry} from '../../architecture/materials.js'
import {face,run,opening,stack,door,trim,oak,slate,iron,pi,sides} from '../../architecture/range.js'
import {tree} from '../../landscape/trees.js'
import {parcel,path,lawn} from '../../landscape/cover.js'
import {stone,buff,red,lime,shell,house,boundary,gable,bay,outbuilding} from './oldHeadingtonFabric.js'

// The corner as in Jenkins, Headington History, Old High Street looking
// south c.1905 and north (postmark 1907). Keep Linden Cottages until 1908
// and the little rubble cottages by the chapel until 1916. Kelly's 1890,
// Headington, Post & M.O.O., and Jenkins, Headington's second post office
// (1874–1915). The premises were the Rudds' grocer's shop.
function elm(s){
  villageEnd(s)
  // Mather's Farmhouse, Jenkins's pre-war card looking into Barton Lane.
  const m=house(3561.02,-1092.54,3576.1,-1091.75,7.44,5.22,3.7,stone)
  house(3568.13,-1110.36,3564.72,-1099.82,6.52,5.01,3.53,stone)
  const side=face(m,-m.w/2,-3.64,-pi/2)
  masonry(side,.13,3.82,.31,1.6,8.84,.99,stone,0,'ashlar')
  side.box(.13,8.41,.31,1.04,1.6,.85,buff)
  for(const k of sides)for(const y of [1.47,4.12])opening(side,k*2.15,y,1.15,1.32,2)
  boundary([[3561,-1092.31],[3575,-1091.91]],.34,true)

}

// Jenkins, Monkton Cottage c.1905, and the reverse view, Headington House
// Lodge. Preserve both wicket gates and the bay-windowed return opposite.
function croft(s){
  monkton()
  outbuilding(3536.98,-913.08,3535.47,-923.91,4.83)
  outbuilding(3545.59,-917,3545.31,-931.38,4.18)
  outbuilding(3533.09,-976.21,3532.66,-983.3,5.18)
  for(const [a,A] of [[3533,3536.32],[3537.53,3540.03],[3541.11,3545.03]])boundary([[a,-892.14],[A,-892.33]],.69)
  for(const [x,hand] of [[3536.92,-1],[3540.57,1]]){
    const f=run(x-.5,-892.23,x+.5,-892.23)
    const u=hand*.496
    for(let i=0;i<6;i++)f.box(u,.544,-.119-i*.173,.031,.992,.031,iron)
    for(const y of [.17,.931])f.box(u,y,-.572,.05,.056,.964,iron)
    f.obstacle(u,-.572,.05,.97)
    path([[x,-889.37],[x,-892.23],[x,-894.11]],.914)
  }
  boundary([[3545.03,-892.29],[3545.21,-894.56]],1.66)
  boundary([[3545.39,-909.91],[3545.61,-915],[3546.49,-950],[3546.13,-985]],1.66)
  boundary([[3533,-893.23],[3530.72,-925],[3528.51,-950],[3526.36,-977]],1.48)
  const lodge=run(3538.57,-869.46,3536.4,-878.75)
  shell(lodge,7.25,5.06,3.01,stone,slate)
  gable(lodge,-2.18,4.68,4.86,3.25,stone,5.69)
  bay(lodge,-2.17,2.66,2.72)
  opening(face(lodge,0,.12),-2.15,4.27,1.17,1.51,2,2,lime)
  opening(lodge,2.33,4.14,1.38,1.12,3,1,lime)
  door(lodge,2.38,.99,2.15,oak)
  stack(lodge,1,7.86,-3.32,3,red)
  for(const k of sides)lodge.beam(-2.18+k*1.14,6.41,.32,-2.18-k*.57,5.6,.32,.108,lime)
  boundary([[3540,-880],[3542.27,-869.32]],.64,true)
  for(const z of [-865.8,-861.13]){
    const pier=run(3541.6,z,3542.5,z)
    masonry(pier,1,1.02,0,.782,2.85,.78,buff,0,'ashlar')
    pier.box(1,2.47,0,1.02,.21,1.02,trim)
    pier.ball(1,2.91,0,.24,.39,.24,buff)
    pier.obstacle(1,0,.84,.84)
  }
  tree(s,3535,-856,14)
  boundary([[3542.2,-860.85],[3536.64,-832.68],[3513,-820]],2.25)

  northPlace()
  parcel([[3531,-891],[3553,-895],[3580,-890],[3580,-883],[3531,-881]],lawn)
  path([[3531,-888],[3547,-888],[3579,-886]],5.64)
}

export function oldHigh(s){
  elm(s)
  croft(s)
}
