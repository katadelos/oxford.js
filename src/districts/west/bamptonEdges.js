import {hamCourt} from './bamptonHam.js'
import {Color} from 'three'
import {wallOpening,openingContour} from '../../architecture/masonry/deepOpening.js'
import {mouldings} from '../../architecture/nearby.js'
import {face,iron,pi,run,sides,slate,stack,trim,groundLevel} from '../../architecture/range.js'
import {belt,boundary,buff,stone} from '../east/oldHeadingtonFabric.js'
import {ashlar,rubble,honey,wash,plot,light,entry,rail,roundHead,atticRoof,umber,brick,
  tile,reed,green,blue,yard,cottages,board} from './bamptonFabric.js'
import {crossGable} from '../../architecture/gable.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {gravel,lawn,parcel,path} from '../../landscape/cover.js'
import {tree,willow,gardenTree,broadleaf,shrub} from '../../landscape/trees.js'

// OS 1899 BCA 2022.3832 and 2022.3831. The brook is a ground-cover
// watercourse here. Stop it at the abutments. Drive and foot bridges
// follow the graded road or path, without a separate floor datum.
const brook={colour:'#526454',height:0,priority:14}
function crossing(line,width,timber=false){
  path([[line[0],line[1]],[line[2],line[3]]],width+.9,gravel)
  const f=run(...line),a=f.w/2
  const draw=mouldings(f,640),n=Math.ceil(f.w/(timber?.25:1.05))
  const finish=new Color(timber?'#827159':'#a59981'),edge=finish.clone().multiplyScalar(.66)
  const across=Math.ceil(width/1.2)
  // The pedestrian datum remains the road. Sample both verges as
  // well as both ends so the timber nosings clear the crossfall.
  const point=(x,z)=>[x,groundLevel(f,x,z)+.057,z]
  for(let i=0;i<n;i++){
    const l=f.w*i/n-a,r=f.w*(i+1)/n-a-(timber?.009:0)
    for(let j=0;j<across;j++){
      const z=width*(j/across-.5),Z=z+width/across
      const A=point(l,z),B=point(l,Z),C=point(r,Z),D=point(r,z)
      draw(finish,A,B,C,D)
      for(const [u,v] of [[A,B],[C,D],[B,C],[D,A]]){
        if((u===A&&i&&!timber)||(u===C&&i<n-1&&!timber)||(u===B&&j<across-1)||(u===D&&j))continue
        draw(edge,u,v,[v[0],v[1]-.161,v[2]],[u[0],u[1]-.161,u[2]])
      }
    }
  }
  for(const k of sides){
    const z=k*width/2
    if(timber){
      const posts=Math.ceil(f.w/2.91)
      for(let i=0;i<=posts;i++){
        const x=f.w*i/posts-a,h=groundLevel(f,x,z)
        f.box(x,h+.47,z,.108,1.22,.121,umber)
        if(!i)continue
        const prev=x-f.w/posts
        for(const y of [.43,1.015])f.beam(prev,groundLevel(f,prev,z)+y,z,x,h+y,z,.112,umber)
      }
      f.obstacle(0,z,f.w,.12)
    }else{
      boundary([f.survey(-a,z),f.survey(a,z)],.936)
      for(const j of sides){
        const x=j*a,h=groundLevel(f,x,z)
        f.box(x,h+.294,z,.73,1.69,.69,stone)
        f.box(x,h+1.168,z,.86,.152,.79,buff)
        f.box(x,h+1.277,z,.734,.071,.683,trim)
        f.beam(x-j*.061,h+.864,z,x+j*1.61,h+.26,z+k*.498,.345,buff)
      }
    }
  }
}

// NHLE 1198263: the raised eaves and stone-slate roof are c.1960s.
// BCA 2023.4255 (early 1900s), 2022.3683 BA087F and BA323E.
// The tall paired dormers belong to the adjoining house. On the inn
// itself the small upper sashes interrupt the thick lip of the thatch.
function elephant(){
  const source='NHLE 1198263. BCA 2023.4255, 2022.3683 BA087F/BA323E, OS 1899.'
  const {front:f,rear}=plot('bridge/elephant',[-19737,3493.8,-19724.7,3484.1],8.07,3.99,4.58,rubble,reed,
    {source,ends:sides,roof:atticRoof([-5.13,0,5.13],[],1.41)})
  for(const k of sides){
    const x=k*5.13
    f.bay({id:'tap-'+k,x,width:2.94,frontWidth:1.84,projection:.81,lights:2,columns:2,rows:4,
      base:-.31,y:1.49,height:1.38,top:2.39,surround:honey,trim,returnColumns:1})
    f.box(x,2.44,.45,2.98,.16,1.12,umber,0,0,.17)
    light(rear,'yard-'+k,x,1.43,1.42,1.23,'casement',3,3)
    stack(f,k===1?6.83:-2.51,8.284,-4.04,2,stone)
  }
  for(const j of [-1,0,1])light(f,'middle-'+j,j*.72,1.44,.651,1.51,'sash',1,4)
  entry(f,'lobby',-2.57,green,1.14,2.16)
  f.box(-2.57,2.463,.394,1.74,.147,.888,buff)
  f.box(0,3.924,.107,f.w+.35,.489,.677,reed)
  board(f,-3.69,3.737,'ELEPHANT & CASTLE',1.74)
  entry(rear,'kitchen',2.84,umber,1.16,2.02,0,'boarded')
  const neighbour=plot('bridge/inn-neighbour',[-19748,3503.3,-19737.4,3494.2],6.35,5.12,3.44,honey,tile,
    {source,ends:sides,roof:atticRoof([-3.27,3.17],[-6.19,6.19])}).front
  for(const x of [-3.26,3.17]){
    light(neighbour,'upper-'+x,x,3.89,1.09,1.49,'sash',2,2)
    light(neighbour,'lower-'+x,x,1.49,1.26,1.55,'sash',2,2)
  }
  entry(neighbour,'door',.13,umber,1.14,2.13)
  neighbour.box(.13,2.423,.28,1.92,.179,.793,umber)
  yard('bridge/inn-stable',[-19740,3483,-19731,3476],6.48,3.71,2.65,[-1.7,4.23])
  yard('bridge/inn-barn',[-19730,3465,-19740,3469],4.77)
  boundary([[-19719,3479],[-19721,3464],[-19722,3450]],1.53)
  path([[-19720,3487],[-19723,3481],[-19730,3473],[-19734,3472]],2.96)
}

