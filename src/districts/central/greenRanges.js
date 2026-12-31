import {material} from '../../architecture/materials.js'
import {face,run,stack,slate,iron,trim,brickHead,groundLevel,sides} from '../../architecture/range.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {fallPipe,eavesGutter} from '../../architecture/roofs/eavesIron.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {ivy} from '../../landscape/shoots.js'
import {marketEdges} from './marketEdges.js'
import {streetRange,projection} from '../../architecture/stoneRange.js'

// OS 1:2500, 1900 (Asset Heritage AHC/10169, fig.3). The north inset
// in the viewer is later: the Omnibus Station replaces the west group
// and the market-side row east of the lane has disappeared.
const source='1900 OS, 38–40 George Street Statement of Significance, fig.3, p.9 (2024).'
const backSource=' Oxford Archaeology, Worcester Street, fig.10 (1900 OS), rear wings. Beaumont yard divisions estimated from later OS north inset.'
const westSource=' Jessop & Cook, The Old School, Heritage and Impact Assessment §2.1 p.6: small cottages before the 1901 school.'
const red=material('brick','#995b45'),stock=material('brick','#ac7756'),
  lime=material('render','#d6c6aa'),stone=material('rubble','#bfae91'),
  tile='#834b38',green='#35483a',blue='#374757',wood='#584331'

const coping=stockSection('green-step',[
  [-.5,-.5],[.335,-.5],[.335,-.447],[.379,-.447],[.379,-.5],
  [.482,-.5],[.5,-.438],[.5,.347],[.489,.391],[-.5,.5]
])(material('ashlar','#baab93'))

function plinth(faces){
  perimeter(faces,{closed:false}).moulding({y:.127,colour:stone,
    profile:[[-.012,-.556],[.078,-.556],[.078,.168],[.066,.18],[.066,.213],
      [.084,.219],[.084,.241],[.078,.247],[.024,.271],[-.012,.271]]})
}

function drain(f,x,h,level=.04){
  fallPipe(f,x,h-.034,groundLevel(f,x,.21)+level,.182,.119)
}

// Taunt's brick row starts with two dark, close-set entries sharing
// a flat hood. Each end has its own back plate and a shaped timber knee.
function hood(f,x,width,y,paint){
  f.box(x,y,.173,width,.141,.379,paint)
  f.box(x,y+.076,.172,width+.064,.031,.418,iron)
  f.box(x,y-.056,.35,width+.021,.046,.052,paint)
  f.box(x,y-.026,.38,width+.034,.018,.026,trim)
  for(const k of sides){
    const u=x+k*(width/2-.111)
    f.box(u,y-.197,.06,.121,.334,.137,paint)
    f.beam(u,y-.338,.105,u,y-.083,.311,.071,paint)
    f.cyl(u,y-.267,.132,.012,.015,.015,iron,6,0,Math.PI/2)
  }
}

function doorstep(f,x,w){
  f.box(x,.002,.187,w+.166,.222,.402,coping)
  // Half-round scraper clears the opening side of the threshold.
  const u=x+(x>0?1:-1)*(w/2+.143),g=groundLevel(f,u,.277)+.103
  for(const z of [.16,.371])f.cyl(u,g+.059,z,.012,.012,.184,iron,9)
  f.box(u,g+.151,.266,.011,.033,.231,iron)
}

function range(id,from,to,depth,eaves,wall,cover,end){
  const rise=Math.min(cover===tile?3.1:2.54,depth*(cover===tile?.409:.305))
  const s=run(...from,...to)
  const {front,rear,ends}=streetRange({
    id:'gloucester-green/'+id,from,to,period:1900,depth,eaves,wall,roof:{rise,cover},
    source:source+(id.startsWith('north-')||/^mews-\d/.test(id)?backSource:'')+(id.startsWith('west-')?westSource:id.startsWith('north')?
      ' Britain from Above EPW024628, later view looking north: three storeys and a common ridge.':''),
    inferred:'Plot divisions approximate. Heights, uses, openings and finishes conjectural.',
    gableEnds:id==='mews-6'?[-1,1]:end?[end]:undefined
  },s)
  eavesGutter(front,s.w,eaves-.034,.182)
  eavesGutter(rear,s.w,eaves-.034,.182)
  // Only the north end of this deep Beaumont plot clears both neighbours.
  if(id==='mews-6'){
    for(const k of [-1,1]){
      const side=ends[k]
      light(side,'stall',k*3.94,2.07,1.39,.89,'fixed',3,2)
      light(side,'loft',k*3.94,3.99,1.03,.93,'casement',2,2)
    }
  }
  if(end){
    const side=ends[end]
    if(id.startsWith('mews-')||id==='east-passage'){
      for(const k of [-1,1])light(side,'stable-'+k,k*depth*.216,2.06,1.06,.84,'fixed',3,2)
      if(eaves>4.5)light(side,'hay',0,3.78,1.13,.85,'casement',2,3)
    }else{
      light(side,'attic',0,eaves+rise*.35,.76,.72,'fixed',2,2)
      light(side,'stair',depth*.216,eaves-1.57,.87,1.17,'casement',2,3)
      if(depth>8.5){
        light(side,'return',-depth*.216,eaves-1.57,1.12,1.36)
        for(const k of [-1,1]){
          light(side,'ground-'+k,k*depth*.216,1.63,1.12,1.45)
          if(eaves>7)light(side,'first-'+k,k*depth*.216,4.22,1.12,1.36)
        }
      }
    }
    for(const k of [-1,1])side.beam(k*(depth/2+.04),eaves-.12,.055,0,eaves+rise-.12,.055,.135,trim)
  }
  plinth([ends[-1],front,ends[1]].filter(Boolean))
  return {front,rear,rise}
}

