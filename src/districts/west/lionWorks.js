import {Color} from 'three'
import {archPath} from '../../architecture/profiles.js'
import {studdedGable} from '../../architecture/craft/studdedGable.js'
import {mouldings} from '../../architecture/nearby.js'
import {run,face,pitch,slate,pi,sides,gradedSill,groundLevel} from '../../architecture/range.js'
import {quadRange} from '../../architecture/masonry/quadRange.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {roofField,roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {gableFace} from '../../architecture/gable.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {stockLoft} from '../../architecture/geometry/stock.js'
import {retain} from '../../core/placement.js'
import {brew,rack,tun,upper,ground,bridge,storey,dryStair,wetStair} from '../../survey/lionPlant.js'
import {fitShed,transferPipes} from './lionPlant.js'
import {industrialRange} from '../../architecture/industrial.js'
import {openRange,glazedLight} from './lionShell.js'

export {slab} from './lionShell.js'

const redBrick=new Color('#803d2f'),burnt=new Color('#6e3b32')
const dark='#383633',paint='#344939',tile='#885140',soot='#693e31',trim='#c8ae8c'
const iron=material('iron',dark),stone=material('ashlar',trim),green=material('paint',paint)
const plan='OS 25-inch city and 1910–12 valuation POX0081074. '
const taunt='Taunt POX0116802 HT13706 (1897), POX0116803 HT181, also Woolley, Oxoniensia 75 fig 8, p.79. '
const estimate='Subdivisions, height and service openings inferred within the mapped ranges.'
const id=name=>'lion-brewery/'+name
const brick=tint=>material('brick',tint)

export function tiledEnd(f,x,w,y,h,c,board){
  // Taunt HT13706 and HT181. Close studding above the office
  // oriel and on the return, with the brick bays left plain.
  if(board)return studdedGable(f,{x,y,width:w,rise:h,studs:7,
    infill:material('brick','#8b503e'),paint:'#b9a882',verge:'#baa47f',out:.178})
  f.gable(x,y,-.08,.16,h,w,c,pi/2)
  for(const k of sides)f.beam(x+k*w/2,y,.049,x,y+h,.049,.127,board||soot)
}

// Divide the two measured ends independently. The galleries between
// roofs sit on straight valley boards even where the plot narrows.
export function sheds(name,outline,eaves,rise,{n=1,tint='#9c5239',cover=tile,board,party=[],
    source=plan,inferred=estimate,extra=()=>[],cutGable=false,walkable=false,floor,absoluteFloor,glazeTo=3.4}={}){
  const wall=brick(tint)
  const spec={id:id(name),period:1907,wall,eaves,roof:{rise,cover},source,inferred}
  const q=walkable?openRange(outline,{...spec,floor,absoluteFloor}):quadRange(outline,{...spec,party})
  if(walkable)for(const p of [q.front,q.rear,q.left,q.right])p.glazeTo=glazeTo
  const {front,rear,plan:[a,b,c,d]}=q
  const point=([x,z],[u,v],i,up)=>[x+(u-x)*i/n,eaves+.063+up,z+(v-z)*i/n]
  const faces=extra(q)
  for(let i=0;i<n;i++){
    for(const k of [0,1])faces.push(...roofField([point(a,b,i+k,0),point(d,c,i+k,0),
      point(d,c,i+.5,rise),point(a,b,i+.5,rise)]))
    for(const f of [front,rear]){
      const w=f.w/n,x=(i+.5-n/2)*w
      if(cutGable&&f===front){
        const g=face(f,0,0)
        gableFace(g,{width:w,base:eaves,eaves,rise,wall})
        q.loft=f.elevation('shutters',g,{width:w,base:eaves,top:eaves+rise,wall})
        for(const k of sides)f.beam(k*w/2,eaves,.052,0,eaves+rise,.052,.127,soot)
      }else tiledEnd(f,x,w,eaves,rise,board?'#dac8a7':wall,board)
    }
  }
  roofPlanes(front,{faces,colour:cover,thickness:.096})
  return q
}

