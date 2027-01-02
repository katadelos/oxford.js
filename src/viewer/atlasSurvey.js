import {leighWalks} from '../survey/evenlodeUplandsSouth.js'
import {commonPaths,berkshireParcels} from '../survey/berkshireFields.js'
import {westPaths,woods as westWoods} from '../survey/oxfordWestFields.js'
import {woods as wythamWoods} from '../survey/eynshamApproach.js'
import {southCopses} from '../survey/wythamCopses.js'
import {copses,pine,birch,clumps} from '../survey/southmoorValeWoods.js'
import {shiltonWoods,lewWoods,nortonWoods} from '../survey/valeWoods.js'
import {signetWoods} from '../survey/signetFields.js'
import {outline as copseEdge} from '../survey/eatonCloses.js'
import {rides} from '../survey/wythamRides.js'
import {lowerPaths} from '../survey/lowerMeadows.js'
import {leighWood} from '../survey/lowerFields.js'
import {suttonPaths} from '../survey/sutton.js'
import {blenheimLake} from '../data/blenheimLake.js'
import {streets,valeFootpaths} from '../survey/plan.js'
import {reaches,worcesterLake,hinkseyLake} from '../water/valley.js'
import {channels} from '../water/channelLevels.js'
import {hardwickStreams} from '../survey/hardwick.js'
import {mainLines} from '../rail/line.js'
import {extensions} from '../rail/formation.js'
import {witneyWest,curbridgeBranch} from '../rail/west.js'
import {formation as bamptonLine} from '../survey/curbridgeValeRail.js'
import {formation as alvescotLine} from '../survey/burfordValeRail.js'

import {places} from './places.js'
import {stationViews} from '../rail/shuttle.js'
import {illustration,landmarks} from './landmarks.js'
import {journeys} from '../activity/motorRoutes.js'
import {morris} from '../activity/bullnose.js'
import {teams} from './horseTeam.js'

// Survey the inks once. Field boundaries and roof outlines are already
// published together and can be added to the same drawing when available.
export function atlasSurvey(){
  const woodland=[],paths=[],railway=[],roads=[[],[]],water=[[],[],[]]
  for(const line of [leighWood,...wythamWoods,...westWoods,...copses,...pine,...birch]){
    const points=[]
    for(let i=0;i<line.length;i+=2)points.push([line[i],line[i+1]])
    woodland.push(points)
  }
  for(const line of [...southCopses,...berkshireParcels.filter(p=>p.use==='wood').map(p=>p.points),
    ...signetWoods.map(([line])=>line),...shiltonWoods.map(([line])=>line),
    ...lewWoods.map(([line])=>line),...nortonWoods.map(([strips])=>copseEdge(strips))]){
    woodland.push(line)
  }
  // A number of through lanes are laid on the farmland itself. Keep
  // the cart roads continuous and distinguish the dotted ways on foot.
  for(const {points,width} of [...lowerPaths,...westPaths,...commonPaths,...suttonPaths])
    (width>=2.5?roads[0]:paths).push(points)
  for(const {points} of [...rides,...leighWalks])paths.push(points)
  for(const street of streets){
    const [line,width]=street
    if(line.length)(valeFootpaths.has(street)?paths:roads[+(width>7)]).push(line)
  }
  for(const line of [mainLines[0],mainLines[4],...extensions.map(section=>section.down),
    witneyWest,curbridgeBranch,bamptonLine,alvescotLine])railway.push(line)
  for(const {points,width} of reaches)water[width>18?2:width>8?1:0].push(points)
  for(const line of channels)water[line[0][2]>11?2:line[0][2]>5?1:0].push(line)
  for(const line of hardwickStreams)water[0].push(line)
  const lakes=[blenheimLake,worcesterLake,hinkseyLake]
  const kinds=new Set(['train',...landmarks.map(([,kind])=>kind)])
  return {
    lines:[woodland,paths,railway,lakes,...roads,...water],clumps,
    places:places.map(([name,x,z])=>[name,x,z]),
    stations:stationViews.map(view=>places.indexOf(view)),
    landmarks,art:Object.fromEntries([...kinds].map(kind=>[kind,illustration(kind)])),
    motors:[morris,...journeys.map(j=>j.spec)].map(({make})=>({make})),
    teams:teams.map(({make,kind})=>({make,kind}))
  }
}
