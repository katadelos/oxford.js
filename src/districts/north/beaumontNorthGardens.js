// No.24 and the turn into Walton Street. Taunt, POX0101274 (1908).
// The tall paling stands INSIDE the lower ironwork. Keep the two
// silhouettes separate all the way round the turn. The far end of
// the screen, the planting below the canopy and the walks are inferred.
import {face,groundLevel,run,pi} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {pillarBox} from '../../architecture/letterBoxes.js'
import {site} from '../../core/site.js'
import {path,lawn,parcel,oval} from '../../landscape/cover.js'
import {standard,shrub} from '../../landscape/trees.js'
import {ivy} from '../../landscape/shoots.js'
import {gardenWall} from '../west/newRoadEdges.js'
import {border} from './beaumontBorders.js'
import {divide,opening} from './beaumontGardens.js'

const boards=material('wood','#50483a'),strap=material('iron','#32372e')
const earth={colour:'#71583c',height:0,priority:12}
const yard={colour:'#98856d',height:0,priority:13}
const bend=[[-39.03,-29.32],[-38.39,-25.03],[-36.96,-22.41],[-32.96,-19.66],
  [-26.43,-17.64],[-19.74,-16.91],[-3.99,-17],[4,-16.9]]

function pale(a,b){
  const f=run(...a,...b)
  const count=Math.round(f.w/.131),w=f.w/count
  const spans=Math.ceil(f.w/2.13)
  for(let j=0;j<spans;j++){
    const start=Math.round(j*count/spans),end=Math.round((j+1)*count/spans)
    const x=(start+end-count)*w/2,y=groundLevel(f,x,-.402)
    f.box(x-(end-start)*w/2,y+1.056,-.509,.104,2.223,.113,boards)
    for(const dy of [.84,1.81])f.box(x,y+dy,-.433,(end-start)*w,.108,.068,boards)
    for(let i=start;i<end;i++){
      const u=w*(i+.5-count/2)
      f.box(u,y+1.298,-.378,w-.006,1.578,.039,boards)
      f.gable(u,y+2.087,-.397,.039,.106,w-.006,boards,pi/2)
      for(const dy of [.84,1.81])f.box(u,y+dy,-.356,.012,.012,.008,{ornament:strap.tint})
    }
  }
}

function corner(s){
  const pier=[-39.4,-31.79]
  parcel([...bend,[3.84,-27],[.31,-34.69],[-1,-39.1],[-29.8,-42.4],[-36.4,-40.1],[-39.61,-39.6],pier],lawn)
  divide([[-36.4,-40.1],[-39.61,-39.6],pier],1.98,true)
  divide([[-39.61,-39.6],[-39.78,-46.44],[-38.77,-46.92]],1.891)
  divide([[-39.99,-54.52],[-40,-62],[-40.4,-64.7]],1.811,true)
  opening(pier,bend[0],2.35)
  gardenWall(bend,.461,{rails:.961,width:.346})
  for(let i=1;i<bend.length;i++){
    if(i<=5)pale(bend[i-1],bend[i])
    border(s,...[bend[i-1],bend[i]].map(p=>[p[0]+(i<3?.69:0),p[1]-(i<3?.17:.651)]),-1,1.18)
  }
  const box=site(0,0,-40.096,-32.51,-1.675)
  pillarBox(box,.222)
  box.obstacle(0,0,.513,.513)
  path([[-39.68,-30.49],[-35.9,-31.04],[-26.46,-32.29],[-19.3,-31.62],
    [-9.44,-29.05],[-2.87,-28.89],[1.63,-29.2],[8.51,-29.35]],1.268)
  for(const [x,z,h,species] of [
    [-36.68,-34.2,16.2,'poplar'],[-33.52,-34.93,14,'poplar'],[-34.27,-25.16,12.4,'lime'],
    [-28.76,-23.38,11.9,'elm'],[-23.56,-38.4,8.42,'ash'],[-21.72,-21.64,10.9,'lime'],
    [-15.9,-22.12,5.16,'holly'],[-11.37,-34.45,6.6,'orchard'],[-5.6,-21.25,8.43,'beech']]){
    oval(x,z,1.59,1.14,.11,earth)
    standard(s,x,z,h,species)
    for(const a of [.36,1.67,2.67,3.19,4.25,5.1])
      shrub(s,x+1.248*Math.sin(a),z+.89*Math.cos(a),1.18+.53*Math.cos(1.5*a))
  }
  border(s,[-29.6,-42.13],[-1.6,-38.95],1,1.35)
  divide([[-29.8,-42.4],[-1,-39.1]],1.926,true)
}

// A worn stone threshold, iron scraper and a pair of flags before
// the gravel. The knife is mortised into the two turned standards.
export function backStep(f,x,tight){
  const w=tight?1.199:1.451,y=groundLevel(f,x,.321)
  pavedApron(f,x-w/2,.492,w,1.273,2,2,.056,.041)
  const u=x+w/2-.082
  for(const z of [.19,.404]){
    f.box(u,y+.162,z,.079,.016,.074,strap)
    f.cyl(u,y+.252,z,.011,.013,.164,strap,8)
    f.cyl(u,y+.334,z,.019,.019,.019,strap,8)
    f.ball(u,y+.359,z,.022,.023,.022,strap)
  }
  f.box(u,y+.296,.297,.009,.046,.221,strap)
  f.box(u,y+.318,.297,.012,.006,.176,'#827d70')
  return f.survey(x,1.733)
}

export function westReturn(frame,depth){
  const f=face(frame,-frame.w/2,-depth/2,-pi/2)
  ivy(f,[[-3.58,2.15,.039,1.29,2.18],[-2.37,4.18,.04,2.18,2.24],
    [-1.03,6.17,.039,2.27,2.263],[.342,7.92,.038,1.01,1.14],[2.465,2.17,.038,1.42,2.36]])
}

