import {building} from '../../architecture/building.js'
import {column} from '../../architecture/arcade.js'
import {facingDepth} from '../../core/facade.js'
import {crossGable,gableFace} from '../../architecture/gable.js'
import {hippedRange} from '../../architecture/hipped.js'
import {hoodMould} from '../../architecture/hood.js'
import {throughRange} from '../../architecture/passage.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {run,face,pi,sides,pitch,stack,trim,brick,slate,oak} from '../../architecture/range.js'
import {path,parcel,gravel} from '../../landscape/cover.js'

const rubble=material('rubble','#bdac8e'),stucco=material('render','#e2d8bf')
const ash=material('ashlar','#cdb997'),paint=material('paint','#eee8d9')
const tile='#877a67',green='#304e43'

function sash(f,id,x,y,width,height,lights=3){
  f.opening({id,x,y,width,height,kind:'sash',lights,rows:2,trim:paint})
  f.box(x,y+height/2+.083,.047,width+.39,.158,.163,'#85755f')
}

function casement(f,id,x,y,width,height,lights=3,rows=3){
  f.opening({id,x,y,width,height,kind:'casement',lights,rows,trim:paint})
}

function dormer(f,x,h){
  const d=face(f,x,-.78)
  d.box(0,h+.56,-1.11,1.68,1.36,1.91,rubble)
  pitch(face(d,0,-1.11,pi/2),0,h+1.24,0,2.34,1.68,.72,tile,stucco)
  const end=f.elevation('dormer-'+x,d,{width:1.68,base:h-.12,top:h+1.24,skin:true})
  casement(end,'attic',0,h+.59,1.41,1.08,2,2)
}

// No. 10 occupies the interval between Smith's Mill and the garden
// wall. No. 12–14 has one lintelled entry through the seven-bay range.
// Keep the front and rear openings on the OS yard line.
export function millNeighbours(){
  const {front:f,rear}=streetRange({id:'witney/bridge-street-10',period:1912,
    from:[-15187.23,-3739.02],to:[-15200.31,-3723.84],wall:stucco,
    depth:8.51,eaves:5.83,roof:{rise:2.79,cover:tile},
    source:'OS SP3510SE, NHLE 1053079, BLB 114712, POX0134009 (1905)',
    inferred:'Overlight pattern simplified. Rear lights and stack widths estimated.'})
  for(const x of [-8.32,-5.16,-1.32,2.73,7.17]){
    sash(f,'first-'+x,x,4.41,1.32,1.63,2)
    sash(rear,'yard-'+x,-x,4.27,1.16,1.47)
    if(x===-8.32||x===-1.32)continue
    sash(f,'ground-'+x,x,1.57,1.39,1.87,2)
    hoodMould(f,{x,spring:2.72,radius:1.04,thickness:.18})
    for(const k of sides){
      f.box(x+k*.791,1.58,.051,.15,2.06,.177,ash)
      f.box(x+k*.84,.57,.083,.26,.174,.228,ash)
    }
  }
  for(const x of [-5.16,2.73,7.17])dormer(f,x,5.83)
  f.door({id:'left-door',x:-8.32,width:1.12,height:2.11,fanlight:'square',fanHeight:.31,paint:green})
  f.door({id:'main-door',x:-1.32,width:1.39,height:2.07,paired:true,kind:'glazed',
    fanlight:'round',fanHeight:.69,paint:green})
  for(const k of sides){
    casement(f,'side-light-'+k,-1.32+k*1.07,1.57,.41,1.74,1,3)
    f.box(k*9.79,2.85,.062,.32,5.81,.175,stucco)
  }
  hoodMould(f,{x:-1.32,spring:2.94,radius:1.64,thickness:.23})
  for(const x of [-9.44,-.88,9.16])stack(f,x,8.38,-4.26,2,brick)

  const s=run(-15161.59,-3769.22,-15179.52,-3747.55),d=8.32,h=5.73
  const {ends:[street,yard]}=throughRange(s,{id:'witney/bridge-street-12-14',period:1912,
    wall:rubble,eaves:h,depth:d,roof:{rise:3.23,cover:tile},
    source:'OS SP3510SE, NHLE 1211878, BLB 115088',
    inferred:'Carriage doors shown open. Yard glazing, thresholds and stair position estimated.'},
    {id:'carriage',x:2.62,width:3.38,height:2.91,lintel:oak})
  pitch(s,0,h,-d/2,s.w,d,3.23,tile,rubble)
  for(const x of [-11.99,-8.37,-4.39,.02,3.58,7.69,11.76]){
    casement(street.upper,'upper-'+x,x,4.39,1.81,1.52)
    street.upper.box(x,5.26,.049,2.23,.162,.171,oak)
    casement(yard.upper,'yard-'+x,-x,4.39,1.43,1.47)
  }
  for(const x of [-8.37,0,7.69])dormer(street.upper,x,h)
  for(const k of sides){
    const flank=street.flanks[k],centre=k*(s.w-flank.w)/2
    for(const x of k<0?[-11.99,-8.37,-4.39]:[7.69,11.76]){
      casement(flank,'lower-'+x,x-centre,1.55,1.81,1.49)
      flank.box(x-centre,2.39,.063,2.1,.156,.189,oak)
    }
    const leaf=face(s,2.62+k*1.63,-1.04,k*pi/2)
    leaf.box(0,1.38,0,1.64,2.74,.098,oak)
    for(const y of [.41,2.29])leaf.box(0,y,.059,1.53,.072,.038,'#353333')
    leaf.obstacle(0,0,1.64,.098)
    stack(s,k*12.87,8.71,-4.16,2,brick)
  }
  street.flanks[1].door({id:'entry',x:5.61-(s.w-street.flanks[1].w)/2,width:1.02,height:2.17})
  street.flanks[-1].door({id:'left',x:-.53+(s.w-street.flanks[-1].w)/2,width:1.06,height:2.18})
  path([s.point(2.62,2),s.point(2.62,-d-1),[-15157,-3744],[-15121,-3708]],3.04)
}

