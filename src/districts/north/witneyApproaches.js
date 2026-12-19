import {run,face,shell,arch,pitch,pi,door,sash,opening,stack,pediment,slate,trim,brick} from '../central/highSouthStone.js'
import {tree} from '../../landscape/trees.js'
import {gravel,parcel} from '../../landscape/cover.js'

// OS 25 inch SP3510 and SP3509. The short ranges step up from the
// bridge towards West End. EA DSM/DTM and the listed grid references
// locate the surviving groups. Bay widths, yard doors, colours, signs
// and infill between the documented elevations are provisional.
const ash='#cab994',wash='#ded4ba',rubble='#bbaa8d',stone='#867968'
const dark='#304238',oak='#553c2c',cream='#ebe1c8',iron='#393c36'
function row(points,d,h,r,pattern,wall=rubble,roof=stone,dormers=[]){
  const f=run(...points)
  const rear=shell(f,d,h,r,wall,roof)
  const bay=f.w/pattern.length
  f.bay=i=>(i+.5)*bay-f.w/2
  for(const [i,code] of [...pattern].entries()){
    const x=f.bay(i),w=Math.min(1.37,bay*.51)
    if(code==='d'||code==='a'){
      door(f,x,1.07,2.33,wall===wash?dark:oak)
      if(code==='a'){
        arch(f,x,2.41,.71,.67,.18,.17,trim)
        f.cyl(x,2.44,.057,.52,.52,.08,'#3c4647',16,0,pi/2)
        f.box(x,2.22,.111,1.1,.49,.07,oak)
        for(const k of [-1,0,1])f.beam(x,2.47,.126,x+.39*k,2.47+.51-.16*Math.abs(k),.126,.04,cream)
      }
    }else if(code==='g'){
      for(const k of [-1,1]){
        f.box(x+k*.7,1.43,.094,1.39,3.11,.16,oak)
        for(const y of [.51,2.45])f.box(x+k*.99,y,.19,.81,.086,.05,iron)
      }
      f.box(x,3.08,.11,3.13,.18,.3,trim)
    }else if(code==='c')opening(f,x,1.52,1.57,1.31,3,1)
    else if(code==='b'){
      const t=face(f,x,.44)
      t.box(0,1.32,-.23,bay-.13,3.22,.51,dark)
      opening(t,0,1.62,bay-.65,1.96,4,1,cream)
      t.box(0,2.97,.12,bay+.07,.18,.36,dark)
    }else sash(f,x,1.64,w,1.75,2)
    if(code==='c')opening(f,x,h-1.19,1.54,1.34,3,1)
    else sash(f,x,h>7.6?4.78:h-1.34,w,1.55,2)
    if(h>7.6)sash(f,x,h-1.03,w,1.19,2)
    if(i%2===0)opening(rear,-x,h-1.36,1.1,1.29,2,1)
    if(dormers.includes(i)){
      const t=face(f,x,-.66)
      t.box(0,h+.81,-1,1.66,1.59,2,wall)
      opening(t,0,h+.83,1.07,1.04,2)
      pitch(face(t,0,-.99,pi/2),0,h+1.56,0,2.25,1.81,.59,roof,wall)
    }
  }
  for(const k of f.w>12?[-1,1]:[1])stack(f,k*(f.w/2-.72),h+r-.51,-d/2,2,wall===ash?ash:brick)
  return f
}

function bridgeStreet(g){
  // York House and Buchan House. NHLE 1212007, 1367891. The two
  // high round-headed openings at No.5 predate the present doors.
  row([-15222.7,-3720.1,-15215.1,-3729.5],7.24,5.73,2.54,'cds')
  row([-15215,-3729.6,-15208.7,-3737.5],8.1,6.31,2.86,'sds',wash,slate)
  const york=row([-15208.64,-3737.6,-15203.05,-3744.5],8.83,8.61,2.99,'aa',ash,slate)
  sash(york,0,1.65,1.16,1.79,2)
  const buchan=row([-15202.9,-3744.6,-15194.25,-3755.17],10.72,6.44,3.34,'assa',ash,slate,[1,2])
  buchan.box(0,3.32,.09,buchan.w,.19,.21,trim)
  // NHLE 1053082, 1367930 and 1053081. Older casements and stone
  // slates surviving between the early C19 ashlar and stucco fronts.
  row([-15194.18,-3755.3,-15188.67,-3762.04],8.92,5.41,2.8,'dc',rubble,stone,[1])
  row([-15188.6,-3762.14,-15181.8,-3770.2],8.46,5.28,3.07,'bdc',ash,slate)
  row([-15181.7,-3770.3,-15173.5,-3779.26],7.25,5.17,3.27,'cddc',rubble,stone,[0,3])
  row([-15173.4,-3779.4,-15160.62,-3791.3],8.23,5.93,3.11,'sdsdb',ash,slate)
  row([-15160.51,-3791.39,-15151.68,-3799.64],7.9,5.68,2.96,'sds',wash,stone,[0,2])
  row([-15151.61,-3799.76,-15144.2,-3806.52],9.1,5.38,2.41,'dcs')
  // NHLE 1053080. Nos.35–37. The Court Inn turns the corner
  // at the far end of this row, see witneyWestEnd.
  const shop=row([-15144.09,-3806.6,-15132.44,-3817.21],7.5,6.11,2.66,'bsdsdg',wash,slate,[1,4])
  pediment(shop,shop.bay(2),2.89,1.86,.41)
  row([-15132.33,-3817.32,-15123.29,-3825.13],8.67,5.94,2.94,'dscs',ash,stone)
  row([-15123.21,-3825.2,-15115.14,-3832.37],7.43,5.78,2.86,'ssd',rubble,stone)
  for(const [x,z,X,Z,d] of [[-15214,-3754,-15235,-3765,5.2],[-15196,-3770,-15211,-3783,4.65],
    [-15179,-3790,-15208,-3811,5.66],[-15160,-3808,-15183,-3828,4.28],[-15133,-3832,-15152,-3847,7.1]]){
    const f=run(x,z,X,Z)
    shell(f,d,3.71,1.98,rubble,slate)
    for(const u of [-.31,0,.31])door(f,f.w*u,2.09,2.73,oak)
  }
  for(const [x,z] of [[-15259,-3755],[-15241,-3781],[-15213,-3809],[-15192,-3821]])tree(g,x,z,10+Math.abs(x%6),-x)
}

export function witneyApproaches(g){
  bridgeStreet(g)
  parcel([[-15843,-3164],[-15702,-3113],[-15605,-3081],[-15549,-3079],
    [-15426,-3081],[-15426,-3068],[-15547,-3064],[-15650,-3062],
    [-15700,-3076],[-15735,-3094],[-15839,-3135]],gravel)
}
