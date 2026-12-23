import {building} from '../../architecture/building.js'
import {facingDepth} from '../../core/facade.js'
import {run,face,pi,sides,brick,slate,stone,oak,stack,pediment,pitch} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {hippedRange} from '../../architecture/hipped.js'
import {crossGable,gableFace} from '../../architecture/gable.js'
import {hoodMould} from '../../architecture/hood.js'
import {flatArch,brickPanel} from '../../architecture/masonry/brickwork.js'
import {material} from '../../architecture/materials.js'
import {lip,surround,roofLight} from './wallingfordJoinery.js'

// OS SU6089SE, metres from E460500 N189300, same stations as
// wallingfordSouth. Street View Aug 2025 for surviving upper work.
// Use the early C20 groups by 1914. Dates within the period uncertain.
const tile='#834f40',cream='#eee1c7',lime='#ded3be',grey='#877b6d',red='#a45238'
const green='#2e4841',dark='#353635',buff='#c7b28f'
const display={trade:'parcels',shelves:1,spacing:.79,style:'oak'}
const line=(x,z,X,Z)=>run(9500+x,17200+z,9500+X,17200+Z)
function plot(id,d,h,r,c,cover,source){
  return {id:'wallingford/south/'+id,period:1914,depth:d,eaves:h,roof:{rise:r,cover},
    wall:material(c===lime||c===cream?'render':'brick',c),
    source:'OS SU6089SE, Street View Aug 2025, '+source,
    inferred:'Heights, rear lights, shop trades and joinery, subdivisions and later altered ground floors'}
}
function sash(f,x,y,w,h,lights=2,rows=4){
  f.opening({id:'sash-'+x+'-'+y,kind:'sash',x,y,width:w,height:h,lights,rows})
}
function gauged(f,x,y,w,h,c,lights=2){
  sash(f,x,y,w,h,lights)
  flatArch(f,{width:w,positions:[{x,y:y+h/2}],field:c,brick:red,camber:.033})
  if(c===grey)for(const k of sides)brickPanel(f,{positions:[{x:x+k*(w/2+.089),y:y-h/2}],
    width:.176,rows:Math.floor(h/.076),pattern:['R','rR'],palette:{r:red}})
}
function dentils(f,y,w,c){
  lip(f,y,w,c)
  const n=Math.floor(w/.279)
  for(let i=0;i<n;i++)f.box(w*((i+.5)/n-.5),y-.048,.069,.128,.133,.176,c)
}
function caseDoor(f,x){
  f.door({id:'door-'+x,x,width:1.14,height:2.31,paint:'#343d49'})
  surround(f,x,.08,1.2,2.49,cream)
  for(const k of sides)f.box(x+k*.79,1.37,.086,.19,2.75,.25,cream)
  lip(f,2.66,1.86,cream,x)
  pediment(f,x,2.94,1.85,.52,cream)
}

// 9717,17225 and 9715,17235. SODC Appendix A p13 Nos 16b–17.
// The panelled house door interrupts the run of display cases.
function hartShops(){
  const a=line(221.16,15.4,219.78,27.75)
  const {front:f,rear}=streetRange(plot('hart-west',11.11,6.53,3.24,lime,tile,'App A p13'),a)
  for(const k of sides){
    f.shop({...display,id:'shop-'+k,x:k*a.w/4,width:a.w/2,tint:k<0?dark:green,entry:-k,lights:3})
    for(const x of [k*1.57,k*4.67]){
      sash(f,x,5.09,1.23,1.86,3)
      sash(rear,x,4.73,1.04,1.61)
    }
  }
  lip(f,6.33,a.w,dark)
  stack(a,5.41,9.46,-5.8,3,brick)
  const b=line(219.76,28.12,218.08,43.88)
  const {model,front:g,rear:r}=streetRange(plot('hart-middle',12.05,6.64,3.64,grey,tile,'9715,17235'),b)
  caseDoor(g,0)
  for(const k of sides){
    const w=b.w/2-1.18
    g.shop({...display,id:'shop-'+k,width:w,x:k*(1.18+w/2),entry:-k,tint:k<0?green:oak,lights:3})
    roofLight(model,g,k*4.26,6.64,1.53)
    stack(b,k*7.11,10.08,-6.27,2,brick)
  }
  for(const x of [-6,-3,0,3,6]){
    gauged(g,x,5.06,1.21,1.96,grey,3)
    sash(r,x,4.72,1.05,1.49)
  }
  dentils(g,6.4,g.w,cream)
}

