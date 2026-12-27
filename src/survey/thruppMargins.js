// Thrupp, 1904. OS 25-inch Thrupp inset (SP 477–486 153–163),
// Woodstock inset for the continuation past the old quarry. Two sheets
// meet across the south meadows. Plot 60 south of the wharf is one
// 18.491-acre field. The 60 above the turn is on the adjoining sheet.
// The orchard extents and drains follow the plate. Use of individual
// fields, gate spans, cuts, crops and age of the fruit are inferred.
export const cropAngle=-.80

const upperDrain=[[-2820,-9800],[-2804,-9773],[-2783,-9741],[-2768,-9702],
  [-2734,-9654],[-2702,-9631],[-2662,-9590],[-2665,-9578],[-2708,-9551],[-2712,-9546]]
const lowerDrain=[[-2886,-9135],[-2874,-9156],[-2831,-9143],[-2754,-9116],[-2655,-9078]]
const crossDrain=[[-2619,-9068],[-2585,-9058]]
const wetReturn=[[-2611,-8980],[-2585,-9027],[-2575,-9045],[-2559,-9074],[-2547,-9070],
  [-2500,-9045],[-2440,-9010],[-2429,-9007],[-2400,-9060]]
const meadHead=[[-2751,-8990],[-2737,-8990],[-2707,-8983],[-2670,-8972]]
const yardLine=[[-2701,-9414],[-2726,-9393],[-2665,-9358],[-2647,-9377]]
const line31=[[-2959,-9307],[-2969,-9325],[-2969,-9341],[-2966,-9357],[-2958,-9381],[-2945,-9407]]
const quarrySide=[[-3276,-9090],[-3267,-9043],[-3211,-8943],[-3156,-8872],[-3112.6,-8800]]

export const parcels=[
  // The cultivated side. Keep a corridor between the hedge and the
  // neighbouring plot for the road north from the guidepost.
  {id:'19',use:'arable',points:[[-3296,-9664],[-3169,-9573],[-3035,-9478],[-2989,-9440],
    [-3126,-9299],[-3196,-9226],[-3243,-9298],[-3262,-9348],[-3274,-9460]]},
  // Cut the high dry field before working down to the two wet returns
  // by the line. A possible sequence for one summer, not harvest records.
  {id:'35',use:'hay',angle:.62,cutDay:169,points:[[-3300,-9800],[-2960,-9800],[-2928,-9742],[-2895,-9676],
    [-2885,-9642],[-2894,-9555],[-2909,-9473],[-2947,-9412],[-2989,-9440],
    [-3035,-9478],[-3169,-9573],[-3296,-9664]]},
  {id:'31',use:'pasture',points:[[-3126,-9299],[-2989,-9440],[-2945,-9407],...line31.slice(0,-1).reverse(),
    [-3007,-9201],[-3028,-9223],[-3044,-9209],[-3067,-9246]]},
  {id:'30',use:'pasture',points:[[-3196,-9226],[-3126,-9299],[-3067,-9246],
    [-3124,-9186],[-3110,-9164],[-3096,-9143],[-3140,-9133]]},
  {id:'30-fruit',use:'orchard',points:[[-3162,-9182],[-3164,-9197],[-3150,-9212],
    [-3145,-9227],[-3133,-9229],[-3121,-9249],[-3114,-9244],[-3096,-9253],
    [-3090,-9247],[-3094,-9235],[-3148,-9182]]},
  {id:'38',use:'pasture',points:[[-2925,-9444],[-2901,-9478],[-2817,-9558],[-2790,-9515],
    [-2773,-9498],[-2811,-9461],[-2821,-9465],[-2830,-9454],[-2882,-9438],[-2901,-9440]]},
  {id:'43',use:'orchard',points:[[-2904,-9349],[-2836,-9417],[-2801,-9397],[-2877,-9321]]},
  {id:'25',use:'pasture',points:[[-3091,-9135],[-3056,-9152],[-3003,-9191],[-3015,-9160],
    [-3028,-9125],[-3033,-9111],[-3067,-9118],[-3079,-9127]]},
  {id:'23',use:'pasture',points:[...quarrySide,[-2947,-8800],[-3007,-8891],
    [-3022,-8939],[-3082,-9030],[-3128,-9111],[-3155,-9120],[-3237,-9111],[-3283,-9107]]},

  // The two banks of the canal serve different jobs. Keep the offside
  // turf low through the moorings opposite 43 and past the lift bridge.
  {id:'60',use:'pasture',points:[[-2999,-9134],[-2977,-9185],[-2949,-9214],[-2921,-9244],
    [-2889,-9274],[-2857,-9304],[-2826,-9334],[-2796,-9364],[-2765,-9394],[-2732,-9426],
    ...yardLine,[-2636,-9366],[-2643,-9255],[-2655,-9078],...lowerDrain.slice(0,-1).reverse(),[-2896,-9129]]},
  {id:'59',use:'hay',angle:.34,cutDay:190,points:[...lowerDrain,[-2667,-8970],...meadHead.slice().reverse(),
    [-2791,-9012],[-2857,-9051],[-2918,-9056],[-2919,-9078],[-2930,-9097]]},
  {id:'77',use:'pasture',points:[[-3008,-9100],[-2955,-9099],[-2931,-9097],
    [-2919,-9078],[-2918,-9056],[-2857,-9051],[-2791,-9012],[-2751,-8990],
    [-2912,-8937],[-2941,-8932],[-2964,-8926],[-2991,-8980],[-3009,-9050]]},
  {id:'74',use:'hay',angle:-.34,cutDay:177,points:[[-2961,-8919],[-2912,-8937],[-2751,-8989],
    [-2737,-8981],[-2670,-8962],[-2682,-8800],[-2901,-8800]]},
  {id:'56',use:'hay',angle:1.05,cutDay:195,points:[[-2597,-9358],[-2567,-9355],[-2542,-9343],
    [-2512,-9323],[-2452,-9287],[-2400,-9268],[-2400,-9060],[-2429,-9007],
    [-2440,-9010],[-2531,-9077],[-2569,-9089],...crossDrain.slice().reverse(),[-2615,-9190]]},

  // Thrupp Wide, above the right-angled turn. Wet grass on the narrow
  // spit between the cut and the river continues under the alders.
  {id:'north-60',use:'pasture',points:[...upperDrain,[-2740,-9560],[-2781,-9597],[-2819,-9684],[-2880,-9800]]},
  {id:'61',use:'hay',angle:.96,points:[[-2820,-9800],[-2736,-9800],[-2719,-9760],
    [-2703,-9737],[-2623,-9642],[-2617,-9642],[-2629,-9465],[-2673,-9502],
    [-2709,-9536],...upperDrain.slice(1,-1).reverse()]},
  {id:'wide-wet',use:'marsh',points:[[-2800,-9596],[-2782,-9573],[-2745,-9542],
    [-2729,-9527],[-2695,-9492],[-2704,-9484],[-2749,-9525],[-2784,-9564]]}
]

