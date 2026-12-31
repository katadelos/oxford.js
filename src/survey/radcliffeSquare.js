import {mitres} from './streetProfile.js'

// OS city. The two sides of the mouth of Catte Street are also
// the end joints of the High Street pavement runs.
export const churchCorner=[[638.15,238.05],[639.11,238.64]]
export const collegeCorner=[[642.89,236.46],[641.75,237.2]]
export const churchyard={
  nw:[577.15,208.51],ne:[622.68,200.3],sw:[585.67,252.41],se:[637.99,238.13],
  north:[[600.87,204.24],[604.8,203.52]],south:[[591.8,250.74],[595.7,249.68]],
  east:[[611.79,245.31],[614.4,244.6]],
  // The paving joint is on the street face of the plinth, 21 cm
  // ahead of the line through the centres of the two gate piers.
  threshold:[[600.81,204.03],[604.77,203.32]]
}

// OS 25-inch sheet, British National Grid relative to E451000 N206500.
// The axis of Gibbs's stair is distinct from that of the Schools passage.
export const cameraCentre=[589.5,156.9],cameraYaw=.245
export function lawn(x,z){
  const c=Math.cos(cameraYaw),t=Math.sin(cameraYaw)
  return [cameraCentre[0]+x*c+z*t,cameraCentre[1]-x*t+z*c]
}
// OS 25-inch city sheet. The two straight runs converge slightly to
// the north. The SW turn is far tighter than the SE. Keep the walk
// on its own axis, offset from both the stair and the Schools gate.
export const gateX=-.64,gateZ=-38.74
export function circuit(k){
  const path=[[gateX+k*1.54,gateZ]]
  function bend(b,c,d,n){
    const a=path.at(-1)
    for(let j=1;j<=n;j++){
      const t=j/n,u=1-t
      path.push(d.map((v,i)=>a[i]*u**3+3*b[i]*t*u*u+3*c[i]*t*t*u+v*t**3))
    }
  }
  if(k<0){
    bend([-12.47,-38.23],[-19.47,-30.08],[-19.17,-20.04],10)
    path.push([-17.99,24.98])
    bend([-17.89,29.63],[-15.87,32.93],[-12.62,34.88],4)
    bend([-9.25,37.28],[-4.38,39.13],[-.54,39.13],5)
  }else{
    bend([10.53,-38.17],[17.94,-29.32],[18.09,-19.93],10)
    path.push([19.15,22.54])
    bend([18.79,30.65],[8.14,39.13],[-.54,39.13],11)
  }
  return path
}

// The broken line on OS city dips in towards the stair at both sides.
// Carry the gravel out to the railings at the two narrow waists. Leave
// a level place to turn in front of the last bowed tread.
export const gateApproach=[[gateX,gateZ],[0,-23.6],[0,-22.16]]
const flank=[[0,-22.16],[2.88,-22.16],[3.57,-21.27],[3.57,-17.89],[4.74,-16.07]]
const sweep=Array.from({length:43},(_,j)=>{
  const a=.36+(Math.PI-.36)*j/42
  return [16.8*Math.sin(a),-16.8*Math.cos(a)]
})
const half=[...flank,...sweep]
export const gravelWalk=[...half,...half.slice(0,-1).reverse().map(([x,z])=>[-x,z])]
export const cameraPaths=[
  [gravelWalk.map(p=>lawn(...p)),3.36,false],
  [gateApproach.map(p=>lawn(...p)),2.46,false]
]

// Use the same chords as the sill. A run of flags ends square against
// the unkerbed west road opposite Brasenose Lane. The OS dashes resume
// near the southernmost standard. Hall POX0119058 shows the narrow walk
// on Catte Street. Widths and the end stones under the lettering inferred.
export function cameraKerbs(){
  const rim=[...circuit(-1).reverse(),...circuit(1)]
  const normals=mitres(rim)
  const edge=rim.map((p,i)=>{
    const [a,b]=normals[i]
    const offset=d=>lawn(p[0]-a*d,p[1]-b*d)
    return [offset(.17),offset(i<12||i===43?.17:i<22?1.14:1.43)]
  })
  // The first side ends at index 20, the second starts at 21.
  // Meet both gate jambs along one straight threshold.
  for(const [i,k] of [[20,-1],[21,1]])
    edge[i]=[lawn(gateX+1.54*k,gateZ-.17),lawn(gateX+1.54*k,gateZ-1.14)]
  return {west:edge.slice(6,16).reverse(),north:edge.slice(15,27),
    east:edge.slice(26,38),south:[...edge.slice(1,7).reverse(),...edge.slice(37).reverse()]}
}