export function light(f,id,x,y,width,height,kind='segmental',lights=3,rows=4,finish=iron,rise=kind==='segmental'?.23:0){
  const o={id,x,y,width,height,kind,lights,rows,rise,bars:kind==='segmental'?1:0,trim:finish,sill:stone}
  if(y<f.glazeTo)glazedLight(f,o)
  else f.opening(o)
  if(kind==='segmental'){
    // Follow the glazing ellipse to its actual springers. Short radial
    // headers finish against the spandrel and turn into the reveal.
    const draw=mouldings(f),spring=y+height/2-rise
    const bed=archPath(x,spring,width/2,rise,false,7)
    const head=archPath(x,spring,width/2+.203,rise+.203,false,7)
    for(let j=1;j<bed.length;j++){
      draw(j%3?redBrick:burnt,[...bed[j-1],.042],[...bed[j],.042],[...head[j],.042],[...head[j-1],.042])
      draw(burnt,[...bed[j-1],-.027],[...bed[j],-.027],[...bed[j],.042],[...bed[j-1],.042])
      draw(redBrick,[...head[j-1],0],[...head[j],0],[...head[j],.042],[...head[j-1],.042])
    }
  }else f.box(x,y+height/2+.105,.017,width+.28,.196,.174,stone)
}

export function door(f,id,x,width,height,paired=false){
  const sill=f.floor??gradedSill(f,x,width)
  f.door({id,x,sill,width,height:height-sill,paint,trim:dark,paired,
    walkThrough:f.floor!=null&&(paired?'both':'left'),kind:paired?'boarded':'panelled'})
  f.box(x,height+.1,.027,width+.39,.183,.213,stone)
  f.box(x,sill-.119,.073,width+.22,.228,.352,stone)
  if(paired&&f.floor!=null){
    // The iron cheeks take the rub of a passing hub. Leave the bright
    // worn edge outboard of the raised strap pintles on the open leaves.
    const g=retain(f,'lion-cart-jamb')
    for(const k of sides){
      const u=x+k*(width/2+.071)
      g.box(u,sill+.418,.081,.147,.844,.087,iron)
      g.cyl(u-k*.047,sill+.419,.126,.031,.031,.838,'#777164',10)
      g.cyl(u-k*.047,sill+.871,.126,.017,.031,.065,iron,10)
      for(const y of [.079,.421,.758])g.cyl(u+k*.031,sill+y,.131,.016,.016,.025,'#a3957b',6,0,pi/2)
      g.box(u,sill+.044,.068,.214,.087,.193,iron)
    }
    for(const y of [height+.033,height+.171])g.box(x,y,.129,width+.377,.012,.029,iron)
    for(const k of sides)for(const j of [-1,1])
      g.cyl(x+k*(width/2+.037)+j*.064,height+.105,.144,.024,.024,.031,iron,6,0,pi/2)
  }
}

export function pipe(f,x,h){
  fallPipe(f,x,h,groundLevel(f,x))
}

export function vent(f,id,x,y,width,height){
  f.aperture({x,width,base:y-height/2,top:y+height/2})
  f.part(id,{kind:'louvre',x,y,width,height})
  if(f.floor==null)f.box(x,y,-.143,width,height,.042,'#262422')
  const g=retain(f,'lion-shutters'),rows=Math.ceil(height/.164)
  const n=Math.ceil(width/1.25)
  for(let i=0;i<n;i++){
    const mid=x+width*((i+.5)/n-.5),w=width/n
    for(let j=0;j<rows;j++){
      const v=y+height*((j+.5)/rows-.5)
      g.box(mid,v,-.099,w-.042,.036,.213,'#5c5248',0,0,.687)
      g.box(mid,v-.067,-.014,w-.044,.027,.032,'#887362')
      g.cyl(mid,v,-.096,.013,.013,w+.02,iron,8,pi/2)
    }
    if(i)g.box(mid-w/2,y,-.116,.059,height,.256,dark)
    g.box(mid+w*.354,y,-.209,.034,height-.104,.029,iron)
    for(const k of sides)g.cyl(mid+w*.354,y+k*(height/2-.123),-.231,.026,.026,.029,iron,8,0,pi/2)
  }
  for(const k of sides){
    g.box(x+k*width/2,y,-.067,.084,height+.092,.296,dark)
    g.box(x,y+k*height/2,-.072,width+.105,.09,.296,dark)
  }
  g.box(x,y-height/2-.039,.102,width+.145,.067,.171,'#65564a',0,0,.179)
}

