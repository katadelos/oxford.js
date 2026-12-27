import {decks,north,channels,west,east} from './crossings.js'
import {lambFloor} from '../districts/north/lambLevels.js'
import {terraceFloor} from '../colleges/worcesterLevels.js'
import {eagleFloor} from '../districts/north/eagleLevels.js'
import {museumFloor} from '../university/ashmoleanLevels.js'
import {millDeck} from './witneyMill.js'
import {nearMill} from './millLevels.js'
import {kebleHeight} from '../colleges/kebleLawnLevels.js'
import {headingtonDeck} from '../districts/east/headingtonLevels.js'
import {motteLevel} from '../districts/west/motteLevels.js'
import {castleMillFloor} from '../districts/west/castleMillMargins.js'
import {canalWharfLevel} from '../districts/west/canalWharfLevels.js'
import {parksBridgeHeight} from '../university/parksLevels.js'
import {landingHeight} from '../districts/east/marstonLevels.js'
import {railHeight} from '../districts/west/railStationLevels.js'
import {crossingHeight} from '../rail/crossingLevels.js'
import {bridgeHeight} from './botanicSurvey.js'
import {churchBase,churchDeck,nearChurch} from '../colleges/stPeterPlan.js'
import {broadHeight} from '../districts/radcliffe/broadLevels.js'
import {maryDeck} from './maryDeck.js'
import {examinationDeck} from './examinationPorch.js'
import {schoolsHeight} from './radcliffeSurvey.js'
import {grid} from './southRoads.js'
import {walkingHeight} from './southGround.js'
import {heightAt} from '../landscape/terrain.js'

// The surface survey reads the structural deck before any flags are laid.
export function walkingLevel(pavement){
  return function elevation(x,z,ground){
    if(nearChurch(x,z)){
      const h=churchDeck(x,z)
      if(h!==undefined)return heightAt(...churchBase)+h
    }
    const [a,b]=grid(x,z)
    const motte=motteLevel(a,b)
    if(motte!==undefined)return motte
    const museum=museumFloor(a,b)
    if(museum!==undefined)return museum
    const eagle=eagleFloor(a,b)
    if(eagle!==undefined)return eagle
    const lamb=lambFloor(a,b)
    if(lamb!==undefined)return lamb
    const terrace=terraceFloor(a,b)
    if(terrace!==undefined)return terrace
    if(nearMill(x,z)){
      const deck=millDeck(a,b)
      if(deck!==null)return deck
    }
    // Sampled for every walker and axle. Keep the outlying crossings,
    // platforms and bridges out of the central streets' ground queries.
    if(b< -500||b>950){
      const crossing=crossingHeight(x,z)
      if(crossing!==null)return crossing
    }
    if(b>950||a< -13000&&b> -500&&b<0){
      const deck=decks.height(a,b)
      if(deck!==null)return deck
    }
    if(b< -2400){
      const landing=landingHeight(a,b)
      if(landing!==null)return landing
    }
    if(b< -140&&a>940&&a<1800){
      const deck=parksBridgeHeight(a,b)
      if(deck!==null)return deck
    }
    if(b< -500){
      const deck=north.height(a,b)
      if(deck!==null)return deck
    }
    if(a> -270&&a< -45&&b>60&&b<496){
      const mill=castleMillFloor(a,b)
      if(mill!==null)return mill
    }
    if(b<=222){
      const canal=channels.height(a,b)
      if(canal!==null)return canal
    }
    const h=walkingHeight(a,b,ground??heightAt(x,z))
    if(a> -153&&a<12&&b>128&&b<254||a> -230&&a< -225&&b>110&&b<115){
      const quay=canalWharfLevel(a,b,h)
      if(quay!==null)return quay
    }
    if(Math.abs(.906*(a+548)-.423*(b+80))<2.25){
      const run=Math.abs(.423*(a+548)+.906*(b+80))
      if(run<34)return h+Math.min(2.35,(34-run)*.1175)
    }
    const surface=kebleHeight(a,b,h+pavement(x,z))
    if(a>588&&a<613&&b>210&&b<251)return maryDeck(a,b)??surface
    if(a>860&&a<868&&b>259&&b<267)return examinationDeck(a,b)??surface
    if(a>500&&a<556&&b>68&&b<122)return schoolsHeight(a,b,surface)
    if(a< -350)return west.height(a,b)??railHeight(a,b,surface)
    return a>1050?headingtonDeck(a,b)??east.height(a,b)??bridgeHeight(a,b,surface):broadHeight(a,b,surface)
  }
}
