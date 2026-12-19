import {site} from '../../core/site.js'
import {run,face,opening,sash,door,shell,arch,wall,stack,trim,brick,slate,pi,sides} from '../central/highSouthStone.js'
import {parcel,path,gravel,pasture,lawn} from '../../landscape/cover.js'
import {puckLane,capeTerrace} from './puckLane.js'
import {lowerMillStreet} from './millStreet.js'
import {broadleaf} from '../../landscape/trees.js'

// Witney Mills c.1904, before the fire. NLS OS 25-inch SP3510,
// plots 99, 100, 101, 216 and 217. EA 1 m DSM less DTM gives the
// surviving ridge bearings and height of the main mill block.
// Ancillary sheds, flues, yard machinery and glazing are indicative.
const stone='#c2b397',ash='#d3c2a2',tile='#897d6b',lime='#ded4bd'
const iron='#393f3e',wood='#554034',green='#345042',glass='#739092'

function mill(a,b,A,B,d,levels,bays,rise,walling=stone,roof=slate){
  const f=run(a,b,A,B),h=levels*3.17+.59
  const back=shell(f,d,h,rise,walling,roof)
  const bay=f.w/bays,w=Math.min(1.87,bay*.59)
  for(const [side,sign] of [[f,1],[back,-1]]){
    for(let i=0;i<bays;i++){
      const x=sign*bay*(i+.5-bays/2)
      for(let j=0;j<levels;j++){
        const y=1.8+3.17*j
        if(!j&&(i===0||i===Math.floor(bays/2))){
          const width=i===0?Math.min(2.84,bay-.31):1.37
          side.box(x,1.16,.077,width,3.14,.16,wood)
          for(let u=-width/2+.15;u<width/2;u+=.15)side.box(x+u,1.16,.17,.019,3.14,.037,'#423127')
          for(const k of sides)for(const v of [.43,2.33])side.box(x+k*width*.34,v,.18,width*.28,.095,.06,iron)
          side.box(x,2.85,.08,width+.44,.29,.26,trim)
        }else{
          opening(side,x,y,w,1.92,4,4,iron)
          side.box(x,y+1.13,.1,w+.37,.27,.24,trim)
          if(levels>1)side.box(x,y+1.15,.14,.26,.34,.22,ash)
        }
      }
    }
  }
  for(const k of sides){
    const end=face(f,k*f.w/2,-d/2,k*pi/2)
    if(levels===4){
      end.gable(0,h,.05,.14,rise,d,brick,pi/2)
      for(const j of sides)end.beam(j*d/2,h,.13,0,h+rise,.13,.29,ash)
    }
    for(let j=0;j<levels;j++)for(const u of sides)opening(end,u*d*.239,j*3.17+1.84,1.52,1.88,3,4,iron)
    if(rise>2.3)opening(end,0,h+.73,1.13,1.02,2,2,iron)
  }
  for(let i=0;i<=f.w/14;i++){
    const x=1-f.w/2+i*14
    if(x<f.w/2)f.cyl(x,h*.48,.21,.082,.082,h,iron,6)
  }
  return f
}

// Witney Wool Trail, stop 25, p.18. The steep gable of the c.1750
// offices faces the entrance. Side elevations and stack spacing inferred.
function offices(){
  const f=run(-15560.69,-3815.68,-15567.88,-3822.98)
  const drive=shell(f,7.24,6.17,3.91,ash,tile)
  door(f,2.63,1.04,2.32,green)
  for(const x of [-3.03,-.25,2.63]){
    sash(f,x,4.51,1.09,1.61)
    if(x<1)sash(f,x,1.69,1.16,1.71)
  }
  for(const x of [-3.16,0,3.16]){
    sash(drive,x,4.49,1.13,1.68)
    if(x===0)door(drive,x,1.11,2.34,green)
    else sash(drive,x,1.68,1.17,1.72)
  }
  const front=face(f,-f.w/2-.071,-3.62,-pi/2)
  for(const k of sides){
    for(const y of [1.67,4.49])sash(front,k*1.57,y,1.16,1.71)
    front.beam(k*3.71,6.12,.01,0,10.23,.01,.23,trim)
    front.box(k*3.5,6.1,.05,.51,.36,.4,trim)
  }
  sash(front,0,7.59,1.14,1.62)
  front.ball(0,10.34,0,.17,.2,.17,trim)
  stack(f,3.87,9.62,-3.62,2,stone)
  const wing=run(-15567.89,-3822.99,-15575.05,-3828.66)
  const lane=shell(wing,5.05,5.25,2.19,stone,tile)
  for(const x of [-1.88,1.88])sash(lane,x,3.84,1.12,1.52)
  opening(lane,-1.88,1.58,1.49,1.49,3,2)
  door(lane,1.88,1.14,2.31,green)
  for(const x of [-2.43,.32,2.61])sash(wing,x,3.84,1.02,1.48)
  door(wing,-2.43,1.11,2.35,green)
  opening(wing,1.38,1.48,2.02,1.57,4,2)
}

