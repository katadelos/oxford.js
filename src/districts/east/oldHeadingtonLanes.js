import {villageLanes} from './oldHeadingtonStAndrew.js'
import {face,run,door,pediment,stack,opening,trim,iron,slate,pi,sides} from '../../architecture/range.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {site} from '../../core/site.js'
import {parcel,lawn,path} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'
import {stone,buff,brick,red,lime,green,tile,shell,sash,house,outbuilding,boundary,belt,bay} from './oldHeadingtonFabric.js'

// NHLE 1369430, 1337005 and Jenkins, Manor House. EA 1 m at SP541074
// shows the taller centre and the detached stable court. Keep the short
// east wing on the OS footprint. The modern hospital occupies the park.
function manor(s){
  const f=run(3177.25,-917.98,3190.15,-926.12)
  const rear=shell(f,11.7,9.43,2.81,buff,tile,true)
  f.box(0,3.54,-5.85,f.w+.24,.22,12,trim)
  for(const k of sides){
    f.cyl(1.49*k,1.54,1.42,.19,.24,3.08,buff,14)
    for(const y of [.14,2.99])f.box(1.49*k,y,1.42,.64,.22,.64,trim)
    f.obstacle(1.49*k,1.42,.48,.48)
    stack(f,5.34*k,11.38,-6,3,stone)
  }
  door(f,0,1.48,2.76,green)
  f.box(0,3.25,.86,3.93,.32,2.23,buff)
  for(let j=-2;j<=2;j++){
    if(j)sash(f,j*3,1.75,1.23,2.02,3)
    for(const y of [5.23,8.13])sash(f,j*3,y,1.23,y>7?1.42:1.96,3)
    sash(rear,j*3,8.13,1.23,1.42,3)
  }
  bay(rear,0,6.54,4.8)
  pediment(f,0,9.44,f.w,2.5)
  f.cyl(0,10.49,.32,.69,.69,.14,buff,20,0,pi/2)
  f.beam(0,10.51,.42,0,10.12,.83,.054,iron)
  for(let i=-3;i<=3;i++)f.beam(.43*Math.sin(i*.42),10.5-.43*Math.cos(i*.42),.41,.59*Math.sin(i*.42),10.5-.59*Math.cos(i*.42),.41,.021,iron)
  house(3165.01,-914.13,3175.91,-920.97,8.31,6.52,2.73,buff,1,'villa')
  house(3189.83,-927.57,3202.19,-935.18,9.93,6.81,2.64,buff,1,'villa')
  outbuilding(3203.26,-938.57,3217.87,-947.51,10.46,5.29,3.19)
  outbuilding(3196.91,-949.51,3209.69,-957.29,6.62,4.51)
  outbuilding(3196.92,-950.29,3194.55,-979.61,6.16,3.49)
  parcel([[3202,-904],[3264,-928],[3304,-783],[3160,-706],[3090,-778],[3122,-967],[3173,-972],[3160,-902]],lawn)
  // SP5407, tree strip inside the diagonal way. Follow its northern
  // edge past the bench mark, leaving the path below it clear.
  boundary([[3275,-931],[3293,-873],[3319,-779],[3286,-768.35],[3225,-733.83],[3160,-698.62],[3128,-681]],1.92)
  boundary([[3257,-938.6],[3226,-919.2],[3207,-929.1]],1.49)
  belt(s,[[3240,-864],[3278,-872],[3303,-793],[3278,-773]],12.6,16)
  belt(s,[[3207,-918],[3229,-899],[3255,-864]],11)
  path([[3287,-940],[3253,-919],[3230,-910],[3210,-907],[3181,-917]],3.23)
  house(3378,-887,3390,-890,21.48,6.39,3.89,buff,1,'villa')
  outbuilding(3388.06,-898.57,3399.41,-901,5.2)
  outbuilding(3290.72,-956.22,3280.28,-976.02,4.41)
  outbuilding(3278.81,-974.53,3288.34,-958.09,5.64)
  house(3331.34,-966.81,3324.51,-962.9,7.26,4.16,2.97,buff)
  house(3356.99,-1006.37,3356.13,-996.55,14.08,5.35,2.69,stone)
  house(3312.67,-773.07,3309.5,-779.84,7.12,4.45,2.58,buff)
  house(3330.42,-791.03,3332.19,-782.98,6.17,4.67,2.62,red)
  boundary([[3331,-794],[3320,-846],[3303,-922]],1.52)
  boundary([[3305,-921],[3331,-938],[3380,-957],[3396,-889]],1.61)
  for(const p of [[3311,-951,8],[3326,-970,9],[3355,-1013,10],[3324,-837,10]])tree(s,...p)
}

