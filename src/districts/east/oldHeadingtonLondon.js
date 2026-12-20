import {site} from '../../core/site.js'
import {masonry} from '../../architecture/materials.js'
import {face,run,opening,stack,door,trim,iron,oak,slate,pi,sides} from '../../architecture/range.js'
import {tree} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {stone,buff,brick,red,lime,tile,green,shell,house,sign,boundary,gable,bay,sash,outbuilding,belt} from './oldHeadingtonFabric.js'

// London Road c.1907. Jenkins, Headington History, White Horse and
// Britannia postcards c.1905, Royal Standard history and OS 25-inch
// plots 198, 202–204. Keep the first two inns on either side of Lime
// Walk separate from the 1930s rebuilds. Lost elevations inferred.
function turnpike(s){
  const horse=run(2965.9,-334,2979.57,-340.6)
  shell(horse,8.2,4.38,2.54,lime,slate)
  for(const x of [-4.54,0,4.54]){
    gable(horse,x,3.21,4.17,1.82,lime)
    opening(face(horse,0,.21),x,4.54,1.31,1.21,3)
  }
  for(const x of [-5.27,-2.15,4.33])opening(horse,x,1.48,1.64,1.32,3)
  horse.box(-3.68,2.81,.63,6.67,.15,1.72,tile,0,0,.49)
  door(horse,1.02,1.03,2.18,green)
  stack(horse,4.53,6.97,-4.07,3,brick)
  outbuilding(2958,-330.1,2965.9,-334,5.41)
  const post=site(0,0,2979.53,-333,-1.99)
  post.box(0,1.42,0,.176,3.51,.18,lime)
  post.obstacle(0,0,.18,.18)
  post.box(0,3.49,0,1.73,1.6,.18,lime)
  for(const k of sides)sign(face(post,0,0,k<0?pi:0),'WHITE HORSE',1.6,3.52)
  boundary([[2980,-340.03],[2996,-346.51],[3026,-362.61]],.93)
  tree(s,2989,-346.6,15)
  house(3007,-375.33,3022.34,-383.8,12.96,6.57,3.49,red,2,'bay')
  outbuilding(2941.28,-316.5,2948.75,-320.81,8)
  house(3117,-350.49,3095.96,-340.68,11.42,6.28,2.7,red,1,'villa')
  house(3179.3,-339.76,3162.65,-331.61,9.48,6.1,2.59,buff,1,'villa')
  house(3183,-419.5,3173.81,-415.09,8.66,5.92,2.63,red)
  house(3202.63,-429.86,3193.84,-425.47,8.63,4.82,3.14,brick)
  house(3266.02,-451.51,3250.99,-444.25,17.06,7.29,2.61,buff,1,'villa')
  house(3253.76,-505.92,3264.46,-508.55,20,5.68,2.38,lime,1,'villa')
  outbuilding(3254,-530.18,3279.46,-539.44,5.08)
  boundary([[3187,-428.4],[3190.62,-429.96]],.98)
  boundary([[3204,-437.61],[3242,-456.91],[3260,-466.25]],1.18)
  boundary([[3205,-453.9],[3224,-465.3],[3267,-487.9]],1.11)
  belt(s,[[3012,-357],[3102,-410],[3248,-501]],12.2,19)
  belt(s,[[3118,-365],[3153,-384],[3186,-364]],9,14)
  tree(s,3266.1,-480.7,11)

  const inn=run(3346.63,-511.66,3336.98,-505.67)
  const rear=shell(inn,11.74,5.64,3.94,lime,slate,true)
  const side=face(inn,inn.w/2,-5.87,pi/2)
  for(const f of [inn,rear,side]){
    for(const x of [-3.84,0,3.84]){
      if(x)sash(f,x,1.45,1.19,1.52,3)
      else door(f,0,1.18,2.33,green)
      sash(f,x,4.41,1.07,1.49,3)
    }
    f.box(0,3.01,.09,11.77,.34,.21,red)
  }
  sign(inn,'BRITANNIA INN',5.02,3.07)
  sign(side,'BRITANNIA INN',5.26,3.07)
  const dormer=face(side,0,-1.83)
  dormer.box(0,6.72,-.62,1.33,1.48,1.75,buff)
  sash(face(dormer,0,.27),0,6.7,.89,.97)
  gable(dormer,0,1.61,7.39,.53,buff,2.1)
  for(const k of sides)stack(inn,k*4.34,7.31,-5.86,3,red)
  outbuilding(3356.76,-487.39,3346.39,-503.98,5.11,4.22,1.76)
  outbuilding(3337.23,-490.98,3347.09,-497.55,7.69,3.91,2.31)
  parcel([[3322,-495],[3352,-511],[3363,-489],[3339,-477]],gravel)
  boundary([[3323,-494.28],[3330,-468.32],[3339,-457.98]],1.16)

  house(3369.66,-523.21,3361.96,-519.32,8.8,5.87,2.17,brick)
  const standard=house(3379.12,-527.49,3369.71,-523.2,11.88,5.92,2.53,buff)
  sign(standard,'ROYAL STANDARD',6.75,3.06)
  house(3429.35,-554.43,3400.95,-539.89,9.08,6.32,2.86,buff,4)
  house(3443.81,-560.48,3434.51,-555.89,8.1,6.26,2.26,red,1,'bay')
  house(3469.93,-568.95,3460.69,-565.14,13.53,6.01,3.03,red)
  house(3353.52,-548.07,3363.68,-552.63,6.59,4.11,2.18,stone)
  boundary([[3380.2,-528.13],[3384.4,-530.06]],.77)
  boundary([[3394.88,-536.27],[3398.39,-537.86]],.88)
}

