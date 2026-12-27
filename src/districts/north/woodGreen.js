import {cottageRange,entrance,yardRoom} from './witneyNorthRanges.js'
import {profile} from '../../architecture/geometry/moulding.js'
import {site} from '../../core/site.js'
import {hippedRange} from '../../architecture/hipped.js'
import {run,sides,stack,arch,gradedSill,groundLevel} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {yardGate} from '../../architecture/yardGate.js'
import {material} from '../../architecture/materials.js'
import {tree,broadleaf,standard} from '../../landscape/trees.js'
import {path,parcel,gravel,lawn,pasture} from '../../landscape/cover.js'
import {house as farmhouse,barn as farmShed,boundary} from './ducklington.js'
import {hedge} from './duckWest.js'

const stone='#bead90',trim='#ddcbac',oak='#5c4434',iron='#353635',slab='#7e7463',slate='#56595f'
const tile='#855340',cream='#e9dfc7',green='#2c5141'

// NHLE 1214023, No.43 The Chestnuts, SP36090 10626. Use the
// earlier three bays before the 1950s tripartite replacement. The
// fanlight is described as brought in, installation date uncertain.
// EA DSM and DTM, SP3610, and 25-inch parcel 124.
function chestnuts(){
  const wall=material('rubble',stone),dressing=material('ashlar',trim)
  const {front:f,rear,ends}=streetRange({
    id:'witney/chestnuts',period:1905,source:'NHLE 1214023, OS SP3610 parcel 124',
    from:[-14918.7,-4124.17],to:[-14908.58,-4117.13],depth:7.41,eaves:6.26,
    wall,roof:{rise:3.6,cover:slab},gableEnds:[-1]
  })
  // Packer POX0170243 and POX0170244 (1910–30). Two doorcases.
  // The hip over the side windows and the small dormers belong
  // to No.45, not to the three-bay gabled house on its left.
  const d=7.41
  function sash(side,id,x,y){
    side.opening({id,kind:'sash',x,y,width:1.31,height:1.822,lights:2,rows:3,
      trim:material('paint',cream),sill:dressing})
    for(const k of sides)side.box(x+k*.786,y,.086,.16,2.17,.196,dressing)
    side.box(x,y+1.012,.101,1.82,.201,.231,dressing)
  }
  for(const [side,mitres] of [[f,[1,0]],[rear,[0,1]],[ends[-1],[1,1]]]){
    side.moulding({y:5.831,mitres,colour:trim,profile:profile(-.024,0)
      .projection(.142).fillet(.054).ovolo(.042,.064).fillet(.071)
      .cavetto(.104,.092).fillet(.106).weather(.288,.042).points})
    side.moulding({y:.29,mitres,colour:trim,profile:[[0,-.102],[.137,-.102],[.137,.058],[0,.104]]})
  }
  for(const k of sides){
    const u=(f.w/2-.615)*k
    f.box(u,9.37,-d/2,1.03,3.28,1.23,wall)
    for(const y of [10.73,11.06])f.box(u,y,-d/2,1.21,.161,1.42,dressing)
    for(const j of sides)f.cyl(u,11.374,-d/2+j*.299,.128,.169,.591,'#986449',9)
  }
  for(const y of [1.85,4.716]){
    for(const k of sides)sash(f,'side-'+k+'-'+y,k*3.895,y)
    sash(rear,'garden-'+y,-3.83,y)
  }
  sash(f,'centre',0,4.716)
  entrance(f,'hall',0,1.37,green,{height:2.36,trim,fanlight:'round',fanHeight:.574})
  entrance(rear,'garden',-.51,1.13,oak)
  for(const k of sides){
    f.box(k*.871,1.33,.156,.241,2.664,.314,trim)
    for(const x of [-.063,0,.063])f.box(k*.871+x,1.37,.318,.031,2.29,.037,stone)
    f.box(k*.871,2.94,.28,.288,.582,.447,trim)
    for(const [y,w,d] of [[.192,.341,.391],[2.638,.369,.429],[3.189,.449,.689]])
      f.box(k*.871,y,d/2-.014,w,.137,d,trim)
    f.beam(k*.871,2.812,.311,k*.871,3.118,.602,.13,trim)
    f.beam(k*1.21,3.226,.532,0,3.82,.532,.151,trim)
  }
  // Rear service wing and stair turret in the listing. The plan
  // resolves the long wing but not the turret roof or stair lights.
  const service=streetRange({
    id:'witney/chestnuts-service',period:1905,source:'NHLE 1214023',
    from:[-14906.47,-4125.37],to:[-14900.47,-4134.37],depth:4.18,
    eaves:4.99,wall,roof:{rise:2.53,cover:slab}
  })
  service.front.door({id:'kitchen',width:1.02,height:2.12,paint:green,kind:'boarded'})
  for(const side of [service.front,service.rear]){
    for(const x of [-3.29,3.29])for(const y of [1.4,3.86])
      side.opening({id:'light-'+x+'-'+y,kind:'casement',x,y,width:1.12,height:1.32,lights:2,rows:3})
  }
  const stair=streetRange({
    id:'witney/chestnuts-stair',period:1905,source:'NHLE 1214023',
    from:[-14899.78,-4124.42],to:[-14902.65,-4126.43],depth:3.12,
    eaves:6.42,wall,roof:{rise:1.66,cover:slab}
  })
  for(const y of [2.86,5.33])stair.front.opening({id:'landing-'+y,kind:'sash',
    x:0,y,width:1.08,height:1.54,lights:2,rows:3})
  // No.45, NHLE 1214025. Plainer timber lintels on the
  // eight-pane windows. Date of fanlight and attic joinery uncertain.
  const house45=cottageRange({id:'witney/wood-green-45',period:1905,
    source:'NHLE 1214025, OS SP3610, POX0170243 and POX0170244',
    inferred:'Dormer spacing, door paint, rear windows and west ridge stack',
    from:[-14908.49,-4117.08],to:[-14897.08,-4109.19],depth:10.78,
    wall,eaves:6.64,roof:{rise:3.94,cover:slab},hip:4.07},
    [-2.66,2.36].map(x=>({x,setback:.78,hipped:true,w:1.51,lift:1.621,head:.489})))
  const right=house45.front
  // Free hip with two sashes to the garden. Reserve a full
  // facing on the end and meet it at both jamb returns.
  const garden=house45.ends[1]
  function largeSash(side,x,y){
    side.opening({id:'sash-'+x+'-'+y,kind:'sash',x,y,width:1.584,height:1.919,
      lights:4,rows:4,trim:material('paint',cream),sill:dressing})
    side.box(x,y+1.054,.05,1.977,.184,.183,oak)
  }
  for(const side of [right,house45.rear]){
    for(const y of [1.88,4.966])for(const k of sides){
      if(side===right||k===-1)largeSash(side,k*4.029,y)
    }
    largeSash(side,0,4.966)
  }
  for(const y of [1.88,4.966])for(const x of [-2.837,2.576])largeSash(garden,x,y)
  entrance(right,'hall',0,1.478,green,{kind:'glazed',height:2.297,fanlight:'round',fanHeight:.719})
  arch(right,0,2.415,.817,.817,.139,.217,trim)
  for(const k of sides){
    right.box(k*.867,1.258,.071,.18,2.315,.197,trim)
    right.beam(k*.981,2.811,.061,k*.981,3.18,.521,.149,trim)
    right.box(k*.981,3.219,.293,.493,.133,.701,trim)
    right.beam(k*1.377,3.249,.539,0,3.988,.539,.169,trim)
  }
  stack(right,-5.627,10.026,-5.39,3,stone)
  stack(right,1.551,10.24,-5.39,2,tile)
  yardRoom('wood-green-45-store',[-14885,-4123],[-14879,-4131],4.51,3.75,2.36,'cdw',
    {source:'OS parcel 124, POX0650323'})
  yardGate(run(-14922,-4117,-14911,-4109.57),{clear:2.32,x:-.772,height:1.46,wall,cap:dressing})
  yardGate(run(-14911,-4109.57,-14882,-4090),{clear:2.34,x:-12.12,height:1.56,wall,cap:dressing})
  boundary([[-14879,-4092],[-14860,-4107]],.94)
  path([f.survey(0,.11),[-14917.14,-4113.71],[-14922,-4107]],1.66)
  path([right.survey(0,.11),[-14906.55,-4106.55],[-14911.72,-4099]],1.83)
  parcel([[-14916,-4119],[-14898,-4106],[-14885,-4096],[-14906,-4105],[-14921,-4115]],lawn)
}

