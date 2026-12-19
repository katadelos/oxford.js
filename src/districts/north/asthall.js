import {run,face,shell,opening,stack,door,oak,pi,sides} from '../central/highSouthStone.js'
import {rubble,stoneRoof,ashlar,gabled,oriel,green} from './burfordStone.js'
import {house,barn,boundary} from './ducklington.js'
import {hedge} from './duckWest.js'
import {willow,broadleaf,tree} from '../../landscape/trees.js'
import {parcel,lawn,gravel,clay,path} from '../../landscape/cover.js'

// OS 25-inch SP2811, parcel 60 as Manor Farm. NHLE 1367680, E front
// towards St Nicholas. c.1908, before the dated 1916 entrance porch.
// EA DSM gives about 10 m to the main ridge. Original west openings,
// centre door surround and stack grouping inferred.
function manor(g){
  const f=run(-22320.4,-4879.7,-22320.7,-4909.1)
  const back=shell(f,10.62,6.24,3.78,rubble,stoneRoof)
  function hood(x,y,w){
    f.box(x,y,.15,w,.127,.329,ashlar)
    for(const k of sides)f.box(x+k*(w/2-.065),y-.137,.15,.13,.353,.26,ashlar)
  }
  door(f,0,1.25,2.61,oak)
  opening(f,0,4.72,1.72,1.43,3,0,ashlar)
  hood(0,5.69,2.19)
  for(const k of sides){
    for(const x of [5.33*k,11.47*k]){
      gabled(f,x,5.83,6.24,6.12,3.32,rubble)
      const attic=face(f,x,.198)
      opening(attic,0,7.31,1.55,1.16,3,0,ashlar)
      hood(x,8.06,1.99)
    }
    for(const y of [1.73,4.72]){
      opening(f,5.33*k,y,2.52,1.8,4,1,ashlar)
      hood(5.33*k,y+1.14,2.99)
      oriel(f,11.47*k,y,4.66,2.26,ashlar,1.23,4)
    }
    const x=11.47*k
    f.box(x,2.97,.52,3.29,6.24,1.18,rubble)
    f.box(x,6.13,.65,3.74,.51,1.42,ashlar)
    f.obstacle(x,.67,3.86,1.28)
    for(let i=-2;i<=2;i++)f.box(x+i*.84,6.55,1.22,.43,.405,.33,ashlar)
    stack(f,8.47*k,10.17,-5.41,4)
    stack(f,2.44*k,10.36,-5.41,3)
    for(const y of [1.72,4.61])opening(back,1.83*k,y,1.78,1.54,3,1,ashlar)
  }
  house([-22340.5,-4901,-22331.5,-4901],8.54,6.21,3.53,'sds','www',stoneRoof,'l')
  house([-22331.5,-4886,-22340.5,-4886],9.35,6.06,3.48,'www','www',stoneRoof,'r')
  barn([-22340,-4869,-22334,-4869],7.15,4.87,2.61,stoneRoof)
  barn([-22321,-4837,-22346,-4844],6.74,4.65,2.97,stoneRoof)
  const drive=[[-22305,-4795],[-22315,-4811],[-22318,-4827],[-22315,-4854],
    [-22315,-4890],[-22316,-4920],[-22323,-4927],[-22335,-4929],[-22343,-4922],
    [-22342,-4914],[-22327,-4912],[-22316,-4920]]
  parcel([[-22347,-4809],[-22343,-4918],[-22347,-4959],[-22311,-4940],[-22312,-4822],[-22304,-4799]],lawn)
  path(drive,2.93)
  path([[-22315,-4894],[-22321,-4894]],2.18)
  path([[-22318,-4827],[-22324,-4832],[-22340,-4837]],2.68)
  boundary([[-22314,-4790],[-22348,-4807],[-22349,-4830],[-22344,-4848]],1.18)
  hedge([[-22344,-4851],[-22345,-4904],[-22344,-4946]],1.47)
  for(const p of [[-22359,-4817,10.6],[-22374,-4825,12.5],[-22388,-4831,8.3],
    [-22396,-4847,10.4],[-22400,-4858,11.9],[-22417,-4894,12],[-22427,-4917,9.7],
    [-22419,-4942,10],[-22406,-4954,9],[-22386,-4968,11],[-22342,-4968,8.1],
    [-22350,-4953,11],[-22312,-4964,10.3]])broadleaf(g,...p)
  for(const p of [[-22408,-4985,7.1],[-22383,-4979,6.8],[-22360,-4982,5.7],
    [-22273,-4929,6.1],[-22216,-4941,7.8],[-22054,-5006,7.3]])willow(g,...p)
}

