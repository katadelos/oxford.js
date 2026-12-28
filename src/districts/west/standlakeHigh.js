import {wallBox} from '../../architecture/letterBoxes.js'
import * as T from 'three'
import {face,passage,pitch,stack,pi,sides,iron} from '../../architecture/range.js'
import {placed} from '../../core/placement.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {mouldings} from '../../architecture/nearby.js'
import {cuspedHead} from '../../architecture/gothic/tracery.js'
import {insetContour,stoneTrace} from '../../architecture/stoneTrace.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {diamondQuarries} from '../../architecture/craft/leaded.js'
import {belt} from '../east/oldHeadingtonFabric.js'
import {villageHedge as hedge} from '../north/duckHedges.js'
import {attic} from './astonLanes.js'
import {range,light,cottage,shed,straw,taproom,washed,rubble,dress,red,stoneSlates,boards} from './standlakeFabric.js'
import {parcel,lawn,path,clay} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'

const oak='#584335'

// NHLE 1367889. The upper rail still takes the four C15 heads,
// though the mullions below were renewed in the C19. Hollow the
// chamfer between two short fillets, right round each of the cusps.
function porchLight(f){
  f.opening({id:'hall-porch',kind:'square',x:0,y:4.25,width:2.24,height:1.67,lights:4},()=>{
    const g=placed(f,0,0,0,3.415),rail=stoneTrace(mouldings(g,380)),glass=stoneTrace(glassFaces(g,380))
    const cuts=[-.789,-.263,.263,.789].map(x=>[[x-.22,.086],...cuspedHead(x,1.28,.22,.3,5),[x+.22,.086]])
    rail.plane(new T.Color(oak),0,[[-1.12,0],[-1.12,1.67],[1.12,1.67],[1.12,0]],cuts)
    for(const cut of cuts){
      const a=insetContour(cut,.017),b=insetContour(cut,.032)
      rail.bevel(new T.Color('#947557'),cut,0,a,-.019)
      rail.bevel(new T.Color('#644932'),a,-.019,b,-.059)
      rail.bevel(new T.Color(oak),b,-.059,b,-.124)
      glass.plane(new T.Color('#495351'),-.124,b)
      diamondQuarries(g,b,{z:-.109,pitch:.16})
    }
  })
}

