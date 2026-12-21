import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {facingDepth} from '../core/facade.js'
import {site} from '../core/site.js'
import {placed} from '../core/placement.js'
import {grid,world} from '../survey/southRoads.js'
import {gradeTerrain,heightAt} from '../landscape/terrain.js'
import {path,parcel,gravel} from '../landscape/cover.js'
import {broadleaf} from '../landscape/trees.js'
import {face,pitch,sides,pi,trim,iron,slate,brick} from '../architecture/range.js'
import {hip} from '../districts/north/woodstockCentre.js'
import {railwayTrack} from '../districts/north/thruppRail.js'
import {terminus,northernLines} from './north.js'

const {a,b,angle,head}=terminus,c=Math.cos(angle),s=Math.sin(angle)
const top=head+.86,clamp=t=>Math.min(1,Math.max(0,t))
const stone='#cbb48e',cream='#efe3c4',paint='#3a4d40',brown='#583b2b'
const road={a:-2506,b:-5528,angle:Math.atan2(77,86),top:2.66}
const co=Math.cos(road.angle),si=Math.sin(road.angle)

// A third railway on the west side of the Oxford & Birmingham tracks.
// Pair the branch openings with the existing spans at Thrupp, including
// the lane beneath the girders. Preserve the terrain under each deck.
const [,branch,main]=northernLines
const spans=[[-8975,4],[-9362,5],[-9445,16],[-9546,4],[-9667,4]]
function atSouthing(points,v){
  const i=points.findIndex(p=>p[1]<=v)
  const [x,z,y]=points[i-1],[X,Z,Y]=points[i],t=(v-z)/(Z-z)
  return [x+(X-x)*t,v,y+(Y-y)*t]
}

function gradeThruppBranch(){
  gradeTerrain(-2704,-9861,-2576,-8540,(X,Z,h)=>{
    const [u,v]=grid(X,Z)
    if(v> -8540||v< -9861)return h
    const [a,,head]=atSouthing(branch.points,v)
    const d=u-a
    if(d>3||d< -11)return h
    let t=clamp((11+d)/7)*clamp((3-d)/1.5)
    for(const [centre,half] of spans)t*=clamp((Math.abs(v-centre)-half-1)/4)
    return h+(head-.446-h)*t
  })
}

function girders([a,b,h],[A,B,H],width){
  const w=Math.hypot(A-a,B-b)
  const f=site(0,0,(a+A)/2,(b+B)/2,Math.atan2(B-b,A-a))
  const y=(h+H)/2-f.height,slope=Math.atan2(H-h,w)
  f.box(0,y-.64,0,w+.32,.54,width,iron,0,slope)
  for(const k of sides){
    const x=k*(w/2+1.24),z=k*(width/2-.08),level=y+x*Math.tan(slope)
    f.box(x,level-3.83,0,2.76,6.47,width+.26,brick)
    f.obstacle(x,0,2.76,width+.26)
    f.box(x,level-.91,0,2.95,.26,width+.47,stone)
    f.box(0,y-.38,z,w+.29,1.27,.145,paint,0,slope)
    for(const dy of [-1.02,.25])f.box(0,y+dy,z,w+.56,.086,.31,iron,0,slope)
    for(let x=-w/2;x<=w/2;x+=2)f.box(x,y+.08+x*Math.tan(slope),z,.08,2.26,.188,iron)
    for(const dy of [.73,1.23])f.box(0,y+dy,z,w+.17,.072,.072,iron,0,slope)
  }
}

function branchBridges(){
  for(const [v,r] of spans)
    girders(atSouthing(branch.points,v+r),atSouthing(branch.points,v-r),4.14)
  for(const line of [branch,main])for(const [i,j] of line.decks){
    if(line.points[i][1]> -10000)continue
    girders(line.points[i],line.points[j],line===branch?4.18:8.47)
  }
}

