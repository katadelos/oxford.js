import {site} from '../../core/site.js'
import {masonry} from '../../architecture/materials.js'
import {arch,door,face,iron,lead,oak,opening,pi,pitch,run,sides,stack,trim} from '../../architecture/range.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {boundary,buff,gable,house,lime,outbuilding,sash,shell,stone,tile} from '../east/oldHeadingtonFabric.js'
import {tree} from '../../landscape/trees.js'
import {lawn,parcel,path} from '../../landscape/cover.js'

// NHLE 1053559, Bampton Community Archive 2023.4970 (Church Green)
// and 2022.3839 (spire seen from NE, c.1970). OS SP3103. EA 1 m
// DSM minus DTM, E430850–432000 N202700–203800: nave 12.8 m, low
// aisle roofs 6 m, transepts 10.5 m. No 1908 north chapel window.
const pale='#cfbfa4',ash='#bcaa8c'
function crossing(f){
  // Giles, History of the Parish and Town of Bampton, 1848, gives
  // c.65 ft to the bell stage. LiDAR resolves 37.7 m on the spire.
  // Top few metres, weathercock and the four figures are interpretive.
  masonry(f,0,9.3,0,7.14,21.2,7.14,stone)
  f.block(0,0,7.14,7.14)
  for(const [y,w] of [[12.47,7.49],[18.52,7.56],[19.64,7.74],[19.91,7.92]])
    f.box(0,y,0,w,.22,w,pale)
  f.cyl(0,31.32,0,.13,3.84,22.65,ash,8,0,0,pi/8)
  for(let j=0;j<8;j++){
    const rib=face(f,0,0,(j+.5)*pi/4)
    rib.beam(0,20,3.87,0,42.6,.126,.074,pale)
  }
  for(let j=0;j<4;j++){
    const wall=face(f,0,0,j*pi/2),stage=face(wall,0,3.57)
    for(const k of sides){
      lancet(stage,k*.87,13.34,1.32,4.82,1,.73,true)
      stage.box(k*.87,15.51,.25,1.48,.17,.16,trim)
    }
    for(let i=-5;i<=5;i++)arch(stage,i*.613,18.94,.29,.36,.104,.107,pale)
    // Gabled paired lucarnes and the diagonal flying buttresses.
    wall.box(0,21.48,2.95,2.09,3.25,1.11,ash)
    pitch(face(wall,0,2.94,pi/2),0,23.06,0,1.29,2.23,1.54,tile,ash)
    for(const k of sides)lancet(face(wall,0,3.52),k*.452,20.22,.59,2.74,1,.69,true)
    const pier=face(f,0,0,(j+.5)*pi/2)
    for(const k of sides)for(const r of sides)
      pier.cyl(k*.19,21.71,4.5+r*.19,.159,.206,3.64,pale,7)
    pier.beam(0,22.95,4.55,0,24.33,2.95,.35,buff)
    pier.box(0,23.57,4.5,.89,.24,.89,pale)
    pier.cyl(0,24.42,4.5,.18,.34,1.55,buff,9)
    pier.ball(0,25.34,4.5,.21,.28,.23,pale)
    pier.box(0,24.64,4.69,.34,.48,.16,ash)
  }
  f.cyl(0,43.21,0,.029,.071,1.53,iron,8)
  f.ball(0,42.66,0,.19,.2,.19,buff)
  f.box(0,43.57,0,1.32,.07,.07,iron)
}

function buttress(f,x,h){
  for(const [y,w,d] of [[.29,.77,.87],[.77,.61,.61]]){
    const m=h*(y<.5?.58:.38)
    f.box(x,h*y-.35,d/2-.04,w,m+.7,d,buff)
    f.box(x,h*y+m/2,d/2-.02,w+.08,.164,d+.09,pale,0,0,.26)
  }
  f.obstacle(x,.396,.77,.82)
}