// The entrance on POX0200458 (1905–15) is a recessed arch below a
// jetty. The plaster conceals most framing. Preserve its two gables,
// the bare eastern return, iron fence and wet wheel tracks. The inner
// door is estimated, excluding the later replacement in the listing.
function manor(){
  const f=range('standlake/manor',[-11299.1,3416.8,-11314.2,3430.7],7.43,5.66,2.64,washed,stoneSlates,{
    source:'POX0200458, NHLE 1367889, OS plot 101',inferred:'Porch projection, rear joinery, plaster tint',
    roof:(s,{width,depth,eaves,rise,colour})=>{
      const wings=[{width:width+.27,depth:depth+.17,z:-depth/2,y:eaves,rise}]
      for(const [x,w,r,z] of [[-2.63,3.66,1.67,2.47],[7.31,5.77,2.47,.26]]){
        const d=z+depth/2
        wings.push({x,z:z-d/2,width:d,depth:w,y:eaves,rise:r,yaw:pi/2})
        s.gable(x,eaves,z-.184,.19,r,w-.28,washed,pi/2)
        for(const k of sides)s.beam(x+k*w/2,eaves,z, x,eaves+r,z,.14,oak)
      }
      roofPlanes(s,{wings,colour,thickness:.124})
    }})
  const p=face(f,-2.63,2.31)
  p.w=3.25
  passage(p,2.31,2.91,1.24,1.74,.86,washed.tint)
  f.front.door({id:'inner',x:-2.63,width:1.4,height:2.31,kind:'boarded',paired:true,paint:oak})
  p.box(0,2.98,-1.06,3.46,.265,2.52,oak)
  p.box(0,4.34,-1.11,3.06,2.67,2.21,washed)
  const g=f.model.elevation('porch',face(p,0,.15),{width:3.39,base:3.02,skin:true,wall:washed})
  porchLight(g)
  g.box(0,3.344,.051,2.41,.114,.228,oak)
  for(const k of sides){
    const plane=face(p,k*1.69,-1.08,k*pi/2)
    const side=f.model.elevation('porch-'+k,plane,{width:2.45,base:3.02,skin:true,wall:washed})
    light(side,'return',0,4.25,1.88,1.63,4,'casement',oak)
  }
  light(f.front,'hall',-7.1,4.37,2.06,1.68,3,'casement',oak)
  light(f.ends[-1],'east',-.12,4.23,2.08,1.73,3,'casement',oak)
  for(const x of [1.57,7.31]){
    f.front.bay({id:'parlour-'+x,x,width:2.65,projection:.93,lights:3,returnLights:1,rows:2,
      y:1.47,height:1.67,base:-.24,top:2.61,surround:dress,trim:'#e6dfca'})
    light(f.front,'upper-'+x,x,4.21,2.38,1.63,3,'sash')
  }
  for(const x of [-8,-3,1.24,6.72])light(f.rear,'yard-'+x,x,4.35,1.26,1.41,2,'sash')
  for(const x of [-9.73,-2.32,5.41])stack(f,x,7.85,-3.71,x>0?2:3,red)
  cottage('standlake/manor-wing',[-11298,3435,-11302,3439],8.57,4.81,2.42)
  shed('standlake/manor-yard',[-11272,3431,-11278,3424],3.64)
  const barn=range('standlake/manor-barn',[-11340,3452,-11356,3467],4.86,3.43,2.73,rubble,straw)
  for(let i=0;i<29;i++)barn.box(i*.307-5.65,1.92,.063,.299,2.17,.16,i%3?boards:'#594536')
  for(const x of [-8.04,7.15])barn.front.door({id:'gate-'+x,x,width:2.87,height:2.54,kind:'boarded',paired:true,paint:boards})
  path([[-11297,3409],[-11290,3420],[-11285,3433],[-11308,3452],[-11326,3444]],2.81,clay)
}

// NHLE 1283381. Keep the late Victorian square bays, low ceilings,
// two dormers and taller right addition. Door and bar plan inferred.
function horse(){
  const f=range('standlake/black-horse',[-11558.8,3654.6,-11568.3,3662.6],6.22,3.62,2.58,rubble,stoneSlates,{
    source:'NHLE 1283381, OS SP3902 plot 72, Kelly p.321',room:{top:2.58},
    roof:attic([2.94,9.48],1.54,1.23)})
  for(const k of sides){
    f.front.bay({id:'box-'+k,x:k*3.27,width:2.47,projection:.86,y:1.51,height:1.61,
      base:-.24,top:2.66,lights:3,returnLights:1,rows:3,joinery:'casement',surround:dress})
    stack(f,5.7*k,5.91,-3.11,2,red)
    light(f.rear,'tap-'+k,3.26*k,1.56,1.44,1.11,3)
  }
  taproom(f,0)
  const a=range('standlake/black-horse-wing',[...f.point(f.w/2,0),...f.point(f.w/2+3.82,0)],6.18,5.21,1.99)
  for(const y of [1.51,4.16])light(a.front,'extension-'+y,0,y,1.24,1.31,2,'sash')
  cottage('standlake/high/11554-3672',[-11554,3672,-11560,3666],5.49,4.78,2.22)
  shed('standlake/high/11561-3676',[-11561,3676,-11567,3670],4.14)
  shed('standlake/high/11552-3687',[-11552,3687,-11562,3679],4.56)
  cottage('standlake/high/11536-3705',[-11536,3705,-11549,3692],5.31,3.95,2.42,rubble,2,straw)
  // The Limes, 87 High Street. VCH XIII, Standlake, introduction.
  // Access past the Black Horse, with the 11 m roof on the DSM
  // behind the Poplar Cottage lettering. Elevation facing the drive.
  const f87=range('standlake/limes',[-11534,3708,-11537,3717],12.72,8.29,2.89,dress,stoneSlates,{
    gables:[],roof:(s,{width,depth,eaves,rise,colour})=>roofPlanes(s,{wings:[{
      width:depth+.35,depth:width+.23,yaw:pi/2,y:eaves,rise,hip:4.44,z:-depth/2}],colour,thickness:.125})})
  for(const x of [-3,0,3]){
    for(const y of [4.38,7.06])light(f87.front,'upper-'+x+'-'+y,x,y,1.24,1.55,2,'sash')
    if(x)light(f87.front,'lower-'+x,x,1.52,1.28,1.62,2,'sash')
  }
  f87.front.door({id:'hall',x:0,width:1.34,height:2.19,fanlight:'festoon',fanHeight:.49})
  f87.box(0,2.96,.47,2.33,.2,1.14,dress)
  for(const k of sides){
    stack(f87,k*2.93,10.14,-6.36,3,red)
    const wing=f87.model.elevation('wing-'+k,face(f87,k*f87.w/2,-6.36,k*pi/2),{width:12.72})
    for(const x of [-3.5,0,3.5])for(const y of [1.52,4.38,7.06])light(wing,'side-'+x+'-'+y,x,y,1.24,1.52,2,'sash')
  }
  path([[-11610,3678],[-11596,3688],[-11554,3707],f87.point(0,1)],2.94)
  hedge([[-11524,3725],[-11564,3709],[-11598,3695]])
}

