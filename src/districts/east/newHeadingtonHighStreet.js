import {row,local,red,rubble,stock} from './newHeadingtonPlots.js'

// OS 25-inch SP5406. Jenkins, New High Street (1898 plan, 1911
// drapery and census entries), POX0105499/5500 (1967) and Graham
// POX0202702–4, 0202744 (1975). Retain the earlier masonry, not the
// later rendering and replacement joinery. Numbering is retrospective.
// The 1925 cinema and later north-end shops do not belong here.
const source='OS SP5406. Jenkins, New High Street. POX0105500, POX0202702–4, POX0202744.'
function plots(street,lines){
  for(const [name,a,b,A,B,n,depth,eaves,wall,style,yard,wing,changes] of lines)
    row(street+'/'+name,[a,b],[A,B],n,{source,depth,eaves,wall,style,yard,wing,landing:style!=='cottage',...changes})
}

export function newHighStreet(){
  const gate={setback:2.43},iron={setback:3.14,railing:true}
  plots('new-high-street',[
    ['hope',3390,-464,3387.2,-478,2,8.8,6.27,stock,'bay',18,4.19,iron],
    ['fair-view',3411.36,-485,3416.67,-462,4,8.4,5.55,red,'plain',16,3.9,{hand:-1}],
    ['woodman',3428.37,-435.3,3431.1,-424.57,1,11.32,6.18,stock,'square',12,4.43,{setback:7.84}],
    ['prospect',3429.1,-411.22,3431.67,-397.15,2,8.8,5.58,rubble,'plain',12,3.94,iron],
    ['31',3433.4,-392,3435.06,-383.07,1,9,5.72,local,'bay',9,3.71,iron],
    ['orchard-west',3409.54,-394,3407.11,-407.57,2,8.77,5.73,local,'bay',13,3.56,gate],
    // The chapel forecourt separates the west grocer from Southill.
    ['chapel-north',3421.86,-349,3419.82,-359.86,2,8.42,5.41,red,'bay',9,3.26,gate],
    ['24',3426.39,-332,3423.8,-345.14,2,8.26,5.98,local,'plain',12,3.53,
      {shops:{0:{trade:'jars',entry:1}},paint:'#484237'}],
    ['chapel-pair',3427.69,-321.14,3426.36,-330.56,2,7.21,5.08,rubble,'cottage',9,2.5],
    ['chapel-south',3431.62,-296.93,3430.12,-306.39,2,7.53,5.26,local,'bay',9,2.81,{hand:-1}],
    ['east-north',3438.26,-341.08,3439.83,-332,1,6.05,4.93,rubble,'cottage',12,2.21],
    ['east-pair',3440.34,-329.87,3442.47,-318.88,2,7.28,5.39,local,'plain',14,3.14],
    ['39',3442.84,-316.44,3445.29,-304.12,2,8.28,6.09,local,'plain',14,3.61,
      {shops:{1:{trade:'jars',entry:1}},paint:'#374639',side:1}],
    ['laundry',3436.91,-273.01,3434,-292.26,4,6.42,4.93,rubble,'cottage',14,2.43],
    ['southill',3439.83,-254.46,3436.91,-273.01,4,6.31,5.24,local,'plain',12,2.76,{landing:false}],
    // Left-hand extension 50A already present by 1911. Inferred painted
    // cases on either side of a single entrance, no conjectural legend.
    ['50-50a',3441.14,-246.68,3439.83,-254.46,1,6.78,5.96,local,'plain',10,3.52,
      {shops:{0:{entry:0,trade:'cloth'}},paint:'#483637'}],
    ['west-middle',3444.74,-226.27,3441.14,-246.68,4,6.39,5.18,local,'plain',10,2.74,{landing:false}],
    ['west-lower',3448.65,-205.04,3444.74,-226.27,4,6.19,5.04,local,'cottage',8,2.23],
    ['all-saints',3450.95,-192.38,3448.91,-203.78,2,7.3,5.39,red,'plain',4,2.51],
    ['east-yard',3444.82,-289.51,3447.45,-271.8,3,6.14,4.84,rubble,'cottage',8,2.28],
    ['east-stone',3451.62,-245.42,3454.13,-231,3,7.26,5.16,rubble,'cottage',13,2.37],
    ['east-brick',3454.62,-228.45,3457.06,-215.24,3,6.44,5.04,local,'plain',16,2.76,{landing:false}],
    ['east-long',3457.06,-215.24,3460.49,-196.99,4,6.12,5.16,local,'cottage',15,2.56],
    ['east-short',3460.49,-196.99,3462.52,-186.18,3,6.05,5.05,local,'cottage',15,2.32],
    // Jenkins, 59–65, indenture 22 Jan 1853: 18 ft for 63/65 together.
    // Four low cottages, no forecourt. The remaining half of the row
    // takes the same pitch. Only a narrow wash house behind each.
    ['59-65',3462.52,-186.18,3464.58,-175.4,4,5.36,4.39,rubble,'cottage',16,1.95,
      {hand:-1,rise:1.65,paint:'#534539'}],
    ['south-of-church',3457.53,-138.55,3454.7,-161.62,5,7.56,5.31,red,'plain',15,2.73,{landing:false}]
  ])
}

