import {cherwellDeck} from './east/magdalenLandscape.js'
import {pembroke} from '../colleges/pembroke.js'
import {balliolFloor} from '../survey/balliolSteps.js'
import {orielFloor} from '../survey/orielPorch.js'
import {merton} from '../colleges/merton.js'
import {barges} from '../water/barges.js'
import * as T from 'three'
import {workshop} from '../core/scene.js'
import {tomHeight} from '../colleges/tomTerrace.js'
import {meadowBuilding} from '../colleges/meadowBuilding.js'
import {tom} from '../colleges/tom.js'
import {cathedral} from '../colleges/cathedral.js'
import {aldates} from './central/aldates.js'
import {angle,world} from '../survey/southRoads.js'
import {meadow} from '../landscape/meadow.js'
import {plainWestDeck} from './east/plainWest.js'
import {onBridge} from '../survey/botanicSurvey.js'
import {inChannel,river} from '../water/waterways.js'

// Local EPSG:27700 to WGS84 linearisation from PROJ at Carfax.
function view(name,x,z,heading,tilt=0,height=1.65){
  return [name,...world(x,z),heading+angle*180/Math.PI,51.75192024-(z-326)*.0000089905-(x-336)*.0000000915,-1.25771675+(x-336)*.0000144852-(z-326)*.0000001473,height,tilt]
}
export const southPlaces=[
  view('St Aldate’s',346,357,156,7),
  view('Town Hall',350,374,70,19),
  view('City Library',371.15,400.71,55,17),
  view('New Inn',364,398,255,12),
  view('Post Office',374,422,263,18),
  view('Pembroke Street',391,474,302,13),
  view('Pembroke Square',389,518,291,12),
  view('Wolsey’s almshouses',405,552,302,10),
  view('Cathedral School',344,559,220,22),
  view('Old Palace',406,628.9,237,24),
  view('Tom Tower',399,566,18,17),
  view('Tom Gate',403,516.7,85,3),
  view('Tom Quad',482,512,267,14),
  view('Christ Church',431,506,105,9),
  view('Great Hall',468,509,154,11),
  view('Bodley Tower',478,510,128,14),
  view('Cathedral doors',481,522,86,10),
  view('Killcanon',499.84,485,354.73,13),
  view('Peckwater north range',528,409,353,8),
  view('Peckwater Quad',525,388,174,11),
  view('Canterbury Quad',565,417,90,11),
  view('Deanery Garden',542,473,343,12),
  view('Cathedral',588,526,282,21),
  view('Cathedral Spire',516,567,36,-12,38),
  view('Chapter House',539.9,551.8,38,6),
  view('Latin Chapel',539,488,145,17),
  view('Cloister',523,544,121,6),
  view('Corpus Christi',607.5,412.2,154,16),
  view('Oriel College',605.5,387.28,92,13),
  view('Oriel Square',578.5,390.7,79,18),
  view('Oriel gatehouse',628.2,386.52,272,13),
  view('Oriel Second Quad',618.3,331.6,181,11),
  view('Oriel chapel',662.5,402.7,322,27),
  view('Oriel Library',617.8,357,358,10),
  view('Oriel from above',553,449,40,-35,77),
  view('Merton Chapel',739.7,405.2,256,16),
  view('Merton Gate',706.8,390.12,104,20),
  view('Merton Street',708,389.65,245,23),
  view('Merton Library',699,435,166,13),
  view('Mob Quad',708.3,450.1,317,28),
  view('Fellows’ Quad',758.54,452.28,330,14),
  view('Merton Field',774,488,333,12),
  view('Chaplains’ Quad',547,582,135,18),
  view('Meadow Gate',566.65,636.5,354,17),
  view('Meadow Building',530,619,66,12),
  view('Broad Walk',638,614,267),
  view('New Walk',585.2,849,355),
  view('Christ Church Meadow',670,812,320),
  view('Cherwell bank',948,802,31),
  view('The Isis',596.8,1006,161),
  view('College barges',654,1066,166,2),
  view('Folly Bridge',440.1,943,102,-10),
  view('Christ Church from above',473,710,3,-43,188)
]
const group=new T.Group(),bridge=new T.Group()
for(const g of [group,bridge]){
  g.rotation.y=-angle
  const [x,z]=world(0,0)
  g.position.set(x,0,z)
}
const deckLevel=54.86+3.65-64
bridge.position.y=deckLevel
const builder=workshop(group),deck=workshop(bridge)
export const southBlocks=builder.blocks
function crossing(x,z){return z>=922&&z<=996&&Math.abs(x-432-.086*(z-900))<5.85}
export function walkingHeight(a,b,h){
  if(a>316&&a<322&&b> -67&&b< -61)return balliolFloor(a,b)??h
  if(a>630&&a<636&&b>383&&b<390)return orielFloor(a,b)??h
  if(a>400&&a<528&&b>445&&b<559)return h+tomHeight(a,b)
  return crossing(a,b)?deckLevel:h
}
export function inSouth(a,b){
  return (a>=225&&a<255&&b>=495&&b<=565)||b>=340&&a>=255&&b<=1158&&a<=1085&&(b>=360||a<=684)&&(b<=1012||a>=465)
}
export function clearSouth(a,b){
  if(!crossing(a,b)&&!onBridge(a,b)&&inChannel(a,b)&&cherwellDeck(a,b)===null&&plainWestDeck(a,b)===null)return false
  return builder.free(a,b)
}
export function south(scene){
  for(const _ of southSteps(scene)){}
}
export function* southSteps(scene){
  aldates(builder,deck);yield
  pembroke(builder);yield
  tom(builder);yield
  meadowBuilding(builder);yield
  cathedral(builder);yield
  merton(builder);yield
  meadow(builder);yield
  builder.blocks.push(...deck.blocks)
  barges(deck);yield
  yield* builder.finishSteps()
  yield* deck.finishSteps()
  group.traverse(o=>o.userData.surveyed=true)
  group.userData.footprints=builder.footprints
  // The bridge and barges use the same packed instance transforms as
  // the streets. Include them in the district's shader and culling pass
  // even when the river was loaded earlier on a Windrush start.
  scene.add(group,bridge)
}
export function water(scene,air){
  return river(scene,air)
}