function light(f,id,x,y,width,height,kind='sash',lights=3,rows=4){
  f.opening({id,x,y,width,height,kind,lights,rows})
}

// A short cross-wing shares the house datum. Stop both slopes at
// the main wall, leaving the adjoining yard recess open to the sky.
function yardWing(rear,id,x,width,depth,h,wall,cover){
  const s=face(rear,x,depth)
  const rise=width*.29
  s.block(0,-depth/2,width,depth)
  const front=projection(rear,id,s,{width,base:-1.42,top:h,depth,wall})
  s.gable(0,h,-depth/2,depth,rise,width,wall,Math.PI/2)
  for(const k of [-1,1]){
    s.box(k*width/4,h+rise/2,-depth/2,width*.58+.12,.14,depth+.19,cover,0,-k*Math.atan2(2*rise,width))
  }
  s.box(0,h+rise,-depth/2,.17,.16,depth+.22,cover)
  return front
}

function cottage(id,from,to,d,h,wall,cover,paint,door,bays,upper,end){
  const {front:f,rear,rise}=range(id,from,to,d,h,wall,cover,end)
  const low=h<5.35,tall=h>7,kind=low?'casement':'sash'
  const head=low?2.12:2.49
  f.door({id:'entry',x:door,width:1.02,height:head-.12-(low?0:.32),paint,
    kind:low?'boarded':'panelled',fanlight:low?null:'square',fanHeight:low?0:.32})
  hood(f,door,1.427,head+.159,low?wood:trim)
  doorstep(f,door,1.02)
  for(const [i,x] of bays.entries()){
    const height=low?1.09:1.51,width=low?1.54:1.28
    light(f,'ground-'+i,x,head-height/2,width,height,kind,low?3:2,low?3:4)
    if(low)f.box(x,head+.095,.012,width+.27,.166,.151,wood)
    else brickHead(f,x,head+.018,width,wall===lime?lime:stock)
  }
  for(const [i,x] of upper.entries()){
    light(f,'chamber-'+i,x,tall?4.22:h-1.44,low?1.28:1.09,low?.98:1.39,kind,low?2:3,low?3:4)
    if(tall)light(f,'upper-'+i,x,h-1.26,.99,1.12,'sash',2,2)
  }
  const hand=door<0?-1:1
  if(id==='north-end'){
    for(const u of [-4.91,-2.36,.21,4.96]){
      light(rear,'parlour-'+u,u,1.62,1.18,1.43)
      light(rear,'bed-'+u,u,4.22,1.04,1.32)
      light(rear,'top-'+u,u,6.76,.94,1.08,'sash',2,3)
    }
    rear.door({id:'service',x:2.76,width:1.1,height:2.1,paint:green,kind:'boarded'})
    light(rear,'landing',2.76,3.48,.85,1.78,'fixed',2,5)
    stack(f,-4.83,h+rise-.14,-d/2,3,red)
  }else{
    light(rear,'yard',hand*d*.14,1.53,1.12,1.11,'casement',2,3)
    light(rear,'back-room',-hand*.94,h-1.41,1.03,1.23,kind,2,4)
    rear.door({id:'service',x:-hand*1.11,width:.93,height:1.98,paint:wood,kind:'boarded'})
    if(id.startsWith('west-')&&d>6.4)light(rear,'stair',hand*1.32,h-1.85,.83,1.01,'casement',2,3)
  }
  drain(f,hand*(f.w/2-.178),h,.105)
  drain(rear,-hand*(f.w/2-.18),h)
  stack(f,-hand*(f.w/2-.59),h+rise-.14,-d/2,2,red)
}

