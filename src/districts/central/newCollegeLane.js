import {school} from './newCollegeSchool.js'
import {gardenWall,gatePier} from '../west/newRoadEdges.js'
import {material} from '../../architecture/materials.js'
import {gate as ironGate} from '../../architecture/craft/wrought.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {carving} from '../../architecture/ornament/relief.js'
import {parcel,gravel,lawn,path} from '../../landscape/cover.js'
import {placed} from '../../core/placement.js'
import {lamp} from './pavement.js'
import {wardensBarn} from './newCollegeBarn.js'
import {world} from '../../survey/southRoads.js'
import {standard,shrub} from '../../landscape/trees.js'
import {run,face,brickHead,groundLevel,shell,pitch,sash,stack,door,
  iron,trim,brick,slate,cream,pi,sides} from '../../architecture/range.js'

// New College Lane, 1914. OS 25-inch north and city insets, EA 1 m DSM
// and Earth roof plans at 653,48 and 685,78. Retain the forecourts and
// the dogleg of the public passage between the school and the brick house.
// Rear openings, planting and the smaller yard divisions are inferred.
const soot='#96836a',render='#d9d4bf'
const drip=stockSection('savilian-drip',[
  [-.5,-.5],[.05,-.5],[.051,-.287],[.193,-.276],[.261,-.154],[.268,.037],
  [.374,.077],[.396,.268],[.457,.27],[.47,.219],[.5,.22],[.5,.39],[-.5,.5]
])(material('ashlar',trim))

function downpipe(f,x,h){
  fallPipe(f,x,h,groundLevel(f,x))
  f.box(x,h-.19,.129,.231,.171,.218,iron)
  f.box(x,h-.107,.128,.274,.043,.256,iron)
  f.box(x,h-.274,.128,.199,.037,.194,iron)
  for(const k of sides){
    f.box(x+k*.132,h-.19,.053,.057,.074,.067,iron)
    f.cyl(x+k*.138,h-.19,.092,.01,.012,.014,iron,8,0,pi/2)
  }
}
function rearLights(f,n,w,levels){
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    for(const y of levels){
      if(!j&&y===levels[0])door(f,x,1.08,2.35)
      else sash(f,x,y,1.02,1.42)
    }
  }
}

// POX0109651 and Street View June 2022 from the mouth of the
// passage. Narrow sash fronts. Entrance to No 5 on the return.
function passageHouses(){
  const plain=run(613.96,35.21,617.14,35.49)
  rearLights(shell(plain,8.28,9.12,2.09,cream),1,plain.w,[1.72,4.73,7.77])
  for(const y of [1.66,4.78,7.83])sash(plain,0,y,1.37,1.71)
  eavesGutter(plain,plain.w,9.047)
  downpipe(plain,-1.379,9.04)
  const {front,rear,right}=streetRange({
    id:'new-college/lane/5',from:[617.14,35.49],to:[620.17,35.75],period:1914,
    depth:11.76,eaves:9.53,wall:material('brick',brick),gableWall:material('rubble',soot),
    roof:{kind:'pitched',rise:2.12,cover:slate},gableEnds:[1],
    source:'OS north. POX0109651. Street View, June 2022, uKhs4H94_OITpjqInG3RVw.',
    inferred:'Alley and rear lights, side entrance and stacks.'})
  rear.door({id:'yard-door',x:0,width:1.08,height:2.25,sill:.1})
  for(const y of [5,8.03])rear.opening({id:'sash-'+y,x:0,y,width:1.02,height:1.42,kind:'sash'})
  for(const [i,y] of [1.85,5.01,8.22].entries()){
    front.opening({id:'sash-'+i,x:0,y,width:1.31,height:1.76,kind:'sash',lights:3,rows:4})
    brickHead(front,0,y+.88,1.31)
  }
  right.door({id:'door',x:2.59,width:1.05,height:2.17,sill:.107})
  for(const x of [-3.29,.51])for(const y of [1.7,4.92,8.07])
    right.opening({id:'sash-'+x+'-'+y,x,y,width:.84,height:1.41,kind:'sash',lights:2,rows:4})
  stack(front,-.77,11.26,-5.58,3,brick)
  eavesGutter(front,front.w,9.459)
  downpipe(front,-1.317,9.451)
  // The 1.28 m slot beside Hertford is behind the street line.
  // A boarded yard door here is inferred. Leave the public way east open.
  const entry=run(612.68,34.75,614.04,34.79)
  entry.box(0,1.2,-.134,entry.w,2.82,.268,soot)
  door(entry,0,.892,2.01)
  entry.obstacle(0,-.134,entry.w,.268)
  parcel([[612.68,35.22],[612.68,34.75],[614.04,34.79],[613.96,35.21]],gravel)
}