const plant={walkable:true,absoluteFloor:ground,glazeTo:7}

// Through both leaves of the racking partition, or from the gallery
// across the angled sill. Upper doors do not cut the yard collision.
function linkDoor(f,south,raised){
  const x=(f.survey(0,0)[1]-south)/Math.sin(f.yaw)
  const base=f.floor+(raised?storey:0),h=raised?2.49:3.07,w=raised?2.25:2.86
  f.aperture({x,width:w,base,top:base+h,through:!raised})
  f.part(raised?'link':'through',{kind:'entrance',x,y:base+h/2,width:w,height:h,sill:base})
  f.box(x,base+h+.087,-.143,w+.48,.181,.416,stone)
  f.box(x,base-.041,-.143,w+.073,.083,.406,stone)
  for(const k of sides){
    const u=x+k*(w/2-.046)
    f.box(u,base+h/2,-.151,.09,h,.363,green)
    f.box(u,base+.325,-.148,.104,.65,.389,iron)
  }
}

// The untidy line of small iron heads below the eaves belongs to the
// joist ends. Keep the plain red wall between them and the cart guards.
function yardIron(f,eaves,axes){
  const g=retain(f,'lion-floor-ties')
  eavesGutter(f,f.w,eaves-.014)
  for(const x of axes){
    const y=f.floor+storey-.285
    g.box(x,y,.029,.138,.381,.051,iron)
    g.box(x,y,.038,.313,.082,.047,iron)
    g.cyl(x,y,.088,.049,.049,.058,iron,6,0,pi/2)
    for(const k of sides)g.cyl(x,y+k*.143,.059,.017,.017,.028,iron,8,0,pi/2)
  }
  for(const [v,h,d] of [[.127,.216,.105],[.291,.067,.152]])
    f.course({y:f.floor+v,height:h,depth:d,material:brick('#704032')})
}

