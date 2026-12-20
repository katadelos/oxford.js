import {run,face,pitch,opening,sash,stack,door,arch,pi,trim,iron,sides,pediment} from '../../architecture/range.js'
import {range,honey,rubble,ashlar,stoneRoof,blue,dormer} from './burfordStone.js'
import {hip} from '../../architecture/hipped.js'
import {broadleaf,tree} from '../../landscape/trees.js'
import {path,parcel,lawn} from '../../landscape/cover.js'

// Priory about 1913, after de Sales La Terrière's 1908 repairs to
// the main block and 1912 rebuilding of the picture gallery
// but before the 1937 chapel restoration. Godfrey, Oxoniensia IV (1939), fig.14,
// pl.IXB, Gretton (1920) pl.XVI, NHLE 1224759 and 1266497. Follow
// the reduced footprint. The fenestration of the rebuilt
// gallery and glazing of the disused chapel are uncertain.
function eastFront(){
  const f=run(-26002.46,-5847.45,-25998.45,-5866.69),w=f.w/3
  f.box(0,4.12,-7.41,f.w,11.96,14.82,honey)
  f.block(0,-7.41,f.w,14.82)
  for(const i of [-1,0,1]){
    const x=i*w
    pitch(face(f,x,-7.41,pi/2),0,10.1,0,15.1,w,3.76,stoneRoof,honey)
    for(const k of sides)f.beam(x+k*w/2,10.12,.26,x,14.01,.26,.231,trim)
    f.cyl(x,14.25,.152,.069,.235,.73,ashlar,8)
    f.ball(x,14.69,.152,.181,.22,.181,trim)
    const bay=face(f,x,1.18),span=i?4.68:3.92
    bay.box(0,4.22,-.59,span,11.51,1.18,ashlar)
    bay.obstacle(0,-.59,span,1.18)
    for(const y of [3.48,7.35,9.97]){
      bay.box(0,y,-.6,span+.197,.226,1.62,trim)
      bay.box(0,y-.22,-.6,span+.12,.13,1.56,rubble)
    }
    if(i){
      for(const [y,h] of [[1.89,2.52],[5.47,2.93],[8.73,1.48]]){
        opening(bay,0,y,3.71,h,4,y===8.73?1:4,trim)
        for(const k of sides)opening(face(bay,k*span/2,-.59,k*pi/2),0,y,.65,h,1,2)
      }
      opening(face(f,x,.141),0,11.39,1.96,1.77,3,1)
    }else{
      door(bay,0,1.58,2.82)
      opening(bay,0,5.67,2.19,2.6,3,3)
      opening(bay,0,8.67,2.19,1.49,3,1)
      for(const k of sides){
        for(const [y,h] of [[1.53,3.48],[5.57,3.54],[8.74,2.24]]){
          bay.cyl(k*1.42,y,.181,.18,.211,h,trim,10)
          bay.box(k*1.42,y+h/2,.181,.59,.227,.55,trim)
        }
        bay.cyl(k*1.74,10.97,0,.069,.187,2.08,trim,4)
        bay.ball(k*1.74,12.08,0,.133,.182,.133,ashlar)
      }
      bay.cyl(0,10.27,-.43,1.51,1.51,1.07,ashlar,24,0,pi/2)
      arch(bay,0,10.27,1.52,1.52,.168,.181)
      for(let j=0;j<=10;j++){
        const t=j*pi/10
        bay.beam(0,10.28,.144,1.41*Math.cos(t),10.28+1.41*Math.sin(t),.144,.073,trim)
      }
    }
    stack(f,x,13.25,-12.69,4,rubble)
  }
  const south=face(f,-f.w/2,-7.4,-pi/2)
  for(const x of [-4.39,1.14,5.18])opening(south,x,5.69,1.54,2.46,2,3)
  for(let i=-2;i<=2;i++)for(const y of [1.89,5.46,8.69])
    opening(face(f,0,-14.82,pi),i*3.71,y,1.92,2.23,3,2)
  range(26027.15,5873.61,26010.48,5869.21,[[5869.21,4.53,5.79,2.73,'mdcc',rubble,'','ccc']])
}

