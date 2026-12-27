import {placed} from '../../core/placement.js'
import {tree,standard} from '../../landscape/trees.js'
import {building} from '../../architecture/building.js'
import {roofFootprint,roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {facingDepth} from '../../core/facade.js'
import {masonry,material} from '../../architecture/materials.js'
import {run,groundLevel,face,pitch,sash,opening,pediment,arch,sides,pi} from '../../architecture/range.js'
import {beaumontNorthEast} from './beaumont.js'
import {beaumontYards} from './beaumontReturn.js'

// Worlledge, Pusey Lane Heritage Report (Dec 2022), pp 7–12, 22.
// Compare the St John's estate plan, OS 1:500 (survey 1874), 1898 and
// 1919–21 revisions, then the roof sequence in EPW022533 (1928,
// looking south). Divisions and offsets traced on the north OS plate.
// Street-width change between the early blocks and the later leases.
// EA 1m DSM minus DTM, profiles at N206610, 206640 and 206670, and
// Earth obliques across the street at 76° and 256°. Typical ridges
// 13–15m here, 8–10m in Beaumont Buildings. Individual dormers, door
// pairings, grilles, service wings and garden layouts are interpretive.
const brick='#9d5a43',red='#984d38',stone='#cebb97',light='#e0cda9'
const iron='#343836',glass='#373f40',slate='#50535b',clay='#90513f'
const paint=['#33423b','#473434','#2d393e','#574037','#343331']
const bath=['#d2c19f','#cdb693','#d6c5a4','#cdbb9b','#c6b594']

function frontage(s,a,b,A,B){
  const x=(a+A)/2,z=(b+B)/2
  const f=placed(s.level(x,z),x,z,Math.atan2(b-B,A-a),0)
  f.w=Math.hypot(A-a,B-b)
  f.ground=placed(s,x,z,Math.atan2(b-B,A-a),0)
  return f
}

function railing(f,x,y,z,w,h,colour=iron){
  for(const v of [.08,h-.04])f.box(x,y+v,z,w,.055,.067,colour)
  const n=Math.ceil(w/.17)
  for(let i=0;i<=n;i++)f.box(x+w*(i/n-.5),y+h*.52,z,.035,h*1.04,.046,colour)
}

function threshold(f,x,i){
  const c=paint[i%5],y=.32,h=2.04
  const u=face(f,x,0)
  for(let j=0;j<3;j++)u.box(0,y*(j+.5)/3,.49-.123*j,1.53,y/3+.01,.98-.246*j,stone)
  u.box(0,y+h/2,.07,1.22,h,.18,iron)
  u.box(0,y+h/2,.15,1.06,h-.06,.096,c)
  for(const k of sides){
    for(const t of [.18,.54,.85]){
      u.box(k*.235,y+h*t,.20,.397,t===.54?.88:.49,.052,'#292624')
      u.box(k*.235,y+h*t,.23,.322,t===.54?.77:.41,.045,c)
    }
    u.box(k*.65,y+h/2,.139,.15,h,.23,stone)
  }
  u.ball(.31,y+.98,.32,.052,.052,.06,'#b08b54')
  const top=y+h
  if(i%4<2){
    u.cyl(0,top,.107,.57,.57,.065,glass,20,0,pi/2)
    arch(u,0,top,.636,.61,.15,.152,clay)
    for(let j=1;j<6;j++)u.beam(0,top,.17,.55*Math.cos(pi*j/6),top+.55*Math.sin(pi*j/6),.17,.034,light)
  }else{
    u.box(0,top+.18,.09,1.16,.35,.14,glass)
    for(const k of sides)u.box(k*.19,top+.18,.17,.036,.35,.05,light)
    u.box(0,top+.42,.14,1.49,.15,.32,light)
  }
  u.box(0,top,.2,1.41,.093,.18,light)
}

function stack(f,x,h,z,n){
  f.box(x,h-.74,z,.57,3.65,n*.411,brick)
  for(const t of [.89,1.08])f.box(x,h+t,z,.71,.127,n*.415+.12,clay)
  for(let i=0;i<n;i++)f.cyl(x,h+1.43,z+(i-(n-1)/2)*.405,.12,.158,.61,'#ad6849',8)
}

function attic(f,w,d,h,r,c,dormer){
  if(!dormer)return pitch(f,0,h,-d/2,w,d,r,slate,c)
  const bend=d/2-1.18
  for(const k of sides){
    for(const [a,b,y,Y] of [[0,bend,h+r,h+2.12],[bend,d/2,h+2.12,h]]){
      f.box(0,(y+Y)/2,-d/2+k*(a+b)/2,w,.14,Math.hypot(b-a,Y-y)+.07,slate,0,0,k*Math.atan2(y-Y,b-a))
    }
    const x=k*(w/2-.082)
    f.box(x,h+1.06,-d/2,.165,2.12,bend*2,c)
    f.gable(x,h+2.12,-d/2,.165,r-2.12,bend*2,c)
    for(const t of sides)f.gable(x,h,-d/2+t*bend,.165,2.12,2.36,c)
    const u=face(f,k*w*.236,-.58)
    u.box(0,h+1.43,-.61,1.42,1.74,1.32,slate)
    u.box(0,h+2.32,-.6,1.62,.14,1.63,'#68676a')
    sash(u,0,h+1.57,.92,1.13,2)
  }
}

// September 1909. NHLE 1047113, OS north plate. Stations count from
// the first survey point in each run, not the historical house numbers.
// Google Street View, survey metres, looking across the street at 75/255°:
// (70.68,-58.19) Mar 2026: coupled pediments, off-axis upper pairs,
// curled guards opposite. (54.09,-118.56), (27.46,-218.11) Jan 2021:
// single upper stacks, pavement gratings, square overlights. (59.96,-97.67)
// Jan 2021 and (62.88,-77.49) July 2015: mixed round and pedimented
// entries. Handing between views, sash divisions, paint and cellars
// above the uncut ground plane are reconstructions.
const cornice=[[0,-.24],[.058,-.24],[.058,-.207],[.082,-.207],[.097,-.171],
  [.148,-.133],[.148,-.109],[.231,-.109],[.231,-.038],[.254,-.025],[.254,.015],[0,.04]]
const stock=material('brick','#b69a70'),backWall=material('brick',brick)

const wrought={ornament:iron}

function cellar(f,x,width,index=0){
  const grade=groundLevel(f,x,.46)
  f.opening({id:'cellar-'+index,kind:'sash',x,y:grade+.24,width,height:.72,lights:3,rows:2})
  // The grate is flush with the flags. Leave the pavement clear.
  f.box(x,grade+.104,.47,width+.09,.044,.94,'#242524')
  for(let n=-6;n<=6;n++)f.box(x+n*width/12,grade+.14,.47,.028,.03,.94,wrought)
  for(const z of [.05,.46,.91])f.box(x,grade+.143,z,width+.09,.032,.044,wrought)
}

function guard(f,x,y,scroll){
  f.box(x,y,.16,1.4,.045,.36,wrought)
  if(!scroll){
    railing(f,x,y,.33,1.4,.56,wrought)
    for(const k of sides)f.box(x+k*.69,y+.52,.165,.046,.05,.33,wrought)
    return
  }
  // Paired scrolls rise from the shoe, the larger loop facing inwards.
  for(const k of sides){
    let u=0,v=0
    for(let j=1;j<=20;j++){
      const a=j*pi/10,r=.26-.008*j
      const U=.29-r*Math.cos(a),V=.23+r*Math.sin(a)
      f.beam(x+k*u,y+v,.31,x+k*U,y+V,.31,.029,wrought)
      u=U;v=V
    }
    f.beam(x+k*.68,y,.31,x+k*.48,y+.38,.31,.033,wrought)
    f.box(x+k*.65,y,.165,.046,.05,.33,wrought)
  }
}

function entry(f,x,i,form){
  const sill=groundLevel(f,x,.55)+.42
  const round=form==='round',hood=form==='hood'
  const head=3.35,height=head-sill-(round?.65:.46)
  f.door({id:'door',x,sill,width:1.06,height,paint:paint[i%5],trim:light,
    fanlight:round?'round':'square',fanHeight:head-sill-height})
  const span=hood?1.78:1.4
  for(let j=0;j<2;j++)f.box(x,sill-.092-.16*j,.19+.16*j,span,.17,.4+.32*j,stone)
  f.obstacle(x,.355,span,.71)
  if(!hood)return
  for(const k of sides){
    const u=x+k*.707
    f.cyl(u,(sill+head)/2,.142,.102,.132,head-sill,light,10)
    for(const y of [sill+.09,head-.11]){
      f.box(u,y,.133,.321,.182,.348,stone)
      f.cyl(u,y+(y<head-.5?.118:-.118),.142,.15,.15,.069,{ornament:light},10)
    }
  }
  pediment(f,x,head+.037,1.58,.283,stone)
}

function townHouse(f,d,i,east,h,r,mansard){
  const w=f.w,id='st-john-street/'+(east?'east-':'west-')+i
  const northEnd=east?i===23||i===24:i<=33
  const wall=northEnd?stock:material('ashlar',bath[east&&i===5?4:i%5])
  // One set of bed joints across the paired doorcases. Take the shared
  // party datum instead of two independently sampled pavement levels.
  if(east&&(i===4||i===5))f=placed(f,0,0,0,groundLevel(f,i===4?w/2:-w/2,0))
  if(i===24&&east)h+=.98
  const model=building(f,{id,width:w,depth:d,eaves:h,wall,period:'1909',
    source:'OS north, NHLE 1047113, Street View 2008–26 (stations in source)',
    inferred:'Door handing between views, basement levels, rear lights and roofs'})
  f.block(0,-d/2,w,d)
  const end=east?(i===7?-1:[6,33].includes(i)?1:0):
    [35,48,61].includes(i)?-1:[47,60].includes(i)?1:0
  f.box(-end*facingDepth/2,(h-.84)/2,-d/2,w-Math.abs(end)*facingDepth,h+.84,d-2*facingDepth,northEnd?stock:backWall)
  // Jan 2021 (36.95,-156.25), both approaches. The pediments face
  // Beaumont Place and Alfred Street, not the long street.
  const sideEntry=east?i===33:i===35
  if(end){
    const side=model.elevation('lane',face(f,end*w/2,-d/2,end*pi/2),
      {width:d-2*facingDepth,skin:true,base:-.84,wall:sideEntry?material('render',light):backWall})
    // Beaumont Lane: a single low light and small vents in the common
    // brickwork. The opposite Alfred Lane wall has two service lights.
    if(sideEntry){
      entry(side,-end*.85,i,'hood')
      for(const [j,y] of [5.83,8.88].entries())
        side.opening({id:'stairs-'+j,kind:'sash',x:-end*.85,y,width:.92,height:1.4})
      for(const [j,y] of [2.35,5.83,8.88].entries())
        side.opening({id:'room-'+j,kind:'sash',x:end*2,y,width:1.09,height:j===2?1.4:1.86})
    }else if(i===61||i===48){
      side.opening({id:'service',kind:'sash',x:0,y:1.8,width:.84,height:1.44,lights:2})
      for(const y of [4.34,7.48])for(const x of [-.81,.82])
        side.box(x,y,.006,.236,.53,.024,iron)
    }else if(i!==6&&i!==60){
      for(const [j,y] of [2.4,5.75,8.8].entries())
        side.opening({id:'landing-'+j,kind:'sash',x:end*1.6,y,width:1.08,height:j===2?1.31:1.78})
    }
  }
  const front=model.elevation('front',f,{skin:true,base:-.84,top:h+.49})
  const rear=model.elevation('rear',face(f,0,-d,pi),{skin:true,base:-.84,wall:northEnd?stock:backWall})
  if(!northEnd)attic(f,w,d,h,r,sideEntry?material('render',light):backWall,mansard)
  stack(f,w/2-.27,h+r,-d*.52,4)
  for(const k of sides)for(const [j,y] of [.202,.536,.839].entries())
    rear.opening({id:'rear-'+k+'-'+j,kind:'sash',x:k*w*.225,y:y*h,width:.97,height:h*.148})
  if(northEnd)return gabledHouse(front,i,east,h,d,r)
  const south=east?i<=6:i>=61
  const handed=east?[2,4,6,8,9,10,11,13,14,15,16,17,18,19,21,25,27,28,30,32]:
    [35,37,39,41,43,45,47,48,49,51,53,55,57,59,62]
  const k=handed.includes(i)?1:-1
  const hood=east?[4,5,19,20].includes(i):[48,50,51,52,53].includes(i)
  const round=east?[7,16,17].includes(i):[49,54,55].includes(i)
  const door=k*(w/2-(hood?.94:1.04))
  if(!sideEntry)entry(front,door,i,hood?'hood':round?'round':'square')
  front.moulding({y:.72,colour:stone,profile:[[0,-.07],[.057,-.07],[.057,.043],[0,.071]]})
  front.moulding({y:4,colour:stone,profile:[[0,-.124],[.092,-.124],[.092,.083],[.113,.11],[0,.137]]})
  front.moulding({y:h+.28,profile:cornice})
  front.moulding({y:h+.49,colour:stone,profile:[[0,-.09],[.081,-.09],[.081,.01],[0,.04]]})
  const wide=w>6.8,room=-k*w*(wide?.31:.176)
  const ground=sideEntry?[-w*.29,0,w*.29]:wide?[room,0]:[room]
  for(const [j,x] of ground.entries()){
    front.opening({id:'parlour-'+j,kind:'sash',x,y:2.32,width:1.255,height:2.22})
    cellar(front,x,1.16,j)
  }
  // In the paired southern houses the two windows lie over the parlour
  // and its inner jamb. The axis of the door is left blank.
  const upper=sideEntry?ground:south?[room-k*.68,room+k*1.28]:wide?[...ground,door]:
    (east?[8,9,28,29,33]:[37,38,40,44,46,53,54]).includes(i)?[room,door]:[room]
  for(const [j,x] of upper.entries()){
    const tall=south||hood||round,y=tall?5.36:5.63,H=tall?2.38:2.09
    // Jan 2021 (48.55,-138.58), looking east. The canted oriel
    // stops above the string. Its installation date is uncertain.
    if(east&&i===11){
      front.bay({id:'oriel',x,y:5.72,width:2.48,frontWidth:1.34,projection:.72,
        height:2.42,base:4.19,top:7.16,lights:1,columns:2,rows:4,returnColumns:1,
        surround:light,brackets:true,courses:[4.32,7.13]})
    }else front.opening({id:'drawing-'+j,kind:'sash',x,y,width:1.175,height:H})
    front.opening({id:'bedroom-'+j,kind:'sash',x,y:h-1.39,width:1.1,height:1.48})
    if(east?i===4||i===6||i===10||i===22:i===61)guard(front,x,y-H/2,i===61)
  }
  if(!hood||k<0){
    const x=w/2-.052
    f.cyl(x,h/2,.137,.045,.045,h+.28,iron,8)
    for(const y of [.57,4.15,h-.4])f.box(x,y,.069,.131,.066,.194,iron)
  }
}

// Wellington Square end. Google Street View (16.90,-255.11) June 2008,
// (20.32,-243.17) July 2015. Six gables opposite a two-storey canted
// bay and a wider arched pair. Attic and end junctions estimated.
function gabledHouse(f,i,east,h,d,r){
  const k=east?(i===23?1:-1):(i%2?1:-1)
  const x=-k*.68,w=f.w
  if(i!==24){
    const door=k*(w/2-.858),sill=groundLevel(f,door)+.43
    f.door({id:'entry',x:door,width:.95,height:2.25,sill,fanlight:'round',
      fanHeight:.59,paint:paint[2],trim:stone})
    for(let j=0;j<2;j++)f.box(door,sill-.092-.16*j,.17+.16*j,1.26,.17,.36+.32*j,stone)
    f.obstacle(door,.335,1.26,.67)
    if(east)for(const [j,y] of [5.83,9.03].entries())
      f.opening({id:'stair-'+j,kind:'sash',x:door,y,width:.69,height:1.67,lights:1,rows:2})
  }
  const tiers=[{y:2.33,height:2.24}]
  if(east&&i===23)tiers.push({y:5.91,height:2.25})
  if(east&&i===24){
    for(const y of [2.33,5.91]){
      for(const sign of sides)f.opening({id:'paired-'+y+'-'+sign,kind:'sash',x:x+sign*.559,y,width:.956,height:2.24,lights:2,rows:2})
      arch(f,x,y+1,1.24,.61,.125,.17,{ornament:stone})
      for(const k of sides)f.box(x+1.23*k,y,.101,.19,2.19,.221,stone)
      f.box(x,y-1.176,.066,2.81,.19,.31,light)
    }
    cellar(f,x,1.54)
  }else{
    f.bay({id:'bay',x,width:2.66,frontWidth:1.55,projection:.72,lights:1,columns:2,tiers,
      base:-.32,top:tiers.at(-1).y+1.49,courses:[tiers.at(-1).y+1.39],surround:stone})
    f.block(x,.36,2.66,.72,false)
  }
  for(const [level,y,n] of [['first',5.91,3],['second',9.46,2]]){
    if(level==='first'&&east)continue
    for(let j=0;j<n;j++)f.opening({id:level+'-'+j,kind:'sash',x:x+(j-(n-1)/2)*.82,
      y,width:.706,height:level==='first'?2.17:1.83,lights:1,rows:2})
    f.box(x,y+(level==='first'?1.18:1.014),.04,n*.82+.2,.158,.196,stone)
  }
  f.moulding({y:4.1,colour:stone,profile:[[0,-.08],[.086,-.08],[.105,.053],[0,.088]]})
  const span=i===24?1.86:Math.min(w-1.44,3.25)
  // The paired lights straddle the top of the parapet. Give the
  // gable its own leaf down to the lintel of the pair below. At 23
  // that lintel stands above the eaves, leaving a shorter sash.
  const base=Math.max(h,10.56),top=h+1.52,sill=base+.1,head=top-.18
  f.aperture({x,width:span,base,top:h+.49})
  const attic=f.elevation('attic',face(f,x,0),{width:span,skin:true,base,top,wall:stock})
  // Stop the near slope behind the reveal. Keep slate out of
  // both window linings down to the sill.
  const cut=roofFootprint({x,z:-.61,width:span-.04,depth:1.4})
  roofPlanes(f,{wings:[{y:h+.077,z:-d/2,width:w+.12,depth:d+.12,rise:r}],
    openings:[cut],colour:slate,thickness:.154})
  for(const sign of sides)f.gable(sign*(w/2-.096),h,-d/2,.2,r,d,stock)
  attic.box(0,(base+top)/2,-.72-facingDepth/2,span,top-base,1.44-facingDepth,stock)
  pitch(face(attic,0,-d*.19,pi/2),0,h+1.52,0,d*.38,span,1.47,slate,stock)
  for(const sign of sides){
    attic.opening({id:sign<0?'left':'right',kind:'sash',x:sign*.419,y:(sill+head)/2,
      width:.712,height:head-sill,lights:1})
    attic.beam(sign*span/2,h+1.52,.092,0,h+3,.092,.116,stone)
  }
  if(!east){
    railing(f,x,.25,1.07,2.82,.87,wrought)
    f.box(x,.065,1.07,2.82,.33,.215,stone)
    f.block(x,1.07,2.82,.215,false)
  }
}

function house(f,w,d,i,kind,h,r,dormer){
  const walton=kind==='walton',small=kind==='mews'
  const c=walton&&i>=20?['#dbceae','#dcc6a6','#d4c8af'][i%3]:[brick,'#91503e','#a8654e'][i%3]
  const wall=c
  f.block(0,-d/2,w,d)
  masonry(f,0,(h-.84)/2,-d/2,w,h+.84,d,wall,0,walton&&i>=20?'ashlar':'brick')
  f.box(0,h-.09,0,w,.18,.23,iron)
  attic(f,w,d,h,r,wall,dormer)
  stack(f,w/2-.27,h+r,-d*.52,small?3:4)
  const bays=w>6.82?3:2,doorSide=i%2?-1:1
  const door=doorSide*w*(.5-.5/bays)
  threshold(f,door,i)
  const rear=face(f,0,-d,pi)
  for(let j=0;j<bays;j++){
    const x=w*((j+.5)/bays-.5),width=small?.93:1.17
    if(Math.abs(x-door)>.1){
      if(walton&&i<19){
        const bay=face(f,x,.77)
        bay.box(0,2,-.41,2.12,4.49,.84,c)
        bay.box(0,4.25,-.39,2.4,.2,1.14,stone)
        bay.box(0,4.46,-.35,2.37,.14,1.12,slate,0,0,.29)
        for(const k of sides)sash(bay,k*.46,2.42,.744,2,2)
      }else sash(f,x,h*.222,width,h*.191)
    }
    sash(f,x,h*.552,width,h*.197)
    sash(f,x,h*.851,width-.092,h*.134)
    for(const y of [.202,.536,.839])opening(rear,-x,h*y,.93,h*.14,2)
  }
  if(!small){
    const span=w/2+Math.abs(door)-.86
    // The railed basement areas project over a metre beyond the
    // masonry. Keep the approach to each front door open between them.
    f.block(-doorSide*(w-span)/2,.56,span,1.12,false)
    railing(f,-doorSide*(w-span)/2,.09,1.09,span,.89)
    f.box(-doorSide*(w-span)/2,.055,1.09,span,.21,.2,stone)
  }
}

function service(f,w,d,h,c=brick){
  f.block(0,-d/2,w,d)
  masonry(f,0,h/2-.41,-d/2,w,h+.82,d,c,0,'brick')
  pitch(f,0,h,-d/2,w,d,d*.31,slate,c)
  const n=Math.max(1,Math.round(w/3.6))
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    if(w>3.5&&j===0){
      f.box(x,1.23,.067,2.46,2.64,.16,paint[0])
      f.box(x,1.23,.159,.062,2.56,.063,'#262623')
      f.box(x,2.61,.09,2.76,.164,.21,stone)
    }else opening(f,x,1.51,.81,1.12,2)
    if(h>4.81)opening(f,x,h-1.24,.86,1.26,2)
  }
}