// OS 25-inch, plots 101–119. The Rookery, NHLE 1369369. Footprints
// and courts of the smaller cottages are traced, materials and glazing
// inferred. The lanes turn into one another around the long north yards.
function lanes(s){
  const r=run(3266.36,-1276.73,3283.48,-1276.44)
  shell(r,11.93,9.06,3.61,buff,tile)
  for(let i=-2;i<=2;i++){
    if(i)sash(r,i*3.26,1.69,1.18,1.91,3)
    sash(r,i*3.26,4.91,1.15,1.83,3)
    sash(r,i*3.26,7.54,1.13,1.37,3)
  }
  r.box(0,9.39,0,r.w,.72,.41,buff)
  r.box(0,9.76,0,r.w+.17,.16,.54,trim)
  r.box(0,1.31,1,3.22,3.98,2.01,stone)
  r.obstacle(0,1,3.22,2)
  door(face(r,0,2),0,1.33,2.68,green)
  for(const k of sides)stack(r,k*6.51,12.22,-5.61,3,stone)
  house(3274.95,-1306.05,3274.52,-1288.72,10.98,8.19,3.04,stone)
  outbuilding(3266.61,-1310.91,3272.81,-1309.18,18.6,5.41,2.89)
  villageLanes()
  path([[3261,-1237],[3260,-1260],[3262,-1271],[3274,-1272]],2.8)
  tree(s,3283,-1266,11)
  tree(s,3278,-1251,13)
  house(3669.2,-1246.72,3687.22,-1252.03,14,7.14,3.71,stone,1,'villa')
  for(const p of [
    [3350,-1220,3372,-1218,4.48],[3354,-1209,3372,-1208,4.15],[3357,-1195,3377,-1193,4.45],
    [3499,-1215,3482,-1225,5.95],[3505,-1243,3508,-1264,6.25],[3575,-1270,3575,-1296,4.68],
    [3585,-1156,3601,-1151,3.43],[3614,-1143,3646,-1144,3.18],[3649,-1116,3644,-1135,4.22]
  ])outbuilding(...p)
  boundary([[3349,-1132],[3347,-1141],[3343,-1179]],1.08)
  boundary([[3499,-1146],[3504,-1178],[3510,-1191],[3534,-1186],[3564,-1180]],1.61)
  boundary([[3565,-1178],[3562,-1146],[3529,-1148]],1.31)
  boundary([[3576,-1244],[3605,-1243],[3655,-1248]],1.31)
  boundary([[3489,-1150],[3450,-1161],[3427,-1177],[3397,-1182]],1.19)
  belt(s,[[3376,-1170],[3386,-1128],[3434,-1155],[3450,-1196]],9.3,15)
  belt(s,[[3496,-1224],[3476,-1250],[3473,-1327],[3526,-1327]],10.8,14)
  belt(s,[[3593,-1162],[3597,-1207],[3624,-1233],[3659,-1241]],9.61,17)
  belt(s,[[3349,-1236],[3388,-1284],[3412,-1263]],10.1,12)
}

// The mortuary chapel and Manor Farm occupy the two bends in the
// approach from Marston. OS BM 302.5 and 325.7. Small roof forms and
// cemetery markers are inferred. Retain the open centres of the yards.
function dunstan(s){
  const chapel=run(3042.31,-1358.45,3052.82,-1358.22)
  shell(chapel,6.4,4.13,3.36,stone,slate)
  for(const x of [-3.56,3.56])lancet(chapel,x,1.34,1.36,2.43,2,.87)
  door(chapel,0,1.3,2.49,green)
  lancet(face(chapel,5.27,-3.2,pi/2),0,1.53,2.74,3.9,3,1.29)
  parcel([[2961,-1407],[3046,-1378],[3029,-1361],[2954,-1365]],lawn)
  boundary([[3029,-1391],[2961,-1407],[2953,-1364],[3026,-1358]],1.13)
  for(let i=0;i<9;i++)for(let j=0;j<4;j++){
    const f=site(0,0,2962+i*6.83,-1395+j*5.77+i*1.18,.064)
    const h=.59+.09*((i+j)%6)
    f.box(0,h/2-.15,0,.17,h+.3,.72,buff)
    f.cyl(0,h,0,.36,.36,.17,stone,11,pi/2)
    f.obstacle(0,0,.17,.72)
  }
  outbuilding(3044,-1255.7,3090.14,-1254.17,6.63,4.27)
  outbuilding(3067.25,-1233.92,3044,-1236.06,7.01)
  outbuilding(3071,-1254,3070.42,-1240,5.45)
  outbuilding(3124,-1298,3121.75,-1267.39,5.18)
  house(3133.6,-1319.47,3147.71,-1314.79,7.16,5.18,2.67,brick)
  outbuilding(3108,-1358,3133.87,-1369,4.35)
  boundary([[3088,-1232],[3215,-1210],[3286,-1182],[3321,-1158]],1.19)
  for(let i=0;i<7;i++)for(let j=0;j<3;j++)tree(s,3126+i*28.17+j*3.17,-1213+j*25.61+i*4.03,5+(i+j)%4)
  belt(s,[[2102,-1373],[2247,-1463],[2411,-1529],[2526,-1528],[2610,-1506]],12.47,12)
  belt(s,[[2675,-1517],[2772,-1480],[2833,-1449],[2952,-1472]],10.15,24)
  belt(s,[[3134,-1279],[3178,-1254],[3278,-1207],[3324,-1164]],11.49,16)
  belt(s,[[3696,-1129],[3769,-1219],[3850,-1243],[3908,-1272]],13.11,16)
  belt(s,[[3964,-1263],[4031,-1245],[4026,-1158]],8.17,19)
  belt(s,[[2860,-510],[3003,-591],[3200,-699],[3304,-751]],11.6,14)
}
export function headingtonLanes(s){
  manor(s)
  lanes(s)
  dunstan(s)
}
