import {profiledStreet} from '../../survey/streetProfile.js'
import {schoolEast,schoolWest,crossings,seacourt,causewayWalk,returnRun} from './osneyLevels.js'

// Botley OS 25-inch, plots 42, 44 and 240, c.1914. The side streets
// have solid building lines but no separate dotted kerbs. Infer narrow
// flags within those lines. The yard entrance stops at the weighbridge.
const bulstakeRoads=[
  profiledStreet([[-1402.5,263.85,4.9,1.32,1.32],[-1402.5,267,4.9,1.32,1.32],
    [-1404.8,296,4.8,1.96,2.02],[-1412.5,378.5,4.8,2.06,2.11]],true),
  profiledStreet([[-1343,269.9,4.8,1.24,1.24],[-1338.3,277,4.8,1.24,1.24],
    [-1340.6,301,4.8,1.27,1.27],[-1348.4,385.3,4.7,1.27,1.27]],true),
  [[[-1337,267.7],[-1336.2,259],[-1333.6,253],[-1324,244],[-1320,235]],3.5,false]
]

// New Botley, c.1914. OHC City Engineers Deposited Estate Plans 2 and 30,
// reproduced in Woolley, Kingerlee 150, pp 26–28. Use the OS streets as
// built rather than extending Oatlands Road to its projected length.
// Osney inset, OS 25-inch. Kerbs are dotted along the parade and
// at the junction mouths. Infer side-street flags inside the plot lines.
export const estateStreets=[
  profiledStreet([[-925,289,7,1.58,1.76],[-929.5,321,6.4,1.65,2.19],[-932,350,6.3,1.6,2.22],
    [-936.3,380,6.32,1.52,2.25],[-939.6,400,6.52,1.42,2.08],[-944.4,420,6.79,1.41,2.1],
    [-948.5,431,7,1.38,2.12],[-953,442,7.2,1.43,2.1],[-960.5,455,7.5,1.55,2.25],
    [-963.5,466,6.93,1.57,2],[-974,485,6.5,1.6,1.87],[-986,502,6.1,1.43,1.58],
    [-1019,561,5.9,1.27,1.35],[-1059,672,5.9,1.24,1.29]],true),
  profiledStreet([[-987,291.8,6,1.67,1.91],[-988.1,312,5.83,1.76,1.78],[-988.9,319,5.87,1.77,1.81],[-990.3,326,5.9,1.78,1.91],[-994.8,383,5.82,1.81,1.86],
    [-996.5,400,5.8,1.9,1.87],[-1006,454,5.75,1.87,1.91]],true),
  profiledStreet([[-1046,293.8,6.9,1.85,1.96],[-1049,330,6.57,2,2.1],
    [-1051,386,6.6,2.05,1.98],[-1054.2,451,6.46,2.04,2.06]],true),
  profiledStreet([[-1110.4,293.3,6.2,1.8,1.92],[-1110.4,328,5.9,1.81,1.86],[-1113,383.7,5.82,1.86,1.89]],true),
  profiledStreet([[-987,291.8,6.14,1.62,1.73],[-984.86,255,5.88,1.61,1.7],[-1033.94,145.49,5.78,1.65,1.74]],true),
  profiledStreet([[-1046,293.8,6.14,1.67,1.95],[-1046,255,6.1,1.87,1.7],
    [-1080,179,6.16,2.09,1.67],[-1107.7,118.3,6,2.34,1.66]],true)
]
const estate=[
  ...estateStreets,
  [[[-1095,294],[-1113.4,255.5],[-1169.9,129.7],[-1175.7,113.6],[-1183,101],[-1190.3,88.4],[-1201,76],[-1237,50],[-1263,22],[-1306,-44]],5.08,false],
  [[[-889,285.4],[-901,266],[-937,221],[-978,188],[-1033.94,145.49],[-1075,125],
    [-1107.7,118.3],[-1121,107],[-1161,98],[-1170,102],[-1175.7,113.6]],4.46,false]
]

