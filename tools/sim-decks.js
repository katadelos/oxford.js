// Keep stacked floors separate. Probe the authored stair and aisle functions
// at intervals smaller than their smallest permitted rise, then retain only
// their actual returned heights. A row ends before the first blocked tread.
import {grid,world} from '../src/survey/southRoads.js'
import {heightAt} from '../src/landscape/terrain.js'
import {nearCamera,cameraDatum,cameraFloor} from '../src/districts/radcliffe/cameraFloorWalk.js'
import {nearLibrary,libraryFloor,librarySteps} from '../src/university/libraryPlan.js'
import {nearTheatre,theatreFloor,theatreDecks,centre} from '../src/university/sheldonianPlan.js'
import {cameraCentre,schoolsPoint} from '../src/survey/radcliffeSurvey.js'
import {nearChurch,churchLevel,churchBase} from '../src/colleges/stPeterPlan.js'
import {marketLevel,nearMarketRooms} from '../src/districts/central/marketWalk.js'
import {upperShops} from '../src/districts/central/marketPlan.js'
import {marketGrid} from '../src/survey/marketSurvey.js'
import {nearGarden,gardenFloor} from '../src/colleges/worcesterLevels.js'
import {millRooms} from '../src/survey/witneyMill.js'
import {millLevel} from '../src/survey/millLevels.js'
import {millStorey} from '../src/survey/millLayout.js'
import {broadHeight,broadLevels,X,Z,c,s} from '../src/districts/radcliffe/broadLevels.js'
import {clearSites} from '../src/world/obstacles.js'

const blocked=-2147483648
export function decks({streetClear}){
  if(!librarySteps.length||!theatreDecks.length||!broadLevels.length)throw Error('Missing architectural floor survey')
  const runs=[]
  function scan([a,b],w,d,near,query,low,high,step,gate){
    const spans=new Map()
    for(let j=Math.floor((b-d)*10);j<=Math.ceil((b+d)*10);j++){
      spans.clear()
      for(let i=Math.floor((a-w)*10);i<=Math.ceil((a+w)*10);i++){
        const e=i/10,n=j/10,[x,z]=world(e,n)
        if(!near(x,z,e,n))continue
        const ground=heightAt(x,z)
        const add=y=>{
          let row=spans.get(y)
          if(row?.[2]===i+1)return
          if(row?.[2]===i)row[2]++
          else{
            row=[i,j,i+1,y===blocked?-100000:y-gate,y===blocked?100000:y+gate,y]
            spans.set(y,row)
            runs.push(row)
          }
        }
        for(let level=low;level<=high;level+=step){
          const h=query(x,z,level,ground,e,n)
          if(h!=null)add(Math.round(1000*h))
        }
        if(query(x,z,ground,ground,e,n)===null)add(blocked)
      }
    }
  }
  const eye=cameraDatum()
  scan(cameraCentre,23,26,nearCamera,cameraFloorAt,eye-1,eye+12,.39,229)
  function cameraFloorAt(x,z,y){return cameraFloor(x,z,y)}
  scan(schoolsPoint(-17,-25.25),33,25,nearLibrary,(x,z,y)=>libraryFloor(x,z,y),-.4,12,.42,239)
  scan(centre,20,22,nearTheatre,(x,z,y)=>theatreFloor(x,z,y),-3.2,20.6,.48,265)
  const base=heightAt(...churchBase)
  scan(grid(churchBase[0]+18,churchBase[1]-5),25,18,nearChurch,
    (x,z,y)=>churchLevel(x,z,y,base,streetClear),base-3,base+.56,.43,289)
  scan(marketGrid(upperShops[0].x,12),15,18,nearMarketRooms,
    (x,z,y,ground)=>marketLevel(x,z,y,ground),-4,6,.44,249)
  scan([-122,26],11,10,nearGarden,(x,z,y)=>gardenFloor(x,z,y),-6,5,.4,250)
  for(const room of Object.values(millRooms)){
    const m=room.point(0,-room.depth/2)
    const [u,v]=room.point(room.width/2,0),[p,q]=room.point(-room.width/2,0)
    scan(m,Math.max(Math.abs(u-m[0]),Math.abs(p-m[0]))+.1,Math.max(Math.abs(v-m[1]),Math.abs(q-m[1]))+.1,
      (x,z,e,n)=>{const [a,b]=room.local(e,n);return Math.abs(a)<room.width/2&&b<=0&&b>=-room.depth},
      (x,z,y,h,e,n)=>millLevel(e,n,y),room.floor,room.floor+(room.levels-1)*millStorey+.3,.5,319)
  }
  scan([X-35*s,Z-35*c],12,14,()=>true,(x,z,y,h,e,n)=>{
    const t=broadHeight(e,n,-1e4)
    if(t!==-1e4&&clearSites(e,n)&&streetClear(x,z))return t
  },0,0,1,260)
  return runs.sort((a,b)=>a[1]-b[1]||a[0]-b[0]||a[5]-b[5])
}
