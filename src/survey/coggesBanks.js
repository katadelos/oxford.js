// 1913. NLS OS 25-inch SP3509, Witney inset. Crown Lane opens onto
// common 66. The two footbridges sit well south of the little drain in
// 176. Leave the whole bell of turf between them and the bend unplanted.
export const common=[
  [-15149,-3293],[-15138,-3335],[-15117,-3360],[-15106,-3386],
  [-15083,-3371],[-15066,-3364],[-15061,-3356],[-15073,-3330],
  [-15040,-3318],[-14988,-3326],[-14984,-3307],[-14963,-3285],
  [-14961,-3244],[-14985,-3239],[-15004,-3242],[-15019,-3225],
  [-15012,-3197],[-15017,-3168],[-15039,-3162],[-15071,-3155],
  [-15087,-3173],[-15141,-3199],[-15153,-3220],[-15157,-3258]
]

// 123, orchard on the moated island. 46a and 47 to the west are
// accounted for by the Crown Lane yards. Tree symbols indicate use.
// The width of the turning head beside the outfall is inferred.
export const moatOrchard=[
  [-14954,-3049],[-14936,-3044],[-14904,-3052],[-14897,-3031],
  [-14933,-3017],[-14949,-3028]
]
export const crownOrchard=[[-15188,-3111],[-15158,-3122],[-15147,-3098],[-15182,-3087]]

// The two dotted lines through 135 are a F.P. The field is undivided
// from the east side of Manor Lane to the turn in Cogges Hill.
export const hillHay=[
  [-14737,-3212],[-14661,-3293],[-14558,-3380],[-14510,-3350],
  [-14469,-3332],[-14418,-3295],[-14385,-3249],[-14372,-3200],
  [-14365,-3135],[-14372,-3079],[-14389,-2926],[-14390,-2827],
  [-14520,-2896],[-14534,-2922],[-14563,-2978],[-14677,-3100],
  [-14716,-3162]
]

export const allotmentEdge=[[-14865,-3281],[-14854,-3371],[-14847,-3456]]
export const driftEdge=[[-14683,-3093],[-14710,-3056],[-14761,-3015],
  [-14834,-2960],[-14841,-2949],[-14851,-2940]]
export const greenBacks=[[-13548,-3121],[-13478,-3167],[-13456,-3180],
  [-13450,-3176],[-13422,-3170],[-13396,-3167]]

// Keep the county traces out of these hand-worked plots and off the
// close returns. In particular the small-scale trace doubles back over
// the grids of beds in 173/187 and the cross-field path below the farm.
export const coggesMasks=[
  {points:common},{points:moatOrchard},{points:crownOrchard},
  {points:hillHay},
  {points:[[-14738,-3216],[-14694,-3257],[-14656,-3296],[-14653,-3299],
    [-14631,-3320],[-14588,-3355],[-14556,-3383]],width:14},
  {points:[[-14735,-3202],[-14571,-3141],[-14476,-3110],[-14359,-3089]],width:9},
  {points:[[-14701,-3147],[-14623,-3021],[-14534,-2922],[-14520,-2898],[-14387,-2830]],width:8},
  {points:[[-14892,-3270],[-14891,-3304],[-14867,-3434],[-14846,-3468],
    [-14777,-3555],[-14666,-3434],[-14757,-3353],[-14730,-3310],
    [-14783,-3265],[-14808,-3250],[-14835,-3259],[-14867,-3260]]},
  // The line across the rear of 168a and the smithy garden on the
  // small-scale trace would run over the filter beds and boundary wall.
  {points:[[-14673,-3436],[-14640,-3452],[-14592,-3411]],width:8},
  {points:[[-14748,-3361],[-14703,-3401],[-14672,-3428]],width:8},
  {points:allotmentEdge,width:8},
  {points:driftEdge,width:7},
  {points:[[-14426,-3404],[-14411,-3429],[-14395,-3452]],width:9},
  {points:[[-14230,-3357],[-14219,-3379]],width:7},
  {points:[[-14369,-3100],[-14366,-3137],[-14366,-3164]],width:9},
  {points:[[-14363,-3071],[-14369,-3028],[-14376,-2986]],width:12},
  {points:[[-13886,-3221],[-13886,-3226]],width:6},
  {points:[[-13808,-3188],[-13811,-3197]],width:6},
  // SP3709. Keep the 139 hay ground open to the field path from
  // Clementsfield. Follow the inside of the surveyed field margins.
  {points:[[-13806,-3176],[-13728,-3142],[-13635,-3121],[-13592,-3112],
    [-13580,-3060],[-13641,-3025],[-13716,-3001],[-13756,-2980],
    [-13799,-3040],[-13821,-3092],[-13824,-3139]]},
  {points:greenBacks,width:8}
]