// Road from the Botley sheet at 2 px/m. The developed ribbon ends at
// Poplar Road. Leave the low meadows between the bridges open.
// Tie both road margins to the same bridge frames as the stonework.
// The unmarked meadow margins are inferred, narrowing between the piers.
const road=(x,z)=>[x,z,9.7,1.92,1.92]
function abutments([x,z,t,length]){
  const {kerb,edge}=causewayWalk
  const end=length/2+returnRun
  return [-end,0,end].map(u=>[x+u*Math.cos(t),z+u*Math.sin(t),2*kerb,edge-kerb,edge-kerb])
}
const botleyRoads=[
  profiledStreet([road(-2654,489),road(-2621,470),road(-2533,412),road(-2501,385),road(-2430,328),
    road(-2394,300),road(-2358,274),road(-2320,250),road(-2250,220),road(-2176,193),
    road(-2134,186),road(-2074,189),road(-1998,197),...abutments(seacourt),road(-1901,209),
    // Botley plate, parcel 188. The northern line runs past the pair
    // of cottages. The cart road passes between them and the Earl Street
    // corner, then through the gap beside the wharf wall.
    road(-1772,218),...abutments(crossings[0]),road(-1457,257.1),road(-1402.5,263.85),road(-1343,269.9),
    ...abutments(crossings[1]),road(-1245,277)],true),
  ...estate,
  ...bulstakeRoads,
  [[[-2176,193],[-2171,220],[-2154,243],[-2131,292],[-2097,343],[-2059,390],[-2016,466]],5.44,true],
  // OS Botley, plots 86–87. The lane rounds the thatched end, then
  // forks at the diagonal orchard path before reaching the turnpike.
  [[[-2154,243],[-2148,245.4],[-2123,235.7],[-2102,226],[-2075,217],
    [-2053,208.5],[-2050,203],[-2050,191.5]],4.1,false],
  [[[-2131,292],[-2110,270],[-2080,237],[-2053,208.5]],2.44,false],
  // Plot 161. The road runs along the outside of the east stable,
  // turning into the fields between the two 188 ft spot heights.
  [[[-2120,186.7],[-2130,179.5],[-2149,170.7],[-2165,159.6],[-2178.1,146.91],
    [-2189.4,132.5],[-2199.2,117],[-2206.2,96.1],[-2224.8,38],[-2241,-10]],6.21,false],
  // The track between 158 and 90 ends at the B.P. on the west bank.
  [[[-2056,191],[-2064,155],[-2052,144],[-1981,109],[-1949.6,92.6]],2.49,false],
  [[[-1986,198],[-1985,207],[-1974,220],[-1966,234],[-1968,250]],2.91,false],
  [[[-2053,208.5],[-2047,212.5],[-2036.5,244],[-2031,255]],2.32,false],
  [[[-2131,292],[-2110,270],[-2075,258.6],[-2046,251],[-2031,255],[-1997,258],[-1971,272]],1.84,false],
  [[[-2165,228],[-2156,225.7],[-2145,220.6],[-2131,212.4]],1.59,false],
  [[[-2074,189],[-2085,204],[-2119,218],[-2145,228],[-2156,225.7]],1.63,false],
  [[[-2097,343],[-2158,376],[-2253,452]],2.81,false],
  [[[-2501,385],[-2527,349],[-2561,304],[-2586,272]],5.6,true],
  [[[-2430,328],[-2454,296],[-2503,237]],5.6,true],
  [[[-2409,312],[-2387,370],[-2366,419]],3.14,false]
]

// Summer 1914. OS 25-inch Osney plots 19, 26, 27, 41 and Botley
// 43–48. The ferry path runs outside the new enclosure to the lasher.
const bayPaths=[
  [[[-701,-76],[-715,-74.4],[-752,-70.7],[-776,-69],[-779.7,-67.9],[-798,-63.2],[-826,-56.2],[-852,-49.7]],1.9,false],
  [[[-708,-75.2],[-710,-69.7],[-720,-68.7],[-737,-67],[-752,-65.5]],1.42,false],
  [[[-750.8,-65.3],[-736,-62.8],[-718,-57.8]],1.35,false],
  [[[-734,-67],[-734,-62.2]],1.32,false],
  [[[-715.5,-69],[-715.5,-57.6]],1.35,false],
  [[[-668,-82],[-659,-79.2],[-649,-78],[-647.4,-58.4],[-624.3,-59]],1.75,false],
  [[[-1218,281],[-1265,190]],1.78,false],
  [[[-1141,287],[-1175,209],[-1208,141]],1.76,false],
  [[[-1597,237],[-1595,226],[-1609,218],[-1605,182],[-1593,75],[-1571,-89]],2.62,false],
  [[[-1593,75],[-1631,70],[-1608,-127]],2.32,false],
  [[[-1529,243],[-1524,193],[-1502,-6]],2.68,false],
  [[[-1524,193],[-1605,182],[-1646,179],[-1675,136],[-1669,66]],2.24,false],
  [[[-1481,247],[-1460,36]],2.15,false],
  [[[-1394,254],[-1375,102]],1.91,false]
]

