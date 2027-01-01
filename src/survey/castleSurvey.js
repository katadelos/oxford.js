import {frontagePavement,profiledStreet} from './streetProfile.js'
import {wharfPoint,wharfSection,worcesterBridge} from './canalSurvey.js'
import {taylorBend} from './gilesSurvey.js'
import {randolphPoint} from './randolph.js'
// British National Grid metres east and south of E451000 N206500.
export const streamLine=[[-258,75],[-229,92],[-201,115],[-183,133],[-172,156],[-164,183],[-155,211],[-149,233],[-149,242],[-147.9,254],[-145.1,271],[-141.7,281],[-135.1,292],[-124.5,307],[-115.7,320],[-107.3,332],[-102.1,343.6],[-93,360],[-86,377],[-81.8,389],[-78.6,400],[-71.6,415],[-70.5,429],[-71.5,455],[-71.2,477],[-70.5,495]]
// The wheeled cabmen's shelter shares its position with the rank and
// the clear lanes on either side. Its exact station is inferred.
export const broadShelter={a:389,b:60.8,yaw:.18,width:3.62,depth:1.86,lane:2.81}
// OS 25-inch north and city plates. Follow the dotted kerbs from
// Magdalen Street to the Sheldonian. The carriageway opens out by the
// Turl. Measure the walks back to the shops, college walls and railings,
// interpolating the south kerb under the martyrs’ memorial lettering.
// Oxford History, cross_cabmen_broad.jpg, The Martyrs' Cross (V167).
// Fine continuous surface with wheel marks. Compacted road metal inferred.
export const broadCarriageway=profiledStreet([
  [280,75.7,9.25,2,2],[298,72.35,8.3,2,2.2],[317,69.6,10.5,2.4,2.6],
  [337.5,67.4,14.5,2.8,2.35],[359.5,64.5,20.4,2.05,3.85],[380,62.3,23.8,2.65,4.2],
  [389,60.8,24.5,2.35,4.4],[393,60,24.7,4,4.5],[403.7,58.1,24.9,5,4.6],
  [415,56,23.7,5.5,3.2],[430.5,53,22.5,5,2.65],[445,49.7,21.2,3.8,3],
  [453,47.6,20,2.45,3.2],[458.6,46.3,19.4,2.65,3.55],[470,43,17.8,2.25,4.4],
  [479,40.1,16.5,2.05,5.4],
  [490,36.2,14,2.25,4.8],[496,33.6,12.3,2.7,2.5],
  [504,29.5,10,3,1.7],[510.9,26.9,9.6,3,1.7]
],'macadam',{left:'frontage',right:'frontage'})

// Broad Street 47–35, relative widths from the 1772 survey where known
// (Oxford History, new_bod_houses). Share the reconstructed bend between
// the shop fronts and the flags. The OS inset shows the later library.
const widths=[6.16,6.58,8.77,6.69,6.74,5.13,9.42,4.96,5.43,5.39,4.31,5.41]
const total=widths.reduce((a,b)=>a+b)
const front=t=>[490.24+60.43*t,25.49-31.69*t+Math.sin(t*Math.PI)*2.1]
export const broadShopFronts=[front(0)]
let t=0
for(const width of widths)broadShopFronts.push(front(t+=width/total))

// The north walk turns towards the Coach & Horses while the through
// carriageway leads to Catte Street. Pick up the last Broad Street kerb
// opposite the theatre. Width towards the pub is inferred.
export const broadEnd=profiledStreet([
  [510.9,26.9,9.6,3,1.7],[529.1,18.6,9.6,2.5,1.92],[542.7,13.6,9.6,2.4,1.92],
  [556.2,11.7,9.6,2.4,1.92],[569.5,11,9.6,2.4,1.92]
],'macadam')
const northKerb=[[509.207,22.408],[514.8,19.5],[520.2,16.5],[524.2,13.65],[531.5,9.05],
  [535.44,6.35],[539.83,3.67],[544.17,.96],[547.6,-1.28],[551.97,-4.17]]
frontagePavement(broadEnd,'left',broadEnd[0][0],broadEnd[0].at(-1),
  northKerb.map((kerb,i)=>[broadShopFronts[i+3],kerb]))

