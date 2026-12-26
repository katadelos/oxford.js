import {site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {jointedArch,segmentedCoping} from '../../architecture/masonry/jointedStone.js'
import {fullingMill,fullingFloor} from './crawleyMillPlots.js'
import {newMillFloor} from './crawleyNewMill.js'
import {stPeter,chapelFloor} from './crawleyChapel.js'
import {uphillFarm,lambInn,springFarm,treeHouse,manorFarm,villageHouses,farmBuildings} from './crawleyVillage.js'
import {crawleyWays} from './crawleyWays.js'
import {crawleyWalls} from './crawleyWalls.js'

const stone=material('ashlar','#beb096'),ash=material('ashlar','#cdbd9d')
const a=-17037.5,b=-5272.8,yaw=-1.104,c=Math.cos(yaw),s=Math.sin(yaw),half=19
const ends=sides.map(k=>heightAt(...world(a+k*half*c,b+k*half*s)))
export {ends as crawleyEnds}
function level(u){
  const t=Math.abs(u)/half
  return 22.81+(ends[Number(u>0)]-22.81)*t*(.59+.41*(2-t))-.012*u*(1-t)
}
export function crawleyDeck(x,z){
  if(x< -17123&&x> -17161&&z< -5213&&z> -5265)return fullingFloor(x,z)
  if(x< -16738&&x> -16813&&z< -4480&&z> -4550)return newMillFloor(x,z)
  if(x< -17108&&x> -17126&&z< -5650&&z> -5669)return chapelFloor(x,z)
  const u=(x-a)*c+(z-b)*s,v=(z-b)*c-(x-a)*s
  if(Math.abs(u)>half||Math.abs(v)>2.92)return null
  return level(u)
}

// Crawley Bridge, NHLE 1053483, SP33964 11772. EA 1 m DSM gives
// the crest at 86.81 m AOD, about 1.4 m above the approaches.
// Taunt POX0091306 (1900), open views under three round arches to
// the tenter ground. Opening widths, springing and batter estimated.
function bridge(){
  const f=site(0,0,a,b,yaw),spring=19.95-f.height
  for(let i=-38;i<38;i++){
    const x=(i+.5)*.5,h=level(x)-f.height
    const t=Math.atan2(level(x+.25)-level(x-.25),.5)
    const span=.5/Math.cos(t)+.015
    f.box(x,h-.153,0,span,.3,6.22,'#998c74',0,t)
    for(const k of sides){
      f.box(x,h-.13,k*3.09,span,.23,.53,ash,0,t)
      f.box(x,h+.424,k*2.97,span,.97,.48,stone,0,t)
    }
    for(let j=0;j<3;j++){
      const u=x+(j-1)/6,dx=Math.min(Math.abs(u),Math.abs(u+5.24),Math.abs(u-5.24))
      const low=dx<1.88?spring+Math.sqrt(1.88**2-dx*dx):spring-1.84
      f.box(u,(h+low-.25)/2,0,.168,h-low-.25,6.13,stone)
    }
  }
  for(const k of sides){
    const q=face(f,0,k*3.09,k===1?0:pi)
    for(const u of [-5.24,0,5.24]){
      jointedArch(face(q,u,.1),{width:3.76,spring,base:spring-1.83,band:.29,
        depth:.31,count:17,rows:5,scale:'medium'})
    }
    for(const u of [-2.62,2.62]){
      q.box(u,spring-.39,.29,1.11,2.89,.74,stone)
      q.box(u,spring-.41,.65,.81,2.85,.81,ash,pi/4)
      q.cyl(u,spring+1.42,.64,.02,.81,.87,stone,4)
    }
    const path=Array.from({length:39},(_,i)=>[i-19,level(i-19)-f.height+.88,k*2.97])
    segmentedCoping(f,{path,span:.84,section:[[-.32,0],[.32,0],[.32,.12],[.28,.17],[-.28,.17],[-.32,.12]]})
    f.obstacle(0,k*2.97,38,.47)
  }
}

export function crawleyMill(g){
  bridge()
  fullingMill(g)
  uphillFarm()
  lambInn()
  springFarm()
  treeHouse()
  manorFarm()
  villageHouses()
  farmBuildings()
  stPeter()
  crawleyWays()
  crawleyWalls(g)
}
