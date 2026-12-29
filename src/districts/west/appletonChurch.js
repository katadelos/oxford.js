import {site} from '../../core/site.js'
import {face,pitch,sides,pi,trim,slate,oak,iron,door,opening} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {lancet,crest} from '../../colleges/collegeGothic.js'
import {tree} from '../../landscape/trees.js'
import {parcel,path,lawn} from '../../landscape/cover.js'
import {boundary,shell,stone,buff,lime,tile} from '../east/oldHeadingtonFabric.js'

// OS 25-inch SP4401 and SP4202 c.1903. Align the long walls to the
// individual churchyards. Heights and sizes of stones are estimates.
// A pair of very different west ends a mile and a half apart.
function tower(g,w,h,pyramid){
  masonry(g,w/2,h/2-.6,0,w,h+1.2,w,stone)
  g.block(w/2,0,w,w)
  for(const y of [1.1,h*.41,h*.69])g.box(w/2,y,0,w+.29,.17,w+.29,buff)
  for(let j=0;j<4;j++){
    const f=face(face(g,w/2,0,j*pi/2),0,w/2)
    crest(f,w,h,4)
    const y=h-3.72
    if(pyramid)lancet(f,0,y,1.57,2.47,2,.76,true)
    else{
      f.box(0,y+1.05,.018,1.63,2.1,.09,iron)
      for(let k=0;k<10;k++)f.box(0,y+.07+k*.22,.091,1.63,.157,.13,oak,0,0,.32)
      for(const k of [-1,0,1])f.box(.824*k,y+1.05,.184,.156,2.11,.215,buff)
      for(const k of sides)f.box(0,y+1.05+k*1.13,.14,2.04,.18,.38,buff)
    }
    if(j===3){
      if(pyramid)door(f,0,1.62,2.48,oak)
      lancet(f,0,pyramid?3.64:1.7,1.82,3.48,pyramid?2:3,1.14)
    }
    if(j!==1)for(const k of sides){
      const x=k*(w/2-.37)
      for(let i=0;i<3;i++){
        const top=(i+1)*h*.281,d=.81-.204*i
        masonry(f,x,top-h*.14-.49,d/2,.69,h*.281+.98,d,stone)
        f.box(x,top,d/2,.77,.173,d+.12,buff,0,0,.31)
      }
      f.obstacle(x,.41,.7,.82)
    }
  }
  if(!pyramid)return
  g.cyl(w/2,h+1.6,0,.04,w*.66,3.37,slate,4,0,0,pi/4)
  g.cyl(w/2,h+3.68,0,.029,.054,1.06,iron,7)
  // The small louvred turret stands clear of the south parapet.
  const p=face(g,w*.77,w/2+.36)
  masonry(p,0,h*.5-.53,0,1.57,h+1.06,1.43,stone)
  p.obstacle(0,0,1.57,1.43)
  for(const y of [2.33,5.03,7.11,10.18])p.box(0,y,.713,.14,.779,.065,iron)
  p.box(0,h+.97,0,1.58,2.01,1.52,oak)
  for(let i=0;i<8;i++)p.box(0,h+.17+i*.215,0,1.76,.096,1.71,'#696158')
  p.cyl(0,h+2.69,0,.04,1.45,1.59,slate,4,0,0,pi/4)
}

function porch(f,w,wall){
  masonry(f,0,1.14,-1.49,w,3.88,2.98,wall)
  f.block(0,-1.49,w,2.98)
  pitch(face(f,0,-1.49,pi/2),0,3.08,0,3.13,w,1.58,tile,wall)
  for(const k of sides)f.beam(k*(w/2+.054),3.072,.179,0,4.756,.179,.166,trim)
  door(f,0,1.59,2.37,oak)
  for(const k of sides){
    f.box(k*.81,1.15,.166,.118,2.45,.18,oak)
    for(const y of [.46,1.72])f.box(k*.459,y,.176,.585,.081,.075,iron)
    for(let i=1;i<=4;i++)for(let j=0;j<6;j++)
      f.ball(k*i*.155,.31+j*.343,.169,.017,.017,.017,iron)
  }
}

// The OS delimits burial ground but does not locate individual graves.
// Sparse groups of uninscribed stones leave the porch approaches open.
function headstones(heading,stones){
  for(const [a,b,h] of stones){
    const f=site(0,0,a,b,heading)
    f.box(0,h/2-.14,0,.64,h+.28,.152,buff)
    f.cyl(0,h,0,.318,.318,.153,buff,16,0,pi/2)
    f.obstacle(0,0,.64,.16)
  }
}