// The station's transverse block opens from Oxford Road straight onto
// the platform. Keep a continuous level through the booking hall.
export function northDeck(u,v){
  if(Math.abs(u-road.a)<66&&Math.abs(v-road.b)<66){
    const dx=u-road.a,dz=v-road.b
    const r=Math.abs(dx*co+dz*si)
    if(r<30&&Math.abs(dz*co-dx*si)<4.72)
      return Math.max(road.top,heightAt(...world(u,v)))
  }
  if(u<a-24||u>a+133||v<b-100||v>b+31)return null
  const x=(u-a)*c+(v-b)*s,z=(v-b)*c-(u-a)*s
  if(x>=-17&&x<0&&z>=-9&&z<=10.9)return top
  if(z>=1.72&&z<=5.69&&x>=0&&x<154)return top-1.22*clamp((x-146)/8)
  return null
}

export function gradeNorthStations(){
  gradeTerrain(a-43,b-186,a+230,b+46,(X,Z,h)=>{
    const [u,v]=grid(X,Z),x=(u-a)*c+(v-b)*s,z=(v-b)*c-(u-a)*s
    const d=Math.max(-24-x,x-218,z-10,-z-22)
    const weight=clamp(1-d/9)
    const rise=clamp(Math.max((-x-3)/5,(z-3)/3)*clamp((153-x)/9))
    const y=head-.36+(top-head+.31)*rise
    return h+(y-h)*weight
  })

  // Oxford–Woodstock turnpike. The low railway is in a skew cutting.
  // Keep the railway clear beneath the deck and grade the road itself
  // up to its abutments over the 4 m terrain samples.
  gradeTerrain(-2586,-5608,-2426,-5448,(X,Z,h)=>{
    const [u,v]=grid(X,Z),dx=u-road.a,dz=v-road.b
    const x=Math.abs(dx*co+dz*si),z=Math.abs(dz*co-dx*si)
    const weight=clamp((16-z)/9)*clamp((92-x)/36)*clamp((Math.abs(dx+.023*dz)-6)/6)
    const y=road.top-.06-Math.max(0,x-30)*.084
    return h+weight*(y-h)
  })
  gradeThruppBranch()
}

function turnpike(){
  const f=site(0,0,road.a,road.b,road.angle),y=road.top-f.height
  f.box(0,y-.13,0,60,.26,9.4,'#9c8c73')
  f.box(0,y-.41,0,31,.38,9.42,iron)
  for(const k of sides){
    f.box(16*k,y-3.48,0,3.1,6.49,9.4,brick)
    f.box(16*k,y-.66,0,3.41,.29,9.58,trim)
    f.box(0,y+.21,k*4.51,42,1.54,.42,brick)
    f.box(0,y+1.04,k*4.51,42,.15,.54,trim)
    f.obstacle(0,k*4.51,42,.44)
    for(const j of sides)f.box(j*20.67,y+.51,k*4.51,.67,1.36,.65,stone)
  }
}

function stopBlock(f,x,z){
  for(const k of sides)f.beam(x+.13,0,z+.75*k,x,1.07,z+.75*k,.19,iron)
  f.box(x,1.03,z,.27,.38,2.45,'#8d3829')
  for(const k of sides)f.box(x+.148,1.03,z+k*.84,.064,.28,.42,cream)
  f.obstacle(x,z,.34,2.4)
}

// Blenheim & Woodstock c.1912. OS 25-inch SP446167, station opposite
// the County Police Station. EA 1 m DSM/DTM through the retained L-plan
// gives a ridge at 4.34 m. Compare Wikimedia Commons, Blenheim and
// Woodstock Station (2009), last train 27 Feb 1954 and Geograph 1833388
// looking SW in 1961. Reconstruct the booking entrance before its garage
// conversion. Canopy ironwork, planting and colours are interpretive.
function stationBuilding(p,id,width,depth,eaves,rise,base,tint=stone){
  return building(p,{id:'woodstock/station-'+id,period:1912,width,depth,eaves,base,
    source:'OS 25-inch SP446167, EA 1 m DSM, Geograph 1833388',
    inferred:'Joinery, canopy details and goods yard elevations',
    wall:material(tint===brick?'brick':'ashlar',tint),
    roof:{kind:tint===brick?'pitched':'hipped',rise,cover:material('slate',slate)}})
}

