import {flatArch} from '../../architecture/masonry/brickwork.js'
import {stockLoft} from '../../architecture/geometry/stock.js'
import {crossGable} from '../../architecture/gable.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,gradedSill,groundLevel,pi,sides,arch} from '../../architecture/range.js'
import {facingDepth,panels} from '../../core/facade.js'
import {retain} from '../../core/placement.js'

// Observatory Street c.1901. OS XXXIII.15.6 (1876, POX0081500) and
// the registered Jericho 25-inch sheet. The terrace facing the long
// gardens survives. Google, May 2026, SnqOx7j3smLcnJVo2T8Ivw, shows
// the three-part upper lights, No 67's extra light and the square of
// paving between the two canted bays. Paint and glazing bars inferred.
const slate='#54535a',red='#a16148',lime='#e1d3b8',iron='#333530'
const stock='#b29b73',stone='#c4b399',brick=material('brick',red)
const cottages={period:1901,source:'OS Jericho 25-inch, POX0081500, WMRA Adelaide and Observatory Streets, Kingston Road.',
  inferred:'Lost elevations, colours, positions of kitchen lights and service doors.'}

// The grade can fall over a metre from a shop to its service alley.
export function footing(p,depth){
  return Math.min(-.96,groundLevel(p,0,-depth)-.63,
    ...sides.map(k=>groundLevel(p,k*p.w/2,-depth)-.63))
}

// Each roof ends on the party line and takes the plot's own level.
export function cottageRange(p,id,depth,eaves,rise,wall,cover=slate,evidence=cottages,rearWall=wall){
  const width=p.w,base=footing(p,depth)
  const model=building(p,{id,...evidence,width,depth,eaves,base,wall,roof:{type:'pitched',rise,cover}})
  p.box(0,(eaves+base)/2,-depth/2,width,eaves-base,depth-2*facingDepth,wall)
  p.block(0,-depth/2,width,depth)
  const front=model.elevation('front',p,{skin:true})
  const rear=model.elevation('rear',face(p,0,-depth,pi),{skin:true,wall:rearWall})
  for(const k of sides){
    p.gable(k*(width/2-.09),eaves,-depth/2,.18,rise,depth,wall)
    p.box(0,eaves+rise/2,-depth/2+k*depth/4,width,.14,Math.hypot(rise,depth/2)+.23,
      cover,0,0,k*Math.atan2(2*rise,depth))
    p.box(0,eaves-.096,k>0?.046:-depth-.046,width,.151,.165,iron)
  }
  p.box(0,eaves+rise,-depth/2,width,.16,.18,cover)
  return {model,front,rear}
}

export function sash(f,id,x,y,width,height,lights=3,rows=4){
  f.opening({id,x,y,width,height,kind:'sash',lights,rows})
}

export function rainpipe(f,x,h){
  const low=groundLevel(f,x)
  f.cyl(x,(h+low)/2+.025,.077,.046,.046,h-low-.21,iron,7)
  for(const y of [low+.37,h-.28])f.cyl(x,y,.077,.066,.066,.084,iron,7)
  f.beam(x,low+.16,.077,x,low+.074,.225,.097,iron)
}

export function chimney(p,x,z,ridge,n=4){
  const run=n*.335+.12
  p.box(x,ridge-.08,z,.616,2.38,run,brick)
  for(const y of [.902,1.108])p.box(x,ridge+y,z,.721,.13,run+.12,brick)
  for(let j=0;j<n;j++){
    const v=z+(j-(n-1)/2)*.335
    p.cyl(x,ridge+1.423,v,.108,.128,.51,'#a86546',8)
    p.cyl(x,ridge+1.665,v,.126,.126,.064,'#a86546',8)
  }
  p.flue(x,ridge+1.697,z+(n%2?0:.1675))
}

function parlour(front,x){
  front.bay({id:'parlour',x,width:2.32,frontWidth:1.13,projection:.819,
    base:-.32,top:2.877,plinth:red,surround:lime,y:1.715,height:1.69,
    lights:1,columns:2,returnLights:1,returnColumns:1,rows:2,
    roof:{y:2.95,out:.112,colour:slate,ridge:[[-.435,3.425,0],[.435,3.425,0]]}})
  front.obstacle(x,.195,2.07,.39)
  front.obstacle(x,.59,1.465,.427)
}