// The footpath rides the east side of 31. The holding is cut back to
// the lane at the Cross. Carry the rough side into the pasture.
export const boundaries=[
  {id:'31-cross',kind:'hedge',management:'trimmed',brush:-1,gaps:[[11,4.3]],
    points:[[-3008,-9208],[-2992,-9239],[-2965,-9290]]},
  {id:'31-fp',kind:'hedge',management:'laid',brush:-1,gaps:[[32,4.6]],points:line31},
  {id:'yard',kind:'hedge',management:'trimmed',brush:1,gaps:[[41,4.1]],points:yardLine},
  {id:'38',kind:'hedge',management:'overgrown',brush:1,gaps:[[21,5]],
    points:[[-2901,-9478],[-2876,-9502],[-2824,-9552]]},
  // The small paddock beside the towing path opens towards the yard.
  {id:'25',kind:'hedge',management:'laid',brush:-1,gaps:[[53,4.8]],
    points:[[-3034,-9117],[-3029,-9136],[-3009,-9184]]},
  // Retained timber on the double line above the quarry. Stop short
  // of the F.P. junction before the sharp bend into the mead.
  {id:'23',kind:'hedge',management:'laid',brush:-1,gaps:[[68,5]],points:quarrySide},
  {id:'upper-feed',kind:'ditch',gaps:[],points:upperDrain},
  {id:'59-60',kind:'ditch',gaps:[],points:lowerDrain},
  {id:'58',kind:'ditch',gaps:[],points:crossDrain},
  {id:'78',kind:'ditch',gaps:[],points:meadHead},
  // Leave a clear crossing for the F.P. coming under the railway.
  {id:'79',kind:'ditch',gaps:[[296,7]],points:wetReturn}
]

export const paths=[
  // Join Woodstock's worn F.P. below the old quarry at the sheet edge.
  {id:'campsfield',width:1.25,points:[[-3622,-8893],[-3569,-8892],[-3375,-9030],
    [-3283,-9107],[-3237,-9111],[-3196,-9117],[-3155,-9120],[-3142,-9124]]},
  {id:'19-fp',width:1.22,points:[[-3296,-9667],[-3168,-9576],[-3034,-9481],
    [-2987,-9443],[-2946,-9416],[-2939,-9411]]},
  // Stay just outside the field barn and run out to the side of the Wide.
  {id:'35-fp',width:1.24,points:[[-2921,-9449],[-2917,-9462],[-2911,-9477],[-2901,-9502],
    [-2894,-9555],[-2885,-9642],[-2895,-9676],[-2928,-9742],[-2956,-9800]]},
  {id:'74-fp',width:1.17,points:[[-2912,-8937],[-2841,-8894],[-2763,-8844],[-2691,-8800]]}
]
