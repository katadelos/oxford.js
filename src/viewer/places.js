import {world,angle} from '../survey/southRoads.js'
import {garageView} from '../survey/morris.js'
import {mooring} from './airship.js'
import {townViews} from './registration.js'
import {northOxfordViews} from '../survey/northOxfordViews.js'
import {radcliffeViews,bodleianView} from '../survey/radcliffeViews.js'
import {highSouthViews,highNorthViews} from '../districts/central/highViews.js'
import {eastViews} from '../survey/eastSurvey.js'
import {botanicViews} from '../survey/botanicSurvey.js'
import {plainViews,plainWestViews,plainSouthViews,plainEastViews} from '../districts/east/plainViews.js'
import {southPlaces} from '../survey/southPlaces.js'
import {westPlaces} from '../survey/westPlaces.js'
import {churchViews} from '../colleges/stPeterPlan.js'
import {theatreViews} from '../university/sheldonianPlan.js'
import {libraryViews} from '../university/libraryPlan.js'
import {cameraViews} from '../districts/radcliffe/cameraFloorWalk.js'
import {crossingViews} from '../rail/crossings.js'
import {yardViews} from '../rail/shunting.js'
import {stationViews} from '../rail/shuttle.js'

const rad=Math.PI/180
export const places=[
  ...[bodleianView,mooring,garageView,...townViews,...northOxfordViews,...radcliffeViews,
    ...highSouthViews,...highNorthViews,...eastViews,...botanicViews,...plainViews,
    ...plainWestViews,...plainSouthViews,...plainEastViews].map(([name,a,b,h,...view])=>
      [name,...world(a,b),h+angle/rad,...view]),
  ...southPlaces.map(([name,x,z,h,,,y,tilt])=>[name,x,z,h,y,tilt]),
  ...libraryViews,...cameraViews,...theatreViews,...churchViews,...stationViews,
  ...yardViews,...crossingViews,...westPlaces
].filter(place=>!stationViews.some(view=>view!==place&&view[0]===place[0]))
