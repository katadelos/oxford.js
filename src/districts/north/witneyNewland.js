import {run,face,shell,wall,passage,arch,pitch,pediment,stack,sash,opening,door,trim,slate,brick,pi,sides} from '../central/highSouthStone.js'
import {framedSash} from '../../core/sash.js'
import {tree} from '../../landscape/trees.js'
import {path,parcel,gravel,clay,lawn} from '../../landscape/cover.js'

// NLS OS 25-inch SP3510–3610, c.1905. Read south from the fork
// down Bridge Street, then east along Oxford Road. Use the EA DSM
// minus DTM for retained roofs, not the modern industrial estates.
// Door positions, garden divisions and the colours are estimates.
// Breaks include the side courts and covered carriage ways on the OS.
const rubble='#bdac8e',ash='#cdb997',wash='#e2d8bf',tile='#877a67'
const green='#304e43',oak='#503326',pane='#38454a'
function house(a,b,A,B,d,h,r,bays,c=rubble,roof=tile,dormers=[]){
  const f=run(a,b,A,B),back=shell(f,d,h,r,c,roof)
  const step=f.w/bays.length
  for(const [i,code] of [...bays].entries()){
    const x=(i+.5)*step-f.w/2,w=Math.min(step*.52,1.32)
    if(code==='d')door(f,x,1.07,2.37,c===wash?green:oak)
    if(code==='s')sash(f,x,1.62,w,1.79,3)
    if(code==='c')opening(f,x,1.51,1.51,1.38,3,1)
    if(code==='b'){
      const bay=face(f,x,.51)
      bay.box(0,1.24,-.33,step-.2,3.47,.66,green)
      opening(bay,0,1.6,step-.66,1.92,4,1,trim)
      bay.box(0,2.92,0,step,.23,.32,trim)
    }
    if(code==='c')opening(f,x,h-1.08,1.43,1.19,3,1)
    else sash(f,x,h>7.6?4.72:h-1.24,w,1.47,3)
    if(h>7.6)sash(f,x,h-1.07,w,1.14,2)
    opening(back,-x,h-1.12,1.1,1.29,2,1)
    if(code==='d')door(back,-x,.96,2.08,oak)
    else opening(back,-x,1.46,1.21,1.27,2,1)
    if(dormers.includes(i)){
      const t=face(f,x,-.76)
      t.box(0,h+.64,-.82,1.53,1.39,1.72,c)
      opening(t,0,h+.7,1.01,.94,2,1)
      pitch(face(t,0,-.81,pi/2),0,h+1.33,0,1.98,1.72,.62,roof,c)
    }
  }
  for(const k of f.w>12?sides:[-1])stack(f,k*(f.w/2-.72),h+r-.64,-d/2,2,c===ash?brick:rubble)
  return f
}

function gate(a,b,A,B,d,h){
  const f=run(a,b,A,B)
  passage(f,d,h,Math.min(1.73,f.w/2-.34),2.49,.71,rubble)
  pitch(f,0,h,-d/2,f.w,d,d*.33,tile,rubble)
  sash(f,0,h-1.19,1.21,1.39,2)
}