function bridgeStreet(s){
  path([[-19564,3338],[-19547,3335]],5.8,gravel)
  // BCA 2025.8128 plate 2: a pair of doors closes the view from the
  // hall. Both upper sashes are outboard. Clip the roofs at the turn.
  cottages('bridge/closing-pair',[-19557.6,3379.8,-19565.7,3397.2],7.26,5.12,2.78,[7.98,-11.02],rubble,slate,
    {source:'BCA 2025.8128 photo 2, 2022.3683 a15',next:[-19569,3409.6],stacks:[-8.42,.03,8.44]})
  cottages('bridge/bend',[-19565.7,3397.2,-19569,3409.6],6.59,4.84,2.69,[6.1,-6.45],honey,tile,
    {previous:[-19557.6,3379.8]})
  yard('bridge/bend-stable',[-19552,3379,-19543,3394],6.22,3.86,2.59,[-3,4])
  yard('bridge/east-close',[-19529.7,3415,-19536,3386],3.67,3.23,1.84,[1.69,-9.82,11.16])
  cottages('bridge/lane-foot',[-19570.45,3353.71,-19588.8,3355.5],6.27,4.59,2.91,[-7,6.42,-7.3],honey,tile,
    {roof:atticRoof([-5.37,6.51]),ends:[1]})
  // The triangular end of Bell Lane, 2022.3831. The end door and
  // sash are visible behind the cart in 2025.8128/3.
  const bell=plot('bridge/bell-corner',[-19565.24,3357.27,-19559.97,3349.55],6.31,5.56,3.22,rubble,tile,
    {source:'BCA 2025.8128/3, OS 1899',ends:[1]})
  for(const x of [-2.36,1.97]){
    light(bell.front,'sash-'+x,x,4.27,1.19,1.57)
    if(x>0)entry(bell.front,'bar',x,umber,1.24,2.31)
    else light(bell.front,'parlour',x,1.521,1.89,1.53)
  }
  light(bell.ends[1],'return',-1.06,4.08,1.07,1.52)
  entry(bell.ends[1],'side-door',1.37,umber,1.08,2.23)
  stack(bell.front,-3.54,8.63,-3.16,3,brick.tint)
  boundary([[-19570.45,3353.71],[-19568.41,3350.4],[-19565.18,3345.99]],1.6)
  boundary([[-19588.8,3355.5],[-19591,3355],[-19606,3357]],1.67)
  boundary([[-19565.24,3357.27],[-19570,3364.67],[-19574.8,3368.24]],1.57)
  yard('bridge/shoe-stalls',[-19586,3368,-19605,3373],3.62)
  // BCA 2022.3683 Bampton002 (later clock), bay with hipped
  // pentice, lower side wall and suspended board facing the square.
  const shoe=plot('bridge/horse-shoe',[-19597.8,3388,-19581.6,3378],7.18,5.53,2.72,rubble,tile,
    {source:'BCA 2022.3683 Bampton002, Kelly 1911, OS 1899',ends:sides}).front
  for(const x of [-6.56,-2.22,2.24,6.4]){
    light(shoe,'upper-'+x,x,4.19,1.26,1.447)
    if(x===2.24)entry(shoe,'tap',x,green)
    else if(x===6.4)shoe.bay({id:'bar',x,width:3.65,frontWidth:2.682,projection:1.14,lights:2,columns:2,rows:4,
      base:-.39,y:1.43,height:1.61,top:2.37,roof:{y:2.37,ridge:[[0,3.24,0]],colour:tile}})
    else light(shoe,'ground-'+x,x,1.41,1.341,1.52)
  }
  stack(shoe,6.88,8.22,-3.59,3,brick.tint)
  board(shoe,4.41,4.16,'HORSE SHOE')
  boundary([[-19581.6,3378],[-19573,3372],[-19570,3369]],1.45)
  cottages('bridge/north-three',[-19611,3411,-19593.2,3397.4],8.13,5.18,2.62,[7.04,-8.14,7.2],rubble,tile,
    {ends:[1],blind:[0],stacks:[-10,-3.27,7.36]})
  cottages('bridge/north-pair',[-19632,3426.1,-19614,3415.3],8.67,5.31,2.74,[12.6,-8.2],honey,slate)
  yard('bridge/north-yard',[-19634,3389,-19622,3385],3.62)
  yard('bridge/cart-bay',[-19632,3417,-19634.8,3405],4.21,4.26,2.56,[-2,4])
  boundary([[-19632,3418],[-19625,3402],[-19612,3398]],1.43)
  cottages('bridge/south-six',[-19574,3417.4,-19605.1,3431.7],7.62,4.98,2.87,[5.24,-5.44,6.12,-5.47,-5.8,6.1],
    rubble,slate,{blind:[1,4],stacks:[-11.94,-.239,11.8]})
  cottages('bridge/south-thatch',[-19608,3433.2,-19616,3438.1],6.93,4.14,3.67,[9],rubble,reed)
  yard('bridge/row-store',[-19568,3426,-19554,3419],4.42)
  cottages('bridge/south-pair',[-19619,3441.1,-19634.4,3449.5],9.48,5.18,2.83,[-8.13,9.5],honey,tile)
  cottages('bridge/south-four',[-19642,3453.7,-19667.8,3460.3],6.16,4.86,3.39,[5.14,-6.22,7.52,-7.6],rubble,tile,
    {ends:[1],stacks:[-8.21,4.7,12.5]})
  yard('bridge/south-stable',[-19633,3465,-19612,3461],4.67,3.69,2.13,[-6.47,1.87,8.09])
  yard('bridge/long-barn',[-19650,3491,-19613,3497],7.94,3.83,3.11,[-6.37,9,14.94,-15])
  yard('bridge/barn-return',[-19653,3502,-19654,3486],5.61,4.25,2.67,[3,-4.5])
  yard('bridge/yard-stalls',[-19608,3486,-19594,3484],4.13)
  boundary([[-19669,3468],[-19664,3476],[-19655,3488]],1.62)
  boundary([[-19645,3461],[-19640.97,3477.12]],1.56)
  boundary([[-19639.32,3483.72],[-19638,3489]],1.56)
  path([[-19673,3458],[-19669,3467],[-19656,3478],[-19638,3481]],2.46)
  parcel([[-19650,3472],[-19614,3468],[-19604,3491],[-19651,3494]],gravel)
  // Wheatsheaf with projecting board at the far jamb; open court
  // between it and the broad gate opposite Church Lane, BCA 2023.4849.
  const wheat=cottages('bridge/wheatsheaf',[-19668.31,3449.2,-19652,3437.67],8.3,5.52,2.81,[8.11,-11.63],rubble,slate,
    {source:'BCA 2023.4849 and 2022.3683 BA73B5, Kelly 1911',ends:[1],stacks:[-8.79,-2.05,4.7,8.76]})
  board(wheat,-6.35,4.05,'WHEAT SHEAF')
  boundary([[-19652,3437.67],[-19647,3434],[-19644,3432]],1.53)
  yard('bridge/yard-gates',[-19644,3432,-19645,3420.8],5.46,4.28,3.1,[-1.83,3.79])
  cottages('bridge/chapel-cottage',[-19675,3453.3,-19668.31,3449.2],7.19,4.19,3.41,[7.8],honey,reed)
  chapel('bridge/chapel',[-19685.5,3458.9,-19677.8,3454.8],14.81,5.73,3.27,3)
  cottages('bridge/school-back',[-19666,3418.7,-19654.5,3415.1],5.45,5.03,2.89,[5.79,-6.24],rubble,tile)
  yard('bridge/chapel-store',[-19675,3407,-19673,3418],5.64)
  yard('bridge/wheatsheaf-outshot',[-19670,3425,-19677,3427],7.36)
  cottages('bridge/chapel-end',[-19717,3478.2,-19706,3471.3],7.21,4.74,3.31,[-5.65,7.47],rubble,tile)
  yard('bridge/chapel-close',[-19702,3456,-19714,3460],4.42)
  cottages('bridge/brook-row',[-19688.1,3473.7,-19712.2,3489],6.24,4.23,3.54,[7.1,6.42,-7.4,7.57],wash,reed,
    {source:'BCA 2023.4849, low rendered ranges. Rear divisions from OS.',stacks:[-12.43,-5.5,4.89,13.22]})
  yard('bridge/brook-outshot',[-19700,3500,-19694,3490],3.87)
  elephant()
  boundary([[-19712.2,3489],[-19717,3492],[-19730.7,3502.5]],1.67)
  boundary([[-19694,3463],[-19691,3428],[-19678,3424]],1.39)
  boundary([[-19685.5,3458.9],[-19692.5,3462.8],[-19700,3467]],1.42)
  boundary([[-19687.3,3473],[-19677.1,3467],[-19674.2,3465.47]],1.69)
  boundary([[-19642,3453.7],[-19637.2,3451.6],[-19634.4,3449.5]],1.23)
  boundary([[-19608,3433.2],[-19605.1,3431.7]],1.52)
  boundary([[-19595.4,3399.1],[-19592.4,3394.6],[-19595,3386.25]],1.29)
  boundary([[-19576,3409],[-19578,3403],[-19570,3386]],1.04)
  path([[-19673,3444],[-19675,3438],[-19681,3428],[-19681,3404]],1.57)
  for(const [x,z,h] of [[-19722,3454,14.7],[-19718,3471,10.4],[-19684,3422,10.7],[-19663,3422,10.3],
    [-19608,3385,8.9],[-19588,3363,6.7],[-19622,3457,7.8],[-19634,3468,7.2]])broadleaf(s,x,z,h)
  tree(s,-19720,3477,12)
  tree(s,-19695,3464,10.6)
}