// Staple Hall, No. 32. No trade lettering established for 1912.
// The two roofs run perpendicular to the street, with a valley between.
// POX0440508 and POX0440519 show the much plainer court elevations.
export function stapleHall(){
  const s=run(-15058.86,-3843.13,-15076.34,-3836.89)
  const d=8.46,h=5.83,w=s.w
  const model=building(s,{id:'witney/staple-hall',period:1912,width:w,depth:d,eaves:h,base:-1.42,
    wall:stucco,source:'OS SP3510SE, NHLE 1053077, BLB 116876, POX0440508 and POX0440519',
    inferred:'Roof pitch, valley position, porch profiles and rear wing glazing.'})
  s.box(0,(h-1.42)/2,-d/2,w,h+1.42,d-2*facingDepth,rubble)
  s.block(0,-d/2,w,d)
  const f=model.elevation('front',s,{skin:true})
  const rear=model.elevation('rear',face(s,0,-d,pi),{skin:true,wall:rubble})
  for(const k of sides){
    const x=k*w/4,rise=k<0?4.43:4.57
    const peak=crossGable(f,'peak-'+k,{x,width:w/2,eaves:h,rise,depth:d,wall:stucco,cover:tile})
    casement(peak,'attic',0,7.27,1.53,1.31,3,2)
    const end=face(rear,-x,0)
    gableFace(end,{width:w/2,base:h,eaves:h,rise,wall:rubble})
    const back=model.elevation('rear-gable-'+k,end,{width:w/2,base:h,top:h+rise,wall:rubble})
    casement(back,'loft',0,7.29,1.12,1.19,2,2)
    sash(rear,'yard-'+k,-x,4.31,1.24,1.74)
  }
  for(const x of [-6.35,-2.53,2.58,6.75]){
    sash(f,'upper-'+x,x,4.31,1.27,1.69)
    if(x<0)casement(f,'lower-'+x,x,1.54,2.49,1.77,4,4)
    if(x>3)sash(f,'lower-right',x,1.54,1.27,1.78)
  }
  f.course({y:2.99,z:.071,height:.13,depth:.198,material:ash})
  f.course({y:.13,z:.083,height:.56,depth:.21,material:rubble})
  f.door({id:'entrance',x:2.58,width:1.23,height:2.41,kind:'glazed',paint:green})
  const porch=face(f,2.58,0)
  for(const k of sides){
    const x=k*1.14
    column(porch,{x,z:1.04,top:2.83,radius:.157,shaft:trim,cap:trim})
    porch.beam(k*1.51,3.06,1.38,0,3.56,1.38,.147,trim)
    porch.box(k*1.13,1.42,.098,.32,2.86,.24,trim)
  }
  porch.box(0,2.94,.71,3.21,.23,1.51,trim)
  pitch(face(porch,0,.74,pi/2),0,3.05,0,1.62,3.12,.54,slate,ash,[])
  porch.box(0,.027,.86,3.39,.143,1.88,ash)
  for(const x of [-8.34,4.83])stack(f,x,9.86,-5.64,3,brick)

  // No. 30, between the former inn and the court. The two-tier
  // tripartite bay looks into the court above the street wall.
  const {front,right}=hippedRange({id:'witney/bridge-street-30',period:1912,
    source:'OS SP3510SE, NHLE 1211861, BLB 116877',
    inferred:'Earlier street door, yard bay depth and roof pitch.',
    from:[-15077.1,-3836.58],to:[-15084.23,-3833.56],depth:10.48,eaves:8.52,
    wall:rubble,roof:{rise:2.62,cover:tile}})
  for(const y of [4.28,7.08]){
    for(const x of [-1.88,1.88])sash(front,'front-'+x+'-'+y,x,y,1.27,1.77)
    sash(right,'side-'+y,-2.67,y,1.16,1.62)
  }
  front.door({id:'entrance',x:2.79,width:1.06,height:2.09,paint:green})
  for(const x of [-2.87,-1.43])sash(front,'lower-'+x,x,1.47,1.11,1.61)
  right.bay({id:'court-bay',x:3.48,width:3.28,projection:1.18,surround:ash,trim:paint,
    lights:3,columns:2,returnLights:1,tiers:[{y:1.67,height:1.76},{y:4.51,height:1.74}],
    base:-1.12,top:5.59,courses:[2.91,5.59]})
  right.block(3.48,.59,3.28,1.18)
  stack(front,-2.79,10.67,-5.12,3,brick)
  for(const [id,from,to,depth,eaves,rise] of [
    ['central',[-15067.51,-3828.11],[-15059.67,-3820.68],5.62,5.47,2.48],
    ['east',[-15057.47,-3834.03],[-15047.48,-3827.11],4.72,5.13,2.34]
  ]){
    const wing=streetRange({id:'witney/staple-hall-'+id,period:1912,from,to,depth,eaves,
      wall:rubble,roof:{rise,cover:tile},source:'OS SP3510SE, NHLE 1053077, POX0440508',
      inferred:'Range depths, loft lights and yard door positions.'})
    wing.front.door({id:'yard',width:1.26,height:2.08,kind:'boarded'})
    for(const k of sides){
      const x=k*wing.front.w*.31
      casement(wing.front,'ground-'+k,x,1.52,1.11,1.24,2,2)
      casement(wing.front,'loft-'+k,x,eaves-1.12,.84,.83,2,2)
      casement(wing.rear,'rear-'+k,x,eaves-1.21,.81,.77,2,2)
    }
  }
  parcel([[-15071,-3822],[-15055,-3833],[-15039,-3824],[-15056,-3809]],gravel)
  path([[-15055,-3843],[-15049,-3837],[-15041,-3830],[-15054,-3817]],2.24)
}
