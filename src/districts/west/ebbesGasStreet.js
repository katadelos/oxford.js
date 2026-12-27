import {Color} from 'three'
import {building} from '../../architecture/building.js'
import {facingDepth} from '../../core/facade.js'
import {gableFace} from '../../architecture/gable.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {goods} from '../../architecture/shopStock.js'
import {material} from '../../architecture/materials.js'
import {bondRun} from '../../architecture/masonry/brickwork.js'
import {mouldings} from '../../architecture/nearby.js'
import {placed} from '../../core/placement.js'
import {face,groundLevel,gradedSill,pitch,slate,stone,iron,oak,pi,sides,trim,brickHead} from '../../architecture/range.js'

// OS Oxfordshire XXXIX.3, revised 1898. Kelly's Oxfordshire 1911
// pp.228–229, 232, 236 gives the street order, trades and corners.
// Keep the older work of 1907. Later photographs supply the surviving
// structure, not the hoardings, boarded lights or clearance gaps.
const source='OS Oxfordshire XXXIX.3 (1898), Kelly’s Oxfordshire 1911 pp.228–229, 232, 236'
const blackfriars='POX0100925, POX0100940, POX0100994 and POX0036902'
const red=material('brick','#98563e'),brown=material('brick','#804837')
const stock=material('brick','#ad885e'),lime=material('render','#c6b89c')
const paint=material('paint','#d5c8a7'),pot='#9e5035'
const green='#34493d',oxblood='#5b352e',blue='#354148'

function group(s,x,z,X,Z){
  const a=(x+X)/2,b=(z+Z)/2
  const f=placed(s.level(a,b),a,b,Math.atan2(z-Z,X-x),0)
  f.w=Math.hypot(X-x,Z-z)
  return f
}

function sash(f,id,x,top,width,height,lights=2,rows=4){
  f.opening({id,x,y:top-height/2,width,height,lights,rows,kind:'sash',trim:paint})
}

function entrance(f,id,x,head,colour,fan=.26){
  const sill=gradedSill(f,x,1.03,.187)
  f.door({id,x,sill,z:-.086,width:.89,height:head-fan-sill,paint:colour,
    fanlight:fan?'square':undefined,fanHeight:fan,kind:fan?'panelled':'boarded'})
  f.box(x,sill-.156,.165,1.08,.303,.384,stone)
}

function drain(f,x,h){
  const foot=groundLevel(f,x)+.109
  f.cyl(x,(h+foot)/2-.05,.112,.048,.048,h-foot-.1,iron,7)
  f.beam(x,foot+.06,.11,x,foot,.237,.09,iron)
  for(const y of [foot+.43,h*.53,h-.39]){
    f.cyl(x,y,.112,.061,.061,.075,iron,7)
    f.box(x,y,.051,.183,.04,.104,iron)
  }
}

function eaves(f,h){
  f.box(0,h-.087,.036,f.w,.176,.099,'#584a3b')
  f.box(0,h-.115,.144,f.w,.112,.131,iron)
  f.box(0,h-.056,.188,f.w,.04,.067,iron)
}

// Square stacks sit astride the chimney breasts on the window side
// of each pair. Outside stacks retreat a half breadth from the gable.
function flues(f,x,h,d,n){
  const z=-d/2,w=n===4?.87:.52
  f.box(x,h+.386,z,w,1.861,.892,brown)
  f.box(x,h+1.118,z,w+.102,.1,.991,brown)
  f.box(x,h+1.306,z,w+.161,.135,1.043,brown)
  for(const k of sides)for(const u of n===4?[-.192,.192]:[0]){
    f.cyl(x+u,h+1.621,z+k*.204,.103,.132,.53,pot,8)
    f.cyl(x+u,h+1.894,z+k*.204,.128,.128,.061,pot,8)
    f.cyl(x+u,h+1.926,z+k*.204,.085,.085,.013,iron,8)
  }
  f.flue(x+(n===4?.192:0),h+1.9325,z+.204)
}

