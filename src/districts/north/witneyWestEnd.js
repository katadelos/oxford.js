import {throughRange} from '../../architecture/passage.js'
import {crossGable} from '../../architecture/gable.js'
import {industrialRange} from '../../architecture/industrial.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {run,face,shell,pitch,passage,door,sash,opening,arch,stack,sides,pi,trim,slate} from '../../architecture/range.js'
import {path,parcel,gravel} from '../../landscape/cover.js'

// Witney West End c.1910. OS 25-inch SP3510 / SP3510SE and EA
// 1 m surface minus terrain model. Preserve changes in bearing at
// the junction and the break between groups at the two factories.
// Unknown bays, lights, ironwork and yard uses are interpretations.
const rubble='#bdad92',dress='#c9b99c',stucco='#e2d9c6',honey='#bca282'
const roof='#817563',rust='#94573f',oak='#553e32',green='#3e584a',iron='#333438'

// Caps on a timber lintel for the early cross windows, segmental
// heads on the C19 factory. Coordinates measured from the front.
function cross(f,x,y,w,segment=false){
  opening(f,x,y,w,1.46,2,2,segment?iron:trim)
  if(segment){
    arch(f,x,y+.75,w/2+.06,.2,.138,.166,rust)
    f.box(x,y+.954,.14,.19,.26,.218,dress)
  }else f.box(x,y+.82,.079,w+.36,.173,.197,oak)
}

function attic(f,x,h,c,hoist=false){
  const w=hoist?2.33:1.62
  const t=face(f,x,hoist?.08:-.62)
  t.box(0,h+.61,-1,w,1.57,2.04,c)
  pitch(face(t,0,-1.06,pi/2),0,h+1.39,0,2.34,w+.19,.69,roof,c)
  if(!hoist){
    opening(t,0,h+.63,1.15,1.09,2,1,trim)
    return
  }
  t.box(0,h+.39,.113,1.46,2.02,.149,oak)
  for(const k of sides)t.box(0,h+.42+k*.69,.204,1.51,.118,.071,iron)
  t.box(0,h+1.57,1.12,.18,.21,2.32,oak)
  t.beam(0,h+1.36,.17,0,h+1.49,1.92,.11,iron)
  t.box(0,h+.81,2.13,.047,1.54,.047,iron)
}

function gate(f,x,w){
  const width=Math.min(2.91,w-.36)
  for(const k of sides){
    f.box(x+k*width/4,1.23,.05,width/2-.036,3.22,.097,oak)
    for(const y of [.53,2.39])f.box(x+k*width*.36,y,.133,width*.27,.093,.087,iron)
  }
  f.box(x,2.98,.06,width+.38,.26,.241,oak)
}

// One survey line per plot. Keys are door, sash,
// cross window, tripartite sash, plank gate or open cart passage.
function house(a,b,A,B,d,h,r,order,c=rubble,dormers=[],slates=roof){
  const f=run(-a,-b,-A,-B)
  if(order==='a'){
    passage(f,d,h,f.w*.386,2.53,.51,c)
    pitch(f,0,h,-d/2,f.w,d,r,slates,c)
    sash(f,0,h-1.19,1.13,1.34,2)
    return f
  }
  const rear=shell(f,d,h,r,c,slates)
  const step=f.w/order.length
  for(let j=0;j<order.length;j++){
    const x=step*(j-(order.length-1)/2),key=order[j]
    const w=Math.min(step*.61,1.34)
    if(key==='d')door(f,x,1.03,2.39,c===stucco?green:oak)
    else if(key==='g')gate(f,x,step)
    else if(key==='t')opening(f,x,1.61,Math.min(step-.41,2.11),1.87,3,3,trim)
    else if(key==='c')cross(f,x,1.51,w+.11)
    else sash(f,x,1.58,w,1.71,3)
    if(key==='c')cross(f,x,h-1.18,w)
    else sash(f,x,h-1.21,w,1.46,2)
    if(h>7.69)sash(f,x,4.29,w,1.58,2)
    if(j===0)door(rear,x,1.02,2.28,oak)
    else opening(rear,x,1.51,1.24,1.27,2,1)
    opening(rear,x,h-1.28,1.13,1.26,2,1)
  }
  for(const u of dormers)attic(f,u*f.w,h,c)
  f.box(0,h-.113,.138,f.w,.121,.157,iron)
  f.box(f.w/2-.214,h*.5,.123,.104,h,.116,iron)
  stack(f,-f.w/2+.59,h+r-.36,-d/2,f.w>9?3:2,rust)
  if(f.w>11)stack(f,f.w/2-.62,h+r-.43,-d/2,2,rubble)
  return f
}