function observatoryBay(p,front,no,h){
  const hand=no%2?1:-1,x=-hand*p.w*.175,door=hand*(p.w/2-.858)
  parlour(front,x)
  for(const k of [-1,0,1])sash(front,'room-'+(k+1),x+k*.738,h-.984,k?.475:.889,1.49,k?1:2,2)
  if(no===67)sash(front,'box-room',door,h-.984,.774,1.49,1,2)
  const sill=gradedSill(front,door,1.01,.179)
  front.door({id:'entry',x:door,width:1.016,sill,height:2.075,
    paint:hand>0?'#2b3934':'#583630',trim:lime,fanlight:'round',fanHeight:.611})
  arch(front,door,sill+2.17,.577,.55,.009,.108,stock)
  p.box(door,sill-.099,.135,1.179,.188,.415,stone)
}

// Pale headers punctuate red work along Observatory and Adelaide, dark
// blue in the Walton cottages. Continue each third course in red up to
// the same skewbacks. Infer the intermediate courses and the closers.
// Google Apr 2026 cGEYGhjeKmrioBCCcD-1Pg and mp-w73ciFnIM36oef2RyLA.
const chequerBrick=stockLoft('walton-facing',[-.5,.5].map(z=>{
  const w=z<0?.5:.493,h=z<0?.5:.485
  return [[-w,-h,z],[w,-h,z],[w,h,z],[-w,h,z]]
}))
export function chequer(f,h,tint=stone,base=.495){
  const stops=[]
  for(let row=0;;row++){
    const y=base+.228*row
    if(y+.069>h-.16)break
    stops.push([...f.courseStops(y,y+.069)].filter(o=>
      y+.073>o.y-o.height/2-.102&&y<o.y+o.height/2+.315))
  }
  // Preserve the jambs and the larger cut through each gauged head.
  const low=base-.0035,high=low+.228*stops.length
  const holes=f.cut.openings.filter(o=>o.head>low&&o.bottom<high)
    .map(o=>({...o,bottom:Math.max(o.bottom,low),head:Math.min(o.head,high)}))
  if(f.cut(0,(low+high)/2,f.w,high-low)>=0)throw Error('Chequer outside the cut leaf')
  const draw=retain(f,'walton-chequer',1600),bed=material('render','#9a836f')
  const header=chequerBrick(material('brick',tint))
  const field=[red,'#985941','#a46249','#9c5a44','#a0634c'].map(c=>chequerBrick(material('brick',c)))
  panels(f.w,low,high,holes,(x,y,w,h)=>{
    draw.box(x,y,-(facingDepth+.005)/2,w,h,facingDepth-.005,bed)
    const left=x-w/2,right=x+w/2,bottom=y-h/2,top=y+h/2
    for(let i=Math.max(0,Math.floor((bottom-low)/.076));low+i*.076<top-1e-7;i++){
      const foot=low+i*.076,b=Math.max(bottom,foot+.0035),t=Math.min(top,foot+.0725)
      if(t-b<.001)continue
      // Every fourth header changes colour, starting 160 mm from the
      // plot edge. Lap the stretchers by a quarter brick over headers.
      const row=Math.floor(i/3),first=2+2*(row%2),step=i%3===0?.114:.228
      const start=-f.w/2-.072-[0,.057,.171][i%3]
      for(let j=Math.floor((left-start)/step);start+j*step<right-1e-7;j++){
        const front=start+j*step+.004,l=Math.max(left,front),r=Math.min(right,front+step-.008)
        if(r-l<.001)continue
        const special=i%3===0&&j>=first&&(j-first)%4===0&&front<f.w/2-.176&&
          !stops[row].some(o=>Math.abs(front+.053-o.x)<.212+o.width/2)
        const clay=field[(i*i+3*j+j%3)%field.length]
        draw.box((l+r)/2,(b+t)/2,-.0025,r-l,t-b,.005,special?header:clay)
      }
    }
  })
}

