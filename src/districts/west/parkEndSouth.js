import {run,face,gradedSill,passage,wall,arch,opening,stack,cream,stone,iron,brick,slate,pi,sides} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {hip,hippedRange} from '../../architecture/hipped.js'
import {range,works,worksLight,terrace,loading} from './thomasFabric.js'
import {material} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {industrialFlue,industrialRange} from '../../architecture/industrial.js'
import {facingDepth} from '../../core/facade.js'

// OS plots and 1910–12 valuation plan POX0081074. Quinton's Victoria
// Works, no. 27. Taunt POX0088436 shows shops in 1904, POX0106012 the
// replacement lights in 1906. Minn POX0106420 (1914) confirms the latter
// and the low garden wall before the works extended to Hollybush Row.
const period=1910
const ironwork=material('iron','#4a4640')
function cooper(){
  const f=run(-353.26,259.86,-371.78,261.06),{w}=f
  const red=material('brick','#963e2d'),depth=13.74,eaves=14.79
  const model=building(f,{id:'park-end/cooper',period,width:w,depth,eaves,wall:red,
    roof:{kind:'flat',cover:slate},source:'Taunt POX0106012 (1906), Minn POX0106420 (1914)',
    inferred:'Storey heights from the arch and facade proportions. Returns and yard schedule estimated.'})
  // Recess the shell by a facing on both sides of the entrance. The same
  // vault carries the centre lights and leaves the cart way open behind.
  const radius=1.84,spring=2.86,rise=.65,base=spring+rise+.04
  const vault=face(f,0,-facingDepth)
  vault.w=w
  passage(vault,depth-facingDepth,base,radius,spring,rise,red.tint)
  model.part('cart-way',{kind:'passage',x:0,y:(spring+rise)/2,width:2*radius,height:spring+rise,spring,rise})
  f.box(0,(base+eaves)/2,-depth/2,w,eaves-base,depth-2*facingDepth,red)
  const front=model.elevation('front',f,{base,skin:true})
  const rear=model.elevation('rear',face(f,0,-depth,pi),{base,skin:true})
  const wing=(w/2-radius)/2
  for(const k of sides){
    const x=k*5.79
    const ground=model.elevation(k<0?'east':'west',face(f,k*(radius+wing),0),
      {width:wing*2,base:-1.24,top:base,skin:true})
    for(let j=-1;j<=1;j++)ground.opening({id:'light-'+(j+1),x:x-k*(radius+wing)+j*1.8,
      y:2.17,width:1.47,height:1.72,kind:'fixed',lights:4,rows:4,trim:ironwork})
    f.box(x,3.4,.071,5.61,.64,.207,cream)
    f.box(x,1.21,.056,5.61,.17,.219,cream)
    f.box(x,.24,.043,6.33,.36,.192,stone)
    for(let j=-1.5;j<=1.5;j++)f.box(x+j*1.8,2.17,.061,.27,1.79,.19,cream)
    for(const z of [.41,1.3,2.19]){
      f.box(k*1.89,1.42,-z,.09,2.86,.089,iron)
      for(let j=0;j<8;j++)f.box(k*1.88,1.37,-z+j*.102,.044,2.72,.031,iron)
    }
    for(const j of [0,1,2])f.box(k*1.88,.18+j*1.16,-.99,.09,.092,2.94,iron)
    for(const u of [2.22,8.93]){
      for(let j=0;j<10;j++)f.box(k*u,j*.4+.12,.147,.88,.35,.48,cream)
      for(let j=0;j<8;j++)f.box(k*u,j*.414+11.52,.143,.98,.357,.4,cream)
      f.box(k*u,7.58,.083,.41,7.53,.27,red)
      f.box(k*u,15.05,.134,.81,.87,.57,stone)
      f.ball(k*u,15.71,.134,.24,.24,.24,cream)
    }
    arch(f,x,9.46,3.13,.73,.214,.192)
    for(let i=-1;i<=1;i++)f.box(x+i*1.94,10.3-Math.abs(i)*.18,.222,.26,.45,.33,cream)
    // Low segmental parapets conceal the roof behind the two side bays.
    for(let i=-10;i<=10;i++){
      const r=.97-.0093*i*i
      f.box(x+.294*i,14.86+r/2,.022,.306,r+.12,.49,red)
      f.box(x+.294*i,14.94+r,.028,.33,.16,.62,cream,0,-i*.062)
    }
    const side=face(f,k*w/2,-6.87,k*pi/2)
    for(let i=-2;i<=2;i++)for(const y of [2.09,5.43,8.74,12.81])worksLight(side,2.58*i,y,1.44,2.21)
  }
  for(const y of [3.79,11.24,14.42,14.81])f.box(0,y,.14,w+.36,.19,.46,cream)
  for(let j=-1;j<=1;j++){
    const x=5.79*j
    for(const [level,y] of [5.19,8.59,12.83].entries()){
      const count=j||level!==2?3:2,step=j?1.8:3.1/count
      for(let i=0;i<count;i++){
        const u=i-(count-1)/2
        const h=level===1?2.83-.26*Math.abs(u):2.24
        front.opening({id:'bay-'+(j+1)+'-'+level+'-'+i,kind:'fixed',x:x+u*step,y:y+(h-2.24)/2,
          width:step-.29,height:h,lights:!j&&level!==2?1:2,rows:3,trim:ironwork})
      }
      for(let i=0;i<=count;i++)f.box(x+(i-count/2)*step,y+(level===1?.18:0),.07,.26,level===1?2.76:2.43,.213,cream)
    }
    if(!j){
      arch(f,0,9.45,1.69,.79,.217,.197)
      for(const y of [5.57,9.46])f.box(0,y,.11,3.25,.14,.21,cream)
      f.box(0,10.17,.21,.41,.41,.29,stone)
    }
  }
  f.box(0,14.82,-depth/2,w,.18,depth,slate)
  for(const [r,c,z] of [[1.17,red,.03],[.61,cream,.12],[.44,iron,.19]])
    f.cyl(0,15.06,z,r,r,.22,c,32,0,pi/2)
  // Freestanding capitals span the brickwork, downstands and window heads.
  for(const [text,y,height] of [['FRANK  COOPER',10.39,.78],['OXFORD  MARMALADE',6.58,.77]]){
    f.box(0,y+.065,.221,15.27,.043,.048,iron)
    inscription(f,{text,x:0,y,height,advance:1.15,z:.285,colour:'#f4e6c9',range:220})
  }
  for(let i=-3;i<=3;i++)for(const [level,y] of [5.42,8.76,12.92].entries())
    rear.opening({id:'light-'+level+'-'+(i+3),x:i*2.45,y,width:1.56,height:2.19,kind:'segmental',lights:4,rows:4,trim:ironwork})
  // Boiling room and boiler house behind the bottling and cutting rooms.
  works(-344.8,282.86,-370,284.42,7.61,5.41,6,brick,true)
  works(-344,276.4,-352.29,276.96,6.37,4.79,2)
  f.cyl(3.1,10.83,-19.6,.66,1.1,22.83,'#8f4835',16)
  f.block(3.1,-19.6,2.21,2.21)
  for(const y of [20.78,21.93,22.28])f.cyl(3.1,y,-19.6,.83,.83,.21,'#563c32',16)
  industrialFlue(face(f,3.1,-19.6),22.4,.53,16)
  wall(-353.26,259.86,-342.44,259.37,1.32,brick)
  wall(-342.44,259.37,-339.6,284.41,1.98,brick)
}