// NHLE 1211899. Four openings across the Court Inn, the hood on
// consoles and the C19 coach house at the back. Omit C20 render.
function courtInn(){
  const f=run(-15114.88,-3832.64,-15100.75,-3845.29)
  shell(f,7.33,6.28,3.16,rubble,roof)
  for(const x of [-6.78,-2.16,2.58,6.97]){
    sash(f,x,4.67,1.23,1.65,2)
    if(x===2.58){
      door(f,x,1.19,2.64,green)
      f.box(x,2.95,.46,2.33,.17,1.08,trim)
      for(const k of sides){
        f.box(x+k*.81,2.51,.19,.21,.76,.31,dress)
        f.beam(x+k*.81,2.26,.19,x+k*.81,2.85,.81,.19,trim)
      }
    }else opening(f,x,1.65,2.39,1.89,3,2,trim)
  }
  for(const x of [-8.82,-.44,8.78])stack(f,x,8.96,-3.66,3,rust)
  f.sign('COURT INN',-2.16,3.19,.125,4.02,.55,green,trim)
  // The return narrows behind the inn. Its axis and the coach
  // house are independent of the main front and enclose a court.
  house(15098.32,3845.98,15097.01,3855.51,6.58,5.54,2.74,'ds',dress)
  house(15114.18,3847.22,15121.53,3855.72,6.97,5.09,2.41,'cds')
  const coach=run(-15122.19,-3859.58,-15115.97,-3867.43)
  shell(coach,5.84,4.51,2.19,rubble,slate)
  for(const x of [-2.44,2.44]){
    gate(coach,x,3.47)
    opening(coach,x,3.74,.96,.79,2,1)
  }
  parcel([[-15103,-3847],[-15113,-3851],[-15119,-3859],[-15113,-3866],[-15097,-3858]],gravel)
}

function sixPane(side,id,x,y,width=1.15){
  side.opening({id,x,y,width,height:1.53,kind:'sash',lights:2,rows:3})
  side.box(x,y+.872,.042,width+.34,.18,.19,oak)
}

function tripartite(side,id,x){
  for(const k of [-1,0,1])side.opening({id:id+'-'+k,x:x+k*.91,y:1.58,
    width:k?.59:1.17,height:1.76,kind:'sash',lights:k?1:2,rows:3})
  side.box(x,2.58,.042,2.79,.19,.19,oak)
}