// The Bridport photograph shows a low segmental cut through the row,
// between two cottages. Reserve the passage through both skins and
// through the mass, leaving the walking surface on the underlying grade.
function shell(p,spec,piece){
  const {width:w,base,depth:d,eaves:h,wall,roof:{rise}}=spec
  const model=building(p,spec),half=w/2
  const front=model.elevation('front',p,{skin:true})
  const rear=model.elevation('rear',face(p,0,-d,pi),{skin:true})
  function core(l,r,low=base){
    const end=piece.corner&&r===half?facingDepth:0
    p.box((r+l-end)/2,(h+low)/2,-d/2,r-l-end,h-low,d-2*facingDepth,wall)
    if(low===base)p.block((l+r)/2,-d/2,r-l,d)
  }
  if(piece.passage){
    const strip=1.78,top=2.702,width=1.46,head=2.538,rise=.36
    const cut=openingContour({width,sill:base,head,rise})
    core(-half,-strip/2)
    core(strip/2,half)
    core(-strip/2,strip/2,top)
    for(const k of sides)p.block(k*(strip+width)/4,-d/2,(strip-width)/2,d)
    for(const f of [front,rear])f.aperture({width:strip,base,top})
    const c=new Color(wall.tint)
    wallOpening(p,{width:strip,base,top,depth:d,front:c,back:c,lining:new Color('#634333'),
      layers:[{depth:0,cut},{depth:d,cut}]})
    const ring=mouldings(front),clay=new Color('#803e2c')
    const point=(t,r)=>[Math.cos(t)*(width/2+r),head-rise+Math.sin(t)*(rise+r),.015]
    for(let i=0;i<19;i++){
      const a=(i+.043)*pi/19,b=(i+.957)*pi/19
      ring(clay,point(a,0),point(b,0),point(b,.147),point(a,.147))
    }
    model.part('passage',{kind:'passage',x:0,y:head/2,width,height:head,spring:head-rise,rise})
  }else core(-half,half)
  if(piece.corner){
    const g=face(p,half,-d/2,pi/2)
    gableFace(g,{width:d,base,eaves:h,rise,wall})
    trinityEnd(model.elevation('right',g,{width:d}),h)
  }
  if(piece.hip||piece.attics){
    const hip=piece.hip?2.04:0
    const wings=[{y:h,z:-d/2,width:w+.06,depth:d+.2,rise,hip}]
    if(piece.attics){
      for(const k of sides){
        const x=k*w/4,g=face(p,x,.016)
        const width=2.05,top=h+1.44
        gableFace(g,{width,base:h,eaves:top,rise:1.086,wall})
        const a=model.elevation(k<0?'attic-left':'attic-right',g,{width,base:h,top:top+1.086})
        sash(a,'sash',0,top+.078,.78,1.302)
        brickHead(a,0,top+.078,.78,trim)
        for(const t of sides){
          g.box(t*(width/2-.063),h+.698,-.96,.126,1.397,1.921,wall)
          g.beam(t*1.112,top-.015,.129,0,top+1.137,.129,.117,trim)
        }
        wings.push({x,z:-d/4+.056,y:top,yaw:pi/2,width:d/2+.287,depth:width+.17,rise:1.086})
      }
      for(const k of sides)p.gable(k*(half-.09),h,-d/2,.18,rise,d,wall)
    }
    roofPlanes(p,{wings,colour:slate,thickness:.1})
  }else pitch(p,0,h,-d/2,w,d,rise,slate,wall,piece.corner?[-1]:sides)
  return {front,rear,model}
}

// POX0036902 (1971), POX0110189 (1971). The two-over-two front
// on Blackfriars becomes a centred entrance below three sashes on
// Trinity. The pale course under the gable turns around the corner.
function trinityEnd(g,h){
  entrance(g,'trinity-door',0,2.592,oxblood)
  for(const k of sides)sash(g,'room-'+k,k*2.19,2.568,1.18,1.64)
  for(const k of [-1,0,1]){
    sash(g,'upper-'+k,k*2.19,h-.377,k?1.16:.844,1.564)
    brickHead(g,k*2.19,h-.377,k?1.16:.844,trim)
    if(k)brickHead(g,k*2.19,2.568,1.18,trim)
  }
  for(const k of sides){
    g.box(k*.612,1.495,.075,.123,2.382,.183,stone)
    g.beam(k*.738,2.698,.194,0,3.004,.194,.092,stone)
  }
  g.box(0,2.69,.135,1.526,.132,.282,stone)
  for(const y of [2.944,h-.104])g.course({y,z:.01,depth:.074,height:.096,material:stock})
}

