import {Color} from 'three'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,pi,sides,groundLevel} from '../../architecture/range.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {masonryAssembly} from '../../architecture/geometry/assembly.js'
import {prism,block} from '../../architecture/geometry/solids.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {retain} from '../../core/placement.js'
import {yardLane} from './eagleYardLane.js'

// July 1911. Insall, 49–51 St Giles, phase plan p.49, GF p.62 and
// pls.2.20, 2.24–25. Set the skew off the *rear* of the street house.
// The outshut on the north stops well short of the former dairy. The
// open way along Wellington Place (G9) only acquired its roof in the 1980s.
const stone=material('ashlar','#c3b496'),rubble=material('rubble','#b4a485')
const lime=material('render','#e0d2b6'),red=material('brick','#955940')
const dark='#41372d',trim='#d4c7a9',iron='#373533',slate='#626569'
const scale=Math.hypot(1,.16),angle=Math.atan(.16)
const south=-4.694,bar=-1.8044
const at=(u,z)=>[u+.16*z,z]
const span=(a,b,z,Z)=>[at(a,z),at(b,z),at(b,Z),at(a,Z)]
const passage=(f,u,z)=>face(f,...at(u,z),angle-pi/2)
const court=(f,u,z)=>face(f,...at(u,z),angle+pi/2)

function slab(f,plan,base,top,finish){
  masonryAssembly(f).add('wall',f,prism(plan,base,top),finish).finish()
}

function wall(f,left,right,z,Z,h,finish){
  slab(f,span(left,right,z,Z),-.72,h,finish)
  const side=passage(f,(left+right)/2,(z+Z)/2)
  side.obstacle(0,0,(z-Z)*scale,(right-left)/scale)
}

// End cuts follow the rear of the house and the next gable. The
// change of width at the wash house is carried in both slopes.
function roof(f,from,to,eaves,rise,colour){
  const sheet=(c,section)=>loft(f,new Color(c),[from,to].map(([l,r,z])=>
    section.map(([a,h])=>[l+(r-l)*a+.16*z,h+eaves,z])),{smooth:false,caps:true})
  sheet(colour,[[0,0],[.5,rise],[1,0]])
  sheet(slate,[[-.03,-.06*rise],[.5,rise],[1.03,-.06*rise],
    [1.03,.089-.06*rise],[.5,rise+.089],[-.03,.089-.06*rise]])
  const ridge=([l,r,z])=>[(l+r)/2+.16*z,eaves+rise+.10,z]
  f.beam(...ridge(from),...ridge(to),.117,'#777478')
}

// Pl.3.8 records the boarded exterior. The surviving early four panels
// read on the inside of G7. Set the leaf into the thickness of the old
// squared stone boundary, keeping the worn stone stop inside the alley.
function sideDoor(f,model){
  const z=-7.08,p=passage(f,south,z)
  const southWall=masonryAssembly(f)
  southWall.add('squared',f,prism(span(south,south+.34,-6.35,-14.15),-.72,2.62),stone)
  southWall.add('plaster',f,prism(span(south+.34,south+.36,-6.35,-14.15),-.72,2.62),lime)
  southWall.cut('door',p,block(0,-.18,1.02,.64,0,2.12),stone)
  const blind=passage(f,south,-10.15)
  southWall.cut('blocked',blind,block(0,0,.77,.138,.94,1.88),stone).finish()
  blind.box(0,1.41,-.048,.77,.94,.042,rubble)
  blind.box(0,1.937,0,.959,.115,.054,stone)
  passage(f,south+.18,-10.25).obstacle(0,0,7.8*scale,.36/scale)
  const front=model.elevation('passage',passage(f,south,-10.25),{width:7.8*scale,top:2.62})
  front.part('service-door',{kind:'entrance',x:(z+10.25)*scale,y:1.06,z:-.13,
    width:1.02,height:2.12,sill:0,leaf:'panelled',leafHeight:2.12,depth:-.13})
  const g=retain(p,'st-giles/49/service-door')
  g.box(0,-.048,-.141,1.10,.096,.423,stone)
  for(const k of sides)g.box(k*.477,1.06,-.187,.066,2.12,.302,dark)
  g.box(0,2.077,-.187,.9,.086,.302,dark)
  for(let i=-3;i<=3;i++)g.box(i*.127,1.017,-.129,.125,2.034,.045,'#453c34')
  g.box(0,1.017,-.154,.889,2.034,.012,dark)
  for(const k of sides){
    for(const [x,w] of [[.40,.088],[.024,.048]])g.box(k*x,1.017,-.168,w,2.034,.046,dark)
    for(const [y,h] of [[.49,.626],[1.478,.901]]){
      g.box(k*.202,y,-.156,.30,h,.039,'#835a39')
      g.box(k*.202,y,-.181,.241,h-.065,.019,'#684733')
    }
  }
  for(const [y,h] of [[.088,.176],[.91,.214],[1.981,.106]])g.box(0,y,-.168,.886,h,.051,dark)
  for(const k of sides){
    g.box(.36,.925,-.151+k*.056,.091,.158,.036,iron)
    g.ball(.36,.952,-.151+k*.099,.033,.033,.039,'#ad8751')
  }
  for(const y of [.311,1.708])g.cyl(-.446,y,-.204,.017,.017,.153,iron,7)
}

