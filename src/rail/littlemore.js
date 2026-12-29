import {platformSeat,platformLamp} from './stationFurniture.js'
import {eavesDrain} from './stationCanopy.js'
import {placed,retain} from '../core/placement.js'
import {revolve,sweep,samples} from '../architecture/geometry/surfaces.js'
import {reliefColour} from '../architecture/materials.js'
import {a,b,angle,h,deck,bridge,road,clamp,roadLevel,local} from './littlemoreLevels.js'
import * as T from 'three'
import {site} from '../core/site.js'
import {grid} from '../survey/southRoads.js'
import {gradeTerrain} from '../landscape/terrain.js'
import {tree} from '../landscape/trees.js'
import {path,parcel,gravel} from '../landscape/cover.js'
import {face,pitch,opening,arch,slate,trim,iron,sides,pi} from '../architecture/range.js'

// OS 25-inch SP5302, 1910 revision. The single platform is on the
// asylum side of the cutting. Local x increases towards Thame. The
// carriage drive drops off the south approach to the bridge. EA 1 m
// composite DTM, E453260 N202810, gives 73.3 m at the road approaches.
// Interpolate the railway level through the later Cowley branch works.
const cream='#efe2be',brown='#583a29',paint='#344539',brick='#915448',grit='#ad9c80'
export function gradeLittlemore(){
  gradeTerrain(a-152,b-152,a+83,b+65,(X,Z,y)=>{
    const [x,z]=local(...grid(X,Z))
    const toRoad=Math.abs(x-bridge)
    const across=Math.abs(z)
    if(toRoad<16&&across<88){
      // Leave enough ground below the barrel even on a 4 m terrain
      // grid. The arch and parapets carry the road above the train.
      const level=h-.36+(roadLevel(z)-h+.36)*clamp((across-5)/5)
      const mix=clamp((16-toRoad)/9)*clamp((88-across)/18)
      y+=(level-y)*mix
    }
    if(z>3&&x>bridge+4&&x<39){
      const ramp=clamp((-x-14)/56)
      const level=deck-.05+(roadLevel(19)-deck)*ramp
      const mix=clamp((z-3)/5)*clamp((31-z)/8)*clamp((39-x)/17)*clamp((x-bridge-4)/6)
      y+=(level-y)*mix
      // Keep the sloping drive below both platform ramps. Bring the
      // forecourt up to the rear edge at the two breaks in the fence.
      const bank=clamp((z-3.45)/2.8)*clamp((23-Math.abs(x))/7)
      const edge=clamp((49-Math.abs(x))/14)*clamp((16-z)/6)
      y+=edge*(h-.36+1.14*bank-y)
    }
    return y
  })
}

// Looking towards Oxford in the late nineteenth-century photograph
// reproduced in Littlemore Local 466, p.1 (Lizzy Nesbitt). Segmental
// arch, low parapet, lamp spacing, slatted seats, GWR notices and milk
// churns. The colour, arch profile and hidden elevations are inferred.
function roadBridge(f){
  const p=face(f,bridge,0,-pi/2),y=road-f.height
  const radius=4.52,rise=1.56,spring=y-2.85
  const span=new T.Shape()
  span.moveTo(-radius,y-.17)
  for(let i=0;i<=20;i++){
    const t=i*pi/20
    span.lineTo(-radius*Math.cos(t),spring+rise*Math.sin(t))
  }
  span.lineTo(radius,y-.17)
  span.closePath()
  const vault=new T.Mesh(new T.ExtrudeGeometry(span,{depth:10,bevelEnabled:false}),
    new T.MeshLambertMaterial({color:brick}))
  vault.position.z=-5
  vault.castShadow=vault.receiveShadow=true
  p.add(vault)
  p.box(0,y-.092,0,18,.184,10,grit)
  for(const k of sides){
    p.box(k*6.76,y-3.79,0,4.48,7.2,10,brick)
    p.box(k*12,y-.21,0,6.03,.19,10,grit,0,-k*.039)
    const flank=face(p,0,k*5,k<0?pi:0)
    arch(flank,0,spring,radius,rise,.01,.318,'#744438')
    flank.box(0,y-.32,0,18.26,.19,.17,'#915c43')
    flank.box(0,y+.466,0,18,1.281,.382,brick)
    flank.box(0,y+1.119,0,18.23,.154,.481,trim)
    flank.obstacle(0,0,18,.41)
    for(const j of sides){
      flank.box(8.77*j,y-1.013,0,.708,4.46,.709,brick)
      flank.box(8.77*j,y+1.237,0,.79,.155,.807,trim)
      flank.box(4.61*j,spring,.04,.522,.207,.284,trim)
      flank.box(j*12.48,y-2.36,0,7.54,4.568,.608,brick,0,-j*.22)
    }
  }
  for(const k of sides)path([f.point(bridge,k*15),f.point(bridge,k*39),
    f.point(bridge+(k>0?3:-2),k*58),f.point(bridge+(k>0?6:-4),k*79)],8.9)
}

