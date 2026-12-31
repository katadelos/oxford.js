import {run,face,gradedSill,passageVault,wall,arch,stack,cream,stone,iron,brick,slate,pi,sides} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {Shape,ExtrudeGeometry} from 'three'
import {retain} from '../../core/placement.js'
import {crossGable,wallInfill} from '../../architecture/gable.js'
import {hip,hippedRange} from '../../architecture/hipped.js'
import {fisherBacks} from './parkEndFisher.js'
import {leadRoof,ridgeLight} from '../../architecture/roofs/leadRoof.js'
import {yardGate} from '../../architecture/yardGate.js'
import {material} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {industrialRange,industrialFlue} from '../../architecture/industrial.js'
import {archer} from './parkEndArcher.js'
import {eagle,cartTrack,towerBrewery} from './parkEndEagle.js'
import {cooperFront,worksDepth} from '../../survey/cooper.js'
import {workLight,lineWorks,worksInterior} from './cooperInterior.js'
import {facingDepth} from '../../core/facade.js'

// OS plots and 1910–12 valuation plan POX0081074. Quinton's Victoria
// Works, no. 27. Taunt POX0088436 shows shops in 1904, POX0106012 the
// replacement lights in 1906. Minn POX0106420 (1914) confirms the latter
// and the low garden wall before the works extended to Hollybush Row.
const period=1907

// Quinton, CEDBP 206 NS in Woolley fig.20. Scale the floor plans by
// the 18.56 m frontage. The boiling floor fills the lower third of
// the L, the loft turns back beside it. Keep out the 1912 extensions.
function boilingRoom(f,depth,red){
  const source='Quinton 1902, CEDBP 206 NS (Woolley fig.20). POX0081074.'
  const inferred='Single-storey centre with roof lantern, loft eaves, flue height and external openings estimated.'
  const along=9.37,leg=5.12,end=5.31
  const workroom={openRoof:true,level:f.datum+.16,ceiling:3.4}
  const house=face(f,0,-depth-along)
  house.w=f.w
  const back=hippedRange({id:'park-end/cooper-loft',period,workroom,depth:end,eaves:7.38,wall:red,
    roof:{kind:'hipped',rise:1.67,cover:slate},source,inferred},house)
  const west=face(f,f.w/2-leg,-depth-along/2,-pi/2)
  west.w=along
  const side=streetRange({id:'park-end/cooper-return',period,workroom,gableEnds:sides,depth:leg,eaves:7.38,wall:red,
    roof:{kind:'pitched',rise:1.67,cover:slate},source,inferred},west)
  const room=face(f,-leg/2,-depth)
  room.w=f.w-leg
  const vat=streetRange({id:'park-end/cooper-boiling',period,depth:along,eaves:4.27,wall:red,
    workroom,gableEnds:sides,endIds:{'-1':'left',1:'right'},endDepth:{1:.13},eavesTrim:false,
    roof:{kind:'flat',rise:0,cover:slate},source,inferred},room,()=>{
      const light=ridgeLight(room,{x:0,z:-along/2,y:4.31,width:8.81,depth:3.5,rise:1.01,upstand:.1,bars:11})
      const r=room.w/2
      leadRoof(room,{y:4.31,support:[[-r,0],[r,0],[r,-along],[-r,-along]],openings:[light],
        lining:'#e4dcc5',deckThickness:.16})
    })
  function cut(plane,part,x,width,base=.16,h=2.46){
    plane.aperture({x,width,base,top:base+h,part,through:true})
    plane.part(part,{kind:'passage',x,y:base+h/2,width,height:h})
  }
  cut(vat.front,'boiling-doors',leg/2,3.02,.16,3.02)
  cut(vat.right,'stokehold',15.57-depth-along/2,1.62)
  cut(side.front,'pan-room',depth+along/2-15.57,1.62)
  cut(vat.rear,'store',-leg/2,2.2)
  cut(back.front,'boiling',0,2.2)
  // The two loft arms meet beyond the boiler. Carry the opening
  // through both wall leaves to the store for small jars.
  cut(side.right,'jar-store',6.63-(f.w/2-leg)-leg/2,2.32,3.79)
  cut(side.left,'loft',f.w/2-leg/2-6.63,2.32,3.79)
  cut(back.front,'return',6.63,2.32,3.79)
  for(const g of [back,side,vat])for(const plane of [g.front,g.rear,g.left,g.right]){
    if(plane===vat.right)lineWorks(plane,.16,4.15,.018)
    else lineWorks(plane,.16,g===vat?4.15:7.35)
  }
  // Linked glazed ridge over the jar loft, running south then east.
  const lantern=face(house,0,-end/2)
  ridgeLight(lantern,{x:1.95,z:0,y:8.92,width:6.44,depth:1.26,rise:.49,bars:9,upstand:.11})
  ridgeLight(face(west,0,-leg/2),{x:-.46,z:0,y:8.93,width:7.54,depth:1.32,rise:.54,bars:11,upstand:.12})
  for(const [plane,n,heights] of [[vat.left,3,[2.32]],[back.left,2,[2.01,5.67]],
    [back.rear,5,[1.92,5.79]],[back.front,3,[5.81]],[side.front,3,[5.76]]]){
    for(let i=0;i<n;i++)for(const y of heights){
      const span=plane===back.front?room.w:plane.w
      const x=(i+.5-n/2)*span/n-(plane===back.front?leg/2:0)
      if(plane===back.rear&&i===4)continue
      workLight(plane,{id:'bay-'+i+'-'+y,x,y,width:1.592,height:1.86,kind:'segmental',lights:3,rows:4})
    }
  }
  const x=-f.w/2+.74,z=-depth-along-end+.771
  f.cyl(x,10.83,z,.66,1.1,22.83,'#8f4835',16)
  for(const y of [20.78,21.93,22.28])f.cyl(x,y,z,.83,.83,.21,'#563c32',16)
  industrialFlue(face(f,x,z),22.4,.53,16)
}

