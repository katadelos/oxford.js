import {repeatRelief} from '../../architecture/nearby.js'
import {deckLevel as deck} from '../../survey/folly.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {building} from '../../architecture/building.js'
import {hippedRange} from '../../architecture/hipped.js'
import {material} from '../../architecture/materials.js'
import {drapedStatue} from '../../architecture/ornament/figureRelief.js'
import {face,pi,sides,stack,brickHead} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {placed} from '../../core/placement.js'
import {facingDepth} from '../../core/facade.js'

const brick=material('brick','#935441'),red=material('brick','#80422f')
const grey=material('brick','#947d69'),stone=material('rubble','#b7a484')
const render=material('render','#e2d6bc'),slate='#55575a',ivory='#e7dabc',iron='#2d3030'
const plate='OS 25-inch Grandpont, Folly Island. '
const quay=deck-1.51

// Carry each range on its own rigid datum across the two banks.
function frame(s,a,b,yaw,w,level=quay){
  const base=s.level(a,b),f=placed(base,a,b,yaw,level-base.datum)
  f.w=w
  return f
}
function sash(f,id,x,y,width=1.13,height=1.68,lights=3,rows=4){
  f.opening({id,x,y,width,height,kind:'sash',lights,rows})
}
function rail(f,x,y,z,w,depth){
  f.box(x,y-.07,z-depth/2,w+.14,.14,depth+.04,iron)
  const n=Math.ceil(w/.125)
  for(let i=0;i<=n;i++)f.box(x+w*(i/n-.5),y+.43,z,.026,.86,.026,iron)
  for(const h of [.12,.79,.87]){
    f.box(x,y+h,z,w,.042,.043,iron)
    for(const k of sides)f.box(x+k*w/2,y+h,z-depth/2,.042,.042,depth,iron)
  }
}

function niches(f,y,figures,river){
  for(const k of sides){
    const x=k*1.62
    f.part('niche-'+y+'-'+k,{kind:'niche',x,y:y+.8,width:.72,height:1.6})
    f.cut(x,y+.65,.72,1.3)
    f.box(x,y+.65,-.13,.72,1.3,.038,'#44332b')
    for(let i=0;i<11;i++){
      const a=(i+.5)*pi/11
      f.box(x+.44*Math.cos(a),y+1.3+.44*Math.sin(a),.022,.194,.121,.13,red,0,a)
      const h=.36*Math.sin(a)
      f.box(x+.36*Math.cos(a),y+1.3+h/2,.011,.106*Math.sin(a),h,.04,'#44332b')
    }
    for(const j of sides)f.box(x+j*.44,y+.65,.018,.15,1.3,.127,red)
    f.box(x,y-.051,.067,.79,.11,.48,ivory)
    f.box(x,y-.18,.09,.21,.16,.25,ivory)
    figures.push(river?{x:-2.98,y,z:x-2.955,yaw:-pi/2-k*.13}:{x,y,z:.07,yaw:-k*.13})
  }
}
function parapet(f,h,n){
  f.box(0,h-.095,-.12,f.w+.14,.19,.49,red)
  f.box(0,h+.17,-.16,f.w,.35,.33,brick)
  const step=(f.w-.69)/(n-1)
  for(let i=0;i<n;i++){
    const x=step*(i-(n-1)/2)
    f.box(x,h+.563,-.16,.69,.44,.33,brick)
    f.box(x,h+.815,-.16,.73,.085,.39,grey)
  }
}

