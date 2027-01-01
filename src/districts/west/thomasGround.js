import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'
import {yardApproaches} from '../../survey/breweryCourts.js'
import {thomasRoads} from '../../survey/thomasSurvey.js'
import {northRoads} from '../../survey/castleSurvey.js'
import {beckett} from '../../survey/becketStreet.js'
import {laneApproach} from './osneyStreets.js'
import {yardPlans,yardLevel} from './lionYardLevels.js'
import {stationDrive} from '../../survey/canalSurvey.js'

// EA 4 m DTM, metres relative to 64 m AOD. Keep the low points at
// the Hamel and the school. The eased falls and the formation under
// both footways are inferred. Bridge bearings, station and railway
// cutting follow this pass. The surface builder adds camber and ruts.
const fade=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export function gradeThomas(){
  const roads=[]
  function bed([line,w,,sections],levels,margin=0){
    if(levels.length>line.length)throw Error('St Thomas road survey stations')
    const spans=[]
    for(let i=1;i<levels.length;i++){
      const [a,b]=line[i-1],[x,z]=line[i],u=x-a,v=z-b
      const radius=j=>sections?sections[j].width/2+Math.max(sections[j].left,sections[j].right):w/2+1
      spans.push({a,b,u,v,d:u*u+v*v,r:radius(i-1)+margin,s:radius(i)+margin,h:levels[i-1],rise:levels[i]-levels[i-1]})
    }
    roads.push(spans)
  }
  const [east,west,northWalk,southWalk,park,holly,lane,woodbine,hamel]=thomasRoads
  bed(east,[-6.77,-6.836,-6.953,-7.038,-7.089,-7.11,-7.135,-7.122])
  bed(west,[-7.122,-7.085,-7.064,-7.083,-7.107,-7.119,-7.11,-7.034,-6.948,-6.899,-6.884])
  bed(northWalk,[-6.884,-6.89,-6.924,-6.971,-6.999,-7.008,-6.994,-6.973,-6.954])
  bed(southWalk,[-6.884,-6.89,-6.918,-6.938,-6.941,-6.943,-6.952,-6.954])
  bed(park,[-6.253,-6.208,-6.324,-6.503,-6.566,-6.611,-6.594,-6.572,-6.547,
    -6.554,-6.634,-6.713,-6.737,-6.719,-6.697])
  bed(holly,[-6.572,-6.646,-6.699,-6.792,-6.859,-6.878,-6.883,-6.897,
    -6.921,-6.948,-6.951,-6.961,-7.064,-7.123])
  bed(lane,[-6.49,-6.602,-6.879,-7.123,-7.17,-7.183,-7.147,-7.116])
  bed(woodbine,[-7.11,-7.048,-6.976,-7.021,-7.183])
  bed(hamel,[-7.122,-7.051,-7.014,-7.016,-7.116])
  bed(thomasRoads[12],[-7.013,-7.082,-7.204,-7.233])
  bed(thomasRoads[13],[-7.116,-7.047,-7.054,-7.135])
  for(const [line,width,levels] of yardApproaches)bed([line,width],levels)
  bed(northRoads[0],[-6.572,-6.618,-6.63])
  bed(northRoads[1],[-6.618,-6.586,-6.594,-6.36])
  bed([stationDrive,6],[-6.697,-6.562,-6.186,-5.697,-4.938,-4.461,-4.142,-4.09])
  // Keep one full terrain cell below the independent siding retaining
  // wall. Otherwise the triangles at the rail foot lift the public flags.
  bed(beckett,[-6.73,-6.677,-6.671,-6.689,-6.714,-6.724,
    -6.605,-6.606,-6.58,-6.515,-6.49,-6.575],3.58)
  bed(laneApproach,[-6.04,-6.49])
  // One contribution per road. Project to the closest chainage on a
  // bend so that subdividing a run cannot raise a junction. Carry the
  // compaction one terrain cell into the adjoining house foundations.
  gradeTerrain(-518,150,-114,498,(X,Z,h)=>{
    const [a,b]=grid(X,Z)
    let height=0,total=0,cover=0
    for(const spans of roads){
      let nearest=Infinity,level,radius
      for(const p of spans){
        const dx=a-p.a,dz=b-p.b
        const t=Math.max(0,Math.min(1,(dx*p.u+dz*p.v)/p.d))
        const d=(dx-t*p.u)**2+(dz-t*p.v)**2
        if(d>=nearest)continue
        nearest=d
        level=p.h+t*p.rise
        radius=p.r+(p.s-p.r)*t
      }
      const d=Math.sqrt(nearest),weight=1-fade((d-radius-.6)/5)
      if(!weight)continue
      const influence=weight/(1+nearest*.16)
      total+=influence
      height+=level*influence
      cover=Math.max(cover,weight)
    }
    return total?h+(height/total-h)*cover:h
  })

  // The 4 m height cells straddle the revetment. Take the cut one
  // sample beyond the engine floor, including its skew ends, without
  // filling the wheel pit or raising the dray entrance.
  const plan=yardPlans.wheel
  gradeTerrain(-151,386,-118,433,(X,Z,h)=>{
    const [a,b]=grid(X,Z)
    let outside=-Infinity
    for(const [i,[x,z]] of plan.entries()){
      const [u,v]=plan[(i+1)%plan.length]
      outside=Math.max(outside,((b-z)*(u-x)-(a-x)*(v-z))/Math.hypot(u-x,v-z))
    }
    return h+Math.min(0,yardLevel.wheel-.093-h)*(1-fade((outside-4)/2))
  })
}