function garden(s,f,w,d,end,i){
  const length=end-d
  if(length<1)return
  const z=-(d+end)/2
  f.box(w/2,.49,z,.19,1.84,length,brick)
  f.box(w/2,1.44,z,.243,.13,length,clay)
  f.obstacle(w/2,z,.19,length)
  f.box(0,.56,-end,w,2,.19,brick)
  f.box(0,1.61,-end,w,.122,.258,stone)
  f.obstacle(0,-end,w,.19)
  f.ground.box(0,-.07,z,w-.12,.18,length,length>9?['#777b48','#8b8653','#7c7c55'][i%3]:'#a69376')
  if(length>6){
    const k=i%2?1:-1
    f.ground.box(-k*(w/2-.66),-.033,z,.73,.18,length,'#ac9673')
    f.ground.box(0,-.044,-d-2.18,w-.24,.19,4.34,'#958262')
    service(face(f,k*(w*.5-1.4),-d-4.2,pi),2.68,4.28,i%3?5.74:3.31)
    if(length>13){
      f.ground.box(k*(w/2-.74),-.026,z-1.9,.93,.19,length-6.1,'#695339')
      for(let j=0;j<5;j++)f.ball(k*(w/2-.74),.35,-d-6-j*(length-8)/5,.5,.53,.76,j%2?'#535d32':'#66713b')
    }
    if(length>9&&i%3!==1){
      const x=-k*(w*.5-1.64),v=-end+3.05
      // The inferred maple shares the ground of the narrow garden.
      // Keep the 41 cm shoulder clearance aligned with the path.
      f.obstacle(x,v,.36,.36)
      standard(s,...f.point(x,v),6.36,'maple',{diameter:0,spread:.61})
    }
  }
}

