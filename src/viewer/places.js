import {crossPoint} from '../survey/goldenCross.js'
import {world,angle} from '../survey/southRoads.js'
import {randolphPorch,randolphPoint,randolphFirst} from '../survey/randolph.js'
import * as kent from '../survey/chequers.js'
import {houseCentre,houseRise,sheafPoint,barFloor,lodgeFloor} from '../survey/wheatsheaf.js'
import {publicHouses} from '../survey/publicHouses.js'
import {cooperFloors,cooperPoint} from '../survey/cooper.js'
import {cityViews} from '../survey/cityBrewery.js'
import {upper as lionUpper} from '../survey/lionPlant.js'
import {garageView} from '../survey/morris.js'
import {mooring} from './airship.js'
import {townViews} from './registration.js'
import {northOxfordViews} from '../survey/northOxfordViews.js'
import {radcliffeViews,bodleianView,schoolsWalkViews} from '../survey/radcliffeViews.js'
import {highSouthViews,highNorthViews} from '../districts/central/highViews.js'
import {eastViews} from '../survey/eastSurvey.js'
import {botanicViews} from '../survey/botanicSurvey.js'
import {plainViews,plainWestViews,plainSouthViews,plainEastViews} from '../districts/east/plainViews.js'
import {southPlaces} from '../survey/southPlaces.js'
import {westPlaces} from '../survey/westPlaces.js'
import {churchViews,churchBase} from '../colleges/stPeterPlan.js'
import {theatreViews} from '../university/sheldonianPlan.js'
import {libraryViews} from '../university/libraryPlan.js'
import {cameraViews,cameraDatum} from '../districts/radcliffe/cameraFloorWalk.js'
import {crossingViews} from '../rail/crossings.js'
import {yardViews} from '../rail/shunting.js'
import {stationViews} from '../rail/shuttle.js'
import {heightAt} from '../landscape/terrain.js'
import {millViews} from '../survey/windrushPlaces.js'

const rad=Math.PI/180
// Catalogue coordinates can be converted before the terrain is available.
// Register each group's height convention here and resolve it only on a visit.
const walking=new Map()
function standing(views,level){
  for(const [name] of views)walking.set(name,{level})
  return views
}
standing([garageView,...schoolsWalkViews])
standing(millViews,(h,street)=>street+h-1.65)
const pubViews=standing(publicHouses.flatMap(({views})=>views.map(([name,a,b,h,...view])=>
  [name,...world(a,b),h+angle/rad,...view])))
const kentViews=[['chambers',-2.928,-3.672,48,kent.first],['garret',-4,-3.03,44,kent.second]]
  .flatMap(([name,x,z,h,y])=>standing([['Chequers '+name,...world(...kent.point(x,z)),h+angle/rad,1.65,-7,3]],
    ()=>heightAt(...world(...kent.origin))+kent.rise+y))