// The tun room replaces the earlier house in 1895–96. Crawley's
// POX0105608 shows two low segmental lights, one in the middle over
// them, then almost a whole gable of shutters. Omit the later roof
// monitor seen in 1968. The dray face in HT181 is largely blind.
function tunRoom(){
  const e=8.52,rise=2.91
  const room=sheds('tun-room',tun,e,rise,{...plant,cutGable:true,cover:slate,tint:'#a6553b',source:taunt+'POX0105608, March 1968, original masonry and shutter arrangement.',
      inferred:'Depth of the fermenting floor and extent of the ventilated ridge. Wheel-side openings from industrial analogues.'})
  const {front:f,right:r,left:l,loft}=room
  fitShed(room,'tun',wetStair)
  linkDoor(r,bridge,true)
  // Crawley's oblique gives two lights behind each low arch. The
  // narrow middle pair over them rises to a much rounder spring.
  for(const k of sides)light(f,k<0?'east':'west',k*1.748,1.813,1.574,2.239,'segmental',2,2,iron,.353)
  light(f,'upper',0,5.093,1.769,2.085,'segmental',2,2,iron,.602)
  for(let i=0;i<8;i++)vent(f,'grille-'+i,(i-3.5)*.973,7.595,.887,1.376)
  f.course({y:6.791,height:.113,depth:.232,material:brick(soot)})
  for(let i=-2;i<=2;i++){
    const h=2.214-.635*Math.abs(i)
    vent(loft,'roof-'+(i+2),i*.9,e+.044+h/2,.795,h)
  }
  for(const wall of [r,l]){
    const w=wall.w,n=7
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*w/n
      vent(wall,'vent-'+i,u,e-.936,3.09,1.354)
      if(wall===l)light(wall,'light-'+i,u,5.124,1.89,1.915)
      if(wall===l&&i%2===1)light(wall,'low-'+i,u,1.779,1.677,1.917)
    }
    yardIron(wall,e,wall===l?[-3,-2,-1,0,1,2,3].map(i=>i*w/n):[-12.114,-8.197,-2.26,8.11,12.31])
    wall.box(0,e-.071,.031,w,.143,.123,dark)
    for(const u of [-w/2+.117,w/2-.117])pipe(wall,u,e)
  }
  door(r,'dray-entry',-5.755,2.62,3.27,true)
  // The early brick projection in the bend. Door tight to the left,
  // one low sash, a single divided light and a short return to the ridge.
  const {front:bay,right:back}=sheds('yard-office',[[-148.12,377.46],[-150.91,377.78],[-149.1,384.95],[-146.61,384.68]],
    6.269,1.08,{tint:'#804b39',cover:slate,party:[2,3],source:taunt,inferred:'South return, roof behind the visible eaves.'})
  door(bay,'entry',-.722,1.074,2.345)
  light(bay,'desk',.657,1.78,1.045,1.626,'sash',2,2)
  light(bay,'loft',-.766,4.892,1.014,1.786,'sash',2,3)
  for(const u of [-1.933,1.603])light(back,'side-'+u,u,4.826,1.199,1.841,'sash',2,3)
  pipe(bay,-.142,6.269)
  bay.course({y:2.941,height:.148,depth:.221,material:brick(soot)})
}

export function drayYard(){
  tunRoom()
  yardRanges()
  gallery()
  casks()
}

// West of the passage the OS distinguishes the paired wings from
// the long separate range right against the Hamel gardens. Keep the
// gallery seat blank on both sides of the dray route.
function yardRanges(){
  const room=sheds('brewing-shed',brew,7.251,2.83,{...plant,cover:slate,source:taunt+plan,inferred:'Roof and floor heights. The link fixes the upper floor level.'})
  const {front:f,right:yard}=room
  fitShed(room,'brew',dryStair)
  linkDoor(yard,bridge,true)
  linkDoor(room.left,388.17,false)
  linkDoor(room.left,385.24,true)
  for(const k of sides){
    door(f,'cart-'+k,2.314*k,3.643,3.331,true)
    light(f,'upper-'+k,2.314*k,5.346,2.76,2.134)
  }
  for(let i=-2;i<=2;i++){
    const x=yard.w*i/5
    if(i===2||!i)door(yard,'stores-'+i,x,2.439,2.931,true)
    else light(yard,'ground-'+i,x,1.829,2.313,2.02)
    if(i)light(yard,'loft-'+i,x,5.158,2.897,2.171)
    yard.box(x-yard.w/10+.14,3.553,.026,.287,7.221,.232,brick(soot))
  }
  yardIron(yard,7.251,[-2,-1,0,1,2].map(i=>yard.w*i/5))
  yard.box(0,7.194,.039,yard.w,.142,.128,dark)
  for(const x of [-yard.w/2+.17,7.38])pipe(yard,x,7.21)
  const caskRoom=sheds('racking-room',rack,6.786,2.356,{...plant,tint:'#954936'})
  const {front:w,left:lane}=caskRoom
  fitShed(caskRoom,'rack')
  linkDoor(caskRoom.right,388.17,false)
  linkDoor(caskRoom.right,385.24,true)
  for(const k of [-1,0,1]){
    const x=k*w.w/3
    light(w,'high-'+k,x,5.182,1.834,1.697)
    door(w,'shed-'+k,x,2.91,3.219,true)
  }
  for(let i=-2;i<=2;i++){
    const x=i*lane.w/5
    light(lane,'loft-'+i,x,5.117,2.153,1.983)
    if(i===-1)door(lane,'casks',x,2.83,2.62,true)
    else light(lane,'lights-'+i,x,1.833,1.753,1.816)
  }
  yardIron(lane,6.786,[-2,-1,0,1,2].map(i=>lane.w*i/5))
  pipe(lane,6.997,6.75)
  industrialRange({id:id('west-range'),period:1907,from:[-186.88,405.37],to:[-187.69,365.06],
    depth:7.11,levels:2,floor:3.136,rise:2.364,wall:brick('#9b543b'),bays:9,doors:[3,6],hoist:3,ironHoist:true,
    segmental:true,rearBays:6,rearDoors:[4],windowWidth:1.6,graded:true,source:plan,inferred:estimate,pier:brick(soot)})
  const back=run(-183.045,365.71,-187.69,365.06)
  const grille=retain(back,'lion-yard-rail')
  for(const k of sides){
    const x=k*(back.w/2-.12)
    grille.box(x,1.59,0,.233,3.467,.231,dark)
    grille.cyl(x,3.384,0,.037,.172,.272,dark,6)
  }
  for(let j=-12;j<=12;j++){
    const x=j*.168
    grille.box(x,1.449,0,.036,2.73,.036,dark)
    grille.cyl(x,2.903,0,.006,.06,.181,dark,5)
  }
  for(const y of [.32,1.44,2.628])grille.box(0,y,0,back.w,.073,.071,dark)
  back.block(0,0,back.w,.09,false)
}