// Moore's two ranges around Cobb's Castle Hotel. The eight plots, two
// projecting polygonal bays, curved hotel cap and rear wings follow the
// surviving fabric (Earth, from the north; EA 1 m survey). Occupiers after
// Oxford Heritage Walks IV p 32. Unidentified windows have no trade names.
function moore(f,n,west){
  const w=f.w/n,red=material('brick',west?'#934731':'#894630'),tile='#824434'
  const depth=10.46,eaves=10.63,rise=3.97
  const model=building(f,{id:'park-end/victoria-'+(west?'west':'east'),period,width:f.w,depth,eaves,wall:red,
    roof:{kind:'cross-gables',rise,cover:tile},source:'Taunt POX0106012 and POX0088436, east gable and hipped oriel. Oxford Heritage Walks IV p 32.',
    inferred:'Western windows repeat the eastern detail. Shop joinery, stock, colour and rear lights conjectural.'})
  f.box(0,eaves/2-.62,-depth/2,f.w,eaves+1.24,depth-2*facingDepth,red)
  f.block(0,-depth/2,f.w,depth)
  const front=model.elevation('front',f,{base:-1.24,skin:true})
  const back=model.elevation('rear',face(f,0,-depth,pi),{base:-1.24,skin:true})
  for(let i=0;i<n;i++){
    const x=w*(i+.5-n/2),oriel=west?i===2:i===1
    const chemist=!west&&i===0,fruit=west&&(i===1||i===2)
    const g=face(f,x,0)
    const id='plot-'+(i+1)
    for(const y of [3.74,4.27,6.57,7.49,9.94,10.36])g.box(0,y,.05,w,.129,.219,stone)
    for(const k of sides)g.box(k*(w/2-.151),7.17,.049,.26,6.88,.26,red)
    if(oriel){
      front.bay({id:id+'-oriel',x,width:4.78,frontWidth:2.43,projection:1.14,lights:2,
        base:3.74,top:eaves,tiers:[{y:5.42,height:1.9},{y:8.66,height:1.91}],
        courses:[4.27,6.57,7.49,9.94,10.36],surround:red,trim:cream,mullion:.18})
      // The forward hip reaches the oriel, leaving a wedge of sky
      // between the adjoining coped gables in Taunt's photographs.
      hip(face(g,0,(1.14-depth)/2,pi/2),depth+1.14,w,eaves,rise-.62,tile)
    }else{
      const attic=crossGable(front,id+'-gable',{x,width:w,eaves,rise,depth,wall:red,cover:tile,coping:stone})
      g.gable(0,eaves,-depth+.1,.2,rise,w,red,pi/2)
      attic.opening({id:'loft',kind:'sash',x:0,y:12.47,width:.77,height:1.21,lights:1,rows:2})
      for(const [level,y] of [5.43,8.69].entries())for(let j=-1;j<=1;j++){
        const u=j*w*.222
        front.opening({id:id+'-'+level+'-'+(j+1),kind:'sash',x:x+u,y,width:w*.17,height:1.96,lights:1,rows:2})
        g.box(u,y+1.102,.051,w*.17+.19,.232,.19,cream)
      }
    }
    front.shop({id:id+'-case',x,width:w-.14,entry:fruit?(i===1?1:-1):0,
      name:chemist?'G. WALKLETT  •  CHEMIST':fruit?(i===1?'JOSEPH WHITE':'& SON'):'',
      trade:chemist?'drugs':undefined,tint:chemist?'#4a3024':fruit?'#2d4738':'#343d44'})
    if(fruit){
      // Shallow trays leave the two neighbouring entrances free.
      for(let j=-2;j<=2;j++){
        const u=(i===1?-.87:.87)+j*.76
        g.box(u,.747,.378,.73,.17,.409,'#916d4b')
        for(let row=0;row<2;row++)for(let a=-2;a<=2;a++)
          g.ball(u+a*.132,.864+row*.085,.47-row*.17,.066,.066,.066,{ornament:j<0?'#9e4426':'#af9d46'})
      }
    }
    if(chemist){
      g.sign('POST  OFFICE',0,3.81,.49,3.46,.416,'#842f23',cream)
      g.cyl(-2.12,.781,2.21,.39,.39,1.56,'#a0261b',16)
      for(const y of [.18,1.4,1.56])g.cyl(-2.12,y,2.21,.453,.453,.116,y<1?iron:'#ac281b',16)
      g.box(-2.12,1.24,2.59,.354,.108,.08,iron)
      g.block(-2.12,2.21,.8,.8,false)
    }
    if(west&&i===2)g.sign('VICTORIA  BUILDINGS',0,7.04,1.158,2.4,.49,cream,iron)
    for(const [level,y] of [2,5.32,8.73].entries())for(const k of sides)
      back.opening({id:id+'-'+level+'-'+k,x:-x+k*1.33,y,kind:'sash',width:1.44,height:1.97,lights:2,rows:4})
    if(i%2===1){
      const chimney=face(g,w/2,-6.23,pi/2)
      chimney.box(0,11.46,0,1.722,1.82,.736,red)
      stack(chimney,0,13.42,0,4,brick)
    }
  }
}
function hotel(){
  const f=run(-389.63,262.13,-401.64,262.87)
  const {model,front}=streetRange({id:'park-end/castle-hotel',period,depth:10.31,eaves:10.08,
    wall:material('brick','#995039'),roof:{kind:'pitched',rise:3.24,cover:'#754538'},
    source:'Oxford Heritage Walks IV p 32. Surviving turret and rear wing.',
    inferred:'Bar frontage, glazing and colours estimated.'},f)
  const turret=face(f,3.88,-.27)
  turret.cyl(0,6.92,0,1.84,1.84,7.32,brick,8,0,0,pi/8)
  for(const y of [3.56,6.83,10.47])turret.cyl(0,y,0,2.19,2.19,.28,cream,8,0,0,pi/8)
  turret.cyl(0,11.47,0,1.58,2.47,1.83,slate,8,0,0,pi/8)
  turret.cyl(0,13.72,0,.43,1.63,2.79,slate,8,0,0,pi/8)
  turret.cyl(0,15.18,0,.74,.74,.24,iron,8)
  turret.cyl(0,15.91,0,.039,.093,1.68,iron)
  const facets=[-2,-1,0,1,2].map(k=>model.elevation('turret-'+(k+2),
    face(face(turret,0,0,k*pi/4),0,1.86),{width:2*1.86*Math.tan(pi/8),base:3.56,top:10.47,skin:true}))
  for(const [level,y] of [5.32,8.57].entries()){
    for(const [i,x] of [-4.18,-1.31,1.05].entries())
      front.opening({id:'room-'+level+'-'+i,kind:'sash',x,y,width:i?1.58:2.32,height:2.12,lights:2,rows:2})
    for(const b of facets.slice(1,4))b.opening({id:'room-'+level,kind:'sash',x:0,y,width:1.21,height:2.07,lights:2,rows:2})
  }
  front.shop({name:'THE   CASTLE   HOTEL',trade:'pub',entry:0,tint:'#42332a',style:'oak',width:f.w-.14})
  stack(f,-4.97,13.43,-5.19,5,brick)
  works(-400.44,273.04,-399.68,292.16,6.98,6.82,5)
}