// OS 1899 distinguishes the three meeting houses. Round lights and
// simple timber fittings inferred. The chapel on Bridge Street is
// seen end-on beyond the Wheat Sheaf in BCA 2022.3683 BA19E2.
function chapel(name,line,length,h,rise,bays){
  const axis=run(...line)
  const sideLine=[...axis.survey(-axis.w/2,-length),...axis.survey(-axis.w/2,0)]
  const {front,rear,ends}=plot(name,sideLine,axis.w,h,rise,rubble,slate,{ends:sides,
    source:'OS 1899 BCA 2022.3831/2, Kelly 1911 BCA 2024.7865',inferred:'Order and window schedule.'})
  const f=ends[1]
  entry(f,'doors',0,green,1.65,2.28,.41,'boarded')
  for(const k of sides){
    const x=k*f.w*.291
    light(f,'lobby-'+k,x,h*.52,1.29,h*.55,'fan',3,5)
    roundHead(f,x,h*.795-.645,.713)
    const side=k<0?front:rear
    for(let i=0;i<bays;i++){
      const u=length*((i+.5)/bays-.5)
      light(side,'chapel-'+i,u,h*.51,1.51,h*.63,'fan',3,5)
      roundHead(side,u,h*.825-.755,.831)
      if(i)side.box(u-length/(2*bays),h*.45,.087,.452,h*.93,.306,honey)
    }
    f.box(k*(f.w/2-.287),h/2,.138,.572,h,.295,honey)
    f.beam(k*f.w/2,h+.043,.124,0,h+rise+.09,.124,.172,trim)
  }
  f.cyl(0,h+.69,.037,.696,.696,.177,trim,16,0,pi/2)
  f.cyl(0,h+.69,.136,.521,.521,.063,iron,16,0,pi/2)
  for(let i=0;i<7;i++)f.box(0,h+.69,.181,1.03,.039,.061,trim,0,i*pi/7)
}

