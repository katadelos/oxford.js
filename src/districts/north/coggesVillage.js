import {site} from '../../core/site.js'
import {face,run,pitch,sides,pi} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {framedSash} from '../../core/sash.js'
import {tree} from '../../landscape/trees.js'
import {path,parcel,lawn,pasture,gravel} from '../../landscape/cover.js'
import {house,barn,boundary} from './ducklington.js'

const ash='#bdaf95',trim='#ddd0ae',stone='#b09f81',roof='#797465'
const oak='#624630',iron='#383632',glass='#394247',ivory='#e8dfc6'

// Cogges, St Mary. NHLE 1053065, Witney and Cogges appraisal
// §12.4.2, OHCT Cogges St Mary and Geograph 265587, south porch.
// EA DSM and DTM, 1 m, SP36110 09629. The narrow diagonal NW
// tower is poorly resolved. Upper stages and stone caps from photos.
function block(f,x,z,w,d,h){
  masonry(f,x,h/2-.88,z,w,h+1.76,d,ash)
  f.block(x,z,w,d)
  f.box(x,.218,z,w+.22,.534,d+.22,stone)
  f.box(x,.562,z,w+.314,.145,d+.314,trim)
}

function coping(f,w,h,d){
  for(const y of [h-.59,h])f.box(0,y,0,w+.23,.134,d+.23,trim)
}

function cross(f,x,h,z){
  f.box(x,h,z,.153,1.14,.149,trim)
  f.box(x,h+.176,z,.693,.139,.142,trim)
}

