import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {crossGable} from '../../architecture/gable.js'
import {facingDepth} from '../../core/facade.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {Color} from 'three'
import {hippedRange} from '../../architecture/hipped.js'
import {dormer} from '../../architecture/roofs/assembly.js'
import {retain} from '../../core/placement.js'
import {angle,world} from '../../survey/southRoads.js'
import {layFlag} from '../../survey/streetProfile.js'
import {tree} from '../../landscape/trees.js'
import {site} from '../../core/site.js'
import {run,face,pitch,stack,slate,brick,cream,iron,stone,pi,sides} from '../../architecture/range.js'
import {lion} from './lion.js'
import {parkEndSouth} from './parkEndSouth.js'
import {thomasStreet} from './thomasStreet.js'
import {church,churchyard} from './thomasChurch.js'
import {oldBuildings,hamelCottages,osneyLane} from './thomasHamel.js'
import {parish} from './thomasParish.js'
import {school} from './thomasSchool.js'

function woodbine(){
  oldBuildings()
  hamelCottages()
  osneyLane()
  school()
  cottages('osney-row',[-312,368],[-310.61,410.82],9,7.66,5.85,'#9d5842',{yards:true})
  cottages('woodbine-return',[-277.2,399],[-283.4,371.2],6,7.54,5.96,'#ac5940',{bays:true,yards:true})
  cottages('lane-row',[-311,433],[-269.69,423.7],9,7.64,6.12,'#8d4b38')
  // No.1 is the 1893 crèche, Nos.2–7 the short 1894 terrace.
  // Two lights under the hip on the return. Omit the modern low extension.
  const {front,right,rear}=hippedRange({id:'st-thomas/creche',period:1907,source:townPlan+
    ' Heritage Walks IV pp.24–25. Woodbine Place, Street View March 2026.',
    inferred:'Ground-floor arrangement and kitchen openings. Date of infill around the door unclear.',
    from:[-283.42,370.98],to:[-284.34,360.21],depth:8.91,eaves:6.46,storeys:2,
    wall:material('brick','#9b513b'),cornice:brick,roof:{type:'hipped',rise:3.25,cover:'#724e3e'}})
  for(const f of [front,right,rear])for(const k of sides){
    const x=k*f.w*.265
    f.opening({...cottageLight,id:'upper-'+k,x,y:4.93,width:1.27,height:1.73})
    f.opening({...cottageLight,id:'lower-'+k,x,y:1.73,width:1.82,height:1.92,lights:4})
    for(const y of [2.79,5.91])f.box(x,y,.044,y<3?2.03:1.48,.18,.133,'#d1a673')
  }
  front.door({id:'main',width:1.22,height:2.42,fanlight:'square',fanHeight:.43,paint:'#473932'})
  rear.door({id:'yard',width:1.06,height:2.1,kind:'boarded'})
  stack(front,-.91,9.48,-4.46,3,brick)
}

