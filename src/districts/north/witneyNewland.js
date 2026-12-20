import {villageHedge} from './duckHedges.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {hippedRange} from '../../architecture/hipped.js'
import {yardGate} from '../../architecture/yardGate.js'
import {yardStair} from '../../architecture/yardStair.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {industrialRange} from '../../architecture/industrial.js'
import {millNeighbours,stapleHall} from './witneyStaple.js'
import {run,face,shell,wall,arch,pitch,pediment,stack,sash,opening,door,trim,slate,brick,pi,sides,gradedSill,groundLevel} from '../../architecture/range.js'
import {tree} from '../../landscape/trees.js'
import {bed,path,parcel,gravel,clay,lawn} from '../../landscape/cover.js'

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
  millNeighbours()
  wall(-15097.5,-3827.1,-15118.9,-3808.56,1.26)
  wall(-15180,-3747,-15187.1,-3739.4,1.52)
  parcel([[-15119,-3807],[-15098,-3825],[-15063,-3787],[-15075,-3754]],lawn)
}

// Newland c.1911. Kelly's Oxfordshire Directory p.354 (Leicester
// 52059), NHLE 1289015, Witney Wool Trail (2019) p.11 photograph.
// Six units and eight upper lights. Door pairs below continuous
// labels, central tablet and moulded ashlar stacks. Door colour
// before C20 replacements and rear outshut details conjectural.
function townsend(){
  const f=run(-15013.24,-3833.12,-14987.78,-3817.69)
  const {front,rear}=streetRange({id:'witney/townsend',period:'1911–12',depth:5.52,eaves:5.01,
    source:'OS SP3610, NHLE 1289015, Kelly’s Oxfordshire p.354',
    inferred:'Door leaves, inscription and outshut lights',wall:material('ashlar',ash),
    roof:{rise:1.89,cover:slate}},f)
  function pair(id,x,y){
    for(const k of sides){
      front.opening({id:id+'-'+k,kind:'segmental',x:x+k*.339,y,width:.571,height:1.23,
        lights:1,rows:3,bars:1,rise:.118})
      front.box(x+k*.813,y+.646,.141,.112,.39,.202,trim)
      front.box(x+k*.813,y+.473,.16,.176,.1,.233,trim)
    }
    front.box(x,y+.832,.142,1.749,.119,.247,trim)
    front.box(x,y+.76,.111,1.688,.047,.18,ash)
  }
  const step=f.w/6
  for(let i=0;i<6;i++){
    const x=(i-2.5)*step,k=i%2?-1:1
    const w=x-k*1.01
    pair('ground-'+i,w,1.52)
    pair('upper-'+i,w,3.94)
    rear.opening({id:'rear-'+i,kind:'casement',x:-x,y:3.94,width:1.01,height:1.13,lights:2,rows:3})
    const entry=x+k*(step/2-.78)
    front.door({id:'door-'+i,x:entry,width:.94,height:2.01,kind:'boarded',paint:green})
    for(const side of sides)front.box(entry+side*.607,1.13,.054,.132,2.31,.184,ash)
    if(!(i%2)){
      const u=x+step/2
      f.box(u,2.39,.143,3.34,.168,.283,trim)
      for(const j of sides)f.box(u+1.624*j,2.21,.145,.127,.38,.259,trim)
      if(i!==2)pair('shared-'+i,u,3.94)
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
  const boundary=face(f,0,3.15)
  boundary.w=30
  yardGate(boundary,{clear:1.82,height:1.02,wall:rubble,cap:ash})
  for(const k of sides)wall(...at(k*15,3.15),...at(k*15,-8.61),1.03)
  for(const x of [-step*2,0,step*2])path([at(x,-7.66),at(x,-10.12)],1.14)
  path([at(-15.94,-10.12),at(15.94,-10.12)],1.36)
  path([at(-12.4,1.1),at(12.4,1.1)],1.39)
  path([at(0,1.1),at(0,7.2)],1.68)
  // Keep the shared walk free between the three pairs of doors.
  for(const k of sides)villageHedge([at(k*2.27,2.53),at(k*14.37,2.53)],.71,.49)
}

// NHLE 1289018, No.50 Oxford Road. Wool Trail pp.10–11, looking
// across the road. Rear ridge inferred from the EA DSM and plan.
// Preserve the narrower two-storey bay to the viewer's left.
function newlandHouse(){
  const f=run(-14827.54,-3713.46,-14840.47,-3722.31)
  const site={period:'1911–12',source:'OS SP3610 Newland House, NHLE 1289018',
    inferred:'Garden windows, details of copings, rear path and paint',wall:material('ashlar',ash)}
  const {front}=streetRange({...site,id:'witney/newland-house',depth:6.49,eaves:8.84,
    roof:{rise:1.98,cover:slate}},f)
  const back=face(f,0,-6.49)
  back.w=f.w
  const {rear:garden}=streetRange({...site,id:'witney/newland-garden',wall:factoryStone,
    depth:6.85,eaves:8.15,roof:{rise:2.09,cover:slate}},back)
  for(const k of sides){
    const x=k*(f.w/2-.52)
    stack(f,x,10.11,-3.245,3,brick)
    stack(back,x,9.79,-3.43,2,rubble)
    for(const [s,d,h,r] of [[f,6.49,8.84,1.98],[back,6.85,8.15,2.09]]){
      for(const u of sides)s.beam(k*f.w/2,h+.1,(u-1)*d/2,k*f.w/2,h+r+.1,-d/2,.22,trim)
    }
    for(const [u,y,z] of [[.86,2.91,.85],[.79,5.91,.47]]){
      f.box(k*u,y-.24,z/2,.17,.37,z+.06,trim)
      f.beam(k*u,y-.61,.09,k*u,y-.19,z,.14,trim)
    }
  }
  function keyed(side,id,x,y,width,height,lights,rows){
    side.opening({id,kind:'sash',x,y,width,height,lights,rows})
    for(const k of sides)side.box(x+k*(width/2+.084),y,.052,.152,height+.13,.19,ash)
    side.box(x,y+height/2+.089,.051,width+.337,.174,.19,ash)
    side.box(x,y+height/2+.093,.117,.287,.28,.214,trim)
  }
  for(const x of [-4.36,0,4.36]){
    for(const [y,h,rows] of [[1.78,1.88,4],[4.77,1.84,4],[7.38,1.16,2]]){
      const id='sash-'+x+'-'+y
      if(x||y>2){
        if(y<7)keyed(front,id,x,y,1.31,h,3,rows)
        else front.opening({id,kind:'sash',x,y,width:1.31,height:h,lights:3,rows})
        garden.opening({id,kind:'sash',x,y:y>7?7.02:y,width:1.27,height:h,lights:3,rows})
      }
    }
  }
  front.door({id:'entrance',x:0,width:1.24,height:2.27,paint:green,fanlight:'square',fanHeight:.4})
  garden.door({id:'garden',x:0,width:1.11,height:2.19,paint:green})
  f.box(0,3.12,.102,f.w,.18,.32,trim)
  f.box(0,2.92,.34,2.36,.22,1.01,trim)
  f.box(0,5.91,.22,2.12,.18,.61,trim)
  f.box(0,8.76,.26,f.w+.36,.17,.69,trim)
  for(let i=-11;i<=11;i++)f.box(i*.684,8.52,.24,.14,.33,.49,trim)
  const left=face(f,-(f.w+4.57)/2,-.07)
  left.w=4.57
  const bay=streetRange({...site,id:'witney/newland-bay',depth:10.36,eaves:6.49,
    roof:{rise:1.93,cover:slate},gableEnds:[-1]},left)
  keyed(bay.front,'lower',0,1.78,2.12,1.93,5,4)
  keyed(bay.front,'upper',0,4.77,1.38,1.88,3,4)
  left.box(0,3.12,.11,left.w,.18,.32,trim)
  bay.rear.door({id:'service',x:0,width:.96,height:2.07,paint:oak,kind:'boarded'})
  bay.rear.opening({id:'upper',kind:'sash',x:0,y:4.77,width:1.22,height:1.62,lights:3,rows:4})
  path([f.point(0,-13.34),f.point(0,-16.55),f.point(-10.12,-16.55),left.survey(0,-10.36)],1.37)
}

const factoryStone=material('rubble',rubble)
const newlandSite={
  period:'1911–12',wall:factoryStone,source:'OS SP3610 plot 184, Witney Wool Trail (2019) p.10',
  inferred:'Office stair position, roof breaks and mill fenestration'
}
function blanketOffice(){
  const {front,rear,ends}=streetRange({...newlandSite,id:'witney/newland-office',
    from:[-14852.61,-3733.01],to:[-14870.43,-3746.17],depth:11.68,eaves:6.56,
    roof:{cover:slate,rise:2.74},gableEnds:[-1]})
  const bay=front.w/6,x=bay*1.5,sill=3.09
  for(const f of [front,rear,ends[-1]]){
    const count=f===ends[-1]?3:6
    for(let i=0;i<count;i++){
      const u=f.w*((i+.5)/count-.5)
      for(const j of [0,1]){
        const id='bay-'+i+'-'+j
        if(f===rear&&j&&i===4){
          f.door({id,x,sill,width:1.18,height:2.19,paint:green})
          yardStair(f,{id:'office-stair',x,sill,paint:oak})
        }else if(!j&&((f===front&&i===0)||(f===rear&&i===1))){
          f.door({id,x:u,width:2.29,height:2.56,paired:true,kind:'boarded',paint:oak})
        }else if(f!==rear||j||i!==3){
          f.opening({id,kind:f===front?'sash':'fixed',x:u,y:j?4.71:1.66,
            width:f===front?1.32:1.78,height:1.83,lights:f===front?3:4,rows:5})
        }
      }
    }
    f.course({y:3.06,height:.16,depth:.22,material:material('ashlar',ash)})
  }
  stack(front,6.71,8.78,-5.84,2,brick)
}

function workshops(rows){
  for(const [a,b,A,B,d,h,r] of rows){
    const f=run(a,b,A,B),rear=shell(f,d,h,r,rubble,slate)
    const n=Math.max(1,Math.round(f.w/3.65))
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      if(i===0)door(f,x,Math.min(2.29,f.w/n-.56),2.37,oak)
      else opening(f,x,1.57,1.7,1.76,4,3,pane)
      if(h>5)opening(f,x,h-1.44,1.71,1.82,4,3,pane)
      opening(rear,x,h/2,1.69,h>4.8?2.58:1.62,4,3,pane)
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
  blanketOffice()
  for(const [name,from,to,depth,floor,rise,bays,ends] of [
    ['east',[-14892.64,-3715.58],[-14875.07,-3728.19],12.16,2.85,3.31,6,[]],
    ['west',[-14916.3,-3714.7],[-14902.46,-3695.95],17.83,2.71,3.93,6,[1]],
    ['yard',[-14871.7,-3719.1],[-14899.61,-3691.79],8.8,2.71,2.86,11,[1]]
  ])industrialRange({...newlandSite,id:'witney/newland-'+name,from,to,depth,floor,rise,bays,ends,
    levels:2,doors:[1],rearDoors:[]})
  workshops([
    [-14923.08,-3705.7,-14908.68,-3683.89,4.41,3.58,1.74],
    [-14730.61,-3584.32,-14719.58,-3593.21,2.32,3.19,1.74],
    [-14733.4,-3551.21,-14725.51,-3557.64,4.96,4.02,2.55]
  ])
  // The glove shop faces across the narrow court towards the
  // allotment lane. No firm identification of the occupier.
  const glove={period:'1911–12',source:'OS SP3610 Glove Factory, east of 186',
    inferred:'Storeys, glazing, slate, loading doors and division of workrooms',wall:factoryStone}
  industrialRange({...glove,id:'witney/glove-shop',from:[-14730.1,-3582.76],to:[-14713.14,-3561.34],
    depth:8.8,levels:2,floor:2.61,rise:2.63,bays:8,doors:[1,6],rearDoors:[2],ends:[1],segmental:1})
  industrialRange({...glove,id:'witney/glove-store',from:[-14722.9,-3564.1],to:[-14732.3,-3576.35],
    depth:4.21,levels:1,floor:2.88,rise:1.45,bays:4,doors:[2],rearDoors:[],ends:[1]})
  // Keep the lane on the east side of the office all the way to
  // the rear corner. Gate treatment inferred from the mapped gap.
  yardGate(run(-14849.73,-3729.3,-14853.45,-3731.92),{clear:3.31,wall:rubble,cap:ash})
  path([[-14847.1,-3736.6],[-14851.6,-3730.6],[-14856.8,-3723.4],
    [-14859.7,-3719.9],[-14865,-3719.4],[-14872,-3722.4],[-14881,-3715.8]],2.98)
  parcel([[-14858,-3724],[-14875,-3710],[-14887,-3702],[-14894,-3708],[-14870,-3730]],gravel)
  // OS 185/186: keep the narrow approach central between the
  // two end walls before widening out among the allotments.
  path([[-14711.5,-3627.79],[-14716.68,-3623.08],[-14721.85,-3618.36],
    [-14728.5,-3612.29],[-14737.37,-3604.2]],2.68)
  path([[-14737.37,-3604.2],[-14757.32,-3586.01],[-14775,-3571]],3.22)
  villageHedge([[-14740,-3605.54],[-14759,-3588.7],[-14777,-3573.61]],1.14)
  villageHedge([[-14742.7,-3594.8],[-14755.65,-3583.51],[-14772,-3570]],1.17)
  const allotments=run(-14797,-3637,-14752,-3601)
  for(const x of [-20,-10,0,10,20])bed(allotments,x,12.54,9.16,22.59,lawn,8)
  villageHedge([[-14803,-3632],[-14824,-3613],[-14843,-3592]],1.32)
  for(const p of [[-14807,-3630,6],[-14819,-3615,7],[-14828,-3607,6]])tree(g,...p)
  path([[-14739,-3603],[-14735,-3586.2],[-14734.31,-3583.25],[-14714.84,-3559.13]],2.76)
  parcel([[-14735,-3602],[-14718,-3615],[-14701,-3592],[-14715,-3580]],clay)
  // Tree symbols along the footpath opposite the factory and the
  // garden division returning south-west behind Newland House.
  villageHedge([[-14822,-3738],[-14808,-3729],[-14795,-3721]],1.19)
  villageHedge([[-14846,-3671],[-14854,-3663],[-14875,-3681]],1.11)
  for(const p of [[-14828,-3676,8],[-14844,-3664,7],[-14862,-3651,9],
    [-14833,-3747,8],[-14838,-3752,7],[-14770,-3686,6]])tree(g,...p)
}

// OS SP3610 plot 185. Oxford Road postcards POX0138409 (1900–10)
// and POX0138420 (1900) show low rubble cottages, render, casements,
// projecting door hoods and shared stacks. Use them for local details,
// not as evidence of which household occupied a particular bay.
function oxfordCottages(){
  for(const [name,from,to,houses,depth,eaves,rise,cover,finish] of [
    ['west',[-14784.6,-3681.33],[-14797.21,-3691.33],2,7.12,5.31,2.45,tile,factoryStone],
    ['middle',[-14765.9,-3666.55],[-14784.5,-3681.22],4,6.35,5.39,2.53,slate,factoryStone],
    ['short',[-14756.3,-3658.89],[-14765.81,-3666.44],2,4.22,4.91,2.21,tile,material('render',wash)],
    ['east',[-14733.8,-3640.92],[-14756.2,-3658.78],6,6.15,5.18,2.45,slate,factoryStone],
    ['lane',[-14717.7,-3624.2],[-14733.44,-3640.51],4,8.12,5.46,2.64,tile,factoryStone]
  ]){
    const s=run(...from,...to)
    const {front,rear,plots}=pairedTerrace(s,{id:'witney/oxford-road-'+name,period:'1911–12',
      source:'OS SP3610 plot 185, POX0138409, POX0138420',inferred:'Divisions, stacks and rear service lights',
      width:s.w,depth,eaves,base:-1.47,wall:finish,roof:{rise,cover},houses,doorInset:.91,windowFraction:.17})
    // Leave the service walk and rear door swings clear before
    // the planted strips. Dividing walls follow separate OS lines.
    bed(s,0,-depth-6.5,s.w-.5,8.34,lawn,houses*4)
    path([s.point(-s.w/2,-depth-1.28),s.point(s.w/2,-depth-1.28)],1.06,clay)
    for(const {id,door:x,window:u,party} of plots){
      if(party!==null)stack(s,party,eaves+rise-.48,-depth/2,4,brick)
      front.door({id:id+'-entry',x,width:.93,height:2.01,paint:cover===tile?oak:green})
      rear.door({id:id+'-yard',x:-x,width:.86,height:1.97,kind:'boarded',paint:oak})
      if(name==='east'||name==='middle'){
        front.box(x,2.39,.27,1.56,.105,.72,slate,0,0,.24)
        for(const k of sides)front.beam(x+k*.58,1.93,.06,x+k*.58,2.29,.48,.082,oak)
      }
      for(const f of [front,rear]){
        const v=f===front?u:-u
        for(const j of [0,1])f.opening({id:id+'-'+j,x:v,y:j?eaves-1.11:1.41,
          kind:cover===tile?'casement':'sash',width:j?1.05:1.34,height:j?1.21:1.37,
          lights:cover===tile?2:3,rows:cover===tile?3:4})
      }
    }
  }
  // Independent garden lines run back to the allotment boundary.
  for(const [a,b,A,B] of [
    [-14791,-3677,-14805,-3661],[-14783,-3670,-14796,-3654],
    [-14776,-3665,-14789,-3649],[-14770,-3660,-14783,-3644],
    [-14763,-3656,-14775,-3638],[-14757,-3650,-14769,-3634],
    [-14750,-3644,-14762,-3629],[-14742,-3638,-14755,-3623],
    [-14734,-3628,-14748,-3617],[-14805,-3661,-14740,-3610]
  ])wall(a,b,A,B,1.06,rubble)
}

// W.M. Chapel, south side of Oxford turnpike. OHC circuit records
// NM2/21/D1/1–2 (1828). POX0570012 (1984) shows a gabled chapel
// behind a narrow entrance, but the catalogue gives High Street.
// Tentatively associate it with the narrow range by the OS label.
// Omit the later sign and porch. Door and lights are reconstructions.
function missionChapel(){
  const {front,rear,ends}=streetRange({id:'witney/newland-chapel',period:'1911–12',
    source:'OS SP3610 plot 189, OHC NM2/21, POX0570012 (1984)',
    inferred:'Exact range, entrance and window details',from:[-14695.21,-3560.31],
    to:[-14685.4,-3568.83],depth:6.4,eaves:4.43,wall:factoryStone,
    roof:{rise:2.16,cover:slate},gableEnds:sides})
  const street=ends[1]
  street.door({id:'entry',x:0,width:1.52,height:2.25,paint:green,paired:true,fanlight:'square',fanHeight:.36})
  street.opening({id:'gallery',kind:'fixed',x:0,y:3.51,width:1.58,height:1.04,lights:3,rows:3})
  for(const k of sides)street.opening({id:'flank-'+k,kind:'fixed',x:k*2.04,y:1.81,
    width:1.04,height:1.44,lights:2,rows:4})
  for(const side of [front,rear]){
    for(const x of [-4.45,-1.29,1.87])
      side.opening({id:'hall-'+x,kind:'sash',x,y:2.31,width:1.28,height:2.47,lights:3,rows:6})
  }
  ends[-1].door({id:'yard',x:0,width:.97,height:2.08,paint:oak})
  const gate=face(street,0,4.9)
  gate.w=6.86
  yardGate(gate,{clear:2.1,height:1.02,wall:rubble,cap:ash})
  path([street.survey(0,.12),street.survey(0,4.9),street.survey(0,14.4)],1.86)
  for(const k of sides)villageHedge([street.survey(k*2.64,1.1),street.survey(k*2.64,4.43)],.79,.55)
}

// OS plot 189 and the named Carpenters' Arms P.H. beside the lane
// opposite 278. Projecting board and return stable use are inferred.
function carpenters(g){
  const inn=run(-14628.25,-3509.48,-14639.1,-3522.1)
  const site={period:'1911–12',source:'OS SP3610 Carpenters’ Arms, plot 189',
    inferred:'Bay rhythm, sign paint, rear service use and gateway',wall:factoryStone}
  const {front,rear,ends}=streetRange({...site,id:'witney/carpenters-arms',depth:8.47,
    eaves:6.17,roof:{rise:2.68,cover:slate},gableEnds:[-1]},inn)
  for(const f of [front,rear]){
    for(const x of [-6.42,-3.21,0,3.21,6.42]){
      if(!x)f.door({id:'entrance',x,width:1.18,height:2.23,fanlight:'square',fanHeight:.38,paint:green})
      else f.opening({id:'lower-'+x,kind:'sash',x,y:1.54,width:1.49,height:1.79,lights:3,rows:4})
      f.opening({id:'upper-'+x,kind:'sash',x,y:4.62,width:1.25,height:1.61,lights:3,rows:4})
    }
  }
  for(const k of sides){
    stack(inn,k*7.46,8.34,-4.24,3,brick)
    ends[-1].opening({id:'yard-'+k,kind:'casement',x:k*2.32,y:1.56,width:1.32,height:1.52,lights:2,rows:3})
  }
  front.box(0,3.21,.13,7.14,.83,.21,green)
  front.sign("CARPENTERS' ARMS",0,3.21,.246,6.92,.64,green,trim)
  for(const y of [2.79,3.63])front.box(0,y,.17,7.35,.085,.31,ash)
  const gate=face(inn,-inn.w/2-2.11,0)
  gate.w=4.15
  yardGate(gate,{clear:3.04,pier:.49,height:1.32,wall:rubble,cap:ash})
  const at=(x,z)=>inn.survey(x,z)
  path([at(-10.42,7.83),at(-10.42,-10.62),at(-9.8,-16.33),at(-4.17,-23.52)],2.75)
  parcel([at(-12,-8.5),at(8,-8.5),at(8,-24),at(-12,-24)],gravel)
  wall(...at(8.31,-8.6),...at(8.31,-31),1.24)
  villageHedge([at(8.31,-31),at(-4,-31),at(-11.86,-31),at(-11.86,-19)],1.16)
  tree(g,...at(5.4,-22),6)
  const store=face(inn,3.72,-15.79,-pi/2)
  store.w=9.42
  const stable=streetRange({...site,id:'witney/carpenters-stable',depth:4.26,eaves:3.24,
    roof:{rise:1.59,cover:tile}},store)
  stable.front.door({id:'cart',x:1.91,width:2.68,height:2.64,paint:oak,paired:true,kind:'boarded'})
  stable.front.opening({id:'stable',x:-2.11,y:1.69,width:1.57,height:.91,kind:'fixed',lights:4,rows:2})
}

function newland(g){
  carpenters(g)
  house(-14639.3,-3522.3,-14654.7,-3539.8,7.17,5.34,2.32,'cdscdc')
  house(-14610.6,-3490.2,-14624.8,-3506.2,7.29,5.57,2.69,'dscsdc',wash)
  house(-14594.9,-3473.2,-14610.5,-3490.1,7.41,5.23,2.39,'sddccs')
  house(-14636.9,-3561.66,-14623.5,-3546.8,9.14,5.67,2.59,'cddssc')
  house(-14607.7,-3527.7,-14590.2,-3507.1,7.82,5.36,2.64,'cdcsddcs',wash,slate)
  house(-14582.9,-3497.66,-14566.1,-3479.2,7.46,5.51,2.44,'sddcsc')
  missionChapel()
  townsend()
  newlandHouse()
  newlandWorks(g)
  oxfordCottages()
  // OS 191: tree line above Oxford Road. Leave the metalled fork
  // west of the triangular verge and the cottages on 275 open.
  parcel([[-14810,-3723],[-14765,-3697],[-14750,-3680],[-14786,-3703]],lawn)
  villageHedge([[-14808,-3721],[-14783,-3707],[-14759,-3693],[-14747,-3680]],1.12)
  for(const p of [[-14795,-3710,7],[-14784,-3704,6],[-14774,-3698,7],
    [-14763,-3690,7],[-14754,-3684,5],[-14723,-3655,5],[-14709,-3640,6]])tree(g,...p)
  for(const [x,z,X,Z] of [
    [-15010,-3842,-14998,-3855],[-14998,-3855,-14975,-3838],
    [-14975,-3838,-14984,-3826],[-15072,-3819,-15054,-3802],
    [-15054,-3802,-15035,-3821],
    [-14856,-3709,-14880,-3683],[-14828,-3687,-14852,-3663]
  ])wall(x,z,X,Z,1.28)
  house(-14843.9,-3724.6,-14850.1,-3728.83,10.12,5.68,2.53,'dc')
  // The street face and the rear wings follow separate lines on
  // plot 185. The long row turns at the lane to the glove works.
  for(const row of [
    [-14813.8,-3704.2,-14823.64,-3710.98,11.86,5.42,2.71,'dccd'],
    [-14797.3,-3691.44,-14813.71,-3704.12,8.31,5.63,2.68,'sddccd',ash,slate],
    [-14748.2,-3673.1,-14733.8,-3662.87,5.96,5.47,2.58,'sdsdc',rubble,tile],
    [-14703.1,-3596.23,-14720.8,-3617.2,8.92,5.64,2.71,'csddcds'],
    [-14691.7,-3582.92,-14703,-3596.12,9.24,6.19,2.54,'sdsdb',ash,slate],
    [-14685.98,-3576.76,-14691.6,-3582.8,7.86,5.41,2.68,'ds'],
    [-14667.6,-3554.8,-14681.37,-3571.44,7.84,5.29,2.32,'cddcds'],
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
  // OS SP3610 parcel 92, angled corner following Narrow Hill.
  const grounds=[[-15000.7,-4025.7],[-14983.4,-4051.4],[-14959.3,-4036.5],
    [-14952.4,-4007.6],[-14966.4,-3969.7],[-14990.3,-3966.1],[-14997,-4000]]
  parcel(grounds,lawn)
  for(let i=0;i<grounds.length-1;i++)wall(...grounds[i],...grounds[i+1],1.04)
  yardGate(run(-14997,-4000,-14998.14,-4008.4),{clear:2.73,height:1.04,wall:rubble,cap:ash})
  wall(-14998.14,-4008.4,...grounds[0],1.04)
  path([[-15003,-4003.2],[-14997.57,-4004.2],[-14995.78,-4003.45]],2.13)
  for(let j=0;j<4;j++)for(let i=0;i<5;i++){
    const x=i*3.31-6.52,z=j*4.21+5.1
    nave.box(x,.42,z,.21,1.41,.73,ash)
    nave.box(x,.1,z,.52,.31,1.02,trim)
    if(i%2===j%2)nave.box(x,.93,z,.23,.16,1.03,ash)
  }
  for(const [x,z,h] of [[-14990,-4028,13],[-14976,-4032,16],[-14967,-4030,14],[-14962,-3994,12],[-14988,-3980,10]])tree(g,x,z,h,-x)
}

// OS SP3510, c.1911. The eastern bank drops nearly three metres
// across the seven bays. Inferred steps at the three door groups.
// Keep a rigid ridge per group and take each doorstep from the DTM:
// the rear paths are appreciably higher than the street.
function bankHouses(name,line,depth,eaves,rise,groups,wall,cover){
  const baseline=run(...line),step=baseline.w/groups.join('').length
  let start=-baseline.w/2
  for(const [index,bays] of groups.entries()){
    const end=start+step*bays.length
    const s=run(...baseline.point(start,0),...baseline.point(end,0))
    const {front,rear}=streetRange({id:'witney/green-road-'+name+'-'+(index+1),period:'1911–12',
      source:'OS SP3510, EA DTM',inferred:'Roof divisions, thresholds, sash and casement positions',
      depth,eaves,wall,roof:{rise,cover}},s)
    for(const [i,code] of [...bays].entries()){
      const u=(i+.5)*step-s.w/2
      for(const side of [front,rear]){
        const back=side===rear,x=back?-u:u,casement=back||code==='c'
        if(code==='d'){
          const width=back?.94:1.07,sill=gradedSill(side,x,width,.09,.16)
          side.door({id:'door-'+i,x,width,height:back?1.99:2.19,
            sill,kind:back?'boarded':'panelled',paint:oak})
          side.box(x,sill-.26,.087,1.28,.41,.27,rubble)
        }else side.opening({id:'lower-'+i,x,y:groundLevel(side,x,.16)+(casement?1.46:1.54),
          kind:casement?'casement':'sash',width:back?1.21:casement?1.47:1.32,
          height:back?1.22:casement?1.38:1.63,lights:back?2:3,rows:casement?3:4})
        side.opening({id:'upper-'+i,x,y:eaves-(back?1.01:1.18),kind:casement?'casement':'sash',
          width:back?1.1:1.31,height:back?1.11:1.36,lights:back?2:3,rows:casement?3:4})
      }
    }
    for(const k of s.w>12?sides:[-1])stack(s,k*(s.w/2-.72),eaves+rise-.64,-depth/2,2,cover===slate?brick:rubble)
    start=end
  }
}

function greenRoad(){
  // Fronts at the fork, Friends Cottage (NHLE 1214100), Friends
  // Meeting House and the ranges stepping up the east of Wood Green.
  for(const row of [
    [-15091.8,-3882.1,-15085.1,-3870.2,8.6,6.31,2.39,'sdss',ash,slate],
    [-15085,-3870,-15076.8,-3857.2,7.39,6.2,2.84,'sddc',wash,tile,[0,3]],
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
  bankHouses('fork',[-15069.3,-3861.8,-15058.1,-3874.2],7.18,5.74,2.73,['sdssdc'],factoryStone,tile)
  bankHouses('rise',[-15057.5,-3874.6,-15051.93,-3880.81],6.87,5.78,2.76,['csd'],factoryStone,tile)
  bankHouses('upper',[-15022.4,-3879.4,-15037.77,-3862.3],6.62,5.24,2.32,
    ['cd','sd','dcs'],material('ashlar',ash),slate)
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

// OS SP3610, by Woodlands (114). Early collection POX0441081,
// Manufactory Woodgreen, 1850: tall doors among small segmental
// lights, a pedimented entrance and deep cornice on the return.
// The print predates the target and is used for detail, not plan.
function woodgreenFactory(g){
  const site={period:'1911–12',source:'OS SP3610, Early POX0441081 (1850)',
    inferred:'Retention of entrance case and loading bays, yard elevations and roof pitch',
    wall:factoryStone}
  const wing=hippedRange({...site,id:'witney/woodgreen-office',
    from:[-14910.1,-3993.44],to:[-14917.42,-3988.17],depth:13.63,eaves:9.13,
    roof:{rise:0,cover:slate}})
  const mill=hippedRange({...site,id:'witney/woodgreen-mill',
    from:[-14916.36,-3986.7],to:[-14939.84,-3969.8],depth:8.15,eaves:8.43,
    roof:{rise:2.56,cover:slate}})
  const front=wing.front
  front.door({id:'office',x:-1.73,width:1.42,height:2.43,paint:oak})
  pediment(front,-1.73,2.79,2.99,.87)
  for(const [y,h,d] of [[8.56,.18,.43],[9.39,.71,.37],[9.78,.19,.56]])
    front.box(0,y,-.04,front.w+.22,h,d,trim)
  for(const [x,y,h] of [[1.69,1.53,1.71],[1.69,5.86,1.82],[-1.73,6.23,2.31]])
    front.opening({id:'office-'+x+'-'+y,kind:'sash',x,y,width:1.32,height:h,lights:3,rows:4})
  front.box(-1.73,7.62,.18,1.91,.21,.45,trim)
  for(const f of [mill.front,mill.rear,mill.right,wing.left,wing.rear]){
    const n=f.w>20?8:f.w>12?4:2
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      for(let j=0;j<3;j++){
        const id='bay-'+i+'-'+j
        if(f===mill.front&&(i===2||i===4)){
          f.door({id,x,sill:.12+2.74*j,width:1.56,height:2.05,paired:true,kind:'boarded',paint:oak})
          arch(f,x,2.74*j+2.31,.91,.24,.14,.16,ash)
        }else if(f===wing.rear&&!i&&!j){
          f.door({id,x,width:1.23,height:2.37,paint:oak})
        }else f.opening({id,x,y:1.44+2.74*j,kind:f===mill.front?'segmental':'fixed',
          width:1.39,height:1.42,lights:3,rows:3})
      }
    }
  }
  stack(mill.front,10.46,10.31,-4.07,2,ash)
  stack(mill.front,-9.89,10.44,-4.07,2,brick)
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
