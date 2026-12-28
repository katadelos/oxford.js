import {atticRoof,cottageRange,entrance,yardRoom} from './witneyNorthRanges.js'
import {building} from '../../architecture/building.js'
import {jointedPassage} from '../../architecture/masonry/jointedPassage.js'
import {throughRange} from '../../architecture/passage.js'
import {crossGable} from '../../architecture/gable.js'
import {industrialRange,worksArch} from '../../architecture/industrial.js'
import {stockLoft} from '../../architecture/geometry/stock.js'
import {retain} from '../../core/placement.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {run,face,pitch,arch,stack,sides,pi,trim,slate} from '../../architecture/range.js'
import {path,parcel,gravel} from '../../landscape/cover.js'

// Witney West End c.1905. OS 25-inch SP3510 / SP3510SE and EA
// 1 m surface minus terrain model. Preserve changes in bearing at
// the junction and the break between groups at the two factories.
// Unknown bays, lights, ironwork and yard uses are interpretations.
const rubble='#bdad92',dress='#c9b99c',stucco='#e2d9c6',honey='#bca282'
const roof='#817563',rust='#94573f',oak='#553e32',green='#3e584a',iron='#333438'

// Taunt, POX0116176 (1905), looking to the bend beyond the Harriers.
// Narrow lintelled access by the builders, a second wide segmental
// arch further up. Alignment of shop sign with the first OS cross,
// sash divisions on distant houses and the whole rear are inferred.
function cartway(frame,spec,builders){
  const {depth,eaves,wall,roof:{rise,cover}}=spec
  if(builders){
    const {ends}=throughRange(frame,spec,{id:'builders-way',width:frame.w-.79,x:0,height:2.88,lintel:oak})
    const [{upper:front},{upper:rear}]=ends
    for(const k of sides){
      sixPane(front,'upper-'+k,k*.963,4.72,1.16)
      front.beam(k*1.66,2.49,.051,k*1.24,2.88,.051,.174,oak)
      front.box(k*1.59,1.32,-.87,.124,2.68,1.59,oak)
    }
    front.sign('LONG & BERRY',0,3.48,.128,3.67,.59,oak,trim)
    sixPane(rear,'yard',0,4.62)
  }else{
    const model=building(frame,{...spec,width:frame.w})
    const [front,rear]=jointedPassage(model,frame,{...spec,width:frame.w-.92,spring:2.36,rise:.58,
      ring:{band:.196,depth:.256,base:-.52,rows:7,arris:.012}})
    for(const side of [front,rear])sixPane(side,'chamber',0,eaves-1.18,1.07)
  }
  pitch(frame,0,eaves,-depth/2,frame.w,depth,rise,cover,wall)
  path([frame.point(0,1.67),frame.point(0,-depth-1.14)],frame.w-1.17)
}