// The green has two channels. The eastern one curls towards Wright's
// Hill. Keep a usable path along its bank and between the two parapets.
// BCA 2022.3832 southern sheet, 2022.3623, 2023.4874 (before extension)
// and 2023.5080. The brick pair at the angle lie behind a dwarf wall.
function millGreen(s){
  path([[-19951,3148],[-19922,3211],[-19904,3295],[-19902,3340],[-19843,3369],[-19809,3446],
    [-19798,3476],[-19781,3492],[-19759,3500],[-19749,3506]],5.43,brook)
  path([[-19942,3315],[-19916,3400],[-19877,3473],[-19840,3470],[-19800,3548]],2.3,brook)
  // 1899 SP3003: mill race along the north edge of Mill Street.
  // The FB serves the pair across the race, before College Farm.
  path([[-19800,3548],[-19827,3558],[-19854,3568],[-19889,3573],[-19917,3576]],2.43,brook)
  path([[-19740,3514],[-19730,3552],[-19687,3600],[-19651,3603]],2.14,brook)
  crossing([-19751.86,3515.72,-19741.8,3504.92],7.55)
  crossing([-19804,3555.72,-19791.5,3549.68],7.12)
  crossing([-19885.5,3575.7,-19886.4,3569.2],1.84,true)
  crossing([-19902.8,3578.5,-19904.46,3571.55],5.55)
  cottages('mill/footbridge',[-19891,3565.2,-19879,3563.6],5.09,4.37,3.64,[6,-6],honey,reed)
  yard('mill/yard',[-19883,3551,-19892,3552],4.29,3.38,1.96,[-.49,3.31])
  boundary([[-19891,3565.2],[-19897,3566],[-19899,3541],[-19870,3538],[-19868,3553]],1.28)
  // Brook Cottage is screened by the low wall and pollards in
  // BCA 2022.3623. Keep the middle channel visible from the bridge.
  boundary([[-19739,3510.5],[-19738,3522],[-19733,3531],[-19719,3552]],.87)
  for(const [x,y,h] of [[-19758,3496,12],[-19756,3506,7.67],[-19744,3524,10.84],
    [-19737,3544,8.22],[-19771,3501,11.43],[-19808,3548,10.22],[-19849,3561,11.4]])willow(s,x,y,h)
  for(const [x,y] of [[-19736,3517],[-19743,3519],[-19759,3504],[-19756,3503],[-19763,3500],
    [-19742,3533],[-19768,3555],[-19766,3553],[-19748,3573]])shrub(s,x,y,2.36)
  cottages('mill/north-pair',[-19728,3528,-19722,3538],5.46,4.98,3.14,[6.1,-5.72],brick,slate,
    {source:'OS 1899 and BCA 2023.4874. Shed behind the garden, no end extension.',stacks:[-5.17,2.04]})
  yard('mill/garden-shed',[-19715,3531,-19710,3527],3.61,2.37,1.53,[0],brick,{stall:true})
  cottages('mill/east-row',[-19713,3551,-19697,3571.1],6.51,4.28,3.59,[7.2,-5.14,6.5,-6.87],honey,reed)
  parcel([[-19781,3553],[-19768,3556],[-19719,3610],[-19725,3630],[-19756,3597],[-19774,3575]],lawn)
  const row=cottages('mill/terrace',[-19711,3583,-19725.5,3610],5.37,4.93,2.21,[-5.15,5.24,-4.82,4.84,-5.28,5.31],
    brick,slate,{ends:sides,paint:blue,source:'OS 1899 BCA 2022.3831, Millgreen Terrace; BCA 2023.5080 for junction.'})
  for(let j=0;j<5;j++)row.box((j-2)*row.w/6,1.06,.132,.15,2.19,.39,honey)
  boundary([[-19717,3588],[-19728.6,3609.4]],.81)
  boundary([[-19754.1,3587.9],[-19760.6,3580.8],[-19765,3576.1]],.79)
  boundary([[-19703,3588],[-19719,3617],[-19726,3614]],1.16)
  cottages('mill/angle',[-19735,3623,-19744,3616],5.83,5.07,2.59,[5.56,-5.81],honey,slate,{ends:[-1]})
  cottages('mill/west',[-19755,3589,-19769,3574],6,4.56,3.11,[7,-6.2,7.13],rubble,tile)
  yard('mill/west-store',[-19780,3571,-19770,3569],4.2)
  path([[-19707,3579],[-19728,3614],[-19747,3636],[-19848,3710]],2.19)
  belt(s,[[-19764,3557],[-19748,3575],[-19733,3596]],9.37,14)
  belt(s,[[-19789,3595],[-19831,3651],[-19800,3671],[-19773,3625]],7.41,12)
  cottages('mill/street',[-19849.8,3579.27,-19876,3585],6,5.31,2.83,[6.11,-5.63,7.73,-7.14],rubble,tile,
    {roof:atticRoof([-9.52,4.52]),stacks:[-6.93,6.22]})
  yard('mill/mill-road',[-19819,3571,-19841,3576.84],5.27,3.59,2.31,[-4.91,4.7,8.2])
  cottages('mill/west-pair',[-19939,3572,-19927,3570.4],5.17,4.69,3.11,[6.09,-6.1],rubble,tile)
  // OS 1899, College Farm. The cart entries face the open centre;
  // stone barns around the yard, lower lean-tos on the field side.
  cottages('weald/college-farm',[-19869,3629,-19877,3615],8.26,5.62,3.09,[16],honey,tile,
    {ends:[1],sash:true,roof:atticRoof([-4.74,4.74])})
  yard('weald/north',[-19854,3620,-19834,3610],5.21,4.89,2.8,[-2.91,4.38,8.62])
  yard('weald/lean',[-19825,3615,-19816,3628],3.04,2.87,1.75,[3,-6])
  yard('weald/stackyard',[-19841,3615,-19833,3632],7.77,4.46,3.15,[2.16,-4.84])
  yard('weald/stalls',[-19864,3637,-19846,3628],5.38,3.51,2.23,[6.22,-7,1.23],honey)
  yard('weald/west',[-19862,3660,-19869,3641],4.64,3.24,2.16,[-6.11,3.19,7.92])
  yard('weald/barn',[-19823,3636,-19842,3646],6.14,4.62,3.07,[1.25,-8.41])
  yard('weald/south',[-19846,3667,-19830,3683],5.13,3.58,2.37,[-6.59,5.37])
  cottages('weald/farm-row',[-19840.2,3691,-19845,3672],5.21,4.78,3.16,[7.3,-6.22,6.14],rubble,tile)
  cottages('weald/terrace',[-19838,3693,-19810,3684],6.13,4.89,2.56,[6.41,-5.31,5.97,-5.74,5.91],rubble,slate)
  cottages('weald/turn',[-19832,3712,-19837,3698],7.13,5.14,2.74,[-6.34,8.19],honey,tile)
  cottages('weald/corner',[-19831,3740,-19822,3730],5.31,4.97,2.76,[13],honey,tile,{ends:[1]})
  cottages('weald/lane',[-19789,3753,-19763,3738.2],5.22,5.07,2.71,[5.3,-6.14,6.7,-5.19,6.67],rubble,tile,
    {stacks:[-10.43,1.7,12.12]})
  yard('weald/rick',[-19785,3688,-19765,3669],7.12,4.92,2.91,[0,7.13,-8.24])
  yard('weald/primrose',[-19712,3703,-19719,3693],7.51)
  yard('weald/cross',[-19800,3706,-19790,3719],7.36)
  yard('weald/lane-end',[-19796,3788,-19786,3801],5.55)
  yard('weald/outer-yard',[-19829,3769,-19817,3776],5.62)
  cottages('weald/end',[-19835,3813,-19829,3798],6.25,4.91,2.71,[5.1,-5.3,5.77],rubble,tile)
  yard('weald/end-barn',[-19831,3816,-19813,3822],5.87)
  parcel([[-19868,3639],[-19836,3620],[-19821,3637],[-19857,3658]],gravel)
  path([[-19883,3635],[-19858,3639],[-19843,3644]],3.49)
  const house=cottages('weald/manor',[-19898,3652,-19902,3631],14.84,6.91,3.43,[21],ashlar,slate,{hip:6.47,sash:true})
  crossGable(house,'centre',{x:0,width:4.03,eaves:6.91,rise:1.94,depth:4.38,wall:ashlar,cover:slate})
  path([[-19892,3617],[-19899,3623],[-19904,3624],[-19909,3632]],2.77)
  boundary([[-19997,3612],[-19966,3609],[-19942,3604],[-19905,3598]],1.31)
  boundary([[-19884,3644],[-19851,3704],[-19845,3719]],1.24)
  belt(s,[[-19975,3619],[-19972,3657],[-19945,3669],[-19917,3666]],11.71)
  belt(s,[[-19892,3662],[-19859,3716]],10.47)
  belt(s,[[-19920,3589],[-19963,3594],[-20035,3605]],9.69,16)
}

