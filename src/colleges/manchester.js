import {manchesterGarden,manchesterBoundary} from './manchesterGarden.js'
import {manchesterWest} from './manchesterWest.js'
import {manchesterGate} from './manchesterGate.js'
import {manchesterLibrary} from './manchesterLibrary.js'
import {manchesterFrame} from './manchesterFrame.js'
import {manchesterChapel} from './manchesterChapel.js'
import {face,pi,groundLevel} from '../architecture/range.js'
import {loft} from '../architecture/geometry/surfaces.js'
import {reliefColour} from '../architecture/materials.js'
import {parcel,lawn,gravel} from '../landscape/cover.js'
import {world,angle} from '../survey/southRoads.js'
import {layFlag} from '../survey/streetProfile.js'

// Manchester College, 1901. Worthington & Elgood's three sides (HE 1046676),
// after the 1900 chapel glass, before Arlosh Hall (1915). The opening
// account, Manchester College (1894), Appendix E pp.134–5, identifies
// the enclosed corridors and service buildings on the open western side.
export function manchester(s){
  manchesterGate(s)
  manchesterChapel(s)
  manchesterLibrary(s)
  manchesterWest(s)
  manchesterGrounds(s)
}

const flags=['#b9aa90','#c0b297','#bfb19b','#b7ac97'].map(c=>reliefColour(c,'ashlar'))
const margin=reliefColour('#947f68','weatheredAshlar')

// Harris-47, flagstone bond with a narrow edging of brick laid across
// the walk. The widths and the four millimetre ease are estimates. Carry
// the ground fall across each stone, with a full bed under the cut arris.
function walk(f,length,width,rows,edges=[true,true],skew=0){
  const line=[f.survey(0,0),f.survey(length,skew)]
  const height=.045,n=Math.round(length/1.056),step=length/n
  function slab(a,b,u,v,colour){
    const ring=(d,y)=>[[a+d,u+d],[a+d,v-d],[b-d,v-d],[b-d,u+d]].map(([x,z])=>{
      z+=skew*x/length
      return [x,groundLevel(f,x,z)+height+y,z]
    })
    loft(f,colour,[ring(.003,-.09),ring(.003,-.004),ring(.007,0)],{caps:true,smooth:false,range:800})
  }
  const edge=.122,left=-width/2+(edges[0]?edge:0),right=width/2-(edges[1]?edge:0)
  for(let row=0;row<rows;row++){
    const z=left+(right-left)*row/rows,d=(right-left)/rows
    for(let i=0;i<n+row%2;i++){
      const a=Math.max(0,i-row%2*.5)*step,b=Math.min(n,i+1-row%2*.5)*step
      slab(a,b,z,z+d,flags[(i+row*2)%4])
    }
  }
  const m=Math.round(length/.216)
  for(let j=0;j<m;j++)for(const [index,z] of [[0,-width/2],[1,right]])
    if(edges[index])slab(length*j/m,length*(j+1)/m,z,z+edge,margin)
  // Short registrations follow the slight skew of the garden path.
  for(let i=0;i<n;i++){
    const x=(i+.5)*step
    layFlag(...world(...f.survey(x,x*skew/length)),f.yaw-angle,step,width,0,line,height)
  }
}

export function manchesterGrounds(s){
  const p=manchesterFrame(s)
  // OS north sheet. Follow both dotted lines past the end of the kitchen
  // and into the back court. The main walk is straight in the early HMC
  // court photograph, with uninterrupted turf between it and the kitchen.
  const plot=(a,b,A,B,c)=>parcel([[a,b],[A,b],[A,B],[a,B]].map(q=>p.survey(...q)),c)
  plot(1.09,-28.1,24.15,-8.4,lawn)
  plot(-7.08,-25.05,-1.09,-8.4,lawn)
  plot(-37.38,-26.27,-17.56,0,lawn)
  plot(1.09,-38.66,44.98,-34.63,gravel)
  plot(23.78,-34.63,44.98,-31.42,gravel)

  const long=(x,z,end,w,rows=3,edges)=>walk(face(p,x,z),end-x,w,rows,edges)
  const across=(x,z,end,w,rows=3,edges,skew)=>walk(face(p,x,z,pi/2),z-end,w,rows,edges,skew)
  across(0,-9.31,-38.41,2.18)
  long(1.09,-35.61,23.78,1.96,3,[true,false])
  long(-39.89,-27.095,-1.09,1.65,3,[false,true])

  // The garden walk kinks away from the tower axis. Finish at the
  // southern path, keeping the short return to the organ chamber clear.
  across(-38.16,.16,-26.27,1.54,2,[true,true],-.97)
  across(-24.89,.16,-26.27,1.29,2,[true,true])
  long(-24.245,-21.9,-22.74,1.58,2,[true,true])
  manchesterGarden()
  manchesterBoundary()
}