// EPW024628 resolves a narrow upper window per house and chimney
// groups between pairs. The count, door handing and rear fenestration
// are estimates. Split the ridge where the building line changes.
function terrace(id,from,to,d,wings,end){
  const count=wings.length
  const h=8.49
  const {front:f,rear,rise}=range('north-'+id,from,to,d,h,red,slate,end)
  const bay=f.w/count
  for(let i=0;i<count;i++){
    const x=(i+.5)*bay-f.w/2,k=i%2?-1:1
    const door=x-k*bay*.27,room=x+k*.77
    f.door({id:'entry-'+i,x:door,width:1.01,height:2.1,paint:k>0?green:wood,fanlight:'square',fanHeight:.34})
    doorstep(f,door,1.01)
    if(i===0||i===count-1)hood(f,door,1.472,2.767,trim)
    else if(k<0)hood(f,x+bay/2,bay*.46+1.481,2.767,trim)
    for(const [floor,u,y,w,l] of [
      ['ground',room,1.72,1.32,1.68],['first',room,4.52,1.21,1.62],['second',room,7.13,1.12,1.29]
    ]){
      light(f,floor+'-'+i,u,y,w,l)
      brickHead(f,u,y+l/2+.016,w,stock)
    }
    const depth=wings[i]
    if(depth){
      const wing=yardWing(rear,'wash-'+i,-x+k*(bay/2-1.17),2.31,depth,2.74,stock,slate)
      wing.door({id:'yard',x:k*.41,width:.91,height:2.01,paint:wood,kind:'boarded'})
      light(wing,'light',-k*.66,1.61,.57,.76,'fixed',2,2)
    }else{
      rear.door({id:'yard-'+i,x:-door,width:.95,height:2.02,paint:wood,kind:'boarded'})
    }
    for(let j=0;j<3;j++)light(rear,'room-'+i+'-'+j,j===0&&depth?-x-k*1.17:-room,1.56+j*2.7,1.06,1.27,'sash',2,4)
    if(k===1)light(rear,'landing-'+i,-door,5.42,.83,1.27,'casement',2,3)
    if(k===1){
      stack(f,x+bay/2,h+rise-.15,-d/2,4,red)
      drain(rear,-x-bay/2,h)
      drain(f,x+bay/2,h,.105)
    }
  }
  // Three courses of oversailing brick. Stretch the closer under each
  // stack without changing the projection of the individual headers.
  const n=Math.round(f.w/.236),step=f.w/n
  f.box(0,h-.269,.036,f.w,.076,.106,red)
  for(let i=0;i<n;i++)f.box((i+.5-n/2)*step,h-.194,.068,.106,.075,.151,i%5?red:stock)
  f.box(0,h-.122,.087,f.w,.071,.194,red)
}

function store(id,from,to,d,h,wall,x,width,loft,end,wing){
  const {front:f,rear}=range('mews-'+id,from,to,d,h,wall,tile,end)
  f.door({id:'cart',x,width,height:2.76,sill:.04,paired:true,paint:wood,trim:wood,kind:'boarded'})
  f.box(x,2.94,.035,width+.52,.233,.225,wood)
  for(const k of [-1,1]){
    const jamb=x+k*(width/2+.084)
    f.box(jamb,.323,.067,.283,.71,.296,stone)
    for(const y of [.58,2.34])f.box(x+k*width*.365,y,.003,width*.26,.079,.041,iron)
  }
  light(f,'stable',x>0?-f.w*.312:f.w*.312,1.97,1.06,.84,'fixed',3,2)
  if(typeof id==='number'){
    // The notches in the perimeter are the open parts of the
    // Beaumont yards. Put the stable doors in the sheltered recesses.
    let centre=0,span=f.w
    if(wing){
      const [side,w,depth]=wing
      const out=yardWing(rear,'shed',side*(span-w)/2,w,depth,2.94,wall,tile)
      light(out,'vent',0,1.93,1.09,.73,'fixed',3,2)
      centre=-side*w/2
      span-=w
    }
    const k=x>0?1:-1
    rear.door({id:'yard',x:centre+k*(span/2-.82),width:1.11,height:2.1,kind:'boarded',paint:wood})
    light(rear,'stall',centre-k*(span/2-.83),1.88,span<3.6?.85:1.41,.81,'fixed',3,2)
    if(span>5.6)light(rear,'pair',centre,1.88,1.41,.81,'fixed',3,2)
    if(loft)light(rear,'loft',centre,h-.98,1.14,.87,'casement',2,2)
    if(id===5){
      f.door({id:'wicket',x:-k*1.29,width:1.04,height:2.04,kind:'boarded',paint:green})
    }
  }
  if(id==='exchange'){
    rear.door({id:'yard',x:1.72,width:1.28,height:2.21,kind:'boarded',paint:green})
    light(rear,'stall',-1.42,1.93,1.61,1.08,'fixed',3,2)
    for(const u of [-1.42,1.72])light(rear,'loft-'+u,u,4.97,1.08,1.37,'casement',2,3)
  }
  if(id==='worcester'){
    rear.door({id:'yard',x:-1.44,width:1.13,height:2.08,kind:'boarded',paint:wood})
    for(const u of [-3.61,1.09,3.7])light(rear,'yard-'+u,u,1.97,1.06,.84,'fixed',3,2)
  }
  if(loft){
    f.door({id:'hay',x,width:1.32,height:1.05,sill:3.14,paired:true,paint:green,trim:wood,kind:'boarded'})
    f.box(x,4.32,.029,1.67,.152,.211,wood)
  }
}

