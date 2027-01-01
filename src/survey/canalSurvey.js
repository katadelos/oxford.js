import {isis,along,mouth} from './lockSites.js'
// Worcester Street, OS 1900 (OA OXWOCPBA fig 10). In the last six
// metres the carriageway turns between two wharf walls. Take the
// centre and both widths at right angles to the axis of the arch.
export const worcesterBridge={x:-103,z:206,yaw:.84,d:11,kerb:3.65,west:18,east:18}
export function wharfPoint(u,v=0){
  const {x,z,yaw}=worcesterBridge,c=Math.cos(yaw),s=Math.sin(yaw)
  return [x+c*u+s*v,z-s*u+c*v]
}
export function wharfSection(u){
  const {east,kerb,d}=worcesterBridge,t=Math.max(0,(u-12)/(east-12))
  return {centre:2.02*t,road:kerb+(2.84-kerb)*t,edge:d/2+(4.28-d/2)*t}
}

// OS 25-inch. East pound beside Worcester College and the lower stream
// on the railway side meet at the gates of Isis Lock.
export const pound=[[-594,-952],[-594,-827],[-593,-704],[-592,-581],[-587,-490],[-580,-402],[-574,-348],[-563,-302],[-543,-247],[-514,-195],[-482,-149],[-467,-140],[-446,-118],[-418,-88],[-345,-24],[-295,15],[-250,46],[-202,75],[-175,94],[-157,114],[-149,136],[-144.4,160]]
// Jericho inset, parcel 14 opposite St Barnabas's Wharf. Follow the
// return of the lower stream against the railway. Keep a dry ridge
// carrying the horse road between this stream and the higher pound.
export const lower=[[-258,75],[-319,32],[-368,-5],[-418,-45],[-449,-54],[-465,-73,21],[-469,-86,21],[-479,-99,19],[-486,-106,17.4],
  [-497.5,-118,16.3],[-501.2,-126,14.8],[-508.4,-136,14.2],[-517,-148,12.5],
  [-530,-172,12],[-540,-194,11],[-552,-213,11],[-558,-231,10],[-561,-252,10],[-569.35,-274,12],[-581,-302,14],[-594,-324],[-611,-401],[-622,-462],[-635,-503],[-659,-530],[-668,-599],[-669,-645],[-659,-715],[-647,-800],[-646,-950]]
// The fork is wide enough for a boat to keep straight while the
// continuing pound curves east. The lower apron opens into the basin.
export const isisHead=[[-494,-166,10],[...along(isis,-25),6.4],mouth(isis,-1)]
export const isisTail=[mouth(isis,1),[...along(isis,24),6.8],[-450.4,-96,11],
  [-450.6,-90.2,17],[-456.7,-80.8,22],[-465,-76.4,21],[-474,-75,17]]
export const sheepwash=[[-473,-75],[-505,-77],[-548,-80],[-587,-83],[-599,-80]]
// OS Jericho inset. Follow the fine dots either side of the heavy boundary rule.
export const walton=[[[-75,-334],[-79,-356.2],[-84.6,-371],[-91.1,-385.2],[-100,-400],[-139.44,-450.74],[-183,-488],[-203.12,-512.45],[-224,-537],[-234,-548],[-265.5,-588],[-296.8,-625.5],[-331.8,-660.4],[-354,-684.3],[-374.1,-709.9],[-381.3,-724.6],[-389.6,-747.1],[-398,-763],[-409.4,-791],[-421.6,-820.6],[-436,-861],[-443,-891],[-448,-927],[-450,-948]],8.4,true]
// OA OXWOCPBA fig.10 (OS revised 1900), F.P. by Worcester College
// NE of the cut. Distinguish that walk from the Towing Path lettered
// between canal and stream. Its northern extent in the belt is inferred.
export const collegeWalk=[[-139,145],[-147,113],[-169,87],[-197,67],[-245,38],[-290,7],
  [-340,-32],[-413,-96],[-423,-103.3],[-440.9,-122.6],[-462.7,-145.5],[-476,-155]]
