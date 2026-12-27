import {yardGate} from '../../architecture/yardGate.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {crossGable} from '../../architecture/gable.js'
import {run,face,door,shell,sash,stack,opening,wall,pitch,pi,sides,trim,slate,brick} from '../../architecture/range.js'
import {parcel,path,lawn,gravel,clay} from '../../landscape/cover.js'
import {broadleaf,standard,shrub} from '../../landscape/trees.js'
import {hedge} from './duckWest.js'

const ash='#c5b392',plaster='#e0d9c8',green='#314b43',tile='#867465'

// SP3510, 216–217. Savills, Rock House, 2 Puck Lane, ref.
// CLI230024, p.2: stuccoed front, sash and French windows, blue
// fanlight over double doors. The dotted walk faces Puck Lane.
// Omit the 2012 wing and later garage. EA 1 m DSM/DTM gives a
// ridge near 8 m. Opening proportions and original shutters inferred.
function rockHouse(g){
  const spec={id:'mill-street/rock-house',period:1912,from:[-15486.08,-3748.47],to:[-15479.19,-3758.1],
    depth:8.08,eaves:5.99,roof:{rise:2.28,cover:slate},wall:material('render',plaster),gableEnds:sides,
    source:'OS SP3510 plots 216–217, Savills CLI230024 p.2, Rock House, 2 Puck Lane',
    inferred:'Pre-war glazing pattern, shutters, gate ironwork and service range openings'}
  const {front:f,rear,ends}=streetRange(spec)
  const blue=material('glass','#496f81'),shutter=material('wood',green)
  const upper={kind:'sash',lights:3,rows:4,y:4.38,width:1.49,height:1.96}
  f.course({y:.18,height:.51,depth:.12,material:ash})
  f.box(0,5.8,.1,f.w+.31,.21,.33,trim)
  for(const k of sides){
    const x=k*3.68
    f.opening({id:'french-'+k,kind:'casement',x,y:1.42,width:1.64,height:2.53,lights:4,rows:6})
    f.box(x,1.42,.034,.067,2.53,.092,trim)
    for(const j of sides){
      const u=x+j*1.24
      f.box(u,1.39,.091,.63,2.55,.097,shutter)
      for(const y of [.83,1.99])f.box(u,y,.157,.51,1.03,.035,material('wood','#475f50'))
    }
    f.opening({...upper,id:'sash-'+k,x})
    if(k>0){
      rear.opening({...upper,id:'rear-sash',x,width:1.26,height:1.74})
      rear.opening({...upper,id:'rear-lower',x,y:1.57,width:1.32,height:1.86})
    }
    stack(f,k*5.22,7.86,-4.04,3,ash)
    const end=ends[k]
    for(const y of [1.58,4.41])end.opening({...upper,id:'sash-'+y,x:k*1.71,y,width:1.19,height:1.72})
    for(let i=0;i<5;i++)end.box(0,6.48+i*.094,.032,.76,.041,.091,slate)
  }
  f.opening({...upper,id:'landing',x:0,width:1.37,height:1.94})
  rear.door({id:'drive',width:1.17,height:2.3,kind:'glazed',paint:green})
  f.door({id:'hall',width:1.49,height:2.19,sill:.14,paired:true,paint:green})
  f.opening({id:'blue-fanlight',x:0,y:2.65,width:1.49,height:.42,kind:'fixed',
    lights:6,rows:1,glass:blue,sill:false})
  for(const k of sides){
    f.box(k*.949,1.43,.123,.211,2.86,.26,trim)
    f.box(k*.949,2.79,.18,.337,.16,.36,trim)
  }
  f.box(0,2.99,.24,2.44,.19,.62,trim)
  f.box(0,.044,.51,2.26,.18,1.11,ash)
  // Both service roofs terminate at the rear wall. Leave the drive
  // to the glazed door between them and omit hidden rear windows.
  const service={...spec,wall:material('rubble',ash),gableEnds:[]}
  const link=streetRange({...service,id:'mill-street/rock-link',from:f.survey(-5.1,-8.08),
    to:f.survey(-5.1,-14.62),depth:2.74,eaves:2.91,roof:{rise:1.13,cover:tile}})
  link.front.door({id:'link',x:-1.06,width:1.03,height:2.25,paint:green})
  link.front.opening({id:'light',x:1.79,y:1.49,width:1.25,height:1.27,kind:'casement',lights:2,rows:3})
  const yard=streetRange({...service,id:'mill-street/rock-yard',from:f.survey(2.61,-14.9),
    to:f.survey(2.61,-8.08),depth:3.31,eaves:3.43,roof:{rise:1.69,cover:slate}})
  yard.front.opening({id:'yard-light',x:-1.23,y:1.68,width:1.32,height:1.54,kind:'casement',lights:2,rows:3})
  yard.front.door({id:'yard',x:1.55,width:1.22,height:2.19,paint:green,kind:'boarded'})
  yard.rear.opening({id:'lane-light',x:0,y:1.65,width:1.73,height:1.44,kind:'casement',lights:3,rows:3})
  parcel([[-15489,-3776],[-15454,-3756],[-15470,-3738],[-15475,-3710],
    [-15490,-3711],[-15491,-3732],[-15507,-3745]],lawn)
  path([[-15465,-3743],[-15469,-3745.32],f.point(0,0)],1.53,gravel)
  path([[-15492,-3774],[-15498,-3764],[-15494,-3759],f.point(0,-8.1)],2.67,clay)
  yardGate(run(-15469.53,-3744.46,-15468.14,-3746),
    {clear:1.41,pier:.32,height:1.34,postHeight:1.61,wall:ash,cap:trim})
  wall(-15468.14,-3746,-15455,-3758.5,1.34,ash)
  wall(-15469.53,-3744.46,-15474.4,-3737.21,1.4,ash)
  wall(-15474.4,-3737.21,-15476,-3724,1.42,ash)
  wall(-15455,-3758.5,-15486.9,-3777.27,1.36,ash)
  hedge([[-15476,-3724],[-15477,-3708],[-15490,-3708],[-15492,-3732],[-15506,-3745]])
  // The five orchard symbols in 216 are widely spaced. Keep the
  // foreground of the house open and place the larger crowns behind.
  for(const p of [[-15526.8,-3791.7,5.96],[-15534.4,-3780.1,5.38],[-15523.5,-3766.4,5.16],
    [-15509,-3753,5.67],[-15499,-3779.3,5.95]])standard(g,...p,'orchard',{spread:.7})
  for(const p of [[-15485,-3723,8.63],[-15499,-3747,7.71]])broadleaf(g,...p,true)
  // SP3510 plot 216. The edge against Mill Street is indistinct.
  // Allow for the full 6.8 m carriageway outside the garden hedge.
  parcel([[-15531,-3794],[-15491,-3778],[-15508,-3747],[-15539,-3774]],lawn)
  hedge([[-15540,-3774],[-15531,-3794],[-15491.5,-3778]],1.27)
  hedge([[-15539,-3773],[-15508,-3746],[-15499,-3758]],1.56)
}