function casement(p,id,x,y,w,h,n,rows=3,kind='casement'){
  p.opening({id,kind,x,y,width:w,height:h,lights:n,rows},()=>{
    const g=retain(p,'st-giles/49/'+id)
    clearPane(p,x,y,w-.038,h-.038)
    for(let i=0;i<=n;i++)g.box(x+(i/n-.5)*(w-.051),y,-.13,.058,h,.097,trim)
    for(let i=0;i<=rows;i++)g.box(x,y+(i/rows-.5)*(h-.048),-.131,w,i%rows?.024:.054,.071,trim)
    g.box(x,y-h/2-.038,-.079,w+.132,.076,.265,stone)
    if(kind==='casement')for(const k of sides)g.box(x+k*(w/2-.077),y,-.124,.018,h-.104,.072,dark)
  })
}

function outshut(f,model){
  // G6's little west light looks down the open way. Its joinery and the
  // exact reach of the outshut are inferred. Insall §§3.3.6, 3.5.2.
  const u=bar/2,z=-8.35,x=-2.36-(u+.16*z)
  const p=model.elevation('outshut',face(f,...at(u,z),pi),{width:-bar,wall:lime,top:2.99})
  const west=masonryAssembly(f)
  west.add('back',f,prism(span(bar-.11,0,-8.07,z),-.72,2.99),lime)
  west.cut('light',p,block(-x,-.16,.98,.62,1.22,2.30),lime).finish()
  casement(p,'bar-window',-x,1.76,.98,1.08,2)
  f.obstacle(u+.16*(z+.14)-.055,z+.14,-bar+.11,.28)
  wall(f,-.30,0,-6.35,-8.07,2.99,rubble)
  wall(f,bar-.11,bar+.11,-8.35,-10.3,2.62,lime)
  slab(f,span(bar,0,-6.35,z),2.86,2.99,lime)
  slab(f,span(south,bar,-6.35,-10.3),2.46,2.62,lime)
  roof(f,[bar,0,-6.35],[bar,0,z],2.99,.54,'#c8b799')
}