// Chapels Society, Vale of the White Horse notes p4: Primitive
// Methodist church and manse built 1888. No post-1934 storefronts.
// 9712.55,17244.11 and 9710.56,17253.82 fix the two gables.
function methodists(){
  function end(id,s,d,h,r,c){
    const side=face(s,-s.w/2,-d/2,-pi/2)
    const o=plot(id,d,h,r,c,slate,'Chapels Society p4, SODC App A p13')
    const width=s.w,base=-1.42
    const model=building(s,{...o,width})
    s.block(0,-d/2,width,d)
    s.box(0,(h+base)/2,-(d+facingDepth)/2,width-2*facingDepth,h-base,d-facingDepth,o.wall)
    pitch(side,0,h,-width/2,d,width,r,slate,o.wall,[-1])
    gableFace(s,{width,base,eaves:h,rise:r,wall:o.wall})
    const g=model.elevation('front',s,{base,top:h+r})
    const front=model.elevation('side',side,{width:d,base,skin:true})
    model.elevation('south',face(s,width/2,-d/2,pi/2),{width:d,base,skin:true})
    for(const k of sides)g.beam(k*s.w/2,h+.083,.069,0,h+r+.11,.069,.183,c===grey?red:stone)
    for(let j=0;j<4;j++)sash(front,(j-1.5)*d/4,3.45,1.19,2.87,3)
    return g
  }
  const f=end('hart-south',line(217.31,45,216.45,51),17.23,6.09,2.42,grey)
  f.opening({id:'round',kind:'fan',x:0,y:5.61,width:1.55,height:2.46,lights:3,rows:4})
  hoodMould(f,{spring:6.065,radius:.86,rise:.86,thickness:.173,colour:red})
  lip(f,4.19,2.61,red)
  for(const k of sides){
    lip(f,5.93,1.04,red,k*1.59)
    gauged(f,k*1.86,1.83,1.04,1.83,grey)
    f.cyl(k*2.85,6.21,.021,.156,.156,.39,red,10)
  }
  caseDoor(f,0)
  const g=end('hart-south-yard',line(216,53.45,214.72,60.67),19.28,6.51,2.89,brick)
  g.opening({id:'tracery',kind:'tracery',pattern:'geometric',x:0,y:5.56,width:2.26,height:3.16,rise:1.34,lights:3,bars:0})
  hoodMould(g,{spring:5.8,radius:1.27,rise:1.48,pointed:true,drop:.17,colour:buff})
  g.door({id:'chapel',width:1.82,height:2.51,x:0,paired:true,paint:oak})
  surround(g,0,.1,1.88,2.67,buff,.72)
  for(const k of sides){
    lip(g,6.31,2.11,buff,k*2.55)
    g.box(k*3.43,3.04,.049,.311,6.86,.238,buff)
    g.opening({id:'lancet-'+k,x:k*2.26,y:1.98,width:.65,height:1.73,kind:'pointed',lights:1})
  }
}

// App A p13, 9709,17264. The canted bay stands behind the kerb
// on the narrow cross-hatched strip south of the chapel.
function villa(){
  const s=line(216.37,65.91,215.34,72.97)
  const {front:f}=hippedRange(plot('hart-last',12.7,6.56,2.72,brick,slate,'No.22, App A p13'),s)
  f.bay({id:'bay',x:-1.12,width:3.54,frontWidth:2.27,projection:.94,base:-.43,top:6.42,
    tiers:[{y:1.71,height:1.97},{y:4.95,height:2.1}],courses:[2.94,3.21,6.42],
    lights:1,columns:3,rows:4,aperture:1.54,returnAperture:.68,surround:brick})
  f.obstacle(-1.12,.45,3.49,.98)
  f.door({id:'entry',x:2.21,width:1.19,height:2.39,fanlight:'square',fanHeight:.41,paint:green})
  gauged(f,2.21,4.94,1.29,1.93,brick,3)
  lip(f,3.08,2.61,red,2.19)
  lip(f,6.31,s.w,green)
  for(const [x,w] of [[-1.18,4.74],[3.26,.54]]){
    s.box(x,.14,2.38,w,.56,.29,brick)
    s.obstacle(x,2.38,w,.29)
    for(let i=0;i<w/.146;i++)s.box(x-w/2+.075+i*.146,.94,2.38,.073,1.16,.073,dark)
    s.box(x,1.37,2.38,w,.061,.067,dark)
  }
}

