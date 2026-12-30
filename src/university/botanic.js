import {botanicRanges,botanicHouses} from './botanicRanges.js'
import {danbyGate} from './danbyGate.js'
import {jointedArch} from '../architecture/masonry/jointedStone.js'
import {profile,runMoulding} from '../architecture/geometry/moulding.js'
import {ironwork} from '../architecture/railings.js'
import {face,passage,groundLevel} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {parcel,lawn,gravel,path,pasture} from '../landscape/cover.js'
import {gardenWall} from '../survey/retainedBanks.js'
import * as T from 'three'
import {placed} from '../core/placement.js'
import {site} from '../core/site.js'
import {beds,parcels,paths} from '../survey/botanicLandscape.js'
import {collections} from '../landscape/v2/collections.js'
import {cultivatedBeds} from '../landscape/v2/cultivation.js'
import {plantings} from '../landscape/v2/habitat.js'
import {plantStand} from '../landscape/v2/trees.js'
import {garden,gardenBearing,basins} from '../survey/botanicSurvey.js'
import {magdalenBridge} from '../water/botanicBridge.js'

export {botanicViews,botanicRoads,bridgeHeight,onBridge,cherwellHead,cherwellNorth} from '../survey/botanicSurvey.js'

const pi=Math.PI,both=[-1,1]
const wall='#c3ac82',trim='#e0cca3',dark='#95805e',iron='#393631'
const ashlar=material('weatheredAshlar',wall)
const plot=(x,z,a=0)=>site(0,0,...garden(x,z),gardenBearing+a)
function frame(p,q){
  const [x,z]=p,[u,v]=q
  return [plot((x+u)/2,(z+v)/2,Math.atan2(v-z,u-x)),Math.hypot(u-x,v-z)]
}
const cyma=profile().projection(.036).fillet(.033).ovolo(.051,.041).fillet(.018)
  .cymaRecta(.076,.071).projection(.034).fillet(.052).weather(.196,.027).points
function cornice(f,y,z,w){
  runMoulding(f,{path:[[-w/2,y,z],[w/2,y,z]],colour:trim,section:cyma})
}
function urn(f,u,y,v){
  f.box(u,y+.072,v,.538,.144,.538,trim)
  f.cyl(u,y+.217,v,.107,.25,.145,dark,10)
  f.cyl(u,y+.465,v,.284,.123,.399,wall,12)
  f.cyl(u,y+.748,v,.185,.285,.185,trim,12)
  f.cyl(u,y+.877,v,.079,.222,.15,wall,12)
  f.ball(u,y+.988,v,.079,.105,.079,trim)
}
function wallRun(p,q,h=3.17){
  const length=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.ceil(length/10)
  const pt=i=>p.map((a,j)=>a+(q[j]-a)*i/n)
  for(let j=0;j<n;j++){
    const [f,w]=frame(pt(j),pt(j+1))
    f.box(0,h/2-.62,0,w+.019,h+1.24,.74,ashlar)
    f.box(0,h-.083,0,w+.049,.131,.821,dark)
    f.box(0,h+.053,0,w+.04,.155,.951,trim)
    f.gable(0,h+.132,0,w+.044,.124,.917,wall)
    f.block(0,0,w,.734)
  }
}
function gateway(f,width,depth,r,spring,height){
  const front=face(f,0,depth/2)
  front.w=width
  passage(front,depth,height,r,spring,r,wall)
}
// Retain the western opening before the 1910 laboratory extension.
function gardenEntrances(){
  danbyGate()
  for(const k of both){
    const u=k*8.965
    const small=plot(u,-54.3)
    gateway(small,2.786,.811,.702,1.917,3.233)
    for(const d of both){
      jointedArch(face(small,0,d*.51,d<0?pi:0),{width:1.404,spring:1.917,band:.237,depth:.22,count:9})
    }
    small.box(0,3.316,0,2.907,.244,1.045,trim)
    wallRun([4.11*k,-54.29],[(8.965-1.392)*k,-54.29])
    wallRun([(8.965+1.392)*k,-54.29],[24*k,-54.29])
  }
}
function sideGate(x,z){
  const g=plot(x,z,pi/2)
  gateway(g,5.684,1.558,1.41,2.31,4.32)
  for(const d of both){
    g.box(d*2.124,.358,0,1.519,.786,1.917,dark)
    for(let i=0;i<8;i++)g.box(d*2.081,.983+i*.383,0,1.336,.351,1.728,i%2?wall:trim)
    const front=face(g,0,d*.976,d<0?pi:0)
    jointedArch(front,{width:2.82,spring:2.31,band:.431,depth:.236,count:13})
    cornice(front,4.194,0,5.91)
  }
  g.box(0,4.322,0,5.91,.27,2.09,trim)
  g.gable(0,4.447,0,1.877,.966,5.806,wall,pi/2)
  for(const d of both)g.box(d*1.455,4.926,0,3.192,.161,2.066,trim,0,-d*.328)
}
function perimeter(){
  for(const [x,z] of [[-58.02,-1.24],[56.03,.837]]){
    sideGate(x,z)
    wallRun([x,z-2.803],[x,x<0?-56.6:-37])
    wallRun([x,z+2.803],[x,52.1])
  }
  wallRun([-58.1,-54.287],[-57.38,-54.287])
  wallRun([-54.88,-54.287],[-39.8,-54.287])
  plot(-56.13,-54.287).box(0,2.932,0,2.63,1.12,.73,wall)
  wallRun([40.1,-50.513],[58.01,-50.513])
  const finial=plot(58.01,-50.513)
  finial.box(0,1.15,0,1.032,4.971,1.042,wall)
  urn(finial,0,3.621,0)
  for(const d of both){
    wallRun([d*1.936,52.024],[d*(d<0?58.16:56.14),52.024])
    const f=plot(d*2.17,52.024)
    f.box(0,1.478,0,.868,4.308,.923,wall)
    f.box(0,3.586,0,1.031,.168,1.114,trim)
    f.block(0,0,.89,.93)
    urn(f,0,3.659,0)
  }
  // Court perimeter between the High and the garden wall. Leave the
  // entrance to the court open directly opposite Magdalen tower.
  for(const [p,q] of [[[-64,-93.5],[-64,-65.9]],[[-64,-65.9],[-7,-65.1]],
    [[-7,-65.1],[-7,-79.87]],[[-7,-79.87],[-.696,-78.3]],[[3.79,-77.17],[39.59,-66.69]]]){
    const [f,w]=frame(p,q)
    f.box(0,-.24,0,w,.951,.429,wall)
    f.box(0,.25,0,w,.101,.502,trim)
    ironwork(placed(f,-w/2,0,0,.29),{width:w,height:1.54,rails:[.16,1.19,1.28],colour:iron,spacing:.17})
    f.block(0,0,w,.4,false)
  }
}
// Taunt POX0093714 and POX0089521 (1901). Grass and low hoop edging
// in front of Danby Gate, with a gravel fork and shrubs at the piers.
// The ground over the former Jewish cemetery is kept open.
function grounds(){
  for(const {points,use} of parcels){
    if(use!=='bed')parcel(points,use==='pasture'?pasture:lawn)
  }
  for(const {points,width} of paths)path(points,width,gravel)
  for(const k of both){
    const wire={ornament:'#545344'}
    for(const [x,z,n] of [[k*2.24,-60.1,5],[k*2.24,-76,14]]){
      for(let i=0;i<n;i++){
        const f=plot(x+(z< -70?1.14:0),z+i*.765)
        const y=groundLevel(f,0,0)
        for(let j=0;j<6;j++){
          const pt=t=>[0,y-.036+.47*Math.sin(t*pi/6),.765*t/6]
          f.beam(...pt(j),...pt(j+1),.017,wire)
        }
      }
    }
  }
  river()
}

