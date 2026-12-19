import {site} from '../core/site.js'
import {placed} from '../core/placement.js'
import {grid,world} from '../survey/southRoads.js'
import {gradeTerrain,heightAt} from '../landscape/terrain.js'
import {path,parcel,gravel} from '../landscape/cover.js'
import {broadleaf} from '../landscape/trees.js'
import {face,opening,pitch,sides,pi,trim,iron,slate,brick} from '../districts/central/highSouthStone.js'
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
function office(f){
  const h=3.31
  function wall(p,w,d){
    p.box(0,1.14,-d/2,w,4.34,d,stone)
    p.block(0,-d/2,w,d)
    p.box(0,.19,-d/2,w+.13,.38,d+.13,'#b49e7f')
    p.box(0,h-.22,-d/2,w+.19,.22,d+.18,trim)
    p.box(0,h-.035,-d/2,w+.34,.127,d+.31,stone)
  }
  function door(p,x,w=1.27){
    p.box(x,1.19,.076,w,2.38,.134,brown)
    p.box(x,2.51,.128,w+.28,.19,.25,trim)
    for(const k of sides)p.box(x+k*(w+.1)/2,1.23,.133,.13,2.48,.19,trim)
    p.box(x,1.69,.164,w-.17,1.03,.052,'#344045')
    p.box(x,1.69,.207,.062,1.04,.061,cream)
    p.box(x,2.04,.207,w-.14,.061,.061,cream)
    p.ball(x+w*.35,1.03,.213,.071,.071,.061,'#bf9952')
  }
  // The cross range faces the street. Leave a clear passage between
  // the street doors so an arriving passenger can walk out into town.
  const hall=face(f,-11.96,.4,-pi/2)
  for(const [x,w] of [[-4.88,9.42],[6.58,6.02]]){
    const p=face(hall,x,0)
    wall(p,w,6.1)
    opening(p,-1.39,1.85,1.14,1.55,2,2,cream)
    door(p,1.33)
    const inner=face(p,0,-6.1,pi)
    opening(inner,-1.41,1.77,1.01,1.58,2,1,cream)
    door(inner,1.25)
  }
  hall.box(1.7,2.97,-3.05,3.74,.68,6.1,stone)
  hall.box(1.7,-.085,-3.05,3.74,.17,6.1,'#a29074')
  hall.sign('BLENHEIM  &  WOODSTOCK',1.7,3.02,.09,5.28,.51,paint,cream)
  for(const k of sides){
    hall.box(1.7+1.83*k,1.34,.025,.25,2.69,.46,trim)
    hall.box(1.7+1.83*k,2.56,.025,.43,.23,.57,trim)
  }
  hip(hall,19.2,6.1,h,1.09,slate)
  const wing=face(f,6.2,5.56,pi)
  wall(wing,24.11,5.36)
  hip(wing,24.11,5.36,h,1.02,slate)
  const outside=face(wing,0,-5.36,pi)
  for(let i=-4;i<=4;i++){
    const x=i*2.59
    if(i===3||i===-2)door(wing,x)
    else opening(wing,x,1.82,1.13,1.52,2,1,cream)
    opening(outside,x,1.82,1.06,1.44,2,1,cream)
  }
  for(const [x,z] of [[-8.91,-6.4],[-8.91,4.43],[3.18,8.18],[12.7,8.18]]){
    f.box(x,4.46,z,.78,2.37,.69,stone)
    for(const y of [5.36,5.63])f.box(x,y,z,.98,.143,.91,trim)
  }
  const end=face(f,18.28,8.24,pi/2)
  for(const x of [-1.77,-.61,.61,1.77])opening(end,x,1.75,.79,1.51,1,1,cream)
  wing.sign('BOOKING OFFICE',-.97,2.79,.12,3.95,.42,paint,cream)
  // Canopy over the platform. The fascia clears the vehicle roof even
  // on the track side of the valance.
  f.box(6.13,3.69,3.21,24.21,.15,5.2,slate,0,0,-.093)
  f.box(6.13,3.33,.64,24.28,.37,.13,cream)
  f.box(6.13,3.58,.64,24.33,.12,.21,brown)
  for(let i=0;i<80;i++)f.box(-5.77+i*.302,3.09,.64,.251,.15,.12,cream)
  for(const x of [-5.1,.62,6.34,12.06,17.78]){
    f.cyl(x,1.67,4.79,.071,.105,3.34,paint,8)
    f.cyl(x,.32,4.79,.134,.15,.64,paint,8)
    f.beam(x,2.38,4.79,x,3.47,1.02,.106,paint)
    f.beam(x,3.52,.85,x,3.82,5.48,.122,paint)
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
  const shed=face(f,87,-11.52)
  shed.box(0,2.38,-5.48,16.12,5.88,10.97,brick)
  shed.block(0,-5.48,16.12,10.97)
  pitch(shed,0,5.32,-5.48,16.12,10.97,2.22,slate,brick)
  for(const k of sides){
    const p=face(shed,0,k<0?-10.97:0,k<0?pi:0)
    p.box(0,2.54,.084,5.71,3.61,.17,brown)
    p.box(0,4.49,.183,6.32,.19,.31,trim)
    for(const j of sides){
      p.box(j*2.88,2.53,.194,.17,3.92,.28,trim)
      p.beam(j*2.65,.91,.214,j*.16,4.2,.214,.105,cream)
      opening(p,j*5.4,3.21,1.48,1.61,3,2,cream)
    }
  }
  const cabin=face(f,161,5.9,pi)
  cabin.box(0,1.13,-2.03,5.6,3.49,4.06,brick)
  cabin.box(0,3.86,-2.03,5.61,2.11,4.09,cream)
  cabin.block(0,-2.03,5.62,4.09)
  opening(cabin,0,3.91,4.91,1.53,8,1,paint)
  for(const k of sides)opening(face(cabin,k*2.81,-2.03,k*pi/2),0,3.91,3.51,1.53,6,1,paint)
  pitch(cabin,0,4.88,-2.03,5.6,4.06,1.34,slate,cream)

  // OS SP446167. Weighbridge and cattle pens between the goods shed
  // and the headshunt. Plank gates and loading-bank height inferred.
  const scales=face(f,112,-17.96)
  scales.box(0,1.11,-1.71,3.98,3.07,3.42,brick)
  scales.block(0,-1.71,3.98,3.42)
  opening(scales,0,1.67,2.63,1.1,3,1,cream)
  pitch(scales,0,2.64,-1.71,3.98,3.42,1.14,slate,cream)
  scales.box(0,-.23,2.41,6.26,.31,2.47,iron)
  for(let x=-3;x<=3;x+=.4)scales.box(x,-.06,2.41,.021,.035,2.34,slate)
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

export function northStations(g,wagon){
  const p=site(0,0,a,b,angle),f=placed(p,0,0,0,head-p.height)
  parcel([p.point(-21,-19),p.point(160,-32),p.point(209,10),p.point(-18,10)],gravel)
  path([p.point(-11,2.3),p.point(-38,2.3)],6.5)
  office(placed(p,0,0,0,top-p.height))
  platform(f)
  goodsYard(f,p.point,wagon)
  // Hensington House garden and the workhouse boundary. OS tree marks
  // and the 1961 view across the platform. Species and heights estimated.
  for(const [x,z,h] of [[26,13,9],[34,12,12],[42,13,8],[55,24,12],[67,33,15],
    [74,27,10],[81,14,12],[92,15,11],[103,12,10],[112,16,13],[129,22,9],
    [139,27,11],[154,22,10],[174,17,8],[-5,-23,12],[13,-26,10],
    [33,-28,13],[48,-29,9],[62,-31,12],[78,-35,11],[141,-35,12],[161,-28,11]])
    broadleaf(g,...p.point(x,z),h)
  turnpike()
  branchBridges()
}