// St Lawrence, NHLE 1048421, Taunt CC72/00810 catalogue description
// and St Laurence parish, church1.jpg. Keep both gables, the asymmetry
// of the porches and the pyramid behind the crenels. Tracery simplified.
export function stLawrence(s){
  const g=site(0,0,-6623.3,4958.4,-.239)
  const w=5.09
  tower(g,w,14.56,true)
  for(const k of sides){
    const width=k<0?5.79:6.54
    const shellFrame=face(g,15.57,k>0?width:0)
    shellFrame.w=20.96
    const back=shell(shellFrame,width,5.34,3.117,stone,k<0?slate:tile)
    const f=k>0?shellFrame:back
    if(k<0)for(const x of [-7.58,.75,7.8])opening(f,x,3.1,2.01,2.12,3)
    else{
      for(const x of [-8.09,.43])lancet(f,x,1.644,1.57,2.88,2,.971)
      door(f,3.08,1.13,2.21,oak)
      opening(f,6.62,2.89,1.72,2.09,2)
    }
    porch(face(f,-k*4.29,2.98),3.79,stone)
    if(k>0){
      const niche=face(f,-4.29,3.019)
      niche.box(0,3.54,0,.334,.64,.086,'#655949')
      for(const side of sides)niche.beam(side*.269,3.905,.119,0,4.179,.119,.115,trim)
      niche.box(0,3.197,.088,.59,.113,.174,trim)
    }
    const east=face(g,26.07,k*width/2,pi/2)
    if(k>0)lancet(east,0,1.67,2.39,3.66,3,1.1)
    else opening(east,0,3.04,2.19,2.31,3)
    for(const side of sides)east.beam(side*width/2,5.37,.144,0,8.54,.144,.154,buff)
  }
  parcel([[-6637,4953],[-6624,4941],[-6597,4938],[-6589,4964],[-6616,4970]],lawn)
  path([[-6622,4937],[-6622,4943],[-6618,4946],[-6614.6,4946.6]],1.6)
  boundary([[-6625,4941],[-6633,4953],[-6622,4972],[-6588,4962],[-6597,4936],[-6619,4939]],1.07)
  headstones(1.33,[[-6628,4958,.8],[-6627,4963,.98],[-6623,4965,.63],
    [-6619,4966,1.1],[-6601,4941,.94],[-6601,4943,.84],[-6596,4959,.96],
    [-6604,4963,.76],[-6608,4965,.89]])
  for(const [a,b,h] of [[-6631,4955,9],[-6618,4969,7.3],[-6593,4960,6.7],[-6599,4939,9.6]])tree(s,a,b,h)
}

// St Denys, NHLE 1048936. Narrower nave, rendered transepts and a
// rubble chancel. Square bell windows under a flat embattled crown.
export function stDenys(s){
  const g=site(0,0,-8908,3634.8,-.28)
  tower(g,5.92,15.8,false)
  const nave=face(g,14.95,3.85)
  nave.w=18.1
  const north=shell(nave,7.7,5.76,4.11,lime)
  for(const x of [1.14,6.13])lancet(north,x,1.72,1.64,3.01,2,1.1)
  lancet(nave,-6.49,1.84,1.51,2.88,2,1.03)
  porch(face(nave,-1.65,2.97),3.57,lime)
  for(const k of sides){
    const p=face(g,19.78,k*8.83,k===1?0:pi)
    masonry(p,0,2.21,-2.5,7.03,6.66,5,lime)
    p.block(0,-2.5,7.03,5)
    pitch(face(p,0,-3.03,pi/2),0,5.54,0,6.18,7.03,3.43,tile,lime)
    lancet(p,0,1.7,2.46,3.54,3,1.19)
    lancet(face(p,k*3.515,-2.03,k*pi/2),0,1.77,1.48,2.57,k>0?2:3,.81)
    lancet(face(p,-k*3.515,-2.59,-k*pi/2),0,1.84,.73,2.58,1,.72)
  }
  const choir=face(g,29.23,3.37)
  choir.w=10.46
  const back=shell(choir,6.74,5.06,3.48,stone)
  for(const x of [-3.64,-1.65,2.91])lancet(back,x,1.82,.68,2.58,1,.66)
  for(const x of [-3.68,-1.85])lancet(choir,x,1.82,.68,2.58,1,.66)
  door(choir,.23,1.16,2.39,oak)
  lancet(choir,3.07,1.76,1.53,2.65,2,.95)
  lancet(face(g,34.46,0,pi/2),0,1.83,2.67,3.87,3,1.51)
  parcel([[-8926,3592],[-8860,3574],[-8858,3645],[-8924,3658]],lawn)
  boundary([[-8916,3593],[-8863,3579],[-8859,3644],[-8920,3659]],.91)
  boundary([[-8926,3658],[-8929,3600],[-8921,3594]],.91)
  path([[-8916,3587],[-8918,3596],[-8912,3609],[-8917,3638],[-8924,3661]],1.44)
  path([[-8917,3638],[-8894,3638]],1.53)
  headstones(1.29,[[-8912,3621,.94],[-8908,3625,.84],[-8909,3611,.83],
    [-8904,3614,1.03],[-8901,3611,.74],[-8898,3614,.88],[-8894,3602,.67],
    [-8891,3604,.93],[-8889,3601,.79],[-8884,3595,.88],[-8882,3606,.97],
    [-8881,3614,1.12],[-8879,3615,1.16],[-8870,3627,.71],[-8868,3624,.89],
    [-8871,3636,.97],[-8879,3639,.82],[-8887,3644,.93],[-8904,3647,.69]])
  for(const [a,b,h] of [[-8911,3615,8],[-8863,3623,13],[-8864,3609,11],[-8867,3593,9.5]])tree(s,a,b,h)
}
