// Both sides of each working division share one survey, including
// the turn round Gaunthouse Mill meadow on SP4003.
export const rackBank=[[-10653,3478],[-10638,3467],[-10625,3457.5]]
export const millSide=[[-10445,3623],[-10434,3584],[-10431,3562],[-10435,3531],
  [-10455,3520],[-10453,3499],[-10449,3487]]
export const meadowBend=[[-10449,3487],[-10403,3451],[-10388,3455],[-10371,3436],
  [-10361,3418],[-10364,3409],[-10377,3398]]
export const northTie=[[-10377,3398],[-10341,3375],[-10292,3320]]
export const millDrain=[[-10554,3380],[-10518,3369],[-10497,3370],[-10452,3379],
  [-10440,3367],[-10428,3385],[-10415,3392],[-10402,3387],[-10377,3398]]

// OS SP38/39/40 02–04, 1910. Of the Vale generated traces, 197 touch
// the inset. Keep the long hedges and standards. The short runs below
// pick up missed field ends on the road or a ditch under tree symbols.
// Thorn management and the positions of individual gates are inferred.
function limits(){
  const haw={hawthorn:9,blackthorn:1}
  const mix={hawthorn:6,blackthorn:2,hazel:2}
  const boundaries=[]
  function bank(kind,points,management,species,brush,gaps=[]){
    boundaries.push({id:boundaries.length,points,gaps,kind,management,species,brush})
  }
  const hedge=(points,species=haw,management='trimmed',brush=1,gaps)=>bank('hedge',points,management,species,brush,gaps)
  const ditch=points=>bank('ditch',points)
  const rail=points=>bank('fence',points)

  // The broken shoulders of 232 and 233. Keep the side lane opposite,
  // and the pump and yard of 247 open. Ends meet the hanging posts.
  hedge([[-12345,2152],[-12338,2169],[-12333,2184],[-12332,2198],[-12333,2206],[-12338.34,2220.03]],haw,'laid',-1)
  hedge([[-12339.66,2223.97],[-12352,2257],[-12370,2295]],mix,'trimmed',-1)
  hedge([[-12463,2544],[-12467,2556],[-12498.39,2632.16]],mix,'laid',-1)
  hedge([[-12499.99,2636],[-12505,2649],[-12517,2684],[-12521,2697]],haw,'trimmed',-1)
  // The two ends of the field share the long NW–SE drilling direction.
  hedge([[-11804,2777],[-11799,2770],[-11766.8,2727.48]],haw,'trimmed',-1)
  hedge([[-11764.28,2724.16],[-11725,2673]],mix,'laid',-1)
  hedge([[-11382,3980],[-11338.76,4022.9]],mix,'trimmed',-1)
  hedge([[-11335.82,4025.84],[-11296,4065]],haw,'laid',-1)
  // The lower closes between the two arms of the former common.
  // Ditches at 24/32 and 45, with an unbanked crossing between 30–31.
  ditch([[-11408,3971],[-11355,4024],[-11288,4091],[-11234,4140]])
  hedge([[-11539,3859],[-11521,3870]],mix,'overgrown',-1)
  hedge([[-11452,3919],[-11415,3948],[-11405,3958]],haw,'laid',-1)
  hedge([[-11266,4094],[-11240,4117]],haw,'trimmed',-1)
  // South of 124, the lane runs between two unconnected long closes.
  hedge([[-12426,3625],[-12336,3500]],mix,'overgrown')
  hedge([[-12273,3431],[-12220,3357]],haw,'trimmed')
  hedge([[-12243,3199],[-12221,3226],[-12189,3257]],haw,'trimmed',-1)
  // Malthouse paddock backs. POX0200486 (pre-1914) shows a rail
  // division, mature open trees and short uneven turf beside barns.
  // Its precise viewpoint is not established.
  rail([[-12714,2950],[-12735,2924],[-12726,2892]])
  rail([[-12723,2887],[-12715,2861]])
  hedge([[-12928,3296],[-12882,3255]],mix,'laid')
  hedge([[-12957,3325],[-13027,3397]],haw,'trimmed',-1)
  // The meadow-side of the school walk. Leave the junction of both
  // footpaths entirely clear, including the turn towards the churchyard.
  rail([[-11317,2985],[-11289,3005],[-11255,3030]])
  rail([[-11323,2993],[-11262,3046]])
  hedge([[-11278,3089],[-11355,3031]],mix,'laid')
  ditch([[-11100,2619],[-11095,2698],[-11085,2752],[-11076,2828]])
  ditch([[-11032,2409],[-11009,2452],[-10983,2496]])
  ditch([[-10807,3095],[-10707,3027]])
  ditch([[-10608,2794],[-10580,2863],[-10545,2892],[-10524,2936]])
  ditch([[-10454,3078],[-10301,3019]])
  ditch([[-10587,4184],[-10531,4209],[-10455,4230]])

  // SP3903, 207. Fruit close above the mill house. Leave the corner
  // facing the sheds open and the sluice side accessible from the leat.
  rail([[-11379,2603],[-11425,2639],[-11393,2677],[-11375,2666]])
  rail([[-11370,2663],[-11354,2653]])
  // POX0200392 (1890–1900), a slender stock fence seen behind the
  // cut willows from the Rectory walk. End well below the road bridge.
  rail([[-11129,2927],[-11114,2972],[-11089,3001]])
  rail([[-11085,3006],[-11054,3043]])

  // SP4003. The division of 91/88 slants up to the footbridge.
  // Its thorn stops short of the plank approach. Stock could turn
  // either side of it here without taking the narrow deck.
  hedge(rackBank,haw,'laid')
  // 6 ft R.H. on the meandering parish line between 165 and the
  // mill closes. Follow the single root line of the hedge.
  // The bend to the east encloses a tongue of 90. Set the brush away
  // from the cart turn and keep the approach to field 164 open.
  hedge(millSide,mix,'trimmed',-1,[[19,4.35]])
  hedge(meadowBend,mix,'overgrown',-1)
  hedge(northTie,haw,'laid',-1,[[32,4.6]])
  ditch(millDrain)
  return boundaries
}

export const standlakeBanks=limits()
export const standlakeMasks=[
  ...standlakeBanks.map(({points})=>({points,width:13})),
  // The Vale trace follows lettering into 204, then again through the
  // middle of 195. Keep the long outer divisions and the orchard at 189.
  {points:[[-11336,2638],[-11304,2654],[-11227,2652],[-11215,2699],[-11308,2699]]},
  {points:[[-11283,2745],[-11212,2760],[-11196,2799],[-11177,2802],
    [-11130,2856],[-11142,2876],[-11211,2833],[-11267,2773]]},
  {points:[[-11153,2913],[-11129,2927],[-11074,2950],[-11005,3022],
    [-10950,3082],[-10961,3124],[-11058,3059],[-11126,2983]]},
  // The machine trace steps into 91/88 and loops around the acreage
  // labels and the mill yard in 90. No barrier on the F.B. line or leat.
  {points:[[-10719,3347],[-10659,3353],[-10613,3390],[-10608,3469],
    [-10643,3484],[-10734,3392]]},
  {points:[[-10573,3377],[-10507,3357],[-10438,3352],[-10343,3418],
    [-10395,3473],[-10531,3516]]},
  {points:[[-10502,3597],[-10519,3575],[-10521,3536],[-10530,3512]],width:14}
]