export function gauged(f,x,y,width,field=red,stonework=lime){
  flatArch(f,{positions:[{x,y}],width,field,brick:stonework,rows:4,splay:.129})
}

export function cottageDoor(f,x,paint,round=false,rise=.235){
  const width=.963,sill=gradedSill(f,x,width,rise)
  const fanHeight=round?.564:.224
  f.door({id:'entry',x,sill,width,height:1.989,paint,trim:lime,
    fanlight:round?'round':'square',fanHeight})
  const n=Math.ceil(rise/.19)
  for(let j=0;j<n;j++){
    const length=.317+.252*j,top=sill-.017-j*rise/n
    f.box(x,top-.126,length/2,1.136,.25,length,stone)
  }
  return sill+1.989+fanHeight
}

// A half-width washhouse leaves the kitchen door looking down its strip
// of flags. Where the return is two storeys the landing light faces out
// above its own door. The length comes from the individual plot schedule.
export function serviceWing(model,p,d,length,k,{height=2.83,wall=brick,width=2.05}={}){
  const depth=length,base=Math.min(footing(p,d),footing(p,d+length)),id='kitchen',rise=.65
  const x=k*(p.w/2-width/2-.099)
  const f=face(p,x,-d-depth,pi)
  const side=face(p,x-k*width/2,-d-depth/2,-k*pi/2)
  const sill=gradedSill(f,0,.877,.156)
  // Keep the upstairs opening and lintel above the door on rising plots.
  height+=Math.max(0,sill-.371)
  const end=model.elevation(id,f,{width,base,top:height,wall,skin:true})
  const light=model.elevation('scullery',side,{width:depth,base,top:height,wall,skin:true})
  f.box(-k*facingDepth/2,(base+height)/2,-(depth+facingDepth)/2,width-facingDepth,
    height-base,depth-facingDepth,wall)
  f.block(0,-depth/2,width,depth)
  f.gable(0,height,-depth/2,depth,rise,width,wall,pi/2)
  for(const j of sides)f.box(j*width/4,height+rise/2,-depth/2,Math.hypot(width/2,rise)+.13,
    .12,depth+.12,slate,0,-j*Math.atan2(2*rise,width))
  f.box(0,height+rise,-depth/2,.132,.119,depth+.16,slate)
  end.door({id:'service-door',sill,width:.877,height:1.943,kind:'boarded',paint:'#414439'})
  end.box(0,sill-.105,.15,1.09,.189,.311,stone)
  if(height>4)sash(end,'upper',0,height-1.067,.942,1.209,2)
  const n=length>5?2:1
  for(let j=0;j<n;j++){
    const u=length*((j+.5)/n-.5)
    light.opening({id:'casement-'+j,kind:'casement',x:u,y:1.583+groundLevel(light,u),width:.911,height:1.086,lights:2,rows:3})
  }
  light.box(0,height-.054,.081,length,.104,.146,iron)
  rainpipe(light,k*(depth/2-.173),height)
}

function backRooms(model,p,rear,d,h,wing,hand){
  const x=-hand*(p.w/2-1.064)
  sash(rear,'back-room',x,h-1.24,1.03,1.33,2)
  if(h>7.5)sash(rear,'stair',x,4.12,.88,1.36,2)
  rear.door({id:'yard',x,width:.887,sill:gradedSill(rear,x,.887,.134),height:1.956,
    paint:'#4d4737',kind:'boarded',fanlight:'square',fanHeight:.257})
  if(wing)serviceWing(model,p,d,wing,-hand,{height:wing>4.1?4.69:2.85,width:Math.min(p.w*.48,2.16)})
  else sash(rear,'kitchen',-x,1.525,1.043,1.294,2)
}

// The pre-1930 Lord Napier at 48–49 is the low beerhouse on the early
// plan. Its later five-window upper storey and balconies are omitted.
function napier(front,h){
  front.shop({name:'LORD NAPIER',id:'bar',width:front.w-.08,tint:'#284238',trade:'pub',entry:-1})
  for(const k of sides)sash(front,'upper-'+k,k*1.064,h-1.04,.953,1.137)
}