// Westbourne Terrace retains domestic gardens. Jenkins, London Road east
// c.1907 and the two directions at High Bush Cross c.1910. The still vacant
// SW plot later held the 1915 Post Office. The 1892 Co-op and Prior's
// cycle works are on opposite ends of Holyoake Terrace.
function crossroads(s){
  for(const [a,b,A,B] of [[3507.3,-589.29,3495.04,-583.06],[3527.22,-597.95,3513.42,-591.81]]){
    const pair=run(a,b,A,B)
    shell(pair,11.86,5.88,2.36,brick,slate)
    for(const k of sides){
      const x=k*pair.w*.29
      gable(pair,x,pair.w*.46,5.91,3.76,brick,6)
      bay(pair,x,5.61,3.03)
      opening(face(pair,0,.19),x,7.05,1.11,1.5,2,1,lime)
      door(pair,k*.91,1.14,2.34,green)
      sash(pair,k*.96,4.38,1,1.48)
      stack(pair,k*(pair.w*.5-.74),8.03,-6.14,4,red)
    }
  }
  boundary([[3490,-584.4],[3510,-594.5],[3529.51,-604.37],[3548.63,-613.19],[3562.62,-585]],.81,true)
  parcel([[3530,-604],[3550,-613],[3560,-587],[3541,-579]],lawn)
  tree(s,3547.62,-596.4,8.17)
  tree(s,3538.74,-626.93,15)
  const coop=run(3575.39,-622.54,3563.47,-617.41)
  shell(coop,10.71,6.79,2.08,red,slate,true)
  const end=face(coop,coop.w/2,-5.35,pi/2)
  for(const f of [coop,end]){
    for(const x of [-3.7,.01,3.7])sash(f,x,5.17,1.17,1.84)
    f.box(0,3.48,.1,10.62,.24,.24,trim)
    f.box(0,.36,.08,10.66,.18,.27,buff)
    for(const x of [-4.14,3.95])sash(f,x,1.78,1.53,1.94)
  }
  opening(coop,0,1.74,4.81,2.23,4,1,green)
  sign(coop,'CO-OPERATIVE SOCIETY',5.63,3.37)
  const corner=face(coop,coop.w/2-.71,-.71,pi/4)
  masonry(corner,0,3.33,1.08,2.6,6.93,.52,brick,0,'brick')
  corner.obstacle(0,.77,2.66,1.24)
  const f=face(corner,0,1.37)
  door(f,0,1.58,2.83,green)
  sash(f,0,5.11,1.51,1.98)
  gable(f,0,2.91,6.68,1.29,red,2.84)
  stack(coop,-4.67,8.26,-5.22,4,red)
  house(3621.3,-641.82,3593.57,-627.63,9.07,5.41,2.45,brick,5,'bay')
  boundary([[3588.31,-630.83],[3574.34,-624.88]],1.62)
  const prior=house(3654.41,-657.84,3638.37,-649.77,9.77,5.94,2.36,brick,2)
  opening(face(prior,0,.18),3.87,1.58,4.85,1.96,4,1,green)
  sign(prior,'H. S. PRIOR & SON',5.43,3.16,3.87)
  gable(prior,3.87,7.38,5.84,2.78,brick,5.52)
  house(3677.48,-666.46,3662.25,-659.27,10.7,5.47,2.62,red,2)
  outbuilding(3692.1,-670.53,3680.14,-665.33,8.11)
  house(3715.32,-683.29,3703.31,-677.21,9.03,5.51,2.6,stone,2)
  const row=house(3562.58,-642,3631.03,-670.61,7.86,5.51,2.73,brick,12,'bay')
  // The end gable is visible from the Oxford approach.
  const west=face(row,-row.w/2,-3.92,-pi/2)
  for(const y of [1.47,4.22])sash(west,.91,y,.93,1.46)
  for(let j=0;j<12;j++){
    const point=(i,d)=>row.point(i*row.w/12-row.w/2,d)
    const a=3562.58+j*5.7,b=-642-j*2.38
    boundary([[a+1.15,b+3.63],[a+5.56,b+1.77]],.64)
    if(j%2===0)tree(s,a+3.67,b+.81,3.94)
    if(j%3===0)outbuilding(...point(j+.09,-7.91),...point(j+.66,-7.91),3.28,3.32)
  }
  house(3644.51,-676.54,3652.97,-681.82,6.27,3.84,2.61,stone)
  // Field School, 1848. Two gables visible past the poles on the
  // postcard. Reconstruct the rear court from OS plot 240.
  const school=run(3766.45,-699.82,3740.71,-689.03)
  shell(school,10.26,4.31,2.11,stone,slate)
  for(const k of sides){
    const x=k*8.37
    gable(school,x,8.52,4.21,4.08,stone,11.7)
    lancet(face(school,0,.25),x,1.46,2.96,4.54,3,1.11)
    opening(school,k*2.98,2.34,1.41,2.58,3,2)
  }
  door(school,0,1.32,2.81,oak)
  house(3775.11,-675.86,3763.43,-670.91,10.54,5.1,2.55,red)
  boundary([[3735.9,-701.72],[3765,-714.48],[3783,-677],[3776,-675.8]],1.39)
  boundary([[3736,-701.7],[3746,-681.4]],1.02)
  parcel([[3746,-681],[3765,-689],[3773,-672],[3756,-665]],gravel)
}