// Tollit's 1885 Eagle tower (CEDBP 1020 OS, Woolley fig 10): different
// heights each side of the round-headed hoist, oculus and parapet. The
// siting within the earlier Eagle/Weaving complex is approximate.
function eagle(){
  const gate=run(-278.81,252,-287.56,252.47)
  for(const k of sides){
    const x=3.67*k
    gate.box(x,1.68,0,.84,3.91,.88,brick)
    gate.block(x,0,.88,.88)
    for(const y of [.28,3.31,3.74])gate.box(x,y,0,1.09,.194,1.1,stone)
    gate.cyl(x,4.27,0,.451,.29,.91,{gas:'#f9d393'},6)
    gate.cyl(x,4.89,0,.05,.56,.42,iron,6)
    for(let i=0;i<22;i++)gate.box(3.19*k,1.36,-i*.142,.047,2.73,.047,iron)
    for(const y of [.16,1.27,2.41])gate.box(3.19*k,y,-1.51,.083,.09,3.19,iron)
    gate.beam(0,5.14,0,k*1.26,5.71,0,.228,iron)
    for(let i=0;i<6;i++)gate.beam(k*(.37+i*.147),5.26+i*.075,0,k*(.71+i*.15),4.96+i*.072,0,.127,iron)
  }
  gate.ball(0,5.24,0,.34,.57,.32,iron)
  gate.ball(.18,5.72,0,.21,.23,.19,iron)
  arch(gate,0,3.36,3.69,1.29,.04,.196,iron)
  gate.sign('EAGLE   BREWERY',0,4.36,.19,5.46,.627,'#263933',cream)
  const t=run(-282.04,271,-290.67,271.47)
  range(t,20.7,15.84,1.83,'#975038')
  for(const y of [3.34,8.53,14.47,16.96])t.box(0,y,.081,8.95,.256,.48,cream)
  t.box(0,15.87,.02,8.67,2.07,.31,brick)
  for(const side of sides){
    t.box(side*3.94,8.27,.092,.56,17.02,.38,brick)
    t.cyl(side*3.94,17.44,.092,.32,.44,.97,stone,8)
    t.ball(side*3.94,18.03,.092,.274,.27,.27,cream)
  }
  for(const y of [2.01,5.83,10.98,15.64])worksLight(t,2.07,y,1.51,y>15?1.26:2.21)
  t.cyl(-1.49,6.25,.098,1.23,1.23,.26,cream,24,0,pi/2)
  t.cyl(-1.49,6.25,.25,.961,.961,.141,iron,24,0,pi/2)
  for(let i=0;i<4;i++)t.box(-1.49,6.25,.34,.051,1.93,.057,cream,0,i*pi/4)
  loading(t,-1.52,0,2.84,2.83)
  loading(t,-1.52,8.79,2.31,3.45)
  arch(t,-1.52,12.16,1.42,1.21,.19,.349)
  opening(t,-1.49,15.71,2.47,1.33,2)
  const side=face(t,-4.32,-10.38,-pi/2)
  for(let i=-2;i<=2;i++)for(const y of [2,5.66,9.88,13.61])worksLight(side,i*3.82,y,2.08,2.13)
  t.cyl(4.92,12.1,-16.71,.66,1.31,24.2,brick,12)
  t.cyl(4.92,24.03,-16.71,.88,.88,.48,'#693a2c',12)
  works(-292.04,265,-312.97,266.49,7.62,8.06,5)
  works(-299,294,-300.52,274.41,6.46,6.14,5)
  works(-291,293,-306.25,294.31,7.47,8.33,4)
  works(-280.57,268.92,-279.2,292.65,11.24,10.81,6,'#a35e43',true)
  works(-270.49,251.17,-267.66,291.97,14.13,10.42,9,'#934938',true)
  works(-256.1,250.33,-253.3,289.47,13.51,9.61,9,'#a45e41')
  works(-239.99,290.85,-265.87,292.36,8.84,5.31,6)
}