// Small houses climbing Narrow Hill and Madley Lane. OS SP3510
// and SP3610–11. Lower and upper rhythms from the plot schedules
// below, sash weights and lintels after WODC CAA §§8.3–4. Infer
// the unphotographed yard faces. No further opening on party walls.
function house([a,b,A,B],depth,eaves,rise,down,up,cover=slab,stacks='lr'){
  const name=a>=-14845?'madley':a<=-15015?'narrow-hill':'wood-green'
  const line=run(a,b,A,B)
  const base=Math.min(-.73,...sides.flatMap(k=>[0,-depth].map(z=>groundLevel(line,k*line.w/2,z)-.417)))
  const {front,rear}=streetRange({
    id:'witney/'+name+'-'+Math.abs(Math.round(a))+'-'+Math.abs(Math.round(b)),period:1905,
    source:'OS SP3510–3611, WODC Witney & Cogges CAA §§8.3–4',
    inferred:'Openings, yard windows, chimneys and hood',
    from:[a,b],to:[A,B],depth,eaves,roof:{rise,cover},wall:material('rubble',stone),
    gableEnds:[],gableBase:base
  },line)
  const width=front.w
  for(const [level,row] of [down,up].entries()){
    const step=width/row.length
    for(const [i,code] of [...row].entries()){
      const x=step*(i+.5)-width/2
      if(code==='d'){
        const sill=entrance(front,'entry-'+i,x,1.016,cover===slab?oak:green,
          {kind:cover===slab?'boarded':'panelled',height:2.052})
        if(cover===slab)front.box(x,sill+2.143,.039,1.414,.156,.174,oak)
        else{
          front.box(x,sill+2.296,.266,1.607,.079,.712,cover,0,0,.22)
          for(const k of sides)front.beam(x+k*.594,sill+1.942,.092,x+k*.594,sill+2.202,.496,.086,green)
        }
        entrance(rear,'yard-'+i,-x,.911,oak,{kind:'boarded',height:1.944})
        continue
      }
      const sash=code==='s',id=(level?'chamber-':'lower-')+i
      const w=Math.min(step-.548,sash?1.213:step>3.72?1.625:1.304)
      const h=sash?(level?1.463:1.596):(level?1.046:1.235)
      const y=level?eaves-h/2-.437:groundLevel(front,x)+1.513
      front.opening({id,x,y,width:w,height:h,kind:sash?'sash':'casement',
        lights:sash||w>1.51?3:2,rows:sash?4:2})
      front.box(x,y+h/2+.078,.04,w+.328,.15,.158,sash?trim:oak)
      if(!level||i===0||i===row.length-1)
        rear.opening({id:'back-'+id,x:-x,y:level?eaves-1.08:groundLevel(rear,-x)+1.39,
          width:1.114,height:1.084,kind:'casement',lights:2,rows:2})
    }
  }
  for(const s of stacks){
    const k=s==='l'?-1:s==='r'?1:0
    stack(front,k*(width/2-.726),eaves+rise-.471,-depth/2,k?2:4,cover===slab?stone:tile)
    if(k)front.cyl(k*(width/2-.146),eaves/2-.28,.152,.049,.049,eaves+.508,iron,6)
  }
}