// Woolley fig.21. The two end fruits hang from the ribbons below the
// main swag. The panel repeats between the narrow central mullions.
function oranges(f){
  const cut=retain(f,'carved-oranges')
  for(let j=-1;j<=1;j++){
    const x=j*3.1/3
    cut.box(x,6.867,.033,.998,.512,.139,stone)
    for(const k of sides){
      cut.box(x+k*.464,6.867,.115,.082,.543,.134,cream)
      cut.box(x,6.867+k*.236,.12,.97,.092,.143,cream)
      cut.ball(x+k*.327,6.943,.112,.088,.071,.055,cream)
      cut.ball(x+k*.334,6.743,.125,.057,.053,.042,cream)
      cut.beam(x+k*.333,6.734,.14,x+k*.342,6.962,.14,.036,cream)
    }
    for(let i=-3;i<=3;i++)cut.ball(x+i*.104,6.779+.012*i*i,.144,.063,.062,.061,cream)
  }
}

function cooper(){
  const f=run(...cooperFront),{w}=f
  const red=material('brick','#963e2d'),depth=worksDepth,eaves=14.79
  const model=building(f,{id:'park-end/cooper',period,width:w,depth,eaves,wall:red,
    roof:{kind:'flat',cover:slate},source:'Taunt POX0106012 (1906), Minn POX0106420 (1914), Woolley figs.19–21',
    workroom:{openRoof:true,level:f.datum+.16,ceiling:3.39},
    inferred:'1907. Quinton 1902 CEDBP 206 NS, Taunt POX0146861, POX0106035, POX0146854, POX0106015. Storey heights, fittings, positions of stock and staff estimated.'})
  // Recess the shell by a facing on both sides of the entrance. The same
  // vault carries the centre lights and leaves the cart way open behind.
  const radius=1.84,spring=2.86,rise=.65,base=spring+rise+.04
  const vault=face(f,0,-facingDepth)
  passageVault(vault,depth-facingDepth,base,radius,spring,rise,red)
  f.footprint(0,-depth/2,w,depth)
  model.part('cart-way',{kind:'passage',x:0,y:(spring+rise)/2,width:2*radius,height:spring+rise,spring,rise})
  const front=model.elevation('front',f,{base,skin:true})
  const rear=model.elevation('rear',face(f,0,-depth,pi),{base,skin:true})
  rear.aperture({x:-6.63,width:2.32,base:3.79,top:6.25,part:'jar-loft',through:true})
  lineWorks(front,base,eaves)
  lineWorks(rear,base,eaves)
  const wing=(w/2-radius)/2
  for(const k of sides){
    const x=k*5.79
    const ground=model.elevation(k<0?'east':'west',face(f,k*(radius+wing),0),
      {width:wing*2,base:-1.24,top:base,skin:true})
    lineWorks(ground,.16,base)
    for(let j=-1;j<=1;j++)workLight(ground,{id:'light-'+(j+1),x:x-k*(radius+wing)+j*1.8,
      y:2.17,width:1.47,height:1.72,kind:'fixed',lights:4,rows:4})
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
    const profile=new Shape()
    profile.moveTo(x-3.03,14.78)
    let last
    for(let i=-10;i<=10;i++){
      const u=x+.303*i,y=15.83-.0093*i*i
      profile.lineTo(u,y)
      if(last)f.beam(...last,u,y,.041,.221,cream)
      last=[u,y,.041]
    }
    profile.lineTo(x+3.03,14.78)
    const {vertices,pose}=wallInfill(f,red)
    const segment=new ExtrudeGeometry(profile,{depth:.51,bevelEnabled:false})
    segment.translate(0,0,-.453).applyMatrix4(pose)
    vertices.push(...segment.attributes.position.array)
    const side=model.elevation(k<0?'garden':'party',face(f,k*w/2,-depth/2,k*pi/2),
      {width:depth,base:-1.24,top:eaves,skin:true})
    lineWorks(side,.16,eaves)
    if(k<0)for(let i=-2;i<=2;i++)for(const y of [2.09,5.43,8.74,12.81])
      workLight(side,{id:'works-'+i+'-'+y,x:2.58*i,y,width:1.44,height:2.21,kind:'segmental',lights:3,rows:5})
  }
  for(const y of [3.79,11.24,14.42,14.81])f.box(0,y,.14,w+.36,.19,.46,cream)
  for(let j=-1;j<=1;j++){
    const x=5.79*j
    for(const [level,y] of [5.19,8.59,12.83].entries()){
      const count=j||level!==2?3:2,step=j?1.8:3.1/count
      for(let i=0;i<count;i++){
        const u=i-(count-1)/2
        const h=level===1?2.83-.26*Math.abs(u):2.24
        workLight(front,{id:'bay-'+(j+1)+'-'+level+'-'+i,kind:'fixed',x:x+u*step,y:y+(h-2.24)/2,
          width:step-.29,height:h,lights:!j&&level!==2?1:2,rows:3})
      }
      for(let i=0;i<=count;i++)f.box(x+(i-count/2)*step,y+(level===1?.18:0),.07,.26,level===1?2.76:2.43,.213,cream)
    }
    if(!j){
      arch(f,0,9.45,1.69,.79,.217,.197)
      for(const y of [5.57,9.46])f.box(0,y,.11,3.25,.14,.21,cream)
      f.box(0,10.17,.21,.41,.41,.29,stone)
    }
  }
  oranges(f)
  const openings=[-2.65,2.62].map(x=>ridgeLight(f,{x,z:-7.41,y:14.91,width:1.79,depth:1.81,rise:.53,bars:3}))
  openings.push(ridgeLight(f,{x:-6.99,z:-9.13,y:14.91,width:1.67,depth:1.48,rise:.46,bars:3}))
  leadRoof(f,{y:14.91,support:[[-w/2,0],[w/2,0],[w/2,-depth],[-w/2,-depth]],openings,deckThickness:.157})
  for(const [r,c,z] of [[1.17,red,.03],[.61,cream,.12],[.44,iron,.19]])
    f.cyl(0,15.06,z,r,r,.22,c,32,0,pi/2)
  // Freestanding capitals span the brickwork, downstands and window heads.
  for(const [text,y,height] of [['FRANK  COOPER',10.39,.78],['OXFORD  MARMALADE',6.58,.77]]){
    for(const x of [-7.49,-3.16,-1.67,1.67,3.16,7.49])f.box(x,y+.065,.149,.05,.072,.302,iron)
    f.box(0,y+.065,.261,15.27,.05,.068,iron)
    inscription(f,{text,x:0,y,height,advance:1.15,z:.285,colour:'#f4e6c9',range:220})
  }
  for(let i=-3;i<=3;i++)for(const [level,y] of [5.692,8.76,12.92].entries()){
    if(!level&&i<=-2)continue
    workLight(rear,{id:'light-'+level+'-'+(i+3),x:i*2.45,y,width:1.56,height:level?2.19:1.536,kind:'segmental',lights:3,rows:4})
  }
  boilingRoom(f,depth,red)
  worksInterior(f)
  wall(-353.26,259.86,-342.44,259.37,1.32,brick)
  wall(-342.44,259.37,-339.6,284.41,1.98,brick)
  // Behind the boundary, short gable to Hollybush Row. The 25-inch
  // plan separates this from the boiling room. No 1912 extension.
  const shed=streetRange({id:'park-end/hollybush-store',period,from:[-341.09,294.32],to:[-342.15,282.96],
    depth:7.11,eaves:3.59,gableEnds:sides,wall:material('brick','#955f46'),roof:{rise:2.57,cover:slate},
    source:'OS city inset and POX0081074. Woolley figs.19–21 for Cooper’s chronology.',
    inferred:'Yard door, loft, walling and iron lights.'})
  for(const g of [shed.front,shed.rear])for(const k of sides)
    g.opening({id:'light-'+k,x:k*3.62,y:2.14,width:2.15,height:1.58,kind:'segmental',lights:4,rows:4})
  shed.front.door({id:'entry',width:2.72,height:2.84,paired:true,kind:'boarded'})
  shed.ends[-1].opening({id:'loft',x:0,y:4.28,width:1.49,height:1.36,kind:'casement',lights:2,rows:3})
}

