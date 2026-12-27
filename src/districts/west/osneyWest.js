import {quadRange} from '../../architecture/masonry/quadRange.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {islandRow,islandGarden} from './osneyIslandRows.js'
import {Color} from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {brickHead,face,gradedSill,iron,run,slate,stack} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {facingDepth} from '../../core/facade.js'
import {placed} from '../../core/placement.js'

// Osney Town 1914. OS 25-inch, SP 501 060 and 501 061. Oxford City Council,
// Osney Town Conservation Area Appraisal pp 8–9 (building types), 15–19, figs 29–32,
// 39–40. Earth plan and both obliques at -827,420 and EA 1 m DSM–DTM:
// 9.7 m ridge over the four tall houses, 7–8 m to either side.
// The survey shows rear wings but not their storeys or garden finishes.
const brick='#a1593d',red='#8d4837',stock='#ba9162',cream='#e8d7b9',ash='#c9b596'

// No. 4. The previous return meets the front on the bend, but its
// back runs almost two metres inside a square return here. Follow
// that party line, preserving the open access on the south side.
// The hip at the narrowed end and rear window positions are inferred.
function westVilla(){
  const h=5.64,d=7.6
  const {s:g,plan,front,rear}=quadRange([[-828.6,364.4],[-828.9,372.8],[-821.305,373.071],[-821.081,366.82]],{
    id:'osney/west/villa',period:1914,source:'OS SP 501 061. Osney Town appraisal p 16, No. 4.',
    inferred:'Hip, end of party wall, colours and rear glazing.',eaves:h,storeys:2,wall:material('render',cream),
    roof:{type:'hipped',rise:2,cover:slate}})
  const [a,b,c,e]=plan.map(([x,z])=>[x,h+.05,z])
  const p=[-.991,h+2,-d/2],q=[2.421,h+2,-d/2]
  roofPlanes(g,{faces:[[a,b,q,p],[b,c,q],[c,e,p,q],[e,a,p]],colour:slate,thickness:.105})
  const sill=gradedSill(g,0,1.226,.172)
  front.door({id:'door',x:0,sill,width:1.05,height:2.11,paint:'#25433d',fanlight:'round',fanHeight:.52})
  front.box(0,sill-.182,.059,1.23,.36,.411,ash)
  front.opening({id:'stair',kind:'sash',x:0,y:4.26,width:.83,height:1.26,lights:2,rows:4})
  front.box(0,h-.058,.108,front.w,.124,.184,iron)
  for(const k of [-1,1]){
    const x=k*2.6
    front.aperture({x,width:2.24,base:-.32,top:2.86})
    front.bay({id:'parlour-'+k,x,width:2.24,projection:1.06,lights:2,columns:1,rows:4,base:-.32,
      top:2.86,y:1.57,height:1.52,surround:ash,trim:cream,courses:[2.674]})
    g.block(x,.53,2.24,1.06,false)
    front.opening({id:'chamber-'+k,kind:'sash',x,y:4.27,width:1.28,height:1.39,lights:3,rows:4})
    for(const y of [1.591,4.194])rear.opening({id:'back-'+k+y,kind:'sash',x:k*1.45,y,width:1.164,height:1.401,lights:2,rows:4})
    stack(face(g,k>0?2.438:-1.367,-d/2,Math.PI/2),0,h+1.63,0,3,brick)
  }
}