// OS 25-inch SP5006, BM 189.8. Cross the head of Isis Lock on the F.B.
// and pass the west faces of St Barnabas's Wharf and Eagle Ironworks.
// The short run to the south return of Walton Well Bridge is inferred.
const eastHead=along(isis,-15.59,-5.61),westHead=along(isis,-15.59,5.61)
// OS Jericho inset, Walton Bridge and the stepped path to the works.
// Keep the dogleg at the first pair of opposing front gardens. The
// setted street ends here and the narrower lane continues west.
export const waltonBridge={x:-594,z:-814.9,yaw:-.264,d:6.1,west:20,east:32}
export function waltonPoint(u,v=0){
  const {x,z,yaw}=waltonBridge,c=Math.cos(yaw),s=Math.sin(yaw)
  return [x+c*u+s*v,z-s*u+c*v]
}
const turn=v=>{
  const {x,z,yaw}=waltonBridge
  return [-605,z+Math.tan(yaw)*(605+x)+v/Math.cos(yaw)]
}
export const horseTurn=turn(0)
// Meet the high, landward edge of each ramp. The EA samples along
// the midline fall a further metre towards the cut.
export const waltonFeet=[{point:[-602.6,-836],level:-3.42},{point:[-602.8,-799],level:-3.02}]
export const tow=[[-156.62,145.59],[-158.96,133.81],[-164.4,118],[-180.5,100.9],
  [-207.5,83.3],[-250,61.2],[-300,28.6],[-350,-16.8],[-424,-82.1],[-452,-112],
  [-469,-130],eastHead,westHead,[-489,-139],[-497,-150],[-509.5,-170],[-522,-193],
  [-534,-215],[-546.6,-238],[-559.9,-272],[-570.5,-300],[-581.9,-346.5],[-588.2,-401],
  [-595.5,-489.5],[-600.2,-581],[-601.1,-704],[-602.2,-777],waltonFeet[1].point,turn(waltonBridge.d/2),horseTurn]
// The horse path continues from the west landing of Walton Well bridge.
// Follow the outside of the channel. The detour around the west ramp
// at Aristotle is inferred to keep the horse path passable.
export const hayfieldTow=[horseTurn,turn(-waltonBridge.d/2),waltonFeet[0].point,[-602.6,-950],[-602.6,-1010],
  [-598.5,-1061],[-586.3,-1098],[-569.2,-1141],[-560.2,-1202],
  [-543.4,-1259],[-530.2,-1336],[-526.3,-1378],[-529.4,-1390],[-542,-1394],
  [-545,-1399],[-545,-1409],[-538,-1415],[-530,-1421],[-532.3,-1434],[-534.4,-1507],
  [-539.5,-1560],[-546,-1593],[-554.1,-1627],[-561.2,-1661],[-566,-1682.6]]
// OS 25-inch, SP 505 062. The GWR drive bends north of the planted
// triangle and the Botley Road retaining wall. Infer the line across
// the open mouth where cabs can turn directly towards the bridge.
export const stationMouth=[-462,240.8]
export const stationDrive=[[-454,247.1],stationMouth,[-472,234],[-481,227],
  [-490,219],[-496,211],[-500,202],[-503,187],[-508.6,157],[-513.8,130],[-520,98]]
export const botleyWalk=[[-535,255.35],[-522,254.5],[-485,253.78],[-465,254.1],[-435,255.5]]
export const waterRoads=[walton,[tow,2.12,false],[hayfieldTow,2.08,false],[collegeWalk,1.72,false],
  [[[-535,248.9],[-522,248],[-509,247.55],[-470,247.1],[-454,247.1]],9.4,true],
  [botleyWalk,2.5,false],
  [stationDrive,6,false],
  [[[-349,168],[-345,160],[-323,155],[-281,150],[-266,143]],4,false],
  // Upper Fisher Row, OS 1900 (OXWOCPBA fig 10) and POX0103923.
  // Pass the east return of the Running Horses, keeping to the stream.
  [[[-184,159.8],[-190,145],[-192.86,139.97],[-209.24,124.09],[-235.91,101.91],
    [-264.53,85.14],[-281,73.1],[-319,45.2]],2.75,false],
  [[waltonPoint(waltonBridge.east),waltonPoint(0),waltonPoint(-waltonBridge.west),[-624.2,-824.14],[-660.65,-830.47],[-704,-838],[-755.23,-846.9]],5.4,false]]

// OS SP5006, BM 189.8. The angled F.B. spans the mill stream before
// climbing over the lock. The western end meets the Sheepwash path.
export const lockBridge=along(isis,-15.59)
// Carry the last bay to dry ground outside the turn of the lower
// stream. The path rounds parcel 188 behind the northern waterline.
export const millWalk=[along(isis,-15.59,5),[-482.31,-125.6],[-486.32,-104.3],
  [-485.9,-99.6],[-489.39,-93.72]]
export const isisPaths=[
  [[...millWalk,[-497,-88.3],[-509,-86.64],[-543,-89.3]],1.62,false],
]
