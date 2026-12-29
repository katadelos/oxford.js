import {nearGarden,gardenFloor} from '../../colleges/worcesterLevels.js'
import {nearMarketRooms,marketLevel} from '../../districts/central/marketWalk.js'
import {nearMill,millLevel} from '../../survey/millLevels.js'
import {nearChurch,churchLevel,churchBase} from '../../colleges/stPeterPlan.js'
import {nearCamera,cameraFloor} from '../../districts/radcliffe/cameraFloorWalk.js'
import {nearLibrary,libraryFloor} from '../../university/libraryPlan.js'
import {nearTheatre,theatreFloor} from '../../university/sheldonianPlan.js'
import {clearCellar} from '../../districts/central/cellarPlan.js'
import {heightAt} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'
import {crossingClear} from '../../rail/crossings.js'

export const eyeHeight=1.65

// A number is a deck level in world metres. Null blocks the step. Outside
// all decks, undefined hands collision and elevation back to the street.
function nearDeck(x,z){
  return nearGarden(x,z)||nearMarketRooms(x,z)||nearChurch(x,z)||nearMill(x,z)||
    nearTheatre(x,z)||nearLibrary(x,z)||nearCamera(x,z)
}

export function walker({elevation,free,carts,freight,ready}){
  function walkable(x,z,from){
    return (!ready||ready(x,z))&&crossingClear(x,z,from)&&carts.clearForWalker(x,z)&&
      freight.clear(x,z)&&free(x,z)
  }
  function indoorLevel(x,z,feet,snap=false){
    if(nearGarden(x,z))return gardenFloor(x,z,feet)
    if(nearMarketRooms(x,z))return marketLevel(x,z,feet,heightAt(x,z),snap)
    if(nearMill(x,z)){
      const floor=millLevel(...grid(x,z),feet,snap)
      return floor!=null&&!freight.clear(x,z)?null:floor
    }
    if(nearChurch(x,z)){
      const base=heightAt(...churchBase)
      return churchLevel(x,z,feet??base,base,walkable)
    }
    if(nearCamera(x,z))return cameraFloor(x,z,feet,snap)
    return nearLibrary(x,z)?libraryFloor(x,z,feet,snap):theatreFloor(x,z,feet,snap)
  }
  function step(pos,x,z,floor,cellar){
    let next
    if(cellar){
      if(!clearCellar(x,z))return floor
      next=cellar.level(z)
    }else{
      if(nearDeck(x,z))next=indoorLevel(x,z,floor??elevation(pos.x,pos.z))
      // Carry the previous point into crossingClear. Once between the
      // warning gates a walker may continue towards the opposite exit.
      if(next===null||next===undefined&&!walkable(x,z,pos))return floor
    }
    pos.x=x;pos.z=z
    return next
  }
  // Resolve the two axes independently to slide along a wall. A running
  // diagonal still samples every narrow winder on a spiral stair.
  function move(pos,dx,dz,floor,cellar){
    const count=Math.ceil(Math.hypot(dx,dz)/.075)
    for(let i=0;i<count;i++){
      floor=step(pos,pos.x+dx/count,pos.z,floor,cellar)
      floor=step(pos,pos.x,pos.z+dz/count,floor,cellar)
    }
    return floor
  }
  return {walkable,indoorLevel,move}
}