function formerDairy(f,model){
  // G8's north window was tripartite (1986 consent, Insall p.41).
  // Its sill, muntins, the contents of the private room and the date of
  // the blocked opening on the other side (pl.3.9) remain uncertain.
  const z=-12.89,u=bar+.11
  const p=model.elevation('dairy',court(f,u,z),{width:3.85*scale,top:2.62,wall:lime})
  const north=masonryAssembly(f)
  north.add('dairy',f,prism(span(u-.23,u,-10.3,-14.15),-.72,2.62),lime)
  north.cut('window',p,block(0,-.115,1.51,.47,.92,2.04),lime).finish()
  casement(p,'three-light',0,1.48,1.51,1.12,3)
  court(f,u-.115,-12.225).obstacle(0,0,3.85*scale,.23/scale)
  slab(f,span(south,u,-10.30,-14.15),-.16,0,material('wood','#866849'))
  slab(f,span(south,u,-10.30,-14.15),2.46,2.62,lime)
  slab(f,span(south+.36,u-.23,-10.30,-10.39),0,2.46,lime)
  const bench=court(f,south+.36,-12.15)
  bench.box(0,.433,.244,2.56,.114,.484,'#69452f')
  for(const k of sides)bench.box(k*1.12,.204,.24,.126,.408,.433,dark)
  roof(f,[south,u,-6.35],[south,u,-14.15],2.62,.91,'#c4b69e')
  const goods=retain(f,'st-giles/49/goods')
  const gutter=passage(goods,south,-10.25)
  gutter.box(0,2.531,.087,7.8*scale,.102,.113,iron)
  for(let i=0;i<8;i++)gutter.box((i-3.5)*.99,2.498,.07,.035,.083,.155,iron)
  const pipe=passage(goods,south,-7.88)
  const h=groundLevel(pipe,0,.06)
  pipe.cyl(0,(h+2.57)/2,.083,.043,.043,2.51-h,iron,8)
  for(const y of [.34,2.17])pipe.box(0,y,.073,.157,.054,.142,iron)
  const stack=passage(retain(f,'st-giles/49/dairy-stack'),(south+u)/2,-14.08)
  stack.box(0,4.28,0,.449,2.11,.532,red)
  stack.box(0,5.25,0,.55,.168,.63,red)
  stack.cyl(0,5.633,0,.122,.14,.635,'#914c38',10)
  stack.cyl(0,5.937,0,.139,.147,.075,'#7e4332',10)
}

function washHouse(f,model){
  // The straight boundary on the lease drawing is less convincing
  // here than the wider western end on both OS maps. The taper leaves
  // the turn around the south-east corner of the barn clear.
  const l=south,r=bar+.11,L=-4.50,R=-1.32
  const plan=[at(l,-14.15),at(r,-14.15),at(R,-18.32),at(L,-18.32)]
  const [a,b]=plan[1],[A,B]=plan[2],width=Math.hypot(A-a,B-b)
  const north=face(f,(a+A)/2,(b+B)/2,Math.atan2(b-B,A-a))
  const p=model.elevation('wash-house',north,{width,wall:rubble,base:-.72,top:2.39,skin:true})
  const edge=([x,z])=>[x-.16*Math.sin(north.yaw-f.yaw),z-.16*Math.cos(north.yaw-f.yaw)]
  const back=[plan[0],edge(plan[1]),edge(plan[2]),plan[3]]
  slab(f,back,-.54,-.08,stone)
  const inside=([x,z])=>[x+.245,z]
  slab(f,[plan[0],inside(plan[0]),inside(plan[3]),plan[3]],-.72,2.39,rubble)
  for(const i of [0,2]){
    const a=back[i],b=back[i+1],dz=i?.22:-.22
    slab(f,[a,b,[b[0],b[1]+dz],[a[0],a[1]+dz]],-.72,2.39,rubble)
  }
  casement(p,'wash-light',-.746,1.511,1.049,.827,3,2,'fixed')
  p.door({id:'wash-door',kind:'boarded',x:.787,sill:-.074,width:.91,height:1.992,paint:'#594932',trim:dark})
  for(const i of [0,3]){
    const [x,z]=plan[i],[u,v]=plan[i===0?3:2]
    f.obstacle((x+u)/2,(z+v)/2,Math.hypot(u-x,v-z),.036,Math.atan2(z-v,u-x))
  }
  p.obstacle(0,-.081,width,.162)
  roof(f,[l,r,-14.15],[L,R,-18.32],2.39,.962,'#b09f83')
}

