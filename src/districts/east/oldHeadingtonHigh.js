import {masonry} from '../../architecture/materials.js'
import {face,run,arch,opening,stack,door,trim,oak,slate,pane,pi,sides} from '../../architecture/range.js'
import {tree} from '../../landscape/trees.js'
import {parcel,path,lawn} from '../../landscape/cover.js'
import {stone,buff,brick,red,lime,green,tile,shell,house,sign,boundary,gable,bay,sash,outbuilding} from './oldHeadingtonFabric.js'

// The corner as in Jenkins, Headington History, Old High Street looking
// south c.1905 and north (postmark 1907). Keep Linden Cottages until 1908
// and the little rubble cottages by the chapel until 1916. Kelly's 1890,
// Headington, Post & M.O.O., and Jenkins, Headington's second post office
// (1874–1915). The premises were the Rudds' grocer's shop.
function elm(s){
  const post=run(3541.77,-1072,3539.13,-1083.74)
  shell(post,8.85,5.31,2.27,red,slate)
  for(const x of [-5.17,-1.92,1.78,5.13])sash(post,x,4.11,1.01,1.43)
  for(const x of [1.78,5.11])sash(post,x,1.49,1.02,1.41)
  post.box(-3.51,1.52,.093,4.53,1.9,.15,green)
  opening(face(post,0,.16),-3.85,1.58,3.58,1.44,4,1,lime)
  door(post,-.73,1.22,2.28,green)
  sign(post,'POST OFFICE',5.27,2.88,-2.89)
  for(const k of sides){
    post.box(0,2.86+k*.15,.05,post.w,.078,.12,trim)
    stack(post,k*5.89,7.58,-4.4,3,red)
  }
  sash(face(post,post.w/2,-4.41,pi/2),-.68,4.04)
  house(3541.53,-1060.54,3540,-1071.88,6.43,4.94,2.14,brick,2)
  house(3542.94,-1045.8,3541.61,-1060.47,9.14,5.7,2.49,buff,2)
  const poor=house(3545.6,-1009.7,3544.93,-1024.27,5.96,2.54,2.66,stone,2)
  for(const x of [-4.64,.45,4.53]){
    const dormer=face(poor,x,-.47)
    dormer.box(0,3.26,-.45,1.24,1.1,1.41,buff)
    opening(face(dormer,0,.256),0,3.22,.97,.86,2)
    gable(dormer,0,1.52,3.69,.56,buff,1.31)
  }
  house(3545.94,-994.28,3545.72,-1009.64,6.76,4.6,2.18,brick,3)
  outbuilding(3526.35,-996.1,3545.18,-996.83,5.9)
  outbuilding(3525.93,-997.2,3526.2,-1007,4.4)

  // 1901 Baptist chapel, long wall parallel to the street and narrow
  // segmental arched lights. Door and shallow hood at the north end.
  const chapel=run(3544.88,-1024.38,3544.37,-1042.59)
  shell(chapel,18.06,5.38,4.81,brick,slate)
  for(const x of [3.72,-.43,-4.62,-7.41]){
    const w=1.62
    opening(chapel,x,3.01,w,2.44,3,2,lime)
    for(let i=0;i<5;i++)chapel.box(x,4.2+i*.058,.08,w*(1-(i/5)**2),.09,.09,pane)
    arch(chapel,x,4.23,.91,.32,.14,.141,trim)
  }
  door(chapel,7.2,1.24,2.77,oak)
  arch(chapel,7.2,2.82,.78,.41)
  chapel.box(7.2,3.43,.164,2.11,.19,.67,buff)
  for(const k of [-8.9,-1.72,8.9])chapel.box(k,2.64,.14,.46,5.39,.32,red)

  // Mather's Farmhouse, Jenkins's pre-war card looking into Barton Lane.
  const m=house(3561.02,-1092.54,3576.1,-1091.75,7.44,5.22,3.7,stone)
  house(3568.13,-1110.36,3564.72,-1099.82,6.52,5.01,3.53,stone)
  const side=face(m,-m.w/2,-3.64,-pi/2)
  masonry(side,.13,3.82,.31,1.6,8.84,.99,stone,0,'ashlar')
  side.box(.13,8.41,.31,1.04,1.6,.85,buff)
  for(const k of sides)for(const y of [1.47,4.12])opening(side,k*2.15,y,1.15,1.32,2)
  boundary([[3561,-1092.31],[3575,-1091.91]],.34,true)

  const black=house(3572.46,-1081.94,3558.57,-1081.92,7.57,5.02,3.06,lime)
  sign(black,'BLACK BOY',4.64,2.84)
  outbuilding(3556.51,-1079.81,3555.57,-1063.54,5.54,3.12,2.19)
  outbuilding(3571.3,-1068.82,3562.47,-1069.23,4.22)
  tree(s,3552.81,-1077.33,17)
  house(3555.43,-1060.92,3556.56,-1046.8,6.42,4.19,2.23,stone,3)
  outbuilding(3562.32,-1059.82,3562.41,-1049,5)
  const lindens=house(3557.52,-1039.89,3557.98,-1012.25,9.47,6.27,3.19,buff)
  for(const x of [-9.73,9.73])bay(lindens,x,5.43,2.51)
  house(3583.68,-1039.73,3566.44,-1039.73,6.4,5.08,2.26,stone)
  tree(s,3562.28,-1004.87,13)
  boundary([[3557.65,-1012],[3557.66,-992]],1.57)
  outbuilding(3557.7,-996.47,3584.13,-996.25,5.92)
}