// NHLE 1053077 and 1211861. Witney Wool Trail (2019) stop 21,
// view from the fork. Pair of steep stone gables with a recessed
// valley, multi-pane casements, sash band and a porch on columns.
// Rear glazing and the pitch of the wings are reconstructed.
function stapleHall(){
  const f=run(-15058.86,-3843.13,-15076.34,-3836.89)
  const d=8.46,h=5.83
  f.box(0,h/2-.76,-d/2,f.w,h+1.52,d,wash)
  f.block(0,-d/2,f.w,d)
  for(const [x,w,r] of [[-4.84,8.82,4.43],[4.83,8.84,4.57]]){
    pitch(face(f,x,-d/2,pi/2),0,h,0,d,w,r,tile,wash)
    opening(f,x,7.29,1.56,1.14,3,1,trim)
    opening(face(f,-x,-d,pi),0,7.31,1.27,1.08,2,1)
    for(const k of sides)f.beam(x+k*w*.502,h,.064,x,h+r+.084,.064,.145,ash)
  }
  pitch(f,0,h,-d/2,1.13,d,3.21,tile,wash)
  for(const x of [-7.21,-3.33,2.58,6.75]){
    sash(f,x,4.31,1.27,1.69,3)
    if(x<0)opening(f,x,1.54,2.49,1.77,3,3,trim)
    if(x>3)sash(f,x,1.54,1.27,1.78,3)
  }
  f.box(0,2.99,.071,f.w,.13,.198,ash)
  f.box(0,.13,.083,f.w,.56,.21,rubble)
  const porch=face(f,2.58,0)
  door(porch,0,1.23,2.58,green)
  for(const k of sides){
    const x=k*1.14
    porch.cyl(x,1.44,1.04,.134,.161,2.66,trim,12)
    for(const y of [.21,.31,2.58,2.72])
      porch.cyl(x,y,1.04,.21,.21,.116,ash,12)
    for(const y of [.13,2.81])porch.box(x,y,1.04,.46,.14,.46,trim)
    porch.beam(k*1.51,3.06,1.38,0,3.56,1.38,.147,trim)
    porch.obstacle(x,1.04,.44,.44)
    porch.box(k*1.13,1.42,.098,.32,2.86,.24,trim)
  }
  porch.box(0,2.94,.71,3.21,.23,1.51,trim)
  pitch(face(porch,0,.74,pi/2),0,3.05,0,1.62,3.12,.54,slate,ash)
  porch.box(0,.027,.86,3.39,.143,1.88,ash)
  for(const x of [-8.34,4.83])stack(f,x,9.86,-5.64,3,x>0?brick:ash)

  // No.30 between the inn and the court, behind the change of
  // angle of the frontage. The late C19 bay looks into the yard.
  const side=house(-15077.1,-3836.58,-15084.23,-3833.56,10.48,8.52,2.62,'ds',ash,tile)
  const bay=face(side,side.w/2,-8.74,pi/2)
  bay.box(0,2.23,.52,3.28,6.53,1.18,ash)
  for(const y of [1.67,4.51])opening(face(bay,0,1.11),0,y,2.5,1.66,3,3)
  bay.box(0,5.56,.57,3.54,.23,1.48,trim)
  bay.obstacle(0,.57,3.28,1.21)
  house(-15067.51,-3828.11,-15059.67,-3820.68,5.62,5.47,2.48,'csd',rubble)
  house(-15057.47,-3834.03,-15047.48,-3827.11,4.72,5.13,2.34,'cdc',rubble)
  parcel([[-15071,-3822],[-15055,-3833],[-15039,-3824],[-15056,-3809]],gravel)
  path([[-15055,-3843],[-15051,-3836],[-15042,-3829],[-15054,-3817]],2.24)
}

function bridgeStreet(){
  // Kelly's Directory, Oxfordshire p.354 (Leicester 49411), No.28,
  // county court, 1858. OS front block and rear range. The public
  // entrance and detailing of the stone hall are reconstructed.
  const court=run(-15084.8,-3833.3,-15097.36,-3827.4)
  shell(court,14.74,7.12,3.16,ash,slate)
  court.box(0,3.63,.12,court.w,.2,.36,trim)
  for(const x of [-4.66,-2.33,0,2.33,4.66]){
    if(x)opening(court,x,1.92,1.35,2.15,3,3)
    else door(court,x,1.58,2.84,oak)
    sash(court,x,5.13,1.35,2.07,3)
    arch(court,x,6.16,.73,.41)
  }
  court.sign('COUNTY COURT',0,3.43,.3,4.29,.49,ash,oak)
  pediment(court,0,7.17,6.32,1.72)
  for(const k of sides){
    court.box(k*6.51,3.34,.05,.52,7.85,.43,trim)
    const end=face(court,k*court.w/2,-7.37,k*pi/2)
    for(const x of [-5.12,-1.71,1.71,5.12])opening(end,x,3.8,1.62,3.52,3,5)
  }
  stapleHall()
  house(-15119.61,-3808.1,-15131.1,-3797.98,19.31,6.46,3.36,'ssds',ash,slate)
  house(-15131.6,-3797.48,-15138.5,-3791.38,11.48,5.91,2.77,'dsc')
  house(-15138.7,-3791.2,-15146.7,-3783.9,9.91,5.32,3.16,'sds',wash,tile,[0,2])
  house(-15146.8,-3783.8,-15154.7,-3776.5,9,5.89,2.71,'cddc')
  house(-15155.03,-3776.2,-15161.4,-3769.45,9.4,5.69,2.94,'db',ash,slate)
  house(-15161.59,-3769.22,-15170.6,-3758.3,9.78,5.92,2.97,'sdss')
  gate(-15170.74,-3758.15,-15174.1,-3754.1,8.32,5.96)
  house(-15174.2,-3754,-15179.52,-3747.55,7.08,5.47,2.46,'dc',wash,tile,[1])
  house(-15187.23,-3739.02,-15200.31,-3723.84,8.51,5.83,2.36,'sddscs',ash,slate)
  wall(-15097.5,-3827.1,-15118.9,-3808.56,1.26)
  wall(-15180,-3747,-15187.1,-3739.4,1.52)
  path([[-15172,-3756],[-15157,-3744],[-15121,-3708]],3.19)
  parcel([[-15119,-3807],[-15098,-3825],[-15063,-3787],[-15075,-3754]],lawn)
}