// Lincoln Farmhouse (NHLE 1053154). Four bays, timber entry porch
// and a gabled cross wing with render over the framing.
function lincoln(){
  const f=range('standlake/lincoln',[-11502.6,3612,-11521.1,3627.2],6.04,5.25,2.51,rubble,stoneSlates,{
    source:'NHLE 1053154, OS SP3902 plot 73',
    roof:(s,{width,depth,eaves,rise,colour})=>{
      roofPlanes(s,{wings:[{width,depth,z:-depth/2,y:eaves,rise},
        {x:8.89,width:6.42,depth:6.07,y:eaves,rise:2.45,z:-2.99,yaw:pi/2}],colour,thickness:.14})
      s.gable(8.89,5.25,-.046,.163,2.45,5.86,washed,pi/2)
    }})
  const wing=f.model.elevation('cross-wing',face(f,8.89,.163),{width:5.75,base:2.61,skin:true,wall:washed})
  for(const x of [-9.14,-3.27,2.88,8.88]){
    light(x>7?wing:f.front,'upper-'+x,x>7?0:x,4.08,1.25,1.31,2)
    if(x===-3.27){
      f.front.door({id:'porch',x,width:1.15,height:2.27,kind:'boarded',paint:oak})
      for(const k of sides)f.box(x+k*.99,1.23,1.02,.16,2.62,.16,oak)
      pitch(face(f,x,.58,pi/2),0,2.56,0,1.56,2.37,.73,stoneSlates,rubble)
    }else light(f.front,'lower-'+x,x,1.47,1.41,1.52,2,'sash')
  }
  for(const x of [-11.03,2,12.11])stack(f,x,7.33,-3,2,rubble)
  f.box(12.11,3.11,-3.86,1.29,7.95,1.73,rubble)
  f.obstacle(12.11,-3.86,1.29,1.73)
  cottage('standlake/high/11509-3638',[-11509,3638,-11515,3632],5.4,3.66,2.65,rubble,1,straw)
  shed('standlake/high/11489-3641',[-11489,3641,-11502,3626],5.15)
  shed('standlake/high/11481-3635',[-11481,3635,-11488,3642],4.44)
  shed('standlake/high/11483-3614',[-11483,3614,-11493,3600],4.46)
  shed('standlake/high/11476-3583',[-11476,3583,-11488,3593],4.35)
  parcel([[-11502,3613],[-11490,3630],[-11500,3635],[-11511,3622]],clay)
}