// SP3510, the short house below the fork. The ground at the upper
// rear corner rises a metre above the median. Seat the two inferred
// thresholds independently, keeping one level ridge and upper floor.
function hillCottage(){
  const {front,rear}=streetRange({
    id:'witney/narrow-hill-cottage',period:1905,source:'OS SP3510',
    from:[-15074.45,-3928.03],to:[-15079.49,-3920.1],depth:4.16,
    eaves:5.07,wall:material('rubble',stone),roof:{rise:2.43,cover:slab}
  })
  for(const side of [front,rear]){
    const x=side===front?2.35:3.57
    const sill=gradedSill(side,x,1.08,.078,.12)
    side.door({id:'door',x,sill,width:.95,height:2.06,paint:side===front?green:oak})
    side.box(x,sill-.23,.137,1.26,.33,.36,trim)
    for(const u of [-2.35,2.35])side.opening({id:'chamber-'+u,x:u,y:4.06,
      width:1.12,height:1.05,kind:'casement',lights:2,rows:2})
    if(side===front)side.opening({id:'lower',x:-2.35,y:1.45+groundLevel(side,-2.35,.12),
      width:1.32,height:1.05,kind:'casement',lights:2,rows:2})
  }
  stack(front,-front.w/2+.57,7.12,-2.08,2,stone)
}