function stationLight(p,x,y,width,height,lights,rows,tint=cream){
  p.opening({id:'light-'+x,kind:'fixed',x,y,width,height,lights,rows,trim:material('paint',tint)})
}

function office(f){
  const h=3.31
  function wall(p,id,w,d,r,returnWall=false){
    const m=stationBuilding(p,id,w,d,h,r,-1.03)
    const cut=returnWall?facingDepth:0
    p.box(cut/2,1.14,-d/2,w-cut,4.34,d-2*facingDepth,stone)
    p.block(0,-d/2,w,d)
    p.box(0,h-.22,-d/2,w+.19,.22,d+.18,trim)
    p.box(0,h-.035,-d/2,w+.34,.127,d+.31,stone)
    const front=m.elevation('front',p,{skin:true})
    const back=m.elevation('rear',face(p,0,-d,pi),{skin:true})
    for(const side of [front,back])side.course({y:.19,z:.02,height:.38,depth:.09,material:'#b49e7f'})
    for(const k of sides)p.box(k*(w/2+.02),.19,-d/2,.09,.38,d+.13,'#b49e7f')
    const end=returnWall&&m.elevation('end',face(p,-w/2,-d/2,-pi/2),{skin:true,width:d})
    return {front,back,end}
  }
  function door(p,x){
    p.door({id:'door-'+x,x,width:1.27,height:2.38,sill:0,kind:'glazed',paint:brown,trim})
  }
  // The cross range faces the street. Leave a clear passage between
  // the street doors so an arriving passenger can walk out into town.
  const hall=face(f,-11.96,.4,-pi/2)
  for(const [x,w] of [[-4.88,9.42],[6.58,6.02]]){
    const {front:p,back:inner}=wall(face(hall,x,0),x<0?'hall-north':'hall-south',w,6.1,1.09)
    stationLight(p,-1.39,1.85,1.14,1.55,2,3)
    door(p,1.33)
    stationLight(inner,-1.41,1.77,1.01,1.58,2,2)
    door(inner,1.25)
  }
  hall.box(1.7,2.97,-3.05,3.74,.68,6.1,stone)
  hall.box(1.7,-.085,-3.05,3.74,.17,6.1,'#a29074')
  hall.sign('BLENHEIM  &  WOODSTOCK',1.7,3.02,.09,5.28,.51,paint,cream)
  for(const k of sides){
    hall.box(1.7+1.83*k,1.34,.025,.25,2.69,.46,trim)
    hall.box(1.7+1.83*k,2.56,.025,.43,.23,.57,trim)
  }
  // POX0105144, looking towards the National School. The deep
  // street canopy continues past the booking passage. Braces inferred.
  hall.box(.38,3.39,1.21,16.78,.14,2.58,slate,0,0,.097)
  for(const y of [3.18,3.34])hall.box(.38,y,2.47,16.87,.11,.14,cream)
  for(const x of [-7.67,-2.38,4.13,8.42]){
    hall.cyl(x,1.56,2.27,.068,.091,3.18,paint,8)
    hall.cyl(x,.26,2.27,.14,.16,.54,paint,8)
    hall.beam(x,2.42,2.27,x,3.35,.26,.089,paint)
    hall.obstacle(x,2.27,.32,.32)
  }
  hip(hall,19.2,6.1,h,1.09,slate)
  const {front:wing,back:outside,end}=wall(face(f,6.2,5.56,pi),'booking',24.11,5.36,1.02,true)
  hip(wing,24.11,5.36,h,1.02,slate)
  for(let i=-4;i<=4;i++){
    const x=i*2.59
    if(i===3||i===-2)door(wing,x)
    else stationLight(wing,x,1.82,1.13,1.52,2,2)
    stationLight(outside,x,1.82,1.06,1.44,2,2)
  }
  for(const [x,z] of [[-8.91,-6.4],[-8.91,4.43],[3.18,8.18],[12.7,8.18]]){
    f.box(x,4.46,z,.78,2.37,.69,stone)
    for(const y of [5.36,5.63])f.box(x,y,z,.98,.143,.91,trim)
  }
  for(const x of [-1.77,-.61,.61,1.77])stationLight(end,x,1.75,.79,1.51,1,2)
  wing.sign('BOOKING OFFICE',7.77,2.79,.12,3.95,.42,paint,cream)
  // Canopy over the platform. The fascia clears the vehicle roof even
  // on the track side of the valance.
  // The shaded strip on SP446167 is the platform roof. Trace its
  // plan separately from the post obstacles so the platform stays open.
  const roof=face(f,6.13,5.81)
  const canopy=building(roof,{id:'woodstock/station-platform-roof',period:1912,
    source:'OS 25 inch SP446167, platform beside booking office',
    inferred:'Ironwork and valance pattern',width:24.21,depth:5.2,base:3.09,eaves:3.45,
    wall:material('iron',paint),roof:{kind:'mono',rise:.48,cover:material('slate',slate)}})
  canopy.elevation('platform',face(roof,0,-5.2,pi)).part('columns',{kind:'frame',count:5,height:3.34})
  roof.footprint(0,-2.6,24.21,5.2)
  roof.box(0,3.69,-2.6,24.21,.15,5.2,slate,0,0,-.093)
  roof.box(0,3.33,-5.17,24.28,.37,.13,cream)
  roof.box(0,3.58,-5.17,24.33,.12,.21,brown)
  for(let i=0;i<80;i++)roof.box(-11.9+i*.302,3.09,-5.17,.251,.15,.12,cream)
  for(const x of [-11.23,-5.51,.21,5.93,11.65]){
    roof.cyl(x,1.67,-1.02,.071,.105,3.34,paint,8)
    roof.cyl(x,.32,-1.02,.134,.15,.64,paint,8)
    roof.obstacle(x,-1.02,.3,.3)
    roof.beam(x,2.38,-1.02,x,3.47,-4.79,.106,paint)
    roof.beam(x,3.52,-4.96,x,3.82,-.33,.122,paint)
  }
}