// The water face has a low stone basement and a stair light crossing the
// string, then rises a whole storey at the end towards the bridge.
function caudwell(s){
  const width=5.82,depth=18.6,h=10.26,low=7.11,tower=5.91,base=-2.74
  const p=frame(s,428.3,981.23,pi/2,width)
  const model=building(p,{id:'folly-bridge/castle',period:1907,width,depth,base,eaves:h,
    wall:grey,storeys:3,roof:{kind:'flat',rise:.85,cover:slate},
    source:plate+'South Oxford History, Caudwell’s Castle (1849). Street View from bridge July 2026 and towpath August 2024.',
    inferred:'Original entrance reopened. Plaster figures, Atlas’s lost globe, sheltered north wall and basement levels reconstructed.'})
  p.block(0,-depth/2,width,depth)
  const d=facingDepth
  function section(z,length,top,end){
    const g=face(p,0,z),w=width-2*d
    g.box(0,(base+top)/2,-length/2,w,top-base,length-2*d,grey)
    g.box(0,top,-length/2,width,.09,length,slate)
    const front=end?model.elevation('front',g,{skin:true,top}):null
    const rear=model.elevation(end?'tower-back':'west',face(g,0,-length,pi),{skin:true,base:end?low:base,top})
    const south=model.elevation(end?'river-tower':'river',face(g,-width/2,-length/2,-pi/2),{skin:true,width:length,top})
    const north=model.elevation(end?'court-tower':'court',face(g,width/2,-length/2,pi/2),{skin:true,width:length,top})
    for(const f of [front,rear,south,north]){
      if(!f)continue
      parapet(f,top,Math.round(f.w/1.4)+1)
      if(f===rear&&end)continue
      for(const y of [.14,3.53,6.85])f.moulding({y,colour:red,
        profile:[[0,-.072],[.074,-.072],[.087,.037],[0,.072]],
        mitres:f===south?[end?0:1,end?1:0]:f===north?[end?1:0,end?0:1]:[1,1]})
      for(const k of sides){
        f.box(k*(f.w/2-.16),top/2,.015,.32,top,.093,brick)
        for(let j=1;j<top/.28;j++)f.box(k*(f.w/2-.18),j*.28,.071,.39,.122,.075,red)
      }
    }
    return {front,rear,south,north}
  }
  const high=section(0,tower,h,true),wing=section(-tower,depth-tower,low,false)
  const figures=[]
  for(const f of [high.south,high.front]){
    for(const y of [3.99,7.27])niches(f,y,figures,f===high.south)
    sash(f,'upper',0,8.18,1.22,1.82)
    f.opening({id:'middle',x:0,y:4.95,width:1.2,height:1.95,kind:'segmental',lights:2,rows:3})
    rail(f,0,7.24,.42,1.57,.42)
    if(f===high.front){
      f.door({id:'entry',x:-1.62,sill:.83,width:1.12,height:2.06,fanlight:'festoon',fanHeight:.41,paint:'#34423c'})
      f.box(-1.62,.31,.18,1.46,.97,.52,stone)
      sash(f,'ground',.43,1.83)
      rail(f,0,3.97,.42,1.57,.42)
      f.box(0,h+.93,-.16,.64,.16,.59,stone)
      drapedStatue(f,{x:0,y:h+1,z:-.16,height:1.07,colour:ivory,folds:4,cope:0,
        hands:[[-.255,1.89,.05],[.255,1.89,.05]],bend:.19})
      f.ball(0,h+2.37,-.058,.31,.31,.31,ivory)
    }else{
      sash(f,'ground',0,1.88,1.14,1.91)
      niches(f,.96,figures,true)
      rail(f,0,3.88,1.01,5.43,1.01)
      f.box(0,6.31,.55,5.73,.103,1.3,slate,0,0,.24)
      for(let i=-2;i<=2;i++)f.cyl(i*1.35,5.015,1,.031,.044,2.32,iron)
      for(let i=-17;i<=17;i++)f.ball(i*.16,6.08,1.15,.08,.103,.034,ivory)
    }
  }
  repeatRelief(p,figures,g=>drapedStatue(g,{x:0,y:0,z:0,height:1.19,folds:4,cope:0,detail:0,
    colour:ivory,look:-.18,twist:.21,shift:.036,step:.06,range:90}))
  const river=wing.south
  river.opening({id:'stair',kind:'segmental',x:4.42,y:3.69,width:.93,height:3.87,lights:2,rows:9})
  river.bay({id:'oriel',x:-4.78,width:2.1,frontWidth:1.26,projection:.68,y:1.92,height:1.4,
    lights:1,columns:2,rows:3,brackets:true,surround:brick})
  sash(river,'upper-west',-4.78,5.21,.93,1.43)
  sash(river,'upper-centre',-.51,5.21)
  sash(river,'lower-centre',-.51,1.99,1.13,2.48)
  for(const y of [.75,4.36])rail(river,-.51,y,.39,1.71,.39)
  for(const x of [-3.27,2.19])river.box(x,low/2,.042,.31,low,.143,brick)
  for(const [j,f] of [wing.south,high.south].entries()){
    f.course({y:base/2,height:-base,depth:.039,material:stone})
    for(const x of j?[0]:[-4.78,-.51,4.42])sash(f,'cellar-'+x,x,-.89,.96,1.31)
  }
  for(const y of [1.88,5.13]){
    for(const x of [-4,0,4])sash(wing.north,'sash-'+x+'-'+y,x,y)
    sash(wing.rear,'sash-'+y,0,y)
  }
  for(const y of [1.88,5.13,8.18])sash(high.north,'sash-'+y,0,y)
  stack(p,.31,7.95,-13.36,3,red)
}