// Earthwork and outlying buildings follow SP5507. Headington History,
// Union Workhouse, 1876 plan description and Jackson's Oxford Journal,
// 13 Feb 1836 p.3c. Wilkinson's three radial wings and hexagonal ranges
// survive on the OS revision. Windows, heights and gate fittings inferred.
function union(s){
  const hub=site(0,0,4264.2,-807.3,-.286)
  hub.cyl(0,5.49,0,6.08,6.08,12.98,buff,6)
  hub.cyl(0,13.61,0,.67,6.44,3.35,slate,6)
  hub.cyl(0,15.43,0,.42,.58,.96,stone,8)
  hub.block(0,0,10.61,10.58)
  for(let i=0;i<3;i++){
    const a=face(hub,0,0,2*pi*i/3)
    const wing=face(a,3.31,-13.21,pi/2)
    wing.w=19.08
    const rear=shell(wing,6.62,9.88,2.19,stone,slate,true)
    for(const f of [wing,rear]){
      for(const x of [-6.3,-3.15,0,3.15,6.3])for(const y of [1.93,5.01,8.08])sash(f,x,y,.82,1.49,3)
      for(const y of [3.35,6.46,9.74])f.box(0,y,.06,wing.w,.14,.19,buff)
    }
    for(const x of [-5.94,4.73])stack(wing,x,12.19,-3.32,3,red)
    const end=face(a,0,-27.05,pi)
    end.w=30.44
    const inner=shell(end,5.64,6.16,2.02,stone,slate,true)
    for(const f of [end,inner]){
      for(let j=-5;j<=5;j++){
        if(f===inner&&Math.abs(j)<2)continue
        if(j===0)door(f,0,1.43,2.78,oak)
        else sash(f,2.65*j,1.79,.9,1.56)
        sash(f,2.65*j,4.53,.97,1.56)
      }
    }
    stack(end,9.31,7.98,-2.82,3,brick)
    stack(end,-9.31,7.98,-2.82,3,brick)
    const flank=face(face(hub,0,0,(2*i+1)*pi/3),0,-27,pi)
    flank.w=31.1
    shell(flank,4.71,3.16,1.22,stone,slate)
    for(let j=-4;j<=4;j++)opening(flank,j*3.26,1.83,.88,.99,2)
  }
  const gate=run(4265.7,-876.99,4251.27,-874.28)
  shell(gate,5.79,4.72,2.04,buff,slate)
  const west=run(4245.15,-873.72,4227,-869.61)
  shell(west,5.72,4.72,2.04,buff,slate)
  for(const f of [gate,west]){
    for(const x of [-5.19,-2.67,2.67,5.19])opening(f,x,2.51,1.17,1.93,2)
    door(f,0,1.13,2.54,green)
    stack(f,-3.75,6.58,-3,2,red)
  }
  for(const x of [4245.89,4250.64]){
    const f=site(0,0,x,-873.26-(x-4246)*.19,-.21)
    masonry(f,0,1.23,0,.91,3.54,.9,buff,0,'ashlar')
    f.box(0,3,0,1.21,.18,1.21,trim)
    f.ball(0,3.45,0,.284,.361,.284,stone)
    f.obstacle(0,0,.94,.9)
  }
  path([[4246,-880],[4248,-872],[4256,-836]],3.64)
  boundary([[4227,-868],[4184,-855],[4198,-774],[4263,-764],[4315,-789],[4296,-847],[4275,-859],[4266,-874]],1.99)
  // West infirmary. The two parallel blocks are joined by a narrow lobby.
  house(4232.77,-821.79,4187.54,-807.48,6.29,6.45,2.32,stone,3,'villa')
  house(4203.33,-778.16,4233.83,-786.77,8.77,5.99,2.44,stone,2,'villa')
  outbuilding(4212.73,-811.78,4217.1,-795.4,4.58,4.18)
  outbuilding(4286.44,-829.68,4279.71,-836.73,4.52)
  house(4413.8,-905.16,4393.54,-901.29,5.53,3.87,2.12,buff,4)
  outbuilding(4392.55,-899,4393.87,-884,3.81)
  house(4463,-913.01,4414.06,-905.21,5.34,4.23,2.24,stone,9)
  const inn=house(4478.92,-916.18,4463.02,-913.04,9.41,5.21,2.8,lime)
  sign(inn,'NEW INN',4.22,2.83)
  house(4512.84,-918.16,4479.2,-916.21,5.65,4.57,2.11,stone,6)
  outbuilding(4503.38,-902.23,4514.87,-903.66,5.18)
  belt(s,[[4315,-848],[4322,-789],[4295,-758]],8.8)
}