// Frontages run left to right. Break at each cross lane. Each list of
// southings gives the individual party walls along a straight survey line.
function row(s,a,A,bounds,depths,kind,first,h,r,ends,attics=[]){
  const start=bounds[0],stop=bounds[bounds.length-1]
  const east=b=>a+(A-a)*(b-start)/(stop-start)
  for(let j=0;j<bounds.length-1;j++){
    const b=bounds[j],B=bounds[j+1],i=j+first
    const f=frontage(s,east(b),b,east(B),B),d=depths[j]
    if(kind==='john')townHouse(run(east(b),b,east(B),B),d,i,B>b,h,r,attics.includes(i))
    else house(f,f.w,d,i,kind,h,r,attics.includes(i))
    garden(s,f,f.w,d,ends[j],i)
  }
}

export function stJohn(s){
  // East side from Wellington Square down to Alfred Street, then the
  // long middle terrace (22 at the corner), then the original five.
  row(s,23.5,42.1,[-244.5,-239,-233.4,-228,-222.5,-216.8,-210.4,-204.7,-198.8,-192.6,-187,-177.4],
    [7.3,6.7,10.2,9.9,9.2,8.9,9.1,8.8,8.4,9.5,10.7],'john',23,10.24,3.22,
    [19,19,19.4,20,20,20.6,21.4,22,22.4,22.7,15],[23,24,28,29,30,32,33])
  row(s,45.3,69.1,[-169,-161.4,-155.2,-149.2,-143.4,-138,-133.1,-128.7,-124,-118.3,-112.7,-107,-101.1,-96.1,-91.3,-86.6,-81.4],
    [10.3,10.15,9.53,9.51,10.6,9.86,8.6,8.79,8.68,9.21,9.04,9.26,8.83,8.44,8.2,9.23],
    'john',7,10.74,3.63,[15,24,24,24,24.5,24.8,25.1,25.5,26,26.1,26.5,26.8,27,27,27.4,27.6],
    [7,8,9,11,12,15,16,17,18,19,20])
  row(s,70,77.5,[-74.5,-69.7,-64.9,-60.2,-55.4,-49.8],
    [10.8,9.86,10.32,9.47,8.8],'john',2,10.32,3.26,[27,27,26,25.5,25],[2,3,5,6])
  // West side, partitioned by Beaumont Lane, Place and the passage
  // which returns towards the north end of Beaumont Buildings.
  row(s,63.9,59.7,[-57,-62.66,-67.23,-71.7],[9.2,9.21,9.47],'john',61,10.35,3.32,[28,28,28],[62])
  row(s,57.4,37,[-77.6,-82.6,-88.1,-93.8,-99,-104.3,-111.1,-117.4,-123.7,-129.8,-135.4,-140.4,-145.6,-150.4],
    [8.1,8.3,8.5,8.7,8.93,9.5,9.32,8.73,8.65,8.27,8.46,8.81,8.94],
    'john',48,10.41,3.53,[31,31,31,31,24,24,30,30,24,24,24,24,23.5],[49,50,51,52,53,54,56,57,58,59,60])
  row(s,34.6,14.7,[-157.4,-163.9,-169.1,-174.5,-180.6,-185.6,-190.6,-195.7,-201.2,-206.4,-210.9,-216.4,-221.9,-229.1],
    [10.21,8.78,9.42,9.17,9.23,9.02,8.9,9.04,8.87,8.63,8.28,8.26,7.34],
    'john',35,10.17,3.17,[30,30,30,30,30,30,30,30,29,26,23,20,12],[35,36,37,38,40,42,44,45,46])
  row(s,10.8,3,[-233,-238.1,-243.5,-249.7,-254.3,-260,-265.5],
    [7.44,8.22,8.3,8.6,9.32,9.19],'john',28,11.37,3.75,[30,35,36,36,36,35],[28,29,30,31,32,33])
  // Mews and coach houses facing Alfred Lane.
  for(const [a,b,A,B] of [[101,-84.7,103,-77.5],[103.1,-77.4,104.8,-69.7],[104.9,-69.4,107,-57.8],
       [92.6,-111,95,-103],[87,-132,89.5,-122.3],[83.6,-143.4,85.1,-137.2],
       [76,-166,78,-159],[51,-228,53.2,-221],[46,-244,48.5,-235]]){
    service(frontage(s,A,B,a,b),Math.hypot(A-a,B-b),4.35,3.14)
  }
}

