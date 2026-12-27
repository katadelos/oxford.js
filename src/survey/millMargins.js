import {ridgeLines,ridgeWalks,fruit54} from './leighCloses.js'
import {compartments,grip126} from './tubHole.js'

// Heights and laying directions inferred. The banks below the quarry
// are left to run up, the short returns cut low beside the board ends.
const field=(points,brush=1)=>({points,management:'laid',height:1.28,width:.82,brush})
const bank=points=>({points,management:'overgrown',height:1.76,width:1.4,brush:1})
const short=points=>({points,management:'trimmed',height:1.01,width:.82,brush:1})
const meadow=points=>({points,management:'laid',height:1.23,width:.94,brush:1})
const drain=points=>({points,management:'overgrown',height:1.52,width:.94,brush:-1})
const board=points=>({points,management:'trimmed',height:1.02,width:.94,brush:1})

// OS 25-inch SP3410–3510. The footway inland from the bathing place
// threads the two short returns. Leave the quarry mouth and all the
// breaks in the riverward boundary open. 1904 management inferred.
export const bathingCloses=[
  // 203. The first 90 m are the mapped drain itself. Return up the
  // dry lip where the line parts from the water towards the footboard.
  field([[-16202,-4126],[-16175,-4133],[-16151,-4139]]),
  bank([[-16111,-4128],[-16119,-4078],[-16113,-3972],[-16101,-3916],[-16062,-3824]]),
  field([[-16100,-3917],[-16063,-3931],[-15908,-3952],[-15883,-3809]]),
  bank([[-15906,-3956],[-15911,-4013],[-15904,-4076],[-15886,-4121]]),
  short([[-15944,-4162],[-15928,-4151]]),
  field([[-15882,-4146],[-15818,-4092],[-15767,-4046]],-1),
  field([[-15746,-4014],[-15708,-3955],[-15660,-3914]],-1),
  field([[-15661,-4170],[-15637,-4118],[-15592,-4110],[-15563,-4119]]),
  short([[-15484,-3974],[-15427,-4042],[-15407,-4053]]),
  field([[-15387,-4024],[-15350,-4002],[-15307,-3960],[-15395,-3852]]),
  short([[-15292,-3941],[-15319,-3909],[-15352,-3862],[-15338,-3818]]),
  field([[-15239,-3903],[-15284,-3850],[-15302,-3824],[-15328,-3785]])
]

// SP3510, rear of Mill Street. Interpret the lines inside 87 as
// low hedges. Leave the mapped break before the S.D. enclosure
// and the approach to the F.B. across the pasture to its north.
export const millStreetCloses=[
  {points:[[-15377.9,-3737.5],[-15371.2,-3759.9],[-15334,-3745.4]],height:1.08,management:'laid',brush:-1,width:.79},
  {points:[[-15320.9,-3734.1],[-15325.7,-3723.2],[-15329.8,-3709.1]],height:1.13,management:'laid',brush:1,width:.79},
  {points:[[-15291.4,-3724.7],[-15293.3,-3716.6]],height:.93,management:'trimmed',brush:-1,width:.79}
]

// OS XXXI.12, SP3508–3608. One boundary each side of the rail
// crossing. Break the long returns at the two eastern footboards.
// Carry the division to the railway as a grass bank. The first
// six metres are on the embankment shoulder near the girder bridge.
export const railToe=[[-14816,-2195],[-14814.56,-2189]]
export const moorsCloses=[
  meadow([[-15587,-2375],[-15532,-2211],[-15523,-2179],[-15519,-2146]]),
  meadow([[-15528,-2286],[-15474,-2292]]),
  meadow([[-15451,-2274],[-15364,-2097]]),
  meadow([[-15385,-2361],[-15300,-2159],[-15258,-2008],[-15223.3,-1883.2]]),
  board([[-15222.1,-1878.9],[-15206,-1821]]),
  meadow([[-15360,-2316],[-15143,-2334]]),
  meadow([[-15506,-2126],[-15483,-2048]]),
  drain([[-15485,-2035],[-15453,-1992],[-15400,-1917],[-15340,-1851]]),
  // Emma’s Dike is itself the division past 224. Follow the
  // receding east bank, with no second hedge in the bed of the dike.
  drain([[-15336.8,-1847.4],[-15330,-1840],[-15307,-1812]]),
  meadow([[-15486,-2042],[-15385,-2090],[-15315,-2101]]),
  meadow([[-15306,-2104],[-15283,-2107]]),
  meadow([[-15419,-1940],[-15354,-1981],[-15345,-1966],[-15261,-1990]]),
  board([[-15343,-1850],[-15241,-1893]]),
  meadow([[-14922,-2195],[-14922,-2095]]),
  meadow([railToe[1],[-14759,-1957],[-14665,-1953],[-14622,-1934]]),
  board([[-14921,-1789],[-14919.47,-1599]]),
  board([[-14919.43,-1594.2],[-14919,-1541]]),
  meadow([[-14908,-1659],[-14777,-1676]]),
  meadow([[-14907,-1656],[-14866,-1534],[-14828,-1406]]),
  meadow([[-14922,-2079],[-14922,-1812]]),
  drain([[-15128,-1596],[-15097,-1560]])
]

// Keep the dotted cross-field tread clear through both halves of the
// double grip, and protect the F.B.s beside Apley Barn and the bathing
// place. The surveyed plantations at Tub Hole have their own timber.
export const millMargins=[
  ...ridgeLines.map(({points})=>({points,width:9})),
  ...ridgeWalks.map(({points})=>({points,width:6})),
  {points:fruit54},
  {points:[[-12365,-6404],[-12275,-6400],[-12284,-6240],[-12373,-6240]]},
  ...compartments.map(points=>({points})),
  {points:grip126,width:8},
  ...bathingCloses.map(({points})=>({points,width:8})),
  ...millStreetCloses.map(({points})=>({points,width:7})),
  ...moorsCloses.map(({points})=>({points,width:12})),
  {points:[[-15307,-1812],[-15209,-1691],[-15128,-1596]],width:10},
  {points:[[-16294,-4128],[-16234,-4118],[-16202,-4126]],width:10},
  {points:[[-15654,-1634],[-15561,-1714],[-15374,-1879]],width:12},
  {points:[[-16548,-4163.4],[-16520.8,-4158.1],[-16518.7,-4174.9]],width:10},
  {points:[[-16430.6,-4156.8],[-16413.9,-4158.5],[-16380,-4150.4],[-16300,-4133.1]],width:9},
  {points:[[-15913,-4170],[-15907,-4184]],width:10}
]
