import {building} from '../../architecture/building.js'
import {column} from '../../architecture/arcade.js'
import {facingDepth} from '../../core/facade.js'
import {crossGable,gableFace} from '../../architecture/gable.js'
import {hippedRange} from '../../architecture/hipped.js'
import {hoodMould} from '../../architecture/hood.js'
import {throughRange} from '../../architecture/passage.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {run,face,pi,sides,pitch,stack,trim,brick,slate,oak,iron,gradedSill} from '../../architecture/range.js'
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
  const d=face(f,x,-.51)
  h+=.43
  d.box(0,h+.56,-1.34,1.68,1.36,2.36,rubble)
  pitch(face(d,0,-1.21,pi/2),0,h+1.24,0,2.49,1.68,.72,tile,stucco)
  const end=f.elevation('dormer-'+x,d,{width:1.68,base:h-.12,top:h+1.24,skin:true})
  casement(end,'attic',0,h+.59,1.41,1.08,2,2)
}

// No. 10 occupies the interval between Smith's Mill and the garden
// wall. No. 12–14 has one lintelled entry through the seven-bay range.
// Keep the front and rear openings on the OS yard line.
export function millNeighbours(){
  const {front:f,rear}=streetRange({id:'witney/bridge-street-10',period:1905,
    from:[-15187.23,-3739.02],to:[-15200.31,-3723.84],wall:stucco,
    depth:8.51,eaves:5.83,roof:{rise:2.79,cover:tile},
    source:'OS SP3510SE, NHLE 1053079, BLB 114712, POX0134009 (1905)',
    inferred:'Overlight leading, rear lights, stack widths and position of the rear wing estimated.'})
  // The recesses of the entry are all under a single straight
  // cornice. The fan sits between the flanking lights. The ears
  // of the sash architraves are at the foot of the jambs.
  for(const x of [-8.07,-4.08,0,4.08,8.07]){
    for(const y of [1.57,4.41]){
      if(y<2&&(x===-8.07||!x))continue
      const w=y<2?1.39:1.32,h=y<2?1.87:1.63
      sash(f,(y<2?'ground-':'first-')+x,x,y,w,h,2)
      hoodMould(f,{x,spring:y+h/2+.064,radius:w/2+.072,drop:h+.083,thickness:.148,colour:trim})
      for(const k of sides)f.box(x+k*(w/2+.139),y-h/2+.071,.079,.297,.187,.19,trim)
    }
    if(x!==-8.07)sash(rear,'yard-'+x,-x,4.27,1.16,1.47)
  }
  for(const x of [-6.47,0,6.47])dormer(f,x,5.83)
  f.door({id:'left-door',x:-8.07,width:1.12,height:2.11,sill:gradedSill(f,-8.07,1.12,.131),
    fanlight:'square',fanHeight:.31,paint:green})
  const sill=gradedSill(f,0,1.39,.149)
  f.door({id:'main-door',width:1.39,height:2.07,sill,kind:'glazed',fanlight:'festoon',fanHeight:.69,paint:green})
  f.box(0,sill-.33,.074,3.39,.642,.47,ash)
  for(const k of sides){
    casement(f,'side-light-'+k,k*1.114,1.54,.473,1.59,1,3)
    f.opening({id:'side-head-'+k,x:k*1.114,y:sill+2.518,width:.473,height:.479,kind:'fixed',lights:2,rows:1,trim:paint})
    for(const x of [.796,1.466,9.69]){
      const h=x>2?5.59:2.99
      f.box(k*x,h/2,.067,.159,h,.178,trim)
      for(const u of [-.045,0,.045])f.box(k*x+u,h/2,.162,.017,h-.283,.018,{ornament:'#b0a38b'})
      for(const y of [.164,h-.132])f.box(k*x,y,.078,.233,.215,.226,ash)
    }
  }
  f.box(0,3.031,.16,3.24,.174,.41,trim)
  f.box(0,3.164,.183,3.39,.091,.52,ash)
  for(const x of [-9.44,-.88,9.16])stack(f,x,8.38,-4.26,2,brick)
  f.box(-9.44,8.15,-4.26,1.22,1.65,.93,rubble)
  rear.door({id:'service',x:-1.79,width:1.09,height:2.12,paint:green})
  casement(rear,'kitchen',2.23,1.51,1.43,1.32,2,2)
  const wing=streetRange({id:'witney/bridge-street-10-wing',period:1905,
    source:'OS SP3510SE, NHLE 1053079',inferred:'Court side, hearth and service openings.',
    from:[-15179.85,-3732.51],to:[-15165.56,-3716.68],depth:5.45,eaves:5.13,
    roof:{rise:2.47,cover:tile},wall:rubble,gableEnds:[1]})
  for(const x of [-7.28,-1.48,2.23,8.09]){
    casement(wing.front,'room-'+x,x,3.87,1.42,1.32,2,3)
    if(x>0)casement(wing.front,'kitchen-'+x,x,1.52,1.52,1.42)
  }
  wing.front.door({id:'service',x:-1.48,width:1.13,height:2.08,kind:'boarded',paint:oak,
    sill:gradedSill(wing.front,-1.48,1.13,.13)})
  casement(wing.ends[1],'loft',0,4.33,1.03,1.29,2,3)
  stack(wing.front,-3.34,7.29,-2.72,3,brick)
  const s=run(-15161.59,-3769.22,-15179.52,-3747.55),d=8.32,h=5.73
  const {ends:[street,yard]}=throughRange(s,{id:'witney/bridge-street-12-14',period:1905,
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
  for(const z of [-.59,-2.17,-3.81,-5.59,-7.21])s.box(2.62,2.839,z,3.38,.147,.178,oak)
  path([s.point(2.62,2),s.point(2.62,-d-1),[-15157,-3744],[-15133.83,-3723.57],[-15121,-3708]],3.04)
}

// Staple Hall, No. 32. No trade lettering established for 1905.
// The two roofs run perpendicular to the street, with a valley between.
// POX0440508 and POX0440519 show the much plainer court elevations.
export function stapleHall(){
  const s=run(-15058.86,-3843.13,-15076.34,-3836.89)
  const d=8.46,h=5.83,w=s.w
  const model=building(s,{id:'witney/staple-hall',period:1905,width:w,depth:d,eaves:h,base:-1.42,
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
    // Heavy C18 timber bars behind the front range.
    if(k>0){
      rear.box(-x,4.31,-.069,1.19,.071,.084,paint)
      for(const u of sides)rear.box(-x+.202*u,4.31,-.069,.052,1.65,.081,paint)
    }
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
  for(const k of sides){
    porch.box(k*1.13,2.84,1.06,.55,.097,.56,ash)
    porch.beam(k*1.57,3.144,1.473,0,3.669,1.473,.079,trim)
    porch.box(k*1.27,3.038,1.363,.68,.127,.394,ash)
    porch.box(k*1.536,2.97,.71,.141,.181,1.477,ash)
  }
  porch.box(0,2.94,.71,3.21,.23,1.51,trim)
  pitch(face(porch,0,.74,pi/2),0,3.05,0,1.62,3.12,.54,slate,ash,[])
  porch.box(0,.027,.86,3.39,.143,1.88,ash)
  // Left breast rises through the slope to the short brick shaft.
  f.box(-8.34,7.99,-5.64,1.61,3.48,1.07,rubble)
  f.box(-8.34,9.73,-5.64,1.71,.18,1.18,ash)
  for(const x of [-8.34,4.83])stack(f,x,9.86,-5.64,3,brick)

  // No. 30, between the former inn and the court. The two-tier
  // tripartite bay looks into the court above the street wall.
  const {front,right,rear:houseBack}=hippedRange({id:'witney/bridge-street-30',period:1905,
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
  for(const x of [-1.97,1.62])sash(houseBack,'attic-'+x,x,6.96,1.13,1.44,2)
  sash(houseBack,'upper',-2.21,4.52,1.11,1.58)
  houseBack.door({id:'kitchen',x:-2.12,width:1.13,height:2.21,kind:'boarded',paint:oak,
    sill:gradedSill(houseBack,-2.12,1.13,.141)})
  stack(front,-2.79,10.67,-5.12,3,brick)
  // Short return behind No.30 and the end of Staple Hall. The OS
  // shows a covered strip facing the enclosed yard. Allow daylight
  // under the roof and keep a way round both end posts.
  const lean=streetRange({id:'witney/bridge-street-30-store',period:1905,
    from:[-15075,-3819.93],to:[-15067.51,-3823.14],depth:5.14,eaves:3.41,
    wall:rubble,roof:{rise:1.83,cover:tile},gableEnds:[-1],
    source:'OS SP3510SE, rear of 30 and Staple Hall',
    inferred:'Division, roof pitch, use of the covered strip and proportions of openings.'})
  const l=lean.front
  l.door({id:'service',x:1.71,width:2.36,height:2.31,sill:gradedSill(l,1.71,2.36,.12),kind:'boarded',paired:true,paint:oak})
  casement(l,'store',-1.68,1.51,1.58,1.43,3,2)
  casement(lean.ends[-1],'end',.49,1.62,1.12,1.26,2,3)
  l.box(0,2.747,.86,l.w+.18,.114,2.08,slate,0,0,.363)
  l.box(0,2.342,1.621,l.w,.188,.158,oak)
  for(const x of [-3.87,.09,3.87]){
    l.box(x,1.16,1.62,.157,2.42,.157,oak)
    l.box(x,.049,1.62,.283,.574,.286,ash)
    l.beam(x,1.914,1.62,x,2.313,.963,.114,oak)
    l.obstacle(x,1.62,.283,.286)
  }
  for(const [id,from,to,depth,eaves,rise] of [
    ['central',[-15067.34,-3828.45],[-15059.67,-3820.68],5.62,5.47,2.48],
    ['east',[-15058.44,-3834.58],[-15047.48,-3827.11],4.72,5.13,2.34]
  ]){
    const wing=streetRange({id:'witney/staple-hall-'+id,period:1905,from,to,depth,eaves,
      wall:rubble,roof:{rise,cover:tile},source:'OS SP3510SE, NHLE 1053077, POX0440508 and POX0440519 (1860s)',
      inferred:'Assignment of the outbuilding with shutters to this court, survival in 1905 and joinery.'})
    // Early's two album prints show shuttered loft vents tight to
    // eaves on one wing, then an unpierced gable above the yard.
    const g=wing.front
    if(id==='central'){
      for(const x of [-3.41,.29,3.32]){
        g.opening({id:'vent-'+x,x,y:eaves-.589,width:1.14,height:.89,kind:'fixed',lights:1,rows:1,trim:oak})
        for(let i=0;i<5;i++)g.box(x,eaves-.884+i*.158,.041,1.05,.131,.158,oak,0,0,.47)
      }
      g.door({id:'yard',x:2.62,width:1.26,height:2.08,sill:gradedSill(g,2.62,1.26,.111),kind:'boarded'})
      casement(g,'work',-1.41,1.39,1.33,1.32,2,3)
      for(const x of [-2.26,2.27])casement(wing.rear,'rear-'+x,x,4.23,1.23,1.24,2,2)
    }else{
      g.door({id:'yard',x:-2.53,width:1.09,height:2.24,sill:gradedSill(g,-2.53,1.09,.111),kind:'boarded'})
      casement(g,'ground',.52,1.61,1.27,1.48,2,3)
      casement(g,'loft',-.74,4.36,1.68,1.02,3,2)
      sash(g,'stair',3.91,2.69,1.08,2.06,2)
      casement(wing.rear,'rear',2.66,3.98,1.09,1.06,2,2)
      stack(g,-2.02,7.29,-2.36,2,brick)
    }
    g.cyl(g.w/2-.187,2.41,.149,.064,.064,5.36,iron,7)
  }
  parcel([[-15071,-3822],[-15055,-3833],[-15039,-3824],[-15056,-3809]],gravel)
  path([[-15055,-3843],[-15049,-3837],[-15041,-3830],[-15054,-3817]],2.24)
}