// Newland c.1911. Kelly's Oxfordshire Directory p.354 (Leicester
// 52059), NHLE 1289015, Witney Wool Trail (2019) p.11 photograph.
// Six units and eight upper lights. Door pairs below continuous
// labels, central tablet and moulded ashlar stacks. Door colour
// before C20 replacements and rear outshut details conjectural.
function townsend(){
  const f=run(-15013.24,-3833.12,-14987.78,-3817.69)
  const rear=shell(f,5.52,5.01,1.89,ash,slate)
  const step=f.w/6
  for(let i=0;i<6;i++){
    const x=(i-2.5)*step,k=i%2?-1:1
    const w=x-k*1.01
    for(const y of [1.52,3.94]){
      opening(f,w,y,1.23,1.26,2,1,ash)
      for(const s of sides){
        arch(f,w+s*.31,y+.63,.269,.11,.079,.094,trim)
        f.box(w+s*.87,y+.681,.153,.092,.36,.17,trim)
      }
      f.box(w,y+.867,.146,1.85,.118,.211,trim)
      if(y>2)opening(rear,-x,y,1.01,1.13,2,1,trim)
    }
    door(f,x+k*(step/2-.78),.94,2.1,green)
    if(!(i%2)){
      const u=x+step/2
      f.box(u,2.39,.143,3.34,.168,.283,trim)
      for(const j of sides)f.box(u+1.624*j,2.21,.145,.127,.38,.259,trim)
      if(i!==2)opening(f,u,3.94,1.25,1.27,2,1,ash)
    }
  }
  for(const x of [-f.w/2+.61,-step,step,f.w/2-.61]){
    f.box(x,6.93,-2.76,1.31,2.14,.92,ash)
    for(const y of [7.56,7.93])f.box(x,y,-2.76,1.59,.15,1.21,trim)
    for(const k of sides)f.cyl(x+.33*k,8.21,-2.76,.141,.178,.41,brick,9)
  }
  f.box(0,3.92,.091,2.21,1.31,.18,rubble)
  for(const y of [3.23,4.61])f.box(0,y,.191,2.52,.123,.29,trim)
  for(const y of [3.61,3.79,4.01,4.23])f.box(0,y,.197,1.46,.027,.022,tile)
  f.box(0,1.19,-6.59,f.w,3.04,2.14,rubble)
  f.box(0,2.97,-6.6,f.w+.14,.15,2.67,slate,0,0,-.36)
  f.block(0,-6.59,f.w,2.14)
  const sheds=face(f,0,-7.66,pi)
  for(const x of [-12.16,-7.43,-2.48,2.48,7.43,12.16])opening(sheds,x,1.41,.75,.93,2,1)
  const at=(x,z)=>f.point(x,z)
  parcel([at(-15,0),at(-15,3.14),at(15,3.14),at(15,0)],lawn)
  for(const k of sides){
    wall(...at(k*15,3.15),...at(k*1.1,3.15),1.02)
    wall(...at(k*15,3.15),...at(k*15,-8.61),1.03)
    f.box(k*1.07,.54,3.15,.49,1.79,.49,ash)
    f.box(k*1.07,1.42,3.15,.61,.179,.61,trim)
  }
  path([at(-12.4,1.1),at(12.4,1.1)],1.39)
  path([at(0,1.1),at(0,7.2)],1.68)
}