// No.31, NHLE 1213900. The through-entry is a separate bay beside
// two tripartite sashes. Set the unrecorded earlier door against
// the gabled projection. No C20 end stack or modern inn lettering.
function tavern(){
  const s=run(-15203.48,-3962.54,-15219.97,-3975.79)
  const wall=material('rubble',rubble),x=-8.39
  const {ends:[street,yard]}=throughRange(s,{
    id:'witney/west-end-31',period:'1910–12',source:'NHLE 1213900, OS SP3510SE',
    depth:8.41,eaves:5.87,wall,roof:{rise:3.14,cover:roof}
  },{id:'stable-way',x,width:3.19,height:2.88,lintel:oak})
  pitch(s,0,5.87,-4.205,s.w,8.41,3.14,roof,wall)
  for(const k of sides){
    s.box(x+k*1.51,1.4,-.86,.093,2.77,1.54,oak)
    for(const y of [.36,2.34])s.box(x+k*1.449,y,-.86,.056,.094,1.49,iron)
  }
  const lower=street.flanks[1],rear=yard.flanks[1]
  tripartite(lower,'left',-5.84)
  tripartite(lower,'right',-1.86)
  lower.door({id:'bar',x:2.67,width:1.09,height:2.29,paint:green})
  rear.door({id:'stable',x:-3.04,width:1.13,height:2.21,kind:'boarded',paint:oak})
  for(const u of [x,-3.93,.05,4.58])sixPane(street.upper,'upper-'+u,u,4.41)
  for(const u of [x,4.58,8.42])sixPane(yard.upper,'rear-'+u,-u,4.41)
  for(const u of [-5.74,.41])attic(s,u,5.87,rubble)
  const end=crossGable(street.upper,'east-bay',{x:8.34,width:4.15,eaves:5.94,
    base:-1.42,rise:2.68,depth:4.3,wall,cover:roof,z:.65})
  for(const k of sides)end.box(k*1.96,2.26,-.41,.23,7.36,.82,wall)
  end.obstacle(0,-.325,4.15,.65)
  for(const y of [1.58,4.41])sixPane(end,'gable-'+y,0,y,1.28)
  path([[-15202.91,-3967.15],[-15205.21,-3963.89],[-15211.29,-3956.38],[-15216.2,-3950]],2.79)
}

// No.64, NHLE 1213786. Mid-C19 flat bracketed hood and six-pane
// sashes, single early-C20 gabled dormer. Rear doors inferred.
function sixtyFour(){
  const {front,rear}=streetRange({
    id:'witney/west-end-64',period:'1910–12',source:'NHLE 1213786, OS SP3510',
    from:[-15292.39,-4035.69],to:[-15276.52,-4029.31],depth:8.04,
    eaves:5.81,wall:material('render',stucco),roof:{rise:2.86,cover:roof}
  })
  for(const i of [-2,-1,0,1,2]){
    const x=i*3.39
    sixPane(front,'upper-'+i,x,4.38)
    sixPane(rear,'upper-'+i,-x,4.38)
    if(!i)continue
    if(Math.abs(i)===2)tripartite(front,'outer-'+i,x)
    else sixPane(front,'lower-'+i,x,1.58)
    sixPane(rear,'lower-'+i,-x,1.58)
  }
  front.course({y:.11,height:.63,depth:.18,material:material('ashlar',dress)})
  front.door({id:'hall',width:1.16,height:2.35,paint:green})
  rear.door({id:'yard',width:1.02,height:2.18,paint:oak})
  front.box(0,2.78,.41,2.07,.184,.95,trim)
  for(const k of sides){
    front.beam(k*.76,2.29,.12,k*.76,2.7,.74,.16,trim)
    stack(front,k*7.88,8.29,-4.02,3,rubble)
  }
  attic(front,0,5.81,stucco)
}

