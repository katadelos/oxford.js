import {crossPoint,hotelFloor,hotelInside,hotelLevel} from './goldenLevels.js'
import {cellarLevel,cellarBed} from './chequersCellar.js'
import * as kent from './chequers.js'
import {randolphPorch,randolphPoint,randolphUpper,randolphFirst} from './randolph.js'
import {grid,world} from './southRoads.js'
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
import {houseCentre,houseRise,sheafPoint,barFloor,atticFloor,inSheaf,sheafLevel} from './wheatsheaf.js'
import {cooperPoint,worksInside,cooperLevel,cooperFloors} from './cooper.js'
import {addLionFloors} from './lionPlant.js'
import {cityFloors} from './cityBrewery.js'
import {millRooms} from './witneyMill.js'
import {millLevel} from './millLevels.js'
import {millStorey} from './millLayout.js'
import {broadHeight,X,Z,c,s} from '../districts/radcliffe/broadLevels.js'
import {clearSites} from '../world/obstacles.js'
import {wharfBays,coalWalk,coalStair} from '../districts/west/canalWharfLevels.js'
import {goodsLevel} from '../districts/west/goodsLevels.js'
import {stepRise} from './bulwarks.js'

// Each site owns its surveyed footprint, floor query and vertical sampling range.
// A query can return a floor height, null for a blocked move or undefined for street level.
export function floorSites(streetClear){
  const eye=cameraDatum(),base=heightAt(...churchBase)
  const sites=[]
  function add(owner,centre,w,d,near,query,low,high,step,gate){
    sites.push({owner,centre,w,d,near,query,low,high,step,gate})
  }
  const tap=heightAt(...world(...kent.origin))+kent.rise
  add('highSouth',kent.point(-10,-3.5),7.4,12.4,(x,z,a,b)=>kent.inside(a,b),
    (x,z,y,snap,a,b)=>{
      if(y<tap-.21){
        const floor=cellarLevel(...kent.local(a,b))
        if(floor!==undefined)return floor===null?null:tap+floor
      }
      const h=kent.upper(...kent.local(a,b),y-tap)
      if(h===undefined)return streetClear(x,z)?tap:null
      return h===null?null:tap+h
    },tap+cellarBed,tap+kent.second+.08,.26,284)
  const kitchen=heightAt(...world(...kent.kitchen.origin))+kent.kitchen.rise
  add('aldates',kent.point(-15.25,4.1),5.3,5.6,(x,z,a,b)=>kent.kitchen.inside(a,b),
    (x,z,y,snap,a,b)=>{
      const h=kent.kitchen.level(a,b,y-kitchen)
      if(h===undefined)return streetClear(x,z)?kitchen:null
      return h===null?null:kitchen+h
    },kitchen,kitchen+2.91,.24,260)
  const hotel=heightAt(...world(327,278.5))
  add('goldenEntrance',crossPoint(25,-2),22,16,(x,z,a,b)=>hotelInside(a,b,true),
    (x,z,y,snap,a,b)=>{
      const h=hotelLevel(a,b,y-hotel)
      if(h===undefined||h===null)return h
      if(h===hotelFloor&&!streetClear(x,z))return null
      return hotel+h
    },hotel+hotelFloor,hotel+8.75,.25,279)
  const sheaf=heightAt(...world(...sheafPoint(houseCentre,0)))+houseRise
  add('highSouth',sheafPoint(houseCentre,2.64),6,14.5,(x,z,a,b)=>inSheaf(a,b),
    (x,z,y,snap,a,b)=>{
      const h=sheafLevel(a,b,y,sheaf)
      return h===undefined?(streetClear(x,z)?sheaf+barFloor:null):h
    },sheaf+barFloor,sheaf+atticFloor+.1,.27,284)
  const factory=heightAt(...world(...cooperPoint(0,0)))
  add('parkEndSouth',cooperPoint(0,14.21),10.3,15,(x,z,a,b)=>worksInside(a,b),
    (x,z,y,snap,a,b)=>{
      const h=cooperLevel(a,b,y-factory)
      return h===null?null:factory+h
    },factory+cooperFloors[0],factory+cooperFloors[3]+.18,.35,288)
  addLionFloors(add,streetClear)
  cityFloors(add)
  const gallery=heightAt(...world(randolphPorch.east,randolphPorch.south))+randolphFirst
  add('randolph',randolphPoint(-4,-7),8,6,(x,z,e,n)=>e>194&&e<209&&n> -26&&n< -11,
    (x,z,y,snap,e,n)=>randolphUpper(e,n,y,gallery),gallery,gallery,1,260)
  add('radcliffeCamera',cameraCentre,23,26,nearCamera,cameraFloor,eye-1,eye+12,.39,229)
  add('oldSchools',schoolsPoint(-17,-25.25),33,25,nearLibrary,libraryFloor,-.4,12,.42,239)
  add('sheldonian',centre,20,22,nearTheatre,theatreFloor,-3.2,20.6,.48,265)
  add('stPeter',grid(churchBase[0]+18,churchBase[1]-5),25,18,nearChurch,
    (x,z,y)=>churchLevel(x,z,y,base,streetClear),base-3,base+.56,.43,289)
  add('marketStalls',marketGrid(upperShops[0].x,12),15,18,nearMarketRooms,
    (x,z,y,snap)=>marketLevel(x,z,y,heightAt(x,z),snap),-4,6,.44,249)
  add('worcesterCollege',[-122,26],11,10,nearGarden,gardenFloor,-6,5,.4,250)
  const coal=wharfBays.coal
  add('wharf',[coal.x,coal.z-4],14,10,(x,z,a,b)=>{
    const u=a-coal.x,v=b-coal.z,d=v*coal.c-u*coal.t
    return Math.abs(u*coal.c+v*coal.t)<coal.w/2&&d<=0&&d>=-coal.d
  },(x,z,y,snap,a,b)=>coalWalk(a,b,y,snap,streetClear(x,z)),
  coal.level,coal.level+coalStair.h+.19,.36,263)
  add('wharf',[-95,172],15,10,(x,z,a,b)=>goodsLevel(a,b)!==undefined,
    (x,z,y,snap,a,b)=>streetClear(x,z)?goodsLevel(a,b):null,0,0,1,258)
  add('innBacks',[113,325],3,5,(x,z,a,b)=>stepRise(a,b)>0,
    (x,z,y,snap,a,b)=>streetClear(x,z)?heightAt(x,z)+stepRise(a,b):null,0,0,1,240)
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