// BNG offsets from SP 51000 06500. OS frontage runs, splits and service
// alleys. Oxford City Council, Osney Town Conservation Area Appraisal and
// West Oxford Character Study part 1. Heights based on EA surface profiles.
// The survey postdates the scene. Plot divisions and finishes are inferred.
// Osney inset. The dotted kerbs converge on the iron span. The
// stone walks on the bridge continue at full width onto each bank.
export const botley=profiledStreet([
  [-1245,277,9.7,2.34,2.2],[-1180,285,9.5,2.69,2.24],[-1110.4,293.3,9.49,2.56,1.96],
  [-1095,294,9.51,2.58,2.15],[-1046,293.8,9.48,2.68,1.98],[-987,291.8,9.4,2.7,2.45],
  [-945,290,9.26,2.65,1.61],[-925,289,9.16,2.27,1.48],[-889,285.4,8.67,1.75,1.49],[-875,283.9,8.3,1.56,1.47],
  [-848,282.96,7.42,1.57,1.38],[-835,282.52,7.15,1.54,1.29],[-825,282.2,7.31,1.55,1.4],
  [-797,280.18,7.8,1.58,1.46],[-773,278.5,7.9,1.65,1.46],[-734,273.95,8.6,1.74,1.74],
  [-716.91,272.29,7.73,1.46,1.46],[-671.05,268.66,7.73,1.46,1.46],
  [-653,268.2,8.6,1.74,1.74],[-640,267.7,8.98,1.63,1.62],[-610,265.6,8.86,1.55,1.61],[-591,264.54,9.4,1.8,1.67],
  [-580,256.5,9.2,1.57,1.76],[-574.4,254.62,8.6,1.5,1.89],
  [-568,253.57,8.81,1.45,1.89],[-552,251.21,9.35,1.42,1.89],[-535,248.9,9.7,1.45,1.89]
],true)
// NLS OS Osney inset, SP 502 060. Fit the terrace runs and the
// convex bank separately. The river walk widens below North Street.
// The footway split is inferred where the plate shows only plot lines.
export const eastStreet=profiledStreet([
  [-699.4,294.3,5.4,1.76,1.74],[-697,321,5.3,2.11,2.36],
  [-694.2,350,5.4,2.38,2.39],[-690.9,385,5.4,2.4,2.71],[-688.6,405,5.3,2.51,2.79],
  [-685.7,432,4.8,1.84,1.89],[-684.6,448,4.3,1.38,1.49],[-684.49,460,4.2,1.35,1.33],[-685.26,469,4.34,1.62,1.43],
  [-686.2,476,4.7,1.8,1.94],[-687.86,494,4.8,2.1,1.38],[-692.7,522.5,5.25,2.16,2.24]
],true)
export const bridgeStreet=profiledStreet([
  [-773,278.5,3.62,1.04,1.04],[-773,289,3.62,1.04,1.04],[-773,297.2,3.62,1.04,1.04],
  [-772.48,300.23,4.41,1.22,1.21],[-770.88,305,4.4,1.35,1.26],[-769.54,317.9,4.43,1.29,1.37],
  [-768.7,322,4.79,1.51,1.34],[-766.61,340,4.71,1.46,1.28],[-765.6,350,4.67,1.39,1.35],
  [-761.88,388,4.56,1.41,1.36],[-760.37,401,4.66,1.39,1.43],
  [-759.14,412,4.67,1.46,1.36],[-756.36,438,4.9,1.65,1.32],
  [-753.42,464,4.94,1.66,1.32],[-750.65,490,5,1.72,1.25],[-749.36,504,4.8,1.61,1.18],
  [-749.24,514,4.66,1.22,1.66],[-748.53,521.4,4.76,1.31,1.75],[-747.53,527.8,5.08,1.43,1.72],[-747.11,536.8,4.77,1.12,1.52],
  [-746.36,549.1,4.86,1.27,1.58],[-745.7,557.1,5.3,1.67,1.6],[-744.7,564,5.4,1.59,1.7],[-735.12,596.7,5.22,1.43,1.34]
],true)
// The centre shifts east opposite the riverside plots, then follows
// the stagger at the rear lane below Swan Street. Kerb split inferred.
export const westStreet=profiledStreet([
  [-772.48,300.23,4.33,1.31,1.13],[-777,300.14,4.26,1.35,1.15],[-787,298.6,5.5,1.65,1.23],[-794.2,303.5,5.4,1.7,1.26],
  [-814.2,325.5,4.95,1.36,1.39],[-824,339.6,4.86,1.31,1.44],[-830.1,354,4.93,1.36,1.46],
  [-834.3,366,4.8,1.34,1.61],[-833.63,377,4.9,1.38,1.56],[-832.8,386,5,1.55,1.61],
  [-831.56,404,4.9,1.53,1.33],[-829.62,421,4.8,1.64,1.28],[-828.1,438,4.9,1.39,1.68],
  [-826.33,461,5.1,1.94,1.51],[-824.67,475,4.87,1.73,1.26],[-824,486,5.1,2.15,1.34],[-821.45,512,5.1,3.12,1.57],
  [-822.4,537,5.4,1.86,1.52]
],true)
const mill=[[-601,265.7],[-595.1,302.4],[-590.1,338],[-584,365.9],[-578,404],[-565,486.5],[-561.1,514.5]]
const abbey=[[-640,267.7],[-644,230],[-655.9,153.4],[-656.5,134],[-650.1,104.2],
  [-635.8,70],[-618.3,43.8],[-616.5,25],[-621.3,-18],[-624.3,-59]]
