import {run,face,pitch,stack,sash,wall,opening,sides,pi,iron,cream,stone,pane,brick,slate} from '../../architecture/range.js'
import {bay} from '../central/cornmarketWest.js'
import {range} from './thomasFabric.js'
import {osneyNorthTerraces} from './osneyNorthTerraces.js'
import {osneyEastTerraces} from './osneyEastTerraces.js'
import {entrance} from '../../architecture/door.js'
import {tree} from '../../landscape/trees.js'

// Osney Town c.1911. Sally Stradling, No 1 North Street, Heritage Statement
// (2021), pp 6–11, plates 2–7 and figs 2–3 (OS XXXIII 1887, SW 1900).
// OS 25-inch Osney inset. Earth plan & obliques at -716,313 and -712,349.
// EA 1 m DSM−DTM: villa ridges 10–11 m, first five East Street roofs
// 9.2–9.5 m, falling to 7–8 m beyond. Colours and stack tops inferred.
const red='#9b4935',tile='#785148',pale='#ded4bd',green='#314a40'

function pointed(f,x,y,w,h){
  sash(f,x,y,w,h,2)
  const top=y+h/2
  f.gable(x,top,.057,.09,.49,w,pane,pi/2)
  for(const k of sides){
    f.box(x+k*(w/2+.08),y,.04,.16,h,.22,cream)
    f.beam(x+k*(w/2+.09),top,.13,x,top+.56,.13,.17,cream)
  }
}

function stoneBay(f,x){
  f.box(x,.96,.44,2.12,2.27,.91,red)
  f.block(x,.43,2.12,.86)
  bay(f,x,3.21,3.15,2.18,cream,pale,2,.89)
  for(const y of [4.51,4.93])f.box(x,y,.47,2.28,.13,1.05,cream)
  for(let i=-3;i<=3;i++)f.box(x+i*.32,4.72,.94,.12,.4,.15,cream)
}

// 1881 datestone. Keep the raised north entrance and west garden, before
// the modern club doorway, function hall and car park. The east oriel
// overlooks the road between the two gables, above a basement service door.
function villa(s){
  const f=run(-704.7,302.9,-715.95,303.9)
  const wing=(x,z,w,d,h,r)=>{
    const g=face(f,x,z)
    g.w=w
    range(g,d,h,r,red,tile,1)
  }
  wing(3.31,0,4.63,12.1,8.05,2.95)
  const front=face(f,-2.315,0)
  front.w=6.62
  range(front,5.9,7.99,2.73,red,tile)
  wing(-3.34,-5.9,4.57,7.58,7.28,2.07)
  wing(-3.34,-13.48,4.57,3.15,5.31,1.81)
  const east=face(f,-5.625,-6.74,-pi/2)
  const west=face(f,5.625,-6.05,pi/2)
  for(const [g,w] of [[f,f.w],[east,13.48],[west,12.1]]){
    for(const y of [1.53,5.04])g.box(0,y,.057,w,.16,.19,stone)
    for(const k of sides)for(let i=0;i<19;i++)
      g.box(k*(w/2-.11),.21+i*.41,.023,i%2?.27:.46,.373,.114,cream)
  }
  stoneBay(f,-3.32)
  stoneBay(f,3.32)
  stoneBay(west,3.54)
  for(const x of [-4.11,-2.55,0,2.55,4.11])pointed(f,x,6.39,.92,1.68)
  f.sign('1881',3.31,8.9,.11,1.04,.45,cream,iron)
  for(const k of sides){
    f.beam(3.31+k*2.37,8.04,.13,3.31,11.09,.13,.17,cream)
    f.box(k*.78,2.84,.15,.29,2.51,.38,cream)
    f.box(k*.78,4.02,.15,.45,.23,.52,stone)
    f.beam(k*.79,4.1,.19,0,4.99,.19,.26,cream)
  }
  entrance(f.box,0,.098,1.3,2.39,'#694035',stone,1.65)
  f.gable(0,4.08,.132,.09,.82,1.43,pane,pi/2)
  for(let i=0;i<10;i++)f.box(0,1.53-i*.165,.33+i*.29,1.89,.25,.36,stone)
  f.obstacle(0,1.64,1.89,3.1)
  for(const x of [-4.83,-1.26,3.93])sash(east,x,.88,.58,.84,2)
  entrance(east.box,1.45,.09,.89,1.48,'#693c2e',stone,.02)
  for(const x of [-4.9,.11,5.02]){
    pointed(east,x,6.19,.85,1.46)
    if(Math.abs(x)>1)pointed(east,x,3.15,.94,1.71)
  }
  east.box(0,3.21,.26,1.55,1.85,.59,cream)
  opening(face(east,0,.57),0,3.21,1.3,1.55,2)
  pitch(face(east,0,.24,pi/2),0,4.14,0,.88,1.68,.47,tile,red)
  for(const k of sides)east.beam(k*.54,1.99,0,k*.54,2.34,.5,.14,'#54392f')
  for(const x of [-3.8,-.5])pointed(west,x,3.18,.96,1.74)
  for(const x of [-3.8,2.73,4.28])pointed(west,x,6.41,.93,1.62)
  stack(f,-5.18,10.55,-2.97,2,brick)
  stack(f,3.34,10.88,-11.36,3,brick)
  // Garden and boundary follow the separate open parcel on the 1900 OS.
  wall(-728.4,300.4,-712,299.16,1.48,brick)
  wall(-709.9,298.99,-705.2,298.61,1.14,brick)
  wall(-705.2,298.61,-704.7,302.9,1.14,brick)
  wall(-703.25,319.35,-702.91,322.6,2.06,brick)
  wall(-702.75,323.77,-702.28,328.65,2.06,brick)
  wall(-728.4,300.4,-725.5,330.9,1.63,brick)
  wall(-725.5,330.9,-702.28,328.65,1.56,brick)
  for(const [x,z,h] of [[-724,305,6.3],[-722,318,7.2],[-716,325,5.6]])tree(s,x,z,h,1881)
}