// NHLE 1367642. Choose late 1905, just after the Gothick rebuilding.
// The big front is EAST: four windows, two slightly advanced under the
// pediment, flanked by lower two-bay wings. No evidence for the form
// of the bust or the renewed 1980s lower boxes beyond the list entry.
function manor(){
  const source='NHLE 1367642, OS 1899 BCA 2022.3832, south wing as rebuilt 1904–05'
  const {front:f,rear}=plot('brook/manor',[-19702.5,3007.3,-19703.2,2990.5],14.23,9.3,3.52,wash,tile,
    {source,hip:5.53})
  for(const x of [-6.17,-2.04,2.04,6.17]){
    const c=Math.abs(x)<3
    if(!c){
      light(f,'attic-'+x,x,7.83,1.23,1.39)
      for(const y of [1.76,4.98])light(f,'side-'+x+'-'+y,x,y,1.63,2.08)
    }
    light(rear,'rear-'+x,x,7.74,1.12,1.39)
    light(rear,'garden-'+x,x,4.63,1.41,1.77)
    if(!c)light(rear,'study-'+x,x,1.61,1.41,1.77)
  }
  const centre=f.elevation('pediment',face(f,0,.281),{base:-1,width:8.07,top:9.3,wall:wash,skin:true})
  centre.box(0,4.19,-.225,8.07,10.22,.129,wash)
  for(const k of sides){
    for(const y of [1.76,4.98]){
      light(centre,'central-'+k+'-'+y,k*2.04,y,1.63,2.08)
      centre.box(k*2.04,y+1.16,.046,1.99,.197,.16,ashlar)
      centre.box(k*2.04,y+1.184,.128,.256,.271,.115,trim)
    }
    centre.beam(0,11.16,.14,k*4.16,9.3,.14,.188,trim)
    stack(f,k*5.22,12.34,-7.13,4,wash.tint)
  }
  centre.gable(0,9.29,-.36,.812,1.88,8.21,wash,pi/2)
  centre.ball(0,11.53,0,.329,.329,.329,trim)
  centre.cyl(0,9.842,.079,.503,.503,.147,umber,20,0,pi/2)
  centre.ball(0,9.986,.149,.137,.184,.158,trim)
  centre.ball(0,9.724,.133,.282,.146,.117,trim)
  centre.box(0,9.542,.12,.381,.103,.191,ashlar)
  roundHead(centre,0,7.43,1.41)
  light(centre,'lunette',0,7.76,1.95,.745,'casement',3,2)
  for(const y of [3.41,6.63,9.12]){
    for(const p of [f,centre])p.course({y,z:.061,height:.178,depth:.192,material:ashlar})
  }
  for(const [name,line] of [['north',[-19703.94,2990.53,-19704.23,2983.6]],['south',[-19703.03,3012.1,-19703.24,3007.34]]]){
    const wing=plot('brook/manor-'+name,line,13.08,6.31,2.82,wash,tile,{source,hip:1.97})
    for(const k of sides)for(const y of [1.65,4.7])light(wing.front,'rooms-'+k+'-'+y,k*wing.front.w*.248,y,1.23,1.71)
    wing.front.box(0,6.41,-.098,wing.front.w,.499,.279,ashlar)
    wing.front.box(0,6.73,-.09,wing.front.w+.138,.144,.382,trim)
  }
  const {front:g}=plot('brook/manor-porch',[-19714.96,3014.2,-19709.44,3013.92],2.29,9.09,2.53,wash,tile,
    {source,roof:(p,{width})=>roofPlanes(p,{wings:[{width:6.9,depth:width,z:-3.45,y:9.09,rise:2.53,yaw:pi/2}],colour:tile})})
  g.gable(0,9.09,-.092,.192,2.53,g.w,wash,pi/2)
  g.ball(0,11.83,0,.247,.247,.247,trim)
  light(g,'mullions',0,7.62,2.64,1.54,'square',3,3)
  g.box(0,8.51,.08,3.11,.141,.231,trim)
  g.bay({id:'oriel',width:3.53,frontWidth:2.24,projection:.86,lights:3,joinery:'casement',rows:4,
    y:4.95,height:1.87,base:3.68,top:6.15,surround:ashlar,brackets:true})
  entry(g,'entry',0,green,1.39,2.36,.68,'glazed')
  for(const k of sides){
    for(const a of [-.133,.133])for(const b of [-.133,.133])
      g.cyl(k*1.41+a,1.24,1.71+b,.155,.155,2.68,trim,8)
    g.obstacle(1.41*k,1.71,.61,.61)
    g.box(k*1.41,2.54,1.71,.75,.213,.75,ashlar)
    g.box(k*1.41,3.26,.91,.633,.412,2.04,honey)
  }
  // Set the shallow porch arch on the capitals of the four-shaft
  // responds and carry its rebate round both flanks.
  const arch=(p,w)=>{
    const cut=inset=>openingContour({width:w-.21-inset,sill:2.507,head:3.074-inset*.5,rise:.413,pointed:true})
    wallOpening(p,{width:w,base:2.507,top:3.18,depth:.369,
      layers:[{depth:0,cut:cut(0)},{depth:.096,cut:cut(.128)},{depth:.369,cut:cut(.128)}]})
  }
  arch(face(g,0,1.921),2.87)
  for(const k of sides)arch(face(g,k*1.623,.876,k*pi/2),1.77)
  g.box(0,3.29,1.73,3.44,.45,.477,ashlar)
  for(let i=-3;i<=3;i++)g.box(i*.518,3.679,1.73,.31,.344,.483,trim)
  const {front:w}=plot('brook/gothick',[-19727.8,3010.2,-19716.15,3009.9],6.35,6.21,2.57,rubble,tile,{source})
  for(const k of sides)for(const y of [1.88,4.69]){
    for(let j=-1;j<=1;j++)w.opening({id:'gothick-'+k+'-'+y+'-'+j,x:k*2.71+j*.94,y,
      kind:'pointed',width:.855,height:2.04,lights:1,bars:1,rise:.44})
  }
  w.box(0,6.29,0,w.w,.62,.418,honey)
  w.box(0,6.66,0,w.w+.168,.134,.581,trim)
  path([[-19691,3116],[-19706,3082],[-19711,3048],[-19712,3016]],2.96)
  yard('brook/manor-stables',[-19715,2980,-19674,2987],5.14,4.19,2.91,[3.7,-9.24,12.37,-17.64],honey)
  yard('brook/manor-east',[-19685,2993,-19662,2997],5.66,3.17,2.61,[2.47,-6.47])
  yard('brook/manor-west',[-19776,3026,-19745,3024],5.61,3.84,2.56,[0,11,-7.83])
  parcel([[-19703,2991],[-19665,2997],[-19671,3029],[-19701,3023]],lawn)
}

