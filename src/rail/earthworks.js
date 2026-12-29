import {grid} from '../survey/southRoads.js'
import {gradeTerrain} from '../landscape/terrain.js'
import {extensions} from './formation.js'
import {pointwork} from './network.js'
import {railHead} from './line.js'

// Short strips bound both terrain editing and scenery streaming. Use
// the closest chord in each strip, retaining the existing station beds
// and the water and roads under the surveyed spans.
export function gradeExtensions(){
  for(const {down,up,intervals,tracks} of extensions){
    const width=tracks===2?5.5:3.5,pad=width+7
    const axis=down.map(([a,b,h],i)=>[(a+up[i][0])/2,(b+up[i][1])/2,h])
    for(const {start,end,grade} of intervals){
      if(!grade)continue
      for(let first=start;first<end;first+=9){
        const points=axis.slice(first,Math.min(first+9,end)+1)
        const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
        gradeTerrain(Math.min(...xs)-pad,Math.min(...zs)-pad,Math.max(...xs)+pad,Math.max(...zs)+pad,(x,z,h)=>{
          const [a,b]=grid(x,z)
          let best=pad*pad,bed=h
          for(let i=1;i<points.length;i++){
            const [u,v,y]=points[i-1],[U,V,Y]=points[i],dx=U-u,dz=V-v
            const t=Math.min(1,Math.max(0,((a-u)*dx+(b-v)*dz)/(dx*dx+dz*dz)))
            const d=(a-u-t*dx)**2+(b-v-t*dz)**2
            if(d<best){best=d;bed=y+t*(Y-y)-.36}
          }
          return h+(bed-h)*Math.min(1,(pad-Math.sqrt(best))/7)
        })
      }
    }
  }
}
export function layExtensions(trackway){
  const bed=([a,b,h])=>[a,b,h-railHead]
  for(const {down,up,tracks,intervals} of extensions){
    for(const line of tracks===2?[down,up]:[down]){
      let from=0,run=0
      for(const {start,end,existing} of intervals){
        if(existing){
          if(start>from)trackway(line.slice(from,start+1).map(bed),false,true,run)
          run=0
          from=end
        }else if(end-from>=48||end===line.length-1){
          run=trackway(line.slice(from,end+1).map(bed),false,true,run)
          from=end
        }
      }
    }
  }
  for(const line of pointwork)trackway(line.map(bed),true)
}
