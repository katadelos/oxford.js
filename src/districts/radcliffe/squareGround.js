import {site} from '../../core/site.js'
import {groundLevel,run} from '../../architecture/range.js'
import {world} from '../../survey/southRoads.js'
import {layPaving,firstPebble} from '../../survey/flagstones.js'
import {layFlag} from '../../survey/streetProfile.js'
import {cameraCentre,cameraYaw,gateX,gateZ,lawn,circuit,cameraPaths,churchyard} from '../../survey/radcliffeSquare.js'
import {marySite,porchFloor,towerSteps} from '../../survey/maryDeck.js'
import {parcel,path,lawn as turf,gravel} from '../../landscape/cover.js'
import {carriagewayHeight} from '../../landscape/terrain.js'
import {pitchedCobbles} from '../../survey/pitchedCobbles.js'
import {treads} from './cameraExteriorStair.js'

const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const length=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])

// Bed the flags between successive pairs of jambs. Share the last
// joint all the way across a change of width. A half stone at alternate
// ends keeps the longitudinal joint out of the middle of the next row.
function flags(f,stations,columns,channel=0){
  const data=[]
  let row=0
  for(let j=1;j<stations.length;j++){
    const [a,b,h,east=channel]=stations[j-1],[c,d,H,endEast=channel]=stations[j]
    const n=Math.round((length(a,c)+length(b,d))/1.56)
    const line=[f.survey(...mix(a,b,.5)),f.survey(...mix(c,d,.5))]
    function point(u,v){
      const [x,z]=mix(mix(a,b,u),mix(c,d,u),v)
      return [x,groundLevel(f,x,z)+h+(H-h)*v,z]
    }
    if(channel){
      // The gully bed drops from the flags, rises to meet the plinth
      // and runs into the recesses. Close every course at the next
      // transverse joint, including the shoulders of the buttresses.
      const m=Math.round(length(a,c)/.126)
      for(const k of [0,1]){
        const cobble=(i,r)=>{
          const t=i/m
          const span=length(mix(a,c,t),mix(b,d,t))
          const width=k?east+(endEast-east)*t:channel
          const [x,y,z]=point(k+(2*k-1)*width*r/(4*span),t)
          return [x,y-[.009,.027,.041,.036,.024][r],z]
        }
        for(let i=0;i<m;i++)for(let r=0;r<4;r++){
          const l=k?i:i+1,u=k?i+1:i
          data.push(...cobble(l,r),...cobble(l,r+1),...cobble(u,r+1),...cobble(u,r),
            firstPebble+(7*i+5*r+Math.floor(i/3)+3*k)%9)
        }
      }
    }
    for(let i=0;i<n;i++,row++){
      const offset=row%2*.5,v=i/n,V=(i+1)/n
      const left=mix(a,c,(v+V)/2),right=mix(b,d,(v+V)/2)
      const centre=mix(left,right,.5),[x,z]=world(...f.survey(...centre))
      const [X,Z]=world(...f.survey(...right))
      layFlag(x,z,Math.atan2(z-Z,X-x),length(left,right)-.016,
        length(mix(a,b,.5),mix(c,d,.5))/n,0,line,h+(H-h)*v,h+(H-h)*V)
      for(let k=0;k<columns+offset;k++){
        const u=Math.max(0,k-offset)/columns,U=Math.min(columns,k+1-offset)/columns
        data.push(...point(u,v),...point(U,v),...point(U,V),...point(u,V),(k*5+row*3+Math.floor(row/3))%8)
      }
    }
  }
  layPaving(f,data)
}

// OS 25-inch, Hall POX0119058 and Taunt POX0110237. Keep the open
// grass against the fence. Only the approach crosses it. The paving
// material, breaks in the bond and gravel colour are inferred.
function cameraGarden(){
  const f=site(0,0,...cameraCentre,-cameraYaw)
  parcel([...circuit(-1),...circuit(1).reverse().slice(1)].map(p=>lawn(...p)),
    {...turf,height:.047,colour:'#79894b'})
  // The open grilles under the stair look through to a shaded bed.
  // Take the gravel back to the plinth, including the niche seats.
  const bed={...gravel,colour:'#ac987a'}
  parcel(Array.from({length:64},(_,i)=>{
    const t=i*Math.PI/32
    return lawn(16.03*Math.sin(t),16.03*Math.cos(t))
  }),bed)
  parcel([[-2,-14],[2,-14],[2,-21],[-2,-21]].map(p=>lawn(...p)),bed)
  path(cameraPaths[0][0],cameraPaths[0][1],bed)
  path(cameraPaths[1][0],cameraPaths[1][1])
  const last=treads.at(-1),foot=-last.run
  // End the apron under the lowest riser, clear of both swept cheeks.
  const pair=(x,z,r,h)=>[[x-r,z],[x+r,z],h]
  flags(f,[pair(gateX,gateZ-.17,1.235,.102),pair(0,-23.6,1.235,.073),
    pair(0,-22.81,1.84,.072),pair(0,foot,1.84,.035)],4)
}

