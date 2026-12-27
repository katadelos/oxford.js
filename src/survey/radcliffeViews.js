import {schoolsPoint} from './radcliffeSurvey.js'

// Crossing of the two passage axes in Old Schools, looking at the Five Orders.
export const bodleianView=['Bodleian',564.34,88.77,72.6]

// These close views need the pedestrian field of view and an unrestricted
// upward look, especially under the pendants and at the foot of the tower.
export const schoolsWalkViews=[
  ['Tower of Five Orders',...schoolsPoint(4.35,-25.25),76,1.65,22],
  ['Arts End',...schoolsPoint(24.9,-25.25),256,1.65,15],
  ['Proscholium',...schoolsPoint(-2.38,-14.8),346,1.65,14],
  ['Divinity School',...schoolsPoint(-8.45,-25.25),256,1.65,9],
  ['Divinity School vault',...schoolsPoint(-24.31,-25.25),76,1.65,63],
  ['Divinity School north door',...schoolsPoint(-18.7,-44.5),167,1.65,22],
  ['Duke Humfrey’s Library exterior',...schoolsPoint(-19.37,-6),346,1.65,24],
  ['Great Gate',...schoolsPoint(52.53,-25.25),256,1.65,24]
]
export const radcliffeViews=[
  ['Radcliffe Camera',581.4,205.7,9.5,1.68,20.8],
  ['Camera steps',572.24,114.81,158,1.7,21],
  ['St Mary’s west roof',575.2,242.45,67,17.8,-19],
  ['St Mary’s south porch',598.42,258.57,332,1.69,17],
  ['St Mary’s Madonna',594.68,253.6,342,1.67,46],
  ['St Mary’s porch vault',593.03,248.59,347.5,1.87,73],
  ['St Mary’s north entrance',604.83,197.86,175,1.68,14],
  ['St Mary’s Passage',578.51,240.93,351,1.58,6],
  ['St Mary’s lamp',576.56,219,170,1.65,16],
  ['St Mary’s Entry',580.82,237.16,261.35,1.53,0],
  ['St Mary’s tower',605.9,215.9,344,32.45,-9.5],
  ['Radcliffe Square',619.1,187.7,309,1.68,19.8],
  ['Brasenose Lane',541,143.17,82,1.7,9],
  ['All Souls',612.91,170.75,28,1.7,16],
  ['All Souls Great Quad',629.58,153.73,75,1.7,17],
  ['All Souls Cloister',657.13,147.95,255,1.7,10],
  ['All Souls Codrington',654.01,165.18,345,1.7,12],
  ['All Souls Chapel',642.15,131.75,164,1.7,10],
  ['All Souls Front Quad',650.94,194.55,166,1.7,10],
  ['All Souls High Gate',661.51,251.6,347,1.7,16],
  ['Old Schools',578.45,145.4,346,1.7,12],
  ['Schools passage',571.53,117.4,346,1.7,2],
  ...schoolsWalkViews,
  ['Proscholium west door',...schoolsPoint(-15.18,-37.27),85,1.7,12],
  ['Theatre court',...schoolsPoint(36.6,-60.7),250,1.7,9],
  ['Catte Street gates',...schoolsPoint(50.88,-61.55),255,1.7,6],
  ['Exeter Fellows’ Garden',...schoolsPoint(-31,-4.85),44,1.7,13],
  ['Bodleian from above',...schoolsPoint(6,37),346,69,-42],
  ['Catte Street',597.2,104.4,342,1.7,14],
  ['Bridge of Sighs',591.8,39.65,92,1.7,13.5],
  ['Hertford Bridge east',625,41.8,264,1.7,11],
  ['Hertford Old Quad',621,67,150,1.7,12],
  ['Hertford Chapel',627.8,76,151,1.7,19],
  ['Hertford Hall',630,83,292,1.7,17],
  ['Hertford North Range',627,89,349,1.7,9],
  ['Hertford New Quad',594.3,10.1,145,1.7,20],
  ['Smith Gate',569.8,31.5,78,1.7,19],
  ['Hertford from above',552,55,78,60,-41],
  ['Hertford College',592,82,80,1.7,16],
  ['Clarendon Building',541.92,3.2,166,1.7,19],
  ['Sheldonian Theatre',519.32,85.72,356,1.7,25],
  ['Sheldonian from Broad Street',505.62,39.65,147,1.7,27],
  ['Sheldonian from above',483.14,29.82,130,27,-15],
  ['University Church',570.5,165.3,146,1.7,25],
  ['Radcliffe Square from above',624,246,340,105,-46],
  ['Radcliffe plan',589.5,156.9,0,254,-89.95]
]