// The curved brick infill in the 17225 panorama is later.
// Keep a plain separate tenement between the timber house and
// the grey brick range. The stone arch is closed by yard doors.
function westSide(){
  // The short return opposite Hart Street, before the Church Lane
  // opening. Pale infill at the north end seen from 9717,17225.
  const end=line(211.7,13.23,213.6,4)
  const {front:n,ends}=streetRange({...plot('square-head',8.97,5.32,3.07,cream,tile,'9717,17225, north return inferred'),gableEnds:[1]},end)
  n.door({id:'house',x:1.21,width:1.08,height:2.14,kind:'boarded',paint:green})
  for(const x of [-3.19,-.91,1.21,3.31]){
    sash(n,x,4.04,1.17,1.53,2)
    if(x!==1.21)sash(n,x,1.57,1.21,1.59,2)
  }
  for(const x of [-2.63,0,2.63])sash(ends[1],x,4.01,1.12,1.57,2)
  lip(n,5.09,end.w,dark)
  stack(end,3.94,8.15,-4.47,2,brick)
  const a=line(209.71,22.83,211.7,13.23)
  const {front:f}=streetRange(plot('square-timber',9.25,5.24,3.16,lime,tile,'9719,17215'),a)
  for(const x of [-4.73,-3.81,-1.36,-.59,.87,1.64,3.98,4.73])f.box(x,2.55,.028,.144,5.46,.109,dark)
  for(const y of [.41,2.94,4.37])f.course({y,height:.144,depth:.161,material:dark})
  f.door({id:'entry',width:1.09,height:2.08,x:.14,paint:green})
  pediment(f,.14,2.27,1.38,.59,cream)
  for(const k of sides){
    const x=k*2.68
    f.opening({id:'light-'+k,x,y:1.57,width:2.04,height:1.46,kind:'casement',lights:4,rows:3})
    f.opening({id:'upper-'+k,x,y:4.24,width:1.73,height:1.27,kind:'casement',lights:3,rows:3})
  }
  stack(a,-.89,8.16,-4.62,3,brick)
  const b=line(208.37,29.3,209.71,22.83)
  const {front:g}=streetRange(plot('square-link',11,6.39,2.71,brick,tile,'Period front inferred'),b)
  g.shop({...display,tint:oak,entry:1})
  for(const k of sides)gauged(g,k*1.49,4.97,1.18,1.73,brick,3)
  const p=line(205.49,43.23,208.37,29.3)
  const {front:m}=hippedRange(plot('square-north',9.8,7.11,2.44,grey,slate,'App A p13, 9715,17235 and 9713,17244'),p)
  dentils(m,6.88,p.w,buff)
  for(const x of [-4.69,0,4.69]){
    m.opening({id:'arched-'+x,x,y:5.01,width:1.46,height:2.31,kind:'fan',lights:2,rows:3})
    surround(m,x,3.855,1.46,5.435,buff,.73)
    m.box(x,3.74,.084,1.84,.167,.316,buff)
    lip(m,3.37,4.65,buff,x)
    if(x)for(const k of sides)sash(m,x+k*.89,1.81,1.06,1.93,2)
  }
  for(const x of [-6.75,-2.3,2.3,6.75])for(let j=0;j<17;j++)
    m.box(x,.21+j*.398,.04,j%2?.47:.64,.376,.17,buff)
  m.door({id:'yard',x:0,width:2.83,height:2.67,paint:oak,kind:'boarded',paired:true})
  surround(m,0,.04,2.91,2.73,buff,.45)
  for(const k of sides)stack(p,k*4.78,9.01,-5.53,3,brick)
}