// OS north, dotted line curving past the theatre and under L.B. at
// the turn into Catte. Carry the line of flags across both entrances.
// The gravel setbacks either side of the gate narrow to the tips of
// the bowed treads (POX0101367). The last kerb under L.B. is inferred.
const gateJoint=[[511.313,32.782],[510.463,30.979]]
export const clarendonTurn=[[565.999,15.822],[567.638,14.613]]
frontagePavement(broadCarriageway,'right',[470,43],[510.9,26.9],[
  null,[[481.91,52.375],[480.62,49.096]],[[488.58,50.795],[487.18,46.512]],
  [[494.13,47.765],[492.46,43.539]],[[498.515,44.099],[497.118,41.079]],
  [[501.602,39.566],[500.362,37.903]],[[505.653,36.78],[504.611,35.121]],
  [[509.373,33.764],[508.537,32.139]],gateJoint
])
frontagePavement(broadEnd,'right',broadEnd[0][0],broadEnd[0].at(-1),[
  gateJoint,[[513.852,31.85],[512.986,29.72]],[[521.04,28.001],[520.026,25.986]],
  [[531.523,23.11],[530.531,21.288]],[[540.106,19.679],[539.213,17.491]],
  [[547.084,18.435],[546.563,15.315]],[[553.431,17.867],[552.804,13.858]],
  [[560.449,17.445],[560.016,13.206]],[[564.825,16.111],[564.968,13.294]],
  [[565.642,15.894],[566.614,13.714]],clarendonTurn
])
// Follow the two dotted turns on OS north. Return the flags against
// the older pub wall, short of the later library line on the inset.
// The kerb by the side door and the joint with the setts are inferred.
// North inset XXXIII.15, dotted lines and the gate breaks. POX0078986
// for the open crossing to Wadham. The later library obscures the old
// west plots. Hold Pantin's frontage and interpolate at the inn yard.
// On the garden stretches keep the strip between flags and wall green.
const parks=profiledStreet([
  [557,-15,7.62,2.45,1.92],[551.04,-26.41,9.68,3.27,2.75],
  [546.06,-36.09,11.37,3.22,3.07],[540.18,-47.85,11.37,3.46,3.18],
  [534.11,-59.39,10.42,3.74,2.59],[527.81,-73.47,10.86,3.26,3.62],
  [522.44,-85.68,10.53,3.19,3.35],[516.03,-99.86,10.07,3.02,3.17],
  [512.18,-109.56,9.58,2.81,2.86],[507.13,-122.15,8.5,1.72,2.73],
  // The two angled piers at Trinity take nearly a metre out of the walk.
  [505.16,-126.35,8.34,1.61,2.71],
  [501.72,-134,8.61,1.94,2.65],[498.28,-141.22,8.9,2.38,2.64],[493.46,-151.47,9.12,2.72,2.65],
  [487.73,-165.52,8.62,2.51,2.58],[482.81,-177.21,8.35,2.43,2.47],
  [477.4,-190,8.06,2.42,2.49]
],'macadam',(_,z)=>z< -151?{left:'profile',right:'profile'}:{right:'frontage'})
const pubTurn=[[broadShopFronts.at(-1),northKerb.at(-1)],
  [[550.61,-6.3],[553.46,-5.42]],[[550.14,-7.04],[553.72,-6.65]],
  [[546.831,-12.268],[551.28,-12.26]]]
frontagePavement(parks,'left',parks[0][0],parks[0][5],[...pubTurn,
  [[541.546,-22.687],[545.63,-24.51]],[[536.41,-32.81],[539.87,-34.58]],
  [[529.983,-45.477],[533.47,-47.05]],[[527.629,-50.116],[531.26,-51.72]],
  [[521.6,-62],[525.52,-63.77]],null])
const holywell=profiledStreet([[557,-15],[577.1,-19.5],[601,-22.3],[622,-23.4],[645.6,-24.2],
  [662,-24.3],[675,-24]].map(p=>[...p,7.25,1.92,1.92]),true,{left:'inferred',right:'inferred'})
// One joint across the flags, from the very tip to the round turret.
export const instituteTurn=[[567.48,-10.68],[562.56,-11.332]]
frontagePavement(holywell,'right',holywell[0][0],holywell[0][1],[
  instituteTurn,[[568.89,-10.97],[566.85,-13.49]],[[573.52,-12.16],[572.8,-14.83]],null
])
export const broadMouth=[...northKerb.slice(3,-1),...pubTurn.map(p=>p[1]),
  [550.6,-14.1],[554.62,-13.74],[560.76,2.53],[566.47,12.26],
  [550.03,12.87],[530.12,18.68]]