// OS 1900 (Oxford Archaeology, Worcester Street, fig.10). The broken
// range east of Worcester Street encloses a yard open to the north.
// Hatching runs around the small white rectangle. The sliver between
// the north return and the cottages is interpreted as a passage.
function westYard(){
  cottage('worcester-1',[-37.08,44],[-38.52,50.06],6.1,5.96,red,slate,blue,-1.64,[.93],[-1.46,.93],-1)
  cottage('worcester-2',[-38.52,50.06],[-39.94,56.03],6.1,5.96,stock,slate,green,1.55,[-.93],[-.93,1.55])
  cottage('worcester-3',[-39.94,56.03],[-41.4,62.18],5.82,5.23,lime,tile,wood,-1.51,[.92],[.92])
  // Distances east and north from the SW corner, on the Worcester
  // bearing. Keep the north entrance 1.52 m wide at its narrowest.
  const base=run(-44.59,75.58,-31.19,78.77)
  function stable(id,east,north,yaw,w,depth,h,rise,wall,end){
    const p=face(base,east-base.w/2,-north,yaw)
    p.w=w
    return streetRange({id:'gloucester-green/mews-'+id,depth,eaves:h,wall,
      roof:{rise,cover:tile},gableEnds:[end],period:1900,source:source+backSource,
      inferred:'Passage width, divisions, stall and loft openings, roof heights and materials.'},p)
  }
  function cart(f,x,width,hay){
    f.door({id:'cart',x,width,height:2.76,sill:.04,paired:true,paint:wood,trim:wood,kind:'boarded'})
    f.box(x,2.94,.035,width+.52,.233,.225,wood)
    for(const k of [-1,1]){
      f.box(x+k*(width/2+.084),.323,.067,.283,.71,.296,stone)
      for(const y of [.58,2.34])f.box(x+k*width*.365,y,.003,width*.26,.079,.041,iron)
    }
    if(hay){
      f.door({id:'hay',x,width:1.32,height:1.05,sill:3.14,paired:true,paint:green,trim:wood,kind:'boarded'})
      f.box(x,4.32,.029,1.67,.152,.211,wood)
    }
  }
  function vent(f,x,y=1.97){
    light(f,'stall-'+x+'-'+y,x,y,1.06,.84,'fixed',3,2)
  }
  function wicket(f,x){
    f.door({id:'yard',x,width:1.06,height:2.09,paint:green,kind:'boarded'})
  }
  const half=Math.PI/2
  const west=stable('worcester',0,base.w/2,-half,base.w,6.32,4.75,2.54,red,1)
  cart(west.front,2.48,3.36,true)
  for(const x of [-4.31,-1.78])vent(west.front,x)
  for(const x of [-1.61,1.61])vent(west.ends[1],x)
  vent(west.ends[1],0,4.12)
  wicket(west.rear,.04)
  for(const x of [2.51,5.36])vent(west.rear,x)
  vent(west.rear,1.62,3.82)

  const south=stable('yard',12.505,0,0,12.37,5.86,4.76,2.23,stock,1)
  cart(south.front,-3.84,2.94,true)
  wicket(south.front,3.86)
  for(const x of [-.94,1.31])vent(south.front,x)
  vent(south.front,2.38,3.81)
  for(const x of [-1.36,1.36])vent(south.ends[1],x)
  vent(south.ends[1],0,4.16)
  // The rear is exposed only between the flanking stables.
  wicket(south.rear,4.96)
  vent(south.rear,2.59)
  vent(south.rear,3.77,3.77)

  const lane=stable('lane',17.5,11.73,half,11.74,6.3,5.08,2.32,red,1)
  cart(lane.front,.79,3.04,true)
  for(const x of [-4.41,-2.36,4.16])vent(lane.front,x)
  for(const x of [-3.44,4.16])vent(lane.front,x,3.87)
  for(const x of [-1.62,1.62])vent(lane.ends[1],x)
  vent(lane.ends[1],0,4.16)
  wicket(lane.rear,4.64)
  vent(lane.rear,2.25)
  vent(lane.rear,3.43,4.02)

  const back=stable('return',9.52,17.6,Math.PI,3.36,6.94,3.76,1.86,stone,1)
  back.front.door({id:'cart',width:2.36,height:2.59,paired:true,paint:wood,kind:'boarded'})
  back.front.box(0,2.84,.02,2.79,.21,.21,wood)
  vent(back.rear,0)
  for(const x of [-1.94,.96])vent(back.ends[1],x)

}