// Narrow Hill above the meeting-house fork. The church and eastern
// row stop at the boundaries of witneyNewland. Casement layouts,
// scullery openings and the positions of the stacks are inferred.
function narrowHill(g){
  // On Narrow Hill a single sill across adjacent plots buries
  // the uphill door. Each short house takes its own datum.
  house([-15099.4,-3911.2,-15094.8,-3918.2],5.21,5.19,2.37,'wsd','sw',slab,'l')
  house([-15094.7,-3918.34,-15090.1,-3925.3],5.46,5.46,2.43,'dw','ss',slab,'r')
  house([-15082.7,-3934,-15078.1,-3941.1],4.91,5.11,2.41,'wdw','ww',slab,'l')
  house([-15078,-3941.21,-15073,-3949],5.12,5.29,2.55,'wdw','ww',slab,'r')
  house([-15072,-3950,-15064,-3962],7.13,4.91,2.86,'sds','sss',slate)
  house([-15063,-3963,-15052,-3979],6.63,5.14,2.68,'dwswdw','wwww',slab)
  house([-15051,-3980,-15043,-3992],5.74,4.66,2.53,'wdwdw','wwww',tile)
  house([-15042,-3994,-15034,-4005],6.21,5.21,2.69,'wwdw','www',slab)
  house([-15033,-4006,-15024,-4018],6.46,5.23,2.86,'sdss','sss',slate)
  yardRoom('hill-yard',[-15047,-3998],[-15057,-4006],4.33,3.01,1.72,'wcw',{source:'OS SP3510–3611'})
  yardRoom('hill-end',[-15061,-3988],[-15069,-3994],3.88,2.97,1.41,'dw',{source:'OS SP3510–3611'})
  yardRoom('hill-shed',[-15075,-3970],[-15086,-3979],4.22,3.21,1.97,'wdcw',{source:'OS SP3510–3611'})
  yardRoom('hill-barn',[-15091,-3969],[-15099,-3957],4.63,3.13,2.35,'ccw',{source:'OS SP3510–3611'})
  yardRoom('hill-back',[-15100,-3930],[-15113,-3942],5.62,3.57,2.31,'wcwd',{source:'OS SP3510–3611'})
  house([-15057,-3953,-15051,-3947],5.32,4.68,2.51,'dww','ww',slab,'l')
  house([-15029,-3987,-15048,-3963],6.79,5.21,2.67,'wdwwdwwdw','wwwwww',slab,'lcr')
  house([-15018,-4003,-15028,-3991],5.62,5.29,2.71,'sds','sss',slate)
  house([-15024,-3980,-15037,-3962],4.74,4.78,2.42,'dwwdww','wwww',slab)
  yardRoom('hill-fuel',[-15016,-3989],[-15020,-3984],2.91,2.77,1.54,'dw',{source:'OS SP3510–3611'})
  house([-15069.4,-3935.62,-15074.37,-3928.16],5.12,4.87,2.46,'wdw','ww',slab,'r')
  hillCottage()
  house([-15084.58,-3916,-15087.81,-3910.41],4.11,4.91,2.21,'wd','ww',slate,'l')
  house([-15087.9,-3910.27,-15090.74,-3906],4.08,5.08,2.17,'dw','ww',slate,'r')
  house([-15065.21,-3936.84,-15058.2,-3932.81],4.4,5.14,2.23,'wwd','ww',slab,'l')
  house([-15058.11,-3932.76,-15052.42,-3929.4],4.32,5.25,2.19,'wd','ww',slab,'r')
  yardRoom('hill-wash',[-15051.43,-3928.72],[-15045.23,-3925.61],3.55,2.95,1.462,'wd',{source:'OS SP3510–3611'})
  yardRoom('hill-east',[-15023,-3920],[-15037,-3925],4.68,3.09,1.89,'cw-w',{source:'OS SP3510–3611'})
  boundary([[-15074,-3915],[-15045,-3892]])
  boundary([[-15065,-3928],[-15049,-3917],[-15041,-3910]])
  boundary([[-15031,-3950],[-15015,-3963],[-15014,-3978]],.91)
  boundary([[-15056,-3979],[-15075,-3996],[-15086,-3983]])
  hedge([[-15059,-4017],[-15078,-4006],[-15092,-3984]])
  parcel([[-15057,-3941],[-15007,-3954],[-15009,-3930],[-15022,-3921]],lawn)
  for(const p of [[-15068,-3916,7],[-15025,-3931,6],[-15022,-3954,7],[-15018,-3974,6],
    [-15061,-3998,7],[-15081,-3983,8],[-15105,-3954,6],[-15048,-4015,8]])tree(g,...p)
}

// OS 25-inch, 91, 92, 108–109, 115–116. The modern comprehensive
// school opened in 1953. Leave its site as the mapped fields.
function common(g){
  parcel([[-15066,-3944],[-15021,-3950],[-15004,-3970],[-15012,-3990],
    [-15026,-4001],[-14947,-4130],[-14842,-4052],[-14990,-3932],[-15012,-3919]],lawn)
  parcel([[-15014,-3953],[-14999,-3916],[-14842,-4053],[-14856,-4066],[-14976,-3961]],lawn)
  // OS 91 and 109. Keep the green open. The triangular grass by
  // the graveyard follows the boundary; the tracks come from the
  // road survey. Short grass where feet cut the corners is inferred.
  const verge={colour:'#919753',height:.16}
  parcel([[-14981,-4052],[-14953,-4096],[-14952,-4024],[-14958,-4038]],verge)
  parcel([[-14947,-4090],[-14943,-4119],[-14865,-4061],[-14944,-3997]],pasture)
  parcel([[-14990,-3964],[-14965,-3968],[-14959,-3979],[-14953,-3970],[-14985,-3960]],verge)
  parcel([[-15007,-3993],[-15001,-3974],[-15003,-3960],[-15013,-3956],[-15013,-3981]],verge)
  path([[-15003,-4003.2],[-15006,-4001],[-15010,-4002]],1.32)
  path([[-14933,-4124],[-14934,-4122]],1.21)
  // Packer's views show an avenue on the north side of the green,
  // with open grass in front. Keep the path to No.43 between trunks.
  for(const [a,b,h] of [[-14939,-4119,13],[-14918,-4105,15],[-14903,-4092,14],
    [-14881,-4078,16],[-14862,-4062,13],[-14895,-4096,14]])broadleaf(g,a,b,h,true)
  for(const [a,b,h] of [[-14975,-4038,10],[-15010,-3972,6],
    [-14995,-3955,8],[-15035,-3942,7],[-14950,-4052,9]])tree(g,a,b,h)
  // Letter box at the fork marked LB. Paint and aperture approximate.
  const box=site(0,0,-14839,-4057,-.46)
  box.cyl(0,.61,0,.243,.249,1.38,'#932f24',16)
  box.cyl(0,.116,0,.266,.271,.398,iron,16)
  box.cyl(0,1.321,0,.272,.298,.12,'#812c23',16)
  box.cyl(0,1.408,0,.072,.268,.096,'#9d3727',16)
  box.box(0,1.104,.243,.279,.073,.034,iron)
  box.box(0,.842,.252,.162,.218,.019,cream)
  box.obstacle(0,0,.51,.51)
}