// Pettit's display fronts. Only merchandise visible in the 17254 and
// 17264 photographs is lettered. Ground-floor divisions estimated.
function drapery(){
  for(const [id,s,d,titles] of [
    ['square-middle',line(201.2,72.3,203,64.2),15,['MILLINERY','OUTFITTERS']],
    ['square-draper',line(203,64.2,204.94,54.72),7.48,['FLOOR CLOTHS','CARPETS']],
    ['square-linen',line(204.94,54.72,206.53,46.95),7.48,['BOOTS','SHOES']]
  ]){
    const {front:f}=streetRange(plot(id,d,6.73,2.58,cream,slate,'9711,17254'),s)
    f.shop({...display,tint:green,entry:-1,trade:'cloth',lights:3,return:'splay'})
    for(const k of sides){
      const x=k*s.w*.304
      sash(f,x,5.04,1.29,1.91,k===1?2:3)
      surround(f,x,4.085,1.29,5.995,green)
      lip(f,6.12,1.69,green,x)
      f.sign(titles[(k+1)/2],0,5.14-k*.218,.021,2.76,.273,cream,green)
    }
    lip(f,6.54,s.w,green)
  }
  const s=line(197.6,81.6,199.3,72.65)
  const {front:g}=streetRange(plot('square-end',9,6.39,2.45,brick,tile,'Shop adjoining school, details inferred'),s)
  g.shop({...display,tint:oak,entry:0})
  for(const x of [-2.81,0,2.81])gauged(g,x,4.91,1.13,1.78,brick)
}

// 9705,17284 and 9703,17294 looking west. Two large pointed
// heads flank a smaller square light. Blank lower wall to the south.
function school(){
  const s=line(194.72,102,198.26,82)
  const {front:f}=streetRange(plot('square-island-east',8,5.75,3.52,brick,slate,'9705,17284 and 9703,17294'),s)
  for(const y of [.38,2.89])f.course({y,height:.146,depth:.201,material:y<1?buff:red})
  for(const x of [-6.41,.13,6.48]){
    const small=x===.13,w=small?2.69:4.13
    const g=crossGable(f,'gable-'+x,{x,z:.19,width:w,base:3.06,eaves:5.75,rise:small?1.45:2.29,
      depth:4.34,wall:material('brick',brick),cover:slate,coping:stone})
    if(small)g.opening({id:'pair',kind:'square',x:0,y:4.92,width:1.31,height:2.07,lights:2,bars:0})
    else{
      g.opening({id:'tracery',kind:'tracery',pattern:'geometric',x:0,y:5.17,width:2.29,height:3.14,rise:1.29,lights:3,bars:0})
      hoodMould(g,{spring:5.45,radius:1.26,rise:1.45,pointed:true,drop:.13,colour:buff})
    }
    g.box(0,3.49,.024,w-.31,.144,.263,buff)
  }
  f.door({id:'school',x:6.48,width:1.12,height:2.17,kind:'boarded',paint:green})
  hoodMould(f,{x:6.48,spring:2.26,radius:.66,rise:.67,pointed:true,drop:2.19,colour:buff})
}

export function wallingfordMary(){
  hartShops()
  methodists()
  villa()
  westSide()
  drapery()
  school()
  newStreet()
  coachmakers()
  southGate()
}