// Taunt POX0101274, 1908. Flags to both sides of Walton, close
// pitching around the rails and a smoother carriageway outside them.
// Stop at the western end of Beaumont where the track turns east.
export const lowerWalton=profiledStreet([
  [-45.6,-6.1,7.25,1.92,1.9],[-46.7,-31,7.26,1.81,2.32],[-48.2,-59,7.36,1.96,2.42],
  [-49.7,-90,7.36,1.96,2.49],[-52.4,-135,7.59,1.84,2.53],[-54.1,-165.4,7.62,1.97,2.52],
  [-55.1,-190,7.86,1.96,1.93],[-57.44,-210.8,7.94,1.98,2.1],[-60.5,-243.5,7.44,2.15,2.37],
  [-65.09,-273.8,7.01,2.1,1.7],[-67.62,-289,7.37,2.01,1.98],[-74,-330,8.37,1.94,2.44],
  [-75,-334,8.4,1.92,1.92]
],'macadam')
// At the school corner the gates are only eight metres apart. The
// road turns along the garden wall as soon as it clears the parapet.
// Keep the mitres at the foot of the slope square to its final flag.
const {east:toe,west:southToe}=worcesterBridge
const {centre,road,edge}=wharfSection(toe)
const wharfRoad=profiledStreet([
  [-59,75,8.8,1.82,1.82],[-66,142,8.8,1.82,1.82],[-66,184,7.1,1.42,1.42],
  [...wharfPoint(33,7.86),5.49,1.18,1.18],[...wharfPoint(28,5.78),5.01,1.11,1.11],
  [...wharfPoint(22,3.76),4.92,1.13,1.13],
  [...wharfPoint(toe,centre),5.32,1.33,1.33],[...wharfPoint(12),7.3,1.85,1.85],
  [...wharfPoint(0),7.3,1.85,1.85],[...wharfPoint(-southToe),7.3,1.85,1.85],[-113,234,8.8,1.82,1.82]
],true)
for(const k of [-1,1]){
  const side=k>0?'left':'right',pair=(x,v,r,e)=>[wharfPoint(x,v+k*e),wharfPoint(x,v+k*r)]
  frontagePavement(wharfRoad,side,wharfRoad[0][3],wharfRoad[0][6],[
    null,pair(28,5.78,2.67,3.72),pair(22,3.76,2.62,3.8),pair(toe,centre,road,edge)
  ])
  frontagePavement(wharfRoad,side,wharfRoad[0].at(-2),[-113,234],[
    pair(-southToe,0,3.65,5.5),null
  ])
}
export const northRoads=[
  // Rewley Road, Hythe Bridge Street, Worcester Street and George Street
  profiledStreet([[-337,246.7,8,2.42,1.97],[-339,206,7.96,2.21,2.14],
    [-349,168,7.29,1.62,1.74]],false),
  // OS city plate. Draw in both kerbs at Hythe Bridge.
  profiledStreet([
    [-339,206,10.5,2.18,2.18],[-285,191,10.5,2.18,2.18],[-228,175,10.5,2.18,2.18],
    // Follow the abutments through the double crossing. Taper the
    // approaches into the hand-set flags behind the narrowing kerbs.
    [-202.5,163.8,9.65,2.2,2.2],[-193.35,160.33,7.5,3.55,3.55],
    [-183,158.27,7.5,3.55,3.55],[-172,156,7.5,3.55,3.55],[-160,153.7,7.5,3.55,3.55],
    [-126.65,147.08,7.5,3.55,3.55],[-115,146,10.5,2.18,2.18],[-66,142,10.5,2.18,2.18]
  ],true),
  wharfRoad,
  // NLS OS 25-inch city plate, SP 511 063. Follow the dashed kerbs
  // along George Street, including the pinch beside the High School.
  // Allow for the older frontages at Gloucester Green and the fire station.
  profiledStreet([
    [-66,142,9.5,2,2],[-56,145.3,9.6,3,2.8],[-40,148.7,8.8,2.43,2.18],
    [-18,153.9,7.2,1.6,1.6],[0,155.8,7.2,1.55,1.55],[17,155.6,7.3,1.7,1.7],
    [30,153.73,5.64,1.54,1.31],[45,151.12,5.72,1.64,1.33],[60,148.2,6,1.65,1.35],
    [70,146.1,6,1.65,1.35],[84,143.3,6.5,1.75,1.55],[95,140.35,6.6,1.75,1.55],
    [109,137.7,7,1.8,1.65],[131,133.5,9,2.9,2.4],[140,131.85,9.2,4,2.1],
    [165,125.2,8.9,1.85,2],[180,122.4,8.2,1.7,2],[195,118.6,8.3,1.7,2],
    [210,112.85,10,3.1,3.2],[225,106.85,8.8,3.1,4.2],[240,101,8.5,3.5,4.1],
    [255,96,9,3.1,3.1]
  ],true),
  // New Inn Hall Street, SP 512 062. The NLS OS 25-inch plate
  // resolves walls and railings better than kerbs. Infer
  // widths between these edges, retaining the flare at either end.
  profiledStreet([
    [109,137.7,7.3,1.9,2],[112.6,150,6,1.7,1.8],
    [115.95,159,5.35,1.75,1.97],[120.8,170,5.55,1.75,1.77],
    [129.4,190,5.45,1.6,1.6],[131.3,194.9,5.4,1.4,1.6],[137.7,210,5,1.4,1.5],
    [140.8,218,5,1.5,1.4],[145.4,230,5.1,1.5,1.4],[151.7,246,5.8,1.8,2.2],
    [159.2,266,5,1.5,1.35],[165,283,4.6,1.35,1.35],
    // Follow the outside of the girls’ school railings through the bend.
    [166.53,286.74,4.7,1.4,1.4],[171.22,298.34,4.8,1.45,1.5],
    [174.86,307.39,5.4,1.71,1.87],
    [179.2,318,5.2,1.5,1.5],[185.6,335,5.3,1.5,1.7],[191.7,350,5.9,1.6,1.9],
    [195.1,358,6.6,1.9,2.3],[198,367.4,7,2.1,2.1]
  ],false),
  profiledStreet([
    // OS city plate, St Michael's Street. Infer kerbs within the two wall lines.
    [131.3,194.9,4.8,1.55,1.8],[146,188.4,3.6,1.25,1.2],[158,183.3,3.4,1.25,1.2],
    [167,179.4,3.1,1.2,1.1],[184,173,3.5,1.2,1.25],[198,168,3.35,1.18,1.2],
    [215,161.6,3.4,1.2,1.2],[245,152.1,3.35,1.2,1.2],[260,147.55,3,1.1,1.1],[264,147.35,3,1.1,1.1],[270,148,4.7,1.6,1.6]
  ],true),
  // Gloucester Street. Bellamy, POX0102983 (1899), shows narrow flags
  // at the return towards George Street. Interpolate through the OS label.
  profiledStreet([
    [131,133.5,6.05,1.4,1.4],[130,127.2,5.84,1.31,1.29],[124.25,116.4,5.21,1.21,1.17],
    [119.65,106.8,5.04,1.27,1.14],[115.36,98.69,5.42,1.16,1.38],[109.65,93.3,5.55,1.06,1.53],
    [104.19,86.4,6.12,1.31,1.39],[100.3,81.5,6.45,1.42,1.42]
  ],true),
  [[[195,118.4],[192.72,111.8],[190.08,100.6],[188.33,92.46],[186.14,82.1],[184.59,73.39],[183.28,65.83]],1.89,false],
  // The west shop backs step into the lane just north of George Street.
  [[[-16.5,153.6],[-16.12,145],[-14.82,137.2],[-15,122],[-15,116.23]],1.42,false],
  // George Street Mews. The school corner and the end of Mount Court
  // gradually turn the track south between the two yards (OS 1900).
  [[[-66,184],[-58,184.17],[-39.06,187.62],[-23.4,190.04],[7,194.22],[17,195.72],
    [23,199.4],[29,206.48],[36.47,219.23],[41,227]],4.1,false],
  [[[84,143.7],[82.1,132.3],[80.63,122],[78.7,115.9],[76.6,113.4],[73.2,112.1],[62,114.8],
    [44,117.5],[25,117.7],[4,116.5],[-17,116.2],[-35.4,117.1],[-50,116.2],[-66,114]],5.05,false],
  // Worcester Street north to Walton Street and Worcester Place
  [[[-59,75],[-55.3,62],[-49.2,43],[-44.9,33],[-44.4,18],[-45.6,-6.1]],7.25,true],
  [[[-54.1,-165.4],[-73,-163.5],[-96,-161.4],[-119,-158.9],[-145,-155.6],[-172,-151.6]],6.5,false],
  // Beaumont Street and the split south end of St Giles
  // OS north plate. Beaumont Street bends away from the Randolph.
  profiledStreet([
    [-45.6,-6.1,12.7,2.4,2.4],[-28,-7.1,12,2.4,2.4],[-9,-7.8,11,2.15,2.15],
    [17,-8.2,10.8,2.1,2.1],[53,-9.4,10.7,2,2],[69,-11.3,10,1.9,1.85],
    [82.63,-12.03,10.4,2.1,2],[110,-15.3,10.6,2,2],[133,-18.4,11.5,2.2,2.2],
    [159,-23.3,11.6,2.3,2.2],[185,-30,11,2.5,2],[203,-35,11,2.5,2],[221.7,-38.1,11,2.4,2]
  ],'macadam'),
  // Magdalen Street, OS north inset. The west footway spreads out
  // against the tower. The east kerb bends around the projecting chapel.
  profiledStreet([
    [255,96,10.8,2.24,2.24],[251,83.9,10.8,2.24,2.24],[247.4,71.2,10.8,2.24,2.24],
    [239.8,46,10.8,2.24,4.1],[234.2,26.4,10.8,2.24,4.95],[231.1,13.3,10.8,2.24,6.1],
    [229.5,-2,10.8,2.24,6.2],[226.8,-19,10.8,2.24,6.3],[224.1,-29,10.8,2.24,2.24],
    [221.7,-38.1,10.8,2.24,2.24]
  ],'macadam'),
  profiledStreet([
    [251,83.9,8.1,1.92,1.92],[261.4,80.2,8.1,1.92,3.83],
    [272.4,77.4,8.1,1.92,3.36],[280,75.7,8.1,1.92,2]
  ],true),
  // Magdalen Street East. OS north sheet, SP 512 065. Follow the
  // Balliol wall past Fisher and Salvin to the open space opposite
  // Beaumont. Infer the inner kerb at the memorial steps.
  profiledStreet([
    [280,75.7,7.1,1.55,2.45],[278.6,64.5,7.1,1.9,3.9],[275.9,44,7.1,2.9,2.9],
    [274.7,36,7.1,2,2.25],[272.5,20,6.6,1.8,2.15],[270.9,14,6.35,1.28,1.85],
    [265.6,1.7,7.1,2.1,1.95],[257.1,-19.4,7.25,1.55,2.1],[251.55,-35.8,8.25,1.48,2.05],
    [249.1,-43.6,9.1,1.55,2.25]
  ],true),
  // Through connection across the head of the island. The two outer
  // walks continue into St Giles. No raised flags across the apron.
  profiledStreet([[221.7,-38.1,9,0,0],[235,-40.8,9,0,0],[249.1,-43.6,9,0,0]],true),
  // St John Street, Beaumont Buildings, Beaumont Place, Alfred Street and Alfred Lane
  // North plate SP 510 066. Follow the two dotted lines from the
  // corner houses to the wider leases north of Beaumont Place. The
  // passage across the gardens changes the building line on the east.
  profiledStreet([
    [82.63,-12.03,7.64,2.14,2.3],[77.13,-30.6,7.47,2.52,2.28],[73.04,-47.9,7.66,2.27,2.18],
    [69.92,-55.6,7.62,2.42,2.49],[63.9,-75.6,7.42,2.08,2.58],[56,-105.2,7.36,2.12,2.46],
    [48.73,-132,7.4,2.12,2.47],[42.65,-153.7,7.68,2.35,2.33],[38,-172.1,7.8,2.41,2.4],
    [32.7,-190,7.91,2.35,2.31]
  ],'macadam'),
  // No pair of kerbs on the mews and back lanes. The coating runs
  // right to the stable doors. Keep the south dog-leg clear of the
  // noses of the sheds along Beaumont Lane.
  [[[25.6,-65.6],[19.3,-88],[10.4,-117.3],[3.8,-144.4],[-2.5,-168.2],[-7.7,-190]],4.38,false],
  [[[3.8,-144.4],[19,-148.2],[42.65,-153.7]],4.21,false],
  profiledStreet([[38,-172.1,4.86,1.21,1.25],[57.6,-178.9,4.94,1.33,1.42],
    [72.3,-184.1,4.93,1.3,1.43],[89,-190,5.02,1.34,1.36]],'macadam'),
  [[[72.3,-184.1],[82.3,-155.4],[90.8,-130],[97.37,-105.2],[99.24,-98.04],
    [103.3,-86.8],[108.1,-62.5],[109.9,-54.9]],4.1,'cobbles'],
  [[[25.6,-65.6],[45.4,-70.4],[63.9,-75.6],[82.4,-81.4],[103.3,-86.8]],3.8,false],
  [[[103.3,-86.8],[125,-94.5],[164,-103.6],[194.4,-112.8],[205,-115.7]],3.1,false],
  [[[.3,-40.4],[8.83,-42.96],[18.93,-45.93],[28.9,-47.64],[36.04,-49.3],[49.2,-50.3],[69.92,-55.6]],2.8,false],
  [[[73.04,-47.9],[91.5,-52.9],[109.9,-54.9]],2.46,false],
  [[[25.6,-65.6],[27.26,-64.5],[28.86,-59.16],[30.1,-53.86],[28.9,-47.64]],2.5,false],
  // Gloucester Green, Gloucester Lane and the yards north of the theatre
  // OS 1900, Worcester Street fig.10. Gloucester Street narrows between
  // the PH island and the Red Lion corner. Infer the walks through the label.
  profiledStreet([
    [84.9,-11.8,6.45,1.42,1.42],[88.3,5.9,6.45,1.42,1.42],[91.5,28.4,6.45,1.42,1.42],
    [93.6,39.3,5.38,1.18,1.09],[94.06,44,4.95,1.04,1.03],[94.75,50.51,4.98,1.13,1.08],
    [96.5,54.6,5.48,1.08,1.22],
    [97.53,60.4,4.86,1.1,1.12],[98.53,68.6,4.94,1.16,1.17],[99.49,77.84,5.61,1.19,1.21],
    [100.3,81.5,6.45,1.42,1.42]
  ],true),
  // The dogleg clears the western stables and Gloucester Lane comes
  // through the break between the two north ranges on the 1900 plate.
  [[[-44.9,33],[-31.4,33.6],[-20.7,43.26],[-12.5,45.61],[23.5,50.1],[48,53.7],
    [76.2,57.2],[91.52,56.62],[96.5,54.6]],5.7,false],
  [[[-31.4,33.6],[-18,24.3],[-4.7,15.1],[9.3,8.4],[14,24],[18.08,33.5],[23.94,36.8],[24,40],[23.5,50.1]],3.6,false],
  [[[-20.7,43.26],[-19.8,59.1],[-22.8,80.5],[-25.8,83.3],[-35.4,117.1]],4.4,false],
  [[[-59,75],[-25.8,83.3]],3.25,false],
  [[[96.5,54.6],[109.85,52.98],[125.27,51.55],[140.2,49.07],[158.8,47.44],[168.53,45.91],[187.2,39.35],[204.6,32.08],[217.32,26.95],[225.61,24.74],[233.85,24.4]],3.2,false],
  [[[93.6,39.3],[111.4,37.7],[128.4,35.7]],2.1,false],
  [[[100.3,81.5],[84.2,81.54],[81.7,61.7],[81.09,57.02]],3.2,false],
  // Follow the widening by the inn and taper to the theatre courts.
  // Red Lion doorway, lamp and north kerb in POX0108327 (1900–09).
  profiledStreet([
    [109.65,93.3,5.58,1.52,1.3],[116.5,89.93,6.3,1.54,1.22],[126.51,88.68,4.77,1.21,1.41],
    [135.7,85.05,5.28,1.29,1.45],[145.33,80.4,5.47,1.26,1.23],
    [152.5,76.63,4.78,1.19,1.19],[157.54,74.12,3.65,1.08,1.12]
  ],true),
  // The path by the school turns into the market approach. The block
  // between it and George Street was occupied before the cinema.
  [[[84.2,81.54],[83.48,96.4],[83.34,107.7],[83.71,113.52],[78.7,115.9]],2.13,false],
  [[[125.27,51.55],[127.26,61.73],[129.11,69.08]],2.24,false],
  [[[23.94,36.8],[30.8,35.35],[56.1,37.44],[76,39.64],[93.6,39.3]],2.6,false],
  // Turl mouth. OS north/city join, POX0591107 looking south past the
  // Barnett House lamp. Keep the east walk broad and the west single
  // file at Walker's case. Widths inferred under the lettering. Continue
  // the Turl cross-section and tangent exactly at (410,78).
  profiledStreet([
    [410,78,6.5,1.4,2.6],[409.15,75.8,6.15,1.4,2.6],
    [407.8,72,6.65,1.81,2.66],[405.1,67.1,6.7,1.84,2.31],[403.7,58.1,6.7,1.92,1.92]
  ],'macadam'),
  // Broad Street widens east of Turl Street. Two different necks join
  // Catte Street, at the Indian Institute and beside the Clarendon Building.
  broadCarriageway,
  broadEnd,
  // Parks Road, Holywell and the western end of Savile Road
  parks,holywell,
  lowerWalton,
  [[[611.8,-190],[617.8,-171.6],[623.7,-152.3],[628.2,-145.3],[645.3,-150.7],[657.9,-151.6],[675,-149.4]],2.48,false],
 ]