// Small shop cases stop short of the kerb. Recess the shelf back
// into the house and return the jambs to the door reveal.
function counter(f,id,x,w,trade,tint,head){
  const base=.704,h=head-base,y=base+h/2,frame=face(f,x,-.248)
  f.aperture({x,base,top:head,width:w})
  f.part(id,{kind:'shopfront',x,y,width:w,height:h,projection:.306,trade})
  f.box(x,y,-.14,w,h,.028,{inset:'#36312b'})
  f.box(x,.296,.113,w+.177,.881,.332,tint)
  f.obstacle(x,.142,w+.177,.283)
  for(const k of sides)f.box(x+k*(w/2+.041),head/2,.122,.09,head,.381,tint)
  f.box(x,head+.127,.091,w+.276,.28,.391,tint)
  f.box(x,head+.302,.155,w+.35,.084,.46,tint)
  f.box(x,base,.091,w+.249,.073,.471,stone)
  const n=Math.max(2,Math.round(w/.668))
  for(const v of [base+.61,head-.326])f.box(x,v,.306,w,.055,.066,tint)
  for(let i=0;i<=n;i++)f.box(x+w*(i/n-.5),y,.306,.046,h,.069,tint)
  if(trade){
    const count=Math.floor(w/.548)
    for(let j=0;j<2;j++){
      frame.box(0,base+.057+j*.574,.313,w,.038,.359,oak)
      for(let i=0;i<count;i++)goods(frame,(i-(count-1)/2)*.548,base+.078+j*.574,i,j,{trade})
    }
  }
  clearPane(face(f,0,.419),x,y,w,h)
}