// Jenkins, Monkton Cottage c.1905, and the reverse view, Headington House
// Lodge. Preserve both wicket gates and the bay-windowed return opposite.
function croft(s){
  const cottage=run(3532.77,-894.18,3545.38,-894.56)
  shell(cottage,6.52,4.03,3.19,stone,tile,true)
  for(const x of [-4.15,0,4.15]){
    opening(cottage,x,3.49,1.28,.84,3)
    if(x)opening(cottage,x,1.22,1.58,1.08,3)
    stack(cottage,x,7.05,-3.19,1,brick)
  }
  door(cottage,0,.99,2.05,green)
  house(3545.43,-900.91,3545.4,-909.9,5.09,3.48,2.03,stone)
  outbuilding(3536.98,-913.08,3535.47,-923.91,4.83)
  outbuilding(3545.59,-917,3545.31,-931.38,4.18)
  outbuilding(3533.09,-976.21,3532.66,-983.3,5.18)
  for(const [a,A] of [[3533,3536.32],[3537.53,3540.03],[3541.11,3545.03]])boundary([[a,-892.14],[A,-892.33]],.69)
  boundary([[3545.03,-892.29],[3545.61,-915],[3546.49,-950],[3546.13,-985]],1.66)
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

  const pair=house(3579.23,-879.77,3560.44,-879.88,10.08,5.77,2.98,brick,3,'bay')
  const end=face(pair,pair.w/2,-5,pi/2)
  bay(end,1.44,5.37,2.83)
  for(const y of [1.47,4.26])sash(end,-2.57,y,.91,1.33)
  house(3556.73,-872.89,3552.4,-850.72,6.75,4.55,2.07,stone,4)
  outbuilding(3553.94,-848.59,3552.38,-834.87,4.52)
  outbuilding(3568.89,-843,3580.49,-843,6.29,3.79)
  house(3549.2,-817.74,3544.82,-791.67,6.15,4.77,2.47,red,5)
  boundary([[3551.85,-833.93],[3549.48,-818.37]],1.38)

  // The British Workman, north of North Place, and the service ranges
  // of Bury Knowle (Jenkins, Bury Knowle Outbuildings, 1876 plan).
  house(3558.31,-910.69,3558.08,-893.34,9.89,5.67,2.91,red,3)
  house(3558.17,-933.02,3558.23,-922.98,19.6,5.57,3.28,stone)
  house(3557.32,-987.56,3557.68,-943.81,5.67,4.56,2.51,stone,8)
  outbuilding(3563.2,-953.16,3580,-953.65,7.73)
  outbuilding(3579,-944.55,3579.07,-933.83,5.27)
  outbuilding(3571.11,-918.6,3598.78,-919.8,6.63)
  outbuilding(3584.61,-901.07,3594.32,-901.61,6.11)
  boundary([[3557.79,-910.79],[3557.72,-922.81]],1.12)
  boundary([[3557.87,-933.22],[3557.86,-943.75]],1.53)
  boundary([[3557.7,-892.58],[3580.32,-892.12]],.42,true)
  parcel([[3531,-891],[3553,-895],[3580,-890],[3580,-883],[3531,-881]],lawn)
  path([[3531,-888],[3547,-888],[3579,-886]],5.64)
}

export function oldHigh(s){
  elm(s)
  croft(s)
}