// NHLE 1289018, No.50 Oxford Road. Wool Trail pp.10–11, looking
// across the road. Rear ridge inferred from the EA DSM and plan.
// Preserve the narrower two-storey bay to the viewer's left.
function newlandHouse(){
  const f=run(-14827.54,-3713.46,-14840.47,-3722.31)
  shell(f,6.49,8.84,1.98,ash,slate)
  const back=face(f,0,-6.49)
  back.w=f.w
  const garden=shell(back,6.85,8.15,2.09,rubble,slate)
  for(const k of sides){
    const x=k*(f.w/2-.52)
    stack(f,x,10.11,-3.245,3,brick)
    stack(back,x,9.79,-3.43,2,rubble)
    f.box(k*.86,2.54,.29,.22,.53,.59,trim)
    f.box(k*.79,5.63,.23,.14,.34,.38,trim)
  }
  for(const x of [-4.36,0,4.36]){
    for(const [y,h,rows] of [[1.78,1.88,4],[4.77,1.84,4],[7.38,1.16,2]]){
      if(x||y>2){
        const z=f.cut(x,y,1.31,h)
        framedSash(f.box,x,y,0,1.31,h,pane,trim,trim,3,rows,1,z)
        if(y<7)f.box(x,y+h/2+.08,.139,.31,.29,.27,trim)
      }
      sash(garden,x,y,1.27,h,3)
    }
  }
  door(f,0,1.24,2.36,green)
  opening(f,0,2.63,1.21,.28,3,0)
  f.box(0,3.12,.102,f.w,.18,.32,trim)
  f.box(0,2.92,.34,2.36,.22,1.01,trim)
  f.box(0,5.91,.22,2.12,.18,.61,trim)
  for(let i=-11;i<=11;i++)f.box(i*.684,8.62,.169,.14,.33,.41,trim)
  const left=face(f,-(f.w+4.57)/2,-.07)
  left.w=4.57
  shell(left,10.36,6.49,1.93,ash,slate)
  opening(left,0,1.78,2.12,1.93,5,3)
  sash(left,0,4.77,1.38,1.88,3)
  left.box(0,3.12,.11,left.w,.18,.32,trim)
}

function timberSteps(stairs){
  for(let j=0;j<17;j++)stairs.box(j*.29-2.3,j*.18+.11,.83,.316,.12,1.47,oak)
  stairs.box(3.38,2.98,.83,2,.14,1.47,oak)
  for(const z of [.16,1.5]){
    stairs.beam(-2.53,-.04,z,2.49,2.88,z,.19,oak)
    stairs.beam(-2.53,1.12,z,2.49,4.04,z,.11,oak)
    for(const u of [-2.32,0,2.32])stairs.box(u,1.98+u*.6,z,.097,1.22,.097,oak)
    stairs.box(4.18,1.41,z,.16,3.06,.16,oak)
  }
  stairs.obstacle(.89,.83,6.83,1.47)
}

function workshops(rows){
  for(const [a,b,A,B,d,h,r,office] of rows){
    const f=run(a,b,A,B),rear=shell(f,d,h,r,rubble,slate)
    if(office)timberSteps(face(rear,2.12,0))
    const n=Math.max(1,Math.round(f.w/3.65))
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      if(i===0)door(f,x,Math.min(2.29,f.w/n-.56),2.37,oak)
      else opening(f,x,1.57,1.7,1.76,4,3,pane)
      if(h>5)opening(f,x,h-1.44,1.71,1.82,4,3,pane)
      if(office&&i===4){
        rear.box(x,4.09,.043,1.34,2.23,.103,oak)
        for(const k of sides)rear.box(x+k*.73,4.11,.11,.14,2.36,.17,trim)
        rear.box(x,5.28,.17,1.86,.16,.37,trim)
      }else opening(rear,x,h/2,1.69,h>4.8?2.58:1.62,4,3,pane)
    }
  }
}