// OS north sheet. The gaps between the service ranges are different
// widths. Bring each cross wall to the rear face of a shed or to the
// same mitre as its neighbour, keeping the lane side free for carts.
export function northGardens(s,west,doors){
  if(!west){
    parcel([[81.26,-46.37],[91.8,-49.23],[94.28,-45.75],[96.16,-49.606],[101.06,-50.6],
      [103.4,-44.91],[108.65,-46.22],[108.31,-49.66],[113.62,-50.08],
      [110.19,-55.01],[91.5,-52.9],[80.58,-49.94]],yard)
    parcel([[91.8,-32],[84.19,-36.9],[81.26,-46.37],[91.8,-49.23]],lawn)
    divide([[91.8,-49.23],[90.68,-45.45]],2.23)
    divide([[94.28,-45.75],[97.1,-45]],2)
    divide([[103.4,-44.91],[105.1,-45.23]],1.99)
    opening([105.1,-45.23],[107.02,-45.82],1.96,1)
    divide([[107.02,-45.82],[108.65,-46.22]],1.99)
    border(s,[82.09,-45.97],[90.32,-48.19],1,1.21)
    standard(s,86.48,-44.44,5.79,'orchard')
    path([doors[0],[89.72,-36.51],[88.65,-40.61],[90.67,-40.83]],1.07)
    path([doors[1],[96.95,-38.65],[97.94,-44.45]],.927)
    path([doors[2],[105.88,-38.91],[106.06,-45.52],[105.92,-53.95]],1.01)
    path([doors[3],[107.94,-36.67],[105.88,-38.91]],1.01)
    return
  }
  corner(s)
  // Vary the unslabbed verge with the actual stable and garden
  // fronts, including the flared entrances at the two cross lanes.
  parcel([[-1,-39.1],[8.1,-41.8],[19.7,-44.8],[27.6,-45.89],[35,-47.3],
    [39.6,-48.3],[45.6,-47.4],[54.7,-49.65],[65.24,-52.22],[66.49,-47.2],
    [69.55,-48.22],[65.68,-56.44],[63.9,-57],[54.95,-54.46],[42.6,-53.21],
    [36.97,-51.91],[32.8,-51.1],[30.1,-53.86],[27.4,-54.4],[28.15,-49.63],
    [18.93,-47.63],[8.83,-44.93],[-1,-41.88]],yard)
  const divisions=[
    [[10.03,-27.25],[8.1,-41.8]],[[15.41,-29.36],[15,-43.6]],
    [[21.09,-30.62],[19.7,-44.8]],[[29.31,-30.96],[27.6,-45.89]],
    [[37.07,-29.71],[35.92,-43.1]],[[43.75,-29.31],[39.6,-48.3]],
    [[50.25,-29.52],[46.85,-42.318]],[[56.86,-29.9],[54.7,-49.65]],
    [[65.53,-29.92],[60.48,-45.75]]]
  parcel([[4,-26.31],[72.66,-29.98],[68.12,-41.6],[65.24,-52.22],[45.6,-47.4],
    [35,-47.3],[8.1,-41.8],[.31,-34.69]],lawn)
  for(const [i,[a,b]] of divisions.entries()){
    divide([a,b],1.74+i%3*.13,i%2===0)
    const f=run(...a,...b)
    border(s,f.survey(1.697-f.w/2,.189),f.survey(f.w/2-1.326,.189),1,.934)
  }
  for(const [start,l,r,end] of [
    [[8.1,-41.8],[10.58,-42.44],[12.48,-42.94],[15,-43.6]],
    [[19.7,-44.8],[23.42,-45.31],[25.33,-45.58],[27.6,-45.89]],
    [[27.6,-45.89],[31.57,-46.646],[33.48,-47.01],[35,-47.3]],
    [[39.6,-48.3],[41.18,-48.06],[43.163,-47.76],[45.6,-47.4]],
    [[54.7,-49.65],[55.986,-49.95],[57.837,-50.39],[59.21,-50.72]]]){
    divide([start,l],1.934)
    opening(l,r,2.041,1)
    divide([r,end],1.934)
  }
  divide([[65.24,-52.22],[66.49,-47.2]],2.01)
  const walks=[
    [[8.51,-29.35],[6.47,-34.21],[5.02,-36.04]],
    [[11.56,-32.2],[11.53,-42.69],[10.996,-43.79]],
    [[19.33,-31.52],[18.17,-38.24]],
    [[27.22,-33.53],[24.11,-39.75],[24.37,-45.45],[24.1,-46.89]],
    [[35.03,-32.64],[32.84,-36.93],[32.53,-46.83],[32.19,-48.4]],
    [[42.89,-33.37],[41.33,-35.87],[39.21,-43.81]],
    [[45.1,-32.1],[42.43,-39.22],[42.17,-47.91],[42.12,-49.72]],
    [[52.68,-32.56],[51.1,-39.82],[51.43,-43.43]],
    [[64.09,-32.34],[58.39,-35.92],[56.919,-50.16],[56.63,-52.14]],
    [[67.62,-32.53],[66.69,-38.36],[68.575,-40.695],[71.52,-42.21]]]
  walks.forEach((line,i)=>path([doors[i],...line],1.027))
  for(const [x,z,h] of [[5.01,-32.08,4.6],[13.47,-36.87,3.41],[22.16,-40.43,4.46],
    [30.56,-37.52,4.93],[39.18,-36.65,3.49],[48.33,-38.72,4.27],[59.69,-41.29,4.39]]){
    oval(x,z,.731,.524,.13,earth)
    standard(s,x,z,h,'orchard',{spread:.78})
    shrub(s,x+.362,z-.62,.885)
  }
}