// Oxfordshire Blue Plaques, Charles Early. Fulling at Woodford,
// combined spinning and weaving, 1896 boiler chimney. The Mill
// Street wing still has its third floor, lost in 1905. The identity
// of individual sheds within the combined works is less certain.
function works(){
  // NHLE 1213531, SP35450 10370. Six iron casements across four
  // floors under Welsh slate with brick gables and coping stones.
  mill(-15569.8,-3878.7,-15539.5,-3860.6,10.31,4,6,2.56)
  mill(-15599.8,-3893.1,-15570.6,-3879,8.83,2,8,2.57)
  mill(-15539.3,-3860.4,-15528.1,-3854.1,9.75,2,3,2.31)
  // South range parallel to the leat, and the lower drying range
  // projecting beyond the western end of the block.
  mill(-15655.4,-3884.4,-15608.2,-3861.2,14.91,2,13,3.74)
  mill(-15608.1,-3861.1,-15553.4,-3831.3,11.16,2,15,3.42)
  mill(-15653.6,-3873.9,-15624.27,-3860.31,4.31,1,8,1.71,stone,tile)
  mill(-15624.27,-3860.31,-15596.4,-3847.4,4.31,1,7,1.71,stone,tile)
  const furnace=mill(-15538.41,-3832.38,-15527.76,-3827.29,24.33,1,3,2.18,brick)
  const returnMill=mill(-15510.6,-3849.6,-15477.8,-3830,9.47,2,10,3.31)
  // Stepped masonry footings down to the bed of the race. The
  // cross range stands over the leat, leaving a clear waterway.
  for(const k of sides)furnace.box(k*(furnace.w/2-.42),-2.51,-12.16,.89,2.29,24.41,stone)
  for(const z of [-.38,-23.95])furnace.box(0,-2.51,z,furnace.w,2.29,.84,stone)
  returnMill.box(0,-1.74,-9.11,returnMill.w,.83,.82,stone)
  // The fire photograph on p.18 shows segmental heads, three
  // gable lights and finials. The exact roof junction is lost.
  const street=mill(-15542.85,-3811.3,-15508.77,-3797.8,11.36,3,9,3.04)
  street.box(0,6.54,.11,street.w,.22,.28,trim)
  for(let i=0;i<9;i++){
    const x=(i-4)*street.w/9
    for(let j=1;j<3;j++)arch(street,x,2.89+j*3.17,1.14,.26,.25,.16,ash)
  }
  const gable=face(street,-street.w/3,0)
  gable.gable(0,10.1,0,.36,3.32,street.w/3,stone,pi/2)
  for(const k of sides)gable.beam(k*street.w/6,10.16,.23,0,13.52,.23,.24,trim)
  gable.ball(0,13.7,.12,.18,.26,.18,trim)
  gable.box(0,11.53,.16,1.19,1.14,.29,iron)
  for(let i=-1;i<=1;i++)gable.box(i*.34,11.53,.33,.061,1.17,.067,trim)
  mill(-15504.58,-3808.56,-15493.65,-3832.34,17.28,3,6,3.17)
  offices()
  // The wheel pit faces the constricted race. The ironwork and
  // float count are inferred. NHLE confirms the wheel has been lost.
  const pit=run(-15573.1,-3872.2,-15565.2,-3867.7)
  const y=16.21-pit.height+1.85
  pit.cyl(0,y,0,.16,.16,4.68,iron,10,0,pi/2)
  const point=i=>[2.41*Math.cos(pi*i/12),y+2.41*Math.sin(pi*i/12)]
  for(let i=0;i<24;i++){
    const [x,v]=point(i),[X,V]=point(i+1)
    pit.box(x,v,0,.34,.088,1.81,wood,0,pi*i/12)
    for(const k of sides){
      pit.beam(x,v,k*.78,X,V,k*.78,.126,iron)
      if(i%3===0)pit.beam(0,y,k*.78,x,v,k*.78,.135,iron)
    }
  }
  // Wool Trail p.18 gives 110 ft (1895, dated 1896 by Blue
  // Plaques). Use this for the intact shaft. EA's modern 1 m
  // surface resolves only about 21 m here. Taper and bands inferred.
  const chimney=site(0,0,-15558.33,-3821.72,.43)
  chimney.box(0,1.73,0,4.29,5.74,4.29,brick)
  chimney.box(0,4.67,0,4.57,.43,4.57,ash)
  chimney.cyl(0,18.64,0,1.09,1.86,27.72,brick,24)
  for(const h of [5,10.5,16,21.5,23,23.39,28.5,31.76]){
    const r=1.91-(h-4.78)*.0278
    chimney.cyl(0,h,0,r,r,.117,iron,24)
  }
  for(const [h,r] of [[32.45,1.2],[32.79,1.3],[33.15,1.38],[33.36,1.26]])
    chimney.cyl(0,h,0,r,r,.36,brick,24)
  chimney.cyl(0,33.54,0,.98,.98,.055,'#2b2724',24)
  chimney.block(0,0,4.29,4.29)
  // OS tanks on the island above the mill.
  const tank=run(-15584.1,-3902.4,-15551.1,-3890.6)
  tank.box(0,.54,-4.61,tank.w,2.45,9.22,stone)
  tank.box(0,1.81,-4.61,tank.w-.45,.11,8.74,'#547572')
  for(const z of [-9.22,-4.61,0])tank.box(0,1.91,z,tank.w+.22,.45,.42,ash)
  for(const x of [-tank.w/2,2.15,7.23,tank.w/2])tank.box(x,1.91,-4.61,.32,.45,9.34,ash)
  tank.block(0,-4.61,tank.w,9.22)
  parcel([[-15659,-3904],[-15544,-3886],[-15480,-3831],[-15492,-3790],
    [-15614,-3812],[-15661,-3865]],gravel)
  path([[-15592,-3830],[-15615,-3848],[-15638,-3864],[-15665,-3878]],3.21)
}