// SODC App A pp13–15. Lower shops, Green Tree and No.25.
// Recess the upper sashes within the unpainted grey brickwork.
function newStreet(){
  const a=line(212.97,75.38,211.34,85.51)
  const {front:f}=streetRange(plot('new-west',12.94,6.61,3,cream,tile,'9705,17284'),a)
  f.shop({...display,tint:oak,width:4.94,x:-2.61,entry:1})
  f.shop({...display,id:'next',tint:green,width:5.16,x:2.51,entry:-1})
  for(const x of [-3.76,-1.35]){
    sash(f,x,5.01,1.76,1.51,3)
    hoodMould(f,{x,spring:5.79,radius:.49,rise:.44,colour:buff})
  }
  sash(f,2.63,5.08,1.21,1.72,2)
  dentils(f,6.38,a.w,dark)
  const b=line(209.43,97.96,224.75,100.44)
  const {ends,front}=streetRange({...plot('new-return',10.1,6.32,2.97,lime,tile,'9703,17294'),gableEnds:[-1]},b)
  const g=ends[-1]
  g.shop({...display,tint:dark,entry:0,lights:3})
  for(const k of sides){
    sash(g,k*2.31,5.06,1.19,1.73)
    front.door({id:'door-'+k,x:k*3.13,width:1.05,height:2.31,paint:green})
    for(const u of [1.15,3.13,6.04])sash(front,k*u,4.82,1.12,1.46)
  }
  lip(g,6.1,10.1,dark)
  const s=line(207,117.36,205.76,125.77)
  const {front:p,left}=hippedRange(plot('square-east',8.74,5.91,2.42,lime,tile,'Green Tree, App A p15, 9699,17314'),s)
  p.door({id:'inn',x:.36,width:1.07,height:2.28,paint:oak})
  for(const k of sides){
    for(const y of [1.59,4.43])p.opening({id:'casement-'+k+'-'+y,x:k*2.19+.36,y,width:1.81,height:1.52,
      kind:'casement',lights:3,rows:3})
    sash(left,k*2.35,4.44,1.14,1.52,3)
  }
  p.sign('THE GREEN TREE',.36,3.13,.058,5.34,.414,lime,oak)
  stack(s,-3.2,8.13,-4.31,3,brick)
  const t=line(205.76,125.77,204.76,132.54)
  const {front:n}=streetRange(plot('mary-25',8.74,5.86,2.41,grey,tile,'No.25, App A p13'),t)
  n.course({y:1.18,height:3.81,depth:.057,material:cream})
  n.door({id:'house',x:0,width:1.06,height:2.21,paint:dark})
  for(const k of sides){
    sash(n,k*2.07,1.58,1.14,1.48)
    gauged(n,k*2.07,4.41,1.14,1.69,grey)
  }
  const {front:q}=streetRange(plot('mary-26',8.74,6.47,2.52,lime,tile,'9697,17326'),line(204.76,132.54,203.71,139.66))
  q.shop({...display,tint:green,entry:0})
  for(const k of sides)sash(q,k*1.81,5.02,1.22,1.82,3)
  lip(q,6.24,q.w,cream)
}

// Looking west from 9696,17346 and 9693,17366. The projecting
// gable lights of 40–41 sit directly above the upper sashes.
function coachmakers(){
  const a=line(187.7,150.5,190.4,137.73)
  const {front:f}=streetRange(plot('square-corner',5.02,6.56,2.21,brick,tile,'No.43, App A p14'),a)
  for(const k of sides){
    f.door({id:'door-'+k,x:k*2.11,width:1.04,height:2.28,paint:green})
    sash(f,k*4.59,1.57,2.34,1.82,4)
    for(const x of [1.72,4.61])gauged(f,k*x,4.93,1.26,1.89,brick,3)
  }
  brickPanel(f,{width:a.w-.06,rows:5,positions:[{x:0,y:2.74}],pattern:['Rb','bR'],palette:{r:red,b:grey}})
  lip(f,3.17,a.w,red)
  const b=line(182.94,170.48,185.63,159.8)
  const {front:g}=streetRange(plot('gate-west',7.12,6.34,3.26,grey,tile,'Nos 40–41, App A p14'),b)
  for(const k of sides){
    const x=k*2.16
    caseDoor(g,k*4.32)
    for(const y of [1.72,4.72]){
      sash(g,x,y,1.45,1.91)
      surround(g,x,y-.955,1.45,y+.955,buff)
      lip(g,y+1.08,1.96,cream,x)
      for(const t of sides)g.box(x+t*.862,y+.971,.127,.138,.291,.25,buff)
    }
    const attic=crossGable(g,'gable-'+k,{x,z:.206,width:2.39,base:6.01,eaves:7.94,rise:1.07,depth:3.78,
      wall:material('brick',grey),cover:tile,coping:buff})
    sash(attic,0,7.03,1.28,1.47)
    surround(attic,0,6.295,1.28,7.765,buff)
    for(const t of sides)g.box(x+t*1.124,7,-1.59,.134,1.92,3.49,material('brick',grey))
    stack(b,k*4.83,9.17,-3.56,2,brick)
  }
  const c=line(180.01,180.37,182.42,170.48)
  const {front:m}=streetRange(plot('mary-39',6.65,6.43,2.82,grey,tile,'No.39, App A p14'),c)
  m.shop({...display,tint:'#304151',entry:-1,spacing:.47,lights:5})
  for(const k of sides)gauged(m,k*2.38,4.98,1.36,1.79,grey)
  const d=line(176.86,189.4,178.9,180.7)
  const {front:n}=streetRange(plot('gate-west-end',9.82,6.41,2.83,grey,tile,'No.38, App A p14'),d)
  n.door({id:'entry',x:-3.44,width:1.06,height:2.28,paint:green})
  for(const x of [-1.18,2.21])for(const y of [1.66,4.73]){
    gauged(n,x,y,1.24,1.82,grey)
    n.box(x,y+1.04,.012,.141,.286,.067,cream)
  }
  n.course({y:.18,height:.69,depth:.111,material:cream})
  dentils(n,6.17,d.w,buff)
  stack(d,3.81,8.99,-4.91,3,brick)
}

