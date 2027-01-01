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
import {pavedApron} from '../../survey/pavedApron.js'
import {thomasPassages} from '../../survey/thomasSurvey.js'
import {yardPlot,yardRow} from './thomasJoinery.js'
import {border,spearFence,flaggedPath} from '../../landscape/townGarden.js'
import {gasStandard} from '../../architecture/lampStandards.js'
import {dressHead,rainwater,doorstep,airBrick} from '../../architecture/terraceDetails.js'
import {partyStack} from './jerichoWharfYards.js'
import {leases,rowFront,valleyHead,barBack} from './thomasDetails.js'
import {tree} from '../../landscape/trees.js'
import {site} from '../../core/site.js'
import {run,face,gradedSill,pitch,stack,slate,brick,cream,iron,stone,pi,sides} from '../../architecture/range.js'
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
  cottages('osney-row',[-312,368],[-310.61,410.82],9,7.66,5.85,'#c3a577',{yards:true})
  cottages('woodbine-return',[-277.2,399],[-282.4,375.5],6,7.54,5.96,'#b87452',{yards:true})
  cottages('lane-row',[-311,433],[-269.69,423.7],9,7.64,6.12,'#8d4b38')
  // No.1 is the 1893 crèche, Nos.2–7 the short 1894 terrace.
  // Keep the blind interval between the two lights under the hip.
  // The return behind the later extension is only partially visible.
  const {front,right,rear}=hippedRange({id:'st-thomas/creche',period:1907,source:townPlan+
    ' Heritage Walks IV pp.24–25. Woodbine Place, Street View March 2026.',
    inferred:'Ground-floor arrangement and kitchen openings. Date of infill around the door unclear.',
    from:[-283.42,370.98],to:[-284.34,360.21],depth:8.91,eaves:6.46,storeys:2,
    wall:material('brick','#9b513b'),cornice:brick,roof:{type:'hipped',rise:3.25,cover:'#724e3e'}})
  for(const f of [front,rear])for(const k of sides){
    const x=k*f.w*.265
    f.opening({...cottageLight,id:'upper-'+k,x,y:4.93,width:1.27,height:1.73})
    if(f===rear||k===-1)f.opening({...cottageLight,id:'lower-'+k,x,y:1.73,width:1.82,height:1.92,lights:4})
    dressHead(f,x,5.795,1.27,{body:'#c68a5d',rise:.061})
    if(f===rear||k===-1)dressHead(f,x,2.69,1.82,{body:'#c68a5d',rise:.072})
  }
  const sill=gradedSill(front,2.87,1.043,.149)
  front.door({id:'main',x:2.87,width:1.043,height:2.21,sill,fanlight:'square',fanHeight:.348,paint:'#473932'})
  doorstep(front,2.87,sill,1.043,1,true)
  dressHead(front,2.87,sill+2.558,1.043,{body:'#c68a5d',rise:.072})
  right.opening({...cottageLight,id:'stair',x:2.14,y:3.18,width:.886,height:1.623,lights:2})
  dressHead(right,2.14,3.992,.886,{body:'#c68a5d'})
  rear.door({id:'yard',width:1.06,height:2.1,kind:'boarded'})
  partyStack(front,-.91,9.48,-4.46)
  rainwater(front,6.46,-front.w/2,front.w/2,[-front.w/2+.224])
  const gap=run(-282.4,375.5,-283.42,370.98)
  gap.box(0,.511,-.128,gap.w,1.802,.247,material('brick','#984f39'))
  gap.block(0,-.128,gap.w,.247,false)
  const n=Math.round(gap.w/.075)
  for(let i=0;i<n;i++){
    const x=(i+.5)*gap.w/n-gap.w/2
    gap.box(x,1.47,-.128,gap.w/n-.006,.152,.303,'#924733')
    gap.box(x,1.553,-.128,gap.w/n-.006,.022,.256,'#ab6044')
  }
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
  // POX0134018, short plate on the return beside a banded corner pipe.
  const corner=depth/2-.223
  east.sign('HOLLYBUSH ROW',corner-.944,3.027,.043,1.512,.211,'#decfb8','#312e29')
  valleyHead(east,corner,6.64)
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
        y:4.67,height:1.74,lights:2,columns:2,rows:4,surround:trim,brackets:true,courses:[3.36,3.597]})
      for(const k of sides)front.opening({id:'corner-'+k,kind:'sash',x:x+.64*k,y:1.8,width:.88,height:1.8,lights:2,rows:4})
    }else{
      for(const k of sides)front.opening({id:'hall-'+i+'-'+k,kind:'fixed',x:x+k*.72,y:3.47,
        width:1.05,height:2.47,lights:2,rows:6,trim:dark})
    }
    const valley=x-span/2+.09
    valleyHead(front,valley,eaves)
    valleyHead(rear,-valley,eaves)
    const arch={body:'#a65a42',key:'#c88963',rise:.093,ring:.222,n:11}
    dressHead(g,0,eaves+1.63,1.58,arch)
    for(const k of sides){
      const u=x+k*(i?.72:.64)
      dressHead(front,u,i?4.705:2.7,i?1.05:.88,arch)
      airBrick(front,u,.329,.101)
    }
    for(const y of [2.61,5.74])dressHead(rear,-x,y,1.47,arch)
    for(const y of [1.68,4.81])rear.opening({id:'court-'+i+'-'+y,kind:'sash',x:-x,y,width:1.47,height:1.86,lights:3,rows:4})
  }
  for(const x of [-3.63,0,3.63]){
    if(!x){
      const sill=gradedSill(east,x,1.27,.19)
      east.door({id:'entry',width:1.27,height:2.41,sill,paint:dark,fanHeight:.43})
      doorstep(east,x,sill,1.27,1,true)
    }
    else east.opening({id:'room-'+x,x,y:1.85,width:1.2,height:1.95,kind:'sash',lights:2})
    dressHead(east,x,5.59,1.19,{body:'#9c523e',rise:.07})
    if(x)dressHead(east,x,2.825,1.2,{body:'#9c523e',rise:.07})
    east.opening({id:'upper-'+x,x,y:4.72,width:1.19,height:1.74,kind:'sash',lights:2})
  }
  // The school boundary changes from solid stone to iron between capped
  // piers. Keep the entrance opposite the western gables unobstructed.
  for(const [a,z,A,Z,n] of [[-356,344.93,-343.8,344.48,2],[-341.1,344.34,-328.1,343.7,2]]){
    const f=run(a,z,A,Z),step=f.w/n
    f.box(0,.14,0,f.w,1.6,.41,material('rubble','#ac9b80'))
    f.block(0,0,f.w,.41,false)
    f.box(0,.96,0,f.w,.09,.51,trim)
    for(let j=0;j<=n;j++){
      const x=j*step-f.w/2
      f.box(x,1,0,.55,2.47,.55,stone)
      f.box(x,2.26,0,.71,.17,.71,cream)
      f.box(x,2.39,0,.54,.1,.54,stone)
      f.box(x,2.176,0,.635,.033,.635,trim)
      if(j===n)continue
      if(j===(a===-356?0:1))spearFence(f,x+step/2,0,step-.55,1.11,.994,iron)
      else{
        f.box(x+step/2,1.431,0,step,.971,.38,material('rubble','#ac9b80'))
        f.box(x+step/2,1.954,0,step,.116,.469,trim)
      }
    }
  }
}