function barn(f){
  // No 51's barn, still separate. In the 1911 plate (2.10) the light
  // is central below the eaves. The north wall was moved inwards and
  // a steel sash substituted in the 20th century (Insall p.35).
  const l=-4.86,r=-1.23,z=-18.32,Z=-22.48,w=r-l
  const p=face(f,...at((l+r)/2,Z),pi)
  const plan=span(l,r,z,Z)
  const model=building(p,{id:'st-giles/49/barn',period:1911,width:w,depth:z-Z,wall:red,roof:{rise:1.354},
    eaves:4.83,base:-.87,outline:plan.map(pt=>f.survey(...pt)),
    source:'Insall pls.2.10, 2.24–25, 2.27 and pp.35, 41. No 51 before alteration',
    inferred:'Height, end opening and timberwork'})
  f.footprintPolygon(plan)
  const west=model.elevation('west',p,{skin:true})
  casement(west,'loft',0,3.821,1.133,1.135,3)
  // The shed on the earlier lease (2.6) opens towards No 51's wash
  // house across the alley. Keep the pub garden boundary intact here.
  const middle=(z+Z)/2
  const side=model.elevation('lane',passage(f,l,middle),{width:(z-Z)*scale})
  const fabric=masonryAssembly(f)
  fabric.add('shed',f,prism(span(l,l+.24,z,Z+.16),-.87,4.83),red)
  slab(f,span(r-.24,r,z,Z+.16),-.87,4.83,red)
  slab(f,span(l+.24,r-.24,z,z-.24),-.87,4.83,red)
  slab(f,span(l+.24,r-.24,z-.24,Z+.16),2.64,2.76,material('wood','#795943'))
  for(const b of [z-.48,middle,Z+.48])
    f.box((l+r)/2+.16*b,4.716,b,w-.46,.203,.166,'#62432e')
  side.cut=(x,y,w,h)=>{
    fabric.cut('store',side,block(x,-.12,w,.28,y-h/2,y+h/2),red)
    return -.12
  }
  side.door({id:'store',kind:'boarded',x:0,z:-.082,width:1.644,height:2.059,paired:true,
    sill:groundLevel(side,0,.04)+.078,paint:'#52412e',trim:'#685039'})
  fabric.finish()
  // The ridge in pl.2.10 runs across the window. The end gables
  // follow the irregular wall lines below.
  const cover=(c,section)=>loft(f,new Color(c),[l,r].map(u=>
    section.map(([b,y])=>[u+.16*b,y,b])),{smooth:false,caps:true})
  cover('#895742',[[z,4.83],[middle,6.184],[Z,4.83]])
  cover(slate,[[z+.09,4.77],[middle,6.184],[Z-.09,4.77],
    [Z-.09,4.87],[middle,6.284],[z+.09,4.87]])
  f.box((l+r)/2+.16*middle,6.30,middle,w+.132,.108,.165,'#815f48')
  for(const b of [z,Z])f.box((l+r)/2+.16*b,4.733,b+(b===z?.081:-.081),w+.117,.109,.127,iron)
  for(const u of [l+.12,r-.12])passage(f,u,middle).obstacle(0,0,(z-Z)*scale,.24/scale)
  for(const b of [z-.12,Z+.12])f.obstacle((l+r)/2+.16*b,b,w,.24)
}

export function eagleYard(s,f){
  const plan=[at(south,-6.35),at(0,-6.35),at(0,-8.35),at(bar+.11,-8.35),
    at(bar+.11,-14.15),at(-1.32,-18.32),at(-4.50,-18.32),at(south,-14.15)]
  const model=building(f,{id:'st-giles/49/wing',width:-south,depth:11.97,eaves:2.62,
    wall:stone,period:1911,outline:plan.map(p=>f.survey(...p)),
    source:'Insall pls. 2.20, 2.24–25, 3.5–14, pp.41, 49–51, 62, 66–67',
    inferred:'Roof section, sills, re-use of dairy, bar light, finish and hardware'})
  f.footprintPolygon(plan)
  sideDoor(f,model)
  outshut(f,model)
  formerDairy(f,model)
  washHouse(f,model)
  barn(f)
  yardLane(s,f)
}