function stMary(){
  const f=site(0,0,-19733.74,3173.03,-.156)
  crossing(f)
  const nave=face(f,-13.82,4.12)
  nave.w=20.5
  shell(nave,8.24,8.82,4.06,stone,tile)
  const chancel=face(f,9.63,3.41)
  chancel.w=12.12
  shell(chancel,6.82,7.02,3.72,stone,tile)
  lancet(chancel,2.53,1.79,2.24,4.32,3,1.41)
  const west=face(f,-24.07,0,-pi/2),east=face(f,15.69,0,pi/2)
  for(const end of [west,east]){
    const w=end===west
    lancet(end,0,w?5.37:1.55,4.32,w?5.53:6.81,5,2.47)
    for(const k of sides)buttress(end,k*(w?3.73:3.04),w?8.08:6.51)
  }
  const porch=face(west,0,1.69)
  porch.w=4.41
  shell(porch,1.69,3.48,1.74,buff)
  lancet(porch,0,.03,2.31,3.62,1,1.28)
  for(const k of sides)lancet(porch,k*1.76,1.32,.5,1.4,1,.36)
  for(const k of sides){
    const end=face(f,0,13.87*k,k>0?0:pi)
    end.w=7.37
    shell(end,10.3,9.44,1.02,stone,lead)
    end.box(0,9.68,-5.15,7.51,.62,10.5,ash)
    end.box(0,10.01,-5.15,7.64,.14,10.61,pale)
    lancet(end,0,4.16,4.05,4.98,k>0?4:3,1.27)
    end.box(0,1.25,.023,1.87,2.5,.12,oak)
    end.ball(0,2.47,.025,.935,.944,.053,oak)
    for(const r of [1.03,1.27]){
      arch(end,0,2.43,r,r,.17,.17,pale)
      for(const d of sides)end.cyl(d*r,1.27,.17,.12,.136,2.51,pale,9)
    }
    for(const j of sides){
      buttress(end,3.18*j,8.54)
      const flank=face(end,3.68*j,-5.15,j*pi/2)
      for(const x of sides)lancet(flank,x*2.39,6.91,2.19,2.06,3,.48)
    }
    const aisle=face(f,-13.83,7.91*k,k>0?0:pi)
    masonry(aisle,0,2.1,-1.89,20.48,6.82,3.78,stone)
    aisle.block(0,-1.89,20.48,3.78)
    aisle.box(0,6.2,-1.92,20.6,.17,4.16,lead,0,0,.342)
    aisle.box(0,5.62,.04,20.74,.45,.46,buff)
    aisle.box(0,5.91,.043,20.86,.13,.56,trim)
    for(let i=0;i<4;i++){
      const x=(i-1.5)*5.11
      if(i!==1||k<0)lancet(aisle,x,1.49,2.16,3.49,3,1)
    }
    for(let i=-2;i<=2;i++)buttress(aisle,i*5,5.38)
    const chapel=face(f,6.81,7.34*k,k>0?0:pi)
    chapel.w=6.25
    shell(chapel,3.93,5.57,.91,buff,lead)
    if(k>0){
      opening(chapel,0,3.02,4.13,2.72,6)
      for(let i=0;i<6;i++)arch(chapel,(i-2.5)*.69,4.07,.32,.31,.17,.097,trim)
      chapel.box(0,5,.05,6.37,.23,.32,pale)
    }
  }
  // C15 two-stage porch. Shallow eastern vestry tucked under the chancel.
  const south=face(f,-16.35,11.31)
  south.w=4.67
  shell(south,3.4,5.14,1.88,stone,tile)
  lancet(south,0,.01,2.42,3.69,1,1.23)
  lancet(south,0,4.14,1.1,1.77,2,.61)
  const vestry=face(f,12.71,-6.76,pi)
  vestry.w=5.49
  shell(vestry,3.35,3.99,1.05,stone,lead)
  opening(vestry,0,2.36,2.28,1.62,3)
}

// Former free school at the southern end of Church Green, NHLE 1053565.
// No modern dormer. T-plan, the gable towards Church View and two
// gables facing the school yard. SP 31295 03237.
function freeSchool(){
  const f=run(-19718.4,3268,-19700.1,3263.9)
  const rear=shell(f,7.36,3.91,3.56,buff,tile)
  for(const x of [-6.22,0,6.22])opening(f,x,1.99,2.71,1.98,3,1)
  for(const k of sides){
    gable(f,3.06*k,3.32,3.79,2.64,buff,2.94)
    opening(face(f,3.06*k,.14),0,4.53,1.46,1.31,2)
    stack(f,k*8.43,7.41,-3.6,2,buff)
  }
  door(f,-3.23,1.09,2.16)
  const side=face(f,f.w/2,-3.68,pi/2)
  opening(side,0,1.98,3.36,1.93,4)
  opening(side,0,4.91,2.43,1.66,3)
  const turret=face(rear,0,3.51)
  turret.w=4.67
  shell(turret,3.51,5.61,2.1,buff,tile)
  door(turret,0,1.15,2.18)
  opening(turret,0,3.81,1.51,1.31,2)
  boundary([[-19702,3257],[-19705,3247],[-19707,3242]],1.64)
  path([[-19704,3266],[-19690,3263]],1.45)
}