// No.13, NHLE 1213885. The record describes a blocked through-entry
// without dating the closure. Keep the mapped way for 1910–12 and
// place the hood on the adjacent entrance. Yard openings inferred.
function lowerPair(){
  const s=run(-15120.67,-3889.34,-15134.57,-3903.19)
  const wall=material('rubble',rubble)
  const {ends}=throughRange(s,{id:'witney/west-end-13',period:'1910–12',
    source:'NHLE 1213885 and OS SP3510SE',depth:7.63,eaves:5.59,
    wall,roof:{rise:2.87,cover:roof}
  },{id:'way',x:1.24,width:3.14,height:2.71,lintel:oak})
  pitch(s,0,5.59,-3.815,s.w,7.63,2.87,roof,wall)
  for(const [i,{upper,flanks}] of ends.entries()){
    for(const x of [-7.41,-3.43,4.36,7.74])sixPane(upper,'upper-'+x,i?-x:x,4.21)
    for(const x of [-1.95,1.95])sixPane(flanks[-1],'lower-'+x,x,1.49)
    sixPane(flanks[1],'lower',i?-1.56:1.56,1.49)
    flanks[1].door({id:'house',x:i?1.69:-1.69,width:1.13,height:2.09,
      paint:green,fanlight:'square',fanHeight:.35})
  }
  const porch=ends[0].flanks[1]
  porch.box(-1.69,2.75,.35,1.94,.17,.89,trim)
  for(const k of sides){
    porch.beam(-1.69+k*.71,2.34,.13,-1.69+k*.71,2.67,.71,.15,trim)
    stack(s,k*9.11,8.01,-3.815,3,rubble)
  }

  // No.15, NHLE 1288842. Taunt CC48/00169 catalogue (1895)
  // identifies the Harriers. POX0442756 shows the hanging board
  // on this side. Legend, paint and pre-C20 door are estimates.
  const {front,rear}=streetRange({
    id:'witney/west-end-15',period:'1910–12',source:'NHLE 1288842, POX0442756',
    from:[-15134.65,-3903.27],to:[-15144.04,-3912.59],depth:8.51,
    eaves:5.77,wall:material('render',stucco),roof:{rise:2.83,cover:roof}
  })
  front.door({id:'bar',width:1.11,height:2.35,paint:green})
  front.door({id:'plank',x:-5.49,width:1.02,height:2.19,paint:oak,kind:'boarded'})
  rear.door({id:'yard',width:1.15,height:2.28,paint:oak})
  for(const k of sides){
    for(const y of [1.54,4.36])front.opening({id:'sash-'+k+'-'+y,x:k*3.27,y,
      kind:'sash',width:1.41,height:1.83,lights:1,rows:2})
    for(const y of [1.54,4.36])sixPane(rear,'light-'+k+'-'+y,k*3.27,y)
    attic(front,k*3.27,5.77,stucco)
  }
  stack(front,5.99,8.19,-4.25,3,rust)
  const board=face(front,-4.51,1.04,pi/2)
  front.box(-4.51,3.98,.88,.079,.092,1.94,iron)
  front.beam(-4.51,4.52,.06,-4.51,3.98,1.42,.068,iron)
  board.box(0,3.34,0,1.37,1.01,.105,green)
  for(const k of sides){
    board.box(k*.44,3.89,0,.047,.27,.053,iron)
    board.sign('HARRIERS',0,3.34,k*.061,1.29,.31,green,trim,k===1?0:pi)
  }
}

