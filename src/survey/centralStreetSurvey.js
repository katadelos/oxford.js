import {way as chequersWay} from './chequers.js'
import {sheafWay} from './wheatsheaf.js'
import {profiledStreet,frontagePavement} from './streetProfile.js'

// College grid aligned with the long north range on the OS 25-inch plan.
export const mansfieldYaw=.392
const c=Math.cos(mansfieldYaw),t=Math.sin(mansfieldYaw)
export const mansfieldAt=(x,z)=>[654+c*x+t*z,-317-t*x+c*z]

// 1911, after the erection of the detached lodge in 1910. OS 25-inch
// north sheet: the carriage drive enters north of the lodge and divides
// by the chapel. The south side of the quad remains open.
const road=[[745,-17],[745.1,-42],[744.9,-91],[744,-146],// Dotted kerbs sweep west past Savile House.
  [740.2,-184.8],[735.1,-216.4],[725.2,-263.2],[718.5,-294.2],[714.1,-309.1],[706,-332],[698.6,-368],[679.5,-405],[670.1,-423.4]]
const savile=[[744,-146],[704,-149.7],[675,-149.4]]
export const mansfieldRoads=[
  [road,9.4,true],[savile,9.2,true],
  [[[721.93,-280.46],[712.68,-278.38],[704,-276.72],[699,-278.2],[695,-286],[690.87,-301.11],
    [682,-307],[672,-307.8],[657.82,-307.76],[648,-302],[638.2,-292],[640.83,-283.43],
    [634.5,-276.2],[633.2,-269.4],[638,-259],[646,-253],[655,-251],[667,-253],[699,-278.2]],3.1,false],
  [[[648,-266],[646.5,-274],[648,-284],[653,-293],[660,-298],[669,-299],[678,-296],
    [684,-289],[687,-280],[686,-272],[682,-265],[675,-260],[665,-258],[655,-260],[648,-266]],1.6,false],
  [[mansfieldAt(0,10),mansfieldAt(0,6.05)],2.8,false],
  [[[634.5,-276.2],mansfieldAt(-37.95,33.2)],1.8,false],
  [[[705.4,-334],[695.54,-335.77],mansfieldAt(33,-2.88),mansfieldAt(29,-5.72),mansfieldAt(0,-6.1),mansfieldAt(-30,-5.92),mansfieldAt(-42,-4.65)],2.3,false]
]

// OS 25-inch, checked against the 1898 inset in Wright & Wright's
// 17 Norham Gardens heritage statement p.12. The composite sheet includes
// later infill east of Wordsworth. Retain the open walk between the halls.
// Local x runs ENE along the last straight of Norham Gardens.
export const norhamYaw=.639
export const norhamPoint=(x,z)=>[578.82+.8027*x+.5964*z,-1085.29-.5964*x+.8027*z]

export const norhamRoads=[
  [[norhamPoint(-43,-20),[566,-1026]],1.9,false],
  [[norhamPoint(-2,-1.18),norhamPoint(40,-1.4)],3,false],
  [[norhamPoint(-123.8,-20),norhamPoint(-123.8,-4)],2.2,false],
  [[norhamPoint(-15.86,-20),norhamPoint(-15.86,-7)],2.5,false],
  [[norhamPoint(32,-23),norhamPoint(47.26,-15),norhamPoint(47.26,-6)],2.4,false]
]

export const queensWalk=[[[791.94,239.06],[792.69,230.4],[793.19,219.62],[795.61,179.48],[796.37,167.33],[797.42,158.18],[797.7,149.11],
    [799.85,147.03],[800.51,144.19],[799.53,141.5],[796.41,139.84],[796.06,133.61]],2.17,false]

// OS east. Continue the unkerbed bed from the garden corner of
// Queen's Lane, past the library. The garden wall cuts across the
// angle of the library. The inset obscures the joins under the name.
const queens=profiledStreet([
  [824.4,121.1,6.32,0,0],[807.51,121.23,6.91,0,0],[783.44,121.17,6.1,0,0],
  [762.5,119.11,11.98,0,0],[740.1,115.92,10.2,0,0],[719.41,111.93,9.55,0,0],
  [701.2,108.45,8.97,0,0]
],'cobbles')
for(const [side,points] of [
  ['left',[[824.24,124.04],[811.95,125.55],[780.65,124.56],[778.54,125.81],
    [766.96,125.29],[759.97,125.31],[703.49,115.01],[700.31,113.64]]],
  ['right',[[824.58,117.89],[808.96,117.98],[783.21,118.51],[783.12,114.03],
    [747.25,111.69],[702.22,104.83]]]
])frontagePavement(queens,side,queens[0][0],queens[0].at(-1),points.map(p=>[p,p]))

export const highNorthRoads=[
  [[[827.5,244.1],[827.5,236.1],[828.53,226.35],[830.66,206.73],[833.35,184.71],[833.83,178.95],[831.78,161.4],[831.33,156.25],[832.61,150.04],[831.55,143.4],[829.89,135.6],[827.25,131.83],[824.4,121.1]],4.66,true],
  queens,
  [[[832.56,194.16],[847.82,197.97],[868.11,199.53]],1.84,false]
]

export const highSouthRoads=[
  [chequersWay,1.82,true],
  [sheafWay,2.13,true],
  [[[402,394.52],[403.55,408.1],[406.14,412.96],[434.14,409.76]],2.87,true],
  [[[790,238.22],[790.29,247.88],[789.25,261],[787.86,277.6],[786.28,295.8],[784.41,317.3],[784.68,330.4],[785.17,343.96],[783.35,352.14],[783.52,354.83],[784.35,361.7],[784.62,372.04]],3.18,true],
  [[[910.8,263.3],[911.41,272.39],[907.86,284.12],[901.67,303.8],[895.34,325.77],[890.12,341.56],[886.98,355.9]],6.55,true]
]