function beaumontBuildings(s){
  // 1820s–40s red brick service street, broken at the former stable
  // yards. Worlledge pp 9–11, 22. The smaller sheds and the rear of
  // Beaumont Street are reconstructed from the shaded yard buildings.
  row(s,12.6,-4.5,[-98.4,-102.1,-107,-111.4,-115.7,-120.3,-124.7,-129.1,-133.5,-137.7,-142.6,-147.2,-151.9,-156.5,-161,-165.8],
    [7.6,6.9,6.95,6.81,6.79,6.65,6.73,6.58,6.69,6.46,6.67,6.72,6.77,6.53,6.82],
    'mews',1,7.12,2.03,[15,15,15,15,15,15,15,15,15,15,15,15,13,12,11])
  row(s,-7.6,-11.1,[-170.6,-175.6,-181.4,-185.4],[7.7,8.5,8.42],'mews',16,7.14,2.26,[11,11,11])
  row(s,25.5,27.4,[-64,-59.6,-54.4],[6.33,6.82],'mews',19,6.89,2.02,[10,10])
  for(const [a,b,A,B,d,h] of [
    [7.9,-141.7,11,-130.7,6.31,5],[11,-130.7,14.45,-118.3,5,4.81],
    [16.5,-111.3,18.6,-103.1,3.54,3.31],[17.4,-66,14.5,-76.2,6.25,5.18],
    [29.9,-62.9,33,-51,5.8,5.62],[34,-51,42.6,-53,4.7,5.14],
    [19.2,-154.2,25,-156,3.6,3.01],
    [2,-157,3.8,-151,3.38,3.14],[-3,-180.1,-1.1,-172,3.7,3.97],
    [8.1,-41.8,-1,-39.1,4.6,4.79],[19.7,-44.8,15,-43.6,5.8,3.56],
    [39.6,-48.3,35,-47.3,4.3,4.54],[54.7,-49.65,45.6,-47.4,5.23,4.33],
    [65.24,-52.22,59.21,-50.72,5.13,5.24],[68.12,-41.6,66.49,-47.2,2.84,4.09],
    [-36.4,-40.1,-29.8,-42.4,14.8,5.05],[-29.9,-42.4,-1,-51.6,3.74,3.12],
    [6.8,-66,6.3,-86.2,4.71,4.4],[-16.1,-66,-7.4,-66.4,18.71,5.34],
    [-7.4,-66.4,2.8,-66.7,18.47,5.34],[-21,-72.9,-16,-73.3,4.31,3.5],
    [-10,-107.6,-1,-108,4.75,3.71],[-4,-126,-5.25,-132,5.3,3.88],
    [-8,-56,-16,-52.5,3.56,3.11],[7,-56,13,-58,4.52,3.65]
  ]){
    const f=frontage(s,a,b,A,B)
    service(f,f.w,d,h)
  }

  beaumontNorthEast(s)
  beaumontYards()
  for(const [a,b,A,B,d,h] of [[91.8,-32,95.4,-32.3,13.5,6.28],
    [97.1,-45,102,-46,4.7,4.6],[100.6,-33.8,104.6,-34.25,10.72,5.97],[109.5,-35,114.8,-35.42,14.72,5.31]]){
    const f=frontage(s,a,b,A,B)
    service(f,f.w,d,h)
  }
}