// Stone scrolls curve out from a narrow backplate to take the hood.
// Draw the return faces too. The lower eye is visible on the walk in.
function hood(f){
  f.box(0,2.94,.407,2.08,.182,.948,trim)
  f.box(0,3.059,.421,2.23,.142,1.052,drip)
  f.box(0,3.148,.424,2.24,.038,1.057,'#706f66')
  for(const k of sides){
    const x=k*.783
    f.box(x,2.51,.104,.196,.78,.211,trim)
    const g=carving(face(f,x-.096,0,pi/2),{colour:trim})
    g.slab([[-.11,2.19],[-.26,2.19],[-.312,2.41],[-.435,2.538],[-.761,2.602],
      [-.795,2.818],[-.764,2.875],[-.081,2.875]],0,.192,.013)
    for(const z of [0,.192])for(const [u,v,r] of [[-.667,2.718,.141],[-.238,2.285,.087]]){
      const coil=Array.from({length:39},(_,i)=>{
        const a=i*.226,b=r*(1-i/49)
        return [u+b*Math.sin(a),v+b*Math.cos(a),z]
      })
      g.tube(coil,.021)
      g.oval(u,v,z,.025,.026,.031)
    }
    f.box(x,2.839,.452,.243,.064,.814,drip)
  }
}

// HE 1369401, 1047197. Oxford History, Halley's Observatory, front view
// of Stable Hall and the c.1830 print. Follow the print for the little
// gabled roof over the observatory. Its date of flattening is uncertain.
function savilianHouses(g){
  const hall=run(629.91,30.02,638.1,30.84)
  const rear=shell(hall,7.26,9.18,2.68,render)
  rear.box(0,6.1,.24,hall.w,6.16,.5,render)
  rearLights(face(rear,0,.5),3,hall.w,[4.71,7.78])
  door(rear,2.72)
  for(const x of [-3.05,-1.02,1.02,3.05]){
    for(const y of [1.79,4.99,7.95]){
      if(y<2&&x===3.05)door(hall,x,1.25,2.71)
      else sash(hall,x,y,1.081,y>6?1.39:1.97)
    }
    hall.box(x,6.13,.13,1.42,.162,.42,drip)
    hall.box(x,5.982,.123,1.273,.139,.189,cream)
    for(const k of sides)hall.box(x+k*.617,5.918,.117,.051,.218,.203,cream)
  }
  eavesGutter(hall,hall.w,9.155)
  for(const x of [.04,3.91])downpipe(hall,x,9.19)
  stack(hall,-1.37,11.65,-3.41,4,brick)
  const obs=face(hall,2.26,-3.27)
  obs.box(0,11.61,-1.77,3.12,3.56,3.54,render)
  pitch(face(obs,0,-1.77,pi/2),0,13.39,0,3.54,3.12,1.41,slate,render)
  // Windowless above the roof (Heritage Walks III).
  for(const k of sides)obs.box(0,13.366,-1.77+k*1.762,3.214,.14,.252,drip)
  const eight=run(638.1,30.84,649.32,31.96)
  rearLights(shell(eight,8.44,9.94,2.31,brick),4,eight.w,[1.78,5.07,8.21])
  for(const y of [3.34,6.56,9.5])eight.box(0,y,.09,eight.w,.163,.24,drip)
  eight.box(0,10,.012,eight.w,.78,.363,brick)
  eight.box(0,10.44,.012,eight.w+.14,.118,.483,trim)
  for(let i=-2;i<=2;i++){
    const x=i*2.205
    for(const y of [1.88,5.05,8.09]){
      if(!i&&y<2)continue
      const h=y>7?1.51:1.93
      sash(eight,x,y,1.146,h)
      brickHead(eight,x,y+h/2,1.22,'#9a4b35')
      eight.box(x,y+h/2+.141,.129,.191,.36,.117,trim)
    }
  }
  door(eight,0,1.32,2.71)
  hood(eight)
  for(const d of sides){
    stack(eight,d*4.83,12.13,-4.26,4,brick)
    downpipe(eight,d*5.39,9.43)
  }
  const east=face(eight,eight.w/2,-4.22,pi/2)
  for(const x of [-2.69,1.09])for(const y of [1.9,5.02,8])sash(east,x,y,1.09,1.61)
  forecourts(g,hall,eight)
}