function cottages(a,b,A,B,n,d,h,roof=tile,c=stone){
  const f=run(a,b,A,B),bay=f.w/n
  const rear=shell(f,d,h,d*.351,c,roof)
  for(let i=0;i<n;i++){
    const x=bay*(i+.5-n/2),offset=bay*(i%2?.221:-.221)
    door(f,x+offset,1.02,2.21,i%2?wood:green)
    opening(f,x-offset,1.51,1.49,1.33,3,1)
    opening(f,x-offset*.61,h-1.06,1.27,1.18,2,1)
    opening(rear,-x,1.46,1.19,1.21,2,1)
    opening(rear,-x,h-1.13,1.05,1.13,2,1)
    if(i%2===0)stack(f,x+bay/2-.46,h+d*.351-.41,-d/2,3,brick)
  }
  return f
}

function millStreet(g){
  // Staggered cottages between the two yard entrances. Retain the
  // small front plots on the north side of the street.
  cottages(-15540.4,-3789.83,-15557.2,-3798.32,2,5.11,5.17)
  cottages(-15507.1,-3797.5,-15501.06,-3795.4,1,9.13,5.46)
  cottages(-15455.8,-3777.98,-15446.9,-3774.73,1,11.67,5.79,slate,ash)
  cottages(-15427.2,-3760.3,-15420.81,-3754.49,1,7.22,4.65)
  cottages(-15364.6,-3700.64,-15375.9,-3706.26,2,9.57,5.49,slate)
  lowerMillStreet()
  puckLane(g)
  for(const p of [[-15388,-3740,8],[-15358,-3720,9],[-15354,-3734,7],[-15321,-3712,8]])broadleaf(g,...p)
  // Plot 87. Three deciduous symbols between the footbridges.
  for(const p of [[-15395,-3801,6.58],[-15381,-3793,7.13],[-15366,-3782,5.69]])broadleaf(g,...p,true)
}

