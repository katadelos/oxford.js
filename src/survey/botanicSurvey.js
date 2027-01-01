// OS sheet in metres east and south of E451000 N206500. The axis from
// Danby Gate to the lower fountain crosses the centre of the walled garden.
export const gardenBearing=.506
const c=Math.cos(gardenBearing),s=Math.sin(gardenBearing)
export function garden(x,z){
  return [1028.9+c*x-s*z,425.45+s*x+c*z]
}
export const bridgeBearing=.715,bridgeLength=134.74
const C=Math.cos(bridgeBearing),S=Math.sin(bridgeBearing)
export function bridge(x,z){
  return [1113.18+C*x-S*z,386.05+S*x+C*z]
}
// 1 m EA surface heights along the crown of the carriageway. The two
// pedestrian refuges are the only projections beyond the straight parapet.
export function deck(x){
  const t=x/bridgeLength
  return 59.96-64-(.525+.189*t)*(2*t-1)**2
}
export function parapet(x){
  return 7.24+2.71*Math.max(0,Math.min(1,(x-55.55)/3.84,(77.73-x)/3.84))
}
export const kerb=5.04
// The tram heads follow the measured crown. Infer a fall of 1 in 70 to
// the channels, easing it out over the first course at each abutment.
export function metal(x,z){
  return deck(x)-.014*Math.max(0,Math.abs(z)-.92)*Math.min(1,x/5,(bridgeLength-x)/5)
}
export function flagsAt(x,z){
  return metal(x,kerb)+.09+.012*Math.min(3,Math.abs(z)-kerb)
}
export function bridgeHeight(a,b){
  const x=C*(a-1113.18)+S*(b-386.05),z=Math.abs(C*(b-386.05)-S*(a-1113.18))
  if(x< -1e-7||x>bridgeLength+1e-7||z>parapet(x))return null
  return z>kerb?flagsAt(x,z):metal(x,z)
}
export function onBridge(a,b){
  return bridgeHeight(a,b)!==null
}