// POX0122901 for the mass above the garden wall. The two walks turn
// slightly to meet the actual door axes. Gate leaves, bed edges and
// tree species inferred. Keep both gate swings inside the gardens.
function forecourts(g,hall,eight){
  const a=[629.42,37.16],b=[635.27,37.77],c=[636.64,37.91]
  const d=[642.29,38.54],e=[643.79,38.71],f=[647.75,39.23]
  const lot=[a,f,[655.08,48.45],[656.08,26.32],[649.4,23.63],[649.32,31.96],[629.91,30.02]]
  parcel(lot,lawn)
  for(const pair of [[a,b],[c,d],[e,f]])gardenWall(pair,.505,{width:.346,rails:1.071})
  for(const [p,q,house,x] of [[b,c,hall,3.05],[d,e,eight,0]]){
    const s=run(...p,...q)
    for(const k of sides)gatePier(face(s,0,-.181),k*(s.w/2+.143),1.741,.34)
    const hinge=placed(s,0,-.166,0,groundLevel(s,0)+.087)
    ironGate(hinge,{width:s.w-.089,height:1.69,open:-pi/2})
    for(const k of sides)s.obstacle(k*(s.w/2-.046),-.166-s.w/4,.093,s.w/2)
    path([s.survey(0,.07),s.survey(0,-1.65),house.survey(x,1.31),house.survey(x,.18)],s.w-.095)
    house.box(x,.068,.219,1.517,.138,.441,drip)
  }
  gardenWall([[637.55,30.75],[636.86,37.82]],.378,{width:.268,rails:.96})
  gardenWall([f,[655.08,48.45]],2.41,{green:true})
  gardenWall([[650.1,23.54],[656.08,26.32],[654.84,48.22]],2.42)
  for(const [x,z,h] of [[632.57,34.13,5.89],[645.91,35.29,7.5],[651.3,36,6.12]])
    standard(g,...world(x,z),h,'maple',{spread:.73})
  for(const [x,z,h] of [[630.29,35.79,1.91],[631.39,35.95,1.55],[633.39,36.12,1.64],
    [634.26,36.48,1.32],[637.75,36.16,1.36],[639.13,36.08,1.05],[640.32,36.55,1.31],
    [645.38,37.12,1.1],[646.55,36.99,1.34],[649.18,39.59,2.81],[651.52,40.98,3.15]])
    shrub(g,...world(x,z),h)
}

export function newCollegeLane(g){
  // Set standards towards the kerb, clear of the door swings and
  // the narrow unkerbed bends. Precise stations inferred.
  for(const p of [[613.11,43.33],[634.82,44.45],[645.75,39.244]])lamp(p,.09)
  passageHouses()
  school()
  savilianHouses(g)
  wardensBarn(g)
}