function stMary(){
  const f=site(0,0,-14896,-3127,-.325)
  // Low parapeted nave and south aisle, with two higher ridges
  // to the east over the chancel and the Grey chapel.
  block(f,-4.19,-1.86,12.67,5.16,7.41)
  coping(face(f,-4.19,-1.86),12.67,7.41,5.16)
  pitch(f,-4.19,7.19,-1.86,12.67,5.16,.547,roof,ash)
  block(f,-4.19,2.61,12.67,3.78,5.34)
  coping(face(f,-4.19,2.61),12.67,5.34,3.78)
  f.box(-4.19,5.32,2.61,12.73,.154,3.92,roof,0,0,.117)
  const south=face(f,-4.19,4.5)
  const clerestory=face(f,-4.19,.72)
  for(const x of [-4.42,-.25,3.96]){
    framedSash(clerestory.box,x,6.47,0,1.05,.701,glass,trim,trim,2,1,1,.054)
    clerestory.box(x,6.45,.142,.088,.71,.144,trim)
  }
  for(const x of [-5.2,1.44,4.77])lancet(south,x,1.69,1.28,2.52,2,.635)
  for(const x of [-4.49,-.2])south.cyl(x,2.43,.189,.06,.067,5.07,stone,10)
  const porch=face(south,-2.47,2.21)
  for(const k of sides){
    block(porch,k*1.37,-1.105,.578,2.21,2.41)
    porch.beam(1.846*k,2.36,.109,0,4.29,.109,.197,trim)
  }
  pitch(face(porch,0,-1.105,pi/2),0,2.41,0,2.21,3.32,1.79,roof,ash)
  for(const k of sides)porch.beam(k*1.063,2.36,.082,0,3.26,.082,.235,trim)
  cross(porch,0,4.41,.092)
  lancet(south,-2.47,.075,1.89,3.04,1,1.09)
  for(let i=-5;i<=5;i++)south.box(-2.47+i*.158,1.05,.162,.151,2.11,.067,oak)
  for(const y of [.52,1.61])south.box(-2.47,y,.216,1.81,.069,.058,iron)
  block(f,8.53,-1.13,12.77,6.48,5.52)
  pitch(f,8.53,5.52,-1.13,12.77,6.48,3.88,roof,ash)
  const east=face(f,14.915,-1.13,pi/2)
  lancet(east,0,2.09,3.05,4.62,3,1.68)
  east.box(0,1.57,.095,6.51,.169,.271,trim)
  cross(f,14.91,9.7,-1.13)
  for(const x of [3.97,10.66,13.13])lancet(face(f,x,2.11),0,1.58,1.08,2.88,2,.714)
  const chancel=face(f,6.91,2.11)
  lancet(chancel,0,.01,1.14,2.63,1,.81)
  chancel.box(0,1,.179,1.076,2.03,.088,oak)
  block(f,6.76,-7.01,10.82,5.28,4.93)
  pitch(f,6.76,4.93,-7.01,10.82,5.28,2.91,roof,ash)
  lancet(face(f,12.17,-7.01,pi/2),0,1.35,2.74,4.2,3,1.41)
  cross(f,12.12,8.18,-7.01)
  for(const x of [3.74,9.51])lancet(face(f,x,-9.65,pi),0,1.4,1.91,3.09,2,1.13)
  block(f,-2.92,-6.425,8.54,3.97,4.89)
  pitch(f,-2.92,4.89,-6.425,8.54,3.97,.75,roof,ash)
  for(const x of [-5.43,-1.24])lancet(face(f,x,-8.41,pi),0,1.26,1.28,2.74,2,.93)
  lancet(face(f,-10.525,-1.86,-pi/2),0,1.34,2.63,4.28,3,1.29)
  const tower=face(f,-9.87,-7.14,pi/4)
  block(tower,0,0,3.86,3.86,6.34)
  tower.cyl(0,8.18,0,1.97,2.03,3.87,ash,8,0,0,pi/8)
  for(const h of [6.37,7.85,10.11])tower.cyl(0,h,0,2.063,2.11,.142,trim,8,0,0,pi/8)
  for(let i=0;i<8;i++){
    const side=face(face(tower,0,0,i*pi/4),0,1.84)
    if(i%2===0)lancet(side,0,8.32,.61,1.3,1,.439,true)
    else side.box(0,9.01,.023,.136,.714,.077,iron)
  }
  tower.cyl(0,11.68,0,.101,2.226,3.14,roof,8,0,0,pi/8)
  tower.cyl(0,13.59,0,.026,.039,1.12,iron,8)
  tower.ball(0,13.31,0,.144,.153,.149,trim)
  path([f.point(-6.66,6.71),[-14895,-3114],[-14878,-3124],[-14857,-3138]],1.73)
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

function lights(f,x,y,n,h=1.39){
  const w=.574*n
  framedSash(f.box,x,y,0,w,h,glass,trim,stone,n,3,1,.052)
  for(let i=1;i<n;i++)f.box(x+w*(i/n-.5),y,.115,.11,h+.098,.152,trim)
  f.box(x,y+h/2+.117,.091,w+.491,.133,.225,trim)
  for(const k of sides)f.box(x+k*(w/2+.168),y+h/2-.043,.085,.112,.321,.191,trim)
}

// NHLE, Cogges 8/90, SP36087 09650, the Priory and St Mary's
// Priory House. Retain the two distinct ridges, early hall to west,
// 1859 double-depth vicarage with three gables to east. Canted bay
// and hall fenestration reconstructed from listing and DSM.
function priory(){
  const f=site(0,0,-14914,-3152,-.514)
  block(f,-6.41,.128,14.62,7.62,4.96)
  pitch(f,-6.41,4.96,.128,14.62,7.62,3.34,roof,ash)
  block(f,-5.25,-5.1,7.92,2.836,3.84)
  pitch(f,-5.25,3.84,-5.1,7.92,2.836,1.86,roof,ash)
  const hall=face(f,0,3.938)
  lights(hall,-11.31,1.53,4)
  lights(hall,-11.31,3.85,3)
  for(const x of [-8.46,-4.18]){
    lights(hall,x,1.58,2,1.52)
    lights(hall,x,3.86,2,1.36)
  }
  lancet(hall,-1.09,1.39,.743,2.91,1,.65)
  lancet(hall,-6.32,.143,1.36,2.62,1,.799)
  hall.box(-6.32,1.149,.155,1.26,2.07,.102,oak)
  for(const y of [.61,1.89])hall.box(-6.32,y,.22,1.14,.074,.058,iron)
  const west=face(f,-13.72,.13,-pi/2)
  for(const x of [-1.88,1.84])lancet(west,x,2.79,.867,2.92,1,.73)
  const rear=face(f,-5.25,-6.52,pi)
  for(const x of [-2.61,0,2.61])lights(rear,x,1.77,2)
  masonry(f,-9.89,3.73,-3.91,1.3,9.79,1.28,stone)
  masonry(f,-9.89,9.18,-3.91,1.12,1.31,1.02,'#89513f',0,'brick')
  f.box(-9.89,9.79,-3.91,1.29,.184,1.21,stone)
  const v=face(f,9.09,0)
  block(v,0,0,16.38,9.61,6.64)
  pitch(v,0,6.64,0,16.38,9.61,4.49,roof,ash)
  for(const x of [-5.42,0,5.42]){
    const bay=face(v,x,4.805)
    pitch(face(bay,0,-1.49,pi/2),0,6.64,0,2.98,4.92,2.82,roof,ash)
    for(const k of sides)bay.beam(k*2.54,6.59,.106,0,9.49,.106,.188,trim)
    lights(bay,0,7.33,2,1.12)
    lights(bay,0,4.94,2,1.86)
    if(x<5)lights(bay,0,1.73,2,1.93)
    else{
      bay.box(0,1.51,.627,2.22,3.25,1.254,ash)
      lights(face(bay,0,1.254),0,1.68,3,2.09)
      for(const k of sides){
        const side=face(bay,1.67*k,.612,k*.817)
        side.box(0,1.47,-.356,1.74,3.29,.722,ash)
        lights(side,0,1.68,2,2.09)
      }
      bay.box(0,3.17,.659,3.45,.22,1.45,roof)
      bay.obstacle(0,.655,3.57,1.36)
    }
    const north=face(v,x,-4.805,pi)
    lights(north,0,4.91,2,1.78)
    if(x)lights(north,0,1.77,2,1.91)
    else{
      lancet(north,0,.07,1.61,2.97,1,.835)
      north.box(0,1.13,.176,1.51,2.23,.091,oak)
    }
  }
  for(const k of sides){
    v.box(7.52*k,10.69,0,1.19,3.43,1.17,stone)
    v.box(7.52*k,12.27,0,1.38,.242,1.35,trim)
    for(const j of sides)v.cyl(k*7.52+j*.271,12.59,0,.149,.189,.605,'#9a644a',9)
    const end=face(v,k*8.19,0,k*pi/2)
    for(const x of [-2.31,2.31])for(const y of [1.76,4.88])lights(end,x,y,2,1.65)
  }
  barn([-14930,-3161.64,-14924.23,-3164.42],6.45,3.4,2.34,roof)
  barn([-14917,-3171.28,-14909.62,-3175.36],4.64,3.45,2.23,roof)
  parcel([[-14931,-3166],[-14906,-3180],[-14899,-3173],[-14923,-3158]],gravel)
  path([[-14932,-3176],[-14914,-3167],[-14908,-3167],f.point(...v.point(0,-4.805))],2.63)
  path([f.point(...hall.point(-6.32,.04)),[-14913,-3141],[-14906,-3136]],1.28)
}

// School at the lane fork. SP36099–36110 0964, OS 25-inch 129,
// EA roof levels. Teaching-room glazing and joinery inferred.
function school(){
  const f=site(0,0,-14857,-3156,.213)
  block(f,0,0,9.24,18.41,4.39)
  pitch(face(f,0,0,pi/2),0,4.39,0,18.41,9.24,3.91,roof,ash)
  for(const k of sides){
    const flank=face(f,k*4.62,0,k*pi/2)
    for(const x of [-6.62,-2.34,2.17,6.52])lights(flank,x,2.417,4,2.61)
    const gable=face(f,0,9.205*k,k===1?0:pi)
    for(const x of [-2.49,2.49])lights(gable,x,2.36,3,2.59)
    lights(gable,0,5.61,2,1.22)
    for(const j of sides)gable.beam(j*4.69,4.36,.081,0,8.41,.081,.176,trim)
  }
  const porch=face(f,-6.813,5.88)
  block(porch,0,0,4.38,4.81,3.02)
  pitch(porch,0,3.02,0,4.38,4.81,2.26,roof,ash)
  const entry=face(porch,-2.19,0,-pi/2)
  lancet(entry,0,.06,1.41,2.94,1,.77)
  entry.box(0,1.12,.17,1.34,2.17,.103,oak)
  entry.sign('SCHOOL',0,3.41,.15,2.01,.412,trim,iron)
  path([f.point(...porch.point(-2.19,0)),[-14873,-3155],[-14869,-3179]],1.69)
}

export function coggesVillage(g){
  priory()
  school()
  stMary()
  lychgate()
  churchyard(g)
  churchLane(g)
}

function churchyard(g){
  parcel([[-14926,-3139],[-14912,-3136],[-14857,-3143],[-14854,-3129],
    [-14843,-3090],[-14879,-3081],[-14882,-3103],[-14923,-3096]],lawn)
  boundary([[-14935,-3170],[-14906,-3181],[-14847,-3173],[-14853,-3146]],1.38)
  boundary([[-14936,-3166],[-14924,-3139],[-14923,-3096],[-14886,-3103],
    [-14870,-3107],[-14854,-3129]],1.17)
  boundary([[-14853,-3142],[-14854,-3129]],1.22)
  boundary([[-14857,-3144],[-14881,-3145],[-14899,-3171],[-14899,-3176]],1.22)
  boundary([[-14926,-3139],[-14908,-3135],[-14904,-3138]],1.13)
  boundary([[-14887,-3102],[-14884,-3080],[-14843,-3090]],.92)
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
  path([[-14854,-3141],[-14862,-3135],[-14867,-3121],[-14870,-3108],[-14868,-3097]],1.23)
  path([[-14858,-3139],[-14878,-3136],[-14878,-3124]],1.24)
  for(const p of [[-14928,-3169,14],[-14934,-3163,8],[-14922,-3134,7],[-14914,-3123,9],
    [-14907,-3104,7],[-14882,-3139,8],[-14872,-3140,7],[-14866,-3132,6],
    [-14869,-3110,8],[-14861,-3115,12],[-14856,-3126,10],[-14851,-3099,8],
    [-14870,-3170,11],[-14880,-3158,8],[-14899,-3174,7]])tree(g,...p)
}

// Church Lane and Griffin Inn at the corner, OS 25-inch plots
// 167–170. Rubble cottages, gable returns and sign reconstructed.
// The short, offset frontages retain the side entrances into yards.
function churchLane(g){
  const slate='#596065'
  house([-14628,-3337,-14616,-3348],6.31,4.85,2.72,'wdww','www',slate)
  house([-14610.1,-3354,-14599,-3363.6],6.78,4.88,2.62,'wdw','www',roof)
  house([-14598,-3364.34,-14584,-3376.55],5.67,4.58,2.7,'wdwwd','www',roof)
  house([-14582.71,-3375.59,-14566.45,-3390.63],5.93,4.77,2.55,'wdwdwd','www',slate)
  house([-14563.85,-3391.35,-14553.63,-3400.64],7.29,5.17,3.06,'sds','sss',roof)
  const row=house([-14635.13,-3363.21,-14624.01,-3350.87],6.15,4.6,2.23,'wdwwd','www',slate)
  // Low plinth at the rear of the cottages above the brook.
  row.box(0,-2.08,-4.31,row.w,1.13,3.72,stone)
  barn([-14653.11,-3350.38,-14646.54,-3356.63],3.63)
  barn([-14552,-3404,-14546,-3409],5.14)
  house([-14544,-3411,-14532,-3422],6.19,4.81,2.79,'sds','sss',roof)
  house([-14522,-3423,-14530,-3407],5.65,5.25,2.84,'wwdww','wwww',roof)
  house([-14579,-3456,-14592,-3468],6.85,5.39,2.72,'sds','sss',roof)
  griffin()
  barn([-14576,-3445,-14584,-3435],5.03)
  barn([-14557,-3456,-14549,-3465],5.63)
  house([-14547,-3461,-14529,-3446],7.11,5.17,2.66,'wdwwdw','wwww',slate)
  house([-14528,-3445,-14509,-3430],6.49,5.26,2.98,'wwdwdw','wwww',roof)
  // The Smithy outshut behind the row is in coggesGardens.
  path([[-14581,-3450],[-14588,-3443],[-14595,-3431]],2.4)
  parcel([[-14650,-3361],[-14607,-3382],[-14578,-3405],[-14635,-3340]],lawn)
  boundary([[-14635,-3334],[-14658,-3359],[-14641,-3366]],1.02)
  boundary([[-14640,-3369],[-14619,-3379],[-14590,-3395]])
  boundary([[-14594,-3430],[-14565,-3413]])
  boundary([[-14678,-3296],[-14639,-3330]],1.03)
  boundary([[-14726,-3235],[-14689,-3270]],.93)
  parcel([[-14734,-3245],[-14771,-3282],[-14686,-3343],[-14654,-3319]],pasture)
  for(const p of [[-14735,-3249,7],[-14698,-3278,9],[-14681,-3295,8],[-14648,-3343,7],
    [-14619,-3378,7],[-14586,-3396,8],[-14585,-3420,7],[-14548,-3473,6]])tree(g,...p)
}

// NHLE 1288999, SP36434 09946. Four windows to Oxford Road.
// Retain late C19 dormer casements, left tripartite sashes, raised
// band and open pediment. Omit later secondary door. Sign inferred.
function griffin(){
  const f=house([-14554,-3442,-14568,-3452],6.38,5.66,3.24,'sdss','ssss',roof,'r')
  const x=-f.w/8
  f.box(0,2.911,.051,f.w,.164,.181,trim)
  for(const k of sides){
    f.box(x+k*.636,2.315,.188,.132,.328,.364,stone)
    f.beam(x+k*1.036,2.461,.227,x,2.843,.227,.127,trim)
    for(const y of [1.45,4.65]){
      framedSash(f.box,-3*f.w/8+k*.922,y,0,.551,1.41,glass,ivory,trim,1,4)
      f.box(-3*f.w/8,y+.803,.097,2.91,.163,.186,oak)
    }
  }
  for(let i=0;i<4;i++){
    const u=f.w*((i+.5)/4-.5)
    if(i>0)for(const y of [2.26,5.47]){
      if(i===1&&y<3)continue
      f.box(u,y,.072,1.571,.243,.164,ash)
      f.box(u,y,.114,.252,.319,.164,trim)
    }
  }
  for(const u of [-5.17,0,5.17]){
    const d=face(f,u,-.64)
    d.box(0,6.62,-.642,1.54,1.53,1.31,ash)
    pitch(face(d,0,-.691,pi/2),0,7.38,0,1.533,1.54,.74,roof,ash)
    framedSash(d.box,0,6.846,0,1.09,.86,glass,ivory,trim,4,2)
    d.box(0,6.846,.082,.081,.851,.086,ivory)
  }
  masonry(f,-f.w/2+.66,8.48,-3.19,1.17,3.54,.88,ash)
  masonry(f,-f.w/2+.66,10.52,-3.19,1.079,.794,.796,'#8b4f36',0,'brick')
  f.box(-f.w/2+.66,10.92,-3.19,1.229,.139,.921,trim)
  f.sign('GRIFFIN INN',1.28,3.298,.167,4.52,.559,'#304636',trim)
}