function division(f,x,z,X,Z,height=1.485){
  const w=Math.hypot(X-x,Z-z)
  const p=face(f,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
  const h=groundLevel(p,0,0)+height
  p.box(0,h/2-.529,0,w,h+1.058,.164,brown)
  p.box(0,h,0,w+.056,.097,.211,'#674435')
  p.obstacle(0,0,w,.16)
}

// Rear rooms are narrow enough to preserve the service door at the
// other jamb. One cut leaf faces the yard. The outer party cheek is blind.
function outbuilding(r,id,x,z,w,d,privy,p=face(r,x,z)){
  const wall=privy?brown:red
  const e=groundLevel(p,0,0)+(privy?1.958:2.337)
  const g=r.elevation(id,p,{width:w,base:-1.21,top:e,wall,skin:true})
  p.box(0,e/2-.605,-(d+facingDepth)/2,w,e+1.21,d-facingDepth,wall)
  p.block(0,-d/2,w,d)
  pitch(p,0,e,-d/2,w,d,privy?.324:.516,slate,wall)
  if(privy)entrance(g,'plank',0,e-.082,oak,0)
  else g.opening({id:'washhouse',kind:'casement',x:0,y:e-.793,width:1.09,height:.912,lights:2,rows:3,trim:paint})
  p.box(0,e-.048,.062,w,.115,.153,iron)
}

function yard(r,plot,depth,style,first){
  const {id,x:u,width:w,hand:k}=plot
  const left=-u-w/2,right=left+w
  division(r,left,0,left,depth)
  if(first<depth)division(r,right,first,right,depth)
  if(style==='gate'){
    const edge=-u-k*(w/2-1.14),end=-u+k*w/2
    division(r,edge,depth,end,depth)
    const p=face(r,edge-k*.535,depth)
    const h=groundLevel(p,0,0)
    p.box(0,h+.719,0,1.01,1.397,.071,oak)
    for(const t of sides){
      p.box(t*.527,h+.648,0,.085,1.712,.126,'#4c3e32')
      p.box(0,h+.716+t*.503,.048,.94,.088,.051,'#604733')
    }
    p.beam(-k*.445,h+.211,.053,k*.445,h+1.221,.053,.075,'#604733')
    p.obstacle(0,0,1.087,.09)
  }else division(r,left,depth,right,depth)
  if(style==='privy'&&depth>=4.4){
    const g=face(r,-u+k*(w/2-.833),depth-.083,pi)
    // Return towards the house, facing the free space in the court.
    outbuilding(r,id+'-privy',0,0,1.455,1.674,true,face(g,0,1.674))
  }
}

// Piece counts follow changes in party lines and floor heights. Three
// storeys on Gas Street nest under the hip. Elsewhere the outer wall
// simply closes the roof, without the stock landing light in every end.
function terrace(s,[x,z,X,Z],depth,view,pieces){
  const n=pieces.reduce((total,p)=>total+p.n,0)
  const key='st-ebbes/row-'+x+'-'+z+'-'
  const a=i=>x+(X-x)*i/n,b=i=>z+(Z-z)*i/n
  let first=0,previous=0
  for(const [j,piece] of pieces.entries()){
    const {n:count,h,wall,colour=green,checks=[],white=false,render=[],trade={},yards=[],
      work=[],privies=[],gates=[],lights=2,rows=4,pitch=.285,passage=false}=piece
    const last=first+count,p=group(s,a(first),b(first),a(last),b(last))
    const rise=piece.hip?1.544:depth*pitch,span=(p.w-(passage?1.78:0))/count
    const {model,front:f,rear:r}=shell(p,{
      id:piece.id??key+j,period:1907,source:source+'; '+view,
      inferred:'Divisions under lettering, paint, shop stock, roof pitch and service rooms',
      width:p.w,depth,eaves:h,base:-1.36,wall,roof:{rise,cover:slate},
      joins:last<n?[{to:key+(j+1),straight:true}]:[]},piece)
    eaves(f,h)
    eaves(r,h)

    if(piece.corner){
      for(const y of [2.944,h-.104])f.course({y,z:.014,depth:.078,height:.096,material:stock})
      for(const x of [p.w/2-.095,p.w/2-span])f.box(x,h/2,.02,.147,h,.058,stock)
    }
    if(piece.band)for(const y of [.39,2.789])f.course({y,z:.016,height:.104,depth:.073,material:piece.band})
    for(let t=0;t<count;t++){
      const id='house-'+(t+1),i=t+first
      const u=-p.w/2+(t+.5)*span+(passage&&t>=count/2?1.78:0)
      const hand=(piece.firstHand??(first%2?-1:1))*(t%2?-1:1)
      const door=u+hand*(span/2-.795),window=u-hand*span*.18
      const plot={id,x:u,width:span,hand}
      model.part(id,{kind:'house',x:u,y:h/2,width:span,height:h,door,window,
        party:hand===1&&t<count-1?u+span/2:null})
      const low=h<5.25,head=piece.corner?2.568:low?2.226:2.384
      const top=h-(piece.hip?2.917:.441)
      const c=white===true||white&&white.includes(t)?trim:'#793d2c'
      const width=span<4?1.012:1.127
      const endDoor=piece.corner&&t===count-1
      if(!endDoor)entrance(f,id+'-door',door,head,colour,low?.203:.256)
      if(t in trade)counter(f,id+'-case',u-hand*.584,span-1.806,trade[t],colour,head)
      else{
        sash(f,id+'-room',window,head,width,low?1.366:1.489,lights,rows)
        if(!endDoor)brickHead(f,door,head,.93,c)
        brickHead(f,window,head,width,c)
      }
      if(piece.attics){
        for(const k of sides)sash(f,id+'-paired-'+k,u+k*.507,top,.843,1.715,2,2)
        brickHead(f,u,top,1.89,trim)
      }else{
        const centre=piece.centre?u:window
        sash(f,id+'-chamber',centre,top,1.023,low?1.288:1.412,lights,rows)
        brickHead(f,centre,top,1.023,c)
      }
      if(piece.hip){
        sash(f,id+'-upper',window,h-.334,1.04,1.252,3)
        sash(r,id+'-attic',-window,h-.264,1.076,1.181,3)
        sash(r,id+'-stairs',-door,h-.825,.837,1.473)
      }
      if(checks.includes(t)){
        bondRun([{f,left:u-span/2,right:u+span/2}],{
          pattern:['Rc','cR'],palette:{r:wall,c:'#bfa57b'},
          beds:Array.from({length:Math.floor((h-.285)/.152)},(_,j)=>.194+j*.152),reveal:.054})
      }
      const yardDepth=Array.isArray(yards)?yards[t]??0:yards
      const lean=work.includes(t)&&yardDepth>=4.7
      if(!endDoor||yardDepth>0)entrance(r,id+'-yard',-door,2.136,oak,0)
      sash(r,id+'-rear',piece.hip?-window:-u,top-.11,1.034,1.241)
      if(!lean)sash(r,id+'-kitchen',-window,2.164,1.09,1.21)
      else{
        const w=Math.min(2.114,span*.494),x=-u+hand*(span/2-w/2-.112)
        outbuilding(r,id+'-washhouse',x,2.637,w,2.637,false)
      }
      if(yardDepth){
        const style=privies.includes(t)?'privy':gates.includes(t)?'gate':'court'
        yard(r,plot,yardDepth,style,passage&&t===count/2?0:previous)
      }
      previous=yardDepth
      if(hand===1&&(i<n-1||piece.attics||piece.hip)){
        const u0=u+span/2-(t===count-1?.159:0)
        drain(f,u0,h)
        drain(r,-u0,h)
      }
      if(hand===-1&&i<n-1&&!(piece.passage&&t===count/2-1))flues(p,u+span/2,h+rise,depth,4)
      if(!i&&hand===1&&!piece.hip)flues(p,-p.w/2+.34,h+rise,depth,2)
      if(i===n-1&&hand===-1&&!piece.hip)flues(p,p.w/2-.34,h+rise,depth,2)
    }
    for(const k of render){
      const g=face(p,k*p.w/2,-depth/2,k*pi/2)
      g.box(0,h/2-.475,.013,depth,h+.95,.042,lime)
      g.gable(0,h,.013,.042,rise,depth,lime,pi/2)
    }
    first=last
  }
}

// Six divisions each side of a single spine on XXXIX.3. The two
// unhatched strips lead to Blackfriars independently. Assignment
// to Waterloo Buildings follows Kelly's street order. Minn's
// POX0110226 (2 July 1914) shows brick below the oversailing render,
// small dormers, gated plots across the walk and their drying line.
// The north end, positions of the lights and paling heights are estimates.
function waterloo(s){
  const p=group(s,36.578,753.647,43.502,750.618)
  const w=p.w,d=24.81,h=5.017,first=2.523,rise=2.294,base=-1.21
  const b=building(p,{id:'st-ebbes/waterloo-buildings',width:w,depth:d,eaves:h,base,wall:brown,
    period:1907,source:source+'; Minn:6/19, POX0110226 (1914)',
    inferred:'Court identity, heights, dormer positions, paling and render colour'})
  p.block(0,-d/2,w,d)
  p.box(0,(h+base)/2,-d/2,w-2*facingDepth,h-base,d,brown)
  p.box(0,(first+h)/2,-d/2,w-2*facingDepth+.218,h-first,d,lime)
  const roof=face(p,0,-d/2,pi/2)
  for(const k of sides){
    roof.gable(k*(d/2-.085),h,0,.174,rise,w+.22,lime)
    p.box(0,(first+h)/2,k<0?-d-.023:.023,w+.22,h-first,.064,lime)
  }
  const wings=[{width:d+.152,depth:w+.37,y:h,rise}]
  const span=d/6
  for(const k of sides){
    const name=k<0?'west':'east'
    const side=face(p,k*w/2,-d/2,k*pi/2)
    const lower=b.elevation(name,side,{width:d,skin:true,top:first})
    const upper=b.elevation(name+'-upper',face(side,0,.109),{width:d,skin:true,base:first,wall:lime})
    lower.box(0,first-.056,.076,d,.114,.165,oak)
    eaves(upper,h)
    const margin=1.951,back=5.102
    division(lower,-d/2,back,d/2,back,1.39)
    for(let i=0;i<6;i++){
      const x=(i-2.5)*span,hand=i%2?-1:1,door=x+hand*.987,window=x-hand*.682
      const id='house-'+(i+1)
      entrance(lower,id+'-door',door,2.243,oak,.209)
      sash(lower,id+'-light',window,2.241,.886,1.298,3,4)
      sash(upper,id+'-room',window,h-.271,.938,1.274,3,4)
      if(i%2===0){
        drain(upper,x+span/2,h)
        const a=face(upper,x+span/2,-.333)
        const g=b.elevation(name+'-dormer-'+i,a,{width:1.341,base:h,top:h+1.268,skin:true,wall:lime})
        g.opening({id:'light',kind:'casement',x:0,y:h+.794,width:.97,height:.774,lights:2,rows:2,trim:paint})
        for(const t of sides)g.box(t*.608,h+.648,-.822,.124,1.29,1.458,lime)
        g.gable(0,h+1.268,-.068,.139,.258,1.34,lime,pi/2)
        wings.push({x:k*x,z:k*(w/2-.224-1.079),yaw:k*pi/2,width:2.393,depth:1.43,y:h+1.268,rise:.258})
      }
      const l=x-span/2,r=x+span/2,gate=door
      const y=groundLevel(lower,x,margin)
      for(const [a,c] of [[l,gate-.47],[gate+.47,r]]){
        for(const t of [.253,.833])lower.box((a+c)/2,y+t,margin,c-a,.087,.076,oak)
        lower.obstacle((a+c)/2,margin,c-a,.078)
      }
      for(const a of [l,gate-.47,gate+.47]){
        lower.box(a,y+.467,margin,.101,1.149,.101,oak)
      }
      if(i===5){
        lower.box(r,y+.467,margin,.101,1.149,.101,oak)
        for(const t of [.183,.797])lower.box(r,y+t,(margin+back)/2,.067,.079,back-margin,oak)
        lower.obstacle(r,(margin+back)/2,.072,back-margin)
      }
      for(const t of [.183,.797]){
        lower.box(gate,y+t,margin,.863,.079,.059,'#5b4638')
        lower.box(l,y+t,(margin+back)/2,.067,.079,back-margin,oak)
      }
      for(let a=-2;a<=2;a++)lower.box(gate+.16*a,y+.446,margin-.038,.094,.864,.047,'#68503c')
      lower.obstacle(gate,margin,.901,.087)
      lower.obstacle(l,(margin+back)/2,.072,back-margin)
      if(i===2||i===4){
        const x0=x-span/2+.143
        for(const z of [margin+.234,back-.17])lower.box(x0,y+1.05,z,.07,2.148,.07,oak)
        lower.beam(x0,y+2.077,margin+.234,x0,y+2.077,back-.17,.016,'#8e8069')
      }
    }
  }
  roofPlanes(roof,{wings,colour:slate,thickness:.091})
  for(const x of [-2,0,2])flues(roof,x*span,h+rise,0,4)
}

function blackfriarsRoad(s){
  // POX0100925 from Trinity towards Sadler. The first pair of doors
  // sits under the checkerwork. The gauged heads turn pale further west.
  terrace(s,[12,775.7,-32,795.9],7.71,blackfriars,[
    {n:5,h:5.28,wall:brown,checks:[0,1],white:[3,4],render:[-1],yards:[0,0,6,8,8],work:[3,4]},
    {n:4,h:5.24,wall:red,white:true,colour:oxblood,yards:[8,8,0,0],privies:[0,1]}])
  terrace(s,[-42,800.6,-80,817.34],7.84,blackfriars,[
    {n:5,h:5.37,wall:red,colour:blue,white:true,yards:14.2,work:[1,2,3],privies:[0,4],render:[-1]},
    {n:3,h:5.04,wall:brown,yards:[13,10,5.4],work:[1],gates:[0,2],centre:true}])
  // North side at the water, then the pair of pointed dormers and
  // recessed bakers' cases just before the Trinity Street turn.
  terrace(s,[-78,808,-37,788],7.2,blackfriars,[
    {n:5,h:5.153,wall:brown,centre:true,yards:[5.7,8,11,14,14],privies:[3,4]},
    {n:5,h:5.41,wall:red,colour:blue,yards:14.6,work:[0,1,4],privies:[2,3],white:true}])
  terrace(s,[-37,788,8.6,767],7,blackfriars+'; POX0110189, POX0100992',[
    {n:6,h:5.242,wall:brown,yards:13.5,work:[1,2,5],privies:[3,4],white:[0,1]},
    {n:2,h:6.425,wall:red,attics:true,trade:{0:'bread',1:'bread'},colour:oxblood,
      yards:12.4,work:[0,1],pitch:.374},
    {n:2,h:5.612,wall:red,corner:true,white:true,yards:11.8,colour:blue}])
  // Leave both mouths open either side of the narrow street gable.
  terrace(s,[18.4,761.6,31.76,755.755],7.01,blackfriars+'; POX0137194, POX0146902',[
    {n:3,h:5.48,wall:red,checks:[0],white:true,yards:[10.6,10.6,10.6],work:[1]}])
  waterloo(s)
  terrace(s,[48.34,748.5,60,743.4],7.01,blackfriars+'; POX0137194',[
    {id:'st-ebbes/row-18.4-761.6-1',n:3,h:5.33,wall:brown,centre:true,yards:9,work:[1,2],colour:blue}])
  terrace(s,[60,743.4,91,729.7],6.9,blackfriars+'; POX0122814',[
    {n:4,h:5.65,wall:red,colour:oxblood,trade:{0:'jars'},yards:12.4,work:[0,3],gates:[1]},
    {n:3,h:5.064,wall:brown,firstHand:-1,yards:[11,9,8],privies:[0,1],centre:true}])
  terrace(s,[99,726,128,712.6],7.46,blackfriars+'; POX0100937',[
    {n:3,h:5.435,wall:brown,yards:9.2,work:[0,2],colour:blue},
    {n:3,h:5.76,wall:red,white:true,yards:8.4,privies:[1],trade:{1:'beer'}}])
  terrace(s,[128,712.6,183.7,685.6],7.13,blackfriars+'; POX0100937',[
    {n:4,h:5.14,wall:stock,yards:7.4,work:[0,1],centre:true},
    {n:4,h:5.62,wall:brown,colour:blue,white:true,yards:[5.6,0,0,0]},
    {n:4,h:5.492,wall:red,trade:{0:'fish',1:'jars',3:'jars'},yards:[7,5,0,0],work:[0]}])
  // South side, from the turn at Commercial Road back to the church.
  terrace(s,[184,697.2,131,721],7.14,blackfriars+'; POX0101626',[
    {n:4,h:5.37,wall:brown,trade:{0:'confectioner'},yards:[0,0,4.6,8],centre:true},
    {n:4,h:5.15,wall:lime,yards:8.5,colour:oxblood,work:[1,2]},
    {n:4,h:5.45,wall:red,yards:[9,9,9,8.4],work:[0,1],privies:[2],white:true}])
  terrace(s,[131,721,80,745.6],6.58,blackfriars+'; POX0100937',[
    {n:4,h:5.68,wall:red,band:stock,yards:8.7,work:[1,2],trade:{1:'jars',2:'pub'}},
    {n:3,h:5.226,wall:brown,colour:blue,yards:10.2,privies:[1,2]},
    {n:4,h:5.41,wall:stock,yards:[11,11,12,12],work:[0,3],colour:oxblood}])
  terrace(s,[80,745.6,38.6,764.2],7.62,blackfriars+'; POX0100937, POX0137194',[
    {n:5,h:5.47,wall:red,white:true,trade:{3:'beer'},yards:10.4,work:[0,1,4]},
    {n:4,h:5.78,wall:brown,trade:{0:'beer',1:'beer'},colour:blue,yards:[10,10,7.2,0],privies:[0]}])
}

function gasStreet(s){
  // POX0120229 (Soame, 1930s) from No. 2's garden. Hipped pair
  // with the middle pair of windows pushed hard up to the eaves.
  // Numbering from Commercial Road is inferred. The catalogue's
  // nominal matching front shows another subject, so only the back
  // of this pair is observed. The smaller shells follow the OS turns.
  const view='POX0120229, Nos.1–2 Gas Street (1930s), smaller fronts inferred'
  terrace(s,[102,775,135,755],6.79,view,[
    {n:4,h:5.068,wall:brown,yards:9.3,privies:[0,1],work:[2],centre:true},
    {n:4,h:5.351,wall:red,colour:blue,yards:[9.3,9.3,8.8,8.8],work:[0,3],white:[2,3]}])
  terrace(s,[135,755,178,735],6.22,view,[
    {n:5,h:5.287,wall:stock,band:brown,yards:9.1,work:[0,1,4],privies:[2,3]},
    {n:3,h:5.054,wall:brown,colour:oxblood,yards:8.4,work:[1],gates:[0]},
    {n:2,h:7.982,wall:lime,hip:true,firstHand:-1,lights:3,yards:9.47,work:[0,1],colour:blue}])
}

function commercialRoad(s){
  // West side northwards, Kelly p.232. The barber and grocers fit
  // low cases rather than the whole later glazed shop in POX0144301.
  // POX0101626 confirms glazing coming round onto Blackfriars.
  const view='POX0144951 (1949), POX0144301 (1920s), POX0101626 (1962)'
  terrace(s,[182,678,179.8,647],7.84,view,[
    {n:4,h:5.446,wall:brown,white:true,trade:{1:'fish'},yards:7.5,work:[0,2]},
    {n:3,h:5.255,wall:red,checks:[2],trade:{0:'jars',1:'jars',2:'barber'},
      colour:blue,yards:4.84,work:[2]}])
  terrace(s,[189,724,187,706],6.7,view,[
    {n:4,h:5.356,wall:red,trade:{0:'confectioner'},yards:[6.1,5.6,3.4,0],work:[0],colour:green}])
  // South of Blackfriars the three small shop cases end at the public
  // house. Its own door and side lights belong to the adjoining range.
  terrace(s,[192.34,763.53,191.18,750.24],6.6,view,[
    {n:3,h:5.632,wall:brown,trade:{0:'boots',1:'jars',2:'jars'},white:true,
      yards:[5.54,5.54,5.54],work:[1],colour:oxblood}])
}

function friarsWharf(s){
  // The OS hatching turns twice along the wharf. The side courts
  // stop short of the gasworks boundary at (143,785)–(154,813).
  const view='OS Grandpont, Friars Wharf; rear buildings inferred from hatched returns'
  terrace(s,[196,807,192,774],6.86,view,[
    {n:4,h:5.117,wall:brown,yards:9.1,work:[0,1,3],privies:[2],centre:true},
    {n:3,h:5.334,wall:red,yards:[9.1,9.1,5.6],work:[1],colour:blue}])
  terrace(s,[149,823,195,814.4],6.43,view,[
    {n:5,h:5.363,wall:red,rows:2,yards:[0,0,7,7,7],work:[2,3],colour:blue},
    {n:5,h:5.142,wall:brown,yards:[6,6,5.1,0,0],privies:[0,1],centre:true}])
}

function bridportStreet(s){
  const view='Bridport Street, POX0101272 (1967). Other heads by analogy with POX0100994'
  // The directory places No.10 just before the Sadler turn,
  // Nos.11–12 beyond it and the coal dealer at No.30 opposite.
  terrace(s,[-10,843,33,823.1],7.4,view,[
    {n:5,h:5.381,wall:stock,trade:{0:'jars'},yards:[0,4,5.7,5.7,5.7],work:[3,4],colour:blue},
    {n:5,h:5.24,wall:red,yards:[5.7,5.7,5.7,4,0],privies:[1,2]}])
  terrace(s,[-68,868,-19,847],7.16,view,[
    {n:4,h:5.201,wall:brown,yards:10.4,work:[0,3],centre:true},
    {n:3,h:5.38,wall:red,yards:10.4,privies:[1,2],colour:oxblood},
    {n:4,h:5.542,wall:red,trade:{2:'beer',3:'beer'},white:true,yards:10.4,work:[0,1]}])
  terrace(s,[-19,858,-62,876],6.73,view,[
    {n:5,h:5.264,wall:brown,trade:{0:'jars'},yards:10.4,gates:[0,2],work:[1,4]},
    {n:4,h:5.31,wall:red,yards:8.7,privies:[0,1],colour:blue}])
  // The 1967 plate looks east. Retain the plain rendered gable
  // and the dark passage, omit clearance fencing and later gasometer.
  terrace(s,[41,829,-6,851],6.74,view,[
    {n:6,h:5.233,wall:red,passage:true,yards:10.5,work:[1,4],gates:[2,3],render:[1]},
    {n:4,h:5.077,wall:brown,centre:true,yards:10.5,work:[0,1,3],privies:[2],colour:oxblood}])

  // The last rooms on the Sadler and Trinity returns are shallower
  // against the backs of 67–75. Keep the mouths of both streets open.
  terrace(s,[-27,804,-15,836],5.84,view,[
    {n:4,h:5.282,wall:red,yards:[0,4.3,6.5,7],work:[2,3],colour:oxblood},
    {n:3,h:5.173,wall:brown,yards:[7,7,6],privies:[1,2],centre:true}])
  terrace(s,[31,813,16,783],6.5,view,[
    {n:4,h:5.455,wall:brown,yards:[5,6.5,7,7],work:[2,3]},
    {n:3,h:5.226,wall:red,yards:[6.5,4,0],white:true,colour:blue}])
}

function daleStreet(s){
  const view='OS Grandpont, Sadler Street and Dale Street up to the elevated railway'
  terrace(s,[-45,927,-19,915],6.21,view,[
    {n:3,h:5.088,wall:brown,yards:[2.4,2.4,5.61],centre:true},
    {n:3,h:5.276,wall:red,yards:7.1,work:[1,2],colour:blue}])
  terrace(s,[-43,916,-53,893],5.52,view,[
    {n:5,h:5.157,wall:red,yards:6.7,privies:[1,2],colour:oxblood}])
  terrace(s,[10.825,900.547,2.825,881.547],6.32,view,[
    {n:4,h:5.283,wall:stock,yards:7.9,work:[1,2],gates:[0],colour:blue}])
  // At the railway the plots end hard against the embankment.
  terrace(s,[-2,916,-21,925],5.97,view,[
    {n:4,h:5.195,wall:red,centre:true,firstHand:-1}])
  terrace(s,[13.63,908.96,6.63,911.96],6.32,view,[
    {n:2,h:5.384,wall:brown,white:true,colour:oxblood}])
}

export function ebbesGasStreet(s){
  blackfriarsRoad(s)
  gasStreet(s)
  commercialRoad(s)
  friarsWharf(s)
  bridportStreet(s)
  daleStreet(s)
}