// HT181. The glazed part stops short of the brick bearings. The plain
// boarded apron descends to the two rolled beams, leaving daylight
// under the floor all the way into the cask yard.
function gallery(){
  const f=run(-145.41,387.1,-157.94,387.1)
  const width=f.w,depth=2.748,base=upper-f.datum,eaves=base+2.917,wall=material('wood','#76523c')
  const b=building(f,{id:id('gallery'),period:1907,width,depth,eaves,base,wall,roof:{rise:.684,cover:slate},
    source:taunt,inferred:'Width from the two walls, beam depth and south fenestration estimated.'})
  const boards=retain(f,'gallery-deck')
  for(let i=0;i<14;i++)
    boards.box(0,base-.066,-depth*(i+.5)/14,width,.132,depth/14-.002,i%2?'#957452':'#836447')
  transferPipes(f,base,width,depth)
  for(const p of [f,face(f,0,-depth,pi)]){
    const side=b.elevation(p===f?'front':'rear',p,{base,skin:true})
    for(let i=-2;i<=2;i++){
      const x=i*1.554
      glazedLight(side,{id:'link-'+(i+2),x,y:base+1.729,width:1.404,height:1.55,kind:'fixed',lights:2,rows:2,trim:green,sill:false})
    }
    const boards=retain(side,'gallery-boards')
    eavesGutter(side,width,eaves+.023)
    for(const k of sides){
      const u=k*4.282
      boards.box(u,base+1.372,.014,.106,2.74,.134,dark)
      boards.beam(u,base+.25,.091,k*5.922,base+2.544,.091,.074,iron)
      for(const v of [.236,1.279,2.421])boards.cyl(u,base+v,.099,.025,.025,.056,iron,8,0,pi/2)
      boards.box(k*5.872,base-.219,-.157,.772,.238,.47,stone)
      boards.beam(k*5.178,base-.265,-.181,k*5.884,base-.852,-.181,.114,iron)
      boards.box(k*5.938,base-.584,-.181,.122,.792,.284,iron)
    }
    for(let i=-23;i<=23;i++){
      const x=i*.264,h=Math.abs(x)<3.87?.914:2.73
      boards.box(x,base+h/2,.01,.027,h,.041,soot)
    }
    for(const y of [base+.091,base+.885,base+2.597,eaves])side.box(0,y,.053,width,.112,.129,dark)
    side.box(0,base-.095,-.184,width,.323,.18,dark)
    for(const y of [base-.25,base+.059])side.box(0,y,-.184,width,.035,.366,dark)
  }
  for(let i=-6;i<=6;i++){
    f.box(i,base-.207,-depth/2,.108,.165,depth-.473,soot)
    for(const z of [-.083,.083-depth])for(const k of sides){
      if(Math.abs(i)>5)continue
      f.beam(i,base-.224,z,i+k*.167,base-.079,z,.034,iron)
      f.cyl(i+k*.121,base-.128,z,.019,.019,.128,iron,8,0,pi/2)
    }
  }
  pitch(f,0,eaves,-depth/2,width,depth,.684,slate,wall)
}

