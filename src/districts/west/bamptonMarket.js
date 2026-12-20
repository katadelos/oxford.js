import {masonry} from '../../architecture/materials.js'
import {arch,door,face,iron,oak,opening,pane,passage,pi,pitch,run,sides,slate,stack,trim} from '../../architecture/range.js'
import {bay,boundary,brick,buff,gold,green,house,lime,outbuilding,reed,sash,shell,sign,stone,tile} from '../east/oldHeadingtonFabric.js'
import {gravel,parcel,path} from '../../landscape/cover.js'

// Market Place c.1905. Bampton Community Archive 2025.8128, photographs
// 2–4 and 7–8. Views from Cheapside, from Bridge Street and across the
// square to the Talbot. OS 25-inch SP3103 is later: keep the original
// arcade, omit the 1906 extension, clock and war memorial. NHLE 1198742.
// EA 1 m DSM: surviving hall ridge 9.3 m, Talbot 8–9, balcony house 11.
function townHall(){
  const f=run(-19526.6,3319.9,-19511.6,3319.5),d=7.48
  masonry(f,0,5.41,-d/2,15,3.4,d,buff,0,'ashlar')
  f.footprint(0,-d/2,15,d)
  pitch(f,0,7.1,-d/2,15.33,d,2.15,slate,buff)
  pitch(face(f,0,-d/2,pi/2),0,7.1,0,7.97,7.42,2.19,slate,buff)
  for(const k of sides){
    const walls=[face(f,0,(k-1)*d/2,k===1?0:pi),face(f,k*7.5,-d/2,k*pi/2)]
    for(const [index,wall] of walls.entries()){
      const end=index===1,w=end?d:15
      for(let j=0;j<(end?2:4);j++){
        const bay=face(wall,(j-(end?.5:1.5))*3.75,0)
        bay.w=3.75
        passage(bay,.57,3.76,1.28,2.06,1.28,buff)
        bay.box(0,3.39,.189,.29,.41,.19,lime)
      }
      wall.box(0,3.78,.086,w+.13,.23,.27,trim)
      for(const k of sides){
        wall.box(3.48*k,5.49,.087,.54,3.36,.26,buff)
        for(let j=0;j<8;j++)wall.box(3.5*k,4+j*.42,.16,.46+(j%2)*.15,.39,.21,trim)
        wall.beam(3.88*k,7.17,.279,0,9.44,.279,.22,trim)
        if(!end){
          wall.box(5.65*k,6.96,.104,3.87,.25,.29,trim)
          wall.box(5.65*k,5.39,.09,1.64,1.14,.15,trim)
          wall.box(5.65*k,5.39,.17,1.39,.95,.051,'#b9a589')
        }
      }
      for(const x of [-1.49,0,1.49]){
        wall.box(x,5.64,.067,.86,2.14,.15,{inset:pane})
        wall.ball(x,6.71,.062,.43,.43,.078,pane)
        for(const k of sides)wall.box(x+k*.491,5.68,.16,.145,2.11,.17,trim)
        arch(wall,x,6.71,.49,.49,.157,.15,trim)
        wall.box(x,5.69,.16,.047,2.2,.082,lime)
        for(let j=0;j<4;j++)wall.box(x,4.96+.54*j,.161,.84,.04,.067,lime)
        wall.box(x,4.53,.14,1.25,.13,.27,trim)
      }
    }
  }
  // The shuttered fire-engine bay at the east end. Keep the remaining
  // crossings clear beneath the first-floor assembly room.
  f.box(5.62,1.59,-3.74,2.94,4.13,6.38,oak)
  f.obstacle(5.62,-3.74,2.94,6.38)
  for(const k of sides){
    const end=face(f,7.1,-3.74,pi/2)
    end.box(k*1.86,1.39,.02,2.71,3.8,.29,green)
    for(const y of [.64,2.26])end.box(1.86*k,y,.196,2.43,.11,.09,iron)
  }
}

