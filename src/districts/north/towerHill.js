import * as T from 'three'
import {site} from '../../core/site.js'
import {path} from '../../landscape/cover.js'
import {face,pitch,sides,pi,trim,iron,opening,door,stack} from '../central/highSouthStone.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {darkLane} from './darkLane.js'
import {burialGround} from './towerHillGrounds.js'

// Witney Burial Ground c.1910. OS XXXI.8, parcel 252. Witney Town
// Council, A Guide to Tower Hill Cemetery pp.1–2 for Wilkinson's 1856
// specifications (local limestone, Bath dressings and Stonesfield slate),
// bellcote and ground plan. EA 1 m DSM less DTM gives both ridges near
// 10 m and the lodge near 7.5 m. Retain the survey's door alignments.
const stone='#bcad90',roof='#77756d',oak='#514030',ash='#cdbd9f'

// Janet Gimber, Churches of Britain and Ireland, Witney, cemy_ang
// and cemy_ncon (2023). The recessed entrance is on the long side
// of Bartlett's chapel and in the narrow end of Long's. Keep a real
// opening under the mouldings. The inner joinery is conjectural.
function porch(f,w,d,h,rise,west){
  const r=west?.98:.86,spring=2.09,crown=1.23
  f.footprint(0,-d/2,w,d)
  const gable=face(f,0,-d/2,pi/2)
  pitch(gable,0,h,0,d+.21,w+.22,rise,roof,stone)
  door(face(f,0,-d),0,r*1.8,2.61,oak)
  const arch=new T.Shape()
  arch.moveTo(-w/2,spring)
  arch.lineTo(-r,spring)
  arch.quadraticCurveTo(-r,spring+crown*.57,0,spring+crown)
  arch.quadraticCurveTo(r,spring+crown*.57,r,spring)
  arch.lineTo(w/2,spring)
  arch.lineTo(w/2,h)
  arch.lineTo(-w/2,h)
  arch.closePath()
  const spandrel=new T.Mesh(new T.ExtrudeGeometry(arch,{depth:.35,bevelEnabled:false}),
    new T.MeshLambertMaterial({color:stone}))
  spandrel.position.z=-.35
  spandrel.castShadow=spandrel.receiveShadow=true
  f.add(spandrel)
  for(const k of sides){
    const x=k*(r+w/2)/2
    f.box(x,spring/2-.5,-.175,w/2-r,spring+1,.35,stone)
    f.obstacle(x,-.175,w/2-r,.35)
    f.box(k*(w/2-.17),h/2-.5,-(d+.35)/2,.34,h+1,d-.35,stone)
    f.obstacle(k*(w/2-.17),-(d+.35)/2,.34,d-.35)
    f.beam(k*(w/2+.13),h,.165,0,h+rise+.13,.165,.156,ash)
    for(let i=0;i<(west?4:2);i++){
      const a=r+i*.107,y=crown+i*.139,z=-.11+i*.076
      const edge=t=>[k*a*(1-t*t),spring+y*t*(1.14-.14*t),z]
      f.cyl(k*a,spring/2,z,.068,.075,spring,trim,8)
      for(let j=0;j<7;j++)f.beam(...edge(j/7),...edge((j+1)/7),.127,i%2?trim:ash)
    }
    f.box(k*(r+.155),spring,.046,.55,.117,.37,trim)
    if(west){
      const flank=face(f,k*w/2,-d/2,k*pi/2)
      for(let j=0;j<4;j++)lancet(flank,(j-1.5)*.443,1.28,.291,1.53,1,.32)
      flank.box(0,2.91,.108,2.13,.18,.26,ash)
    }
  }
  if(west){
    f.cyl(0,h+.89,.145,.43,.43,.17,trim,20,0,pi/2)
    for(let j=0;j<3;j++){
      const t=2*pi*j/3
      f.cyl(.154*Math.sin(t),h+.89+.154*Math.cos(t),.24,.192,.192,.03,ash,12,0,pi/2)
    }
  }
}

function bellcote(f,h){
  f.box(0,h-.34,0,1.53,2.86,1.07,stone)
  f.box(0,h+1.09,0,1.71,.19,1.27,ash)
  for(const k of sides){
    f.box(k*.52,h+1.96,0,.35,1.68,.73,stone)
    f.beam(k*.48,h+2.48,0,0,h+3.02,0,.42,stone)
    f.box(k*.53,h+2.23,0,.424,.13,.86,ash)
  }
  f.cyl(0,h+1.83,0,.13,.296,.54,'#5d543f',12)
  f.cyl(0,h+1.55,0,.31,.33,.103,'#4c4838',12)
  f.box(0,h+2.35,0,.071,.58,.082,iron)
  pitch(face(f,0,0,pi/2),0,h+2.78,0,.92,1.59,.96,roof,stone)
}

