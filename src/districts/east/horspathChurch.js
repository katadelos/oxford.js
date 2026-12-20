import {site} from '../../core/site.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {masonry} from '../../architecture/materials.js'
import {arch,face,iron,oak,opening,pi,pitch,sides,trim} from '../../architecture/range.js'
import {boundary,hip} from './oldHeadingtonFabric.js'
import {parcel,lawn,path} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'

// St Giles after Underwood's restoration, before the 1914 tower work.
// NHLE 1047462. OS 25-inch Horsepath BM 293.80. EA DSM minus DTM at
// SP571048, Earth plan and obliques from SSW and ESE. Align with the
// earlier survey, retaining the offset aisle and narrow north chamber.
// The plate tracery, dog gates and individual stones are interpretive.
const ashlar='#cabc9f',rubble='#bcae8e',slab='#797567'
function body(f,w,d,h,c=rubble){
  masonry(f,0,h/2-1,0,w,h+2,d,c,0,c===ashlar?'ashlar':'rubble')
  f.block(0,0,w,d)
  f.box(0,.36,0,w+.23,.17,d+.23,trim)
}

function portal(f,h,w){
  const spring=h-w*.44
  f.box(0,spring/2,.04,w,spring,.11,oak)
  f.cyl(0,spring,.055,w*.45,w*.45,.116,oak,20,0,pi/2)
  arch(f,0,spring,w*.53,w*.47,.146,.186,trim)
  for(const k of sides)f.box(k*w*.53,spring/2,.14,.18,spring,.25,trim)
  for(let j=-4;j<=4;j++){
    const top=spring+w*.435*Math.sqrt(1-(j/4.5)**2)
    f.box(j*w/9,top/2,.123,w/9-.009,top,.064,'#705135')
  }
  for(const y of [.5,1.57])f.box(-.11,y,.181,w*.72,.081,.053,iron)
}

function tower(f){
  body(f,5.38,5.6,11.7,ashlar)
  for(const y of [5.62,8.56,11.35,11.69])f.box(0,y,0,5.64,.177,5.89,trim)
  hip(face(f,0,2.46),4.77,4.92,11.74,1.08,slab)
  for(let i=0;i<4;i++){
    const side=face(face(f,0,0,i*pi/2),0,i%2?2.69:2.8)
    for(let j=-2;j<=2;j++){
      const x=j*(i%2?1.19:1.14)
      side.box(x,12.01,-.16,.746,.54,.36,ashlar)
      side.box(x,12.32,-.16,.84,.107,.47,trim)
    }
    lancet(side,0,9.14,.84,1.72,1,.48,true)
    for(const k of sides)side.box(k*.64,9.96,.09,.158,2.19,.23,trim)
    side.box(0,11.05,.079,1.47,.166,.24,trim)
    if(i===3){
      portal(side,2.53,1.37)
      side.box(0,2.78,.125,2.09,.16,.38,trim)
      lancet(side,0,3.27,1.71,3.36,3,1.03)
    }
  }
  const stair=face(f,1.78,3.01)
  body(stair,1.31,1.32,8.62,ashlar)
  stair.box(0,8.64,0,1.55,.211,1.56,trim)
  for(const y of [2.9,5.83,7.7])stair.box(0,y,.678,.122,.61,.061,iron)
}