// Street schedules retain the separate OS plots, including the change
// in bearing next to No.31. c = cross, t = tripartite, g = boarded
// gate, a = arched way, b = builder’s way. One stack per party wall.
function house(a,b,A,B,d,h,r,order,c=rubble,dormers=[],slates=roof){
  const frame=run(-a,-b,-A,-B)
  const spec={id:'witney/west-end-plot-'+Math.round(a)+'-'+Math.round(b),period:1905,
    source:'OS SP3510, Taunt POX0116176, POX0118768 and POX0116208',
    inferred:'Plot numbering uncertain. Ordinary bays, rear lights, door colours and flues reconstructed.',
    from:[-a,-b],to:[-A,-B],depth:d,eaves:h,wall:material(c===stucco?'render':'rubble',c),
    roof:{rise:r,cover:slates}}
  if(order==='a'||order==='b')return cartway(frame,spec,order==='b')
  const {front:f,rear}=cottageRange(spec,dormers.map(u=>({x:u*frame.w})))
  const step=f.w/order.length
  for(const [j,key] of [...order].entries()){
    const x=step*(j-(order.length-1)/2),w=Math.min(step*.57,1.32)
    const cross=key==='c',lower='lower-'+j,upper='upper-'+j
    if(key==='d'){
      const boarded=j>0&&order[j-1]==='d'
      const sill=entrance(f,lower,x,1.036,c===stucco?green:oak,{kind:boarded?'boarded':'panelled',
        fanlight:h>5.62?'square':null,fanHeight:h>5.62?.31:0})
      if(h>5.62)f.box(x,sill+2.565,.177,1.53,.15,.435,trim)
    }else if(key==='g'){
      const width=Math.min(2.91,step-.45)
      const y=entrance(f,lower,x,width,oak,{paired:true,kind:'boarded',height:2.7})
      for(const k of sides)for(const v of [.37,2.38])f.box(x+k*width*.366,y+v,.047,width*.29,.079,.086,iron)
      f.box(x,y+2.84,.061,width+.44,.24,.23,oak)
    }else if(key==='t')tripartite(f,lower,x)
    else if(cross)millWindow(f,lower,x,1.51,w+.12)
    else f.opening({id:lower,x,y:1.54,width:w,height:1.72,kind:'sash',lights:3,rows:4})
    if(cross)millWindow(f,upper,x,h-1.18,w)
    else f.opening({id:upper,x,y:h-1.22,width:w,height:1.47,kind:'sash',lights:2,rows:4})
    if(key==='d')entrance(rear,'kitchen-'+j,-x,.976,oak,{kind:'boarded',height:2.03})
    else if(key!=='g')rear.opening({id:lower,x:-x,y:1.46,width:1.21,height:1.18,kind:'casement',lights:2,rows:2})
    if(j%2===0||key==='c')rear.opening({id:upper,x:-x,y:h-1.18,width:1.1,height:1.21,kind:'casement',lights:2,rows:2})
  }
  f.box(0,h-.079,.144,f.w,.122,.148,iron)
  f.box(f.w/2-.194,h*.5,.117,.092,h,.106,iron)
  stack(f,-f.w/2+.61,h+r-.36,-d/2,f.w>9?3:2,slates===slate?rust:rubble)
  if(f.w>14)stack(f,f.w/2-.69,h+r-.46,-d/2,2,rust)
  return f
}

// NHLE 1211899. Four openings across the Court Inn, the hood on
// consoles and the C19 coach house at the back. Omit C20 render.
function courtInn(){
  const {front:f,rear,ends}=streetRange({id:'witney/court-inn',period:1905,
    from:[-15114.88,-3832.64],to:[-15100.75,-3845.29],source:'NHLE 1211899 and OS SP3510SE',
    inferred:'Pre-render wall, yard doors, sash divisions and hood section',
    depth:7.33,eaves:6.28,wall:material('rubble',rubble),roof:{rise:3.16,cover:roof},gableEnds:[1]})
  sixPane(ends[1],'upper',0,4.67)
  sixPane(ends[1],'corner',0,1.61)
  entrance(rear,'yard',.25,1.13,oak,{kind:'boarded'})
  for(const x of [-6.78,-2.16,2.58,6.97]){
    sixPane(f,'upper-'+x,x,4.67,1.23)
    sixPane(rear,'yard-'+x,-x,4.49)
    if(x===2.58){
      entrance(f,'bar',x,1.19,green,{fanlight:'square',fanHeight:.35})
      f.box(x,2.95,.46,2.33,.17,1.08,trim)
      for(const k of sides){
        f.box(x+k*.81,2.51,.19,.21,.76,.31,dress)
        f.beam(x+k*.81,2.26,.19,x+k*.81,2.85,.81,.19,trim)
      }
    }else tripartite(f,'bar-'+x,x)
  }
  for(const x of [-8.82,-.44,8.78])stack(f,x,8.96,-3.66,3,rust)
  f.sign('COURT INN',-2.16,3.19,.125,4.02,.55,green,trim)
  // The return narrows behind the inn. Its axis and the coach
  // house are independent of the main front and enclose a court.
  house(15098.32,3845.98,15097.01,3855.51,6.58,5.54,2.74,'ds',dress)
  house(15114.18,3847.22,15121.53,3855.72,6.97,5.09,2.41,'cds')
  yardRoom('court-inn-coach',[-15122.19,-3859.58],[-15115.97,-3867.43],5.84,4.51,2.19,'cc',
    {source:'NHLE 1211899, OS SP3510SE',cover:slate,ends:[1]})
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
    id:'witney/west-end-31',period:1905,source:'NHLE 1213900, OS SP3510SE',
    depth:8.41,eaves:5.87,wall,roof:{rise:3.14,cover:roof}
  },{id:'stable-way',x,width:3.19,height:2.88,lintel:oak})
  atticRoof(street.upper,{depth:8.41,eaves:5.87,wall,roof:{rise:3.14,cover:roof}},[{x:-5.74},{x:.41}])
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
  const {front,rear}=cottageRange({
    id:'witney/west-end-64',period:1905,source:'NHLE 1213786, OS SP3510',
    from:[-15292.39,-4035.69],to:[-15276.52,-4029.31],depth:8.04,
    eaves:5.81,wall:material('render',stucco),roof:{rise:2.86,cover:roof}
  },[{x:0}])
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
}