export function osneyWest({frontage,shell}){
  // Keep the side entry south of the villa and its detached garden range.
  const yard=frontage(-805.4,362.2,-804.2,372.8)
  shell(yard,10.66,4.7,2.91,1.14,brick)
  for(const x of [-3.1,0,3.1])yard.box(x,1.16,.07,2.53,2.38,.15,'#574638')

  // Detached ranges behind the rear lane, before West Court. Uses and
  // roof forms uncertain. Keep the open yard between them.
  for(const [x,z,w,d] of [[-868,498.6,7.7,6.2],[-868.8,516.8,9.1,8.6],[-849.2,497.7,3.9,7.7]]){
    const shed=frontage(x-w/2,z+.23,x+w/2,z-.23)
    shell(shed,w,d,3.13,1.49,red)
    shed.box(0,1.28,.05,2.6,2.66,.15,'#4e4438')
  }
  // Doyley Road postdates the southern strip of the mosaic. Appraisal
  // p 18 fig 39 and Earth -780,570. Omit the modern garden extensions.
  const pair=run(-782.1,566.5,-783.7,557.2),d=7.74
  const {front,rear}=streetRange({id:'osney/west/doyley-head',period:1914,
    source:'1908 Doyley Road. Osney Town appraisal fig 39. Earth -780,570.',
    inferred:'Rear lighting, fanlights and colours.',depth:d,storeys:2,eaves:5.66,
    wall:material('brick',brick),roof:{type:'pitched',rise:2.19,cover:slate}},pair)
  for(const k of [-1,1]){
    const x=k*.82,sill=gradedSill(pair,x,1.11,.17)
    front.door({id:'entry-'+k,x,sill,width:.954,height:2.051,paint:'#39342b',fanlight:'square',fanHeight:.31})
    pair.box(x,sill-.18,.047,1.11,.36,.46,ash)
    for(const y of [1.55,4.26]){
      for(const dx of [-.64,0,.64])
        front.opening({id:'light-'+k+y+dx,x:k*2.96+dx,y,width:.56,height:1.34,kind:'sash',lights:1,rows:2})
      pair.box(k*2.96,y+.82,.043,2.23,.17,.21,cream)
      rear.opening({id:'rear-'+k+y,x:-k*2.63,y,width:1.084,height:1.43,kind:'sash',lights:2,rows:2})
    }
    rear.door({id:'yard-'+k,x:-x,sill:.12,width:.891,height:2.018,paint:'#39342b',kind:'boarded'})
    stack(face(pair,k*4.26,-d/2,Math.PI/2),0,7.59,0,2,brick)
    pair.cyl(k*4.57,2.78,.115,.047,.047,5.62,iron,7)
  }
  for(const f of [front,rear])f.box(0,5.593,.121,pair.w,.119,.164,iron)
}

// No. 50, fig 30. The photograph looks across the south gable.
// Tiny headers make the date and the crosses legible from the pavement.
// Batch the faces as one relief so they survive on touch screens.
function headerField(f){
  const quad=mouldings(f)
  return (x,y,z,w,h,colour)=>{
    const a=x-w/2,b=x+w/2,l=y-h/2,t=y+h/2
    quad(colour,[a,l,z],[b,l,z],[b,t,z],[a,t,z])
  }
}
const headings=new Color('#e6cd94'),redBrick=new Color(red)
const courses=[[.86,.18],[2.53,.18],[2.95,.36],[4.65,.18],[5.31,.36]]
function checks(header,x,y,z,height){
  header(x,y,z,.17,height-.083,headings)
  if(height>.2)header(x,y,z+.002,.286,.08,headings)
}
function datedGable(g,width,depth){
  const end=face(g,-width/2,-depth/2,-Math.PI/2),header=headerField(end)
  const pale='#e0c58c'
  for(const [y,h] of courses){
    end.box(0,y,.011,depth,h,.037,material('brick',red))
    for(let i=-9;i<=9;i++)checks(header,i*.395,y,.034,h)
  }
  for(let i=-9;i<=9;i++){
    const x=i*.395
    header(x,1.87,.03,.16,.22,redBrick)
    header(x,1.87,.032,.28,.076,redBrick)
  }
  for(const k of [-1,1]){
    end.box(k*3.88,2.8,.055,.26,5.6,.15,red)
    end.box(k*1.61,7.19,-.26,.84,2.67,.76,red)
    end.box(k*1.61,7.79,.14,.52,1.31,.07,pale)
    end.box(k*1.61,8.56,-.26,1.02,.19,.93,red)
    for(const dx of [-.21,.21])end.cyl(k*1.61+dx,8.99,-.26,.14,.17,.72,pale,8)
  }
  end.box(0,6.29,.064,3.13,1.25,.13,red)
  // Pick out the date in light headers, following the paired stacks.
  const digits=[['010','010','010','010','010','010','010'],['010','101','101','010','101','101','010'],
    ['010','101','101','010','101','101','010'],['111','100','100','111','001','001','110']]
  digits.forEach((rows,i)=>rows.forEach((line,j)=>{
    for(let n=0;n<3;n++)if(line[n]==='1')header((i-1.5)*.71+(n-1)*.153,6.76-j*.158,.137,.151,.146,headings)
  }))
}

