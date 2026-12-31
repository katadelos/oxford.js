import {loadGround} from '../../tools/sim-survey.js'
import {places,viewpoint} from '../../src/viewer/places.js'
import {anchorFor} from '../../src/survey/windrushPlaces.js'
import {tileSize} from '../../src/landscape/terrainTiles.js'
import {extent,horizon} from '../../src/data/heights.js'
import {bounds} from '../../src/data/wallingfordTerrain.js'
import {waterSurvey} from '../../src/water/acoustics.js'

export async function navigation(write){
  const grids=[extent,[...bounds,bounds[3]],horizon]
  const ground=await loadGround()
  await write('water.bin',waterSurvey())
  const locations=places.map(place=>{
    const [name,x,z]=place
    const {y,heading,pitch,walking}=viewpoint(place,ground.elevation,ground.streetClear)
    return {name,anchor:anchorFor(name),x,y,z,heading,pitch,flying:!walking,focus:place[6]}
  })
  await write('navigation.json',JSON.stringify({grids,tileSize,places:locations}))
  return ground
}