// The short range south of the Blue Pig turns onto Red Lion Square.
// The rear court, narrow plot and setback by the "School" label follow
// fig.10. The label alone does not identify the occupant of each plot.
function eastRange(){
  // Fig.10 has two unhatched spaces that the later OS inset fills.
  // Keep the Red Lion Square court open and put the cart doors at
  // the inner end of the long strip beside the school.
  function plot(id,from,to,depth,eaves,wall,cover,gableEnds){
    const rise=Math.min(2.58,depth*(cover===tile?.39:.31))
    const house=streetRange({
      id:'gloucester-green/'+id,period:1900,from,to,depth,eaves,wall,gableEnds,
      roof:{rise,cover},source:source+' Oxford Archaeology, Worcester Street fig.10, 1900 OS: court, passage and school.'+
        (id==='east'?' Bellamy POX0102986 (1900), probable pale three-storey house beyond the pens.':''),
      inferred:'Court divisions and eastern boundary approximate. Heights, rooflines, openings and uses inferred.'
    })
    if(id!=='east-yard')house.front.box(0,eaves-.11,.13,house.front.w,.12,.12,iron)
    if(id!=='east')house.rear.box(0,eaves-.11,.13,house.rear.w,.12,.12,iron)
    return house
  }

  // Set the long range behind the little market-side building. The
  // truncated plot on the street side broadens towards the south.
  const square=plot('square',[92.41,84.51],[92.74,95.9],4.43,7.53,stock,slate,[-1])
  const court=square.front
  court.door({id:'entry',x:-3.98,width:1.16,height:2.18,paint:green,fanlight:'square',fanHeight:.39})
  court.box(-3.98,2.79,.09,1.77,.17,.44,trim)
  court.course({y:.19,height:.61,z:.013,depth:.09,material:stone})
  for(const x of [-3.98,-1.36,1.31,3.96]){
    if(x!==-3.98)light(court,'lower-'+x,x,1.77,1.32,1.74)
    light(court,'upper-'+x,x,4.45,1.16,1.51)
    light(court,'attic-'+x,x,6.56,1.01,1.02,'sash',2,3)
  }
  for(const y of [1.73,4.45,6.56]){
    light(square.ends[-1],'square-'+y,0,y,1.59,y===6.56?1.02:1.61)
    light(square.rear,'east-'+y,3.06,y,1.07,y===6.56?1.02:1.41)
  }
  light(square.rear,'landing',-2.78,6.56,.93,.94,'casement',2,2)
  stack(court,4.76,8.79,-2.21,3,red)
  const returnWing=yardWing(square.rear,'return',-2.67,5.99,3.85,4.01,red,tile)
  for(const x of [-1.48,1.48])light(returnWing,'east-'+x,x,1.97,1.45,1.79,'casement',3,4)

  const lodge=plot('square-lodge',[85.49,91.64],[85.65,96.1],4.71,3.24,stone,tile,[-1])
  lodge.front.door({id:'entry',x:1.11,width:.94,height:2.02,kind:'boarded',paint:green})
  light(lodge.front,'market',-.86,1.59,1.72,1.21,'casement',3,3)
  light(lodge.ends[-1],'court',0,1.59,1.72,1.21,'casement',3,3)
  light(lodge.rear,'yard',0,1.98,1.25,.83,'fixed',3,2)

  // Two ridges across the deep plot. Only the outer walls face the
  // market and rear yard. Both southern gables overlook the passage.
  const east=plot('east',[85.65,96.1],[85.88,105.62],7.25,8.52,lime,slate,[-1,1])
  const f=east.front
  f.door({id:'entry',x:-3.41,width:1.18,height:2.23,paint:wood,fanlight:'square',fanHeight:.41})
  for(const x of [-2.94,.14,3.01])light(east.rear,'attic-'+x,-x,7.29,1.02,1.17,'sash',2,3)
  // The hoardings obscure the foot of the wall. Retain a clear
  // pavement and only the framed board between the window rows.
  for(const x of [-2.24,2.53]){
    light(f,'first-'+x,x,4.42,1.32,1.51,'casement',3,3)
    light(f,'top-'+x,x,7.39,1.28,1.31,'casement',3,3)
  }
  light(f,'ground',-.79,1.72,1.42,1.64)
  light(f,'shop',2.53,1.72,1.98,1.64,'fixed',4,4)
  f.box(-2.08,5.94,.069,4.14,.95,.158,wood)
  f.box(-2.08,5.94,.148,3.94,.77,.033,'#b6a586')
  f.cyl(.22,4.21,.12,.056,.062,8.54,iron,7)
  stack(f,-3.71,10.58,-3.62,4,red)
  light(east.ends[-1],'court',0,6.86,1.06,1.28)
  light(east.ends[-1],'stair',-2.29,3.98,.92,1.36)
  for(const x of [-1.77,1.77]){
    light(east.ends[1],'upper-'+x,x,4.62,1.12,1.47)
    light(east.ends[1],'top-'+x,x,7.15,1,1.22)
  }
  light(east.ends[1],'passage',0,1.9,1.32,.97,'fixed',3,2)
  const back=plot('east-yard',[92.9,95.92],[93.13,105.44],6.68,5.68,stock,slate,[1])
  back.ends[1].door({id:'entry',x:-1.53,width:1.08,height:2.08,paint:wood,kind:'boarded'})
  light(back.ends[1],'kitchen',1.37,1.69,1.48,1.24,'casement',3,3)
  light(back.ends[1],'upper',0,4.19,1.14,1.36)
  for(const x of [-3.17,0,3.17]){
    light(back.rear,'lower-'+x,x,1.74,1.21,1.31,'casement',3,3)
    light(back.rear,'upper-'+x,x,4.21,1.07,1.25)
  }
  const passage=plot('east-passage',[99.81,105.28],[99.91,109.1],2.56,3.58,stock,slate,[1])
  passage.front.door({id:'cart',width:2.48,height:2.79,sill:.04,paint:wood,trim:wood,kind:'boarded',paired:true})
  passage.front.box(0,2.96,.03,2.92,.211,.22,wood)
  light(passage.ends[1],'vent',0,2.31,.95,.64,'fixed',3,2)
  light(passage.rear,'yard',0,2.12,1.27,.85,'fixed',3,2)

  // Tall multi-light windows interpret the school label. Stop short
  // of the separate Girls’ Friendly Society yard to the south.
  const school=plot('setback',[86.39,109.74],[86.83,117.78],11.14,5.82,stone,tile,[-1,1])
  for(const side of [-1,1]){
    const g=school.ends[side]
    for(const x of [-3.54,0,3.54]){
      light(g,'hall-'+x,x,3.27,1.89,3.17,'casement',3,6)
      g.box(x,4.99,.022,2.24,.23,.16,stock)
    }
    light(g,'roof',0,6.63,1.24,.89,'fixed',3,2)
  }
  school.front.door({id:'entry',x:-2.57,width:1.44,height:2.43,paint:blue,paired:true,fanlight:'square',fanHeight:.47})
  school.front.box(-2.57,3.17,.092,2.09,.22,.49,trim)
  for(const x of [-.1,2.58])light(school.front,'hall-'+x,x,3.27,1.89,3.17,'casement',3,6)
  school.rear.door({id:'yard',x:-2.54,width:1.15,height:2.18,kind:'boarded',paint:wood})
  light(school.rear,'hall',1.14,3.27,2.56,3.17,'casement',4,6)
  stack(school.front,3.27,8.21,-5.57,2,red)
}