// Following the rail back from Taunt's view the garden fence sweeps
// round into Beaumont. Both streets use the same diagonal flag here.
// Paired points are the back of the flags and the edge of the channel.
const waltonBend=[[-36.96,-22.41],[-38.81,-20.64]]
frontagePavement(lowerWalton,'right',[-45.6,-6.1],[-75,-334],[
  waltonBend,[[-38.39,-25.03],[-41.13,-23.94]],[[-39.4,-31.79],[-43.01,-31.02]],
  [[-39.89,-46.45],[-43.97,-46.26]],[[-40.4,-64.7],[-44.71,-64.51]],
  [[-41.62,-65.03],[-44.8,-64.97]],[[-45.31,-117.2],[-47.44,-117.06]],
  [[-45.32,-119.5],[-47.55,-119.36]],[[-48.12,-176.5],[-50.79,-176.36]],
  [[-48.07,-178.79],[-50.82,-178.66]],[[-48.28,-180.89],[-50.84,-180.79]],
  // POX0119044/45. Rail line across the recessed Institute forecourt.
  [[-50.02,-206.21],[-53.05,-206.02]],[[-49.89,-210.8],[-53.49,-210.53]],
  [[-54.86,-243.79],[-56.94,-243.59]],[[-59.89,-273.8],[-61.63,-273.67]],
  [[-62.05,-288.97],[-63.98,-288.84]],[[-68.31,-332.6],[-70.6,-332.05]],null
])