// OS SP3610 184, 185 and 189. Newland Blanket Factory had a
// roadside office with wooden steps in the yard (Wool Trail p.10).
// Its stair position, loom-shop lighting and roof divisions, and
// the glove factory elevations on the lane further east are inferred.
function newlandWorks(g){
  // South of the almshouses, the narrow stores are behind the
  // break in the frontage and frame the yard of the County Court.
  workshops([
    [-15007.64,-3808.67,-15027.23,-3815.38,4.14,3.12,1.88],
    [-15054.48,-3805.17,-15045.55,-3814.35,4.91,3.51,2.08],
    [-15045.51,-3814.39,-15038.04,-3822.06,4.87,3.14,1.97],
    [-15052.85,-3790.13,-15036.73,-3777.67,3.4,3.04,1.61],
    [-14970.17,-3839.31,-14961.64,-3846.09,5.31,3.12,2.03]
  ])
  path([[-15031,-3834],[-15030,-3821],[-15031,-3813],[-15045,-3796]],2.94)
  path([[-14985,-3809],[-14978,-3821],[-14972,-3830],[-14959,-3838]],2.45)
  parcel([[-15048,-3797],[-15031,-3814],[-15016,-3807],[-15034,-3786]],gravel)
  parcel([[-15006,-3842],[-14998,-3852],[-14978,-3837],[-14986,-3827]],lawn)
  for(const p of [[-14973,-3814,8],[-14961,-3810,9],[-15003,-3841,6],
    [-15040,-3791,7],[-15059,-3798,6]])tree(g,...p)
  workshops([
    [-14852.61,-3733.01,-14870.43,-3746.17,11.68,6.56,2.74,true],
    [-14892.64,-3715.58,-14875.07,-3728.19,12.16,6.28,3.31],
    [-14916.3,-3714.7,-14902.46,-3695.95,17.83,5.93,3.93],
    [-14871.7,-3719.1,-14899.61,-3691.79,8.8,5.92,2.86],
    [-14923.08,-3705.7,-14908.68,-3683.89,4.41,3.58,1.74],
    [-14730.1,-3582.76,-14713.14,-3561.34,8.8,5.74,2.63],
    [-14730.61,-3584.32,-14719.58,-3593.21,3.38,3.19,1.74],
    [-14733.4,-3551.21,-14722.55,-3560.06,7.03,4.02,2.55]
  ])
  path([[-14852,-3736],[-14857,-3728],[-14867,-3721],[-14877,-3715]],3.19)
  parcel([[-14858,-3724],[-14875,-3710],[-14887,-3702],[-14894,-3708],[-14870,-3730]],gravel)
  path([[-14718,-3626],[-14726,-3617],[-14737,-3605],[-14756,-3586]],3.44)
  path([[-14737,-3605],[-14713,-3573],[-14702,-3560]],2.76)
  parcel([[-14735,-3602],[-14718,-3615],[-14701,-3592],[-14715,-3580]],clay)
  for(const p of [[-14828,-3676,8],[-14844,-3664,7],[-14862,-3651,9],
    [-14833,-3747,8],[-14838,-3752,7],[-14770,-3686,6]])tree(g,...p)
}

function newland(g){
  // Eastern end of the sheet. Carpenters' Arms and W.M. chapel
  // are named on SP3610. The inn board and chapel lights are inferred.
  const inn=house(-14626.6,-3507.6,-14639.1,-3522.1,9.74,6.17,2.68,'ssds',ash,slate)
  inn.sign("CARPENTERS' ARMS",0,3.28,.14,6.14,.56,green,trim)
  house(-14639.3,-3522.3,-14654.7,-3539.8,7.17,5.34,2.32,'cdscdc')
  house(-14610.6,-3490.2,-14624.8,-3506.2,7.29,5.57,2.69,'dscsdc',wash)
  house(-14594.9,-3473.2,-14610.5,-3490.1,7.41,5.23,2.39,'sddccs')
  house(-14636.9,-3561.66,-14623.5,-3546.8,9.14,5.67,2.59,'cddssc')
  house(-14607.7,-3527.7,-14590.2,-3507.1,7.82,5.36,2.64,'cdcsddcs',wash,slate)
  house(-14582.9,-3497.66,-14566.1,-3479.2,7.46,5.51,2.44,'sddcsc')
  const chapel=run(-14675.4,-3547.6,-14681.4,-3554.6)
  chapel.block(0,-6.6,chapel.w,13.2)
  chapel.box(0,2.63,-6.6,chapel.w,7.53,13.2,rubble)
  pitch(face(chapel,0,-6.6,pi/2),0,6.39,0,13.2,chapel.w,3.25,slate,rubble)
  door(chapel,0,1.68,2.63,oak)
  for(const k of sides)lancet(chapel,k*2.47,1.29,2.84,1.81)
  lancet(chapel,0,1.47,1.79,3.73)
  townsend()
  newlandHouse()
  newlandWorks(g)
  for(const [x,z,X,Z] of [
    [-15010,-3842,-14998,-3855],[-14998,-3855,-14975,-3838],
    [-14975,-3838,-14984,-3826],[-15072,-3819,-15054,-3802],
    [-15054,-3802,-15035,-3821],
    [-14856,-3709,-14880,-3683],[-14828,-3687,-14852,-3663],
    [-14775,-3663,-14801,-3634],[-14747,-3627,-14760,-3612]
  ])wall(x,z,X,Z,1.28)
  house(-14843.9,-3724.6,-14850.1,-3728.83,10.12,5.68,2.53,'dc')
  // The street face and the rear wings follow separate lines on
  // plot 185. The long row turns at the lane to the glove works.
  for(const row of [
    [-14813.8,-3704.2,-14823.64,-3710.98,11.86,5.42,2.71,'dccd'],
    [-14797.3,-3691.44,-14813.71,-3704.12,8.31,5.63,2.68,'sddccd',ash,slate],
    [-14784.6,-3681.33,-14797.21,-3691.33,6.74,5.31,2.45,'cddc'],
    [-14770.9,-3670.5,-14784.5,-3681.22,7.11,5.39,2.53,'sddcs'],
    [-14756.3,-3658.89,-14770.81,-3670.4,6.91,5.22,2.42,'cddcsc',rubble,slate],
    [-14742.7,-3648.22,-14756.2,-3658.78,7.34,5.53,2.48,'dccd'],
    [-14730.8,-3638.47,-14742.6,-3648.12,6.33,5.18,2.45,'cddc'],
    [-14717.7,-3624.2,-14730.7,-3638.4,7.44,5.46,2.64,'cddccddc'],
    [-14748.2,-3673.1,-14733.8,-3662.87,5.96,5.47,2.58,'sdsdc',rubble,tile],
    [-14703.1,-3596.23,-14720.8,-3617.2,8.92,5.64,2.71,'csddcds'],
    [-14691.7,-3582.92,-14703,-3596.12,9.24,6.19,2.54,'sdsdb',ash,slate],
    [-14680.2,-3569.6,-14691.6,-3582.8,8.46,5.41,2.68,'sddsc'],
    [-14667.6,-3554.8,-14680.1,-3569.5,7.84,5.29,2.32,'cddcds'],
    [-14654.9,-3539.9,-14667.5,-3554.7,7.33,5.56,2.14,'cdssdc',wash,slate],
    [-14671.3,-3601.1,-14659.2,-3587.3,10.81,6.25,2.83,'bdsd',ash],
    [-14659.1,-3587.2,-14647.8,-3574.2,7.66,5.14,2.27,'dcsc'],
    [-14647.7,-3574.1,-14637,-3561.8,8.19,5.33,2.42,'dcsd']
  ])house(...row)
}