// SP3610 at the north-west corner of the green. The short return
// faces the lane. The long rear arm stops before the detached barn.
// Bay count, hood and sash pattern inferred from the neighbouring row.
function greenCorner(){
  const wall=material('rubble',stone)
  const {front,rear,left,right}=hippedRange({
    id:'witney/wood-green-corner',source:'OS SP3610, POX0170243 and POX0170244',period:1905,
    from:[-14942,-4130],to:[-14927,-4120],depth:10.47,eaves:6.51,
    wall,roof:{rise:3.32,cover:slab}
  })
  function light(side,id,x,y){
    side.opening({id,kind:'sash',x,y,width:1.28,height:1.79,lights:2,rows:3})
    side.box(x,y+1.02,.048,1.68,.22,.179,trim)
  }
  for(const i of [0,1,2,3]){
    const x=(i-1.5)*4.34
    light(front,'upper-'+i,x,4.75)
    if(i!==2)light(front,'lower-'+i,x,1.68)
    else{
      front.door({id:'hall',x,width:1.19,height:2.27,fanlight:'square',fanHeight:.39,paint:green})
      front.box(x,2.99,.39,2.02,.16,.89,cream)
      for(const k of sides)front.beam(x+k*.77,2.52,.12,x+k*.77,2.91,.69,.14,trim)
    }
    if(i===0||i===3)for(const y of [1.68,4.75])light(rear,'garden-'+i+'-'+y,-x,y)
  }
  for(const k of sides){
    for(const y of [1.68,4.75])for(const x of [-2.27,2.27])light(k===1?right:left,'end-'+x+'-'+y,x,y)
    stack(front,k*4.62,9.37,-5.23,3,stone)
  }
  house([-14926,-4132,-14917,-4145.5],6.36,5.29,2.77,'sds','www',slate)
}

// NHLE 1214026, POX0650323, OS SP3610 parcel 124. Register the
// square store on the yard, not the approximate listing point.
// Loft height, blocked window position and rear closure estimated.
function granary(g){
  const wall=material('rubble',stone)
  const {front,right,rear}=hippedRange({
    id:'witney/wood-green-granary',period:1905,source:'NHLE 1214026, POX0650323',
    from:[-14860.1,-4119.3],to:[-14855.48,-4115.45],depth:6.02,
    eaves:6.61,wall,roof:{rise:2.39,cover:slab}
  })
  front.door({id:'store',x:-1.55,width:1.14,height:2.16,kind:'boarded',paint:oak})
  front.opening({id:'casement',x:1.15,y:1.65,width:1.37,height:1.11,kind:'casement',lights:2,rows:2})
  front.box(1.15,4.56,.026,1.27,1.29,.068,material('rubble','#b6a68e'))
  for(const [x,y] of [[-1.55,2.42],[1.15,2.34],[1.15,5.31]])front.box(x,y,.062,1.76,.197,.18,oak)
  right.door({id:'loft',x:1.11,width:1.14,height:2.37,sill:2.94,kind:'boarded',paint:oak})
  right.box(1.11,5.44,.06,1.52,.22,.19,oak)
  right.box(1.18,1.02,.76,1.58,3.84,1.54,wall)
  for(let i=0;i<14;i++){
    const x=.26-i*.276,h=2.94-(i+1)*.196
    right.box(x,h/2-.42,.75,.28,h+.84,1.5,wall)
    right.box(x,h-.06,.78,.301,.13,1.59,trim)
  }
  right.obstacle(-.82,.78,5.61,1.55)
  rear.door({id:'vault',width:2.14,height:1.62,fanlight:'round',fanHeight:1.07,
    kind:'boarded',paired:true,paint:oak})
  arch(rear,0,1.74,1.23,1.23,.086,.21,trim)
  rear.box(0,2.97,.111,.28,.32,.24,trim)
  // Keep the turning space by the stone stair and the orchard
  // south of the drive separate. Tree sizes and species inferred.
  parcel([[-14865,-4121],[-14852,-4116],[-14863,-4107],[-14872,-4113]],gravel)
  path([[-14882,-4093],[-14870,-4102],[-14855,-4112],[-14854,-4114]],2.29)
  parcel([[-14878,-4093],[-14842,-4115],[-14824,-4098],[-14858,-4078]],pasture)
  hedge([[-14852,-4110],[-14842,-4115],[-14825,-4099],[-14847,-4081]],1.09)
  for(const [x,y,h] of [[-14871,-4089,7],[-14859,-4101,6],[-14845,-4108,8],
    [-14832,-4099,7],[-14852,-4082,6],[-14862,-4078,6]])standard(g,x,y,h,'orchard',{spread:.7})
}