// Follow the actual end houses round the two St John corners. Cross
// the stable entries on lowered flags, not the full width of Alfred St.
const john=northRoads[18]
const westTurn=[[73.65,-20.16],[76.68,-17.08]],eastTurn=[[85.54,-22.4],[86.19,-17.75]]
frontagePavement(john,'left',[82.63,-12.03],[32.7,-190],[
  westTurn,[[72.69,-29.93],[73.72,-29.11]],[[69.03,-39.79],[70.86,-39.18]],
  [[66.49,-47.2],[68.69,-46.46]],[[63.9,-57],[65.68,-56.44]],[[59.7,-71.7],[61.29,-71.2]],
  [[57.4,-77.6],[59.73,-76.98]],[[48.2,-110.4],[50.46,-109.78]],
  [[37,-150.4],[39.53,-149.63]],[[34.6,-157.4],[37.65,-156.46]],null
],[northRoads[25],northRoads[23],northRoads[20]])
frontagePavement(john,'right',[82.63,-12.03],[32.7,-190],[
  eastTurn,[[87,-32.25],[80.32,-30.13]],[[84.19,-36.9],[79.15,-35.25]],[[81.26,-46.37],[76.97,-45]],
  [[77.5,-49.8],[76.23,-49.37]],[[70,-74.5],[67.89,-73.85]],[[69.1,-81.4],[66.42,-80.59]],
  [[55.36,-132],[52.73,-131.36]],[[45.3,-169],[42.81,-168.14]],[[42.1,-177.4],[40.63,-176.87]],null
],[northRoads[26],northRoads[23],northRoads[21]])
const northBank=northRoads[13]
frontagePavement(northBank,'left',[-45.6,-6.1],[82.63,-12.03],[
  waltonBend,[[-32.96,-19.66],[-34.08,-17.18]],[[-26.43,-17.64],[-26.98,-15.06]],
  [[-19.74,-16.91],[-19.91,-13.97]],[[-3.99,-17],[-4.1,-13.36]],
  [[4,-16.9],[3.93,-13.38]],[[21.6,-17.38],[21.47,-13.82]],[[44.2,-18.23],[44.05,-14.47]],
  [[57.6,-18.92],[57.35,-15.36]],[[66.35,-19.55],[66,-16.16]],westTurn
])
// Taunt POX0101219 (1909) and POX0104924 (1908). Meet the museum
// plinth, projecting stair apron, and Taylor corner without a second kerb.
frontagePavement(northBank,'left',[82.63,-12.03],[221.7,-38.1],[
  eastTurn,[[99.2,-23.6],[98.87,-19.31]],[[116.52,-25.22],[116.05,-21.52]],
  [[128.52,-27.83],[127.91,-23.66]],[[134.635,-27.507],[134.11,-24.46]],
  [[166.8,-35.346],[165.95,-30.96]],[[168.691,-33.938],[168.01,-31.44]],
  [[177.595,-36.259],[176.93,-33.59]],[[178.58,-38.21],[177.88,-33.85]],
  [[201.29,-43.74],[200.34,-39.97]],taylorBend
])