// Taunt POX0116265 (1890–1900), looking west along the covered
// settling room towards the trees beyond Worcester Street. On the
// right three pale points step down towards the plain end house.
// Match them to the central plots by the gap before the brick row.
// Turn the ridge across the street frontage, retaining both OS corners.
function pointedCottage(id,from,to,d,h,rise,wall,hand,wide){
  const line=run(...from,...to),w=line.w
  const side=face(line,-w/2,-d/2,-Math.PI/2)
  side.w=d
  const {ends}=streetRange({
    id:'gloucester-green/west-'+id,period:1900,depth:w,eaves:h,wall,
    roof:{rise,cover:slate},gableEnds:[-1,1],
    source:source+westSource+' Taunt POX0116265 and POX0087580, pale gables, loft lights and broad glazing.',
    inferred:'Plot assignments, board and door positions, rear elevations and roof covering.'
  },side)
  const f=ends[1],rear=ends[-1]
  const door=hand*(w/2-.91)
  f.door({id:'entry',x:door,width:1.04,height:2.09,paint:hand>0?wood:green,kind:'boarded'})
  hood(f,door,1.419,2.371,wood)
  doorstep(f,door,1.04)
  const shop=-hand*.82
  light(f,'ground',shop,1.54,wide?3.12:2.12,1.49,'fixed',wide?5:3,4)
  f.course({y:.22,height:.61,z:.016,depth:.11,material:stone})
  f.course({y:2.72,height:.16,z:.048,depth:.17,material:wood})
  if(wide){
    // The centre has a long, dark run of glazing and a narrow board over
    // the ground-floor lights. No lettering can be read from the market.
    f.box(shop,2.48,.087,3.36,.29,.137,green)
    f.box(shop,2.63,.118,3.53,.063,.24,wood)
    for(const k of [-1,1])f.box(shop+k*1.62,1.49,.075,.111,1.75,.142,wood)
    light(f,'chamber',0,4.06,w-1.48,1.41,'casement',6,3)
  }else{
    for(const k of [-1,1])light(f,'chamber-'+k,k*w*.22,4.04,id===5?1.52:1.19,1.39,'casement',id===5?3:2,3)
  }
  light(f,'loft',hand*.19,h+.88,wide?1.04:1.32,wide?1.05:1.26,'casement',2,3)
  for(const k of sides){
    f.beam(k*(w/2+.04),h-.06,.072,0,h+rise-.02,.072,.15,wood)
    f.beam(k*(w/2+.04),h-.074,.151,0,h+rise-.034,.151,.041,trim)
    f.beam(k*(w/2-.089),h-.099,.116,0,h+rise-.209,.116,.034,wood)
  }
  // Each valley drains to one hopper shared at the party line.
  if(id!==5){
    const x=w/2-.09
    f.cyl(x,h-.231,.184,.193,.089,.249,iron,4,0,0,Math.PI/4)
    f.box(x,h-.103,.182,.299,.044,.287,iron)
    drain(f,x,h-.209,.105)
  }
  rear.door({id:'yard',x:-door,width:.94,height:2,kind:'boarded',paint:wood})
  light(rear,'kitchen',hand*.91,1.61,1.37,1.18,'casement',2,3)
  light(rear,'upper',hand*.41,4.02,1.59,1.34,'casement',3,3)
  light(rear,'attic',0,h+.74,.86,.98,'casement',2,2)
  if(!wide)stack(f,hand*.34,h+rise-.47,-d+.88,2,red)
}