// 1895 photograph looking north along Walton Street, reproduced in
// Stanton Williams, 32–42 Wellington Square (2025), p 2.19. Rendered
// southern range, iron boundaries, then the repeated brick bays.
// Front and rear lines taken from OS. No modern shop names adopted.
function walton(s){
  row(s,-67.1,-58.7,[-332.6,-326,-320,-314.8,-309.8,-304.9,-299.9,-294.9,-289.8,-284.5,-279.1,-273.8],
    [9.2,9.5,9.57,9.31,9.47,9.64,9.78,9.84,10,9.84,9.8],
    'walton',0,10.66,3.31,[15,15,15,15,16,16,16,17,17,18,18])
  row(s,-58.7,-48.7,[-273.8,-268.5,-263.8,-258.2,-252.8,-247.6,-242.1,-237.3,-231.8,-226.6,-221.7,-216.1,-210.8],
    [9.57,9.67,9.75,9.99,10.09,9.47,9.67,9.53,9.69,9.5,10,9.73],
    'walton',4,10.25,3.14,[19,20,21,21,22,23,24,25,26,27,27,26],[13,14,15])
  row(s,-46.9,-44.1,[-176.5,-170.8,-164.9,-160,-154.45,-149,-144,-139.2,-134.1,-129.3,-124.2,-119.5],
    [8.7,9.1,8.94,8.55,8.87,8.84,8.81,8.84,8.95,8.85,9.16],
    'walton',20,9.29,2.84,[24,25,26,27,28,29,30,31,33,35,36])
  row(s,-44.1,-40.4,[-117.2,-112,-106.7,-100.3,-95,-89.5,-84.4,-79.2,-74.4,-69.8,-64.7],
    [10.39,10.2,11,9.88,9.71,9.61,9.6,9.4,9.65,9.44],
    'walton',31,10.08,3.16,[37,38,39,40,40,23,23,23,23,23],[31,32,36,37,38,39,40])

  // Garden boundaries and the stable yard north of Beaumont Lane.
  for(const line of [[-40,-62,-5,-64],[-5,-64,-4,-54],[5,-54,9,-62],[8,-66,16,-65],
      [-18,-87,9,-88],[-17,-87,-17,-69],
      [-29,-251,-21,-216],[-21,-216,9,-233],[-8,-215,12,-227],
      [-26,-208,-14,-210],[-14,-210,-9,-182],[-9,-182,-31,-178]]){
    const f=frontage(s,...line)
    masonry(f,0,.52,0,f.w,2.38,.25,brick,0,'brick')
    f.box(0,1.77,0,f.w,.15,.36,stone)
    f.obstacle(0,0,f.w,.25)
  }
  for(const [x,z,h] of [[-18,-274,7],[-30,-238,8],[-29,-229,6],[-13,-241,7],[-12,-216,5],
    [-18,-179,6],[6,-183,7],[15,-167,9],[19,-160,8],[-14,-117,6],[-11,-96,7],
    [-24,-60,6],[-19,-56,5],[4,-59,6],[43,-59,6],[95,-69,5]])tree(s,x,z,h)
}