function upper(g){
  chestnuts()
  greenCorner()
  yardRoom('green-stable',[-14910,-4135],[-14902,-4146],4.21,3.04,1.87,'cwcd',{source:'OS SP3510–3611'})
  granary(g)
  house([-15002,-4079,-14995,-4090],6.32,4.66,2.95,'wdww','www',slab)
  house([-14987,-4101,-14976,-4116],6.65,4.83,2.89,'wdwwdw','wwww',slab)
  house([-14961,-4134,-14976,-4144],8.71,5.84,3.44,'sdss','ssss',slab)
  yardRoom('green-coach',[-14979,-4147],[-14969,-4160],4.61,3.14,1.9,'wccw',{source:'OS SP3510–3611',cover:slate})
  house([-14995,-4131,-14982,-4147],7.32,5.51,3.21,'wdwwd','www',slab)
  yardRoom('green-hearth',[-14951,-4141],[-14957,-4147],4.25,3.032,1.661,'dw',{source:'OS SP3510–3611'})
  yardRoom('green-hay',[-14953,-4182],[-14960,-4188],4.62,3.381,1.685,'cw',{source:'OS SP3510–3611'})
  boundary([[-14951,-4137],[-14942,-4151],[-14963,-4168]])
  hedge([[-14979,-4128],[-14961,-4113]])
  hedge([[-15045,-4145],[-15006,-4121],[-14973,-4099]],1.36)
  hedge([[-14966,-4199],[-14996,-4153],[-15024,-4167]])
  path([[-14954,-4120],[-14968,-4129],[-14980,-4136]],2.65)
  parcel([[-14957,-4138],[-15001,-4162],[-14966,-4202],[-14914,-4199]],pasture)
  // The Gables and Elmfield, 154 and 154a. Detached villas, the
  // latter with the angled service court recessed behind its gable.
  house([-14912,-4258,-14904,-4272],13.29,6.64,3.81,'ssds','ssss',slate)
  house([-14900,-4252,-14893,-4264],5.75,6.09,3.67,'ss','ss',tile)
  house([-14887,-4304,-14877,-4321],11.12,6.28,3.98,'ssds','ssss',slate)
  yardRoom('elmfield-stable',[-14864,-4320],[-14881,-4330],5.31,4.8,2.86,'wccdw',{source:'OS SP3510–3611',cover:slate,loft:1})
  yardRoom('elmfield-feed',[-14889,-4328],[-14898,-4334],4.44,2.94,1.53,'cdw',{source:'OS SP3510–3611'})
  yardRoom('gables-coach',[-14946,-4306],[-14942,-4312],5.44,3.21,1.737,'cw',{source:'OS SP3510–3611'})
  parcel([[-14987,-4307],[-14947,-4355],[-14841,-4286],[-14881,-4229]],lawn)
  path([[-14874,-4250],[-14894,-4245],[-14903,-4252],[-14917,-4260]],2.52)
  path([[-14855,-4274],[-14877,-4295],[-14869,-4310],[-14866,-4323]],2.66)
  hedge([[-14881,-4240],[-14972,-4297],[-14954,-4325],[-14860,-4271]],1.42)
  hedge([[-14848,-4291],[-14952,-4356],[-15005,-4395]])
  hedge([[-14802,-4337],[-14896,-4409],[-15039,-4485]],1.04)
  for(const p of [[-14918,-4242,8],[-14925,-4254,10],[-14902,-4235,9],
    [-14894,-4241,7],[-14876,-4275,8],[-14931,-4286,7],[-14918,-4283,8],
    [-14853,-4346,9],[-14839,-4335,8],[-14818,-4331,9],[-14978,-4170,8],
    [-14950,-4162,8],[-15006,-4157,7],[-15019,-4138,9],[-14984,-4127,7]])tree(g,...p)
}