// OS 1900, Oxford Archaeology, Worcester Street fig.10. The north face
// runs down to Chain Alley. The narrow range steps deeper at the east,
// leaving two small courts between it and the George Street shops.
function dispensaryRoad(){
  const alley=[-16.38,128.44],bend=[-23.15,127.59],pale=[-28.38,126.93]
  const yard=[-39.63,125.53],end=[-49.05,124.35]
  function plot(id,from,to,depth,eaves,rise,wall,cover,gableEnds){
    const house=streetRange({id:'gloucester-green/dispensary-'+id,from,to,depth,eaves,wall,
      period:1900,roof:{rise,cover},gableEnds,
      source:source+' Worcester Street fig.10. Minn POX0102991, 20 July 1911 (thumbnail, southwest corner).',
      inferred:'Interpret the pitched roofs and pale middle frontage as standing in 1900. Plot divisions, openings, chimneys and finishes approximate.'})
    const f=house.front
    f.box(0,eaves-.12,.151,f.w,.127,.131,iron)
    f.cyl(f.w/2-.16,eaves/2-.06,.132,.056,.056,eaves-.12,iron,8)
    f.course({y:.16,height:.55,z:.02,depth:.11,material:stone})
    return house
  }
  const corner=plot('alley',alley,bend,5.03,5.37,1.87,red,tile,[-1])
  corner.front.door({id:'door',x:-2.14,width:1.04,height:2.11,paint:green})
  light(corner.front,'shop',.91,1.59,2.71,1.48,'fixed',4,4)
  for(const x of [-1.81,1.62]){
    light(corner.front,'upper-'+x,x,3.96,1.08,1.43)
    light(corner.rear,'yard-'+x,x,3.96,.96,1.22,'casement',2,3)
  }
  const side=corner.ends[-1]
  side.door({id:'passage',x:-1.26,width:1.11,height:2.07,kind:'boarded',paint:wood})
  light(side,'stair',.97,2.88,.93,1.69)
  light(side,'loft',0,6.08,.74,.75,'casement',2,2)
  stack(corner.front,2.62,7.06,-2.54,2,red)

  const middle=plot('limewash',bend,pale,3.81,5.69,1.48,lime,slate)
  middle.front.door({id:'door',x:1.69,width:.94,height:2.09,kind:'boarded',paint:blue})
  light(middle.front,'ground',-.96,1.59,1.48,1.53)
  light(middle.front,'first',-.96,4.14,1.29,1.46)
  light(middle.rear,'landing',.28,3.72,.92,1.14,'casement',2,3)
  middle.rear.door({id:'yard',x:-1.58,width:1.01,height:2,kind:'boarded',paint:wood})
  stack(middle.front,1.86,6.98,-1.92,2,stock)

  const pair=plot('court',pale,yard,2.77,5.13,1.37,stock,slate)
  for(const k of [-1,1]){
    const f=pair.front,x=k*3.62
    f.door({id:'house-'+k,x:k*1.13,width:1.01,height:2.11,paint:k<0?green:wood})
    light(f,'lower-'+k,x,1.53,1.28,1.46)
    light(f,'upper-'+k,x,3.89,1.13,1.32)
    pair.rear.door({id:'yard-'+k,x:k*1.78,width:1,height:2.04,paint:wood,kind:'boarded'})
    light(pair.rear,'back-'+k,x,3.86,1.16,1.22,'casement',2,3)
    stack(f,k*4.71,6.31,-1.39,2,red)
  }
  const shed=plot('cart',yard,end,2.98,3.53,1.42,stone,tile,[-1,1])
  shed.front.door({id:'cart',x:-2.59,width:2.65,height:2.69,paired:true,paint:wood,kind:'boarded'})
  shed.front.box(-2.59,2.98,.056,3.03,.22,.23,wood)
  for(const x of [.19,2.98])light(shed.front,'high-'+x,x,2.11,1.57,.88,'fixed',3,2)
  for(const k of [-1,1]){
    light(shed.rear,'stall-'+k,k*2.36,2.16,1.04,.73,'fixed',3,2)
    light(shed.ends[k],'vent',0,3.91,.65,.48,'fixed',2,2)
  }
}

// POX0143907, 1900, looking east. Match the near-blank gable,
// unequal boarded lights and the low slate pitch to the fork of
// Gloucester Lane. The identification of this particular plot is
// tentative. The lane-side door is out of view.
function fork(){
  const {front:f,rear,ends}=streetRange({id:'gloucester-green/fork',period:1900,
    from:[-18.46,27.64],to:[-18.46,34.204],depth:5.91,eaves:4.514,
    wall:material('render','#b7ac92'),roof:{rise:1.776,cover:slate},gableEnds:sides,
    source:source+' POX0143907, Gloucester Green, 1900, looking east.',
    inferred:'Position at the fork, rear and flank openings, colours and measurements.'})
  perimeter([ends[-1],f,ends[1]],{closed:false}).moulding({y:2.775,colour:stone,
    profile:[[0,-.069],[.099,-.069],[.132,-.034],[.132,.02],[.018,.063],[0,.063]]})
  plinth([ends[-1],f,ends[1]])
  for(const [x,w,h,head] of [[-1.456,1.282,1.424,2.147],[1.836,.941,1.096,1.977]]){
    light(f,'upper-'+x,x,3.581,1.116,1.284,'sash',2,3)
    f.aperture({part:'shutter-'+x,x,width:w,base:head-h,top:head})
    f.box(x,head-h/2,-.144,w,h,.117,wood)
    const n=x<0?4:5
    for(let i=0;i<n;i++){
      const t=head-h*(i+.5)/n
      f.box(x,t,-.064,w-.009,h/n-.008,.044,material('wood',i%2?'#726251':'#67594c'))
      for(const k of sides)f.cyl(x+k*(w/2-.074),t,-.04,.009,.011,.009,iron,6,0,Math.PI/2)
    }
    f.box(x,head+.097,.028,w+.262,.192,.207,stone)
    f.box(x,head-h-.049,.059,w+.159,.094,.24,coping)
  }
  for(const k of sides){
    light(rear,'kitchen-'+k,k*1.95,1.457,1.132,1.147,'casement',2,3)
    light(rear,'room-'+k,k*1.95,3.514,1.06,1.237)
  }
  rear.door({id:'yard',width:1.016,height:2.06,kind:'boarded',paint:wood})
  ends[1].door({id:'lane',x:1.76,width:1.02,height:2.041,kind:'boarded',paint:green})
  light(ends[1],'landing',-.94,3.378,.896,.966,'casement',2,2)
  eavesGutter(f,f.w,4.465,.182)
  drain(f,3.597,4.499)
  stack(f,.012,6.225,-2.956,3,red)

  const lodge=range('garden-lodge',[-35.32,18.67],[-35.32,26.99],4.98,3.19,stone,tile,1)
  lodge.front.door({id:'cart',x:-1.91,width:2.89,height:2.54,kind:'boarded',paired:true,paint:wood})
  light(lodge.front,'stall',1.687,1.97,1.431,.813,'fixed',3,2)
  lodge.rear.door({id:'yard',x:-2.21,width:1.148,height:2.04,kind:'boarded',paint:green})
  light(lodge.rear,'stable',.687,1.81,1.371,.909,'fixed',3,2)
  ivy(lodge.front,[[3.67,1.74,.039,.882,1.681],[3.167,2.628,.039,1.68,.524]])
  const workshop=range('lane-shop',[-2.68,32.86],[9.16,31.17],6.314,3.73,stock,tile,-1)
  for(const [i,x] of [-4.33,-1.63,4.05].entries())
    light(workshop.front,'work-'+i,x,1.936,1.85,1.491,'fixed',4,3)
  workshop.front.door({id:'doors',x:1.194,width:2.307,height:2.649,kind:'boarded',paint:wood,paired:true})
  workshop.rear.door({id:'garden',x:-3.64,width:1.181,height:2.177,kind:'boarded',paint:green})
  for(const x of [-.94,2.641])light(workshop.rear,'garden-'+x,x,1.78,1.488,1.374,'casement',3,3)
  drain(workshop.front,-5.72,3.73)
}