// OS plot 99 and the three pairs opposite the orchard. EA heights
// distinguish the breaks between the houses. Picture Oxon POX0441256
// (1920), looking up Mill Street towards the works chimney and office,
// shows low walls, projecting ground floors, stacks and gabled dormers.
// Assume these survived from 1912. Bay splays, door paint, exact
// dormer spacing and outshut openings cannot be resolved.
function millCottages(g){
  for(const [i,[a,b,A,B,d,r]] of [
    [-15488.62,-3790.42,-15479.24,-3787.24,7.31,3.16],
    [-15477.01,-3786.36,-15467.89,-3783.18,7.36,3.29],
    [-15466.09,-3782.45,-15457.06,-3779.24,7.87,3.07]
  ].entries()){
    const f=run(a,b,A,B)
    const id='mill-street/orchard-'+(i+1),eaves=5.51
    const spec={id,from:[a,b],to:[A,B],depth:d,eaves,period:1912,
      source:'OS SP3510 plot 99, Picture Oxon POX0441256 (1920)',
      inferred:'Pre-war dormers, bay splays, outshuts and paint',
      roof:{rise:r,cover:tile},wall:material('rubble',ash)}
    const {front,rear}=streetRange(spec,f)
    for(const k of sides){
      const x=k*1.64,u=k*(f.w*.25+1.05),name=k<0?'left':'right'
      front.bay({id:name+'-bay',x,width:2.25,frontWidth:1.71,projection:1.15,
        lights:2,columns:2,rows:2,height:1.53,y:1.53,base:-.79,top:2.62,surround:ash})
      front.block(x,.575,2.25,1.15)
      front.door({id:name+'-entry',x:u,width:.94,height:2.12,fanlight:'square',
        fanHeight:.34,paint:i%2?'#523e32':green})
      front.box(k*f.w/4,2.91,.63,f.w*.5-.13,.13,1.57,tile,0,0,.38)
      front.box(u+k*.66,1.34,1.14,.113,2.74,.113,trim)
      front.opening({id:name+'-sash',x,y:4.25,width:1.29,height:1.53,kind:'sash',lights:2,rows:2})
      const dormer=crossGable(front,name+'-dormer',{x,z:-.49,width:1.65,base:5.85,
        eaves:7.33,rise:.69,depth:2.52,wall:material('render',plaster),cover:tile})
      dormer.opening({id:'attic',kind:'casement',x:0,y:6.67,width:1.21,height:1.07,lights:2,rows:3})
      for(const j of sides)dormer.box(j*.785,6.58,-.81,.08,1.48,1.62,tile)
      const back=face(rear,-x,3.17)
      back.w=2.55
      const lean=streetRange({...spec,id:id+'-'+name,from:back.survey(-1.275,0),
        to:back.survey(1.275,0),depth:3.17,eaves:2.91,roof:{rise:1.22,cover:slate}},back)
      lean.front.opening({id:'scullery',kind:'casement',x:0,y:1.44,width:1.21,height:1.23,lights:2,rows:3})
      rear.door({id:name+'-yard',x:-u,width:.85,height:2.05,kind:'boarded',paint:green})
      rear.opening({id:name+'-sash',x:-k*2.14,y:4.48,width:1.24,height:1.24,kind:'sash',lights:2,rows:2})
      path([f.point(u,1.27),f.point(u,5)],1.13)
      wall(...f.point(k*f.w/2,-d-4),...f.point(k*f.w/2,4.4),.72,ash)
      wall(...f.point(.11*k,4.38),...f.point(u-.7*k,4.38),.69,ash)
      broadleaf(g,...f.point(k*2.92,-d-9.91),4.78+.4*k,true)
    }
    stack(f,0,5.06+r,-d/2,4,brick)
    wall(...f.point(0,1.2),...f.point(0,4.47),.72,ash)
  }
  for(const line of [[[-15491,-3794],[-15485,-3818],[-15458,-3810],[-15450,-3807]],
    [[-15475,-3799],[-15471,-3814]],[[-15464,-3795],[-15461,-3810]],[[-15456,-3791],[-15451,-3806]]])hedge(line,1.09)
}
export function puckLane(g){
  rockHouse(g)
  millCottages(g)
}