function nave(f){
  const n=face(f,8.45,0)
  body(n,11.59,6.11,4.91)
  pitch(n,0,4.91,0,11.59,6.11,2.82,slab,rubble)
  const north=face(n,0,-3.055,pi)
  for(const x of [-3.86,0,3.86])lancet(north,x,1.31,1.45,2.77,2,.93)

  // Aisle lean-to, south buttresses and central gabled porch.
  const aisle=face(f,7.86,5.66)
  masonry(aisle,0,1.47,-1.35,12.61,4.79,2.7,rubble)
  aisle.block(0,-1.35,12.61,2.7)
  aisle.box(0,4.46,-1.37,12.71,.153,3.11,'#757c72',0,0,.426)
  for(const k of sides)aisle.box(k*6.19,4.25,-1.31,.195,.85,2.51,rubble)
  aisle.box(0,3.99,-.091,12.67,.35,.31,rubble)
  aisle.box(0,4.18,-.091,12.87,.14,.42,trim)
  for(const x of [-5.92,-2.13,2.32,5.99]){
    aisle.box(x,1.3,.19,.61,4.12,.51,rubble)
    aisle.box(x,3.35,.21,.69,.17,.68,trim,0,0,.43)
    aisle.obstacle(x,.21,.61,.51)
  }
  for(const x of [-4.08,4.09])lancet(aisle,x,1.18,1.41,2.24,2,.66)
  const p=face(aisle,.12,2.55)
  for(const k of sides){
    masonry(p,k*1.38,.98,-1.28,.41,3.94,2.56,rubble)
    p.obstacle(k*1.38,-1.28,.41,2.56)
    p.beam(k*1.72,2.93,.113,0,4.64,.113,.178,trim)
    for(const y of [2.69,2.85])p.box(k*1.3,y,0,.68,.127,.31,trim)
  }
  p.footprint(0,-1.28,3.17,2.56)
  pitch(face(p,0,-1.28,pi/2),0,2.96,0,2.78,3.17,1.54,slab,rubble)
  arch(p,0,2.04,1.13,1.18,.055,.22,trim)
  portal(face(p,0,-2.55),2.43,1.39)
  for(let j=-8;j<=8;j++)p.box(j*.132,.5,0,.064,1.1,.082,oak)
  for(const y of [.19,.86])p.box(0,y,0,2.43,.116,.122,oak)
  p.obstacle(0,0,2.48,.13)
}

function east(f){
  const arm=face(f,16,0,pi/2)
  body(arm,15.64,3.94,4.43)
  pitch(arm,0,4.43,0,15.64,3.94,2.12,slab,rubble)
  const chancel=face(f,21.71,0)
  body(chancel,7.97,5.94,4.51,ashlar)
  pitch(chancel,0,4.51,0,7.97,5.94,2.53,slab,ashlar)
  const end=face(chancel,3.985,0,pi/2)
  lancet(end,0,1.19,2.38,4.32,3,1.17)
  end.box(0,7.39,0,.147,.89,.16,trim)
  end.box(0,7.55,0,.59,.142,.169,trim)
  for(const k of sides){
    const side=face(chancel,0,k*2.97,k===1?0:pi)
    for(const x of [-1.91,1.91])opening(side,x,2.44,1.45,1.83,2,1)
    const g=face(f,16,k*7.82,k>0?0:pi)
    lancet(g,0,1.33,1.49,2.82,2,.79)
    if(k===1){
      g.cyl(0,4.54,.093,.36,.36,.18,trim,16,0,pi/2)
      g.cyl(0,4.54,.192,.245,.245,.052,iron,16,0,pi/2)
      lancet(face(f,17.97,5.48,pi/2),0,1.41,.7,2.19,1,.56)
    }
  }
}

export function horspathChurch(s){
  const f=site(0,0,6127.63,1621.77,.025)
  tower(f)
  nave(f)
  east(f)
  parcel([[6120,1646],[6121,1596],[6167,1613],[6150,1650]],lawn)
  boundary([[6130,1646.6],[6120,1646],[6121,1596],[6167,1613],[6150,1650],[6132.6,1647]],1.05)
  path([[6131,1647],[6135.4,1630]],1.61)
  path([[6133.8,1637],[6125,1633],[6123,1622],[6125,1622]],1.21)
  for(const [a,b,n] of [[6125,1601,6],[6130,1603,6],[6136,1605,6],[6140,1607,4],
    [6123,1637,4],[6128,1637,4],[6139,1635,6],[6144,1635,6],[6148,1632,7],[6152,1629,4]]){
    for(let i=0;i<n;i++){
      const p=site(0,0,a+.16*Math.sin(b+i),b+1.94*i,.03)
      const h=.75+.21*Math.sin(i*4+a)
      if(i===2&&a===6144){
        p.box(0,.4,0,1.84,1.05,.72,rubble)
        p.box(0,.96,0,2.03,.147,.89,trim)
        p.obstacle(0,0,1.89,.82)
      }else{
        p.box(0,h/2-.15,0,.16,h+.3,.56,rubble)
        p.cyl(0,h,0,.28,.28,.16,rubble,13,pi/2)
        p.obstacle(0,0,.16,.56)
      }
    }
  }
  for(const [a,b,h] of [[6123,1608,7],[6154,1611,10],[6154,1635,5],[6121,1641,5]])tree(s,a,b,h)
}