// Timber station building, Oxford City Council Littlemore Conservation
// Area Appraisal p.6. The board-and-batten frontage is kept clear of
// the doorway. The printed layout of the London excursion bill is lost.
function station(f,y){
  const wall=face(f,0,7.71,pi)
  wall.block(0,-2.17,9.78,4.34)
  wall.box(0,y+1.056,-2.17,9.78,3.956,4.34,'#ae8e6a')
  for(let i=0;i<18;i++){
    const level=.116+i*.162
    function board(l,r){wall.box((l+r)/2,y+level,.013,r-l,.145,.046,'#bc9f77')}
    if(level>2.42)board(-4.88,4.88)
    else if(level<.82){
      board(-4.88,.75)
      board(1.93,4.88)
    }else{
      board(-4.88,-3.855)
      board(-2.631,.75)
      board(1.93,2.631)
      board(3.855,4.88)
    }
  }
  for(const k of sides){
    wall.box(k*4.776,y+1.48,.064,.148,3.017,.151,brown)
    opening(wall,k*3.243,y+1.636,1.207,1.43,3,2,cream)
    opening(face(wall,4.89*k,-2.17,k*pi/2),0,y+1.659,1.171,1.38,3,2,cream)
    wall.box(k*2.44,y+2.94,.316,4.92,.14,.094,brown)
  }
  pitch(wall,0,y+3.03,-2.17,10.04,5.165,1.292,slate,'#bc9f77')
  wall.box(1.341,y+1.119,.073,1.205,2.238,.106,brown)
  wall.box(1.341,y+1.073,.134,1.052,2.146,.064,paint)
  for(const x of [1.115,1.567]){
    wall.box(x,y+1.601,.175,.393,.736,.027,'#3d4545')
    wall.box(x,y+.623,.175,.393,.797,.026,'#283b32')
  }
  wall.ball(.952,y+1.046,.218,.044,.044,.043,'#c9a04e')
  wall.sign('BOOKING OFFICE',1.341,y+2.465,.101,1.573,.241,brown,cream)
  wall.box(-.887,y+1.669,.091,2.56,1.955,.123,brown)
  wall.sign('GREAT WESTERN RAILWAY',-.887,y+2.417,.166,2.339,.27,paint,cream)
  for(const [x,colour] of [[-1.649,'#cebf9f'],[-.89,'#dfc18f'],[-.131,'#cdc6af']]){
    wall.box(x,y+1.534,.168,.708,1.384,.026,colour)
    wall.sign('LONDON',x,y+1.963,.189,.646,.171,colour,brown)
    for(let i=0;i<11;i++)wall.box(x,y+1.738-i*.073,.188,i%4?.56:.36,.018,.014,brown)
  }
  wall.box(-3.01,y+3.881,-1.61,.627,1.651,.58,brick)
  wall.box(-3.01,y+4.711,-1.61,.741,.174,.713,brick)
  wall.cyl(-3.01,y+4.965,-1.61,.11,.147,.471,'#8c5242',12)
  for(const end of [wall,face(wall,0,-4.34,pi)])eavesDrain(end,10.172,y+3.036,y,[-4.497,4.497],.421)
  for(const x of [-3.261,1.043])platformSeat(placed(f,x,7.118,pi,y),2.41)
}