function pair(s){
  const p=frame(s,430.83,970.92,pi/2-.086,10.4,deck)
  const {front,left,rear,right}=hippedRange({id:'folly-bridge/pair',period:1907,
    eaves:9.16,depth:9.75,base:-2.21,storeys:3,roof:{kind:'hipped',rise:1.83,cover:slate},wall:render,
    source:plate+'Bridge view July 2026, matched projecting windows, four upper sashes and smooth render.',
    inferred:'Hipped roof, stacks, original lower openings and axial rear division.'},p)
  for(const k of sides){
    const x=k*2.57
    front.door({id:'door-'+k,x,width:1.1,height:2.16,sill:.09,fanlight:'square',fanHeight:.42,paint:'#34423c'})
    front.box(x,-.19,.14,1.42,.56,.36,stone)
    front.bay({id:'bow-'+k,x,y:4.72,width:2.84,height:1.93,frontWidth:1.54,projection:.67,
      lights:1,columns:3,rows:4,base:3.02,surround:render})
    for(const j of sides){
      sash(front,'attic-'+k+'-'+j,x+j*1.06,7.83,1.13,1.46)
      for(const y of [1.7,4.72,7.83])sash(rear,'sash-'+k+'-'+j+'-'+y,x+j*1.1,y,1.08,1.53)
    }
    stack(p,x,11.13,-4.79,3,brick)
  }
  for(const f of [left,right]){
    for(const y of [1.7,4.72,7.83])for(const x of [-2.6,0,2.6])sash(f,'sash-'+x+'-'+y,x,y,1.16,1.53)
    f.course({y:-.14,height:.28,depth:.16,material:stone})
  }
  front.cyl(0,4.54,.11,.057,.057,9.16,iron)
}

function shirley(s){
  const source=plate+'South Oxford History, Caudwell’s Castle, No 4 before the 1974 rebuild. Minn POX0103205 (1904) looking east.'
  // Retain the steep roof between the two stacks. The crenellated top
  // seen from the towpath belongs to the 1974 alteration.
  const p=frame(s,387,982.15,0,8.15)
  const {front,rear,ends}=streetRange({id:'folly-bridge/shirley',period:1907,source,
    inferred:'Street View August 2024, surviving east bows and patterned brickwork. Attic and rear openings estimated.',
    wall:brick,depth:11.62,eaves:7.04,storeys:2,gableEnds:sides,
    roof:{kind:'pitched',rise:4.15,cover:slate}},p)
  const east=ends[1]
  for(const k of sides){
    east.bay({id:'bay-'+k,x:k*3.52,width:2.88,frontWidth:1.77,projection:.83,
      lights:2,columns:2,rows:4,tiers:[{y:1.86,height:1.98},{y:5.15,height:1.94}],base:.1,surround:render})
    sash(east,'attic-'+k,1.45*k,8.26,1.05,1.52)
    stack(p,-2.31,10.05,-5.81+k*2.29,4,red)
    for(const y of [1.65,5.12]){
      sash(front,'sash-'+k+'-'+y,k*1.76,y)
      brickHead(front,k*1.76,y+.84,1.13)
      sash(rear,'sash-'+k+'-'+y,k*1.81,y)
    }
    for(let i=0;i<8;i++)for(const j of sides){
      const x=k*3.21,y=.56+i*.81
      front.beam(x,y-.39,.024,x+j*.259,y,.024,.068,grey)
      front.beam(x,y+.39,.024,x+j*.259,y,.024,.068,grey)
    }
  }
  east.door({id:'entry',width:1.24,height:2.26,fanlight:'round',fanHeight:.62,paint:'#44362b'})
  sash(east,'stairs',0,5.03,.79,2.27)
  sash(ends[-1],'attic',0,8.49,1.18,1.52)
  const cottage=streetRange({id:'folly-bridge/cottage',period:1907,source,storeys:2,depth:9.31,
    wall:render,eaves:5.63,gableEnds:[-1],roof:{kind:'pitched',rise:2.21,cover:slate},
    inferred:'Limewashed gable from Minn. Window sizes and northern elevation provisional.'},frame(s,380.1,981.13,0,5.64))
  for(const k of sides){
    sash(cottage.front,'upper-'+k,k*1.34,4.22,.86,1.52,2)
    sash(cottage.rear,'upper-'+k,k*1.34,4.22,.86,1.52,2)
    sash(cottage.front,'lower-'+k,k*1.34,1.55,.94,1.65,2)
  }
  cottage.rear.door({id:'entry',width:1.03,height:2.21,paint:'#474333'})
  sash(cottage.ends[-1],'west',0,4.16,1.16,1.47)
  const hut=hippedRange({id:'folly-bridge/hut',period:1907,source,storeys:1,depth:2.87,
    wall:material('wood','#948573'),eaves:2.16,roof:{kind:'hipped',rise:.94,cover:slate},
    inferred:'Position and boarding pitch estimated from west view.'},frame(s,360.8,973.19,-pi/2,3.15))
  sash(hut.front,'light',0,1.35,.85,.94,2,2)
  hut.rear.door({id:'entry',width:.85,height:1.89,kind:'boarded'})
  for(const f of [hut.front,hut.rear,hut.left,hut.right]){
    for(let i=0;i<11;i++)f.course({y:.09+i*.19,height:.024,depth:.061,material:'#766551'})
  }
}