export function osneyEast(s,row){
  villa(s)
  osneyNorthTerraces()
  manorHouse()
  osneyEastTerraces()
}

function manorHouse(){
  // Manor House, recessed classical entry and separate left door. Fig. 20.
  const m=run(-755.22,302.26,-766.46,303.27)
  m.block(0,-5.53,m.w,11.06)
  m.box(0,2.91,-5.53,m.w,7.83,11.06,pale)
  m.box(0,.11,-5.53,m.w+.16,.38,11.19,iron)
  m.box(0,6.77,-5.53,m.w+.22,.17,11.29,iron)
  m.cyl(0,7.79,-5.53,.13,8.12,2.06,slate,4,0,0,pi/4)
  for(const k of sides){
    entrance(m.box,k<0?-3.89:0,.091,1.09,2.72,green,cream,.11)
    m.box(k*1.59,1.52,.149,.3,3.27,.45,cream)
    for(const y of [1.97,5.13]){
      if(k>0||y>2)for(const j of sides)sash(m,k*3.86+j*.53,y,.79,1.86,2)
      const side=face(m,k*m.w/2,-5.53,k*pi/2)
      for(const x of [-4.36,.24,4.11])sash(side,x,y,1.18,1.85,2)
    }
    for(const z of [-2.27,-8.91])stack(m,k*4.94,7.91,z,3,brick)
    sash(m,k*.91,5.13,.96,1.86,2)
  }
  for(const k of sides)m.box(k*1.02,1.55,.154,.74,3.14,.37,pale)
  m.box(0,3.11,.22,3.94,.33,.64,cream)
  m.box(0,3.33,.23,4.26,.14,.78,slate)
  const wing=face(m,3.38,-11.06)
  wing.w=4.35
  range(wing,4.19,5.32,1.07,brick,slate,1)
  // Crossed area on OS at the garden end of the return. Keep the
  // covered way open at ground level. Roof treatment inferred.
  m.box(-2.23,3.16,-12.99,6.86,.36,3.86,brick)
  m.footprint(-2.23,-12.99,6.86,3.86)
  pitch(m,-2.23,3.34,-12.99,6.86,3.86,.82,slate,brick)
  for(const x of [-5.46,-2.23,.94]){
    m.box(x,1.21,-14.72,.33,3.71,.33,brick)
    m.obstacle(x,-14.72,.33,.33)
  }
}