// Nurseryman's glass ranges, OS cross-hatching beside Mill Street.
// The sizes of the panes, ventilation lights and bench fittings are
// conjectural. Keep the groups of parallel houses separate.
function glasshouse(a,b,A,B,d){
  const f=run(a,b,A,B),eaves=2.07,rise=d*.32
  const n=Math.round(f.w/1.46)
  f.block(0,0,f.w,d)
  f.box(0,.06,0,f.w,1.24,d,brick)
  for(const k of sides){
    const z=k*d/2
    f.box(0,1.38,z,f.w,1.48,.056,glass)
    f.box(0,eaves,z,f.w,.14,.17,trim)
    f.box(0,eaves+rise/2,z/2,f.w,.079,Math.hypot(z,rise),glass,0,0,k*Math.atan2(2*rise,d))
    f.box(k*f.w/2,1.37,0,.074,1.51,d,glass)
    f.gable(k*f.w/2,eaves,0,.09,rise,d,glass)
    for(let i=0;i<=n;i++){
      const u=f.w*(i/n-.5)
      f.box(u,1.39,z,.071,1.62,.095,trim)
      f.beam(u,eaves+.067,z,u,eaves+rise+.067,0,.084,trim)
    }
    f.box(k*f.w/2,1.1,0,.14,2.31,1.16,green)
  }
  f.box(0,eaves+rise+.11,0,f.w+.23,.17,.23,trim)
}
function nursery(g){
  parcel([[-15431,-3741],[-15388,-3717],[-15400,-3653],[-15471,-3668]],lawn)
  wall(-15475,-3665,-15339,-3639,1.15)
  wall(-15395,-3715,-15402,-3656,1.09)
  wall(-15480,-3642,-15391,-3627,1.16)
  for(const p of [
    [-15435.8,-3706.6,-15425.2,-3733.2,7.41],
    [-15421.7,-3700.3,-15408.3,-3727.6,2.66],
    [-15435.4,-3699.1,-15438.1,-3687.4,8.03],
    [-15430.9,-3669.5,-15421.4,-3689.7,5.48],
    [-15423.2,-3666.9,-15416.2,-3685.8,5.58],
    [-15414.7,-3663.6,-15409.1,-3687.2,4.51],
    [-15408.9,-3663.2,-15403.1,-3687.4,4.14],
    [-15438.3,-3663.5,-15421.6,-3660.2,6.71],
    [-15418.6,-3658.8,-15402.9,-3656.3,2.83],
    [-15414.1,-3700.6,-15398.5,-3695.8,4.7],
    [-15410.5,-3712.1,-15398.1,-3708.4,8.63]
  ])glasshouse(...p)
  path([[-15419,-3730],[-15430,-3705],[-15437,-3680],[-15443,-3661]],1.56)
  for(let i=0;i<8;i++)path([[-15457+i*2.1,-3696],[-15464+i*2.1,-3670]],1.64,
    {colour:i%3?'#66763f':'#8e744e',height:i%3?.31:.05})
  capeTerrace(g)
  cottages(-15382.2,-3610.8,-15368.2,-3608.39,3,8.86,5.34)
  cottages(-15364.3,-3606.9,-15348.6,-3602.9,3,8.62,5.62,slate)
  cottages(-15472,-3669.8,-15467.7,-3692.4,4,5.43,4.95)
  parcel([[-15488,-3615],[-15407,-3598],[-15412,-3572],[-15497,-3588]],pasture)
}

// Estimated rack and pinions beside the lower footbridge.
function millSluice(){
  const sluice=run(-15418.75,-3812.52,-15423.2,-3810.3),h=16.4-sluice.height
  for(const k of sides){
    sluice.box(k*2.77,h-.16,0,.88,4.26,2.14,stone)
    sluice.box(k*1.33,h+.68,0,.16,3.43,.15,iron)
    sluice.cyl(k*1.33,h+2.39,0,.33,.33,.06,iron,12)
  }
  sluice.box(0,h-.49,0,4.65,1.26,.35,wood)
  sluice.box(0,h+1.77,0,6.68,.28,.35,wood)
}

export function witneyMills(g){
  millSluice()
  works()
  millStreet(g)
  nursery(g)
}