// The east corner of Hollybush Row. Minn POX0106397 and POX0106420
// (May 1914) show two storeys below the hip, a small dormer to the Row
// and advertising wrapped round the corner. The 1898–1900 OS extract
// (8 Hollybush Row assessment p 7) stops the plot at the brewery gate.
function hollybushCorner(){
  const depth=10.22,eaves=5.73,rise=3.84
  const {front,rear,right,model}=hippedRange({id:'park-end/hollybush',period,
    from:[-287.65,252.58],to:[-314.21,254.34],depth,eaves,wall:material('brick','#9b654b'),
    cornice:iron,roof:{kind:'hipped',rise,cover:slate},source:'OS 1898–1900 and Minn POX0106397, POX0106420.',
    inferred:'Five divisions retained. Openings away from the corner, east hip, yard and colours estimated.'})
  const pitch=front.w/5
  function light(f,id,x,y,width,height){
    f.opening({id,x,y,width,height,kind:'sash',lights:2,rows:4})
    f.box(x,y+height/2+.09,.052,width+.26,.168,.19,'#7b4935')
  }
  function door(f,id,x){
    f.door({id,x,width:.94,height:2.07,sill:gradedSill(f,x,.94),paint:'#343b36',fanlight:'square',fanHeight:.29})
  }
  for(let i=0;i<5;i++){
    const x=(i-2)*pitch,hand=i%2?-1:1
    const u=x+hand*.83,v=x-hand*1.58
    door(front,'door-'+i,v)
    light(front,'parlour-'+i,u,1.58,1.42,1.43)
    light(front,'chamber-'+i,i===4?v:u,4.43,1.19,1.41)
    door(rear,'yard-'+i,-v)
    for(const y of [1.58,4.43])light(rear,'rear-'+i+'-'+y,-u,y,1.08,1.34)
    if(i%2===1){
      stack(front,x+pitch/2,eaves+rise-.17,-depth/2,3,brick)
      front.cyl(x+pitch/2,eaves/2,.158,.058,.058,eaves,iron,8)
    }
  }
  for(const [i,x] of [-2.48,.36,3.17].entries()){
    light(right,'room-'+i,x,4.38,1.36,1.23)
    if(i===1)door(right,'return-door',x)
    else light(right,'shop-'+i,x,1.58,1.47,1.42)
  }
  front.cyl(0,eaves-.06,.142,.076,.076,front.w,iron,8,pi/2)
  const end=front.w/2
  front.sign('BOVRIL',end-1.03,3.14,.09,1.97,.64,'#63352c',cream)
  for(const [f,x,w,h,y] of [[front,end-1.02,1.86,1.41,4.39],[right,-4.28,1.56,2,4.22],[right,-2.17,3.97,.62,3.14]]){
    f.box(x,y,.064,w,h,.092,'#4e4337')
    f.box(x,y,.119,w-.097,h-.11,.031,'#c5ae86')
  }
  // The shallow cap pitches back to meet the steeper main slope.
  const z=-1.62,y=eaves-z*rise*2/depth
  const frame=face(right,1.03,z)
  frame.box(0,y+.54,-.88,1.62,1.32,1.44,'#57483e')
  frame.box(0,y+1.22,-.77,1.86,.13,1.97,slate,0,0,.13)
  const dormer=model.elevation('dormer',frame,{width:1.62,base:y-.11,top:y+1.16,skin:true,wall:material('wood','#57483e')})
  dormer.opening({id:'attic',kind:'casement',x:0,y:y+.54,width:1.29,height:.87,lights:2,rows:2})
}