// Holy Trinity, 1849, Benjamin Ferrey. WODC Witney conservation
// area appraisal §8.4.5 (graduated lancets, nave, chancel, gabled
// bellcote). Taunt CC48/00135, 1883, catalogue only. EA roof profile.
// Buttress details, bell and churchyard memorials are interpretative.
function lancet(f,x,w,h,sill){
  const rise=w*.84
  f.box(x,sill+h/2,.046,w,h,.11,pane)
  f.gable(x,sill+h,.047,.114,rise,w,pane,pi/2)
  f.box(x,sill-.08,.11,w+.36,.18,.39,trim)
  for(const k of sides){
    f.box(x+k*(w/2+.07),sill+h/2,.12,.16,h,.2,trim)
    f.beam(x+k*(w/2+.07),sill+h,.12,x,sill+h+rise+.09,.12,.17,trim)
  }
  for(let j=1;j<5;j++)f.box(x,sill+h*j/5,.13,w,.042,.04,oak)
}
function trinity(g){
  const nave=run(-14993.61,-3999.37,-14973.86,-4006.28)
  shell(nave,9.13,6.92,5.29,rubble,slate)
  const east=run(-14973.43,-4007.47,-14963.16,-4011.06)
  shell(east,7.16,5.67,4.59,rubble,slate)
  for(const [f,d,h,count] of [[nave,9.13,6.92,5],[east,7.16,5.67,3]]){
    for(const k of sides){
      const side=face(f,0,k<0?-d:0,k<0?pi:0)
      for(let i=0;i<=count;i++){
        const x=f.w*(i/count-.5)
        if(i<count)lancet(side,x+f.w/(2*count),1.04,h-3.89,2.04)
        side.box(x,h*.31,.25,.58,h*.79,.63,ash)
        side.box(x,h*.24,.58,.64,h*.51,.31,rubble)
        side.box(x,h*.5,.55,.76,.17,.62,trim)
        side.box(x,h*.72,.25,.71,.18,.89,trim)
      }
      side.box(0,.44,.11,f.w,.28,.37,ash)
    }
  }
  const end=face(east,east.w/2,-3.58,pi/2)
  for(let i=-1;i<=1;i++)lancet(end,i*1.56,1.21,5.47-Math.abs(i)*1.37,1.72)
  const west=face(nave,-nave.w/2,-4.565,-pi/2)
  for(let i=-1;i<=1;i++)lancet(west,i*1.68,1.14,4.14-Math.abs(i)*1.42,3.66)
  door(west,0,1.73,2.66,oak)
  arch(west,0,2.71,.99,.77)
  for(const k of sides){
    west.box(k*.97,12.13,-.09,.41,3.74,1.14,ash)
    west.beam(k*1.49,13.83,-.09,0,15.68,-.09,.36,trim)
    west.beam(k*1.49,13.83,.43,0,15.68,.43,.36,trim)
  }
  west.box(0,11.87,-.09,2.76,.41,1.41,trim)
  west.box(0,13.91,-.09,2.61,.31,1.36,trim)
  west.gable(0,14,-.09,1.09,1.47,2.37,ash,pi/2)
  west.cyl(0,12.89,-.09,.29,.54,.84,'#88724b',12)
  west.box(0,13.52,-.09,.1,.58,.12,oak)
  west.box(0,15.93,-.09,.16,1.33,.18,trim)
  west.box(0,16.14,-.09,.86,.19,.18,trim)
  const grounds=[[-15002.6,-4037.9],[-14968,-4042.6],[-14953,-4008.2],[-14966,-3973.1],[-14990,-3967],[-14997,-4000]]
  parcel(grounds,lawn)
  for(let i=0;i<grounds.length-1;i++)wall(...grounds[i],...grounds[i+1],1.04)
  wall(-14997,-4000,-14997.51,-4003,1.04)
  wall(-14998,-4006,-15002.6,-4037.9,1.04)
  path([[-15003,-4003.2],[-14995.2,-4004.1]],2.13)
  for(let j=0;j<4;j++)for(let i=0;i<5;i++){
    const x=i*3.31-6.52,z=j*4.21+5.1
    nave.box(x,.42,z,.21,1.41,.73,ash)
    nave.box(x,.1,z,.52,.31,1.02,trim)
    if(i%2===j%2)nave.box(x,.93,z,.23,.16,1.03,ash)
  }
  for(const [x,z,h] of [[-14990,-4028,13],[-14976,-4032,16],[-14967,-4030,14],[-14962,-3994,12],[-14988,-3980,10]])tree(g,x,z,h,-x)
}