// Doors face the lane. The unobstructed length of wall above each door
// on the chequered plots is characteristic. The stucco opposite has a
// paired upper rhythm and a single narrow round-headed entrance below.
// Google Apr 2026 cGEYGhjeKmrioBCCcD-1Pg and 0NQFly2uZuD0I8yYvgkvyQ.
// St John's north is partly rebuilt (Jun 2022 xPNBbUSXhCkR-Y_Nd73C6w).
// The small houses there borrow contemporary forms from Observatory.
export function cottage(p,{street,no,style,d,h,wing=0,exposed=false}){
  const id='walton-manor/'+street+'-'+no
  const rendered=style==='wash'||style==='south',bay=style==='bay'||style==='gable'
  const kingston=street==='kingston',tall=h>7.5,obs=street==='observatory-north'
  const early=style==='diamond'||kingston
  const col=rendered?(style==='south'?'#daccb2':'#d2bea0'):style==='stock'?stock:red
  const wall=material(rendered?'render':'brick',col),r=d*(style==='south'?.258:.288)
  const {model,front,rear}=cottageRange(p,id,d,h,r,wall,style==='gable'?'#874d3c':slate)
  const hand=kingston||style==='south'?-1:no%2?1:-1
  const door=hand*(p.w/2-.889),x=-hand*p.w*(bay?.168:.198)
  const paint=hand>0?'#3f5148':'#503832'
  if(obs&&bay)observatoryBay(p,front,no,h)
  else if(style==='inn')napier(front,h)
  else{
    const head=cottageDoor(front,door,paint,rendered,kingston?1.02:early?.295:.214)
    if(!rendered)gauged(front,door,head,.963,col)
    const y=kingston?2.153:1.666
    if(bay)parlour(front,x)
    else{
      sash(front,'parlour',x,y,1.042,1.495)
      if(!rendered)gauged(front,x,y+.7475,1.042,col)
    }
    const top=h-(kingston?1.08:1.164)
    sash(front,'bedroom',x,top,1.073,1.399,bay?2:3,bay?2:4)
    if(!early&&(style!=='stock'||tall))sash(front,'landing',door,top,.939,1.399,bay?2:3,bay?2:4)
    if(tall)for(const [j,u] of [x,door].entries())sash(front,'first-'+j,u,4.442,1.076,1.54,2)
    if(early){
      front.course({y:.193,z:.023,height:.428,depth:.089,material:stone})
    }else if(rendered){
      front.course({y:.126,z:.009,height:.421,depth:.072,material:'#625e57'})
      front.course({y:2.977,z:.019,height:.072,depth:.061,material:col})
    }
    if(style==='gable'){
      const g=crossGable(front,'attic',{x:0,width:p.w,eaves:h,rise:3,depth:d/2,wall,cover:'#874d3c',coping:lime})
      sash(g,'attic-light',0,h+.976,1.19,1.328,2,2)
    }
    if(kingston){
      front.opening({id:'cellar',kind:'fixed',x,y:.466,width:1.082,height:.559,lights:3,rows:2})
      p.ground.box(door,-.043,1.621,1.24,.201,3.242,'#baa381')
      p.ground.box(x,-.038,1.744,1.868,.168,2.523,'#827949')
      const l=door+.72,b=p.w/2
      front.box((l+b)/2,.197,3.207,b-l,.793,.229,brick)
      front.box((l+b)/2,.629,3.207,b-l,.094,.289,stone)
      front.obstacle((l+b)/2,3.207,b-l,.229)
    }
  }
  if(early)chequer(front,h,kingston?'#675146':stone)
  backRooms(model,p,rear,d,h,wing,hand)
  if(hand>0||kingston||(style==='south'&&no%2===1)||tall){
    const axis=-p.w/2
    chimney(p,axis+(exposed?.35:0),-d/2,h+r,tall?5:early?3:4)
    rainpipe(front,axis+.072,h)
    rainpipe(rear,-axis-.072,h)
  }
  return hand
}