// The last three-storey range, the hipped inn and the mill. The
// suspended modern timber stair on the converted mill is omitted.
function southGate(){
  const a=line(201.96,163.84,200.74,171.15)
  const {front:f}=streetRange(plot('gate-east',5.9,8.54,2.41,grey,slate,'9693,17366'),a)
  for(const k of sides){
    const x=k*1.63
    gauged(f,x,4.61,1.42,1.91,grey,4)
    sash(f,x,7.09,1.48,1.33,3)
    surround(f,x,6.43,1.48,7.755,cream)
    hoodMould(f,{x,spring:7.76,radius:.53,rise:.46,colour:red})
  }
  f.door({id:'house',x:2.44,width:1.08,height:2.36,paint:green,fanlight:'square',fanHeight:.39})
  f.bay({id:'parlour',x:-1.39,width:3.26,frontWidth:2.13,projection:.83,
    base:-.35,top:2.91,y:1.69,height:1.89,lights:2,columns:2,rows:4,surround:cream})
  f.obstacle(-1.39,.39,3.18,.91)
  const b=line(197.88,171.09,196.29,180.64)
  const {front:g}=streetRange(plot('mary-30',7.06,8.69,2.63,lime,tile,'No.30, App A p14'),b)
  g.door({id:'house',x:-.68,width:1.11,height:2.34,paint:dark})
  sash(g,-3.36,1.59,1.17,1.91)
  sash(g,2.41,1.58,2.57,1.73,4)
  for(const x of [-3.36,-.68,2.41]){
    sash(g,x,4.66,1.19,1.78)
    sash(g,x,7.46,1.07,1.18,2,2)
  }
  const p=line(196.29,180.64,194.35,192.2)
  const {front:m,right}=hippedRange(plot('partridge',7.06,6.07,2.82,lime,tile,'App A p14, Nos 31–32'),p)
  m.door({id:'bar',x:.71,width:1.04,height:2.24,paint:green})
  for(const x of [-4.19,-1.52,3.46]){
    sash(m,x,1.58,x<-3?2.37:1.69,1.54,3)
    m.opening({id:'upper-'+x,x,y:4.43,width:1.31,height:1.55,kind:'casement',lights:2,rows:3})
  }
  for(const y of [1.59,4.43])sash(right,0,y,1.45,1.61,3)
  dentils(m,5.87,p.w,cream)
  const s=line(191.47,200.76,187.58,222.68)
  const {front:v,rear}=hippedRange(plot('gate-corner',8.39,5.67,3.83,brick,tile,'Boughton’s corn mill, App A p15, 9685,17395'),s)
  v.door({id:'loading',x:0,width:1.97,height:2.41,kind:'boarded',paired:true,paint:oak})
  for(const x of [-8.79,-5.93,-3.08,3.08,5.93,8.79]){
    for(const y of [1.59,4.19]){
      v.opening({id:'mill-'+x+'-'+y,x,y,width:1.28,height:y<2?1.79:1.44,kind:'fan',lights:4,rows:3})
      hoodMould(v,{x,spring:y+(y<2?.255:.08),radius:.718,rise:.718,colour:red})
    }
    sash(rear,x,4.05,1.18,1.46,3)
  }
}
