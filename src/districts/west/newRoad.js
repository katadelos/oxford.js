import {Color} from 'three'
import {run,groundLevel} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {angle,world} from '../../survey/southRoads.js'
import {recordFlag} from '../../survey/streetProfile.js'
import {chapelCorner} from './newRoadChapel.js'
import {bathCourt} from './newRoadShops.js'
import {canalFront} from './newRoadCanal.js'
import {probateRegistry} from './newRoadRegistry.js'

// Most of the footway is laid with the street. The plan sets
// the northern shops back behind it. Return the thresholds and
// the paved court walks to the fall, below the public flags.
const flags=['#ad9e8b','#bcae95','#a79c85','#b8a992'].map(c=>new Color(c))
function forecourt(a,b,width,rows=2,offset=0,rise=.061){
  const f=run(...a,...b),draw=mouldings(f,380),n=Math.ceil(f.w/.992),w=f.w/n,d=width/rows
  const p=(x,z)=>[x,groundLevel(f,x,z)+rise,z]
  for(let j=0;j<rows;j++){
    const joint=j%2?.5:0
    for(let i=0;i<n+joint;i++){
      const l=Math.max(0,i-joint)*w-f.w/2,r=Math.min(n,i+1-joint)*w-f.w/2
      const L=l+.005,R=r-.005,v=offset+j*d+.005,u=offset+(j+1)*d-.005
      const points=[p(L,u),p(R,u),p(R,v),p(L,v)]
      draw(flags[(j+3*i)%4],...points)
      for(const [k,x] of points.entries()){
        const y=points[(k+1)%4]
        draw(flags[2],x,y,[y[0],y[1]-.12,y[2]],[x[0],x[1]-.12,x[2]])
      }
      recordFlag?.(...world(...f.survey((l+r)/2,(u+v)/2)),f.yaw-angle,r-l,d,0,[a,b])
    }
  }
}

// New Road, c.1907. Survey metres east and south from SP 51000 06500.
export function newRoad(lots){
  bathCourt()
  canalFront(lots)
  probateRegistry()
  chapelCorner(lots)
  forecourt([115.8,334.41],[117.624,335.329],2.543,3)
  forecourt([117.624,335.329],[124.1,338.59],1.802,2,.741)
  forecourt([124.1,338.59],[132.233,342.684],2.543,3)
  forecourt([132.233,342.684],[137.602,345.409],1.802,2,.741)
  forecourt([137.602,345.409],[141.036,347.173],2.543,3)
  forecourt([141.036,347.173],[151.279,352.33],1.855,2,.688)
  forecourt([145.005,349.169],[147.31,350.332],.682,1)
  forecourt([151.279,352.33],[157.52,355.412],2.543,3)
  forecourt([157.52,355.412],[167.661,358.883],2.74,3,.226)
  // The walk meets a skew gateway. A lower cross-sill catches
  // the two triangular ends of the paving just inside the lanterns.
  forecourt([161.684,356.838],[163.498,357.459],1.723,1,-1.406,.048)
  forecourt([161.572,356.931],[156.762,341.025],1.814)
  forecourt([112.687,350.191],[108.957,367.276],1.813)
  forecourt([109.85,350.47],[89.6,340.23],1.87)
  forecourt([91.34,321.31],[107.25,330.08],1.245)
  forecourt([20.5,279.4],[38.5,289.5],1.072,1)
  forecourt([51,296.5],[65,304.45],1.21,1)
}