function telegraph(){
  // The wire follows the south verge as on the two 1905 cards and at
  // High Bush Cross. Pole pitch and sag between views are estimated.
  let last
  for(const [x,z] of [[3024,-325],[3081,-361],[3131,-395],[3178,-425],[3226,-450],[3270,-473],[3310,-492],[3355,-516],[3408,-544],[3457,-568],[3508,-594],[3545,-612],[3581,-628],[3627,-648],[3672,-668],[3715,-690],[3757,-709],[3810,-730],[3863,-751],[3920,-775],[3980,-797],[4033,-815],[4092,-833],[4147,-851],[4202,-863],[4262,-877],[4315,-888]]){
    const p=site(0,0,x,z,-.42)
    p.cyl(0,3.82,0,.094,.141,8.88,oak,8)
    p.obstacle(0,0,.18,.18)
    for(let j=0;j<6;j++){
      const y=8.11-j*.45
      p.box(0,y,0,.11,.11,1.91,oak)
      for(const k of sides)p.cyl(0,y+.116,k*.81,.064,.081,.156,lime,6)
    }
    if(last){
      const [a,b,h]=last,w=Math.hypot(a-x,b-z),r=run(a,b,x,z),d=(h+p.height)/2-r.height
      for(const y of [6.12,8.23]){
        r.beam(-w/2,h-r.height+y,0,0,d+y-.46,0,.021,iron)
        r.beam(0,d+y-.46,0,w/2,p.height-r.height+y,0,.021,iron)
      }
    }
    last=[x,z,p.height]
  }
}
export function londonRoad(s){
  turnpike(s)
  crossroads(s)
  union(s)
  telegraph()
}
