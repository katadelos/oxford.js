import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {burfordLevel} from '../../survey/burfordRiver.js'
import {run,face,pitch,passage,shell,opening,door,stack,arch,trim,slate,iron,oak,pi,sides} from '../central/highSouthStone.js'
import {range,stoneRoof,honey,ashlar,rubble,green} from './burfordStone.js'
import {hedge} from './duckWest.js'
import {broadleaf,willow} from '../../landscape/trees.js'
import {path,parcel,gravel,lawn} from '../../landscape/cover.js'

// Worsham Mill, after the 1902 extension. OS 25-inch SP2910, HE
// Research Record 905061, RCHME South West Textile Mills 116.
// EA 1 m last-return profiles give ridges about 101.5, 103 and
// 105 m OD. Omit the later sheds. The vanished southwest end,
// exact fenestration, loading gear and wheel pit details are inferred.
const coursed='#bba37d',shutters='#57584a'
function millLight(f,x,y,w,h){
  opening(f,x,y,w,h,3,3,ashlar)
  f.box(x,y+h/2+.161,.094,w+.47,.105,.29,coursed)
  f.box(x,y+h/2+.147,.217,.22,.262,.121,trim)
}

function takingIn(f,x,h){
  for(const y of [1.12,3.85,6.44]){
    const head=Math.min(y+1.12,h-.25)
    f.box(x,y-1.18,.11,2.26,.162,.48,ashlar)
    f.box(x,head,.092,2.19,.182,.291,ashlar)
    for(const k of sides){
      f.box(x+k*.447,(head+y-1.18)/2,.079,.873,head-y+1.08,.126,shutters)
      f.box(x+k*.99,(head+y-1.18)/2,.134,.17,head-y+1.12,.23,ashlar)
      for(const u of [y-.72,head-.39])f.box(x+k*.57,u,.162,.69,.088,.063,iron)
    }
  }
  f.box(x,h-.14,.91,.211,.196,2.29,oak)
  f.beam(x,h-1.03,.23,x,h-.15,1.64,.112,oak)
  f.cyl(x,h-.34,1.94,.147,.147,.112,iron,12,pi/2)
  f.box(x,h-1.23,2.08,.035,1.78,.035,iron)
}

// The two wheel openings pass through the middle range. Keep the
// central pier aligned with the leat and set springing from water.
function wheelRange(f){
  const d=10.54,h=8.69
  for(const k of sides){
    const bay=face(f,k*2.33,1.66)
    bay.w=4.66
    passage(bay,d,h,1.94,.19,1.29,rubble)
    // Inner paddle boards in shadow, with a guard rack upstream.
    for(let i=0;i<6;i++){
      const t=i*.244-.38
      bay.box(0,.31+1.79*Math.sin(t),-4.51+1.79*Math.cos(t),3.31,.19,.41,oak,0,0,-t)
    }
    for(let i=-7;i<=7;i++)
      bay.beam(i*.24,-1.14,-d-1.09,i*.24,1.05,-d-.21,.056,iron)
    bay.box(0,.91,-d-.28,3.72,.11,.128,iron)
    for(const z of [1.66,1.66-d]){
      const side=face(f,0,z,z<0?pi:0)
      for(const y of [4.17,7.03])millLight(side,k*2.33,y,1.59,1.68)
      for(const j of sides){
        side.box(k*2.33+j*1.97,-.38,.097,.27,1.72,.426,ashlar)
        side.box(k*2.33+j*1.97,.22,.119,.43,.18,.55,trim)
      }
    }
  }
  for(const [a,b] of [[-8.91,-4.66],[4.66,6.89]]){
    const x=(a+b)/2
    f.box(x,h/2-.96,1.66-d/2,b-a,h+1.92,d,rubble)
    f.block(x,1.66-d/2,b-a,d)
    for(const y of [1.5,4.17,7.03]){
      millLight(face(f,0,1.66),x,y,1.13,1.55)
      millLight(face(f,0,1.66-d,pi),-x,y,1.13,1.55)
    }
  }
  pitch(f,-1.01,h,1.66-d/2,15.8,d,2.64,slate,rubble)
  f.box(-1.01,h-.11,1.69,16.04,.219,.412,ashlar)
  for(const k of sides){
    f.box(k*4.77,-.93,9.66,.57,2.82,16.11,rubble)
    f.box(k*4.77,.54,9.66,.71,.197,16.12,ashlar)
    f.obstacle(k*4.77,9.66,.57,16.11)
    for(let i=0;i<=6;i++){
      const z=1.98+i*2.59
      f.box(k*4.77,1.21,z,.087,1.29,.087,iron)
      f.ball(k*4.77,1.89,z,.083,.084,.083,iron)
    }
    for(const y of [1.14,1.82])f.box(k*4.77,y,9.75,.067,.067,15.63,iron)
  }
}