function platform(f){
  f.box(70,.1,3.7,152,1.32,3.96,'#8a6951')
  f.box(70,.804,3.7,152,.112,3.96,'#a19884')
  f.box(-2.96,.1,-3.66,5.92,1.32,10.76,brick)
  f.box(-2.96,.8,-3.66,5.92,.12,10.76,'#a19884')
  f.box(150,.15,3.7,8.14,.19,3.95,'#a19884',0,-.151)
  for(let i=-6;i<146;i+=2)f.box(i+1,.806,1.98,1.989,.154,.56,trim)
  stopBlock(f,.46,0)
  for(const x of [31,117]){
    for(const k of sides)f.box(x+k*2.52,2.23,5.03,.13,2.74,.14,paint)
    f.box(x,3.27,5.04,5.45,1.11,.17,cream)
    const front=face(f,x,5.04,pi)
    front.sign('BLENHEIM',0,3.51,.109,5.27,.5,paint,cream)
    front.sign('&  WOODSTOCK',0,3.01,.109,5.27,.5,paint,cream)
    f.obstacle(x,5.03,5.46,.16)
  }
  for(const x of [25,56,88,128]){
    f.cyl(x,2.72,5,.062,.091,3.8,paint,8)
    f.cyl(x,4.67,5,.29,.17,.53,'#ffe8bc',4)
    f.cyl(x,5.04,5,.035,.37,.24,iron,4)
    f.box(x,4.18,5,.98,.064,.073,paint)
    f.obstacle(x,5,.21,.21)
  }
  for(const x of [43,76,100]){
    f.box(x,1.31,4.86,3.66,.11,.53,brown)
    f.box(x,1.65,5.05,3.66,.41,.11,brown)
    for(const k of sides)f.box(x+k*1.33,1.13,4.86,.144,.51,.53,iron)
    f.obstacle(x,4.86,3.69,.56)
  }
  // Hensington House garden wall, clipped shrubs and the platform bed.
  f.box(81,1.43,7.66,125,2.76,.42,stone)
  f.box(81,2.85,7.66,125,.174,.58,trim)
  f.obstacle(81,7.66,125,.42)
  f.box(81,.94,6.14,125,.19,1.22,'#6d543d')
  for(let x=20;x<144;x+=3){
    if(x<53||x>108)f.ball(x,1.74,6.85,1.47,1.47+.18*Math.sin(x),1.02,x%2?'#474f32':'#4b5839')
    f.ball(x,1.17,6.5,1.64,.43,.78,x%2?'#65733a':'#536339')
    for(const j of sides)f.ball(x+j*.46,1.34,5.88,.34,.15,.24,x%2?'#e0ce95':'#b27165')
  }
}

