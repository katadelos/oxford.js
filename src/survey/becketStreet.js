import {mitres,profiledStreet} from './streetProfile.js'

// OS 25-inch Osney. Work between fence and frontage, including the
// break at the churchyard gate and the sharp turn past the weigh house.
// The sorting office on this revision postdates the maltings. Follow
// the east boundary on POX0081074 there. Kerb on the yard side inferred.
export const laneJunction=[-420.91,458.64]
export const beckett=profiledStreet([
  [-441.1,249.9,6.65,1.87,1.64],[-441.34,264,6.52,1.83,1.79],
  [-440.96,283.3,6.51,1.87,1.87],[-440.39,302,6.31,1.96,1.63],
  [-439.19,326,6.22,2.29,1.58],[-438.05,348.9,6.18,2.61,1.66],
  [-434.03,380,6.07,2.07,1.67],[-431.04,402,6.02,1.91,1.64],
  [-428.28,419,5.95,1.69,1.52],[-423.56,444,5.97,1.75,1.51],
  [...laneJunction,6.12,1.73,1.48],[-414.12,484,6.36,1.78,1.57]
],true)

// One line sets out the palings, gates and the toe of the rail bank.
// Carry the coping past the back of the flags by half its thickness.
const [line,,,widths]=beckett,normal=mitres(line)
const west=line.map(([a,b],i)=>{
  const d=widths[i].width/2+widths[i].right+.164
  return [a+d*normal[i][0],b+d*normal[i][1]]
})
export function yardEdge(b){
  let i=1
  while(i<west.length-1&&b>west[i][1])i++
  const [x,z]=west[i-1],[X,Z]=west[i]
  return x+(X-x)*(b-z)/(Z-z)
}