// Bell and post office plots from the OS. Kelly’s, Standlake, p.321,
// gives William Johnson as sub-postmaster. Inn front and shop lights
// inferred, no conjectural proprietor's name on the signs.
function bell(){
  const f=range('standlake/bell',[-11210.5,3322.4,-11222.5,3334.4],8.01,5.11,2.88,rubble,stoneSlates,{room:{top:2.72}})
  for(let i=-2;i<=2;i++){
    const x=i*3.34
    if(i)light(f.front,'tap-'+i,x,1.38,1.79,1.27,3)
    light(f.front,'upper-'+i,x,4.06,1.33,1.16,2)
    light(f.rear,'back-'+i,-x,4.06,1.14,1.11,2)
  }
  taproom(f,0)
  for(const k of sides)stack(f,k*7.9,7.47,-4,3,red)
  path([[-11210,3316],[-11207,3325],[-11198,3338],[-11211,3348]],3.14,clay)
  shed('standlake/high/11196-3345',[-11196,3345,-11206,3335],4.17)
  shed('standlake/high/11194-3360',[-11194,3360,-11205,3349],3.82)
  shed('standlake/high/11198-3365',[-11198,3365,-11213,3350],4.11)
  const po=cottage('standlake/high/11439-3554',[-11439,3554,-11446,3559],10.6,4.91,2.54,rubble)
  path([[-11452,3554],po.point(0,0)],2.23)
  wallBox(po,-3.89,1.43,.18,.56,.89,.33,'#8f3424')
  shed('standlake/high/11434-3567',[-11434,3567,-11443,3575],5.67)
}