export function greenRanges(s){
  marketEdges(s)
  fork()
  dispensaryRoad()
  westYard()
  eastRange()
  // Worcester Street fig.10, 1900. The straight western tip on the
  // registered scan runs into the road bend and Gloucester Lane.
  // Shorten and turn the end plots to follow the surveyed junctions.
  cottage('west-1',[-18,40],[-12.41,41.98],4.81,4.61,stone,tile,blue,-1.52,[.91],[.68],-1)
  cottage('west-2',[-12.41,41.98],[-5.06,42.88],6.17,7.72,lime,slate,green,0,[-1.83,1.83],[-1.83,1.83])
  pointedCottage(3,[-5.06,42.88],[.77,43.59],6.28,5.86,3.38,lime,-1,false)
  pointedCottage(4,[.77,43.59],[6.9,44.33],6.64,5.53,3.46,material('render','#e0d3b9'),1,true)
  pointedCottage(5,[6.9,44.33],[14.42,45.23],6.78,5.19,3.52,lime,-1,false)
  cottage('west-6',[14.42,45.23],[21,46.03],5.74,5.19,lime,slate,wood,-1.32,[.98],[.56],1)

  // The street line climbs from the mouth of the lane to the break
  // near the last four bays. The corner is clipped to clear Gloucester
  // Street. Estimate the returns where the rear hatch meets lettering.
  terrace('west',[26.21,46.93],[43.36,49.08],6.27,[3.14,0,0,2.28],-1)
  terrace('middle',[43.36,49.08],[60.49,51.25],8.56,[1.48,0,1.54,0])
  terrace('east',[60.49,51.25],[77.84,52.26],8.97,[0,1.7,2.16,0])
  cottage('north-end',[77.84,52.26],[89.91,52.96],8.86,7.93,red,slate,green,-3.72,
    [-.12,3.84],[-3.72,-.12,3.84],1)

  // The later OS north inset also shows these short rear buildings.
  // Interpret the wider openings as cart entries with hay doors above.
  store(1,[20.81,31.83],[26.31,32.46],5.02,4.81,red,-.81,2.94,true,-1,[1,2.51,3.09])
  store(2,[26.31,32.46],[31.54,33.02],4.98,4.66,stock,.79,2.78,true,null,[-1,2.36,2.95])
  store(3,[31.54,33.02],[38.18,33.68],4.65,4.22,red,-1.1,3.41)
  store(4,[38.18,33.68],[45.88,34.59],4.73,3.57,stone,1.32,3.48)
  store(5,[45.88,34.59],[55.62,35.53],4.43,4.21,stock,-1.86,3.72,false,null,[1,3.89,4.13])
  store(6,[55.62,35.53],[62.39,36.31],11.32,5.12,red,-1.06,3.38,true)
  store(7,[62.39,36.31],[69.54,37.11],7.57,4.61,stone,1.21,3.21)
  store(8,[69.54,37.11],[76.88,37.38],4.39,4.33,stock,1.3,3.45,false,null,[1,3.63,4.18])
  store(9,[76.88,37.38],[83.91,37.63],4.61,4.59,red,-1.2,3.34,true,1,[-1,3.88,4.61])
  // Store beside the exchange. The hall's western return forms its east wall.
  store('exchange',[-4.31,123.75],[-11,123.76],6.8,6.83,red,-1.05,3.01,true,1)
}