function south(){
  courtInn()
  // The gates interrupt the row on the rise. Nos.13 and 15
  // (NHLE 1213885 and 1288842) stand on the next pair of plots.
  house(15104.38,3873.79,15112.46,3881.47,7.61,5.37,2.69,'dsc')
  house(15112.52,3881.52,15120.61,3889.28,7.21,5.21,2.72,'dssd',dress)
  lowerPair()
  house(15144.17,3912.72,15151.11,3919.04,7.72,5.63,2.54,'dss',rubble)
  house(15151.23,3919.14,15160.42,3926.64,6.92,5.67,2.82,'csd',dress)
  house(15160.55,3926.75,15170.32,3934.73,7.17,5.48,2.69,'dssd',stucco,[],slate)
  house(15170.44,3934.83,15182.88,3945.02,8.43,6.04,3.13,'ssdss',rubble,[-.33,0,.33])
  house(15182.97,3945.1,15191.39,3952.0,8.11,5.89,2.91,'sds',dress)
  house(15191.49,3952.08,15203.36,3962.44,7.18,5.48,2.75,'dcsdc')
  tavern()
  house(15220.03,3975.86,15227.56,3983.1,6.92,5.46,2.71,'cds',dress)
  const no35=house(15227.73,3983.26,15234.24,3989.12,7.65,5.26,2.66,'ss',stucco)
  door(no35,0,1.09,2.47,green)
  no35.box(0,2.77,.38,1.84,.18,.86,trim)
  for(const k of sides)no35.beam(k*.72,2.31,.21,k*.72,2.67,.69,.156,dress)
  house(15234.31,3989.18,15239.91,3994.26,6.43,5.53,2.72,'dc')
  house(15240.06,3994.4,15248.81,4000.86,8.41,5.47,2.68,'dssd',dress)
  house(15248.91,4000.93,15257.44,4007.23,8.45,5.33,2.77,'dcs',rubble,[-.29,.27])
  house(15257.53,4007.3,15263.9,4011.49,6.73,5.07,2.41,'cddc')
  house(15264.06,4011.57,15274.93,4017.29,6.21,5.17,2.58,'cddc')
  house(15275.27,4017.6,15278.23,4018.65,5.82,5.17,2.58,'a')
  house(15278.36,4018.7,15287.61,4022.0,6.71,5.28,2.61,'sds',dress)
}
function north(){
  house(15119.83,3912.2,15106.64,3901.76,6.78,5.96,2.83,'sdsds',dress)
  house(15123.12,3914.8,15119.92,3912.27,6.92,5.96,2.83,'a',dress)
  house(15133.18,3923.58,15123.19,3914.86,7.71,5.81,2.72,'dssd',stucco)
  house(15140.45,3929.98,15133.25,3923.64,8.09,5.41,2.94,'dsc',rubble,[0])
  house(15143.43,3932.61,15140.52,3930.05,7.88,5.39,2.96,'a')
  house(15159.98,3944.9,15143.59,3932.75,8.43,5.78,2.99,'tsdst',dress,[-.34,.34])
  house(15167.14,3950.67,15160.07,3944.97,6.54,5.38,2.67,'dss',stucco)
  house(15175.9,3958.49,15167.21,3950.73,6.96,5.62,2.77,'sdg')
  house(15184.39,3966.06,15176.01,3958.58,9.43,5.89,3.03,'sds',dress,[0])
  house(15191.74,3972.62,15184.49,3966.15,9.61,5.75,3.14,'dcs')
  house(15208.83,3985.51,15196.98,3976.75,6.64,5.33,2.48,'sdcs',rubble,[-.26,.26])
  house(15219.72,3993.4,15208.97,3985.61,6.76,5.37,2.63,'dssd',dress)
  house(15229.78,4000.6,15219.79,3993.45,6.31,5.41,2.62,'dsd',rubble)
  house(15236.94,4005.67,15229.93,4000.7,6.67,5.73,2.56,'sds',stucco)
  house(15245.86,4011.99,15237.06,4005.76,6.73,5.52,2.58,'dssd')
  house(15255.84,4018.86,15245.99,4012.09,6.62,5.65,2.69,'sds',dress,[-.28,.28])
  // Stucco and keyed lintels on 58. Five-window range and single
  // dormer on 64. NHLE 1213784, 1213786 and 1213788 (72).
  const n=house(15272.07,4028.3,15256.03,4018.99,7.19,5.92,2.86,'tdst',stucco,[-.32,.31])
  for(const u of [-.375,-.125,.125,.375]){
    arch(n,n.w*u,5.57,.79,.19,.129,.112)
    n.box(n.w*u,5.76,.132,.22,.29,.19,dress)
  }
  sixtyFour()
  house(15297.17,4038.09,15292.51,4035.76,8.04,5.73,2.91,'a',stucco)
  house(15314.26,4046.62,15297.28,4038.14,9.52,6.07,3.02,'cssdss',dress,[-.27,.26])
  house(15319.44,4050.21,15314.41,4046.71,6.57,5.21,2.58,'cd')
  house(15332.83,4059.68,15319.51,4050.29,7.51,5.45,2.71,'dcsdc',rubble)
  house(15340.3,4065.41,15332.91,4059.77,8.71,5.72,2.93,'dsd',dress,[-.29,.29])
  house(15345.85,4069.6,15340.4,4065.5,8.63,5.61,2.97,'dc')
}