const townPlan='8 Hollybush Row heritage assessment p.7, OS 1898–1900, checked against OS 25-inch city inset.'
const roofSlate=material('slate',slate)
const cottageLight={kind:'sash',lights:3,rows:4,width:1.16,height:1.51}

function cottages(id,from,to,houses,depth,eaves,tint,{attics=false,yards=false}={}){
  const s=run(...from,...to),rise=depth*(attics?.49:.34)
  const lease=leases[id],street=id
  const {building:row,front,rear,plots}=pairedTerrace(s,{
    id:'st-thomas/'+id,period:1910,width:s.w,depth,eaves,base:-1.15,storeys:2,wall:material('brick',tint),
    roof:{type:'pitched',rise,cover:roofSlate},houses,doorInset:lease?.768:.89,windowFraction:lease?.172:.185,
    frontDepth:lease?lease.recess+facingDepth:facingDepth,
    source:townPlan+' '+(lease?.source??''),inferred:'Handing, lighting, attics and scullery heights. Later OS divisions continued along the Woodbine frontage.'
  })
  front.course({y:.14,height:.51,depth:.13,material:material('brick','#734433')})
  // The pipe is between the paired doors. The chimney belongs to
  // the other party wall, behind the parlours (Woodbine Place).
  const outlets=plots.flatMap(p=>p.party===null?[]:[p.party])
  if(plots.length%2)outlets.push(s.w/2-.137)
  if(street==='osney-row')for(const p of plots)
    if(p.hand===-1&&p.index<houses-1)outlets.push(p.x+p.width/2)
  rainwater(front,eaves,-s.w/2,s.w/2,outlets)
  // The crèche abuts the first two houses. Keep a blind party wall
  // there instead of burying their outshuts and windows inside No. 1.
  const abuts=p=>street==='woodbine'&&p.index<2
  const courts=plots.filter(p=>!abuts(p)).reverse()
  rainwater(rear,eaves,-s.w/2,s.w/2,courts.filter(p=>p.hand===1).map(p=>-p.x))
  for(const plot of plots){
    const {id,x,door:entry,window,party,index,hand,width}=plot
    rowFront(front,street,plot,eaves)
    if(attics)dormer(s,{x,z:-.41,y:eaves+.41*2*rise/depth,pitch:2*rise/depth,opening:1.51,
      lift:1.42,lights:2,rise:.56,colour:new Color(tint)})
    if(lease){
      if(!index)partyStack(s,-s.w/2+.42,eaves+rise,-depth/2,false)
      if(hand<0)partyStack(s,x+width/2-(index===houses-1?.42:0),eaves+rise,-depth/2,index<houses-1)
    }else if(party!==null||index===plots.length-1&&hand===1){
      partyStack(s,party??x+width/2-.82,eaves+rise,-depth/2,party!==null)
    }
    if(abuts(plot))continue
    rear.opening({...cottageLight,id:id+'-chamber',x:-window,y:eaves-1.49})
    rear.opening({...cottageLight,id:id+'-kitchen',x:-window,y:1.48,height:1.28})
    if(!yards){
      const sill=gradedSill(rear,-entry,.89,.096)
      rear.door({id:id+'-back',x:-entry,width:.89,height:2.03,sill,kind:'boarded'})
      doorstep(rear,-entry,sill,.89,hand)
      continue
    }
    // Opposed pairs of rear wings leave the central strip open.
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
    rainwater(end,2.57,-.955,.955,[-.791*hand])
  }
  if(yards){
    const depth=x=>street==='woodbine'?4.08+.079*(x+s.w/2):5.908
    const ends=courts.map(p=>-p.x-p.width/2)
    ends.push(-courts.at(-1).x+courts.at(-1).width/2)
    const returnBeds=['low','pear','frame','low','pear','frame']
    const gates=courts.map(({x,hand,width,index})=>{
      const u=-x+hand*(width/2-2.513)
      if(street!=='osney-row'){
        const v=u-hand*1.553,d=depth(v)-3.835
        if(d>.78)yardPlot(rear,v,3.42+d/2,1.467,d,
          (street==='woodbine'?'low':returnBeds[index]))
      }
      flaggedPath(rear,u,.021,depth(u)+.09,1.009,.072,.036)
      return [u,hand]
    })
    yardRow(rear,ends.map(x=>[x,x,depth(x)]),gates)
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
      barBack(f,x,f.w*.306,paint)
    }
    const sill=gradedSill(f,0,1.17,.163)
    doorstep(f,0,sill,1.17,1,true)
    f.door({id:'entry',sill,width:1.17,height:2.17,kind:'glazed',fanlight:'square',fanHeight:.39,paint})
    for(const k of [-1,0,1]){
      const x=k*f.w*.326
      f.opening({...cottageLight,id:'chamber-'+k,x,y:5.02,height:1.73})
      dressHead(f,x,5.885,1.16,{body:'#c1a986',key:cream})
    }
  }
  rainwater(front,6.69,-front.w/2,front.w/2,[front.w/2-.16])
  rainwater(rear,6.69,-rear.w/2,rear.w/2,[-rear.w/2+.16])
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
  // The OS plot backs leave a narrow yard behind each scullery,
  // then a common unbuilt strip. Infer individual kitchen beds and
  // keep the strips between paired wings open to the yard doors.
  const osney=run(-312,368,-310.61,410.82),back=face(osney,0,-7.66,pi)
  const plots=['box','canes',null,'fruit',null,'box','canes',null,'box']
  for(const [i,plant] of plots.entries()){
    const x=(4-i)*osney.w/9,hand=i%2?-1:1
    border(s,back,x-hand*1.207,4.526,1.91,2.115,plant,hand)
  }
  const garden=run(-282.4,375.5,-283.42,370.98)
  border(s,garden,0,-2.37,3.47,2.91,'fruit')
  border(s,garden,0,-5.59,3.47,1.29,'box')
  // The narrow flagged passages continue under the upper rooms.
  for(const [lane,width] of thomasPassages){
    for(let i=1;i<lane.length;i++){
      const p=run(...lane[i-1],...lane[i])
      pavedApron(p,-p.w/2,-width/2,p.w,width,Math.max(1,Math.round(p.w/.82)),2,.083)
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
    gasStandard(f,{y:4.06,h:.65,r:.34})
    f.block(0,0,.371,.371,false)
  }
}