function trade(f,x,z,label,bg=green){
  const post=face(f,x,z)
  post.box(0,3.85,.88,.08,.096,1.96,iron)
  post.beam(0,3.11,0,0,3.85,.94,.073,iron)
  for(const k of sides){
    post.box(0,3.69,1.23+k*.46,.046,.39,.047,iron)
    post.sign(label,k*.068,3.07,1.23,1.29,.81,bg,gold,k*pi/2)
  }
  post.box(0,3.08,1.23,.12,.88,1.35,bg)
}
function attic(f,x,h){
  const a=face(f,x,-.93)
  a.box(0,h+1.03,-.62,1.61,1.74,1.58,buff)
  a.box(0,h+2.07,-.85,1.85,.17,2.7,tile,0,0,.277)
  opening(face(a,0,.18),0,h+1.16,1.11,1.04,2)
}

// Talbot Inn, NHLE 1283971. The projecting assembly over the coaching
// passage and the low iron fence survive in the archive's NE view.
function talbot(){
  const inn=run(-19531,3344.4,-19541.2,3355.35)
  shell(inn,8.27,5.38,3.19,buff,tile)
  for(const x of [-5.16,-.81,3.69])opening(inn,x,4.06,1.73,1.29,3)
  door(inn,-.81,1.21,2.34,green)
  for(const k of sides){
    attic(inn,k*4.37,5.31)
    stack(inn,k*6.56,8.23,-4.1,3,stone)
    inn.beam(-.81,3.36,.75,-.81+k*1.07,2.71,.75,.146,trim)
    inn.box(-.81+k*.93,1.35,.68,.115,2.7,.13,green)
    inn.box(-.81+k*.52,3.05,.32,1.32,.13,1.28,slate,0,-k*.55)
  }
  bay(inn,2.97,2.91,3.37)
  opening(inn,-5.07,1.51,1.96,1.23,3)
  const coach=run(-19524.6,3340.5,-19530,3343.8)
  coach.box(0,4.16,-3.14,coach.w,2.89,6.28,buff)
  pitch(coach,0,5.61,-3.14,coach.w,6.28,2.41,tile,stone)
  for(const k of sides){
    coach.box(2.16*k,.99,-3.14,1.97,3.68,6.28,stone)
    coach.block(2.16*k,-3.14,1.97,6.28)
    sash(coach,k*1.68,4.19,1.4,1.4)
    coach.box(1.35*k,1.27,.08,.24,3.17,.21,oak)
  }
  boundary([[-19528,3339.5],[-19531,3341.4],[-19535,3345.4]],.27,true)
  boundary([[-19536.4,3347.1],[-19542.8,3354.4],[-19545.7,3358.8]],.27,true)
  const pole=run(-19538.41,3344,-19539.01,3344.67)
  pole.box(0,1.83,0,.23,4.72,.23,lime)
  pole.obstacle(0,0,.24,.24)
  pole.box(0,3.87,0,1.76,.17,.24,lime)
  for(const k of sides){
    pole.beam(0,2.94,0,k*.77,3.85,0,.096,lime)
    pole.sign('TALBOT',0,4.39,k*.114,1.49,.69,lime,iron,k<0?pi:0)
  }
  pole.box(0,4.39,0,1.58,.82,.21,lime)
  pole.box(0,4.84,0,1.72,.12,.37,oak)
  house(-19541.2,3355.35,-19546.35,3361.1,7.86,5.47,2.69)
  const hotel=run(-19547.2,3362.5,-19553.4,3373)
  shell(hotel,9.96,8.67,2.23,stone,slate,true)
  for(const x of [-4.31,0,4.31]){
    for(const y of [4.53,7.31])sash(hotel,x,y,1.36,1.85)
    if(x)bay(hotel,x,3,2.72)
    else door(hotel,x,1.27,2.47)
  }
  for(const y of [3.37,6.27]){
    hotel.box(0,y,.51,11.81,.15,1.12,iron)
    hotel.box(0,y+.85,1.01,11.81,.069,.093,iron)
    for(let i=-31;i<=31;i++)hotel.box(i*.19,y+.44,1.01,.039,.84,.05,iron)
  }
  for(const k of sides)stack(hotel,k*4.37,10.35,-4.23,4,buff)
  outbuilding(-19533,3365,-19521,3358,4.16,4.49)
  outbuilding(-19518,3367,-19529,3375,6.36)
  outbuilding(-19531,3383,-19538,3371,4.17)
}