// Minn POX0144468 (1898) and Taunt POX0116624 (1900) show two separate
// hips either side of the open landing. POX0204078 (1911) resolves the
// stair on the left, lettering, balcony and unequal stacks behind them.
function salters(s){
  const source=plate+'POX0144468, POX0116624, POX0204077 and POX0204078, Salter Brothers.'
  const inferred='1907. Retain both photographed wings before the diagonal boathouse. Street side, boarding, court depth and room divisions estimated.'
  const office=hippedRange({id:'folly-bridge/office',period:1907,source,inferred,
    depth:7.34,eaves:7.36,base:-2.48,storeys:2,wall:render,roof:{kind:'hipped',rise:1.85,cover:slate}},
    frame(s,445.28,979.29,-pi/2,15.54,deck))
  const {front,rear,left,right}=office
  for(const [i,x] of [-5.97,-3.1,-.29,2.75,5.86].entries()){
    sash(front,'upper-'+i,x,5.48,1.28,2.12)
    if(i===1||i===4)front.door({id:'entry-'+i,x,height:2.48,width:1.18,kind:'glazed',fanlight:'square',fanHeight:.49})
    else sash(front,'ground-'+i,x,1.88,1.72,2.12,4)
  }
  for(const x of [-3.1,5.86]){
    front.box(x,-.23,.13,1.53,.63,.33,stone)
    front.box(x,-.29,.42,1.64,.49,.29,stone)
  }
  for(const x of [-2.08,0,2.08]){
    sash(left,'upper-'+x,x,5.56,1.18,1.8)
    sash(right,'upper-'+x,x,5.56,1.18,1.8)
    sash(left,'lower-'+x,x,1.82,1.32,1.82)
  }
  for(const y of [.12,3.38,7.29])front.course({y,height:.153,depth:.22,material:ivory})
  rear.door({id:'yard',x:-1.41,sill:-1.38,width:1.51,height:2.38,paired:true})
  for(const x of [-4.83,4.47])stack(front,x,9.12,-3.61,3,grey)

  const wharf=hippedRange({id:'folly-bridge/wharf',period:1907,source,inferred,
    depth:5.46,eaves:6.72,base:-2.43,storeys:2,wall:render,roof:{kind:'hipped',rise:2.07,cover:slate}},
    frame(s,462,987.06,0,18.74))
  for(const [i,x] of [-7.48,-3.16,1.41,6.67].entries()){
    sash(wharf.front,'loft-'+i,x,4.95)
    wharf.front.door({id:'store-'+i,x,width:2.58,height:2.66,kind:'boarded',paint:'#514435',paired:true})
    sash(wharf.rear,'yard-'+i,x,4.89)
  }
  const end=wharf.right
  end.door({id:'upper-entry',x:-1.68,sill:3.18,width:.92,height:2.07,kind:'boarded'})
  end.door({id:'lower-entry',x:.24,width:1.18,height:2.49,kind:'boarded'})
  sash(end,'loft',.24,4.83,1.24,2.32,3,6)
  // Stair falls away from the gable towards the launches.
  end.box(-1.68,3.09,.61,1.3,.18,1.28,iron)
  for(let i=0;i<18;i++)end.box(-1.68,3.13-(i+1)*.175,1.39+i*.231,1.12,.097,.25,'#69513a')
  for(const x of [-2.24,-1.12]){
    end.box(x,1.98,1.18,.1,4.11,.1,iron)
    end.box(x,.45,5.43,.11,1,.11,iron)
    for(const y of [-.17,.92])end.beam(x,3.18+y,1.18,x,y,5.43,.105,iron)
  }
  end.obstacle(-1.68,2.73,1.29,5.46)

  const p=frame(s,462,973.49,pi,18.74)
  const width=p.w,depth=5.4,eaves=6.91,rise=2.26
  const north=building(p,{id:'folly-bridge/salters',period:1907,source,inferred,width,
    depth,eaves,storeys:2,base:-1.4,wall:material('render','#cabc9c'),
    roof:{kind:'hipped',rise,cover:slate}})
  p.block(0,-depth/2,width,depth)
  p.box(0,(eaves-1.4)/2,-depth/2,width-2*facingDepth,eaves+1.4,depth-2*facingDepth,render)
  p.box(0,eaves-.125,-depth/2,width+.16,.18,depth+.16,ivory)
  const river=north.elevation('front',p,{skin:true})
  const yard=north.elevation('yard',face(p,0,-depth,pi),{skin:true})
  const landing=north.elevation('landing',face(p,-width/2,-depth/2,-pi/2),{skin:true,width:depth})
  north.elevation('west',face(p,width/2,-depth/2,pi/2),{skin:true,width:depth})
  const openings=[]
  for(const x of [-5.09,-1.71,1.72,5.12]){
    const y=eaves+.48,z=-.55
    openings.push([[x-.69,z],[x+.69,z],[x+.69,z-1.48],[x-.69,z-1.48]])
    const box=face(p,x,z)
    box.box(0,y+.51,-.83,1.38,1.18,1.34,render)
    box.box(0,y+1.11,-.79,1.55,.13,1.93,slate,0,0,.071)
    const light=north.elevation('dormer-'+openings.length,box,{width:1.38,base:y-.08,top:y+1.1,skin:true,wall:render})
    sash(light,'sash',0,y+.53,1.06,.8,2,2)
  }
  roofPlanes(p,{wings:[{width:width+.21,depth:depth+.21,z:-depth/2,y:eaves,rise,hip:2.76}],openings,colour:slate,thickness:.107})
  for(const [i,x] of [-7.12,-2.58,2.15,7.09].entries()){
    sash(river,'upper-'+i,x,5.06,1.37,1.95)
    sash(river,'lower-'+i,x,1.79,1.37,1.87)
    sash(yard,'yard-'+i,x,5,1.14,1.71)
  }
  for(const x of [-4.57,4.35])stack(p,x,9.92,-2.66,3,grey)
  landing.door({id:'balcony',x:.7,width:1.1,height:2.37,sill:3.31,kind:'glazed'})
  sash(landing,'upper',-1.37,4.63,1.04,1.88)
  rail(landing,0,3.28,1.32,5.28,1.32)
  landing.door({id:'landing',width:1.75,height:2.41,paired:true,kind:'boarded'})
  for(const x of [-2.53,2.53])landing.cyl(x,1.6,1.29,.081,.115,3.21,iron)
  const board=face(p,-9.37,-6.76,-pi/2)
  board.box(0,6.16,.09,4.18,.76,.14,'#293432')
  board.sign('BOAT  SALTER BROS  BUILDERS',0,6.16,.171,4.16,.73,'#293432',ivory)
}

export function follyIsland(s){
  caudwell(s)
  pair(s)
  shirley(s)
  salters(s)
}