function mill(){
  const root=site(0,0,-21135.6,-4177.7,-.9567)
  const f=placed(root,0,0,0,burfordLevel(-4177.7,-21135.6)+.89-root.height)
  wheelRange(f)
  const east=face(f,21,1.62)
  east.w=28.18
  const rear=shell(east,18.21,8.121,4.91,coursed,slate)
  // Rusticated corners, stepped sills and vertically aligned loading
  // doors on the mill yard. Location of the datestone conjectural.
  for(const side of [east,rear]){
    for(let i=-4;i<=4;i++){
      const x=i*3.12
      if(side===east&&i===-1)takingIn(side,x,8.121)
      else for(const y of [1.42,4.09,6.79])millLight(side,x,y,1.69,1.71)
    }
    for(const k of sides){
      for(let i=-2;i<19;i++){
        const w=i%2?.63:.39
        side.box(k*(14.11-w/2),i*.426+.17,.036,w,.392,.165,ashlar)
      }
      side.box(k*12.97,3.91,.176,.111,8.3,.13,iron)
    }
    side.box(0,8.02,.212,28.51,.173,.17,iron)
  }
  const gable=face(east,14.09,-9.105,pi/2)
  for(let i=-2;i<=2;i++){
    const x=i*3.51
    if(i)for(const y of [1.42,4.09,6.79])millLight(gable,x,y,1.57,1.69)
    else takingIn(gable,x,8.121)
  }
  gable.box(0,9.29,.164,1.73,.87,.27,ashlar)
  gable.sign('1902',0,9.29,.315,1.34,.57,ashlar,iron)
  for(const k of sides)gable.beam(k*9.21,8.17,.099,0,13.17,.099,.191,trim)
  // The southwest gable projects past the back of the wheel house.
  const shoulder=face(east,-14.09,-9.105,-pi/2)
  for(const x of [-5.74,-2.63]){
    for(const y of [1.42,4.09,6.79])millLight(shoulder,x,y,1.57,1.69)
  }
  for(const side of [gable,shoulder]){
    side.cyl(0,10.89,.091,.73,.73,.23,ashlar,20,0,pi/2)
    side.cyl(0,10.89,.224,.535,.535,.047,iron,20,0,pi/2)
    for(let i=-2;i<=2;i++)side.box(0,10.89+i*.179,.27,1.04-.091*Math.abs(i),.073,.107,oak)
  }
  const west=face(f,-15.75,.71)
  west.w=13.624
  const back=shell(west,7.32,7.77,1.87,rubble,slate)
  for(const side of [west,back]){
    for(let i=-2;i<=2;i++)for(const y of [1.44,4.11,6.64])
      millLight(side,i*2.71,y,1.39,1.51)
  }
  const end=face(f,-30.79,.62)
  end.w=16.36
  const far=shell(end,13.39,5.32,3.56,rubble,stoneRoof)
  for(const side of [end,far]){
    for(let i=-2;i<=2;i++){
      if(i===-1)door(side,-3.24,2.49,2.73,oak)
      else millLight(side,i*3.24,1.57,1.61,1.71)
      millLight(side,i*3.24,4.02,1.31,1.39)
    }
  }
  const south=face(end,-8.18,-6.69,-pi/2)
  for(const x of [-4.43,0,4.43])for(const y of [1.57,4.02])millLight(south,x,y,1.42,1.51)
  stack(end,-5.61,8.51,-6.69,3,rubble)
}