function shop(a,b,A,B,d,h,r,c=stone,label=''){
  const f=run(a,b,A,B),u=f.w/3
  shell(f,d,h,r,c,tile)
  const frame=label?green:oak
  for(let j=-1;j<=1;j++){
    sash(f,j*u,h-1.23,1.19,1.53)
    if(!j)door(f,0,1.14,2.39,frame)
    else{
      const w=f.w/2-1.14
      f.box(j*(f.w/4+.29),1.32,.155,w+.23,2.68,.29,frame)
      opening(face(f,0,.293),j*(f.w/4+.29),1.52,w-.17,1.76,4,1,trim)
      stack(f,j*(f.w/2-.54),h+r-.43,-d/2,2,brick)
    }
  }
  f.box(0,2.94,.23,f.w-.14,.61,.46,frame)
  f.box(0,3.29,.23,f.w+.05,.13,.74,trim)
  if(label)sign(face(f,0,.34),label,f.w-.61)
  return f
}

function square(){
  parcel([[-19541,3266],[-19471,3286],[-19457,3293],[-19495,3326],
    [-19526,3340],[-19548,3343],[-19545,3306]],gravel)
  townHall()
  talbot()
  // South-east corner ranges and the shop with two dormers.
  // NHLE 1367673, 1283679 and 1198793. Indistinct fascias left blank.
  const draper=shop(-19511.7,3335.6,-19524.5,3340.47,7.68,5.71,3.06,buff)
  for(const k of sides)attic(draper,k*2.77,5.72)
  house(-19495,3331.7,-19511.4,3335.53,7.57,5.8,3.36,stone,2)
  outbuilding(-19493.9,3340,-19486.8,3350.3,3.13)
  outbuilding(-19502,3359,-19497,3367,4.68)
  house(-19474,3329.9,-19485.1,3332.65,8.3,5.69,3.1,buff,1,'villa')
  house(-19467.7,3319.1,-19474,3329.7,7.31,6.63,2.95)
  house(-19458.5,3310.3,-19465.9,3318.1,7.63,5.84,3.09,lime)
  outbuilding(-19459,3321,-19452,3334,4.2)
  house(-19431.5,3304,-19448.8,3310.1,8.14,5.69,2.94,stone,2)
  outbuilding(-19429.6,3312,-19427.2,3319,5.16)
  outbuilding(-19433,3331,-19426.1,3345,7.13)
  // P.O. marked on the west side, not the later premises to the east.
  house(-19550.2,3333.8,-19547.83,3325.44,9.13,5.93,2.94,stone,1,'villa')
  house(-19546.21,3322.7,-19546,3314.06,8,5.18,2.62,buff)
  shop(-19546,3313.3,-19546.6,3303.2,9.84,5.46,2.54,stone)
  shop(-19548.55,3303.1,-19549,3290.1,9.78,5.31,2.36,stone,'POST OFFICE')
  const box=run(-19547.6,3304,-19547.6,3303)
  box.cyl(0,.52,0,.291,.281,1.34,'#983631',12)
  box.cyl(0,1.22,0,.23,.35,.13,'#752a24',12)
  box.box(0,1.02,.29,.25,.058,.06,iron)
  box.obstacle(0,0,.56,.56)
  house(-19549.5,3290,-19551,3280,6.5,5.45,2.7)
  outbuilding(-19559,3295,-19580,3296,4.63)
  outbuilding(-19583,3336.8,-19560,3334.7,6.1)
  outbuilding(-19574,3321,-19577,3306,4.29)
  // North island between the two market approaches, OS before the
  // removal of the southeastern end. Courtyard entered from the west.
  house(-19536.5,3286.4,-19532.9,3287.3,13.93,5.51,2.7,buff)
  house(-19532.9,3287.3,-19519.8,3290,7.9,5.24,2.91,stone,2)
  shop(-19513.6,3291.8,-19505.4,3293.4,9.04,5.91,2.87,buff)
  const corner=house(-19505.4,3293.4,-19490.9,3296.1,9.27,5.57,2.7,stone,1,'bay')
  for(const k of sides)attic(corner,k*3.34,5.46)
  house(-19490,3277,-19504,3274.53,8.01,5.78,3.17)
  outbuilding(-19518.3,3279.7,-19509.2,3281.9,4.32)
  path([[-19521,3283],[-19518,3295]],2.07)
}