function brookStreet(s){
  manor()
  cottages('brook/manor-cottage',[-19625,2993,-19610,3000],9.51,5.29,2.71,[15],honey,slate,{ends:[1]})
  yard('brook/manor-cottage-stalls',[-19623,2985,-19602,2986],5.1)
  yard('brook/rick',[-19643,2955,-19631,2956],4.41)
  yard('brook/rick-return',[-19636,2956,-19638,2972],4.03,3.14,2.09,[1,-5.1])
  parcel([[-19787,2912],[-19735,2899],[-19721,2947],[-19771,2958]],lawn)
  boundary([[-19763,2960],[-19772,2961],[-19786,2911],[-19730,2899],[-19720,2948],[-19759,2959]],1.27)
  for(let i=0;i<6;i++)for(let j=0;j<5;j++){
    const stone=run(-19776+7.24*i+1.67*j,2918-1.33*i+6*j,-19775+7.24*i+1.67*j,2918-1.33*i+6*j)
    stone.box(0,.4,0,.73,1.43,.18,buff)
    stone.ball(0,1.09,0,.361,.22,.09,buff)
    stone.obstacle(0,0,.73,.18)
  }
  path([[-19758,2977],[-19761,2960],[-19767,2939]],1.81)
  belt(s,[[-19793,2913],[-19779,2959]],11.69)
  belt(s,[[-19686,3032],[-19645,3043],[-19618,3057]],12.71)
  belt(s,[[-19689,3081],[-19640,3054],[-19627,3010]],9.22)
  cottages('brook/cemetery',[-19794,2987,-19783,2981],5.49,4.76,3.2,[6.2,-6.37],rubble,tile)
  cottages('brook/west',[-19842,3062,-19844,3040],7.32,5.53,3.21,[-7.34,6.82,-8.03],honey,tile,
    {ends:[-1],sash:true,stacks:[-9.3,2.15,10.09]})
  cottages('brook/east',[-19828,3052,-19825,3068],5.91,4.61,3.14,[5.83,-5.2,-5.24],rubble,tile)
  cottages('brook/side',[-19831,3090,-19834,3079],5.16,5.02,2.51,[11],honey,tile)
  cottages('brook/end',[-19814,3095,-19811,3115],6.41,5.18,3.01,[6.4,-5.74,8.1],rubble,tile,{roof:atticRoof([-6.61,6.55])})
  yard('brook/west-barn',[-19870,3037,-19840,3032],4.33,3.23,2.24,[-4.22,3.18,11.41])
  yard('brook/court-east',[-19841,3114,-19834,3132],6.91,4.28,3.02,[1,-7.45])
  yard('brook/court-north',[-19856,3123,-19847,3119],5.66)
  yard('brook/east-shed',[-19822,3045,-19828,3046],4.14,2.8,1.39,[0],honey,{stall:true})
  boundary([[-19845,3067],[-19865,3071],[-19869,3041]],1.39)
  boundary([[-19815,3068],[-19778,3062],[-19745,3059]],1.71)
  path([[-19833,3035],[-19859,3043],[-19875,3046],[-19896,3051]],2.08)
  parcel([[-19862,3041],[-19845,3037],[-19848,3059],[-19861,3057]],gravel)
  elms()
  yard('broad/garden-house',[-19569,3057,-19578,3055],4.08)
  yard('broad/garden-store',[-19557,3032,-19532,3029],4.14,3.38,1.93,[0,8.17,-8.07])
  cottages('broad/chase',[-19535,3037,-19532,3048],6.41,5.31,2.89,[-5.1,6.28],rubble,tile)
  yard('broad/chase-yard',[-19510,3041,-19513,3020],6.31)
  cottages('broad/north-end',[-19490,3005,-19498,3008],12,5.38,2.64,[-8],honey,tile)
  cottages('broad/pump-row',[-19506,3003,-19525,3008],5.19,4.96,2.78,[7.08,-6.2,6.56],rubble,slate)
  yard('broad/pump-turn',[-19525,3008,-19522,3023],4.21,3.23,1.96,[-1.69,4.42])
  boundary([[-19722,3083],[-19732,3028],[-19732,2985],[-19745,2982]],1.61)
  boundary([[-19566,3039],[-19565,3061],[-19529,3055],[-19525,3019]],1.64)
  path([[-19589,3053],[-19580,3053],[-19569,3051],[-19525,3043],[-19517,3024],[-19518,3005]],1.64)
}

function eastEnd(s){
  // OS 1899 central sheet, yard around the Particular Baptist chapel.
  // Access at the eastern edge of the cottage, not through the house.
  chapel('high/baptist',[-19324,3348,-19334,3348],6.07,4.72,2.67,2)
  cottages('high/chapel-house',[-19332,3341,-19323.5,3341],6.16,5.1,2.59,[8],honey,tile)
  yard('high/chapel-stalls',[-19336,3375,-19336,3357],4.47,3.29,1.92,[-4.16,6.36])
  cottages('high/east-row',[-19286,3340,-19297,3338.6],6.02,5.16,2.91,[5.14,-6.07],rubble,tile)
  const cottage=cottages('high/grange-cottage',[-19299,3338.6,-19308.7,3335],6.38,5.37,2.71,[10],rubble,tile,
    {source:'NHLE 1198660, OS 1899',sash:true,blind:[0]})
  for(const k of sides){
    cottage.box(k*.93,.34,.64,.286,1.14,1.25,honey)
    for(let i=0;i<4;i++)for(const j of sides)cottage.beam(k*.93,.84+i*.41,.08,k*.93,1.22+i*.41,1.16,.055,green)
    cottage.beam(k*.93,.83,1.14,k*.93,2.59,1.14,.084,green)
  }
  boundary([[-19316,3331],[-19309,3333.6]],1.32)
  boundary([[-19297.5,3335.7],[-19284,3337.5],[-19278,3338.6]],1.35)
  boundary([[-19321,3310],[-19308,3315],[-19285,3323.5],[-19278,3324.6]],2.23)
  boundary([[-19274,3325.1],[-19266,3326],[-19262,3312.6],[-19265,3305]],2.07)
  for(const [x,z,h] of [[-19314,3303,11.7],[-19308,3306,9.24],[-19273,3306,12.9],[-19267,3319,10.58],
    [-19288,3347,11.36],[-19319,3353,7.81],[-19239,3330,12.41],[-19215,3323,11.31]])broadleaf(s,x,z,h)
  yard('high/grange-return',[-19299,3345,-19301,3356],5.66,4.67,2.51,[1.98,-2.73],honey,{stall:true})
  grange(s)
  cottages('high/east-lodge',[-19259,3326,-19248,3329],9.82,5.32,3.21,[11],rubble,tile,{ends:[1]})
  yard('high/lodge-wing',[-19252,3315,-19249,3305],5.61)
  cottages('high/fork',[-19234,3334,-19220.5,3335.2],13.1,5.56,3.09,[7.5,-6.33],honey,slate,{ends:[1]})
  yard('high/fork-close',[-19218,3306,-19196,3306],5.67,3.98,2.11,[3.44,-6.15])
  yard('high/fork-yard',[-19194,3312,-19194,3327],4.31)
  boundary([[-19220,3335],[-19219,3324],[-19219,3312]],1.96)
  boundary([[-19248,3329],[-19238,3332]],1.92)
  chapel('fisher/baptist',[-19137.2,3402,-19131.2,3407.4],12.91,5.41,2.77,3)
  path([[-19141,3410],[-19136,3406],[-19134.2,3404.7]],2.09)
  boundary([[-19138.1,3405.1],[-19142,3401.8],[-19125,3381],[-19128,3361],[-19098,3361]],1.13)
  boundary([[-19134.8,3408.1],[-19127,3415],[-19113,3399]],1.09)
  cottages('fisher/lodge',[-19161,3384,-19155,3377],6.62,5.32,2.7,[9],honey,tile)
  yard('fisher/lodge-shed',[-19157.6,3365,-19164.6,3371],4.28)
  cottages('fisher/row',[-19122,3421,-19103,3439.5],8.35,5.08,2.77,[6,-6.94,7,-6.64],rubble,tile)
  yard('fisher/yard',[-19111,3419,-19100,3404],3.93,3.01,1.79,[2.91,-6.42])
  yard('fisher/yard-south',[-19098,3420,-19088,3430],5.47)
  cottages('fisher/east',[-19084,3465,-19077,3476],8.62,4.49,3.07,[6.29,-6.86],rubble,tile)
  cottages('fisher/west',[-19097,3478.3,-19102,3469.2],5.4,4.71,2.99,[5.1,-5.3],rubble,tile)
  cottages('fisher/bridge-row',[-19063,3526,-19077,3531],5.41,4.19,2.78,[4.89,-4.81,5.17],rubble,tile)
  yard('fisher/bridge-shed',[-19066,3538,-19076,3548],4.24)
  yard('fisher/field',[-19032,3572,-19051,3572],5.58)
  cottages('fisher/field-row',[-19041,3588,-19023,3587],4.63,4.88,2.84,[5.19,-6.16,6.78],rubble,tile)
  cottages('fisher/thatched-row',[-18984,3608,-18959,3619],5.82,4.54,3.36,[7.04,-7.29,6.64,-6.51],honey,reed)
  boundary([[-19207,3357],[-19172,3388],[-19143,3415]],1.59)
  belt(s,[[-19199,3369],[-19145,3423],[-19108,3481],[-19104,3525]],12,16)
  path([[-19244,3546],[-19167,3531],[-19118,3532],[-19088,3539],[-19058,3559],[-19043,3561]],4.21,brook)
  path([[-19033,3555],[-19012,3578],[-18948,3595],[-18865,3598]],4.43,brook)
  crossing([-19043.6,3550.7,-19031.3,3566.7],7.39)
}