// Taunt POX0134018 (April 1906), looking west down the short arm to the
// church. The first-floor oriel hangs over the pavement, then the valley
// pipes divide tall, mostly blind brick panels. POX0103730 looks back at
// the ivy-covered gate lodge beside the arch, not at this eastern corner.
export function thomasFronts(){
  church()
  churchyard()
  parish()
  const s=run(-324.3,355.5,-355.42,357.24)
  const depth=11.17,eaves=6.64,rise=3.74,base=-1.22,width=s.w
  const wall=material('brick','#985039'),cover=material('slate',slate)
  const b=building(s,{id:'st-thomas/convent',period:1910,width,depth,eaves,base,wall,
    roof:{type:'cross-gabled',rise,cover},storeys:2,
    source:'OS 1898–1900 in 8 Hollybush Row heritage assessment p.7. Taunt POX0134018, 1906.',
    inferred:'Heights, far gables under foreshortening, colour and openings towards the cloister.'})
  s.box(facingDepth/2,(eaves+base)/2,-depth/2,width-facingDepth,eaves-base,depth-2*facingDepth,wall)
  s.block(0,-depth/2,width,depth)
  const front=b.elevation('front',s,{skin:true})
  const rear=b.elevation('rear',face(s,0,-depth,pi),{skin:true})
  const east=b.elevation('hollybush',face(s,-width/2,-depth/2,-pi/2),{skin:true,width:depth})
  const span=width/6,first=span/2-width/2
  const trim='#c3ac88',dark='#523d32'
  const plinth=perimeter([east,front],{closed:false})
  plinth.moulding({y:.21,colour:'#693e32',profile:[[0,-.27],[.095,-.27],[.095,.27],[0,.27]]})
  plinth.moulding({y:.52,colour:trim,profile:[[0,-.045],[.115,-.045],[.115,.02],[0,.055]]})
  for(let i=0;i<6;i++){
    const x=first+i*span
    const g=crossGable(front,'gable-'+i,{x,width:span,eaves,rise,depth,wall,cover,coping:dark})
    rear.gable(-x,eaves,-.095,.19,rise,span,wall,pi/2)
    g.opening({id:'attic',kind:'casement',x:0,y:eaves+.87,width:1.58,height:1.52,lights:2,rows:4})
    if(i===0){
      front.bay({id:'corner-oriel',x,width:2.72,frontWidth:1.61,projection:.64,base:3.25,top:5.89,
        y:4.67,height:1.74,lights:2,columns:2,rows:4,surround:trim,brackets:true})
      for(const k of sides)front.opening({id:'corner-'+k,kind:'sash',x:x+.64*k,y:1.8,width:.88,height:1.8,lights:2,rows:4})
    }else{
      for(const k of sides)front.opening({id:'hall-'+i+'-'+k,kind:'fixed',x:x+k*.72,y:3.47,
        width:1.05,height:2.47,lights:2,rows:6,trim:dark})
    }
    const valley=x-span/2+.09
    front.cyl(valley,eaves/2,.064,.049,.049,eaves,iron,8)
    front.cyl(valley,eaves-.19,.064,.16,.06,.36,iron,8)
    for(const y of [.94,3.13,5.36])front.cyl(valley,y,.064,.063,.063,.07,iron,8)
    for(const y of [1.68,4.81])rear.opening({id:'court-'+i+'-'+y,kind:'sash',x:-x,y,width:1.47,height:1.86,lights:3,rows:4})
  }
  for(const x of [-3.63,0,3.63]){
    if(!x)east.door({id:'entry',width:1.27,height:2.41,paint:dark,fanHeight:.43})
    else east.opening({id:'room-'+x,x,y:1.85,width:1.2,height:1.95,kind:'sash',lights:2})
    east.opening({id:'upper-'+x,x,y:4.72,width:1.19,height:1.74,kind:'sash',lights:2})
  }
  // The school boundary changes from solid stone to iron between capped
  // piers. Keep the entrance opposite the western gables unobstructed.
  for(const [a,z,A,Z,n] of [[-356,344.93,-343.8,344.48,2],[-341.1,344.34,-328.1,343.7,2]]){
    const f=run(a,z,A,Z),step=f.w/n,bars=retain(f,'school-iron')
    f.box(0,.14,0,f.w,1.6,.41,material('rubble','#ac9b80'))
    f.block(0,0,f.w,.41,false)
    for(const y of [.96,1.91])f.box(0,y,0,f.w,.09,y<1?.51:.09,y<1?trim:iron)
    for(let j=0;j<=n;j++){
      const x=j*step-f.w/2
      f.box(x,1,0,.55,2.47,.55,stone)
      f.box(x,2.26,0,.71,.17,.71,cream)
      f.box(x,2.39,0,.54,.1,.54,stone)
      if(j<n)for(let i=1;i<38;i++)bars.box(x+i*step/38,1.48,0,.035,1.04,.043,iron)
    }
  }
}

const townPlan='8 Hollybush Row heritage assessment p.7, OS 1898–1900, checked against OS 25-inch city inset.'
const roofSlate=material('slate',slate)
const cottageLight={kind:'sash',lights:3,rows:4,width:1.16,height:1.51}