// High Street from the east, BCA 2018.1443. Thatched corner and
// T W Pembrey's signs opposite the New Inn. Later rear additions
// and the precise distribution of shop space are uncertain.
function highStreet(){
  house(-19469,3276.3,-19461.7,3278.4,6.42,4.42,2.81)
  house(-19461.1,3278.4,-19442,3281.7,8.1,5.57,2.91,buff,2)
  house(-19441.9,3281.7,-19429.7,3283.2,9.53,5.78,2.95)
  house(-19429.7,3283.2,-19420.3,3284,11.22,5.46,2.61,lime)
  house(-19420.3,3284,-19401,3285.8,8.2,5.22,2.87,stone,3)
  house(-19401,3285.8,-19392,3286.7,10.21,5.71,2.68)
  const outfitter=shop(-19392,3286.7,-19380.4,3287.45,7.3,5.77,2.73,stone,'T. W. PEMBREY')
  outfitter.box(0,3.53,.58,2.39,.11,1.11,slate,0,0,.24)
  const end=run(-19380.4,3287.45,-19366,3289.41)
  shell(end,7.41,4.22,3.31,buff,reed)
  for(const x of [-5.08,-1.39,2.63,5.43]){
    if(x===-1.39)door(end,x,1.07,2.26)
    else opening(end,x,1.54,1.71,1.6,2)
    opening(end,x,3.61,.91,.86,2)
  }
  sign(end,'T. W. PEMBREY',7.43,4.63,-.73)
  stack(end,-5.61,7.16,-3.72,5,buff)
  outbuilding(-19380,3261,-19393,3261,5.3)
  outbuilding(-19360,3264,-19374,3266,3.82)
  outbuilding(-19421,3263,-19436,3262,4.68)
  house(-19351.3,3289,-19335,3290.4,8.46,5.56,2.91,stone,2)
  house(-19335,3291.1,-19320.7,3297,9.11,5.06,3.54,buff)
  // Opposite. Distinct door and hanging board, brewery advertising
  // over a lighter brick and stone elevation.
  house(-19399.5,3300.6,-19422.7,3302.9,7.69,5.48,2.98,stone,3)
  house(-19372,3305.2,-19390,3303.1,8.18,5.67,2.9,lime,2)
  house(-19359.37,3308.1,-19371.4,3305.2,7.48,5.63,2.81,stone,2)
  const inn=run(-19338.1,3316.7,-19357.51,3309)
  shell(inn,7.12,5.39,2.62,buff,slate)
  for(let i=-2;i<=2;i++){
    if(i)opening(inn,i*4.23,1.37,2.01,1.37,3)
    else door(inn,0,1.21,2.44,oak)
    if(i)opening(inn,i*4.23,4.06,1.4,1.31,2)
  }
  inn.box(0,4.07,.096,6.31,1.94,.24,oak)
  inn.sign("CLINCH'S ENTIRE",0,4.52,.226,6.15,.83,lime,iron)
  inn.sign('EAGLE BREWERY · WITNEY',0,3.62,.226,6.15,.93,lime,iron)
  trade(inn,-3.17,.02,'NEW INN',oak)
  for(const k of sides)stack(inn,9.27*k,7.91,-3.56,3,buff)
  outbuilding(-19360,3348,-19358,3323,5.46,3.09)
  outbuilding(-19368,3331,-19374,3331,7.18)
  house(-19314,3327.5,-19320.7,3323.8,6.9,5.12,3.26)
  house(-19306.5,3304,-19294,3309.2,7.69,4.97,3.51,stone,2)
  house(-19294,3309.2,-19282,3314.4,6.96,5.19,3.14,buff,1,'thatch')
  boundary([[-19336,3318.1],[-19340,3338],[-19342,3348]],1.52)
  boundary([[-19328,3319.4],[-19323,3331.2],[-19326,3347]],1.25)
}
export function bamptonMarket(){
  square()
  highStreet()
}