// BCA 2022.3733 looks east from outside the inn. White, deep eaves,
// a taller gable near the camera and the tall chimney rising behind
// it. The garden front and long lime walk are set out from OS 1899.
function grange(s){
  const {front:f,rear}=plot('high/grange',[-19253,3344,-19278,3340],12.06,6.67,3.74,wash,tile,
    {source:'BCA 2022.3733, OS 1899 BCA 2022.3831',ends:sides})
  for(const x of [-10.43,-6.52,-2.53,1.74,5.49]){
    light(f,'bedroom-'+x,x,5.16,1.16,1.68)
    if(x!==-2.53)light(f,'morning-'+x,x,1.78,1.44,1.87)
    else entry(f,'hall',x,green,1.34,2.36,.691)
  }
  const end=crossGable(f,'cross-wing',{x:9.141,width:6.65,eaves:6.67,rise:3.62,depth:5.97,wall:wash,cover:tile})
  light(end,'attic',0,7.57,1.83,1.11,'casement',3,2)
  light(f,'landing',9.14,4.67,1.675,1.76,'sash',2,4)
  light(f,'cross-room',9.14,1.78,1.87,1.91)
  for(const x of [-10.64,-3.41,6.16,11.29])stack(f,x,x>5?11.42:10.69,-6.03,4,buff)
  f.course({y:6.58,z:.064,height:.23,depth:.307,material:ashlar})
  boundary([[-19278,3338.6],[-19270,3339.9],[-19264.2,3340.65]],1.23,true)
  boundary([[-19260.61,3341.2],[-19246,3343.9],[-19232,3346.8]],1.23,true)
  for(const x of [-3.42,0,3.42])light(rear,'garden-'+x,x,4.91,1.486,1.907)
  entry(rear,'lawn',0,green,1.27,2.41,.612,'glazed')
  for(const k of sides){
    const wing=plot('high/grange-wing-'+k,[...f.survey(k*8.22+3.91,-18.34),...f.survey(k*8.22-3.91,-18.34)],
      6.28,6.11,3.08,honey,slate,{hip:2.74})
    for(const x of sides)for(const y of [1.67,4.69])light(wing.front,'garden-'+x+'-'+y,x*1.64,y,1.36,1.71)
  }
  yard('high/grange-stables',[-19275,3387,-19275,3371],5.18,4.45,2.47,[-3.28,4.29])
  yard('high/grange-shed',[-19290,3363,-19291,3350],4.21)
  parcel([[-19270,3355],[-19253,3358],[-19217,3350],[-19205,3391],[-19237,3403],[-19273,3387]],lawn)
  path([[-19212,3349],[-19237,3369],[-19257,3387],[-19269,3387],[-19271,3362]],2.67)
  path([[-19271,3387],[-19269,3402],[-19267,3442],[-19252,3458]],1.45)
  path([[-19296,3385],[-19274,3445],[-19268,3472],[-19256,3490]],1.83,brook)
  path([[-19258,3453],[-19267,3457],[-19277,3461],[-19292,3469]],1.35)
  crossing([-19277,3461,-19267,3457],1.79,true)
  belt(s,[[-19279,3398],[-19250,3391],[-19214,3372]],10.77)
  belt(s,[[-19227,3383],[-19222,3422],[-19235,3458]],10.12)
  belt(s,[[-19276,3406],[-19271,3434]],8.71)
}