function cottages(id,from,to,houses,depth,eaves,tint,{attics=false,yards=false,bays=false}={}){
  const s=run(...from,...to),rise=depth*(attics?.49:.34)
  const {building:row,front,rear,plots}=pairedTerrace(s,{
    id:'st-thomas/'+id,period:1910,width:s.w,depth,eaves,base:-1.15,storeys:2,wall:material('brick',tint),
    roof:{type:'pitched',rise,cover:roofSlate},houses,doorInset:.89,windowFraction:.185,
    source:townPlan,inferred:'Handing, lighting, attics and scullery heights. Later OS divisions continued along the Woodbine frontage.'
  })
  front.course({y:.14,height:.51,depth:.13,material:material('brick','#734433')})
  for(const f of [front,rear])f.box(0,eaves-.055,.096,s.w,.13,.19,iron)
  for(const {id,x,door:entry,window,party,index,hand,width} of plots){
    front.door({id:id+'-entry',x:entry,width:.91,height:2.06,fanlight:'square',fanHeight:.29,
      paint:hand>0?'#354637':'#563832'})
    if(bays)front.bay({id:id+'-bay',x:window,y:1.59,width:2.21,height:1.61,projection:.57,
      frontWidth:1.35,base:.09,top:2.66,lights:2,columns:2,rows:4,surround:'#c5a77d'})
    else front.opening({...cottageLight,id:id+'-parlour',x:window,y:1.51})
    front.opening({...cottageLight,id:id+'-room',x:window,y:eaves-1.38,height:1.35})
    for(const [u,y] of [[window,eaves-.61],[entry,2.57]])
      front.box(u,y,.022,1.41,.17,.112,'#c09b70')
    if(!bays)front.box(window,2.36,.022,1.41,.17,.112,'#c09b70')
    if(attics)dormer(s,{x,z:-.41,y:eaves+.41*2*rise/depth,pitch:2*rise/depth,opening:1.51,
      lift:1.42,lights:2,rise:.56,colour:new Color(tint)})
    if(party!==null||index===plots.length-1&&hand===1){
      const u=party??x+width/2-.82
      stack(s,u,eaves+rise,-depth/2,party===null?2:4,brick)
      front.cyl(party??x+width/2-.136,eaves/2,.152,.052,.052,eaves,iron,7)
    }
    rear.opening({...cottageLight,id:id+'-chamber',x:-window,y:eaves-1.49})
    rear.opening({...cottageLight,id:id+'-kitchen',x:-window,y:1.48,height:1.28})
    if(!yards){
      rear.door({id:id+'-back',x:-entry,width:.89,height:2.03,kind:'boarded'})
      continue
    }
    // Opposed pairs of rear wings leave the central strip open. The
    // Woodbine end is shorter to leave the crèche return in the clear.
    const length=index===0?2.03:3.14,u=-x-hand*(width/2-.96)
    const sc=face(rear,u,0)
    const wing=material('brick',tint),fall=length*.25
    const end=face(sc,0,length),flank=face(sc,hand*.955,length/2,hand*pi/2)
    const skin={base:-.51,top:2.55,skin:true,wall:wing}
    sc.box(-hand*facingDepth/2,1.02,(length-facingDepth)/2,1.91-facingDepth,3.06,length-facingDepth,wing)
    // The rising half of the prism meets the eaves at the outer wall.
    sc.gable(0,2.55,0,1.91,fall,length*2,wing)
    sc.block(0,length/2,1.91,length)
    sc.box(0,2.55+fall/2,length/2,1.94,.13,Math.hypot(length,fall)+.21,slate,0,0,Math.atan(.25))
    row.elevation(id+'-outshut',end,{...skin,width:1.91})
      .opening({...cottageLight,kind:'casement',id:'light',x:0,y:1.49,width:.94,height:1.13,lights:2,rows:3})
    row.elevation(id+'-flank',flank,{...skin,width:length})
      .door({id:'yard',width:.87,height:2.1,kind:'boarded',paint:'#494e44'})
    end.box(0,2.49,.06,1.92,.114,.142,iron)
    if(index>0){
      const edge=-x+width/2
      rear.box(edge,.57,2.88,.137,1.56,5.76,'#7b5544')
      rear.block(edge,2.88,.137,5.76,false)
    }
  }
}