// The 25-inch hatching returns down just the party side of each
// narrow lot, then stops well short of the low cross-range. Keep the
// other half open from the scullery door to the shared service court.
function scullery(f,id,length,width,depth,right,red){
  const k=right?1:-1,h=length>8.4?6.12:3.36
  const g=face(f,k*(f.w/2-width),-depth-length/2,-k*pi/2)
  g.w=length
  const {front,ends}=streetRange({id:'park-end/victoria-'+id,period,depth:width,eaves:h,
    wall:red,roof:{kind:'pitched',rise:width*.387,cover:slate},gableEnds:[-k],
    source:'OS 25-inch, POX0081074, Victoria Buildings.',
    inferred:'Back wing lengths and eaves, service doors and chimney placements estimated.'},g)
  const bays=length>10?4:3
  for(let j=0;j<bays;j++){
    const x=(j+.5-bays/2)*length/bays
    if(j===(k===1?1:bays-2))
      front.door({id:'kitchen',x,width:.92,sill:gradedSill(front,x,.92),height:2.06,paint:'#564035',kind:'boarded'})
    else front.opening({id:'room-'+j,x,y:1.784,width:1.159,height:1.427,kind:'sash',lights:2,rows:4})
    if(h>5&&j!==1)front.opening({id:'upper-'+j,x,y:4.766,width:1.061,height:1.277,kind:'sash',lights:2,rows:4})
  }
  const end=ends[-k]
  end.opening({id:'yard',x:0,y:1.717,width:1.288,height:1.33,kind:'casement',lights:3,rows:3})
  if(h>5)end.opening({id:'loft',x:0,y:4.814,width:1.113,height:1.338,kind:'casement',lights:2,rows:3})
  front.box(0,h-.111,.155,length,.129,.147,iron)
  front.cyl(-k*(length/2-.246),h/2,.158,.052,.052,h,iron,6)
  if(h>5)stack(front,-k*(length/2-1.231),h+width*.356,-width/2,2,red)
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
    g.w=w
    const id='plot-'+(i+1)
    for(const y of [3.74,4.27,6.57,7.49,9.94,10.36])g.box(0,y,.05,w,.129,.219,stone)
    for(const k of sides)g.box(k*(w/2-.151),7.17,.049,.26,6.88,.26,red)
    if(oriel){
      front.bay({id:id+'-oriel',x,width:west?4.29:4.78,frontWidth:2.43,projection:1.14,lights:2,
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
      for(let j=-1.5;j<=1.5;j++){
        const u=(i===1?-.694:.694)+j*.638
        g.box(u,.716,.347,.612,.17,.409,'#916d4b')
        for(let row=0;row<2;row++)for(let a=-1;a<=1;a++)
          g.ball(u+a*.146,.862,.438-row*.17,.073,.07,.073,{ornament:j<0?'#9e4426':'#af9d46'})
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
    const length=(west?[9.9,11.16,7.69,10.33,7.58]:[12.32,9.26,11.77])[i]
    const right=i%2===0&&i<n-1,hand=right?1:-1
    scullery(g,(west?'west-':'east-')+id,length,w*.528,depth,right,red)
    const door=-x+hand*w*.235
    back.door({id:id+'-yard',x:door,width:.941,height:2.131,sill:gradedSill(back,door,.941),kind:'boarded',paint:'#443835'})
    for(const [level,y] of [5.32,8.83].entries())for(const k of sides){
      if(k!==hand&&!level&&length>8.4)continue
      back.opening({id:id+'-'+level+'-'+k,x:-x+k*w*.234,y,kind:'sash',width:1.31,height:1.736,lights:2,rows:4})
    }
    if(i%2===1){
      const chimney=face(g,w/2,-6.23,pi/2)
      chimney.box(0,11.46,0,1.722,1.82,.736,red)
      stack(chimney,0,13.42,0,4,brick)
    }
  }
}
function hotel(){
  const f=run(-389.63,262.13,-401.64,262.87)
  const {model,front,rear}=streetRange({id:'park-end/castle-hotel',period,depth:10.31,eaves:10.08,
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
  const lodging=face(f,f.w/2-6.98,-10.31-9.56,-pi/2)
  lodging.w=19.12
  const wing=streetRange({id:'park-end/castle-lodging',period,depth:6.98,eaves:6.82,wall:material('brick','#914934'),
    roof:{kind:'pitched',rise:2.11,cover:slate},gableEnds:[-1],source:'OS 25-inch, Castle Hotel rear wing.',
    inferred:'Upper lodging rooms, yard door, two flues and roof pitch estimated.'},lodging)
  for(let i=-2;i<=2;i++){
    const x=i*3.714
    if(i===1)wing.front.door({id:'kitchen',x,sill:gradedSill(wing.front,x,1.23),width:1.23,height:2.14,paint:'#433729'})
    else wing.front.opening({id:'bar-'+i,x,y:1.935,width:1.748,height:1.926,kind:'sash',lights:3,rows:4})
    for(const b of [wing.front,wing.rear])b.opening({id:'bed-'+i,x,y:5.237,width:1.38,height:1.816,kind:'sash',lights:2,rows:4})
  }
  for(const k of sides){
    stack(wing.front,k*5.557,8.71,-3.49,3,brick)
    for(const y of [1.99,5.173])wing.ends[-1].opening({id:'back-'+y+'-'+k,x:1.68*k,y,width:1.331,height:1.733,kind:'sash',lights:2,rows:4})
    for(const y of [5.276,8.548])rear.opening({id:'room-'+y+'-'+k,x:3.51+k*1.126,y,width:1.134,height:1.795,kind:'sash',lights:2,rows:4})
  }
  rear.door({id:'service',x:2.64,sill:gradedSill(rear,2.64,1.22),width:1.22,height:2.27,paint:'#482f1f'})
}

// The east corner of Hollybush Row. Minn POX0106397 and POX0106420
// (May 1914) show two storeys below the hip, a small dormer to the Row
// and advertising wrapped round the corner. The 1898–1900 OS extract
// (8 Hollybush Row assessment p 7) stops the plot at the brewery gate.
function hollybushCorner(){
  const depth=10.22,eaves=5.73,rise=3.84
  const {front,rear,right,model}=hippedRange({id:'park-end/hollybush',period,
    from:[-287.65,252.58],to:[-327.97,255.42],depth,eaves,wall:material('brick','#9b654b'),
    cornice:iron,roof:{kind:'hipped',rise,cover:slate},source:'OS 1898–1900 and Minn POX0106397, POX0106420.',
    inferred:'Western three bays to the Hollybush corner inferred. Openings away from the corner, east hip, yard and colours estimated.'})
  const pitch=front.w/8
  function light(f,id,x,y,width,height){
    f.opening({id,x,y,width,height,kind:'sash',lights:2,rows:4})
    f.box(x,y+height/2+.09,.052,width+.26,.168,.19,'#7b4935')
  }
  function door(f,id,x){
    f.door({id,x,width:.94,height:2.07,sill:gradedSill(f,x,.94),paint:'#343b36',fanlight:'square',fanHeight:.29})
  }
  for(let i=0;i<8;i++){
    const x=(i-3.5)*pitch,hand=i%2?-1:1
    const u=x+hand*.83,v=x-hand*1.58
    door(front,'door-'+i,v)
    light(front,'parlour-'+i,u,1.58,1.42,1.43)
    light(front,'chamber-'+i,u,4.43,1.19,1.41)
    door(rear,'yard-'+i,-v)
    for(const y of [1.58,4.43])light(rear,'rear-'+i+'-'+y,-u,y,1.08,1.34)
    if(i%2===1&&i<7){
      stack(front,x+pitch/2,eaves+rise-.17,-depth/2,3,brick)
      front.cyl(x+pitch/2,eaves/2,.158,.058,.058,eaves,iron,8)
    }
  }
  for(const [i,x] of [-2.48,.36,3.17].entries()){
    light(right,'room-'+i,x,4.38,1.36,1.23)
    if(i===1)door(right,'return-door',x)
    else if(i===2)light(right,'shop-'+i,x,1.58,1.47,1.42)
  }
  front.cyl(0,eaves-.06,.142,.076,.076,front.w,iron,8,pi/2)
  const end=front.w/2
  front.sign('BOVRIL',end-1.03,3.14,.09,1.97,.64,'#63352c',cream)
  for(const [f,x,w,h,y] of [[front,end-1.02,1.86,1.41,4.39],[right,-4.28,1.56,2,4.22],[right,-2.17,3.97,.62,3.14]]){
    f.box(x,y,.031,w,h,.143,'#4e4337')
    f.box(x,y,.108,w-.097,h-.11,.037,'#c5ae86')
  }
  // Minn's roof stack stands on the hip, short of the ridge.
  stack(right,-.77,8.622,-3.83,3,brick)
  right.box(-2.153,1.627,.041,2.233,1.49,.136,'#6a4a37')
  for(let j=-3;j<=3;j++)right.box(-2.153+j*.292,1.627,.114,.276,1.307,.063,'#beb396')
  right.box(-2.153,.883,.132,2.302,.141,.233,stone)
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
  // The corner itself belongs to the Beckett Street houses in osney.js.
  // Their 8.79 m return stops at -426.42. Divide the remaining frontage
  // between the five shops rather than burying two inside that return.
  moore(run(-401.64,262.87,-426.38,264.56),5,true)
  industrialRange({id:'park-end/victoria-cart-shed',period,from:[-424.92,295.1],to:[-400.88,293.69],
    depth:4.31,levels:1,floor:3.162,bays:6,doors:[2,3,4],rearDoors:[0],ends:[-1],rise:1.752,
    segmental:true,graded:true,wall:material('brick','#875342'),source:'OS 25-inch, POX0081074.',
    inferred:'Service use, head heights and boarded door schedule estimated.'})
  const gate=run(-434.4,284.8,-434.9,297.4)
  yardGate(gate,{x:-2.73,clear:4.6,height:1.924,wall:brick})
  cartTrack(gate,-2.73,-.09,32.9,4.35)
  eagle()
  hollybushCorner()
  archer()
  towerBrewery()
  wall(-206.1,300.34,-237.76,308.32,1.52)
  // Stop at the court wall behind the two dormers at the bend.
  wall(-237.76,308.32,-237.58,331.37,1.48)
  fisherBacks()
}