// OS city and north sheets, POX0102983 and POX0102886/7. The bend
// opens out opposite the theatre. Carry the flags back to the door
// lines on both chords, leaving the two cross streets open.
const george=northRoads[3]
frontagePavement(george,'left',[109,137.7],[255,96],[
  null,[[125,128.5],[125.46,130.23]],[[138,123.4],[138.68,127.41]],
  [[160,119.6],[160.48,121.68]],[[176.32,115.95],[176.78,118.91]],
  [[186.19,113.73],[186.76,116.43]],[[196,109.5],[196.76,113.09]],
  [[211,104.7],[211.99,106.71]],[[230,97.6],[230.78,99.91]],
  [[245,91.6],[245.91,94.36]],null
],[northRoads[6],northRoads[7],northRoads[14]])
const twining=[[116.6,143.71],[114.165,140.89]]
frontagePavement(northRoads[4],'left',[109,137.7],[115.95,159],[
  twining,[[117.382,147.183],[115.291,146.51]],[[118.971,154.242],[117.114,153.28]],null
])
frontagePavement(george,'right',[109,137.7],[240,101],[
  twining,[[129.4,140.83],[128.87,138.54]],
  [[148.56,136.62],[147.91,134.51]],[[164.19,133.19],[163.69,130.15]],
  [[182.53,129.26],[181.89,126.25]],[[191.93,127.25],[191.21,123.85]],
  [[197.04,126.04],[196.31,122.39]],[[207.4,122.55],[206.15,119.64]],
  [[224.1,116.31],[222.81,112.39]],[[237.33502,111.22],[235.49,107.24]],null
])