// The OS shows sculleries in pairs. Give the yard door the long face
// next to the kitchen and let the slate fall away from the house.
export function scullery(g,u,pitch,depth,entry,wing){
  const {length,width,height,wall,model,id}=wing
  const hand=Math.sign(entry-u),x=u+hand*(pitch-width)/2,z=-depth-length/2
  const brickwork=material('brick',wall),fall=.19*length
  const end=face(g,x,-depth-length,Math.PI)
  const side=face(g,x-hand*width/2,z,-hand*Math.PI/2)
  const cut=facingDepth
  g.block(x,z,width,length)
  g.box(x+hand*cut/2,height/2-.5,z+cut/2,width-cut,height+1,length-cut,brickwork)
  g.box(x,height+fall/2,z,width,.135,Math.hypot(length,fall)+.19,slate,0,0,-Math.atan(.19))
  // Bury the other half of the gable within the house.
  g.gable(x,height,-depth,width,fall,2*length,brickwork)
  g.box(x,height-.045,-depth-length-.063,width,.113,.135,iron)
  const elevation=(name,plane,w)=>model.elevation(id+'-'+name,plane,{width:w,wall:brickwork,base:-1,top:height,skin:true})
  const wash=elevation('wash',end,width)
  if(height>4)wash.opening({id:'room',x:0,y:height-1.08,width:.87,height:1.23,kind:'sash',lights:2,rows:2})
  wash.opening({id:'light',x:0,y:1.53,width:.84,height:.99,kind:'casement',lights:2,rows:2})
  const yard=elevation('yard',side,length)
  yard.door({id:'door',x:hand*(length/2-.79),width:.81,height:1.92,sill:.12,kind:'boarded',paint:'#47413a'})
  if(length>3)yard.opening({id:'light',x:-hand*(length/2-.85),y:1.45,width:.76,height:.98,kind:'sash',lights:2,rows:2})
}