// The Chequers still meets the old street line in 1910. The assessment
// dates its replacement inconsistently (pp.9,14), both after this view.
// Do not borrow the later tunnel in POX0105561 for the old public bar.
export function chequersRow(){
  woodbine()
  thomasStreet(cottages)
  const {front,rear,ends}=streetRange({id:'st-thomas/chequers',period:1910,
    source:townPlan+' Oxford 1911 census, St Thomas High Street 44, Chequers Inn.',
    inferred:'Bar joinery, sign, render, upper lights and heights.',
    from:[-317.49,343.31],to:[-309.17,342.44],depth:9.32,eaves:6.69,storeys:2,
    wall:material('render','#c7af8f'),roof:{rise:3.04,cover:roofSlate},gableEnds:[-1]})
  const paint='#294034',side=ends[-1]
  for(const f of [front,side]){
    for(const k of sides){
      const x=k*f.w*.291
      f.opening({id:'bar-'+k,kind:'fixed',x,y:1.73,width:f.w*.306,height:1.74,lights:4,rows:3,trim:paint})
      f.box(x,.51,.033,f.w*.304,.6,.124,paint)
      for(let i=-1;i<=1;i++)f.box(x+i*f.w*.097,.5,.101,f.w*.083,.44,.03,'#20322b')
    }
    f.door({id:'entry',width:1.17,height:2.17,kind:'glazed',fanlight:'square',fanHeight:.39,paint})
    for(const k of [-1,0,1])f.opening({...cottageLight,id:'chamber-'+k,x:k*f.w*.326,y:5.02,height:1.73})
  }
  const belt=perimeter([side,front],{closed:false})
  belt.moulding({y:3.18,colour:paint,profile:[[0,-.43],[.18,-.43],[.18,.31],[.25,.36],[.25,.43],[0,.46]]})
  front.sign('THE   CHEQUERS',0,3.16,.202,6.92,.61,paint,cream)
  side.opening({...cottageLight,id:'loft',x:0,y:7.49,width:.91,height:1.06})
  rear.door({id:'yard',x:1.74,width:1.11,height:2.18,kind:'boarded'})
  for(const k of sides)rear.opening({...cottageLight,id:'upper-'+k,x:k*1.86,y:5.02})
  stack(front,3.2,9.73,-4.66,3,brick)

  // The fine plan separates a pair of narrow plots and a covered cut,
  // then a second step at the back of the row before the bakehouse yard.
  cottages('west-pair',[-309.17,342.44],[-301.04,341.55],2,8.47,5.79,'#ae744e')
  const cut=run(-301.04,341.55,-299.46,341.37)
  cut.box(0,4.06,-4.235,cut.w,3.46,8.47,material('brick','#ae744e'))
  pitch(cut,0,5.79,-4.235,cut.w,8.47,2.88,slate,brick,[])
  for(const z of [-.08,-8.39])cut.box(0,2.41,z,cut.w+.36,.24,.23,'#674332')
  cottages('court',[-299.46,341.37],[-290.7,340.41],2,8.47,5.79,'#ae744e')
  cottages('east',[-290.7,340.41],[-269,338.64],5,7,6.12,'#ae8966',{attics:true})
  cottages('woodbine',[-285.06,351.72],[-314.44,354.9],6,8.51,6.46,brick,{yards:true})
}

export function thomas(s){
  for(const [x,z,height] of [[-367,336,12],[-423,365,14],[-391,377,10],[-375,362,11],[-412,331,9]])tree(s,x,z,height,1907)
  tree(s,-355.44,342.37,14,1907)
  thomasFronts()
  chequersRow()
  // The narrow flagged passages continue under the upper rooms.
  // Use the yard builder for grade and register their walking surfaces.
  for(const [lane,width] of [
    [[[-300.23,341.52],[-301.34,331.08],[-302.16,323.94],[-302.5,317.9]],1.47],
    [[[-358.47,357.12],[-358.65,369],[-357.74,382]],1.78],
    [[[-342.48,344.36],[-342.47,339.8],[-342.85,334.41],[-345.35,321.58]],1.61],
    [[[-342.53,343.05],[-346.43,343.24],[-346.55,340.59]],1.52],
    [[[-399.56,357.08],[-399.56,353.35]],1.71]]){
    for(let i=1;i<lane.length;i++){
      const [x,z]=lane[i-1],dx=lane[i][0]-x,dz=lane[i][1]-z
      const length=Math.hypot(dx,dz),n=Math.ceil(length/.87),yaw=-Math.atan2(dz,dx)
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,u=x+dx*t,v=z+dz*t
        s.box(u,.012,v,length/n-.011,.156,width,j%3?'#ac9d89':'#b7a993',yaw)
        layFlag(...world(u,v),yaw-angle,length/n-.011,width,0,lane)
      }
    }
  }
  lion(s)
  parkEndSouth()
  // Mature trees east of Cooper’s, Minn POX0106397 and POX0106420 (1914).
  for(const [a,b,h] of [[-349,264,14],[-347,271,13]])tree(s,a,b,h,1910)
  for(const [a,b,h] of [[-219,316,13],[-205,301,10],[-191,301,9],[-197,330,12],[-262,378,8],
    [-367,320,10],[-348,314,9],[-357,300,8],[-359,422,9],[-242,396,7]])tree(s,a,b,h,1897)
  for(const [x,z] of [[-145.23,354.31],[-170.04,358.16],[-195,363.8],[-222.42,346.36],[-248,340.51],[-282,341.46],
    [-310,353.4],[-344,346.8],[-320,389],[-263.11,411.86],[-271,426.8],[-218.62,398]]){
    const f=site(0,0,x,z)
    f.cyl(0,1.87,0,.065,.12,3.74,iron,7)
    f.cyl(0,.41,0,.15,.21,.82,iron)
    f.cyl(0,4.06,0,.34,.18,.65,{gas:'#ece1bf'},4)
    f.cyl(0,4.5,0,.06,.45,.28,iron,4)
    for(const a of sides)for(const b of sides)f.beam(a*.13,3.73,b*.13,a*.25,4.38,b*.25,.042,iron)
    f.ball(0,4.74,0,.077,.13,.077,iron)
    f.block(0,0,.25,.25,false)
  }
}
