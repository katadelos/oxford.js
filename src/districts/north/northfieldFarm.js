import {broadleaf} from '../../landscape/trees.js'
import {parcel,path,lawn,clay,pasture,gravel} from '../../landscape/cover.js'
import {run,face,door,opening,sash,stack,pitch,trim,oak,pi,sides} from '../central/highSouthStone.js'
import {range,dormer,brick,rubble,stoneSlate,tile} from './wolvercotHouses.js'
import {barn,boundary} from './ducklington.js'
import {hedge} from './duckWest.js'

export const northfieldFarmViews=[
  ['Northfield Farm, Water Eaton',628,-6712,23,8],
  ['Northfield barn, Water Eaton',651,-6760,18,7]
]

// OS SP 516 132 parcel 117. NHLE 1045788 (1987), mid-C18 farmhouse,
// twin gables and early C19 addition. Infer the earlier plain tiles,
// dimensions of the bay and the sash pattern before renewal.
function farmhouse(){
  const f=range(624,-6727,637.4,-6719.3,5.1,5.92,2.36,rubble,tile)
  const rear=range(...f.point(-f.w/2,-5.1),...f.point(f.w/2,-5.1),5.1,5.92,2.36,rubble,tile)
  for(const k of sides){
    for(const y of [1.63,4.53]){
      const x=k*4.36
      sash(f,x,y,1.12,1.64)
      for(const j of sides)sash(f,x+j*.94,y,.53,1.64,2)
      f.box(x,y+.97,.054,2.81,.24,.22,trim)
    }
    for(const z of [-2.55,-7.65]){
      for(const j of sides){
        f.beam(k*6.69,5.84,z+j*2.68,k*6.69,8.48,z,.26,trim)
        f.box(k*6.69,5.91,z+j*2.59,.35,.39,.45,trim)
      }
    }
    stack(f,k*6.07,8.29,-2.55,3,brick)
    opening(rear.back,k*3.75,4.51,1.28,1.34,2)
  }
  door(f,.48,1.14,2.29,'#37473c')
  opening(f,.48,2.62,1.13,.37,4,0)
  f.box(.48,3.02,.48,2.05,.18,1.17,trim)
  for(const x of [-.29,1.25])f.beam(x,2.42,0,x,2.96,.82,.13,trim)
  sash(f,.48,4.53,1.14,1.62)
  const wing=range(638,-6720.3,641.9,-6718.1,7.3,3.48,1.83)
  const bay=face(wing,wing.w/2,-3.65,pi/2)
  bay.box(0,.97,.49,1.97,3.08,1.02,rubble)
  for(const k of sides){
    const cheek=face(bay,k*1.21,.5,k*pi/4)
    cheek.box(0,.96,-.12,1.45,3.12,.26,rubble)
    sash(cheek,0,1.54,.75,1.36)
  }
  sash(face(bay,0,1.01),0,1.54,1.26,1.36)
  bay.box(0,2.61,.55,3.3,.19,1.29,stoneSlate)
  const loft=range(622,-6744,637.8,-6735.5,5.4,4.08,2.12)
  dormer(loft.back,2,4,stoneSlate)
  loft.back.box(-3,3.02,.08,1.24,1.85,.13,oak)
  for(let i=0;i<11;i++){
    const h=2.1-i*.19
    loft.back.box(-3,h/2-.23,.37+i*.27,1.45,h+.46,.28,brick)
  }
}

// NHLE 1192642 (1987) SP 51663 13268. Five bays, opposed doors,
// boarded porch gable and adjoining stables. The mapped north range
// turns into the court on the east. Roof before asbestos conjectural.
function threshingBarn(){
  const f=range(631,-6784,667,-6771,7.2,4.46,3.45)
  const porch=range(...f.point(-3.19,3.56),...f.point(3.19,3.56),3.56,4.46,.1,oak,stoneSlate)
  pitch(face(porch,0,-2.38,pi/2),0,4.55,0,5.1,6.46,2.58,stoneSlate,oak)
  for(const side of [porch,f.back]){
    door(side,0,4.54,4.22,oak)
    for(let i=-8;i<=8;i++)side.box(i*.25,2.1,.217,.025,4.19,.042,'#32291f')
    for(const k of sides)side.beam(k*2.12,.14,.27,k*.1,4.09,.27,.16,'#69543f')
  }
  for(const k of sides)for(const x of [6.9,13.8]){
    f.box(k*x,2.78,.037,.17,1.33,.08,'#362d24')
    f.back.box(k*x,2.78,.037,.17,1.33,.08,'#362d24')
  }
  const stable=range(616,-6789,630.9,-6784,6.36,3.19,2.26)
  for(const x of [-5,0,5]){
    door(stable,x,1.61,2.36)
    stable.box(x,2.54,.09,2.12,.26,.31,oak)
  }
  for(const x of [-2.5,2.5])opening(stable,x,1.59,1.14,.91,3)
}

// OS north and west paddocks, orchard 120 and the two compartments
// of the fold. The east track passes outside the outer barn wall.
// Positions of the orchard rows and functions of small sheds inferred.
export function northfieldFarm(s){
  parcel([[575,-6739],[600,-6768],[625,-6742],[651,-6725],[644,-6706],[629,-6710]],lawn)
  parcel([[607,-6766],[616,-6792],[687,-6771],[672,-6721],[649,-6729],[646,-6736]],clay)
  parcel([[582,-6818],[588,-6872],[624,-6896],[694,-6912],[680,-6805],[621,-6818],[615,-6800]],pasture)
  path([[647,-6710],[641,-6718],[634,-6717],[632,-6722]],2,gravel)
  path([[647,-6710],[651,-6724],[647,-6730],[653,-6742],[651,-6760],[655,-6770]],3.36,clay)
  path([[647,-6710],[626,-6711],[581,-6735]],1.86)
  farmhouse()
  threshingBarn()
  barn([607,-6766,613,-6786],4.05)
  barn([611,-6758,620,-6755],6)
  barn([628,-6754,634,-6773],4.94,3.31,1.72)
  barn([632.9,-6753,640,-6750],4.23)
  barn([662,-6772,656,-6756],7.06,3.42,2.23)
  barn([652,-6741,675,-6733],6.95,3.55,2.33,stoneSlate)
  barn([668,-6781,689,-6774],5.4)
  barn([582,-6736,592,-6756],6.8,3.62,2.21)
  boundary([[576,-6739],[627,-6712],[643,-6706]])
  boundary([[650,-6707],[655,-6715],[666,-6711]])
  hedge([[579,-6819],[583,-6875],[613,-6896],[654,-6905],[692,-6914],[680,-6805],[621,-6818],[616,-6800],[579,-6819]])
  hedge([[608,-6766],[597,-6770],[590,-6758]])
  for(let j=0;j<5;j++)for(let i=0;i<6;i++){
    if((j===0&&i<2)||(j===4&&i>4))continue
    broadleaf(s,591+16*i+3*(j%2),-6882+j*15-i*2,5.8+.74*Math.sin(i+7*j),true)
  }
  for(const [a,b,h] of [[601,-6745,11],[610,-6731,8],[658,-6720,10],
    [677,-6754,9],[691,-6739,13],[615,-6810,10],[582,-6856,12]]){
    broadleaf(s,a,b,h,true)
  }
}