const paint=['#2c393b','#624134','#36453a','#3f3534']
// Appraisal figs 29–32, 40. Google Street View, May 2026, West Street
// by Swan and Swan Street (-851.38,460.61). Use the surviving brick
// arches and timber divisions. Omit later paint over brick and render.
export function westTerraces(s){
  westVilla()
  const plots=[]
  function terrace(id,a,b,A,B,houses,depth,eaves,wall,boundary,wings,style){
    const X=(a+A)/2,Z=(b+B)/2,width=Math.hypot(A-a,B-b),rise=.302*depth
    const g=placed(s.level(X,Z),X,Z,Math.atan2(b-B,A-a),0)
    const swan=style==='swan',dated=style==='dated',stone=style==='stone',tall=style==='tall'
    const lights=swan||dated||style==='lane'?2:3,rows=lights===2?2:4
    const {building:model,front,rear,plots:units}=pairedTerrace(g,{
      id,period:1914,source:'OS 25-inch Osney inset SP 501 060. Osney Town Conservation Area Appraisal figs 29–32, 40. Street View May 2026.',
      inferred:'Scullery heights, rear joinery, door leaves and colours.',
      houses,width,depth,eaves,base:-1.1,storeys:tall?3:2,wall,
      roof:{rise,type:'pitched',cover:material('slate',slate)},doorInset:swan?.61:.73,windowFraction:.197
    })
    const [l,t,r,v]=boundary
    const edge=i=>[l+(r-l)*i/houses,t+(v-t)*i/houses]
    for(const z of [0,-depth])g.box(0,eaves-.056,z,width,.115,.19,iron)
    if(!tall)front.course({y:.08,height:.42,depth:.056,material:material('brick','#57463a')})
    if(dated){
      datedGable(g,width,depth)
      // Red panels and a line of contrasting headers turn the corner
      // from the dated gable at no. 50. Keep the courses clear of cuts.
      const course=material('brick',red)
      const header=headerField(front)
      for(const [y,h] of courses){
        front.course({y,height:h,depth:.035,material:course})
        for(let i=-24;i<=24;i++){
          const x=i*.395
          if(units.some(p=>(y<2.7&&Math.abs(x-p.door)<.69)||Math.abs(x-p.window)<.71))continue
          checks(header,x,y,.024,h)
        }
      }
      for(const {window} of units)for(const k of [-1,1]){
        for(const [y,h] of [[1.58,1.89],[4.41,1.79]])front.box(window+k*.635,y,.013,.19,h,.042,course)
      }
      for(let i=0;i<=houses;i++)front.box((i/houses-.5)*(width-.25),eaves/2,.016,.25,eaves,.061,course)
    }
    if(tall)front.box(0,eaves-.11,.053,width,.22,.22,cream)
    for(const {id:key,index:i,x,width:span,door,window,hand} of units){
      const sill=gradedSill(g,door,1.04,.143),top=2.49
      front.door({id:key+'-entry',x:door,width:.88,height:top-sill-.34,sill,paint:paint[i%4],trim:cream,fanlight:'square',fanHeight:.34})
      g.box(door,sill-.23,.075,1.055,.46,.38,ash)
      if(!tall&&!stone)brickHead(front,door,top+.066,.92,dated?'#dbbd82':'#a45739')
      const openings=[['room',1.57,1.49],['chamber',tall?4.21:eaves-1.21,1.36]]
      if(tall)openings.push(['attic',6.91,1.14])
      for(const [name,y,h] of openings){
        front.opening({id:key+'-'+name,kind:'sash',x:window,y,width:1.07,height:h,lights,rows,sill:material('ashlar',tall||stone?cream:'#46413e')})
        if(!stone&&!tall)brickHead(front,window,y+h/2+.015,1.07,dated?'#dbbd82':'#a45739')
        if(stone)front.box(window,y+h/2+.105,.021,1.34,.194,.078,'#bc9f70')
        rear.opening({id:key+'-'+name,kind:'sash',x:-window,y,width:.98,height:h-.15,lights:2,rows:2})
      }
      if(hand===1){
        const u=x-span/2+.13
        g.cyl(u,eaves/2,.09,.043,.053,eaves,iron,7)
      }
      if((hand===1&&(!dated||i!==0))||i===houses-1){
        const stack=i===0?x-span/2+.37:i===houses-1?x+span/2-.37:x-span/2
        g.box(stack,eaves+rise,-depth/2,.66,1.98,1.19,material('brick',red))
        for(const y of [.72,.93])g.box(stack,eaves+rise+y,-depth/2,.77,.117,1.29,brick)
        for(const k of [-1,1])g.cyl(stack,eaves+rise+1.25,-depth/2+k*.27,.12,.154,.54,brick,8)
      }
      const wing={length:wings[i],width:span*.49,height:2.47,wall:brick,id:key,model}
      scullery(g,x,span,depth,door,wing)
      // Keep the planted backs of the five rubble cottages. The other
      // rows take the hard yard to the ends of their paired sculleries.
      const plot=[g,x,span,depth,door,edge(i),edge(i+1),i===houses-1,wing.length]
      if(stone)plots.push(plot)
      else islandGarden(...plot)
    }
  }
  // Charles Bossom. Graham (1985, citing City Engineer’s Estates 50)
  // gives 1891, the appraisal
  // gives 1892. Four central door pairs, two-over-two sashes. Paired
  // rear projections and lane also on OCA3/1/Y35/20/8 (July 1941).
  // The lengths approximate the main projection, omitting the little
  // steps at the ends of each pair.
  terrace('osney/swan',-846.7,465,-879.4,467.8,8,7.08,5.24,material('brick','#a96447'),
    [-845.3,484.9,-878,486.7],[4.2,4.2,4.45,4.45,4.4,4.4,4.59,4.59],'swan')
  // Nos 13–16 rise a storey above the adjacent houses. Nos 19–23
  // retain the honey-coloured rubble and six-over-six sash pattern.
  terrace('osney/west/tall',-825.8,414.1,-824.1,432,4,8.12,8.02,material('render',cream),
    [-795,410,-793.6,428],[4.9,4.9,3.76,3.76],'tall')
  terrace('osney/west/stone',-823.4,439.4,-821.3,458.8,5,7.84,5.44,material('rubble','#bf9f6c'),
    [-792.6,436,-790.7,455],[3.25,3.25,4.48,4.48,3.81],'stone')
  terrace('osney/west/1885',-831.1,456.7,-832.9,437.2,4,8.03,5.62,material('brick','#cfad75'),
    [-871,458.6,-862,439.7],[4.67,4.67,4.51,4.51],'dated')
  terrace('osney/west/lane',-828.3,483.1,-830.2,464.2,4,7.34,5.33,material('brick','#a86946'),
    [-845,484.1,-846.7,465.5],[4.89,4.89,5.13,5.13],'lane')
  const rangePlots=(...args)=>{for(const plot of islandRow(...args))islandGarden(...plot)}
  // Three short tangents above the double front at no. 4.
  rangePlots('osney/west/bank-head',[-807.7,324.6],[-810.8,328.8],1,brick,5.42,4.4,null,[],
    scullery,{windows:2,dress:'stone'})
  rangePlots('osney/west/bend',[-812.1,331.1],[-820.5,343.7],3,ash,5.52,10.3,null,[],
    scullery,{band:'red',bars:2,first:-1,dress:'stone'})
  rangePlots('osney/west/villa-approach',[-822.4,347.7],[-828.5,363.8],3,cream,5.3,7.3,[-802,343,-800,362],[2.84,2.84,2.92],
    scullery,{render:true,dress:'stone',windows:[1,2]})
  rangePlots('osney/west/below-villa',[-829.2,376],[-825.8,414.1],8,brick,5.61,8.34,[-799,372,-795,410],[4.34,4.34,3.34,3.34,2.95,2.95,3.42,3.42],
    scullery,{windows:[3,4],dress:'stone',render:true})
  rangePlots('osney/west/brick-pair',[-824.1,432],[-823.4,439.4],2,brick,5.42,8.74,[-793.6,428,-792.6,436],[3.17,3.17],
    scullery,{band:true})
  rangePlots('osney/west/deep-pair',[-821.3,458.8],[-819.8,470.4],2,red,5.53,10.31,[-790.7,455,-789.4,467],[4.83,4.83],
    scullery,{dress:'arch',windows:2,bars:2})
  rangePlots('osney/west/south-red',[-819.8,470.4],[-817.5,489.7],5,brick,5.32,7.08,[-789.4,467,-787.7,486],[3.42,3.42,2.86,2.86,3.27],
    scullery,{dress:'stone',bars:2})
  rangePlots('osney/west/school-row',[-817.5,489.7],[-815,516.1],6,stock,5.47,7.54,[-787.7,486,-785.7,507],[3.74,3.74,4.27,4.27,3.17,3.17],
    scullery,{dress:'stone',bars:2,band:'red'})
  // On the outer bank keep the gaps before Swan Street and the rear lane.
  rangePlots('osney/west/bank-end',[-836.8,392.5],[-837.6,387.5],1,stock,5.27,5.91,null,[],
    scullery,{windows:2,bars:2})
  rangePlots('osney/west/bank-three',[-835.6,404],[-836.6,394],3,brick,5.51,8.14,null,[],
    scullery,{dress:'stone',bars:2})
  rangePlots('osney/west/bank-pairs',[-833,431.4],[-835.6,404],5,stock,5.59,8.51,[-860.1,433.9,-849.6,405.6],[4.49,4.49,3.34,4.17,4.17],
    scullery,{windows:'bank',dress:'arch',band:'red',bars:1})
  rangePlots('osney/west/lane-end',[-826.5,515.2],[-828,488.9],5,brick,5.54,7.42,[-849.8,516,-851,490.1],[2.93,3.48,3.48,4.15,4.15],
    scullery,{first:-1,bars:2,dress:'stone',windows:[2,3]})
  // 1908 Doyley Road. See appraisal p 18 fig 39.
  rangePlots('osney/west/doyley',[-764.7,564],[-779.2,567.9],3,red,5.61,7.47,[-761.1,580,-775.7,583],[3.5,3.5,3.16],
    scullery,{bars:1,windows:'bank',band:true,dress:'arch'})
  return plots
}