function furniture(f,y){
  for(const x of [-22,-14,-6,5.8,14,22])platformLamp(f,x,y,5.39,'LITTLEMORE',iron)
  for(const k of sides)f.box(14.5+k*2.175,y+1.015,7.43,.137,2.03,.137,paint)
  f.box(14.5,y+1.771,7.43,4.691,.737,.139,cream)
  f.sign('L I T T L E M O R E',14.5,y+1.771,7.348,4.574,.659,paint,cream,pi)
  f.obstacle(14.5,7.43,4.69,.14)
  // The churns on the platform have a wide rolling foot and twin
  // lifting handles. Tin seams, fastening eyes and chains inferred.
  for(const [i,x] of [-22.37,-21.89,-21.41].entries()){
    const pot=retain(placed(f,x,4,.2-i*.47,y),'churn')
    const tin=reliefColour(['#89867e','#a5a39b','#827f79'][i],'iron')
    revolve(pot,tin,[[0,.224],[.02,.236],[.05,.236],[.061,.223],[.204,.212],
      [.217,.217],[.234,.21],[.638,.167],[.676,.175],[.691,.171],[.727,.12],
      [.766,.117],[.779,.129]],{steps:24,creases:[1,3,5,7,9,10,11],range:185})
    pot.cyl(0,.789,0,.127,.137,.041,iron,20)
    pot.cyl(0,.815,0,.079,.125,.017,'#aea89c',16)
    pot.box(0,.858,0,.122,.018,.027,iron)
    for(const k of sides){
      pot.box(k*.053,.844,0,.014,.033,.027,iron)
      const handle=samples(9,t=>[k*(.168+.061*Math.sin(t*pi)),.628-.036*Math.sin(t*pi),.072*Math.cos(t*pi)])
      sweep(pot,tin,handle,samples(6,t=>[.011*Math.sin(2*pi*t),.011*Math.cos(2*pi*t)],true),
        {closed:true,range:185,smooth:true})
      for(const j of sides)pot.cyl(k*.162,.621,j*.071,.018,.018,.031,iron,8,pi/2)
    }
    pot.box(0,.457,.191,.147,.069,.013,'#6d665a',0,0,-.096)
    for(let j=0;j<7;j++)pot.box(.12+j*.008,.798-.021*j,.017,.015,.029,.013,iron,0,j%2?.59:-.46)
  }
  f.obstacle(-21.9,4,1.4,.49)
  for(const [start,end] of [[-25,-13],[-10,-5],[5,10],[11,25]]){
    for(let x=start;x<end;x+=.193)f.box(x,y+.527,7.62,.112,1.051,.073,cream)
    for(const t of [.235,.753])f.box((start+end)/2,y+t,7.68,end-start,.076,.082,brown)
    f.obstacle((start+end)/2,7.62,end-start,.103)
  }
}

function signalBox(f,y){
  // S.B. on the opposite bank of the cutting, footprint from the OS.
  // Timber operating floor and lever-room glazing are inferred.
  const p=face(f,78.4,-13.67,.147)
  p.block(0,-1.42,5.93,2.84)
  p.box(0,y+.985,-1.42,5.93,3.46,2.84,brick)
  p.box(0,y+3.792,-1.42,6.036,2.154,2.946,cream)
  pitch(p,0,y+4.865,-1.42,6.37,3.325,1.01,slate,cream)
  opening(face(p,0,.06),0,y+3.916,5.735,1.382,10,1,cream)
  for(const k of sides)opening(face(p,k*3.023,-1.42,k*pi/2),0,y+3.916,2.529,1.382,5,1,cream)
  p.box(0,y+2.877,.102,6.081,.209,.188,brown)
  p.sign('LITTLEMORE',0,y+2.864,.214,2.79,.401,paint,cream)
}

export function littlemore(g){
  const f=site(0,0,a,b,angle),y=deck-f.height
  roadBridge(f)
  path([f.point(bridge,19),f.point(-55,19),f.point(-23,18),f.point(-10,14)],6.17)
  parcel([f.point(-26,7),f.point(20,7),f.point(14,23),f.point(-24,23)],gravel)
  f.box(0,y-.757,4.73,50,1.36,5.98,brick)
  f.box(0,y-.056,4.73,50,.112,5.98,grit)
  for(let x=-24.5;x<25;x++)f.box(x,y-.047,1.997,.983,.126,.513,trim)
  for(const k of sides)f.box(28.5*k,y-.738,4.73,7.147,.251,5.98,brick,0,-k*Math.atan(1.22/7))
  station(f,y)
  furniture(f,y)
  signalBox(f,y)
  for(const [x,z,h] of [[-66,13,10],[-58,11,8.1],[-43,12,10.8],[-27,12,9.2],[-59,-12,8.9],[-51,-14,10]])
    tree(g,...f.point(x,z),h,1912)
}