function chapel(f,w,d,h,rise,anglican){
  f.box(0,h/2-.6,0,w,h+1.2,d,stone)
  f.block(0,0,w,d)
  f.box(0,.09,0,w+.2,1.15,d+.21,stone)
  f.box(0,.68,0,w+.28,.138,d+.32,ash)
  pitch(f,0,h,0,w+.17,d+.26,rise,roof,stone)
  const bays=anglican?4:3
  for(const k of sides){
    const side=face(f,0,k*d/2,k>0?0:pi)
    const end=face(f,k*w/2,0,k*pi/2)
    for(let i=0;i<=bays;i++){
      const x=(w-.65)*(i/bays-.5)
      if(anglican&&k===1&&i===2)continue
      side.box(x,.56,.319,.54,1.97,.74,stone)
      side.box(x,1.59,.318,.61,.14,.81,ash,0,0,.42)
      side.box(x,2.57,.17,.51,2.01,.46,stone)
      side.box(x,3.64,.18,.59,.15,.61,ash,0,0,.54)
      side.obstacle(x,.22,.55,.56)
      if(i===bays||anglican&&k===1&&(i===1||i===2))continue
      lancet(side,x+(w-.65)/(bays*2),1.52,.71,2.69,1,.64)
    }
    if(anglican||k<0){
      for(const j of [-1,0,1])lancet(end,j*1.27,1.67,.863,j?3.66:4.48,1,.73)
    }
    for(const j of sides){
      end.beam(j*(d/2+.11),h+.06,.117,0,h+rise+.144,.117,.179,ash)
      if(anglican){
        end.box(j*(d/2-.32),1.14,.22,.55,3.51,.54,stone)
        end.box(j*(d/2-.32),2.98,.22,.61,.18,.67,ash,0,0,.51)
      }
    }
  }
  if(anglican){
    bellcote(face(f,-w/2+.27,0,-pi/2),h+rise)
    porch(face(f,.13,d/2+2.58),3.37,2.58,3.51,2.45,false)
    path([f.point(.13,d/2),f.point(.13,d/2+4.76)],1.79)
  }else{
    porch(face(f,w/2+3.27,0,pi/2),4.08,3.27,3.67,2.86,true)
    path([f.point(w/2,0),f.point(w/2+5.86,0),[-16272.08,-3280.62]],2.14)
  }
}

// The lodge's east and west projections are unequal on the OS and
// the council plan. Casements, pots and small front gable inferred.
function keeper(){
  const lodge=site(0,0,-16228.43,-3257.53,-.081)
  lodge.box(0,1.78,0,5.49,5.64,9.84,stone)
  lodge.block(0,0,5.49,9.84)
  pitch(face(lodge,0,0,pi/2),0,4.6,0,10.21,5.94,2.97,roof,stone)
  stack(lodge,-1.79,7.02,-2.7,3,stone)
  for(const k of sides){
    const end=face(lodge,0,4.92*k,k===1?0:pi)
    opening(end,0,1.66,2.05,1.59,3,2)
    opening(end,0,4.71,1.23,1.46,2,1)
    end.box(0,5.58,.141,1.88,.132,.24,ash)
    for(const j of sides){
      end.beam(j*2.99,4.62,.215,0,7.69,.215,.167,ash)
      end.box(2.51*j,2.21,.06,.41,4.84,.13,ash)
    }
    const ext=k>0?2:3.51,d=k>0?4.39:5.95,x=k*(2.745+ext/2),z=k>0?.09:-.39
    const bay=face(lodge,k*(2.745+ext),z,k*pi/2)
    lodge.box(x,1.35,z,ext,4.76,d,stone)
    lodge.block(x,z,ext,d)
    pitch(lodge,x-k*.83,3.73,z,ext+2.13,d+.35,k>0?2.22:2.71,roof,stone)
    if(k>0){
      door(bay,0,1.07,2.28,oak)
      opening(bay,0,3.96,.86,1.04,2,1)
      path([lodge.point(4.75,z),[-16220,-3258],[-16212,-3260]],1.29)
    }else{
      opening(bay,-.84,1.74,1.57,1.62,3,2)
      opening(bay,0,4.39,1.17,1.31,2,1)
      door(bay,1.34,1.02,2.2,oak)
    }
    for(const j of sides){
      const cheek=face(lodge,x,z+j*d/2,j>0?0:pi)
      opening(cheek,0,1.61,k>0?.89:1.42,1.37,2,1)
    }
  }
}

export function towerHill(g){
  darkLane(g)
  chapel(site(0,0,-16275.54,-3215.59,-.612),12.37,5.98,5.21,4.77,true)
  chapel(site(0,0,-16284.64,-3283.48,.417),9.55,6.08,5.1,4.84,false)
  keeper()
  burialGround(g)
}