// Cottages, returns and detached sheds. Follow the individual bends
// and intervals on OS plots 72–76, 101–109 and 139. Glazing and
// thatch on the smaller ranges are representative.
export function standlakeHigh(s){
  horse()
  lincoln()
  manor()
  bell()
  // West side from the Green to the orchard land.
  cottage('standlake/high/11164-3233',[-11164,3233,-11155,3213],5.55,4.2,2.51,rubble,2)
  shed('standlake/high/11181-3216',[-11181,3216,-11171,3222],4.01)
  cottage('standlake/high/11230-3315',[-11230,3315,-11214,3299],5.84,4.03,2.8,rubble,2,straw)
  shed('standlake/high/11225-3300',[-11225,3300,-11233,3291],3.83)
  cottage('standlake/high/11214-3299',[-11214,3299,-11202,3287],4.24,4.19,2.38)
  cottage('standlake/high/11246-3331',[-11246,3331,-11238,3324],4.84,3.95,2.51,rubble,1,straw)
  cottage('standlake/high/11249-3298',[-11249,3298,-11240,3292],5.25,4.87,2.5,red)
  shed('standlake/high/11261-3339',[-11261,3339,-11269,3332],4.42)
  cottage('standlake/high/11291-3360',[-11291,3360,-11276,3345],6.3,3.78,2.73,rubble,2,straw)
  shed('standlake/high/11345-3369',[-11345,3369,-11332,3356],4.47)
  shed('standlake/high/11302-3383',[-11302,3383,-11332,3356],6.28,3.91)
  shed('standlake/high/11312-3403',[-11312,3403,-11299,3390],4.6)
  cottage('standlake/high/11364-3448',[-11364,3448,-11357,3434],5.82,4.08,2.45,rubble,1,straw)
  cottage('standlake/high/11400-3461',[-11400,3461,-11390,3450],5.67,4.9,2.81)
  cottage('standlake/high/11419-3468',[-11419,3468,-11410,3479],4.7,4.52,2.17)
  shed('standlake/high/11429-3471',[-11429,3471,-11415,3457],5.11)
  shed('standlake/high/11436-3517',[-11436,3517,-11424,3506],3.62)
  cottage('standlake/high/11457-3524',[-11457,3524,-11451,3519],8.85,4.87,2.41)
  cottage('standlake/high/11478-3536',[-11478,3536,-11469,3529],6.05,3.97,2.57,dress,1,straw)
  cottage('standlake/high/11582-3596',[-11582,3596,-11568,3588],5.72,4.55,2.39)
  cottage('standlake/high/11562-3589',[-11562,3589,-11552,3582],5.3,4.12,2.72,rubble,1,straw)
  shed('standlake/high/11558-3570',[-11558,3570,-11552,3579],4.72)
  shed('standlake/high/11549-3571',[-11549,3571,-11542,3581],4.01)
  // East side, including Lock’s Cottage (NHLE 1283422).
  cottage('standlake/high/11109-3197',[-11109,3197,-11127,3216],5.05,4.62,2.46,rubble,3)
  cottage('standlake/high/11131-3215',[-11131,3215,-11136,3224],5.64,3.77,2.66,washed)
  shed('standlake/high/11136-3231',[-11136,3231,-11124,3240],3.81)
  cottage('standlake/high/11147-3243',[-11147,3243,-11155,3251],6.63,4.74,2.68,rubble)
  cottage('standlake/high/11164-3272',[-11164,3272,-11171,3279],10.82,4.52,2.96,rubble)
  shed('standlake/high/11148-3262',[-11148,3262,-11132,3276],4.33)
  shed('standlake/high/11158-3294',[-11158,3294,-11150,3289],3.96)
  shed('standlake/high/11153-3294',[-11153,3294,-11132,3314],5.46)
  shed('standlake/high/11146-3326',[-11146,3326,-11134,3316],4.25)
  const locks=range('standlake/locks',[-11188,3300,-11197,3310],6.27,3.44,2.59,rubble,stoneSlates,
    {source:'NHLE 1283422, OS plot 139',roof:attic([4.29],1.43,1.14)})
  locks.front.door({id:'entry',x:.43,width:1.02,height:2.12,kind:'boarded',paint:oak})
  for(const k of sides){
    light(locks.front,'ground-'+k,4.14*k,1.28,1.61,1.13,3)
    stack(locks,2.32*k,5.58,-3.14,2,red)
  }
  shed('standlake/high/11198-3325',[-11198,3325,-11191,3333],5.22)
  cottage('standlake/high/11237-3349',[-11237,3349,-11248,3360],8.24,5.08,2.97)
  shed('standlake/high/11219-3371',[-11219,3371,-11233,3359],4.87)
  cottage('standlake/high/11249-3362',[-11249,3362,-11260,3374],6.91,3.82,2.92,dress,2,straw)
  shed('standlake/high/11269-3380',[-11269,3380,-11280,3391],4.13)
  shed('standlake/high/11257-3397',[-11257,3397,-11265,3389],3.88)
  cottage('standlake/high/11377-3495',[-11377,3495,-11384,3505],6.12,4.98,2.38)
  shed('standlake/high/11322-3468',[-11322,3468,-11329,3462],3.84)
  // Orchard rows stop short of the outer garden walls.
  hedge([[-11331,3455],[-11274,3510],[-11205,3431]])
  hedge([[-11371,3423],[-11429,3368],[-11401,3342]])
  hedge([[-11529,3612],[-11539,3595],[-11544,3586]])
  parcel([[-11418,3573],[-11348,3506],[-11260,3577],[-11366,3620]],lawn)
  for(let i=0;i<5;i++){
    belt(s,[[-11396+i*11,3570+i*9],[-11342+i*11,3518+i*9]],5.92,10.8)
    belt(s,[[-11336+i*14,3279+i*11],[-11388+i*14,3325+i*11]],6.27,12.6)
  }
  for(const line of [[[-11471,3421],[-11412,3378],[-11382,3352]],[[-11337,3473],[-11305,3498]],
    [[-11469,3604],[-11418,3675]],[[-11179,3355],[-11150,3386]],[[-11251,3306],[-11301,3266]]])belt(s,line,10.16,14)
  tree(s,-11321,3401,11.8)
  tree(s,-11298,3439,9.4)
}
