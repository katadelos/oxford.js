import {gilesAvenue,woodstock,banbury} from '../survey/gilesSurvey.js'
import {eastTrees,westTrees} from '../survey/gilesTrees.js'
import {mitres} from '../survey/streetProfile.js'

// Project a row of tree pits onto one of the survey's kerb sections.
// Between the larger gaps follow the common line of the neighbouring
// trees. Distances are signed, positive towards the colleges.
function row(trees,x,z,u,v){
  const at=([a,b])=>(a-x)*v-(b-z)*u
  const i=trees.findIndex(t=>at(t)>=0)
  const [a,b]=trees[i-1],[c,d]=trees[i]
  const t=-at(trees[i-1])/(at(trees[i])-at(trees[i-1]))
  return ((a+(c-a)*t-x)*u+(b+(d-b)*t-z)*v)/(u*u+v*v)
}

// One unbroken road surface (Minn, 1911, POX0108693) but three ways
// through it. Keep the intervals wide enough to reach a frontage and
// reserve the line of trunks for the guards. Widths here are the clear
// spaces for teams, not a second set of kerbs in the paving survey.
export function gilesDrives(){
  const [line,,,sections]=gilesAvenue,normals=mitres(line)
  const west=[[221.7,-38.1,9]],middle=[[235,-40.8,11]],east=[[249.1,-43.6,9.1]]
  for(let i=1;i<line.length-1;i++){
    const [x,z]=line[i],[u,v]=normals[i],half=sections[i].width/2
    const w=row(westTrees,x,z,u,v),e=row(eastTrees,x,z,u,v)
    function strip(left,right){
      const d=(left+right)/2
      return [x+u*d,z+v*d,right-left]
    }
    west.push(strip(-half,w-.85))
    middle.push(strip(w+.85,e-.85))
    east.push(strip(e+.85,half))
  }
  west.push([138.5,-342.5,6.5],[...woodstock[0][1],6.8])
  middle.push([...banbury[0][0],13])
  east.push([181,-342,11],[...banbury[0][1],9])
  // The ends rejoin on either side of the Memorial and round the
  // church green. The crossovers use breaks in the two rows, leaving
  // the Alfred Street mouth clear. Their paths are inferred.
  const road=points=>[points.map(([x,z])=>[x,z]),Math.max(...points.map(p=>p[2])),
    'macadam',points.map(([,,width])=>({width}))]
  const cross=(a,b)=>road([[a[0],a[1],6],[b[0],b[1],6]])
  const opening=west[8].map((v,i)=>(v+west[9][i])/2)
  return [road(west),road(middle),road(east),
    cross(west[1],middle[2]),cross(opening,middle[9]),cross(west[13],middle[13]),
    cross(middle[5],east[5]),cross(middle[13],east[13])]
}