function chapel(){
  const f=run(-26007.32,-5825.87,-26002.66,-5838.82)
  f.box(0,3.04,-3.14,f.w,9.12,6.28,honey)
  f.block(0,-3.14,f.w,6.28)
  pitch(f,0,7.6,-3.14,f.w,6.28,1.57,stoneRoof,honey)
  for(const side of [f,face(f,0,-6.28,pi)]){
    side.box(0,7.92,0,f.w+.31,.92,.51,honey)
    for(const y of [.41,7.37,8.42])side.box(0,y,0,f.w+.4,.227,.67,trim)
    for(const x of [-6.58,0,6.58]){
      side.box(x,3.87,.142,.66,7.26,.41,ashlar)
      for(const y of [1.22,7.21])side.box(x,y,.18,.81,.24,.52,trim)
    }
    const x=side===f?-3.27:3.27
    side.cyl(x,4.73,.037,1.61,1.61,.171,trim,24,0,pi/2)
    side.cyl(x,4.73,.131,1.41,1.41,.05,iron,24,0,pi/2)
    for(let i=0;i<12;i++){
      const t=i*pi/6
      side.beam(x,4.73,.21,x+1.38*Math.cos(t),4.73+1.38*Math.sin(t),.21,.081,trim)
    }
    opening(side,-x,4.64,2.56,3.27,3,2)
    pediment(side,-x,8.51,3.81,.65)
  }
  const gable=face(f,-f.w/2,-3.14,-pi/2)
  opening(gable,0,3.17,3.04,2.79,3,3)
  arch(gable,0,4.72,1.62,1.61,.18,.196)
  for(const k of sides)gable.beam(k*3.27,7.67,.12,0,9.34,.12,.29,trim)
  const walk=run(-26002.64,-5838.89,-26000.99,-5847.36)
  for(let i=-2;i<=2;i++){
    walk.box(i*2.07,1.37,-.36,.47,4.81,.63,ashlar)
    walk.obstacle(i*2.07,-.36,.47,.63)
    if(i<2)arch(walk,(i+.5)*2.07,2.91,.89,.77,-.32,.27)
  }
  walk.box(0,3.98,-1.49,8.78,.55,2.98,honey)
  walk.box(0,4.79,-.29,8.78,.931,.37,rubble)
  walk.box(0,5.29,-.29,8.95,.15,.53,trim)
  range(26052,5856,26017,5847,[[5851.5,6.3,6.6,2.75,'cmmmc',honey,'','cccc'],
    [5847,6.3,6.6,2.75,'cmcm',honey,'','ccc']])
}

// Hipped, dormered rectory, five upper sashes and a pedimented hood,
// Gretton pl.VII. The lower service wing and outshots are from SP2512.
function rectory(){
  const f=run(-25912.29,-5855.53,-25907.47,-5878.99)
  f.box(0,2.68,-3.61,f.w,8.69,7.22,rubble)
  f.block(0,-3.61,f.w,7.22)
  hip(face(f,0,-3.61),f.w,7.22,7.01,3.34,stoneRoof)
  f.box(0,3.4,0,f.w+.17,.157,.22,ashlar)
  for(const x of [-9.41,-3.74,0,3.74,9.41]){
    sash(f,x,5.12,1.44,2.29)
    if(x)sash(f,x,1.92,1.49,2.36)
  }
  door(f,0,1.43,2.79,blue)
  pediment(f,0,3.02,2.43,.51)
  for(const k of sides){
    dormer(f,k*3.68,7.21,rubble,stoneRoof)
    stack(f,k*7.88,10.15,-3.68,3,rubble)
    for(const y of [1.92,5.12])sash(face(f,k*f.w/2,-3.61,k*pi/2),0,y,1.48,2.34)
  }
  range(25907.38,5879.14,25902.44,5900.17,[[5900.17,5.93,4.64,2.76,'cdccgc',rubble,'','cccc']])
  range(25932.22,5871.19,25917.72,5867.37,[[5867.37,6.02,4.41,2.59,'mdcm',rubble,'attic','cc']])
}

export function burfordPriory(g){
  eastFront()
  chapel()
  rectory()
  parcel([[-25994,-5891],[-25945,-5899],[-25953,-5831],[-25997,-5814]],lawn)
  path([[-25936,-5833],[-25951,-5828],[-25973,-5818],[-25982,-5818],[-25992,-5828],
    [-25995,-5841],[-25995,-5857],[-25989,-5876],[-25978,-5888],[-25964,-5893],[-25947,-5896],
    [-25938,-5895],[-25931,-5893]],2.46)
  path([[-25978,-5888],[-26004,-5890],[-26011,-5894],[-26030,-5885]],1.86)
  path([[-25995,-5857],[-26000,-5858]],2.01)
  path([[-25936,-5833],[-25926,-5859],[-25920,-5866]],2.11)
  // Individual OS symbols in the park, with denser woodland on the
  // banks towards the fishpond. Canopy diameters and species inferred.
  for(const [a,b] of [[-25999,-5821],[-25978,-5814],[-25955,-5823],[-25954,-5815],
    [-25973,-5808],[-25958,-5805],[-25965,-5798],[-25969,-5790],[-25982,-5796],
    [-25990,-5804],[-26003,-5803],[-26016,-5802],[-26026,-5806],[-25955,-5842],
    [-25936,-5871],[-25939,-5903],[-25943,-5923],[-25949,-5935],[-25958,-5910],
    [-25969,-5923],[-25981,-5905],[-25989,-5925],[-25997,-5934],[-26011,-5944],
    [-26016,-5926],[-26023,-5911],[-26039,-5902],[-26034,-5938],[-26018,-5884],
    [-26007,-5902],[-25997,-5917],[-26066,-5906],[-26074,-5921],[-26061,-5919]])
    broadleaf(g,a,b,6.21+Math.abs(a+b)%6,true)
  for(let i=0;i<83;i++){
    const a=-26083-i*2.82+4*Math.sin(i*17),b=-5876+(i%6)*8.6+.18*(-26083-a)+9*Math.cos(i*31)
    tree(g,a,b,7+i%8,i,i%6===0)
  }
}