// The low batches visible under the bridge in HT181 are lying on
// their bilges. Fit the chocks to the head hoops, keep the run clear.
function casks(){
  const radius=z=>.416-.088*(z/.51)**2,step=pi/24
  const stave=stockLoft('lion-yard-stave',[-.51,-.504,-.422,-.23,-.11,0,.11,.23,.422,.504,.51].map(z=>{
    const r=radius(z)-(Math.abs(z)===.51?.007:0)
    return [[-1,r],[-.89,r+.003],[.89,r+.003],[1,r],[.94,r-.025],[-.94,r-.025]].map(
      ([k,d])=>[k*d*Math.sin(step)*.99,d*Math.cos(step),z])
  }))
  const oak=['#956942','#805333','#905b39','#946640','#865c37'].map(c=>stave(material('wood',c)))
  function row(a,b,n){
    const s=run(a,b,a+n*.952,b)
    for(let j=0;j<n;j++){
      const x=(j+.5-n/2)*.952,foot=groundLevel(s,x,0)
      const h=foot+.474,g=retain(s,'lion-yard-casks')
      for(const z of [-.337,.337])s.box(x,foot+.035,z,.953,.109,.123,soot)
      for(let i=0;i<24;i++)g.box(x,h,0,1,1,1.002,oak[(i*3+j)%5],0,2*i*step)
      g.cyl(x,h,0,.306,.306,.96,dark,24,0,pi/2)
      g.cyl(x,h+.417,0,.042,.038,.012,'#775135',16)
      g.cyl(x,h+.424,0,.028,.028,.007,'#ae8356',16)
      for(const k of sides){
        for(const z of [.116,.329,.464]){
          const r=radius(z)+.009
          g.cyl(x,h,z*k,radius(z+k*.024)+.009,radius(z-k*.024)+.009,.048,iron,24,0,pi/2)
          const a=k*(.48+z*1.35)
          g.box(x-r*Math.sin(a),h+r*Math.cos(a),z*k,.111,.01,.048,iron,0,a)
          for(const t of sides)g.ball(x-r*Math.sin(a+t*.087),h+r*Math.cos(a+t*.087),z*k,.008,.008,.008,'#908777')
        }
        g.cyl(x,h,.476*k,.312,.312,.027,'#ab8156',24,0,pi/2)
        for(const t of [-.19,-.065,.065,.19])
          g.box(x+t,h,.49*k,.003,2*Math.sqrt(.305**2-t*t),.002,'#64422d')
        g.cyl(x,h-.216,.492*k,.026,.026,.009,'#674327',12,0,pi/2)
        g.box(x+k*.298,foot+.143,0,.139,.115,.847,soot,0,-k*.56)
      }
    }
    s.block(0,0,n*.952,1.022,false)
  }
  row(-151.286,376.752,2)
  row(-156.985,384.91,2)
  row(-173.47,409.186,5)
  row(-157.105,409.976,5)
  row(-144.822,409.221,4)
  row(-155.632,408.772,3)
}