function greenRoad(){
  // Fronts at the fork, Friends Cottage (NHLE 1214100), Friends
  // Meeting House and the ranges stepping up the east of Wood Green.
  for(const row of [
    [-15091.8,-3882.1,-15085.1,-3870.2,8.6,6.31,2.39,'sdss',ash,slate],
    [-15085,-3870,-15076.8,-3857.2,7.39,6.2,2.84,'sddc',wash,tile,[0,3]],
    [-15069.3,-3861.8,-15058.1,-3874.2,7.18,5.74,2.73,'sdssdc',rubble,tile],
    [-15057.5,-3874.6,-15051.93,-3880.81,6.87,5.78,2.76,'csd'],
    [-15051.84,-3880.9,-15046.24,-3887,5.23,6.09,2.63,'dsc'],
    [-15046.19,-3887.1,-15042.19,-3891.65,5.74,5.62,2.41,'cd',ash],
    [-15042.07,-3891.8,-15037.91,-3896.59,6.11,5.93,2.71,'sd',ash],
    [-15037.84,-3896.7,-15032.56,-3902.61,6.44,5.51,2.58,'dc'],
    [-15032.48,-3902.7,-15027.11,-3908.7,7.36,5.69,2.73,'scd'],
    [-15041.16,-3858.61,-15044.18,-3855.33,4.67,5.32,2.23,'dc'],
    [-15011.39,-3891.8,-15022.28,-3879.5,6.91,5.46,2.43,'dcsc'],
    [-15016.1,-3911.5,-15005.7,-3922.9,6.68,5.67,2.87,'cddc',wash],
    [-14980.2,-3924.9,-14989.9,-3914.2,12.92,6.23,3.06,'sds',ash,slate],
    [-14966.7,-3939.8,-14980.1,-3925,9.33,5.34,2.72,'sdsdc'],
    [-14955.5,-3951.9,-14966.6,-3939.9,8.69,5.82,2.69,'cdds',wash],
    [-14939.7,-3967.1,-14954.7,-3951.6,8.47,5.41,2.47,'cdccdc'],
    [-15004.2,-4073,-15014.6,-4058.3,9.53,5.32,2.54,'dccds'],
    [-15015.2,-4058.1,-15027.4,-4040.5,8.36,5.53,2.44,'ccddcc',wash],
    [-15028.4,-4040.4,-15036.3,-4026.4,8.6,5.27,2.57,'csdc']
  ])house(...row)
  // Raised on the bank above the bend. Carry the downhill
  // foundation below the exposed corner of the rear wall.
  const upper=house(-15022.4,-3879.4,-15037.77,-3862.3,6.62,5.24,2.32,'cdsddcs',ash,slate)
  upper.box(upper.w/2-3.1,-1.94,-3.31,6.21,1.28,6.62,rubble)
  const bank=house(-15037.84,-3862.2,-15041.09,-3858.7,4.47,5.18,2.18,'cd')
  bank.box(0,-2.13,-2.235,bank.w,1.58,4.47,rubble)
  const meeting=run(-14990.46,-3913.8,-15000.96,-3902.3)
  shell(meeting,10.53,5.98,3.07,rubble,tile)
  for(const u of [-5.8,-2.88,2.88,5.8])opening(meeting,u,3.1,1.42,3.11,3,5)
  door(meeting,0,1.55,2.62,oak)
  wall(-15010.6,-3891.5,-15004.9,-3897.9,1.63)
  wall(-15002.3,-3900.8,-14986.3,-3882.6,1.63)
  parcel([[-15013,-3891],[-14988,-3917],[-14969,-3893],[-14999,-3862]],clay)
}