// Opposite saw-tooth backs south of East Road. Count the subdivisions
// from both lanes: two banks of roughly ten, not a single deep block.
// The adjoining school, Parish Room and Mission Room keep their plots.
export function newHeadingtonLanes(){
  plots('bateman-street',[
    ['west',3472,-299.61,3455.66,-296.31,3,5.6,4.67,rubble,'cottage',4,1.71],
    ['church',3504.62,-310.33,3487.07,-303.73,3,6.62,5.02,rubble,'cottage',9,2.11],
    ['east-a',3531.44,-316.61,3511.61,-312.31,4,7.61,5.27,local,'plain',11,2.78],
    ['east-b',3553.51,-321.39,3531.44,-316.61,5,7.44,5.21,local,'plain',11,2.68,{landing:false}],
    ['return',3590.11,-335.26,3571,-326.92,3,7.84,5.39,red,'plain',10,3.12]
  ])
  plots('windsor-street',[
    ['north-west',3511.68,-260.64,3533.14,-265.07,5,6.01,4.86,local,'cottage',11,2.28],
    ['north-east',3533.14,-265.07,3563.44,-272.83,6,6.12,4.98,local,'cottage',11,2.37],
    ['south',3551,-260.78,3520,-253.22,6,5.87,4.96,rubble,'cottage',10,2.28]
  ])
  plots('perrin-street',[
    ['north',3500.16,-228.7,3503.22,-218.01,2,6.38,4.93,local,'cottage',9,2.34],
    ['south-a',3508.78,-178,3504.64,-192.87,3,7.42,5.19,local,'plain',10,3.18],
    ['south-b',3515.37,-152.47,3510.03,-173.34,4,7.21,5.23,local,'plain',10,2.49,{landing:false}]
  ])
  plots('cross-street',[
    ['west',3540.14,-201.28,3515.08,-194.92,5,6.08,5.07,local,'plain',10,2.14,{landing:false}],
    ['east',3581,-214,3563,-208.87,3,7.1,5.05,red,'plain',9,2.52]
  ])
  plots('william-street',[
    ['west',3535.12,-154.43,3546.3,-156.63,2,6.42,5.09,rubble,'cottage',7,2.31],
    ['east',3578.03,-163.12,3596.54,-166.92,4,6.41,5.11,local,'cottage',9,2.45]
  ])
  plots('south-road',[
    ['east',3591.46,-244.37,3594.3,-230.65,2,8.59,5.31,local,'plain',12,3.44],
    ['lower',3600.69,-197.04,3605.84,-172.23,4,7.76,5.26,red,'plain',11,3.68]
  ])
}
