import {grid} from './southRoads.js'
import {heightAt} from '../landscape/terrain.js'
import {nearCamera,cameraDatum,cameraFloor} from '../districts/radcliffe/cameraFloorWalk.js'
import {nearLibrary,libraryFloor} from '../university/libraryPlan.js'
import {nearTheatre,theatreFloor,centre} from '../university/sheldonianPlan.js'
import {cameraCentre,schoolsPoint} from './radcliffeSurvey.js'
import {nearChurch,churchLevel,churchBase} from '../colleges/stPeterPlan.js'
import {marketLevel,nearMarketRooms} from '../districts/central/marketWalk.js'
import {upperShops} from '../districts/central/marketPlan.js'
import {marketGrid} from './marketSurvey.js'
import {nearGarden,gardenFloor} from '../colleges/worcesterLevels.js'
import {millRooms} from './witneyMill.js'
import {millLevel} from './millLevels.js'
import {millStorey} from './millLayout.js'
import {broadHeight,X,Z,c,s} from '../districts/radcliffe/broadLevels.js'
import {clearSites} from '../world/obstacles.js'

// Each site owns its surveyed footprint, floor query and vertical sampling range.
// A query can return a floor height, null for a blocked move or undefined for street level.
export function floorSites(streetClear){
  const eye=cameraDatum(),base=heightAt(...churchBase)
  const sites=[]
  function add(owner,centre,w,d,near,query,low,high,step,gate){
    sites.push({owner,centre,w,d,near,query,low,high,step,gate})
  }
  add('radcliffeCamera',cameraCentre,23,26,nearCamera,cameraFloor,eye-1,eye+12,.39,229)
  add('oldSchools',schoolsPoint(-17,-25.25),33,25,nearLibrary,libraryFloor,-.4,12,.42,239)
  add('sheldonian',centre,20,22,nearTheatre,theatreFloor,-3.2,20.6,.48,265)
  add('stPeter',grid(churchBase[0]+18,churchBase[1]-5),25,18,nearChurch,
    (x,z,y)=>churchLevel(x,z,y,base,streetClear),base-3,base+.56,.43,289)
  add('marketStalls',marketGrid(upperShops[0].x,12),15,18,nearMarketRooms,
    (x,z,y,snap)=>marketLevel(x,z,y,heightAt(x,z),snap),-4,6,.44,249)
  add('worcesterCollege',[-122,26],11,10,nearGarden,gardenFloor,-6,5,.4,250)
  for(const room of Object.values(millRooms)){
    const m=room.point(0,-room.depth/2)
    const [u,v]=room.point(room.width/2,0),[p,q]=room.point(-room.width/2,0)
    add('witneyMills',m,Math.max(Math.abs(u-m[0]),Math.abs(p-m[0]))+.1,Math.max(Math.abs(v-m[1]),Math.abs(q-m[1]))+.1,
      (x,z,e,n)=>{const [a,b]=room.local(e,n);return Math.abs(a)<room.width/2&&b<=0&&b>=-room.depth},
      (x,z,y,snap,e,n)=>millLevel(e,n,y,snap),room.floor,room.floor+(room.levels-1)*millStorey+.3,.5,319)
  }
  add('clarendon',[X-35*s,Z-35*c],12,14,()=>true,(x,z,y,snap,e,n)=>{
    const t=broadHeight(e,n,-1e4)
    if(t!==-1e4&&clearSites(e,n)&&streetClear(x,z))return t
  },0,0,1,260)
  return sites
}