function millWindow(f,id,x,y,width,keyed=false){
  f.opening({id,kind:keyed?'segmental':'casement',x,y,width,height:1.46,
    lights:2,bars:1,rows:2,trim:material('paint',keyed?iron:trim),rise:keyed?.19:0})
  if(keyed){
    arch(f,x,y+.54,width/2+.08,.24,.092,.16,rust)
    f.box(x,y+.79,.108,.19,.26,.218,dress)
  }else f.box(x,y+.832,.049,width+.36,.173,.167,oak)
}

// NHLE 1213992 No.55, SP35694 10503. Witney Wool Trail (2019),
// stop 23 photograph looking through the plank gates. The way
// runs under the right bay, between the two rows to the factory.
function blankets(){
  // NHLE 1213992 records five lights across the whole range including
  // the cartway. Two lower left and three upper right crosses survive.
  // Other pre-replacement frames and yard-facing openings are inferred.
  const {front:mill,rear:back}=streetRange({
    id:'witney/west-end-55',period:'1910–12',source:'NHLE 1213992, OS SP3510',
    from:[-15287.72,-4022.06],to:[-15302.71,-4027.61],
    depth:7.68,eaves:6.19,wall:material('render',stucco),roof:{rise:3.14,cover:roof}
  })
  for(const [i,x] of [-5.97,-2.02,1.77,5.85].entries()){
    if(i===2){
      mill.door({id:'house',x,width:1.12,height:2.31,kind:'boarded',paint:oak})
      back.door({id:'yard',x:-x,width:1.18,height:2.22,kind:'boarded',paint:oak})
    }else{
      millWindow(mill,'lower-'+i,x,1.58,1.54)
      millWindow(back,'lower-'+i,-x,1.56,1.31)
    }
    millWindow(mill,'upper-'+i,x,4.86,1.44)
    millWindow(back,'upper-'+i,-x,4.86,1.31)
  }
  stack(mill,-4.13,8.98,-3.84,3,rust)
  attic(mill,1.77,6.19,stucco,true)
  const entry=run(-15302.72,-4027.61,-15307.32,-4029.43)
  const depth=7.68
  for(const k of sides){
    const x=k*(entry.w/2-.25)
    entry.box(x,.89,-depth/2,.5,4.89,depth,stucco)
    entry.block(x,-depth/2,.5,depth)
    // Full-height timber leaves folded back against each cheek.
    entry.box(x-k*.33,1.55,-1.13,.115,3.27,1.96,oak)
    for(const y of [.51,2.72])entry.box(x-k*.406,y,-1.13,.071,.094,1.88,iron)
  }
  entry.box(0,4.76,-depth/2,entry.w,2.86,depth,stucco)
  for(let j=0;j<5;j++)entry.box(0,3.31,-j*1.85,entry.w,.29,.32,oak)
  pitch(entry,0,6.19,-depth/2,entry.w,depth,3.14,roof,stucco)
  cross(entry,0,4.86,1.42)
  path([[-15303,-4034],[-15305,-4028],[-15307.8,-4019],[-15309.7,-4013],[-15312,-4008],[-15316,-3999],[-15322,-3991]],3.37)
  parcel([[-15314,-4019],[-15305,-4016],[-15313,-3992],[-15327,-3999]],gravel)

  // NHLE 1213992. Highest openings under timber, iron jib at loft
  // level. The OS shows the two-storey workroom against the left
  // gable. Keep that end blind where the roofs meet.
  industrialRange({
    id:'witney/west-end-55-factory',period:'1910–12',source:'NHLE 1213992, OS SP3510',
    inferred:'Rear and gable lights, jib projection and loading leaf widths',
    from:[-15312.992,-3994.624],to:[-15327.682,-3974.974],depth:6.17,
    levels:3,floor:2.785,bays:4,rise:2.56,wall:material('rubble',rubble),
    roof:slate,ends:[1],doors:[],hoist:1,ironHoist:true,segmental:2,windowWidth:1.79
  })
  for(const [name,from,to] of [
    ['lower',[-15308.413,-4005.712],[-15312.863,-3994.562]],
    ['upper',[-15303.512,-4017.994],[-15308.382,-4005.804]]
  ]){
    const {front,rear}=streetRange({
      id:'witney/west-end-55-'+name,period:'1910–12',source:'NHLE 1213992, OS SP3510',
      from,to,depth:5.86,eaves:5.82,wall:material('rubble',rubble),roof:{rise:2.69,cover:roof}
    })
    for(const i of [-1,0,1]){
      const x=i*front.w/3
      if(name==='upper'&&!i)front.door({id:'workroom',width:1.58,height:2.35,paired:true,paint:oak,kind:'boarded'})
      else millWindow(front,'lower-'+i,x,1.62,1.57,true)
      millWindow(front,'upper-'+i,x,4.47,1.42,true)
      millWindow(rear,'upper-'+i,-x,4.47,1.26)
    }
    attic(front,0,5.82,rubble)
  }
  // Outbuilding with a loft reached from external stone steps.
  const loft=run(-15315.389,-4008.11,-15309.359,-4020.47)
  shell(loft,5.52,5.73,2.51,rubble,roof)
  const store=run(-15321.873,-3995.197,-15315.463,-4007.917)
  shell(store,5.54,5.54,2.41,rubble,roof)
  for(const x of [-4.64,0,4.64]){
    if(!x)gate(store,x,3.4)
    else cross(store,x,1.54,1.51,true)
    cross(store,x,4.23,1.42,true)
  }
  for(const x of [-5.43,4.83]){
    cross(loft,x,1.54,1.51,true)
    cross(loft,x,4.35,1.47,true)
  }
  door(loft,-2.17,1.36,2.26,oak)
  loft.box(-3.23,3.89,.084,1.61,2.02,.17,oak)
  loft.box(-3.23,2.77,.8,2.15,.26,1.69,dress)
  for(let j=0;j<15;j++){
    const x=-2.02+j*.312,h=2.89-j*.191
    loft.box(x,h-.104,.79,.326,.226,1.61,dress)
    loft.box(x,h/2-.55,1.41,.331,h+1.04,.38,rubble)
  }
  loft.obstacle(-.95,.85,6.56,1.61)
  loft.beam(-2.16,3.72,1.55,2.53,.81,1.55,.072,iron)
  for(let j=0;j<7;j++)loft.box(-2.13+.746*j,3.25-.456*j,1.55,.061,.98,.061,iron)
  path([[-15322,-3991],[-15328,-3988],[-15336,-3984]],2.53)
}