function goodsYard(f,point,wagon){
  function siding(points){
    railwayTrack(points.map(([x,z])=>[...point(x,z),head-.224]),false)
    stopBlock(f,...points.at(-1))
  }
  siding([[190,0],[152,-4.57],[8,-4.57]])
  siding([[126,-4.57],[96,-8.86],[55,-10.03],[21,-13.94]])
  siding([[201,0],[167,-5.62],[113,-9.64]])
  // Open wagons on the two sidings. Loads and positions conjectural.
  wagon(placed(f,27,-4.57,0,-.256),1)
  wagon(placed(f,33.81,-4.57,0,-.256),2)
  wagon(placed(f,40,-11.75,-.114,-.256),3)
}

function goodsBuildings(f){
  // OS SP446167. The goods lettering sits west of the actual footprint.
  // Keep the loading face clear of the siding and its eastern stop.
  const shed=face(f,104.45,-10.75)
  const store=stationBuilding(shed,'goods',12.42,10.05,5.32,2.22,-.56,brick)
  shed.box(0,2.38,-5.025,12.42,5.88,10.05-2*facingDepth,brick)
  shed.block(0,-5.025,12.42,10.05)
  pitch(shed,0,5.32,-5.025,12.42,10.05,2.22,slate,brick)
  for(const k of sides){
    const p=store.elevation(k<0?'yard':'front',face(shed,0,k<0?-10.05:0,k<0?pi:0),{skin:true})
    p.part('loading-doors',{kind:'entrance',x:0,y:2.54,width:5.71,height:3.61})
    p.box(0,2.54,.084,5.71,3.61,.17,brown)
    p.box(0,4.49,.183,6.32,.19,.31,trim)
    for(const j of sides){
      p.box(j*2.88,2.53,.194,.17,3.92,.28,trim)
      p.beam(j*2.65,.91,.214,j*.16,4.2,.214,.105,cream)
      stationLight(p,j*4.66,3.21,1.48,1.61,3,3)
    }
  }
  // Short eastern projection on the same sheet. Office use inferred.
  const annex=face(f,113.52,-14.5)
  const room=stationBuilding(annex,'goods-office',5.72,3.84,3.09,1.44,-.56,brick)
  annex.box(0,1.265,-1.92,5.72,3.65,3.84-2*facingDepth,brick)
  annex.block(0,-1.92,5.72,3.84)
  pitch(annex,0,3.09,-1.92,5.72,3.84,1.44,slate,brick)
  const entry=room.elevation('yard',face(annex,0,-3.84,pi),{skin:true})
  entry.door({id:'entry',x:-1.39,width:1.06,height:2.22,sill:0,paint:brown,trim})
  stationLight(entry,1.22,1.53,1.31,1.48,2,3)
  stationLight(room.elevation('front',annex,{skin:true}),0,1.56,2.16,1.49,3,3)

  const cabin=face(f,181,4.32,pi)
  cabin.box(0,1.13,-2.03,5.6,3.49,4.06,brick)
  const signal=stationBuilding(cabin,'signal-box',5.62,4.09,4.88,1.34,-.615,brick)
  const timber={base:2.805,top:4.915,wall:material('paint',cream),skin:true}
  cabin.box(0,3.86,-2.03-facingDepth/2,5.62-2*facingDepth,2.11,4.06-facingDepth,cream)
  cabin.block(0,-2.03,5.62,4.09)
  stationLight(signal.elevation('front',cabin,timber),0,3.91,4.91,1.53,8,2,paint)
  for(const k of sides){
    const end=signal.elevation(k<0?'left':'right',face(cabin,k*2.81,-2.03,k*pi/2),{...timber,width:4.06})
    stationLight(end,0,3.91,3.51,1.53,6,2,paint)
  }
  pitch(cabin,0,4.88,-2.03,5.6,4.06,1.34,slate,cream)

  // W.M. at the outer edge of the goods yard, opposite the headshunt.
  // Plank gates and loading-bank height inferred.
  const scales=face(f,161.27,-21.42)
  const scaleHouse=stationBuilding(scales,'weighbridge',3.98,3.42,2.64,1.14,-.425,brick)
  scales.box(0,1.11,-1.71-facingDepth/2,3.98,3.07,3.42-facingDepth,brick)
  scales.block(0,-1.71,3.98,3.42)
  stationLight(scaleHouse.elevation('front',scales,{skin:true}),0,1.67,2.63,1.1,3,2)
  pitch(scales,0,2.64,-1.71,3.98,3.42,1.14,slate,cream)
  scales.box(0,-.23,2.41,6.26,.31,2.47,iron)
  for(let x=-3;x<=3;x+=.4)scales.box(x,-.06,2.41,.021,.035,2.34,slate)
}