export function bamptonChurch(s){
  stMary()
  freeSchool()
  // OS graveyard, gates, greens and the path to the Deanery. Burial
  // rows are indicative. Leave clear routes to the four doors.
  parcel([[-19809,3156],[-19707,3146],[-19695,3205],[-19702,3246],[-19724,3218],[-19805,3236]],lawn)
  path([[-19710,3209],[-19731,3190],[-19732,3186]],1.87)
  path([[-19736,3194],[-19747,3185],[-19761,3180],[-19768,3165],[-19768,3151]],1.46)
  path([[-19706,3207],[-19736,3194],[-19746,3188]],1.65)
  path([[-19704,3143],[-19717,3148],[-19739,3156],[-19737,3161]],1.73)
  path([[-19703,3204],[-19712,3175],[-19717,3148]],1.28)
  boundary([[-19708,3150],[-19702,3176],[-19701,3202]],1.08)
  boundary([[-19707,3207],[-19724,3215],[-19772,3222],[-19811,3227]],.97)
  boundary([[-19713,3146],[-19758,3151],[-19763,3152]],1.29)
  boundary([[-19771,3153],[-19809,3157],[-19806,3184]],1.13)
  for(let j=0;j<7;j++)for(let i=0;i<6;i++){
    if((j*6+i)%7===3)continue
    const a=-19782+i*3.86+j*.47,b=3192+j*3.66-i*.74
    const slab=run(a,b,a+.12,b+.74),h=.74+((i+j)%4)*.133
    slab.box(0,h*.5-.23,0,.73,h+.46,.17,buff)
    slab.ball(0,h,0,.357,.21,.085,buff)
    slab.box(0,.07,-.83,.76,.19,1.71,pale)
    slab.obstacle(0,0,.74,.17)
  }
  for(const p of [[-19778,3176,11.4],[-19757,3209,9.7],[-19719,3189,6.1],
    [-19710,3232,13.7],[-19703,3220,7.9],[-19716,3156,5.6],[-19793,3213,11.1]])tree(s,...p)
  // Churchgate, the vicarage and Deanery, SP 31170 03310. Rear
  // elevations and the layout of the ranges round the farm inferred.
  const gate=house(-19725,3222,-19744,3228,9.04,6.71,3.62,buff,1,'villa')
  gable(gate,-3.21,5.42,6.58,3.2,stone)
  outbuilding(-19743,3240,-19737,3239,3.66)
  boundary([[-19720,3217],[-19714,3245],[-19738,3250],[-19755,3255]],1.69)
  path([[-19731,3224],[-19732,3216],[-19723,3214]],1.84)
  const dean=run(-19833,3182,-19814,3177)
  shell(dean,8.31,6.89,4.14,stone,tile)
  for(const k of sides){
    const end=face(dean,k*7.06,8.08)
    end.w=5.46
    shell(end,8.08,6.33,3.64,stone,tile)
    gable(end,0,5.43,6.29,3.65,buff)
    opening(end,0,4.81,2.4,1.69,3)
    opening(end,0,1.79,2.49,2.03,4)
    stack(dean,6.05*k,10.34,-4.1,3,buff)
  }
  door(dean,-.89,1.32,2.91)
  for(const x of [-3.46,-.92,1.66,3.49])sash(dean,x,5.18,1.12,1.71)
  path([[-19827,3180],[-19829,3195],[-19837,3200]],2.4)
  house(-19783,3124,-19786,3102,8.4,6.41,3.71,buff,1,'villa')
  house(-19782,3129,-19771,3125,6.5,6.06,3.21)
  house(-19752,3125,-19742,3122,6.4,5.56,3,stone,2)
  house(-19724,3134,-19737,3111,6.2,5.12,3,stone,3)
  outbuilding(-19857,3198,-19861,3178,8.8,4.06)
  outbuilding(-19871,3180,-19878,3182,7.93)
  outbuilding(-19863,3171,-19844,3166,6.5)
  outbuilding(-19841,3158.92,-19846,3140,6.1)
  outbuilding(-19853,3148,-19864,3150,8.28)
  boundary([[-19778,3137],[-19740,3130],[-19739,3127]],1.59)
}