function upperEnd(){
  // No.57, NHLE 1214003, and the cottages right up to the lane.
  house(15307.46,4029.54,15321.41,4036.99,7.12,5.83,2.87,'sgds',rubble,[-.32,.3])
  house(15321.61,4037.12,15328.21,4041.19,6.27,5.32,2.62,'cd',dress)
  house(15328.27,4041.22,15336.47,4047.69,6.58,5.61,2.77,'dss')
  house(15336.56,4047.74,15344.07,4053.47,7.04,5.51,2.63,'ds',dress)
  house(15344.22,4053.6,15354.67,4062.62,6.51,5.14,2.61,'dcdc')
  house(15354.74,4062.69,15365.53,4071.34,5.61,5.22,2.57,'cddc',honey)
  house(15365.61,4071.4,15377.89,4077.81,6.21,5.35,2.85,'cdsd',rubble)
  // NHLE 1213978, BLB 115681 viewed from the north-west.
  // No.75 faces the street, 77 returns down the footpath.
  house(15378.04,4077.88,15385.32,4080.59,5.12,5.19,2.51,'ds',dress,[],slate)
  const corner=run(-15385.41,-4080.63,-15391.57,-4082.83)
  shell(corner,6.45,5.31,3.48,rubble,roof)
  door(corner,-1.97,1.04,2.22,oak)
  cross(corner,.17,1.43,1.32)
  opening(corner,0,4.12,.97,1.15,2,1)
  attic(corner,0,5.31,rubble)
  for(const k of sides)stack(corner,k*2.47,8.16,-3.22,2,rubble)
  const back=house(15393.28,4076.6,15396.21,4067.35,5.83,5.21,2.94,'dcs',rubble,[-.19])
  back.box(0,.12,.041,back.w,.76,.132,dress)
}