const crossViews=[
  ['dining room',19.17,-7.95,261,-9,.15],
  ['reception',22.84,-4.95,47,-8,.15],
  ['bar',38.54,-3.07,123,-8,.15],
  ['upper passage',25.62,-10.42,73,-5,3.35],
  ['south chambers',16.43,3.29,189,-9,3.35],
  ['stable yard',33.24,-13.91,88,5,0]
].flatMap(([name,x,z,h,p,y])=>standing([
  ['Golden Cross '+name,...world(...crossPoint(x,z)),h+angle/rad,1.65,p,3]
],()=>heightAt(...world(327,278.5))+y))
const sheafViews=[
  ['public bar',-.90,1.19,247,-6,barFloor],
  ['lodge room',.08,2.939,168,-5,lodgeFloor]
].flatMap(([room,x,d,h,p,level])=>standing([
  ['Wheatsheaf '+room,...world(...sheafPoint(x,d)),h+angle/rad,1.65,p,3]
],()=>heightAt(...world(...sheafPoint(houseCentre,0)))+houseRise+level))
const factoryViews=[
  ['cartway',-.47,1.17,178,3,0],
  ['time clock',.03,4.88,131,-10,0],
  ['orders counter',3.39,2.34,228,-7,0],
  ['packing room',5.74,8.47,221,-12,0],
  ['boiling room',-.34,15.97,220,-9,0],
  ['boiler house',6.58,19.25,157,-5,0],
  ['wrapping room',-7.97,4.39,275,-11,1],
  ['jar loft',6.67,15.17,178,-4,1],
  ['cutting room',-8.08,3.79,274,-8,2],
  ['dining room',-3.66,6.12,55,-11,3]
].flatMap(([room,x,d,h,p,n])=>standing([
  ['Cooper’s marmalade factory '+room,...world(...cooperPoint(x,d)),h+angle/rad,1.65,p,3]
],()=>heightAt(...world(...cooperPoint(0,0)))+cooperFloors[n]))
const breweryViews=[
  ['Morrell’s Lion Brewery gates',-154.87,358.27,172,10],
  ['Morrell’s time clock',-155.09,369.26,236,-8],
  ['Morrell’s dray yard',-151.63,390.74,224,-6],
  ['Morrell’s mash tun',-161.95,383.49,307,0],
  ['Morrell’s wort pump',-162.22,386.59,64,-13],
  ['Morrell’s copper',-162.36,392.42,222,5],
  ['Morrell’s racking room',-172.61,390.24,311,-6],
  ['Morrell’s gallery',-156.22,388.49,90,-3,lionUpper],
  ['Morrell’s tun room',-142.45,380.12,163,-9,lionUpper],
  ['Morrell’s maltings',-159.49,415.21,171,-8],
  ['Morrell’s boiler house',-192.23,414.6,145,1],
  ['Morrell’s wheel house',-137.59,404.95,118,-5],
  ['Morrell’s stable court',-169.62,343.92,353,1],
  ...cityViews
].flatMap(([name,a,b,h,p,y])=>standing([[name,...world(a,b),h+angle/rad,1.65,p,3]],()=>y))
const absolute=h=>h
export const places=[
  ...[bodleianView,mooring,garageView,...townViews,...northOxfordViews,...radcliffeViews,
    ...highSouthViews,...highNorthViews,...eastViews,...botanicViews,...plainViews,
    ...plainWestViews,...plainSouthViews,...plainEastViews].map(([name,a,b,h,...view])=>
      [name,...world(a,b),h+angle/rad,...view]),
  ...southPlaces.map(([name,x,z,h,,,y,tilt])=>[name,x,z,h,y,tilt]),
  ...standing([
    ['Randolph Hotel bedroom',...world(...randolphPoint(-5.61,-7.423)),330.73+angle/rad,1.65,-8,3],
    ['Randolph Hotel single room',...world(...randolphPoint(-7.407,-3.906)),135.66+angle/rad,1.65,-13,2.53]
  ],()=>heightAt(...world(randolphPorch.east,randolphPorch.south))+randolphFirst),
  ...pubViews,...kentViews,...crossViews,...sheafViews,...factoryViews,...breweryViews,
  ...standing(libraryViews,absolute),...standing(cameraViews,h=>cameraDatum()+h),
  ...standing(theatreViews,absolute),...standing(churchViews,h=>heightAt(...churchBase)+h),
  ...standing(stationViews),...standing(yardViews),...standing(crossingViews),...westPlaces
].filter(place=>!stationViews.some(view=>view!==place&&view[0]===place[0]))

export function viewpoint(place,elevation,streetClear){
  const [name,x,z,bearing=0,h=1.7,tilt=0]=place
  const street=elevation(x,z),rule=walking.get(name)
  const floor=rule?.level?.(h,street)
  const above=rule?1.65:Math.max(1.7,h),y=(floor??street)+above
  if(!Number.isFinite(x+y+z+bearing+tilt))throw Error('Invalid location '+name)
  return {x,y,z,floor,above,heading:bearing*rad,pitch:tilt*rad,walking:!!rule||h<=1.8&&streetClear?.(x,z)}
}
