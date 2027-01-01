import * as T from 'three'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,run,sides,pi} from '../../architecture/range.js'
import {stoneBridge} from '../../architecture/stoneBridge.js'
import {placed} from '../../core/placement.js'
import {aldatesLine,angle,world} from '../../survey/southRoads.js'
import {layFlag} from '../../survey/streetProfile.js'
import {bridgePaving} from '../../architecture/bridgePaving.js'
import {axis,deckLevel,deckStart,deckEnd,roadScale as scale,roadBed,flagLevel,rampEdge,kerbLine,walkWidth,islandBanks,ramps} from '../../survey/folly.js'
import {bridgeSurface} from '../../architecture/bridgeRoad.js'

const wall=material('ashlar','#b6a68c'),cap=material('ashlar','#d4c29e')
const dress=['#bca686','#c6b28e','#c3ad8c','#b9a384']
const iron='#323c3a',edge='#545954',oak='#674c37'
const width=12.4
function datum(a,b,A,B){
  const line=run(a,b,A,B)
  return placed(line,0,0,0,deckLevel-line.datum)
}

// Valentine POX0070097 (1900–07), looking upstream. Plain coping over
// the piers, projecting string below, shallow pointed noses at water level.
function masonry(f,length){
  const arches=[-12,0,12].map(x=>({x,span:x?10.45:10.92,spring:-3.47,rise:x?2.45:2.59,stones:31}))
  stoneBridge(f,{length,width,base:-4.65,bed:()=>-.16,wall,arches,ringWidth:.48,dress})
  for(const k of sides){
    const side=face(f,0,k*width/2,k<0?pi:0)
    side.box(0,-.28,.063,length,.27,.26,wall)
    side.box(0,-.102,.081,length+.04,.109,.316,cap)
    side.box(0,.477,-.19,length,1.09,.46,wall)
    side.box(0,1.009,-.19,length,.074,.524,wall)
    const n=Math.ceil(length/1.46)
    for(let i=0;i<n;i++)side.box(((i+.5)/n-.5)*length,1.111,-.19,length/n-.009,.145,.598,cap)
    side.obstacle(0,-.19,length,.598)
    // The lamp in POX0070097 stands over the north abutment.
    const lamp=face(side,-k*(length/2-1.07),0)
    lamp.cyl(0,2.16,0,.043,.087,1.92,iron,8)
    lamp.cyl(0,3.15,0,.19,.068,.117,iron,4)
    lamp.cyl(0,3.435,0,.247,.185,.46,{gas:'#ffe1a2'},4)
    lamp.cyl(0,3.747,0,.045,.32,.188,iron,4)
    lamp.ball(0,3.886,0,.054,.074,.054,iron)
    for(const j of sides){
      const nose=face(side,j*5.91,0,pi/4)
      nose.box(0,-4.02,0,.87,1.56,.87,wall)
      nose.box(0,-3.21,0,.94,.104,.94,cap)
      nose.cyl(0,-2.98,0,.033,.645,.38,wall,4,0,0,pi/4)
      const x=j*(length/2-1.07)
      side.box(x,-1.89,.128,1.85,3.63,.46,wall)
      for(let r=0;r<9;r++)side.box(x,-3.39+r*.357,.352,1.92,.314,.125,wall)
      side.box(x,-.074,.076,2.14,.208,.91,cap)
      side.box(x,.54,-.062,1.96,1.1,.687,wall)
      side.box(x,1.15,-.062,2.11,.165,.821,cap)
    }
  }
}