export const cherwellNorth=[
  [1185,80,5.1],[1186,95,5.4],[1189,116,5.2],[1193,137,5.5],[1194,152,5.4],
  [1198,179,4.4],[1200,193,3.8],[1201.7,204,4.1],[1201.6,211,4.15],
  [1199.1,218,4.1],[1195.5,225,4.2],[1190,233,4.3],[1185,241,4.3],[1183,253,4.7],[1180.4,266,5.2],[1175,280,6],[1171.8,287,6],[1162.2,312,9.5],
  [1151,336,10.8],[1137.2,357,10],[1132,371,11.1],
  // Turn through the west arch group clear of the High Street ramp.
  [1130.8,383,10.7],[1128,396,10.4],[1122,406,9.8],[1116.19,416.79,8.65],
  [1108.24,446.64,7.15],[1106,467,6.4],[1106,493,6.6],[1092,503.5,6.7],[1071,514,7.2],
  [1047,526,7.5],[1012,543,6.7],[978,558,6.3],[956,578,6]
]
export const cherwellHead=[
  // OS 25-inch 1027/1049. Follow the outside of the Water Walks from
  // Holywell Ford round the meadow to the fork above Magdalen Bridge.
  [[1187,58,5],[1197,50,4.6],[1214,41,4.1],[1246,24,4.3],[1254,21,4.2],
    [1261,21,4.1],[1300,25,4.5],[1360,31,4.5],[1443,41,4.6],[1496,46,4.5],
    [1534,49,4.8],[1542,51,5],[1546,56,5.1],[1547,67,5.4],[1545,84,5.3],
    [1542,99,5.4],[1536,115,5.3],[1527,132,5.1],[1518,146,5],[1510,155,5.5],
    [1494,168,5.4],[1475,182,5.8],[1452,199,5.3],[1441,209,5.6],[1420,229,5.3],
    [1404,250,4.6],[1387,264,4.9],[1371,275,5.1],[1346,296,5.4],[1322,317,5.8],
    [1308,329,6.3],[1297,336,6.7],[1284,342,6.5],[1254,355,6],[1238,362,6.1],
    [1214,374,5.9],[1170,388,5.7],[1140,397,6.3],[1124,394,7.9]],
  [[1546,56,4.8],[1559,58,4.4],[1571,58,4.2],[1600,63,4.2],[1629,69,4.7],[1644,78,5]],
  [[1492,322.61,4.77],[1475.38,326.95,4.64],[1465.16,335.39,4.92],[1455.23,345.38,4.63],
   [1441.73,359.43,4.61],[1435.29,367.26,4.48],[1426.48,379.78,4.29],[1418.52,389.43,4.31],
   [1410.54,397.36,4.21],[1402.21,403.86,3.99],[1392.94,409.38,3.89],[1377.46,418.47,4.11],
   [1345,413,4.6],[1302,421,5.1],[1260,427,5.2],
    [1229,436,5.8],[1213.8,442,7.9],[1198.6,460,8.8],[1180,480,8.7],[1166,502,7.6],
    [1160,522,7.2],[1159,552,6.7],[1155,581,6.6],[1139,630,7.8],[1134,659,8.4],
    [1117,691,8.9],[1087,728,8.1],[1052,758,7.2],[1008,774,8.1],[973,757,8]],
  [[1106,493,5.9],[1122,500,5.2],[1139,516,4.25],[1158,531,5.46]]
]
const path=(line,w)=>[line.map(p=>garden(...p)),w,false]
export const botanicRoads=[
  [[[1018,303.4],[1004.6,324.8],[983,362.9],[966.5,395.5],[953.1,422.6],[949.8,436.6],[950.3,445.3],[960.3,455.4],[1003.3,487.7]],4.28,true],
  // POX0066451. Pale metalling either side of the tram. Infer
  // the same width of granite pitching as the turn into The Plain.
  [[bridge(0,0),bridge(bridgeLength,0)],2*kerb,'tram-setts'],
  path([[1.08,-88],[1.4,-80],[.86,-65],[0,-55],[0,-12],[0,-5.7]],3.86),
  path([[0,5.7],[.04,48.9],[0,52.85]],3.63),
  // Stop the round end at the eastern edge of the Rose Lane carriageway.
  path([[-65.45,-1],[-57,-1.2],[-33,-1.04],[-7,-.56]],3.51),
  path([[6.35,0],[31.6,0],[56,.12],[73,.25]],3.28),
  path(Array.from({length:33},(_,i)=>[5.72*Math.cos(i*Math.PI/16),5.7*Math.sin(i*Math.PI/16)]),4.32),
  path([[-56.6,-42.73],[-56.57,46.2],[-55.4,48.9],[-53.12,50.1],[53.7,50.52],[54.96,47.34],[53.8,-37.9],[54.28,-40.65],[-53.51,-40.91],[-56.6,-39.4]],3.17),
  path([[-32.12,-40.5],[-32.12,38.22],[-31.12,44.32],[-28.98,47.2],[-22.41,50]],3.34),
  path([[-56,35.91],[-51.4,36.8],[-34.7,38.36],[-32,39]],2.69),
  path([[31.53,-40.44],[31.53,50.17]],3.13),
  path([[-56.1,-40.81],[-56,-58.34],[-57.4,-61.39],[-70,-61.82]],3.07),
  path([[-32,-62.65],[.3,-62.52],[45,-61.67],[50,-58.2],[56.3,-54.5],
    [59.1,-52],[59.81,-50.5],[59.15,-45.3],[60.25,-39.4],[63.41,-29.11],[65.96,-25.7],[66.2,-24.44],
    [68.37,-15.82],[73.1,1.69],[71.82,42.25],[69.56,52],[68.17,55.5],[65.23,59.2],[63.65,62.7],[63.04,65.79],[60.33,67.16],[53.23,68.7],[50.68,65.1],[50.78,54.66]],2.57),
  path([[-58.49,53.01],[-52.5,58.03],[-42,60.57],[-17.93,63.4],[0,66.32],[13.16,69],[15.26,55.2],[50.78,54.66]],2.78),
  path(Array.from({length:29},(_,i)=>[6.57*Math.cos(i*Math.PI/14),59.69+6.44*Math.sin(i*Math.PI/14)]),2.78)
]
// EA survey at each centre. Keep the water at the masonry datum even
// if the viewer first loads the distant, coarse terrain at another site.
export const basins=[{z:0,scale:1,datum:56.5-64},{z:59.69,scale:.685,datum:56.415-64}]
export const botanicViews=[
  ['Botanic order beds',...garden(-22,10.9335),110,1.47,-10],
  ['Botanic family beds',...garden(-27,34.52),39,1.62,-5],
  ['Botanic garden walk',...garden(0,22),29,1.68,-4],
  ['Danby Gate',...garden(.4,-70.35),209,1.68,11],
  ['Botanic Garden',...garden(10.94,0),299,1.68,4],
  ['The glasshouses',...garden(71.82,3.96),342,1.67,5],
  ['Rose Lane',...garden(-63,-2.4),100,1.66,7],
  ['Magdalen Bridge',...bridge(51,5.64),306.5,1.69,9],
  ['Punts on the Cherwell',...bridge(20,-6.32),12,1.69,-15],
  ['Botanic Garden from above',...garden(0,114.3),29,113,-44]
]

// Garden side of the Cherwell. OS 25-inch, plot 1916, and the downstream
// view POX0560742 (1904). Keep the wall and retained soil on the same line.
export const gardenBank=[[1112.65,396.8],[1108.4,409],[1104.55,421],[1101.5,432],
  [1099.3,447],[1097.7,467],[1098.2,488],[1097,491],[1090,496],
  [1066,509.3],[1043,521.4],[1009,537],[975,550]]
