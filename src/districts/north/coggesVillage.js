import {site} from '../../core/site.js'
import {face,pitch,sides,pi} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {tree} from '../../landscape/trees.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {boundary,rail,coggesMargins} from './coggesWalls.js'
import {coggesSchool} from './coggesSchool.js'
import {coggesChurch} from './coggesChurch.js'
import {coggesPriory} from './coggesPriory.js'
import {coggesLane} from './coggesLane.js'

const ash='#bdaf95',trim='#ddd0ae',stone='#b09f81',roof='#797465',oak='#624630'

function block(f,x,z,w,d,h){
  masonry(f,x,h/2-.88,z,w,h+1.76,d,ash)
  f.block(x,z,w,d)
  f.box(x,.218,z,w+.22,.534,d+.22,stone)
  f.box(x,.562,z,w+.314,.145,d+.314,trim)
}

function cross(f,x,h,z){
  f.box(x,h,z,.153,1.14,.149,trim)
  f.box(x,h+.176,z,.693,.139,.142,trim)
}

// Lychgate viewed from the churchyard, Geograph 310723.
// Leaves stand back to keep the passage open.
function lychgate(){
  const g=site(0,0,-14854.2,-3143,.237)
  for(const k of sides){
    block(g,k*1.34,0,.621,3.12,2.72)
    const gate=face(g,k*.955,-.73,k*pi/2)
    for(let i=0;i<9;i++)gate.box((i-4)*.104,.492,0,.098,.883,.079,oak)
    gate.box(0,.943,0,.967,.096,.09,oak)
    gate.box(0,1.35,0,.966,.085,.094,oak)
    for(const x of [-.427,0,.427])gate.box(x,1.13,0,.099,.43,.091,oak)
    for(const j of sides){
      const end=face(g,0,1.57*j,j>0?0:pi)
      end.beam(k*1.72,2.62,.041,0,4.49,.041,.182,trim)
      for(let i=0;i<7;i++){
        const x=t=>k*1.044*(1-t*t),y=t=>2.07+1.41*t
        end.beam(x(i/7),y(i/7),.084,x((i+1)/7),y((i+1)/7),.084,.213,trim)
      }
    }
  }
  pitch(face(g,0,0,pi/2),0,2.73,0,3.23,3.3,1.74,roof,ash)
}

export function coggesVillage(g){
  coggesPriory()
  coggesSchool()
  coggesChurch()
  lychgate()
  churchyard(g)
  coggesLane(g)
  coggesMargins(g)
}

function churchyard(g){
  parcel([[-14926,-3139],[-14912,-3136],[-14857,-3143],[-14854,-3129],
    [-14843,-3090],[-14879,-3081],[-14882,-3103],[-14923,-3096]],lawn)
  // Blair & Steane pp.85–86: one level lawn after removal of
  // the dividing wall in 1859–61. Leave the drive and gate open.
  boundary([[-14935,-3170],[-14930,-3171.93]],1.38)
  boundary([[-14925.8,-3173.47],[-14906,-3181],[-14853,-3173.9]],1.38)
  rail([[-14853,-3173.9],[-14852.35,-3173.78]],.81)
  rail([[-14848.87,-3173.2],[-14849.31,-3170.02]],.81)
  boundary([[-14936,-3166],[-14924,-3139],[-14923,-3096],[-14886,-3103],
    [-14870,-3107],[-14854,-3129]],1.17)
  boundary([[-14853.18,-3141.16],[-14854,-3129]],1.22)
  boundary([[-14855.72,-3142.42],[-14865,-3143.27],[-14881,-3145],[-14899,-3171],[-14899,-3176]],1.22)
  boundary([[-14854,-3129],[-14842,-3090],[-14753,-3116]],1.81)
  path([[-14853.56,-3145.64],[-14854.2,-3143],[-14854.7,-3140.93]],1.56,gravel)
  boundary([[-14887,-3102],[-14884,-3080],[-14842,-3090]],.92)
  // Early C19 Trendell tomb, NHLE Cogges 8/96, SP36109 09619.
  const tomb=site(0,0,-14891,-3119,-.325)
  tomb.box(0,.081,0,2.41,.39,1.31,stone)
  tomb.box(0,.613,0,2.03,.786,.992,ash)
  for(const h of [.31,.936,1.063])tomb.box(0,h,0,2.27,.134,1.17,trim)
  tomb.obstacle(0,0,2.27,1.17)
  for(const [a,b,count] of [[-14917,-3117,4],[-14916,-3112,6],[-14916,-3106,6],
    [-14883,-3114,7],[-14885,-3109,7],[-14879,-3094,7],[-14877,-3089,6]]){
    for(let i=0;i<count;i++){
      const f=site(0,0,a+i*3.06,b-i*.86,-.33)
      const h=.84+.091*(i%4)
      f.box(0,h/2-.14,0,.182,h+.28,.661,ash)
      f.box(0,.061,0,.389,.213,.892,stone)
      if(i%3)f.cyl(0,h,0,.33,.33,.184,ash,12,pi/2)
      else cross(f,0,h+.238,0)
      f.obstacle(0,0,.232,.68)
    }
  }
  path([[-14854.7,-3140.93],[-14862,-3135],[-14867,-3121],[-14870,-3108],[-14868,-3097]],1.23)
  path([[-14858,-3139],[-14878,-3136],[-14878,-3124]],1.24)
  for(const p of [[-14928,-3169,14],[-14934,-3163,8],[-14922,-3134,7],[-14914,-3123,9],
    [-14907,-3104,7],[-14882,-3139,8],[-14872,-3140,7],[-14866,-3132,6],
    [-14869,-3110,8],[-14861,-3115,12],[-14856,-3126,10],[-14851,-3099,8],
    [-14870,-3170,11],[-14880,-3158,8],[-14899,-3174,7]])tree(g,...p)
}