// The north gate of St Mary's is a little west of the foot of the
// steps. Take the final bed square to the tower rather than carrying
// the gate's skew through the flight. Leave the turf on both sides.
function churchPaths(){
  const {nw,ne,sw,se,south,east,threshold}=churchyard
  const {a,b,bearing}=marySite
  const f=site(0,0,a,b,bearing),z=-4.16-towerSteps.front
  const p=(x,v)=>f.survey(x,v)
  const start=[mix(...threshold,.098),mix(...threshold,.902)]
  const end=[p(-1.74,z),p(1.74,z)]
  parcel([nw,ne,[628.08,213.36],[589.05,223.42],
    [586.94,241.24],[581.08,229.96]],turf)
  parcel([[584.95,244.72],[636.75,234.95],se,sw],turf)
  const g=site(a,b,a,b)
  flags(g,[[...start,.103],[mix(start[0],end[0],.24),mix(start[1],end[1],.24),.087],
    [...end,.071]],4)
  path([mix(...start,.5),mix(...end,.5)],3.04)

  // Two short links from the High. The porch and the east door
  // stand at different distances from their gates. Paving inferred.
  const {centre,front}=porchFloor
  const link=(a,b,x,z,r)=>flags(g,[
    [p(x-r,z),p(x+r,z),.098],[mix(a,b,.16),mix(a,b,.84),.1]
  ],3)
  link(...south,centre,front,1.37)
  link(...east,.654,22.21,.94)
}

// No separate kerbs down St Mary's Passage. The OS shows both walls
// drawing in at the chapel. Fit the bed to those returns, including
// the recess below the jetty and the opening onto the High.
function passage(){
  const f=site(578,230,578,230)
  // Pitch four courses on either side. Against the straight churchyard
  // plinth the outer joint follows the rail while the flags draw back
  // around the foot of the lamp. Widths and bond inferred.
  const channel=.68
  const chapel=[575.38,220.26],stamford=[575.5,222.94]
  const north=[578.4,219.84],lamp=[578.56,222.48]
  flags(f,[
    [[573.62,208.42],[576.3,208.32],.087],
    [chapel,north,.081],
    [stamford,lamp,.081,.99],
    [[576.42,229.96],[580.15,229.34],.087],
    [[576.88,232.96],[581.07,232.21],.089],
    [[577.32,235.78],[581.57,235.16],.089],
    [[577.71,238.3],[582.06,237.55],.089],
    [[578.14,241.39],[582.79,240.72],.089],
    [[578.84,245.99],[583.91,245.24],.089],
    [[578.66,246.63],[584.12,245.7],.089],
    [[579.91,253.99],[584.97,252.63],.103]
  ],5,channel)

  // Turn the flags into the narrow return between the chapel and
  // Stamford. Keep the chapel buttresses in the pitched margin.
  const joint=(p,q)=>mix(p,q,-channel/length(p,q))
  const margin=.38
  function across(a,b,h){
    const t=margin/length(a,b)
    return [mix(a,b,t),mix(a,b,1-t),h]
  }
  flags(f,[
    across(joint(chapel,north),joint(stamford,lamp),.057),
    across([564.17,221.91],[564.17,224.42],.047)
  ],3,margin)
}

// Infer two pitched courses to carry water away from the long bare
// sill where the west kerb stops. Follow the actual street crossfall.
function pitching(){
  const rail=circuit(-1)
  const f=run(...lawn(...rail[10]),...lawn(...rail[11]))
  const g=site(0,0,...f.survey(0,.3),Math.PI/2-f.yaw)
  pitchedCobbles(g,-.12,.12,-f.w/2,f.w/2,(x,z)=>
    carriagewayHeight(...world(...g.survey(x,z)))-g.datum+.014+.081*Math.abs(x),31)
}

export function squareGround(){
  cameraGarden()
  churchPaths()
  passage()
  pitching()
}