function yards(){
  // Detached ranges beside the tailrace. Shape and position from the
  // OS, low roof heights from EA. Preserve the open way between them.
  for(const [a,b,A,B,d] of [[-21118.1,-4179.6,-21124.11,-4183.81,7.03],
    [-21106.92,-4170.33,-21113.29,-4174.85,6.49]]){
    const f=run(a,b,A,B)
    const rear=shell(f,d,3.51,1.89,rubble,slate)
    door(f,-1.43,2.63,2.65,green)
    arch(f,-1.43,2.63,1.47,.36,.16,.191)
    opening(f,1.65,1.66,1.61,1.33,3,2)
    for(const x of [-1.63,1.63])opening(rear,x,1.74,1.54,1.29,3,2)
    for(const k of sides){
      const end=face(f,k*f.w/2,-d/2,k*pi/2)
      opening(end,0,3.61,1.18,1.09,2,1)
    }
  }
  range(21107.32,4202.65,21098.45,4196.4,[[4196.4,7.58,4.91,2.88,'cgdc',rubble,'','mcc']])
  range(21117.75,4212.57,21111.85,4208.76,[[4208.76,2.23,2.87,1.41,'dc',rubble,'','']])
  range(21138.72,4215.62,21134.41,4212.55,[[4212.55,3.49,3.19,1.19,'gg',rubble,'','']])
  parcel([[-21127,-4189],[-21114,-4206],[-21096,-4192],[-21101,-4178],[-21115,-4179]],gravel)
  path([[-21118,-4185],[-21102,-4192],[-21102,-4199]],2.51)
  path([[-21103,-4175],[-21110,-4178],[-21118,-4182]],1.86)
}

function cottages(){
  // Two sets of cottages on the east side, one immediately below
  // the old gravel pit and the other at the well above it.
  range(21056.85,4202.54,21057.31,4191.41,[
    [4197.07,8.31,4.83,3.22,'dc',rubble,'','cc'],
    [4191.41,8.31,4.77,3.23,'cd',honey,'','cc']])
  range(21052.91,4205.43,21047.51,4205.27,[[4205.27,2.79,2.98,1.47,'cd',rubble,'','']])
  path([[-21067.1,-4195],[-21057.2,-4196]],1.59)
  parcel([[-21062,-4218],[-21033,-4201],[-21050,-4181],[-21061,-4185]],lawn)
  hedge([[-21064,-4218],[-21039,-4204],[-21052,-4180],[-21065,-4184]],.98)
  range(21067.89,4281.61,21053.91,4282.74,[
    [4282.24,7.69,4.82,2.81,'cdm',rubble,'','cc'],
    [4282.74,7.45,4.74,2.92,'dc',honey,'','cc']])
  path([[-21068.44,-4278],[-21052.98,-4279.57]],1.67)
  const well=run(-21053.81,-4277.98,-21051.86,-4277.86)
  well.cyl(0,.03,0,.86,.93,1.42,rubble,12)
  well.cyl(0,.82,0,.98,.98,.181,trim,12)
  well.cyl(0,.929,0,.67,.67,.056,oak,12)
  well.obstacle(0,0,1.84,1.84)
}

export function worsham(g){
  mill()
  yards()
  cottages()
  // Tree symbols follow the raised road across the flood meadow.
  for(const [a,b,h] of [[21112.4,4125.71,9.61],[21119.14,4109.36,8.12],[21124.53,4092.72,9.44],
    [21129.56,4078.45,8.59],[21135.77,4060.92,8.81],[21143.54,4041.73,8.74],
    [21148.64,4022.92,7.77],[21151.66,4004.25,9.2]])broadleaf(g,-a,-b,h)
  willow(g,-21087.9,-4081.76,7.86)
}