// School and the adjoining cottage plots. Roof breaks follow the 25-inch
// hatching and EA DSM. The classroom lights and inn sign are conjectural.
function school(){
  const f=run(-22157,-4829,-22174,-4835.9)
  shell(f,6.05,3.94,3.13,rubble,stoneRoof)
  for(const x of [-5.88,-1.5,2.88]){
    opening(f,x,2.26,2.19,2.26,3,2)
    f.box(x,3.56,.064,2.58,.157,.29,ashlar)
  }
  door(f,6.56,1.14,2.33,green)
  stack(f,7.75,6.99,-3,2)
  const end=face(f,-f.w/2,-3.025,-pi/2)
  opening(end,0,2.82,3.13,3.18,4,2)
  parcel([[-22189,-4841],[-22156,-4827],[-22159,-4813],[-22198,-4812]],clay)
  boundary([[-22156,-4826],[-22159,-4811],[-22193,-4810]],.97)
}
function inn(){
  // Three Horseshoes PH on the 25-inch map at the fork. Use the two
  // angled ranges either side of the inn court. No later extensions.
  const f=house([-22156,-4839.4,-22139,-4833.4],6.12,4.96,2.79,'wwdww','wwwww',stoneRoof)
  f.box(-3.38,4.32,.97,.137,.16,2.17,oak)
  f.beam(-3.38,3.56,.02,-3.38,4.3,1.1,.086,oak)
  for(const k of sides){
    const board=face(f,-3.38,1.42,k*pi/2)
    board.sign('THREE',0,3.9,.056,1.19,.36,green,ashlar)
    board.sign('HORSESHOES',0,3.54,.056,1.19,.36,green,ashlar)
  }
  house([-22123,-4834,-22101,-4844.7],5.28,4.64,2.56,'wwdwdw','w-ww-w',stoneRoof)
  barn([-22122,-4841,-22123,-4856],5.4,2.91,2,stoneRoof)
  barn([-22113,-4859,-22122,-4858],3.82,2.85,2.06,stoneRoof)
  barn([-22139,-4868,-22151,-4867],5.57,2.89,2.36,stoneRoof)
  barn([-22121,-4879,-22105,-4878],3.2,2.87,1.34,stoneRoof)
  house([-22097,-4877,-22086,-4876],7.35,4.71,2.49,'wdw','www')
  parcel([[-22137,-4832],[-22139,-4864],[-22124,-4864],[-22124,-4832]],gravel)
  hedge([[-22155,-4867],[-22159,-4845]],1.14)
}
export function asthall(g){
  manor(g)
  school()
  inn()
  // Vicarage and L-shaped service wing opposite the graveyard.
  house([-22224,-4848,-22258,-4861],7.19,5.27,3.04,'swsdssw','sssssss',stoneRoof,'lcr')
  house([-22244.42,-4848.05,-22247.03,-4841.22],12.71,5.34,3.19,'dw','ww',stoneRoof,'r')
  barn([-22257,-4864,-22265,-4867],4.19,3.13,2.22,stoneRoof)
  barn([-22262,-4870,-22258,-4879],4.39,3.32,2.31,stoneRoof)
  path([[-22277,-4852],[-22265,-4849],[-22245,-4836],[-22229,-4834],[-22223,-4843]],2.37)
  hedge([[-22279,-4831],[-22217,-4812],[-22207,-4849]],1.25)
  house([-22233,-4896,-22240,-4885],6.28,4.47,2.44,'wdww','ww-w')
  barn([-22227,-4885,-22214,-4883],5.6,3.31,1.71,stoneRoof)
  house([-22265,-4909,-22262,-4918],5.38,4.56,2.71,'dww','w-w')
  house([-22199,-4858.8,-22187,-4853.7],6.52,4.79,2.51,'wwdw','w-ww')
  house([-22205,-4837,-22204,-4846],5.53,4.6,2.47,'wdw','ww-')
  house([-22191,-4825,-22203,-4828],5.47,4.45,2.33,'wdw','w-w')
  barn([-22200,-4815,-22193,-4815],3.27,2.61,1.62,stoneRoof)
  house([-22156,-4853,-22156,-4860],7.15,4.31,2.27,'wd','ww')
  house([-22144,-4814,-22159,-4812],6.29,4.58,2.29,'wdwdw','w-w-w')
  house([-22153,-4770,-22146,-4778],5.98,4.55,2.57,'wdw','ww-')
  house([-22117,-4821,-22135,-4805],5.72,4.63,2.66,'wwdwdw','w-ww-w')
  barn([-22127,-4799,-22121,-4793],5.88,2.74,1.81,stoneRoof)
  house([-22054,-4849,-22065,-4845],7.61,4.51,2.65,'wdw','www')
  barn([-22058,-4836,-22064,-4834],4.25,2.78,1.87,stoneRoof)
  house([-22041,-4857,-22051,-4853],5.17,4.63,2.68,'dww','www')
  boundary([[-22213,-4811],[-22206,-4845],[-22203,-4853]],.83)
  boundary([[-22193,-4810],[-22145,-4804],[-22144,-4798]],.95)
  for(const p of [[-22233,-4837,7.2],[-22258,-4841,8.6],[-22222,-4824,7.1],
    [-22178,-4821,9.4],[-22200,-4850,10.35],[-22142,-4880,8.05],
    [-22096,-4827,7.3],[-22089,-4858,10.18],[-22119,-4807,6.35],
    [-22173,-4781,9.58],[-22162,-4765,7.38],[-22035,-4885,11.37]])tree(g,...p)
  // Two staggered lines of trees on the hill lane south of the farm.
  for(let i=0;i<6;i++)for(const k of sides){
    const a=-22287+i*14.9-5.2*k
    broadleaf(g,a,-4792+(a+22299)*.991+9.4*k,8.1+2.8*Math.sin(i*5.3+k),true)
  }
}