// Taunt POX0137316, 1912. The kerb sweeps across Martyr's corner.
// The oblique shop door lies several flags behind the turning point.
// Keep the common joint clear of both carriageways, OS city plate.
const martyrTurn=[[263.94,92.13],[259.05,87.46]]
frontagePavement(northRoads[14],'right',[255,96],[251,83.9],[
  [[264.49,94.59],[260.13,94.3]],[[263.94,92.13],[258.67,89.36]],martyrTurn
])
frontagePavement(northRoads[15],'right',[251,83.9],[280,75.7],[
  martyrTurn,[[265.44,90.54],[259.87,86.09]],[[268.09,87.74],[262.14,84.33]],
  [[273,85.28],[271.82,81.75]],null
])

// OS north inset, Taunt POX0104924 (1908) and the kerbside standards
// in POX0146872. The kerb rounds the hotel in front of the projecting
// dining-room bay. The two runs share the joint on the corner bisector.
const beaumont=northRoads[13],magdalen=northRoads[14],balliol=northRoads[16]
// West side. The display windows take a shallower line than the
// carriageway. Keep the opening to Friars Entry north of the big shop.
frontagePavement(magdalen,'left',[251,83.9],[231.1,13.3],[
  null,[[239.51,78.63],[243.75,77.34]],[[235.54,65.75],[240.2,64.34]],
  [[232.37,55.25],[237.11,53.82]],[[232.729,54.726],[236.994,53.45]],
  [[224.281,27.811],[229.151,26.365]],[[223.69,27.59],[229.04,26.01]],null
],[northRoads[33]])
// Follow the shallow south terrace bends. Carry the back of the
// flags past the cellar guards and break both edges at Gloucester St.
frontagePavement(beaumont,'right',[-9,-7.8],[159,-23.3],[
  null,[[13.8,.9],[13.78,-2.759]],[[40.45,.25],[40.32,-3.581]],
  [[53.1,-.19],[52.88,-4.038]],[[65.8,-1.15],[65.39,-5.798]],
  [[79.05,-2.15],[78.63,-6.811]],[[92.8,-4],[92.486,-7.873]],
  [[125.51,-7.32],[124.99,-11.675]],[[136.1,-8.95],[135.6,-13.06]],null
],[northRoads[28]])
const corner=randolphPoint(-19.22,0),mitre=[217.19,-31.97]
frontagePavement(beaumont,'right',[159,-23.3],[221.7,-38.1],[
  null,[[163.86,-15.16],[163.1,-18.48]],
  [randolphPoint(19.22,0),randolphPoint(19.22,3.27)],
  [randolphPoint(3,0),randolphPoint(3,3.65)],
  [randolphPoint(-3,0),randolphPoint(-3,3.65)],
  [corner,[214.08,-32.51]],[corner,[215.72,-32.74]],[corner,mitre]
])
frontagePavement(magdalen,'left',[231.1,13.3],[221.7,-38.1],[
  null,[[221.89,9.71],[225.47,9.43]],[[221.47,3.91],[225.16,3.3]],
  [randolphPoint(-18.54,-27.7),[224.97,-2.97]],
  [randolphPoint(-19.22,-27.7),[224.97,-2.97]],
  [randolphPoint(-19.22,-13.5),[221.65,-15.79]],
  [corner,[218.88,-29.39]],[corner,[218.21,-30.97]],[corner,mitre]
])