function madley(g){
  house([-14843,-4033,-14825,-4047],6.27,5.46,2.58,'wdwwdw','wwww',slab)
  house([-14824,-4048,-14811,-4057],6.37,5.17,2.74,'wsdw','www',slate)
  yardRoom('madley-end',[-14823,-4037],[-14815,-4025],4.35,3.35,1.89,'cwcd',{source:'OS SP3510–3611'})
  // OS SP3610 Madley Lane. Detached ranges on 122a and 126,
  // pairs set back on 127 and the much tighter cottages opposite.
  // EA 1 m roof sections for surviving pairs. Ground-floor bays,
  // rear kitchens and date of individual infill pairs uncertain.
  house([-14776,-4119,-14769,-4126],6.21,5.31,2.78,'sds','sss',slab)
  house([-14762,-4130,-14768,-4136],4.72,4.77,2.23,'wd','ww',slab,'l')
  yardRoom('madley-shed',[-14800,-4160],[-14795,-4165],5.42,3.07,1.72,'wd',{source:'OS SP3510–3611'})
  house([-14700,-4169,-14688,-4173],8.41,5.73,3.21,'sdss','ssss',slate)
  yardRoom('madley-barn',[-14694,-4184],[-14689,-4186],6.67,3.37,2.26,'c',{source:'OS SP3510–3611'})
  house([-14658,-4183,-14645.9,-4187.5],11.66,5.74,3.34,'sdds','ssss',slate,'c')
  house([-14637.5,-4196,-14625.6,-4199.7],8.41,5.41,3.14,'dssd','ssss',slate)
  house([-14617.3,-4203.4,-14606.8,-4207],7.43,5.24,2.61,'sdds','ssss',slate,'c')
  yardRoom('madley-fuel',[-14619,-4215],[-14613,-4217],2.47,2.91,1.57,'dw',{source:'OS SP3510–3611'})
  house([-14592.4,-4201.8,-14588.4,-4205.1],14.31,5.13,3.04,'sd','ss',tile)
  yardRoom('madley-plot',[-14581,-4209],[-14587,-4219],3.76,3.09,1.8,'cdw',{source:'OS SP3510–3611'})
  house([-14577,-4205,-14563,-4209],7.72,5.48,2.88,'wdwdw','wwww',slate)
  house([-14725.5,-4118,-14741,-4110.5],5.14,4.78,2.28,'wdwwdw','wwww',slab)
  house([-14719,-4119.5,-14725,-4116.8],7.93,5.31,2.39,'sd','ss',slate,'l')
  house([-14700.8,-4126.2,-14716,-4119],8.08,5.16,2.72,'wsddsw','wwww',slab,'c')
  house([-14680.8,-4137.2,-14695.8,-4131.1],8.74,5.63,2.84,'sdssds','ssss',slate)
  house([-14663.6,-4142.1,-14676.6,-4136.9],7.13,5.26,2.61,'wdwdw','wwww',tile)
  house([-14623.8,-4158.3,-14641.6,-4151.8],11.27,5.49,2.87,'sdssds','ssss',slate)
  house([-14590.6,-4166.2,-14601.3,-4163],10.03,5.14,2.72,'sdds','ssss',slate)
  house([-14582.2,-4169.3,-14590.3,-4166.6],8.66,5.68,3.23,'sds','sss',tile)
  house([-14567,-4174.1,-14581.9,-4169.2],9.37,5.32,2.91,'sdssds','ssss',slate)
  yardRoom('madley-dairy',[-14690.5,-4083],[-14686.5,-4085],5.12,3.14,2.2,'d',{source:'OS SP3510–3611'})
  yardRoom('madley-byre',[-14661,-4079],[-14656,-4081],5.36,2.87,2.3,'c',{source:'OS SP3510–3611'})
  house([-14641,-4079,-14651.5,-4075],6.21,4.96,2.41,'sdds','ssss',slate)
  house([-14622,-4086.5,-14632.4,-4082.3],6.17,5.13,2.32,'dssd','ssss',tile)
  // Plots 156a, 157 and 161a turn progressively towards the road.
  house([-14552.1,-4212.5,-14533.6,-4217.3],10.65,5.41,2.52,'sdssddss','ssssss',slate,'lcr')
  house([-14531,-4217.8,-14520.7,-4220.3],10.26,5.67,2.86,'sdds','ssss',tile,'c')
  house([-14511.7,-4223.1,-14502,-4225.6],8.44,5.32,2.65,'sdds','ssss',slate)
  house([-14499.4,-4226.8,-14486.7,-4230.5],11.52,5.92,3.18,'dssd','ssss',slate)
  house([-14485.5,-4231.1,-14475.4,-4233.6],10.02,5.38,2.86,'sdds','ssss',slate)
  house([-14473.4,-4234.4,-14462.5,-4237.2],11.18,5.56,2.95,'ssddss','ssss',tile,'c')
  house([-14460.3,-4238,-14449,-4241.4],9.84,5.42,2.67,'sdds','ssss',slate)
  house([-14427,-4249.4,-14422.8,-4252.1],11.22,4.99,2.53,'wd','ww',slab,'l')
  yardRoom('madley-carts',[-14436,-4258.4],[-14444.1,-4271.3],3.69,3.23,1.66,'wcw',{source:'OS SP3510–3611',cover:slate})
  house([-14411.4,-4256.7,-14399,-4266],8.19,5.21,2.95,'wdwwdw','wwww',slate)
  house([-14395,-4267.7,-14381.4,-4277.5],11.7,5.65,3.09,'sdssds','ssss',slate)
  yardRoom('madley-lane',[-14374,-4283],[-14380,-4290],6.1,3.08,1.924,'wd',{source:'OS SP3510–3611'})
  house([-14480.6,-4185,-14490.2,-4182],11.77,5.47,3.11,'sds','sss',tile)
  for(const line of [
    [[-14749,-4127],[-14794,-4172]], [[-14756,-4123],[-14810,-4176]],
    [[-14672,-4167],[-14652,-4174],[-14621,-4184],[-14588,-4195]],
    [[-14644,-4180],[-14655,-4211]], [[-14626,-4183],[-14638,-4217]],
    [[-14556,-4200],[-14570,-4251]], [[-14531,-4209],[-14554,-4306]],
    [[-14502,-4217],[-14527,-4309]], [[-14485,-4221],[-14510,-4313]],
    [[-14459,-4229],[-14486,-4317]], [[-14441,-4236],[-14481,-4316]],
    [[-14401,-4253],[-14451,-4326]], [[-14372,-4270],[-14428,-4345]],
    [[-14509,-4191],[-14496,-4159],[-14455,-4172],[-14459,-4210]],
    [[-14679,-4070],[-14653,-4051],[-14605,-4055],[-14509,-4068],[-14504,-4098]]
  ])hedge(line,.96)
  for(const [a,b,A,B] of [[-14653,-4185,-14658,-4161],[-14632,-4196,-14626,-4164],
    [-14611,-4204,-14603,-4172],[-14488,-4181,-14494,-4206],[-14387,-4270,-14378,-4253]])
    path([[a,b],[A,B]],1.34)
  parcel([[-14615,-4084],[-14523,-4101],[-14510,-4070],[-14605,-4059]],pasture)
  for(let j=0;j<15;j++){
    const a=-14611+6*j,b=-4080-1.21*j
    path([[a,b],[a+7,b+18+j*.62]],4.92,
      {colour:['#787e43','#887250','#718145','#95774f'][j%4],height:.17,priority:4})
  }
  for(const p of [[-14870,-4011,10],[-14853,-4002,9],[-14811,-4039,7],
    [-14753,-4123,8],[-14727,-4095,6],[-14673,-4112,8],[-14566,-4219,6],
    [-14438,-4286,8],[-14377,-4304,6],[-14462,-4186,7]])tree(g,...p)
}
export function woodGreen(g){
  common(g)
  narrowHill(g)
  upper(g)
  madley(g)
  middlefield(g)
}

