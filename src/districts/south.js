import {pembroke} from '../colleges/pembroke.js'
import {oriel} from '../colleges/oriel.js'
import {merton} from '../colleges/merton.js'
import {barges} from '../water/barges.js'
import * as T from 'three'
import {workshop} from '../core/scene.js'
import {tom} from '../colleges/tom.js'
import {cathedral} from '../colleges/cathedral.js'
import {aldates} from './central/aldates.js'
import {angle,grid,world} from '../survey/southRoads.js'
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
  view('New Inn',364,398,255,12),
  view('Post Office',374,422,263,18),
  view('Pembroke Street',391,474,302,13),
  view('Tom Tower',405,548,21,25),
  view('Tom Gate',403,516.7,85,3),
  view('Tom Quad',449,510,279,23),
  view('Great Hall',479,532,152,17),
  view('Peckwater Quad',525,388,174,11),
  view('Canterbury Quad',565,417,79,11),
  view('Cathedral',590,547,300,16),
  view('Cloister',530,544,126,5),
  view('Corpus Christi',607.5,412.2,154,16),
  view('Oriel College',607,386.87,87,13),
  view('Mob Quad',708.3,450.1,318,18),
  view('Fellows’ Quad',758.54,452.28,330,14),
  view('Merton Field',774,488,333,12),
  view('Meadow Building',564,649,356,10),
  view('Broad Walk',638,614,267),
  view('New Walk',585.2,849,355),
  view('Christ Church Meadow',670,812,320),
  view('Cherwell bank',948,802,31),
  view('The Isis',596.8,1006,161),
  view('College barges',654,1066,166,2),
  view('Folly Bridge',440.1,943,102,-10),
  view('Christ Church from above',500,655,3,-43,122)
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
function crossing(x,z){return z>=922&&z<=996&&Math.abs(x-432-.086*(z-900))<5.85}
export function walkingHeight(x,z,h){
  if(z<555)return h
  const [a,b]=grid(x,z)
  return crossing(a,b)?deckLevel:h
}
export function inSouth(a,b){
  return (a>=225&&a<255&&b>=495&&b<=565)||b>=340&&a>=255&&b<=1158&&a<=1085&&(b>=360||a<=684)&&(b<=1012||a>=465)
}
export function clearSouth(a,b){
  if(!crossing(a,b)&&!onBridge(a,b)&&inChannel(a,b)&&plainWestDeck(a,b)===null)return false
  return builder.free(a,b)
}
export function south(scene){
  aldates(builder,deck)
  pembroke(builder)
  tom(builder);cathedral(builder);oriel(builder);merton(builder);meadow(builder)
  builder.blocks.push(...deck.blocks)
  barges(deck)
  builder.finish();deck.finish()
  group.traverse(o=>o.userData.surveyed=true)
  group.userData.footprints=builder.footprints
  scene.add(group)
}
export function water(scene,air){
  scene.add(bridge)
  return river(scene,air)
}
