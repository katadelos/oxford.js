import {lockEdges} from './canalMargins.js'
import {northPounds,dukesPounds} from './northCanal.js'
import {eatonChannels} from './cherwellVale.js'
import {boatEdges,nurseryEdges,southfieldEdges,brake,copse,outline,
  manorEdges,middleEdges,northfieldEdges,sparseyEdges,cuttesloweEdges} from './eatonCloses.js'

// The OS double pecks mark a crossing. Leave the drove unfenced
// between the two Sparsey bridges (SP 518 118–522 120).
export const cherwellMargins=[
  ...[...northPounds,...dukesPounds].map(points=>({points,width:28})),
  ...lockEdges.map(({points})=>({points,width:10})),
  ...[brake,...copse].map(strips=>({points:outline(strips)})),
  // Mosaic tracing follows the banks too. Clear just that line and
  // its standards, retaining the independent estate hedges inland.
  ...eatonChannels.map(([line,width])=>({points:line,width:width+16})),
  {points:[[-458,-3792],[-229,-3813],[-133,-3560],[-357,-3513]]},
  {points:[[-354,-4800],[-270,-4862],[-219,-4824],[-317,-4758]]},
  {points:[[142,-3370],[193,-3384],[185,-3162],[143,-3157]]},
  ...nurseryEdges.map(([a,b,x,z])=>({points:[[a,b],[x,z]],width:11})),
  ...[...boatEdges,...southfieldEdges,...manorEdges,...middleEdges,...northfieldEdges,...sparseyEdges,...cuttesloweEdges]
    .map(({points})=>({points,width:17})),
  // Retain the automatic boundary below the Southfield standards.
  {points:[[344,-4194],[376,-4139],[393,-4095],[432,-4021],[469,-3975],[521,-3915],
    [564,-3861],[608,-3799],[613,-3785],[617,-3706],[625,-3562]],width:16,targets:['standard']},
  {points:[[-710,-6809],[-777,-6795],[-767,-6753]],width:12},
  {points:[[-645,-4293],[-665,-4202]],width:29},
  {points:[[-625,-3685],[-632,-3669],[-614,-3630]],width:12},
  {points:[[322,-5481],[532,-5548]],width:19},
  {points:[[550,-5282],[638,-5314],[744,-5342],[791,-5365],[835,-5381],[865,-5403],
    [921,-5424],[1106,-5490],[1294,-5556],[1303,-5559]],width:29},
  {points:[[1303,-5559],[1308,-5520],[1450,-5532],[1599,-5539],[1765,-5546]],width:8}
]

// OS 25-inch SP 51 09, Sunnymead opposite the 1911 boat yards.
// The straight sides of 26 end against a long diagonal. Model a
// cleaned drain there and leave the irregular riverside of 25 open.
// Cropping and the age of the last cut are estimates throughout.
const furlong=[[404,-3275],[590,-3352],[651,-3173],[469,-3101]]
const diagonal=[[226,-3008],furlong[3],furlong[2]]
export const meads=[
  ['Sunnymead 25','pasture',[[280,-3314],[323,-3351],[384,-3382],[524,-3417],[549,-3427],
    furlong[1],furlong[0],furlong[3],diagonal[0],[226,-3065],[212,-3126],[280,-3243]]],
  ['Sunnymead 26','hay',furlong],
  ['Sunnymead 27','pasture',[...diagonal,[720,-3034],[582,-3032],[322,-2955],[255,-2990]]],
  ['Sunnymead 39','hay',[[332,-2952],[582,-3032],[560,-2950],[562,-2820],[479,-2869],[391,-2918]]],
  // South Field Cottages to the inside of the great west bend. Preserve
  // the set-back of the riverside pastures from the diagonal cart road.
  ['Southfield 15','pasture',[[452,-4834],[482,-4814],[484,-4769],[481,-4723],[486,-4673],[436,-4666]]],
  ['Southfield 13','hay',[[211,-4628],[280,-4644],[429,-4666],[407,-4419],[394,-4305],
    [378,-4203],[337,-4192],[265,-4303],[223,-4390],[211,-4496]]],
  // The large meadow between the two channels is continuous across
  // the path. Short grazed turf near the cattle crossing, hay upstream.
  ['Sparsey drove','pasture',[[807,-5468],[871,-5414],[932,-5352],[1006,-5317],[1044,-5274],
    [1044,-5218],[1085,-5208],[1129,-5265],[1111,-5354],[1199,-5418],[1246,-5471],
    [1283,-5535],[1266,-5577],[1156,-5556],[1034,-5517],[922,-5481]]],
  ['Sparsey north','hay',[[718,-5574],[702,-5631],[742,-5686],[875,-5751],[951,-5777],
    [1005,-5785],[1078,-5851],[1161,-5872],[1224,-5757],[1218,-5680],[1239,-5610],
    [1266,-5577],[1156,-5556],[1034,-5517],[922,-5481],[807,-5468]]],
  ['Sparsey 86','hay',[[1350,-5942],[1617,-5945],[1614,-5835],[1625,-5794],[1560,-5788],
    [1468,-5816],[1415,-5802],[1350,-5798]]],
  ['Sparsey 85','pasture',[[1350,-5798],[1415,-5802],[1468,-5816],[1560,-5788],[1627,-5793],
    [1677,-5683],[1599,-5660],[1485,-5647],[1350,-5599]]],
  // Islip side. Stop the headland above the house cut. No inferred
  // fence along the water or across the junction with the Ray.
  ['Islip river close','pasture',[[1413,-6870],[1448,-6886],[1476,-6840],[1491,-6753],
    [1502,-6684],[1496,-6547],[1471,-6445],[1445,-6365],[1410,-6318],[1364,-6317],
    [1398,-6390],[1410,-6460],[1417,-6576]]],
  ['Islip lower','hay',[[1199,-6471],[1397,-6532],[1394,-6461],[1382,-6391],
    [1358,-6314],[1213,-6281],[1227,-6317]]],
  ['Northfield 107','hay',[[654,-6716],[718,-6673],[810,-6610],[898,-6544],
    [953,-6472],[955,-6346],[906,-6429],[822,-6520],[754,-6558],[600,-6630]]]
].map(([id,use,points])=>({id,use,points}))

export const drains=[
  diagonal,[furlong[3],furlong[0],furlong[1]],
  // Short stretches where an enclosure line runs parallel to the
  // brook below Islip Mill. Retain the headland crossing.
  [[1398,-6872],[1402,-6807],[1403,-6681],[1410,-6575],[1403,-6461],[1391,-6390],[1358,-6314]],
  [[1277,-6076],[1247,-5976],[1249,-5857],[1235,-5770]]
]
cherwellMargins.push(...drains.map(points=>({points,width:12})))