// SP3510, the backs on the valley slope. Short independent runs
// follow party walls and the changes in roof level on the EA DSM.
function ranges(){
  for(const [x,z,X,Z,d,h,r] of [
    [15125.1,3882.1,15131.3,3873.3,5.17,4.51,2.34],
    [15131.4,3873.2,15138.6,3862.3,4.41,3.82,2.02],
    // The first return steps back at the mouth of No.13's passage.
    [15137.3,3893.1,15144.9,3882.8,4.29,4.92,2.54],
    [15145,3882.7,15153.2,3870.9,5.47,4.37,2.32],
    [15153.3,3870.8,15159.6,3861.4,5.51,3.73,2.01],
    [15146.4,3902.8,15154.4,3893.5,5.28,4.42,2.12],
    [15154.8,3910.6,15162.4,3902.3,5.59,4.29,2.38],
    [15173.1,3926.7,15180.9,3916.8,5.17,4.19,2.17],
    [15189.4,3938,15197.5,3927.8,5.41,4.49,2.38],
    [15197.6,3927.7,15203.3,3920.1,5.37,4.17,2.15],
    [15204.7,3952.2,15214.1,3940,5.35,3.43,2.09],
    [15216.3,3962.1,15226.4,3948.5,5.49,4.78,2.19],
    [15226.5,3948.4,15232.5,3940.1,5.38,4.44,2.14],
    [15234,3977,15241.4,3962.2,6.18,4.16,2.28],
    [15255.2,3992.81,15260.7,3984.7,6.38,4.16,2.1],
    [15260.8,3984.5,15268.3,3972.6,6.33,3.61,2.03],
    [15271.2,4002.2,15278.3,3990.1,3.37,3.21,1.85],
    [15278.4,3990,15282.4,3982.4,3.34,3.13,1.67],
    [15340.4,4040.2,15348.5,4030.5,3.24,3.46,1.79],
    [15124.7,3929.3,15118.5,3937.3,5.12,4.71,2.22],
    [15137,3941.4,15131,3950,4.23,4.19,2.13],
    [15189,3983.8,15185.3,3988,4.71,4.57,2.14],
    [15215,3999,15210,4006,6.09,4.47,2.55],
    [15271,4041,15265,4051,6.27,4.76,2.52],
    [15302.5,4057.7,15296.5,4067.8,5.3,5.46,2.91],
    [15296.4,4067.9,15292.7,4074.3,5.32,4.36,2.18],
    [15340.71,4074.3,15333.61,4086.3,7.08,5.14,2.57],
    [15333.52,4086.41,15323.94,4103.21,6.21,4.89,2.56]
  ]){
    const f=run(-x,-z,-X,-Z)
    shell(f,d,h,r,rubble,h<4?slate:roof)
    const n=Math.max(2,Math.round(f.w/4.38))
    for(let i=0;i<n;i++){
      const u=((i+.5)/n-.5)*f.w
      if(!i||h<4)door(f,u,1.77,2.27,oak)
      else opening(f,u,1.52,1.21,1.18,2,1)
      if(h>4)opening(f,u,h-.96,.98,1.06,2,1)
    }
  }
}

export function witneyWestEnd(){
  south()
  north()
  blankets()
  upperEnd()
  ranges()
}