// H W Moore's Clarendon Press Institute. Kelly's 1899 directory and
// Oxford History, Oxford Inscriptions: Clarendon Press Institute (detail
// of dated relief). Opened Sept 1893, but the carved date reads 1891.
// Earth, 95° / 30° over Walton Street; EA profiles through N206690–700.
// Oxford City Council, Central Conservation Area zone 7, p 8, main
// elevation. Approximate scroll profiles, arms and rear fenestration.
function instituteGable(bay,h,width){
  const edge=[[width/2,0],[1.89,.07],[1.84,.39],[1.69,.72],[1.45,.99],
    [1.14,1.16],[.89,1.19],[.89,1.37],[.56,1.42],[.29,1.54],[.097,1.83],[0,2.03]]
  for(let j=1;j<edge.length;j++){
    const [x,y]=edge[j-1],[X,Y]=edge[j]
    bay.box(0,h+(y+Y)/2,.06,x+X,Y-y+.003,.34,red)
    for(const k of sides)bay.beam(k*x,h+y,.24,k*X,h+Y,.24,.118,clay)
  }
  bay.cyl(0,h+2.11,.11,.051,.166,.48,light,8)
  bay.ball(0,h+2.37,.11,.106,.15,.106,light)
}

function institute(s){
  const f=frontage(s,-47.2,-206.2,-45.4,-180.9)
  const w=f.w
  // Kelly's records space behind the institute for tennis and skittles.
  // Approximate alignment within the open yard on the OS.
  f.ground.box(0,-.064,-26.4,25.9,.21,12.75,'#80874b')
  for(const k of sides){
    f.ground.box(k*11.88,-.012,-26.4,.078,.16,8.26,light)
    f.ground.box(k*6.4,-.012,-26.4,.077,.16,8.26,light)
    f.ground.box(0,-.012,-26.4+k*4.11,23.76,.16,.078,light)
  }
  f.ground.box(0,-.012,-26.4,12.8,.16,.078,light)
  f.block(0,-9.74,w,19.48)
  for(const [z,d,h,r] of [[-3.78,7.56,8.12,3.14],[-13.52,11.92,8.14,2.88]]){
    masonry(f,0,h/2-.44,z,w,h+.88,d,red,0,'brick')
    pitch(f,0,h,z,w,d,r,z< -10?slate:clay,red)
  }
  for(const y of [1.84,5.52,8.09])f.box(0,y,.035,w,.17,.42,light)
  const rear=face(f,0,-19.49,pi)
  for(let j=-3;j<=3;j++)opening(rear,j*3.48,4.89,2.07,3.7,3,2)
  for(const k of sides){
    const end=face(f,k*w/2,-9.7,k*pi/2)
    for(const x of [-6.1,-2,2,6])opening(end,x,4.6,2.03,3.35,3,2)
    stack(f,k*9.3,11,-4.26,3)
  }
  for(const [x,width] of [[-10.9,2.99],[-5.51,4.21],[0,4.24],[5.51,4.21],[10.9,2.99]]){
    const main=width>4
    const bay=face(f,x,main?.61:.37)
    const h=main?8.8:8.09
    masonry(bay,0,h/2-.47,-.36,width,h+.94,.82,red,0,'brick')
    if(main){
      pitch(face(bay,0,-2.15,pi/2),0,h,0,4.15,width,1.33,clay,red)
      instituteGable(bay,h,width)
    }else{
      bay.box(0,h+.16,-.29,width+.14,.18,1.11,clay,0,0,.61)
    }
    for(const y of [1.85,5.58,h-.21])bay.box(0,y,.12,width+.18,.17,.38,light)
    const windows=face(bay,0,.15)
    for(const y of x?[.99,3.78,main?7.12:6.84]:[7.12]){
      const n=main?3:2,H=y<2?1.09:y<4?2.49:main?2.34:1.83
      for(let i=0;i<n;i++){
        const u=1.01*(i-(n-1)/2)
        sash(windows,u,y,.832,H,2)
      }
      for(const k of sides)for(const dy of [-.35,.35])
        windows.box(k*(n*.506+.06),y+dy*H,.08,.19,.22,.16,stone)
    }
  }
  for(const x of [-8.36,-2.75,2.75,8.36]){
    f.cyl(x,6.57,.11,.49,.49,.23,light,14,0,pi/2)
    f.cyl(x,6.57,.254,.335,.335,.11,glass,14,0,pi/2)
    opening(f,x,3.73,.68,2.04,2,2)
  }
  const gate=face(f,0,.96)
  for(let i=0;i<7;i++)gate.box(0,.1+i*.198,1.22-i*.166,3.49,.21,2.46-.332*i,stone)
  gate.box(0,2.18,0,2.84,2.37,.32,'#4b3529')
  for(let j=0;j<10;j++){
    const h=(j+.5)/10
    gate.box(0,3.27+h*1.1,0,2.74*Math.sqrt(1-h*h),.114,.24,glass)
  }
  for(let j=1;j<8;j++)gate.beam(0,3.26,.14,1.36*Math.cos(pi*j/8),3.26+1.08*Math.sin(pi*j/8),.14,.04,light)
  for(const k of sides){
    gate.box(k*1.5,2,.075,.38,2.69,.45,stone)
    gate.box(k*1.5,3.27,.105,.61,.31,.58,light)
    gate.box(k*.56,2.4,.21,.91,1.69,.1,'#54392c')
  }
  for(let i=0;i<13;i++){
    const t=i*pi/13,T=t+pi/13
    gate.beam(1.49*Math.cos(t),3.27+1.1*Math.sin(t),.19,
      1.49*Math.cos(T),3.27+1.1*Math.sin(T),.19,.38,i%2?red:light)
  }
  gate.box(0,4.97,.09,1.89,1.04,.48,stone)
  gate.sign('1891',0,4.7,.34,.81,.24,stone,'#66533d')
  gate.sign('DOMINUS ILLUMINATIO MEA',0,5.11,.34,1.67,.24,stone,'#66533d')
  for(const k of sides){
    railing(f,k*7.52,.3,3.17,10.46,1.16)
    f.box(k*7.52,.14,3.17,10.46,.4,.32,stone)
    f.box(k*2.18,.72,3.17,.57,1.95,.57,red)
    f.box(k*2.18,1.74,3.17,.7,.16,.7,light)
    f.cyl(k*2.18,2.49,3.17,.068,.102,1.43,iron,8)
    f.ball(k*2.18,3.34,3.17,.189,.226,.189,light)
  }
}

export function stJohnStreet(s){
  stJohn(s)
  beaumontBuildings(s)
  walton(s)
  institute(s)
}
