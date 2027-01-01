// Keep stacked floors separate. Probe the authored stair and aisle functions
// at intervals smaller than their smallest permitted rise, then retain only
// their actual returned heights. A row ends before the first blocked tread.
import {world} from '../src/survey/southRoads.js'
import {heightAt} from '../src/landscape/terrain.js'
import {floorSites} from '../src/survey/floorSites.js'
import {librarySteps} from '../src/university/libraryPlan.js'
import {theatreDecks} from '../src/university/sheldonianPlan.js'
import {broadLevels} from '../src/districts/radcliffe/broadLevels.js'

const blocked=-2147483648
export function decks({streetClear,owners}){
  if(!owners&&(!librarySteps.length||!theatreDecks.length||!broadLevels.length))throw Error('Missing architectural floor survey')
  const runs=[]
  for(const {owner,centre:[a,b],w,d,near,query,low,high,step,gate} of floorSites(streetClear)){
    if(owners&&!owners.has(owner))continue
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
          const h=query(x,z,level,false,e,n)
          if(h!=null)add(Math.round(1000*h))
        }
        if(query(x,z,ground,false,e,n)===null)add(blocked)
      }
    }
  }
  return runs.sort((a,b)=>a[1]-b[1]||a[0]-b[0]||a[5]-b[5])
}