// St Giles opens all the way to the railings. Interpolate under the
// OS lettering from the churchyard fence to the hexagon (POX0064454).
// Behind the monument a joint divides the walk between the two fences.
const yard=[245.67,-14.57],rear=[244.37,-19.06]
const crown=[[242.87,-27.84],[242.71,-28.79]]
frontagePavement(magdalen,'right',[231.1,13.3],[221.7,-38.1],[
  null,[[241.5,-1],[235.34,-2.1]],[[240,-13.2],[236.69,-12.42]],
  [yard,[236.84,-14.44]],[rear,[237.06,-16.19]],
  [[241.84,-18.63],[237.21,-17.39]],[[238.56,-22.58],[237.52,-22.4]],
  [[240.33,-27.4],[239.66,-28.21]],crown
])
frontagePavement(balliol,'left',[265.6,1.7],[249.1,-43.6],[
  null,[[257.1,-4.5],[259.26,-5.2]],[[252,-16.1],[254.2,-16.94]],
  [yard,[253.41,-18.23]],[rear,[252.51,-19.19]],
  [[246.91,-19.5],[251.96,-19.86]],[[248.68,-24.32],[249.72,-24.5]],
  [[245.4,-28.27],[245.76,-29.26]],crown
])

export const castleRoads=[
  // Pacey's Bridge, New Road and the fork into Queen Street
  profiledStreet([
    [-172,234,11.2,1.65,1.65],[-149,233,11.2,1.65,1.65],[-133,232,11.2,1.65,1.65],
    [-120,233,11.2,1.91,1.91],[-113,234,11.2,2.1,2.1],[-109,236,11,2.28,2.28]
  ],true),
  // New Road, city plate. South kerb passes the castle and the hotel.
  profiledStreet([
    [-109,236,11,2.28,2.28],[-99,234.8,11,2.28,2.28],[-81,238.7,11,2.28,2.28],
    [-59,248,9.2,2.2,1.8],[-45,253,10,2.2,2],[-26,263,11,2.28,2.28],
    [-6,273,11,2.28,2.28],[15,285,11,2.28,2.28],[42,300,11,2.28,2.28],
    [64,313,11,2.28,2.28],[68,315.5,11,2.28,2.28],[80,323,11,2.28,2.28],
    [83,325,11,2.28,2.28],[98,335,10.4,2.3,2],[112,342.6,9.1,2.3,1.8],
    [131,352.4,9,2.3,1.8],[153,363.4,9.5,2.3,1.9],[171,371,8,2,1.55]
  ],false),
  // Lane beside the courthouse and Quaking Bridge
  [[[-113,234],[-113,247],[-109,255],[-102,270],[-95,286],[-88,304],[-82,321],[-78,332]],6,false],
  profiledStreet([
    [-127,353,6,1.05,1.05],[-115,350,6,1.05,1.05],[-105,345,6,1.05,1.05],
    [-92,339,6,1.05,1.05],[-78,332,6,1.05,1.05]
  ],true),
  // Castle Hill and County Hall approaches
  [[[42,300],[43,304],[38,314],[23,327],[18,337],[15,345],[23,360]],5,true],
  // OCC survey, 5 Oct 1910 and POX0091396. Carriages take the
  // eastern lane. The foot gate is offset from the porch axis.
  [[[91.9,330.93],[86.19,337.755],[81.5,344.2],[76.2,350.3],[69,359]],3.05,false],
  [[[59.1,331.96],[63,328.9],[72.9,335.34],[75.38,331.3],[80,323]],3.2,false],
  // OS city inset, Paradise Street. The paired dots give way to a single
  // broken kerb near the castle. Infer the narrow flags at the PH and
  // the opposite bend. Keep the return outside the pub's jetty.
  profiledStreet([
    [-80,410,4.8,.93,.93],[-71.6,415,4.72,.92,.92],[-63,420.1,4.67,.97,.95],
    [-58,423,4.72,1.74,1.74],[-50.95,427.24,4.72,1.74,1.74],[-43,432.3,4.73,1.17,1.14],[-31,440.8,4.92,1.08,.99],
    [-17,451.1,5.14,1.13,1.14],[-12.35,454.04,5.42,1.08,1.21],
    [-7,456.18,4.88,1.01,1.18],[0,457.26,3.83,1.03,1.07],
    [10,457.76,3.91,1.03,1.06],[20,457.29,4.04,1.05,1.09],
    [27,456.1,3.96,1.13,1.07],[33,454.71,3.91,1.18,1.08],
    [40,454.72,4.76,1.45,1.17],[47,453.6,5.28,1.52,1.32],[53,451.6,6,1.4,1.34],[60,450,6.1,1.32,1.19]
  ],true),
  profiledStreet([
    [-17,451.1,4.75,1.1,1.1],[-13.58,456.1,4.92,1.04,1.28],[-11.92,461.6,5.16,1.43,1.15],
    [-12.21,466,4.83,1.24,1.12],[-12.66,471.1,4.31,1.14,1.05],
    [-14.32,481.45,4.07,.98,1.05],[-14.64,487,4.31,1.11,1.03],[-15.5,491.5,4.15,1.05,1.12]
  ],false)
]