// NHLE 1319913, 1888 single girder span. Plate depths, stiffener
// spacing and the iron guard between the end dies are inferred.
function girders(f,length){
  f.box(0,-.172,0,length,.046,width,edge)
  for(let i=-4;i<=4;i++){
    f.box(i*1.27,-.488,0,.086,.538,12,iron)
    f.box(i*1.27,-.756,0,.16,.041,12,edge)
  }
  for(let i=-4;i<=4;i++){
    const z=i*1.51
    f.box(0,-.658,z,length,.936,.104,iron)
    for(const y of [-.185,-1.13])f.box(0,y,z,length,.082,.317,edge)
  }
  for(const k of sides){
    f.box(k*(length/2-.56),-2.94,0,1.13,4.04,width+.36,wall)
    f.box(k*(length/2-.56),-1.25,0,1.32,.29,width+.51,cap)
    const side=face(f,0,k*6.04,k<0?pi:0)
    side.block(0,0,length,.33,false)
    // Catch the ends of the flags on the outer flange and seat each
    // railing standard on a foot plate above its web stiffener.
    side.box(0,-.046,-.056,length,.215,.45,edge)
    side.box(0,.086,-.056,length,.053,.47,iron)
    for(const y of [.19,.89,1.15])side.box(0,y,0,length,.078,.126,iron)
    for(let i=-35;i<=35;i++)side.box(i*.18,.64,0,.031,.99,.044,iron)
    for(let i=-5;i<=5;i++){
      const x=i*1.27
      side.box(x,-.658,.081,.096,.87,.15,edge)
      // Paired angles stitch the exposed web to each cross bearer.
      for(const sign of sides){
        side.box(x+sign*.074,-.658,.063,.074,.87,.025,edge)
        for(let j=0;j<6;j++)side.ball(x+sign*.077,-.287-.145*j,.079,.019,.019,.013,iron)
      }
      if(Math.abs(i)===5){
        side.box(x,.46,0,.8,1.52,.7,wall)
        side.box(x,1.25,0,.94,.147,.83,cap)
        side.obstacle(x,0,.94,.83)
      }else{
        side.box(x,.13,0,.212,.052,.205,edge)
        for(const sign of sides)side.cyl(x+sign*.076,.162,0,.017,.017,.021,iron,6)
        side.box(x,.604,0,.092,1.2,.098,edge)
        side.ball(x,1.23,0,.081,.081,.081,iron)
      }
    }
  }
}

function span(id,start,end,draw){
  const f=datum(axis(start),start,axis(end),end),length=(end-start)*scale
  const model=building(face(f,0,width/2),{id:'folly-bridge/'+id,width:length,depth:width,
    base:-4.65,eaves:1.32,wall,period:1907,source:'NHLE 1319913, POX0070097, OS Grandpont 25-inch',
    inferred:'Span divisions, soffit levels and ironwork section'})
  for(const k of sides){
    const elevation=model.elevation(k>0?'west':'east',face(f,0,k*width/2,k>0?0:pi))
    elevation.part('parapet',{x:0,y:.57,width:length,height:1.14})
  }
  draw(f,length)
}

function roadway(){
  const road=datum(axis(deckStart),deckStart,axis(deckEnd),deckEnd)
  const length=(deckEnd-deckStart)*scale,mid=(deckStart+deckEnd)/2
  // A level seat under the island road closes the gap from each
  // abutment to the cart ramp. Recess the face behind the parapets.
  road.box((972-mid)*scale,-2.35,0,20*scale,4.38,12.04,wall)
  const edge=kerbLine+walkWidth,joints=[-length/2,length/2]
  const level=(x,z)=>roadBed(z),walk=(x,z)=>flagLevel(z)
  road.box(0,-.073,0,length,.174,edge*2,'#867665')
  // Solid wings continue past the two last arch dies to the openings
  // of the island ramps. Their unequal lengths follow the skew banks.
  for(const [side,start] of ramps){
    const a=(962-mid)*scale,b=(start-mid)*scale+.086*side*6
    const x=(a+b)/2,z=-side*6
    road.box(x,.45,z,b-a,1.16,.46,wall)
    road.box(x,1.102,z,b-a,.144,.584,cap)
    road.obstacle(x,z,b-a,.584)
  }
  bridgeSurface(road,{stations:joints,half:kerbLine,level})
  bridgePaving(road,{joints,kerb:kerbLine,edge:()=>edge,road:level,walk})
  for(const k of sides){
    const strip=walkWidth-.19
    layFlag(...world(...road.survey(0,k*(edge-strip/2))),road.yaw-angle,length,strip,k,
      aldatesLine,.09,.09+.012*walkWidth,true)
  }
}