// No.13, NHLE 1213885. The record describes a blocked through-entry
// without dating the closure. Keep the mapped way for 1905 and
// place the hood on the adjacent entrance. Yard openings inferred.
function lowerPair(){
  const s=run(-15120.67,-3889.34,-15134.57,-3903.19)
  const wall=material('rubble',rubble)
  const {ends}=throughRange(s,{id:'witney/west-end-13',period:1905,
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
  const {front,rear}=cottageRange({
    id:'witney/west-end-15',period:1905,source:'NHLE 1288842, POX0442756',
    from:[-15134.65,-3903.27],to:[-15144.04,-3912.59],depth:8.51,
    eaves:5.77,wall:material('render',stucco),roof:{rise:2.83,cover:roof}
  },[{x:-3.27},{x:3.27}])
  front.door({id:'bar',width:1.11,height:2.35,paint:green})
  front.door({id:'plank',x:-5.49,width:1.02,height:2.19,paint:oak,kind:'boarded'})
  rear.door({id:'yard',width:1.15,height:2.28,paint:oak})
  for(const k of sides){
    for(const y of [1.54,4.36])front.opening({id:'sash-'+k+'-'+y,x:k*3.27,y,
      kind:'sash',width:1.41,height:1.83,lights:1,rows:2})
    for(const y of [1.54,4.36])sixPane(rear,'light-'+k+'-'+y,k*3.27,y)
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
  entrance(no35,'hall',0,1.09,green,{fanlight:'square',fanHeight:.27})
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
  house(15119.83,3912.2,15106.64,3901.76,6.78,5.96,2.83,'ssdcc',dress,[-.37,.225])
  house(15123.12,3914.8,15119.92,3912.27,6.92,5.96,2.83,'b',dress)
  house(15133.18,3923.58,15123.19,3914.86,7.71,5.81,2.72,'sdsd',stucco,[-.23,.285])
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

// NHLE 1213992 records keyed segmental brick arches on the wing.
// Infer splay and projection. Bed the ring into the rubble with 40 mm
// proud of the face, keeping the .19 rise clear at the crown.
const worksKey=stockLoft('west-end-key',[-1,1].map(s=>[
  [s*.4,-.5,-.5],[s*.4,-.5,.41],[s*.403,-.46,.5],[s*.5,.5,.5],[s*.5,.5,-.5]
]))
function millWindow(f,id,x,y,width,keyed=false,chamber){
  f.opening({id,kind:keyed?'segmental':'casement',x,y,width,height:1.46,chamber,
    lights:2,bars:1,rows:2,trim:material('paint',keyed?iron:trim),rise:keyed?.19:0})
  if(keyed){
    const head=retain(f,'west-end-arch'),rise=.19/.59
    head.box(x,y+.54+rise/2,-.05,(width+.014)/.824,rise,.18,worksArch(material('brick',rust)))
    head.box(x,y+.825,-.038,.19,.19,.218,worksKey(material('ashlar',dress)))
  }else f.box(x,y+.832,.049,width+.36,.173,.167,material('wood',oak))
}

// NHLE 1213992 No.55, SP35694 10503. Witney Wool Trail (2019),
// stop 23 photograph looking through the plank gates. The way
// runs under the right bay, between the two rows to the factory.
function blankets(){
  function works(f,id,x,y,width,keyed){
    millWindow(f,id,x,y,width,keyed,{station:f.survey(x,0),use:'works'})
  }
  // POX0570066, later weaving shop before conversion. Two tall
  // timber dormers over the outer crosses, one high lintelled way.
  // Keep the likely earlier house entry, omit the later yard signs.
  const source='OS SP3510, NHLE 1213992, POX0570066 and POX0570094'
  const millSite={period:1905,source,inferred:'Pre-conversion joinery, doors and loft stair',
    depth:7.68,eaves:6.19,wall:material('render',stucco),roof:{rise:3.14,cover:roof}}
  const {front:mill,rear:back}=cottageRange({...millSite,
    id:'witney/west-end-55',from:[-15287.72,-4022.06],to:[-15302.71,-4027.61]
  },[-5.97,5.85].map(x=>({x,w:2.05,lift:1.85,head:.75,setback:.16,loading:true})))
  for(const [i,x] of [-5.97,-2.02,1.77,5.85].entries()){
    if(i===2){
      entrance(mill,'house',x,1.12,oak,{height:2.31,kind:'boarded'})
      entrance(back,'yard',-x,1.18,oak,{height:2.22,kind:'boarded'})
    }else{
      millWindow(mill,'lower-'+i,x,1.58,1.54)
      millWindow(back,'lower-'+i,-x,1.56,1.31)
    }
    millWindow(mill,'upper-'+i,x,4.86,1.44)
    millWindow(back,'upper-'+i,-x,4.86,1.31)
  }
  stack(mill,-7.38,8.98,-3.84,3,rubble)
  mill.box(0,6.08,.137,mill.w,.127,.151,iron)
  const entry=run(-15302.72,-4027.61,-15307.32,-4029.43)
  const width=entry.w-1,depth=millSite.depth
  const {ends}=throughRange(entry,{...millSite,id:'witney/west-end-55-gate'},
    {id:'way',x:0,width,height:3.33,lintel:oak})
  for(const k of sides){
    // Full-height planks folded into the passage, with strap hinges.
    const leaf=face(entry,k*(width/2-.076),-1.13,-k*pi/2)
    leaf.box(0,1.55,0,1.96,3.27,.106,oak)
    leaf.obstacle(0,0,1.96,.106)
    for(const y of [.51,2.72])leaf.box(0,y,.064,1.88,.094,.049,iron)
    leaf.beam(-.82,.56,.069,.82,2.66,.069,.094,oak)
  }
  for(let j=1;j<5;j++)entry.box(0,3.31,-j*1.51,width+.1,.29,.32,oak)
  pitch(entry,0,6.19,-depth/2,entry.w,depth,3.14,roof,millSite.wall)
  for(const {upper} of ends)millWindow(upper,'over-way',0,4.86,1.42)
  path([[-15303,-4034],[-15305,-4028],[-15307.8,-4019],[-15309.7,-4013],[-15312,-4008],[-15316,-3999],[-15322,-3991]],3.37)
  parcel([[-15314,-4019],[-15305,-4016],[-15313,-3992],[-15327,-3999]],gravel)

  // NHLE 1213992. Highest openings under timber, iron jib at loft
  // level. The OS shows the two-storey workroom against the left
  // gable. Keep that end blind where the roofs meet.
  industrialRange({
    id:'witney/west-end-55-factory',roomUse:'blankets',period:1905,source:'NHLE 1213992, OS SP3510',
    inferred:'Rear and gable lights, jib projection and loading leaf widths',
    from:[-15312.992,-3994.624],to:[-15327.682,-3974.974],depth:6.17,
    levels:3,floor:2.785,bays:4,rise:2.56,wall:material('rubble',rubble),
    roof:slate,ends:[1],doors:[],hoist:1,ironHoist:true,segmental:2,windowWidth:1.79
  })
  for(const [name,from,to] of [
    ['lower',[-15308.413,-4005.712],[-15312.863,-3994.562]],
    ['upper',[-15303.512,-4017.994],[-15308.382,-4005.804]]
  ]){
    const {front,rear}=cottageRange({
      id:'witney/west-end-55-'+name,period:1905,source:'NHLE 1213992, OS SP3510',
      from,to,depth:5.86,eaves:5.82,wall:material('rubble',rubble),roof:{rise:2.69,cover:roof}
    },[{x:0}])
    for(const i of [-1,0,1]){
      const x=i*front.w/3
      if(name==='upper'&&!i)front.door({id:'workroom',width:1.58,height:2.35,paired:true,paint:oak,kind:'boarded'})
      else works(front,'lower-'+i,x,1.62,1.57,true)
      works(front,'upper-'+i,x,4.47,1.42,true)
      works(rear,'upper-'+i,-x,4.47,1.26)
    }
  }
  // Outbuilding with a loft reached from external stone steps.
  const wing=(id,from,to,depth,eaves,rise)=>streetRange({...millSite,
    id:'witney/west-end-55-'+id,from,to,depth,eaves,wall:material('rubble',rubble),
    roof:{rise,cover:roof}
  }).front
  const loft=wing('loft',[-15315.389,-4008.11],[-15309.359,-4020.47],5.52,5.73,2.51)
  const store=wing('store',[-15321.873,-3995.197],[-15315.463,-4007.917],5.54,5.54,2.41)
  for(const x of [-4.64,0,4.64]){
    if(!x)entrance(store,'cart',x,2.88,oak,{paired:true,kind:'boarded',height:2.83})
    else works(store,'lower-'+x,x,1.54,1.51,true)
    works(store,'upper-'+x,x,4.23,1.42,true)
  }
  for(const x of [-5.43,4.83]){
    works(loft,'lower-'+x,x,1.54,1.51,true)
    works(loft,'upper-'+x,x,4.35,1.47,true)
  }
  entrance(loft,'yard',-3.23,1.23,oak,{kind:'boarded',height:2.13})
  loft.door({id:'hay',x:-3.23,sill:2.9,width:1.61,height:2.02,kind:'boarded',paired:true,paint:oak})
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
  const {front:corner}=cottageRange({id:'witney/west-end-77',period:1905,
    source:'NHLE 1213978, OS SP3510',inferred:'Door height, finish and dormer proportions',
    from:[-15385.41,-4080.63],to:[-15391.57,-4082.83],depth:6.45,eaves:5.31,
    wall:material('rubble',rubble),roof:{rise:3.48,cover:roof}},[{x:0}])
  entrance(corner,'door',-1.97,1.04,oak)
  millWindow(corner,'parlour',.17,1.43,1.32)
  corner.opening({id:'bedroom',kind:'casement',x:0,y:4.12,width:.97,height:1.15,lights:2,rows:2})
  for(const k of sides)stack(corner,k*2.47,8.16,-3.22,2,rubble)
  const back=house(15393.28,4076.6,15396.21,4067.35,5.83,5.21,2.94,'dcs',rubble,[-.19])
  back.box(0,.12,.041,back.w,.76,.132,dress)
}

// SP3510, the backs on the valley slope. Short independent runs
// follow party walls and the changes in roof level on the EA DSM.
function ranges(){
  for(const [x,z,X,Z,d,h,r,order] of [
    [15125.1,3882.1,15131.3,3873.3,5.17,4.51,2.34,'dww'],
    [15131.4,3873.2,15138.6,3862.3,4.41,3.82,2.02,'cw'],
    // The first return steps back at the mouth of No.13's passage.
    [15137.3,3893.1,15144.9,3882.8,4.29,4.92,2.54,'dww'],
    [15145,3882.7,15153.2,3870.9,5.47,4.37,2.32,'wc'],
    [15153.3,3870.8,15159.6,3861.4,5.51,3.73,2.01,'wc'],
    [15146.4,3902.8,15154.4,3893.5,5.28,4.42,2.12,'dww'],
    [15154.8,3910.6,15162.4,3902.3,5.59,4.29,2.38,'dw'],
    [15173.1,3926.7,15180.9,3916.8,5.17,4.19,2.17,'dww'],
    [15189.4,3938,15197.5,3927.8,5.41,4.49,2.38,'dww'],
    [15197.6,3927.7,15203.3,3920.1,5.37,4.17,2.15,'cw'],
    [15204.7,3952.2,15214.1,3940,5.35,3.43,2.09,'cww'],
    [15216.3,3962.1,15226.4,3948.5,5.49,4.78,2.19,'dwww'],
    [15226.5,3948.4,15232.5,3940.1,5.38,4.44,2.14,'wc'],
    [15234,3977,15241.4,3962.2,6.18,4.16,2.28,'wwcd'],
    [15255.2,3992.81,15260.7,3984.7,6.38,4.16,2.1,'dww'],
    [15260.8,3984.5,15268.3,3972.6,6.33,3.61,2.03,'cww'],
    [15271.2,4002.2,15278.3,3990.1,3.37,3.21,1.85,'cw'],
    [15278.4,3990,15282.4,3982.4,3.34,3.13,1.67,'cw'],
    [15340.4,4040.2,15348.5,4030.5,3.24,3.46,1.79,'cw'],
    [15124.7,3929.3,15118.5,3937.3,5.12,4.71,2.22,'wd'],
    [15137,3941.4,15131,3950,4.23,4.19,2.13,'cw'],
    // Keep the centre of the approach to Captain's Mill clear
    // from the road to the offset loading jib, SP3510SE.
    [15194.72,3985.38,15190.24,3991.15,2.16,3.35,1.311,'dw'],
    [15179.22,3986.57,15184.87,3980.19,3.42,3.29,1.77,'wd'],
    [15209.93,4007.81,15202.98,4002.08,3.68,3.84,1.79,'cw'],
    [15215,3999,15210,4006,6.09,4.47,2.55,'wd'],
    [15271,4041,15265,4051,6.27,4.76,2.52,'dw'],
    [15302.5,4057.7,15296.5,4067.8,5.3,5.46,2.91,'dww'],
    [15296.4,4067.9,15292.7,4074.3,5.32,4.36,2.18,'cw'],
    [15340.71,4074.3,15333.61,4086.3,7.08,5.14,2.57,'cww'],
    [15333.52,4086.41,15323.94,4103.21,6.21,4.89,2.56,'dwww']
  ]){
    yardRoom('west-end-yard-'+Math.round(x)+'-'+Math.round(z),[-x,-z],[-X,-Z],d,h,r,order,
      {source:'OS SP3510 burgage strips',cover:h<4?slate:roof,ends:h>4.68?[1]:[],
        chimney:h>4.7&&order.includes('d')?-1:0})
  }
}

export function witneyWestEnd(){
  south()
  north()
  blankets()
  upperEnd()
  ranges()
}