// OS 1899 (BCA 2022.3831) blocks 428–436. Long cart sheds on the
// NORTH, farmhouse across the road, no waterworks at the fork. Keep
// the open field edges and the distant break for the diagonal track.
function astonRoad(s){
  boundary([[-19190,3317],[-19177,3314],[-19136,3307]],1.26)
  boundary([[-19118,3303],[-19097,3291],[-19088,3271]],1.2)
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)
    gardenTree(s,-19166+i*12.82-j*3.11,3292-i*2.78+j*8.24,5.84)
  for(let i=0;i<5;i++)for(let j=0;j<4;j++)
    gardenTree(s,-19101+i*9.48+j*2.9,3313-i*5.36+j*11.57,6.08)
  belt(s,[[-19182,3298],[-19177,3252],[-19114,3241]],8.01)
  belt(s,[[-19152,3289],[-19092,3259]],7.46)
  path([[-19170,3306],[-19167,3283],[-19105,3271],[-19109,3260]],8.33,brook)
  path([[-19027,3261],[-19036,3248],[-19042,3230],[-19044,3215]],3.46)
  yard('calais/north',[-19082,3216,-19044,3209],6.27,4.37,3.11,[-4.39,4,14.11,-14.22])
  yard('calais/west',[-19050,3241,-19056,3222],7.25,4.56,3.48,[-4.61,4.86])
  yard('calais/east',[-19041,3212,-19031,3246],5.54,4.22,2.85,[-6,1.24,11.98,-13.12])
  parcel([[-19055,3214],[-19041,3211],[-19032,3247],[-19048,3243]],gravel)
  cottages('calais/farmhouse',[-19028,3269,-19041,3274],7.69,5.38,3.09,[13],honey,tile,
    {ends:[1],sash:true,source:'OS 1899 BCA 2022.3831 Calais Farm, Kelly 1911.'})
  yard('calais/house-return',[-19036.9,3281,-19033.7,3288.4],5.09,3.16,2.2,[0],honey,{stall:true})
  yard('calais/low-store',[-19003,3258,-19018,3264],4.07)
  yard('calais/orchard',[-19122,3320,-19121,3333],3.94)
  cottages('aston/beam',[-18965,3227,-18948,3224],7.19,5.16,2.92,[8.2,-8.16],rubble,tile,{ends:[-1]})
  cottages('aston/pair',[-18943,3222,-18930,3220.4],5.53,4.61,3.31,[6.7,-6.2],honey,reed)
  yard('aston/garden',[-18950,3206,-18936,3205],4.77)
  cottages('aston/north',[-18868,3059,-18846,3054],5.77,4.51,3.41,[10.7,-11],rubble,tile)
  yard('aston/croft',[-18864,3248,-18882,3250],5.13,3.47,2.03,[0,-5.74])
  belt(s,[[-18876,3234],[-18895,3262],[-18903,3335]],8.84,17)
  belt(s,[[-18668,3212],[-18588,3215],[-18538,3232]],11.97,21)
  belt(s,[[-19084,3311],[-19073,3354],[-19078,3374]],9.89)
  boundary([[-19096,3297],[-19084,3290],[-19043,3269]],1.27)
  boundary([[-18972,3229],[-18970,3209],[-18962,3208]],1.09)
  path([[-18632,3226],[-18605,3202],[-18529,3133],[-18506,3120],[-18475,3118],[-18342,3124]],2.34)
  for(const [a,b,A,B] of [[-19020,3249,-18968,3230],[-18835,3214,-18705,3213],
    [-18766,3228,-18771,3384],[-18569,3248,-18603,3345],[-18407,3292,-18393,3256],[-18383,3317,-18208,3391]]){
    belt(s,[[a,b],[A,B]],4.21,9)
  }
}

export function bamptonEdges(s){
  bridgeStreet(s)
  millGreen(s)
  hamCourt(s)
  brookStreet(s)
  eastEnd(s)
  astonRoad(s)
}

// Taunt 1914 POX0117378/79 and BCA 2023.4180. The arched centre
// sash is repeated in the Venetian groups, but their side lights
// stop at its spring. NHLE 1053595 distinguishes the 1895 rear work.
function elms(){
  const source='POX0117378–9 (1914), NHLE 1053595, BCA 2023.4180'
  const {front:f,rear,ends}=plot('broad/elms',[-19584.65,3031.4,-19586.1,3044.1],8.73,6.48,3.14,
    ashlar,slate,{source,ends:sides,roof:atticRoof([-4,0,4],[-5.7,5.7],1.65)})
  for(const k of sides){
    for(const [floor,base] of [['lower',.74],['upper',3.87]]){
      const id=floor+(k<0?'-north':'-south'),x=k*3.96,spring=base+1.56
      light(f,id,x,base+1.06,1.12,2.12,'fan',3,4)
      roundHead(f,x,spring,.632)
      for(const j of sides){
        const u=x+j*1.01
        light(f,id+'-wing-'+j,u,base+.78,.61,1.56,'sash',1,4)
        for(const a of [-1.39,-.63])f.box(x+j*a,base+.78,.043,.135,1.58,.123,trim)
        f.box(u,spring,.056,.96,.133,.17,trim)
      }
      f.box(x,base-.074,.068,2.97,.107,.232,trim)
    }
    light(rear,'upper-'+k,k*3.44,4.74,1.26,1.55)
  }
  light(f,'landing',0,4.93,1.12,2.12,'fan')
  roundHead(f,0,5.43,.639)
  const head=entry(f,'hall',0,umber,1.32,2.16,.69)
  for(const k of sides){
    f.box(k*.641,4.65,.042,.138,1.56,.16,trim)
    f.box(k*.77,head-.77,.21,.24,.239,.57,trim)
    f.beam(k*.77,head-1.18,.04,k*.77,head-.77,.43,.17,trim)
  }
  roundHead(f,0,head-.611,.837,.56)
  for(const [y,h,d] of [[.15,.48,.138],[3.33,.17,.134],[6.29,.16,.23],[6.44,.12,.33],[6.68,.42,.25],[6.93,.094,.36]])
    f.course({y,z:0,height:h,depth:d,material:ashlar})
  light(ends[-1],'garden',0,1.68,2.18,1.87,'sash',4,4)
  for(const k of sides)rail(f,k<0?-6.36:.83,k<0?-.83:6.36,2.05)
  const south=plot('broad/south-elms',[-19586.1,3044.1,-19586.96,3051.55],6.48,5.71,3.01,rubble,slate,{source})
  for(const k of sides){
    const x=k*1.79
    light(south.front,'room-'+k,x,1.57,1.25,1.66)
    const g=crossGable(south.front,'gable-'+k,{x,width:3.44,eaves:5.69,rise:1.97,depth:2.16,wall:rubble,cover:slate})
    light(south.front,'upper-'+k,x,4.71,1.23,1.69)
    light(g,'attic',0,6.21,.63,.76,'casement',2,2)
    rail(south.front,k<0?-3.74:0,k<0?0:3.74,2.04)
  }
  const back=plot('broad/elms-wing',[-19577.2,3037.7,-19563.1,3039],8.03,5.72,2.61,honey,slate,{source,hip:3.1})
  for(let i=-4;i<=4;i++){
    back.front.box(i*1.56,5.95,0,.82,.58,.36,honey)
    if(i%2)for(const y of [1.66,4.39])light(back.front,'pair-'+i+'-'+y,i*1.5,y,1.24,1.53,'sash',2,2)
  }
  entry(back.front,'service',0,green)
  const next=plot('broad/three-bays',[-19588.5,3055,-19590.27,3067.6],5.62,5.96,2.64,ashlar,slate,
    {source:'POX0117379 (1914), NHLE 1198278. Name in Taunt caption differs from listing.'}).front
  for(const x of [-4,0,4]){
    light(next,'room-'+x,x,4.57,1.33,1.91)
    if(x){
      light(next,'parlour-'+x,x,1.61,1.31,1.79)
      stack(next,x*1.37,8.45,-2.81,2,buff)
      rail(next,x<0?-6.3:.69,x<0?-.69:6.3,1.17)
    }
  }
  entry(next,'porch',0,green,1.21,2.18,.62)
  for(const k of sides){
    next.box(k*.83,1.51,.17,.255,2.98,.38,trim)
    next.box(k*.83,2.91,.19,.39,.19,.42,trim)
    next.beam(k*1.11,3,.47,0,3.55,.47,.15,trim)
  }
  next.course({y:3.21,z:.014,height:.13,depth:.143,material:ashlar})
  boundary([[-19590.27,3067.6],[-19591.56,3075.2]],2.13)
}