export function follyBridge(){
  span('isis',922,962,masonry)
  span('backwater',982,996,girders)
  roadway()
  quays()
}

// OS Grandpont inset, landing, crane and island retaining lines.
// POX0204077 and POX0204078 show the low timber stage and mooring piles.
function quay(a,b,A,B,h,H){
  const f=datum(a,b,A,B),w=Math.hypot(A-a,B-b)
  const n=Math.ceil(w/1.65),step=w/n
  for(let i=0;i<n;i++){
    const x=(i+.5)*step-w/2,y=h+(H-h)*(i+.5)/n
    f.box(x,(y-5.3)/2,0,step+.008,y+5.18,.55,wall)
    f.box(x,y-.042,0,step-.007,.18,.68,cap,0,Math.atan2(H-h,w))
    if(i%4===1&&y< -1.4&&!(b===969&&B===969)){
      f.cyl(x,y+.164,0,.094,.134,.36,iron,10)
      f.cyl(x,y+.358,0,.149,.149,.063,iron,10)
    }
  }
}

function quays(){
  for(const [i,bank] of islandBanks.entries()){
    const points=bank.map(([a,b])=>new T.Vector2(a-430,970-b))
    const surface=new T.ExtrudeGeometry(new T.Shape(points),{depth:3,bevelEnabled:false})
    surface.translate(0,0,-3).rotateX(-pi/2)
    const pavement=new T.Mesh(surface,new T.MeshLambertMaterial({color:'#a49378'}))
    pavement.receiveShadow=true
    placed(datum(430,970,431,970),0,0,0,-1.51).add(pavement)
    const [k,start,end]=ramps[i]
    for(let j=0;j<bank.length;j++){
      const a=bank[j],b=bank[(j+1)%bank.length]
      if(Math.abs(a[0]-axis(a[1]))<11&&Math.abs(b[0]-axis(b[1]))<11)continue
      quay(...a,...b,-1.51,-1.51)
    }
    // The end retaining walls run east-west across the skew deck.
    const ramp=new T.BufferGeometry()
    const crown=flagLevel(kerbLine+walkWidth)
    const corners=[start,end].flatMap(b=>[axis(b)+k*rampEdge-430,crown,b-970,axis(b)+k*10.8-430,-1.51,b-970])
    ramp.setAttribute('position',new T.Float32BufferAttribute(corners,3))
    ramp.setIndex(k>0?[0,2,1,1,2,3]:[0,1,2,1,3,2])
    ramp.computeVertexNormals()
    const slope=new T.Mesh(ramp,pavement.material)
    slope.receiveShadow=true
    datum(430,970,431,970).add(slope)
    for(const b of [start,end])quay(axis(b)+k*rampEdge,b,axis(b)+k*10.8,b,crown-.048,-1.558)
  }
  quay(402,926,428,923,-1.33,-.19)
  quay(440,924,455,923,-.1,-1.51)
  quay(455,923,481,921,-1.51,-1.51)
  quay(481,921,490,911,-1.51,-1.51)
  const crane=datum(448,922,449,922)
  crane.cyl(0,1.02,0,.23,.36,4.4,iron,12)
  crane.cyl(0,-.47,0,.72,.84,.47,iron,12)
  crane.beam(0,.09,0,1.2,3.57,4.3,.172,oak)
  crane.beam(0,3.11,0,1.2,3.57,4.3,.048,iron)
  crane.cyl(1.2,1.4,4.3,.022,.022,4.34,iron,6)
  crane.block(0,0,1.47,1.47,false)
  const stage=datum(444,964,455,964)
  for(let i=0;i<13;i++)stage.box(0,-3.22,(i-6)*.194,11,.144,.185,oak)
  for(const k of sides){
    stage.box(0,-3.39,k*.94,11.12,.24,.18,oak)
    for(const x of [-5,0,5])stage.cyl(x,-3.82,k*1.28,.112,.146,2.51,oak,9)
  }
  for(let i=0;i<10;i++)stage.box(1,-3.1+i*.166,1.44+i*.38,2.48,.21,.4,cap)
}