function river(){
  const {line:gardenBank,water:level,thickness}=gardenWall
  const rubble=material('rubble','#9f926f'),coping=material('weatheredAshlar','#cabb96')
  for(let i=1;i<gardenBank.length;i++){
    const [a,b]=gardenBank[i-1],[x,z]=gardenBank[i],w=Math.hypot(x-a,z-b)
    const f=site(0,0,(x+a)/2,(z+b)/2,Math.atan2(z-b,x-a)),y=level-f.datum
    f.box(0,y+.48,0,w+.16,2.26,thickness,rubble)
    f.box(0,y+.056,-.267,w+.12,.27,.22,'#655d46')
    const n=Math.ceil(w/.87)
    for(let j=0;j<n;j++)f.box((j+.5)*w/n-w/2,y+1.683,0,w/n-.014,.17,.706,coping)
    f.obstacle(0,0,w,thickness+.02)
  }
}

function fountain({z,scale,datum}){
  const base=plot(0,z),f=placed(base,0,0,0,datum-base.datum)
  const profile=[[3.764,-.5],[3.764,.276],[3.843,.312],[3.843,.482],[3.443,.482],[3.443,.256],
    [.484,.256],[.484,.339],[.345,.396],[.199,.579],[.217,.799],[.473,.964],[.797,1.068],[.891,1.198],[.888,1.283],[0,1.283]]
  const rim=new T.Mesh(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),56),new T.MeshLambertMaterial({color:wall,side:T.DoubleSide}))
  rim.scale.x=scale
  rim.castShadow=rim.receiveShadow=true
  f.add(rim)
  f.cyl(0,1.666,0,.02,.049,.75,'#b6d3c8',8)
  for(let i=0;i<8;i++){
    const pt=t=>[Math.sin(i*pi/4)*t*1.144,1.289+2.296*t-3.24*t*t,Math.cos(i*pi/4)*t*1.144]
    for(let j=0;j<8;j++)f.beam(...pt(j/8),...pt((j+1)/8),.018,'#b6d3c8')
  }
  for(let j=0;j<8;j++){
    const a=j*pi/4
    f.obstacle(2.07*scale*Math.sin(a),2.07*Math.cos(a),2.701*scale,3.367,a)
  }
}
function planting(s){
  plantStand(s,plantings('botanic'),{worldSpace:true})
  cultivatedBeds(s,beds)
  collections(s,beds)
  // Beds and equipment of the later rock and bog gardens did not yet
  // occupy the meadow south of the lower pool.
  const plinth=plot(0,63.88)
  plinth.box(0,.512,0,1.04,1.143,1.029,wall)
  plinth.box(0,1.125,0,1.243,.152,1.273,trim)
  urn(plinth,0,1.198,0)
  plinth.block(0,0,1.07,1.07)
}
export function botanic(s){
  magdalenBridge()
  gardenEntrances()
  perimeter()
  botanicRanges()
  botanicHouses()
  grounds()
  for(const basin of basins)fountain(basin)
  planting(s)
}
