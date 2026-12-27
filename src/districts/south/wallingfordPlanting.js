import {gardenTree,shrub,standard} from '../../landscape/trees.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {gravel,lawn,parcel,path} from '../../landscape/cover.js'
import {wallingfordLandscape} from './wallingfordLandscape.js'

// OS SU6089SE, c.1905–10. The island, hall and east kerb bound the
// open market in Taunt POX0119846 and POX0119839. Extend the worn surface
// to the thresholds and through the narrow returns between the shops.
export function marketGround(g){
  parcel([[9707,17085],[9748,17090],[9731,17166],[9694,17160]],gravel)
  path([[9756,17018],[9754,17030],[9750.73,17056.64],[9749.27,17061.04],
    [9745.97,17081.54],[9743.7,17094.73],[9741.14,17109],[9737.18,17131.86],
    [9736.34,17142.92],[9733.52,17147.83],[9730.59,17165.41],[9724,17198.73]],4.6)
  path([[9744,17057],[9751,17059],[9763,17060.5]],3.6)
  path([[9731,17145],[9736,17145.4],[9766,17145.9],[9779,17145.65],[9800,17145.05]],2.55)
  // St Martin's. Follow each line of thresholds independently where
  // the OS pavement narrows. The two island gaps lead into the courts.
  path([[9721,17020],[9721.4,17030],[9717.8,17034],[9710.6,17054],
    [9709.5,17061],[9705,17091]],3.48)
  path([[9731.4,17021],[9730.7,17029],[9727,17036],[9721,17054],
    [9719.8,17057],[9715.9,17086]],3.08)
  path([[9720,17055.55],[9724.9,17056.65],[9728,17057.1]],2.26)
  path([[9716,17077.53],[9720,17078.11],[9727,17079.09]],1.91)
  path([[9691,17167],[9687.6,17182],[9684.98,17200]],2.52)
  path([[9708,17088],[9704,17107],[9694,17151],[9691,17158]],4.2)
  path([[9699,17158],[9694,17181],[9691,17195],[9688,17203]],2.2)
  path([[9717,17185],[9716,17192],[9714,17203]],1.8)
  // SODC appraisal, Character Area 5, identifies one copper beech
  // south of St Mary's. EA DSM high point at 9709,17193. Its age is
  // unknown, so suggest a smaller tree within the old enclosure.
  parcel([[9696,17173],[9719,17177],[9714,17203],[9691,17200]],lawn)
  standard(g,9709,17193,8.4,'beech',{tint:0x875044})
  for(const [a,b,h] of [[9698,17198,1.4],[9700,17198,1.8],[9701.4,17198,1.2],
    [9696.5,17185,1.3],[9696.4,17186.3,1.6],[9707.3,17199.8,1.1]])shrub(g,a,b,h)
  // Inferred garden planting behind the inn yards and in the open
  // plots off Church Lane. No street trees along the market fronts.
  for(const [a,b,h] of [[9643,17066,10],[9634,17082,12],[9658,17085,8],
    [9659,17120,9],[9644,17128,12],[9639,17162,11],[9625,17171,9],
    [9769,17092,7],[9789,17081,9],[9779,17124,7],[9765,17169,8],
    [9830,17131,11],[9818,17150,9],[9825,17150,8]])gardenTree(g,a,b,h)
}

// Taunt POX0119823 (1890) and POX0119827 (1888), looking upstream
// towards St Peter's and the stages. The trees rise over the parapets,
// with lower thickets at the water. Keep the towpath and boat slides open.
// The orchard south of Bridge House follows SU6089SE tree marks.
export function riverGardens(g){
  wallingfordLandscape(g)
  // POX0064206 (6 May 1902), an open crown clear above the bridge
  // on one side and a lower, much denser group opposite. Keep the
  // surveyed bank trees and garden trees in one competing stand.
  // Species and pollarding are estimates. Leave the boat ramp bare.
  const trees=[]
  function group(species,points){
    for(const [a,b,height] of points)trees.push({
      species,a,b,height,seed:(Math.imul(a,73856093)^Math.imul(b,19349663))>>>0
    })
  }
  group('willow',[[9974,17050,13],[9976,17095,11],[9957,17177,14],
    [9999,16982,11],[10049,17012,10],[10036,17083,11],[10102,16951,13]])
  group('pollard',[[10030,17123,9]])
  group('alder',[[9966,17051,16],[9959,17066,12],[9960,17092,15],
    [10013,16959,13],[10053,16915,12],[10124,16845,11]])
  group('elm',[[9947,17038,13],[9961,16962,12],[9984,16943,10],
    [10065,17071,16],[10104,17085,18],[10141,17068,13],[10162,17099,19]])
  group('ash',[[10033,16944,9],[9995,16937,8],[9961,17031,12],[9970,17036,13],
    [9954,17047,11],[9971,17066,13],[9974,17079,9],[9970,17112,14],[9958,17126,13],
    [10031,16928,14],[10072,16895,15],[10090,16881,13],[10105,16862,14],[10142,16814,15]])
  group('maple',[[9917,17077,10],[9912,17085,8],[9912,17034,7],[9941,17050,8],
    [9986,16984,10],[9990,16985,8],[9982,16958,12],[9970,16955,11]])
  group('orchard',[[9889,17131,8],[9907,17140,7],[9890,17159,8],[9909,17163,6],
    [9913,17154,6],[9927,17163,7],[9878,17164,8],[9897,17173,6]])
  plantStand(g,trees)
  for(const [a,b,h] of [[9959,17029,2.3],[9961,17030,2.8],[9967,17032,2.5],
    [9973,17035,3.2],[9974,17038,2.6],[9973.7,17041,3.7],[9974.5,17044,2.5],
    [9977,17050,2.6],[9977,17053,3.8],[9978,17055,2.8],[9978,17059,1.7],
    [9979,17063,2.4],[9981,17069,2.1],[9982,17071,2.7],[9982,17073,2.4],
    [9912,17078,2],[9914,17078,2.4],[9919,17079,1.8],[9920,17081,1.6],
    [9988,16985,2.4],[9992,16985,3.1],[9994,16985,1.9],[9970,16959,2.5],
    [9980,16956,2.9],[9982,16956,3.2],[9998,16933,2.8],[10001,16932,3.3]])shrub(g,a,b,h)
}