export function parkEndSouth(){
  cooper()
  moore(run(-371.8,261.08,-389.63,262.13),3,false)
  hotel()
  moore(run(-401.64,262.87,-434.34,265.11),5,true)
  for(const [x,z,d] of [[-426,275,13],[-416,274,19],[-410,273,17],[-387.8,273,18],[-379,272,19],[-370,272,11]])
    works(x,z,x+1.11,z+d,6.28,6.49,3)
  works(-425,296.81,-400.88,295.39,5.35,4.29,6)
  works(-402,302.28,-422.48,303.46,5.54,4.16,5)
  eagle()
  hollybushCorner()
  works(-270.55,251.07,-278.7,251.68,15.46,7.41,2)
  works(-318,274.65,-308,273.55,7.4,4.57,3,'#8b523d')
  works(-303.9,286.71,-319.1,288.09,5.11,4.57,4)
  // Narrow cart shed and open court behind the Park End dwellings.
  works(-219.2,273.8,-222.6,262.4,5.17,4.17,3)
  works(-239.31,270,-230,267.51,8.18,5.25,2)
  const {front:depository}=industrialRange({id:'park-end/depository',period,from:[-204.29,246.68],to:[-232.46,248.76],
    depth:12.91,levels:3,floor:3.22,bays:7,rise:3.7,wall:material('brick','#9c5f46'),segmental:true,
    ends:[1],doors:[3],hoist:3,rearDoors:[3],graded:true,source:'POX0081074, 1910–12 valuation plan.',
    inferred:'Seven bays, hoist, lettering and rear elevation estimated.'})
  // Keep the jib and the three vertically aligned loading openings clear.
  for(const k of sides)depository.sign(k<0?'SAUNDERS':'FURNITURE   DEPOSITORY',k*8.06,6.44,.167,10.9,.59,'#522e26',cream)
  works(-200.74,246.38,-204.33,246.63,15.44,7.11,1)
  works(-186.91,245.47,-200.68,246.43,25.6,8.63,4,'#a56445')
  works(-190.66,275.64,-206.52,277.3,9.57,5.07,4)
  wall(-206.1,300.34,-237.76,308.32,1.52)
  wall(-237.76,308.32,-237.5,340.23,1.48)
  // Between the race and Lower Fisher Row.
  terrace(-161.87,271,-169.69,244.67,5,6.79,5.93,'#a67754')
  terrace(-147.63,302.73,-162.17,271.36,7,8.21,6.22,'#a76246')
  terrace(-137.92,318.41,-147.62,302.8,4,7.42,5.84,'#ae8760')
  works(-151.73,348.52,-155.84,342.6,7.4,4.23,2)
}