// SP3610, the Early family's factory and Woodlands (114).
// Witney Wool Trail (2019) p.12, photographs looking over the green.
// EA 1 m DSM: much taller cross-range at the factory than the
// neighbouring cottages. Reconstruct the loading doors before the
// residential conversion. Rear lights and villa gables approximate.
function woodgreenFactory(g){
  const wing=run(-14902.71,-3983.1,-14912.38,-3995.54)
  const yard=shell(wing,7.74,8.55,2.41,rubble,slate)
  const end=face(wing,wing.w/2,-3.87,pi/2)
  const range=run(-14914.17,-3984.6,-14937.43,-3968.48)
  const rear=shell(range,7.07,8.4,2.22,rubble,slate)
  for(const y of [1.48,4.17,6.97]){
    for(const [side,n,w] of [[end,3,7.74],[wing,4,wing.w],[range,7,range.w],[rear,7,range.w]]){
      for(let j=0;j<n;j++){
        const x=w*((j+.5)/n-.5)
        const load=side===range&&j===2
        if(load){
          side.box(x,y-.23,.052,1.97,2.31,.123,oak)
          for(const k of sides)side.box(x,y-.23+k*.81,.141,2.02,.089,.083,pane)
        }else opening(side,x,y,1.35,1.48,3,2,trim)
        arch(side,x,y+(load?.98:.79),load?1.05:.77,.17,.128,.15,ash)
      }
    }
    for(const x of [2.61,5.49])opening(yard,x,y,1.26,1.48,3,2,trim)
  }
  stack(wing,3.21,10.17,-3.87,2,ash)
  stack(range,-7.7,10.03,-3.53,2,brick)
  parcel([[-14939,-3972],[-14918,-3990],[-14914,-3985],[-14938,-3968]],gravel)
  const villa=house(-14851.14,-3995.45,-14864.68,-3985.64,13.42,6.74,3.98,'ssds',ash,slate,[0,3])
  for(const x of [-5.67,5.67]){
    const bay=face(villa,x,1.07)
    bay.box(0,2.97,-.51,3.62,7.4,1.21,ash)
    pitch(face(bay,0,-1.62,pi/2),0,6.66,0,3.76,3.91,2.25,slate,ash)
    for(const y of [1.74,4.8])opening(bay,0,y,2.04,1.79,3,3,trim)
    opening(bay,0,7.19,.84,.74,2,1,trim)
    bay.block(0,-.53,3.62,1.08)
  }
  house(-14844.48,-4002.32,-14849.14,-3996.85,7.54,4.63,2.31,'wd',rubble,tile)
  parcel([[-14901,-4005],[-14868,-4030],[-14840,-4006],[-14867,-3977]],lawn)
  path([[-14898,-4014],[-14890,-4004],[-14883,-3998],[-14875,-3998],
    [-14865,-4003],[-14860,-4005],[-14858,-3999],[-14862,-3993],
    [-14874,-3988],[-14883,-3993],[-14890,-4004]],2.81)
  path([[-14860,-4005],[-14854,-4007],[-14848,-4000]],2.34)
  for(const p of [[-14904,-3998,10],[-14894,-3992,9],[-14887,-4007,11],
    [-14867,-4013,12],[-14842,-3981,8],[-14862,-3973,7]])tree(g,...p)
}

export function witneyNewland(g){
  woodgreenFactory(g)
  bridgeStreet()
  greenRoad()
  trinity(g)
  newland(g)
}
