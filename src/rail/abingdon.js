import {radleyLines} from './radley.js'
import {abTerminus} from '../survey/abTerminus.js'

// OS 25 inch Berkshire SU5298, SU5297, SU5197, SU5097 and SU4997.
// GWR c.1910. Culham Ticket Office, The Abingdon branch, 1910 revision.
// The independent single from the Radley bay runs parallel to the main
// pair as far as the former Abingdon Junction. The junction station
// closed in 1873. No intermediate passenger platform at Thrupp.
// EA 5 m DTM through the cutting and across the surviving banks, 1 m
// through Barton. Interpolate over the former pits and the lost ironwork.
const parallel=[
  radleyLines[0].points.at(-1),[1606.4,8000,-6.64],[1604.3,8090,-6.78],
  [1603.4,8210,-6.98],[1602.35,8350,-7.23],[1601.13,8470,-7.49],
  [1599.1,8570,-7.64],[1596.1,8670,-7.69],[1591.6,8770,-7.68],
  [1587.35,8850,-7.63]
]
const approach=[
  radleyLines[1].points.at(-1),
  ...parallel.slice(1).map(([a,b,h])=>[a-5.49,b,h]),
  [1577.6,8884,-7.78],[1570.8,8914,-7.92],[1558.9,8944,-8.07],
  [1542,8972,-8.21],[1520.1,8997,-8.35],[1495,9019,-8.48],
  [1465,9040,-8.62],[1420,9068,-8.86],[1360,9104,-9.14],
  [1300,9138,-9.45],[1210,9190,-9.91],[1110,9230,-10.32],
  [1010,9262,-10.69],[920,9282,-10.94],[835,9294,-11.12],
  [755,9299,-11.23],[690,9297,-11.28],[580,9288,-11.24],
  [400,9273,-11.22],[220,9256,-11.29],[0,9237,-11.35],
  [-180,9223,-11.33],[-380,9206,-11.13],[-540,9193,-10.84],
  [-645,9187,-10.41],[-705,9178,-10.12],[-745,9167,-9.92],[-780,9160,-9.77]
]
const points=[...approach,...abTerminus.toReversed()]
export const abingdonLine={
  points,tracks:1,built:[[approach.length,points.length-1]],
  stops:[{name:'Abingdon',a:-1126,b:9218.94,side:1}]
}

// Keep the main roads through Nuneham and the cutting on the way
// towards Culham. The same bank carries the branch north of the fork.
export const culhamMain={
  tracks:2,decks:[[16,17]],points:[
    ...parallel,[1583,8930,-7.52],[1578,9030,-7.34],[1575.6,9130,-7.18],
    [1576.7,9220,-7.05],[1580.6,9320,-6.93],[1585.4,9390,-6.84],
    [1590,9448,-6.76],[1599.6,9538,-6.58],[1609,9610,-6.28],
    [1620,9696,-5.93],[1636,9780,-5.54],[1657,9870,-5.16],
    [1681,9960,-4.78],[1708,10050,-4.39],[1737,10140,-4.12]
  ]
}

// OS SU5097–5297. The bend above Abingdon Lock, the ferry and the
// meadows below Thrupp. Tie into the pool above the lock in abRiver.js.
export function radleyWaters(add){
  add([[97,9400],[118,9457],[136,9518],[177,9534,45],[223,9528],
    [248,9547],[283,9605],[301,9665],[324,9715],[371,9754],
    [445,9764],[568,9771],[700,9802],[811,9828],[932,9835],
    [1013,9821],[1110,9785],[1195,9761],[1295,9699],
    [1450,9632],[1489,9616],[1518,9562],[1561,9530],[1597,9508],
    [1682,9473],[1808,9432],[1916,9377],[2013,9318],[2120,9281],[2220,9274]],
    43,b=>-14.42+.00025*Math.max(0,b-9400))
}