// WODC, Witney & Cogges, §1.6.12. Witney Wool Trail p.19, stop 26,
// looking west from the power station. Bartlett's 22 workers' houses,
// c.1865. Keep the larger end plot at Puck Lane separate. Slate cheeks,
// sashes, rear washhouses and colours reconstructed. The low garden
// wall returns around the exposed eastern corner on SP3509.
export function capeTerrace(g){
  const end=run(-15489.89,-3626.62,-15482.5,-3625.38)
  shell(end,6.92,5.52,2.52,ash,slate)
  door(end,-2.4,1.08,2.32,green)
  for(const y of [1.52,4.11])sash(end,.99,y,1.43,1.58)
  stack(end,-2.75,7.71,-3.46,2,ash)
  const f=run(-15482.5,-3625.38,-15392.04,-3610.23)
  const back=shell(f,6.67,5.39,2.6,ash,slate)
  const bay=f.w/22
  for(let i=0;i<22;i++){
    const x=bay*(i-10.5),k=i%2?-1:1,u=x+k*.96,v=x-k*.79
    door(f,u,.95,2.22,[green,'#5a4536','#414849','#394a50'][i%4])
    sash(f,v,1.47,1.21,1.49,2)
    sash(f,v,4.07,1.13,1.39,2)
    const attic=face(f,x,-.49)
    attic.box(0,6.13,-.91,1.48,1.56,1.84,slate)
    opening(attic,0,6.16,1.12,1.09,2,1,trim)
    pitch(face(attic,0,-.93,pi/2),0,6.88,0,2.17,1.67,.51,slate,ash)
    if(i%2===0)stack(f,x+bay/2,7.49,-3.34,4,brick)
    if(i%2===1)f.cyl(x+bay/2-.07,2.58,.17,.059,.059,5.61,'#353634',6)
    sash(back,-v,4.13,1.01,1.36,2)
    door(back,-u,.94,2.18,green)
    const wash=face(back,-v,3.22)
    wash.w=2.03
    shell(wash,3.22,2.52,.94,ash,slate)
    opening(wash,0,1.46,.81,.91,2,1)
    path([f.point(u,0),f.point(u,2.63)],1.09,gravel)
    // Intermittent shrubs behind the low walls in the Wool Trail
    // view. Sizes and which households tended a garden are inferred.
    if([1,5,6,10,15,17,18].includes(i)){
      const bed=face(f,v,1.08)
      for(const j of [-1,0,1])bed.ball(.42*j,.61,.08*j,.48,.64+.16*Math.sin(i+j),.45,'#5b7236')
      if(i===5||i===17)shrub(g,...f.point(v,1.13),2.07,{diameter:.051})
    }
    for(const j of sides)wall(...f.point(u+.61*j,1.94),...f.point(x+j*bay/2,1.94),.72,ash)
    if(k>0)wall(...f.point(x-bay/2,0),...f.point(x-bay/2,1.94),.8,ash)
  }
  wall(...f.point(f.w/2,0),...f.point(f.w/2,1.94),.74,ash)
  path([f.point(-f.w/2,-10.67),f.point(f.w/2,-10.67)],1.39,clay)
}