function cattlePens(f){
  const pens=face(f,145,-11.19,-.074)
  pens.box(0,.12,-4.48,21.62,1.22,8.97,brick)
  pens.box(0,.76,-4.48,21.76,.16,9.09,'#a4967c')
  pens.obstacle(0,-4.48,21.62,8.96)
  for(let i=-4;i<=4;i++){
    const x=i*2.61
    for(const z of [-8.68,-.28])pens.box(x,1.56,z,.19,1.59,.19,brown)
    if(i%2===0)for(const h of [1.14,1.61,2.13])pens.box(x,h,-4.48,.11,.14,8.47,brown)
  }
  for(const z of [-8.68,-.28]){
    for(const h of [1.14,1.61,2.13])pens.box(0,h,z,21.06,.14,.12,brown)
    for(let i=-4;i<4;i++)pens.beam(i*2.61,1.05,z,(i+1)*2.61,2.19,z,.106,brown)
  }
}

export function woodstockStation(){
  const p=site(0,0,a,b,angle)
  office(placed(p,0,0,0,top-p.height))
  goodsBuildings(placed(p,0,0,0,head-p.height))
}

export function northStations(g,wagon){
  const p=site(0,0,a,b,angle),f=placed(p,0,0,0,head-p.height)
  parcel([p.point(-21,-19),p.point(160,-32),p.point(209,10),p.point(-18,10)],gravel)
  path([p.point(-11,2.3),p.point(-38,2.3)],6.5)
  office(placed(p,0,0,0,top-p.height))
  platform(f)
  goodsYard(f,p.point,wagon)
  goodsBuildings(f)
  cattlePens(f)
  // Hensington House garden and the workhouse boundary. OS tree marks
  // and the 1961 view across the platform. Species and heights estimated.
  for(const [x,z,h] of [[26,13,9],[34,12,12],[42,13,8],[55,24,12],[67,33,15],
    [74,27,10],[81,14,12],[92,15,11],[103,12,10],[102,23,13],[120,36,9],
    [142,38,11],[154,22,10],[174,17,8],[-5,-23,12],[13,-26,10],
    [33,-28,13],[48,-29,9],[62,-31,12],[78,-35,11],[141,-35,12],[161,-28,11]])
    broadleaf(g,...p.point(x,z),h)
  turnpike()
  branchBridges()
}
