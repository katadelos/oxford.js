import {quarryBeaumontRoad} from './quarryBeaumontRoad.js'
import {quarryTrinityRoad,quarryHollow} from './quarryTrinityRoad.js'
import {quarryGreenRoad} from './quarryGreenRoad.js'
import {quarryHighStreet} from './quarryHighStreet.js'
import {tree} from '../../landscape/trees.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'
import {oval,parcel,path,lawn} from '../../landscape/cover.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {run,face,door,trim,slate,pi} from '../../architecture/range.js'
import {house,shell,outbuilding,stone,brick,belt,boundary} from './oldHeadingtonFabric.js'
import {holyTrinity,nationalSchool} from './quarryChurch.js'

// Headington History, Introduction to the Quarries, four surviving
// pits on the 1900 plan. Restore the scarp in the former excavations
// filled or levelled before the EA survey. Positions from the hachures
// on the SP 5406/5506 join, working depths and spoil inferred.
const pits=[
  [4556,-731,20,25,-.42,4.7],[4428,-660,23,13,-.12,3.8],
  [4461,-568,30,10,.61,3.1],[4161,-677,31,17,.4,4.5],
  [4263,-164,27,23,.65,3.4]
]
export function gradeQuarries(){
  for(const [a,b,w,d,turn,depth] of pits){
    const c=Math.cos(turn),t=Math.sin(turn),r=Math.max(w,d)+5
    gradeTerrain(a-r,b-r,a+r,b+r,(x,z,h)=>{
      const [A,B]=grid(x,z),u=(A-a)*c+(B-b)*t,v=(B-b)*c-(A-a)*t
      const edge=Math.hypot(u/w,v/d)+.034*Math.sin(.48*u+.35*v)
      return h-depth*Math.max(0,Math.min(1,(1-edge)*3))
    })
  }
}

function quarryFloor(s){
  for(const [a,b,w,d,turn] of pits){
    oval(a,b,w,d,turn,{colour:'#a79871',height:.06})
    oval(a,b,w*.72,d*.65,turn,{colour:'#c1ae88',height:0,priority:1})
    for(let j=0;j<26;j++){
      const theta=j*2.398,f=.55+.24*Math.sin(j*19)
      const u=w*f*Math.cos(theta),v=d*f*Math.sin(theta)
      const x=a+u*Math.cos(turn)-v*Math.sin(turn),z=b+v*Math.cos(turn)+u*Math.sin(turn)
      s.level(x,z).box(x,.14,z,.61+.32*Math.sin(j),.54+.21*Math.cos(j*7),.72,j%2?stone:trim,theta,.2,.34)
    }
  }
  // OS recreation ground, allotments and quarry-side orchards. Plant
  // the inclined boundaries, keeping the long diagonal footpath open.
  parcel([[4135,-578],[4273,-537],[4295,-416],[4178,-288]],lawn)
  outbuilding(4203,-349,4194,-358,5,2.78)
  belt(s,[[4155,-644],[4192,-577],[4222,-507]],8.8,17)
  belt(s,[[4139,-411],[4181,-309],[4263,-386]],7,13)
  for(let j=0;j<6;j++)for(let i=0;i<5;i++){
    const x=4230+i*14+j*7,z=-705-i*9+j*12
    tree(s,x,z,5.7+Math.sin(i*2+j*6))
  }
  for(let i=0;i<13;i++){
    const x=3830+i*17,b=-702+i*7
    path([[x,b],[x+58,b+126]],1.24,{colour:'#82633a',height:.075})
  }
}

function trinityRoad(s){
  quarryTrinityRoad(s)
  quarryHollow()
  // Vicarage and the pasture west of Trinity.
  house(4343,-229,4343,-247,10.8,5.82,3.94,brick,1,'villa')
  house(4342,-137,4342,-155,10.4,5.77,3.64,stone,1,'villa')
  belt(s,[[4336,-277],[4339,-188],[4344,-123]],9.6,13)
  // Wesleyan chapel and Sunday school on either side of the lane.
  outbuilding(4354,-435,4366,-434,4.6)
  boundary([[4292,-450],[4314,-446]],.77)
  for(const [a,b,A,B,d] of [[4299,-430,4304,-438,12.3],[4347,-478,4339,-465,15.4]]){
    const f=run(a,b,A,B)
    shell(f,d,5.2,3.02,brick,slate)
    const end=face(f,f.w/2,-d/2,pi/2)
    for(let i=-1;i<=1;i++)lancet(end,3.17*i,1.57,1.53,3.1,2,1.12)
    door(f,0,1.3,2.58)
    for(const x of [-2.49,2.49])lancet(f,x,1.52,1.31,3.26,1,.98)
  }
}

export function quarry(s){
  holyTrinity(s)
  nationalSchool()
  quarryHighStreet(s)
  quarryGreenRoad(s)
  quarryBeaumontRoad(s)
  trinityRoad(s)
  quarryFloor(s)
}