// OS SP3611, plots 155, 155a and 174–176. Narrow rear
// gardens of the climbing row. Middlefield's farm uses inferred
// from the enclosed court, with the orchard on the south side.
function middlefield(g){
  house([-14796,-4323,-14804,-4314],8.03,5.47,2.86,'sds','sss',slate)
  house([-14775,-4332,-14785,-4320],7.76,5.42,3.14,'wdw','www',tile)
  house([-14734,-4369,-14743,-4359],7.24,5.37,2.63,'sds','sss',slate)
  house([-14723,-4380,-14731,-4372],7.18,5.22,2.78,'sds','sss',slate)
  house([-14714,-4388,-14721,-4382],7.04,5.51,2.43,'wdw','ww',tile)
  house([-14685,-4419,-14711,-4393],7.45,5.39,2.68,'wdwwdwwdwwdw','wwwwwwww',slate,'lcr')
  house([-14675,-4425,-14683,-4417],7.67,5.34,2.87,'dww','www',slate)
  for(let i=0;i<7;i++){
    const x=-14709+i*4.85,z=-4384-i*4.85
    hedge([[x,z],[x+38,z+33]],.92)
  }
  hedge([[-14772,-4316],[-14737,-4287],[-14620,-4399]])
  hedge([[-14721,-4340],[-14701,-4321]])
  yardRoom('middlefield-end',[-14749,-4299],[-14742,-4294],4.57,3.19,2.36,'wc',{source:'OS SP3510–3611'})
  farmhouse([-14632.5,-4729,-14607.6,-4750.7],5.76,5.42,3.31,'sdsws','sssss',slab)
  farmShed([-14608,-4749,-14592,-4731],7.62,4.27,3.64,slab)
  farmShed([-14621,-4729.8,-14612,-4719.8],5.14,3.63,2.56)
  farmShed([-14607,-4725.6,-14600.9,-4731.3],5.17,3.42,2.38,slab)
  farmShed([-14591,-4727,-14575,-4710],7.28,4.16,3.17,slab)
  farmShed([-14589,-4712,-14603,-4702],6.63,3.58,2.72)
  farmShed([-14603,-4702,-14625.3,-4687.2],6.47,4.8,3.66,slab)
  farmShed([-14643,-4688,-14654,-4685],6.13,3.45,2.12)
  farmShed([-14660,-4706,-14653,-4709],6.36,3.59,2.77,slab)
  farmShed([-14648,-4723,-14653,-4733],4.45)
  parcel([[-14638,-4723],[-14613,-4743],[-14590,-4729],[-14622,-4701]],gravel)
  parcel([[-14613,-4659],[-14582,-4686],[-14560,-4664],[-14587,-4631]],pasture)
  path([[-14645,-4727],[-14631,-4721],[-14619,-4724]],2.56)
  path([[-14631,-4693],[-14625,-4707],[-14610,-4716]],3.24)
  boundary([[-14624,-4688],[-14590,-4710],[-14577,-4698]],1.07)
  hedge([[-14615,-4659],[-14581,-4684],[-14559,-4664],[-14588,-4633]])
  hedge([[-14662,-4685],[-14712,-4672],[-14801,-4668]])
  for(const p of [[-14592,-4642,6],[-14584,-4652,6],[-14578,-4664,7],[-14600,-4654,6],
    [-14595,-4663,6],[-14587,-4671,6],[-14646,-4703,8],[-14649,-4713,8],
    [-14605,-4759,8],[-14764,-4349,8],[-14724,-4351,7],[-14677,-4372,6]])tree(g,...p)
}