// Osney Lane. Only the footbridge continues across the railway.
const laneWest=[-500.5,471.81],laneEast=[-444.5,462.19]
export const laneApproach=[[laneEast,[-425,459]],4.5,true]
// Beckett Street. The east path opens out opposite the west
// churchyard gate. Infer the yard-side kerb from the siding boundary.
export const beckett=profiledStreet([[-441.1,249.9,6.65,1.87,1.64],[-441,264,6.52,1.83,1.59],
  [-440.1,302,6.3,1.75,1.51],[-437.8,353,6.18,2.13,1.44],
  [-433.7,380,6.07,1.86,1.44],[-430,412,6.27,1.94,1.51],
  [-425,459,6.65,1.84,1.62],[-418,484,6.65,1.78,1.71]],true)
export const osneyRoads=[
  botley,[[[-592,265.2],[-580,261.8],[-559,258.45],[-535,255.35]],2.45,false],
  // The 1914 school footbridge connects to the rear yard. Swan Street
  // stops at the east bank, leaving the assembly hall and playground clear.
  [[[-875,463.38],schoolEast,schoolWest,[-901,460],[-901,445],[-905.2,443.7]],1.95,false],
  [[[-864,284],[-864.2,297],[-859,302],[-858,307]],2.12,false],
  [[[-948.5,431],[-940,435],[-921,440]],2.16,false],
  // The cemetery paths run past the lodge to Underwood's chapel.
  [[[-532,480],[-530.94,486.45],[-528,501],[-522.4,525],[-513,567],[-503,613]],2.36,false],
  [[[-523,525],[-494,525],[-467,604],[-513,615]],1.68,false],
  [[[-522.4,525],[-539,528],[-529,598],[-508,595]],1.73,false],
  [[[-494,525],[-483,554],[-464,546]],1.3,false],
  [[[-503,613],[-502,634]],1.3,false],
  [[[-522.4,525],[-524,515.4],[-507,515.4],[-506,525]],1.34,false],
  // Mill lane and branch into the wharf.
  [[[-561.1,514.5],[-572,522],[-581,548],[-591,568],[-602,587],[-611,598]],4.55,false],
  [[[-591,568],[-605,574],[-622,570]],2.8,false],
  // Riverside path, sluice and lock approaches on the Osney sheet.
  [[[-692.7,522.5],[-686.5,526],[-694.7,551],[-709.8,577],[-716.4,597.8]],1.84,false],
  [[[-735.12,596.7],[-716,598],[-705,597.5],[-684,598.4],[-676.2,610.7],[-664.5,619],[-657.2,623],[-645.6,639],[-635.9,653.6],[-631,666],[-642,684],[-639,693],[-607,724]],1.87,false],
  [[[-664.5,619],[-665,621],[-669,632]],1.58,false],
  [[[-622,594],[-637,599.3],[-641,595.2],[-648,585]],1.73,false],
  [[[-646,624],[-630,646],[-619,649],[-611,643]],1.81,false],
  eastStreet,bridgeStreet,westStreet,
  // The short cul-de-sac is later than the southern OS strip. Earth
  // centreline, inferred kerbs. Leave the pair's entrance open at the end.
  profiledStreet([[-745.7,557.1,4.5,1.23,1.29],[-767,560.1,4.4,1.21,1.28],[-780,563.5,4.3,1.31,1.32]],true),
  [[[-713,277.3],[-709.6,291.8],[-709,294.8]],1.64,false],
  // The Manor House stands closer to the kerb than the railed bays
  // to its east. Keep the north walk connected to the footbridge.
  profiledStreet([[-772.48,300.23,4.1,1.14,1.17],[-766.5,299.19,4.61,1.42,1.38],
    [-755,297.96,4.74,1.45,1.52],[-735,296,5.2,1.58,1.55],
    [-709,294.8,5.2,1.47,1.42],[-699.4,294.3,5.2,1.52,1.44]],true),
  // South Street, south kerb tight to the gabled terrace walls.
  profiledStreet([[-822.4,537,5.55,1.86,1.42],[-798.6,533.46,5.17,2.09,1.23],
    [-754.1,528.83,5.07,2.31,1.29],[-747.53,527.8,5.22,1.81,1.49],
    [-718,524.63,5.66,1.78,1.65],[-692.7,522.5,5.25,2.04,1.6]],true),
  profiledStreet([[-826.33,461,4.3,1.05,1.42],[-853,461.76,4.18,1.09,1.36],
    [-875,463.38,4.13,1.05,1.24]],true),
  [mill,6.76,true],
  [[[-584,365.9],[-628.5,376.1],[-669.9,381.3]],5.44,true],
  [[[-628.5,376.1],[-621.4,420.2],[-616,462.1]],5.1,true],
  [[[-647,498.7],[-616,494.2],[-565,486.5],[-524,477.9],laneWest],5.72,true],
  [[laneWest,laneEast],1.86,false],
  laneApproach,beckett,
  // Rear access to the timber yards and the two breaks in Arthur Street.
  [[[-595.1,302.4],[-607,303.2],[-622.4,305.3],[-631.8,306.1]],2.38,false],
  [[[-616,462.1],[-628.2,464.1],[-655.3,468.1]],2.13,false],
  [[[-879.5,488.6],[-850.8,487.4],[-824,486]],1.69,false],
  [[[-797,280.6],[-798.9,225],[-803.5,116],[-809,-32]],2.15,false],
  [[[-743.3,275.6],[-746.5,207],[-752.2,81.5],[-739,-39]],2.15,false],
  [[[-752.2,81.5],[-718.4,82.2],[-709,-39]],1.92,false],
  [abbey,6.35,true],
  [[[-591,265.2],[-588.2,215.6],[-586.5,176],[-592.1,150],[-598.7,92.1],[-603.6,49],[-608,45],[-618.3,43.8]],6.7,true],
  [[[-655.9,153.4],[-592.1,150]],5.9,true],
  ...bayPaths,
  ...botleyRoads
]

// Keep procedural hedges and tree trunks outside the crossings and
// the narrow space between East Street and the surveyed waterline.
export function osneyWalk(a,b){
  if(a< -760||a> -620||b<240||b>535)return false
  if(Math.abs(b-270+.079*(a+688))<8)return true
  if(a> -716&&a< -706&&b>=275&&b<298)return true
  const line=eastStreet[0]
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[X,Z]=line[i]
    if(b>=z-2&&b<=Z+2&&Math.abs(a-x-(X-x)*(b-z)/(Z-z))<6.5)return true
  }
  return false
}
