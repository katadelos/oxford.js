import {shopCase,shoulder} from '../../architecture/shopCase.js'
import {hollybush} from '../../survey/breweryCourts.js'
import {carboy} from '../../architecture/shopVessels.js'
import {projection,cantedPlan} from '../../architecture/masonry/facetedBay.js'
import {pillarBox} from '../../architecture/letterBoxes.js'
import {shopPier,castEaves,drip,billFrame,strapPair} from '../../architecture/industrialCourt.js'
import {groundLevel} from '../../architecture/range.js'
import {placed} from '../../core/placement.js'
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
import {plot,width as hotelWidth,depth as hotelDepth,rise as hotelRise} from '../../survey/castleHotel.js'
import {castleFront} from './castleHotelFront.js'
import {castleRoom} from './castleHotelRoom.js'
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

// Street View, Aug 2024, -423.13/251.43 looking south and east,
// -401.97/258.94 looking SW, -372.09/257.12 looking SW. The apparent
// two-storey bay on the western centre gable breaks back above the
// first floor! Count three lights below four, except on the hipped
// oriel at the east. POX0088436 and POX0106012 confirm that asymmetry
// and the tiny vent in the gable. Project the later fabric back to 1907.
// Projection depths, strips of stone, colour and hidden returns inferred.
function mooreBay(model,front,g,x,w,id,form,red,depth,eaves,rise,tile){
  const all=form==='full'||form==='hip',hipped=form==='hip',cant=form==='cant'
  const width=w*(all?.824:.779),flat=cant?width*.45:hipped?2.26:width
  const out=hipped?1.14:cant?1.069:.862,base=3.732,top=all?eaves:7.384
  const bay=projection(g,cantedPlan({width,frontWidth:flat,projection:out}))
  front.aperture({part:id,x,width,base,top})
  const {leaves}=bay.storey(model,{id,base,top,wall:red})
  const cap=retain(g,'stone-labels',380)
  const ledge=y=>bay.band(y,cream,[[-.129,-.079],[.033,-.079],[.034,-.072],[.041,-.072],
    [.043,-.079],[.066,-.079],[.071,-.074],[.071,-.021],[.064,-.017],[0,-.003],[-.129,.003]])
  bay.deck(base,stone,true)
  bay.deck(top,'#645d58')
  bay.weather({y:top+.012,rise:.036,out:.093,thickness:.067,colour:hipped?iron:'#706966'})
  ledge(4.3765)
  if(all)ledge(7.719)
  else bay.band(7.262,'#834632',[[0,-.062],[.034,-.062],[.034,-.04],[.049,-.04],[.049,.082],[0,.082]])
  function windows(plane,level,n,span){
    const y=level?8.721:5.432,h=level?2.004:2.111
    const step=span/n,width=step-.142
    const f=retain(plane,'mullions',380)
    for(let j=0;j<n;j++){
      const u=(j+.5-n/2)*step
      plane.opening({id:id+'-'+level+'-'+j,kind:'sash',x:u,y,width,height:h,lights:1,rows:2,sill:false})
      if(j){
        const v=u-step/2
        f.box(v,y,.019,.146,h,.059,cream)
        f.box(v,y,.058,.108,h,.022,cream)
        for(const k of sides){
          f.box(v+k*.046,y,.071,.009,h,.007,stone)
          f.box(v,y+k*(h/2-.068),.069,.133,.104,.016,cream)
        }
      }
    }
    f.box(0,y+h/2+.113,.041,span+.331,.223,.151,cream)
    drip(f,0,y+h/2+.216,.092,span+.234,stone)
    if(level&&!all)f.box(0,y-h/2-.034,-.039,span+.092,.072,.214,stone)
    for(const k of sides)for(const v of [y-.425,y+.417]){
      const l=(plane.w-span)/2
      f.box(k*(plane.w-l)/2,v,.015,l,.139,.042,cream)
    }
  }
  for(const [j,f] of leaves.entries()){
    const face=j===1
    if(face||!all||hipped)windows(f,0,face?(hipped?2:cant?1:3):1,face?flat*(hipped?.86:cant?.62:.718):f.w*.674)
    if(all&&(face||hipped))windows(f,1,face?(hipped?2:4):1,face?flat*(hipped?.86:.859):f.w*.674)
    if(!face&&all&&!hipped)for(const y of [5.007,5.849,8.296,9.138])
      f.box(0,y,.015,f.w,.139,.042,cream)
  }
  if(!all){
    const upper=front.elevation(id+'-upper',g,{width:w,base:top,top:eaves})
    windows(upper,1,4,w*.641)
    for(const k of sides){
      const u=k*(width/2+.061)
      cap.box(u,7.341,.086,.274,.349,.206,stone)
      cap.box(u,7.517,.094,.319,.047,.238,cream)
      cap.ball(u,7.626,.123,.086,.116,.091,stone)
    }
  }
  if(hipped){
    hip(face(g,0,(out-depth)/2,pi/2),depth+out,w,eaves,rise-.62,tile)
    return
  }
  const z=all?out:0
  const attic=crossGable(front,id+'-gable',{x,width:w,eaves,rise,depth:depth+z,z,wall:red,cover:tile,coping:stone})
  g.gable(0,eaves,-depth+.1,.2,rise,w,red,pi/2)
  // A single slot with a projecting stool under the taller gables.
  if(!all){
    attic.opening({id:'loft',kind:'fixed',x:0,y:12.244,width:.354,height:.739,lights:2,rows:3,sill:false})
    cap.box(0,11.844,-.019,.523,.063,.173,cream)
    cap.box(0,12.714,.03,.67,.2,.116,cream)
  }
  for(const k of sides){
    cap.beam(k*w/2,eaves+.11,z+.108,0,eaves+rise+.18,z+.108,.047,cream)
    cap.box(k*(w/2-.205),eaves+.018,z+.046,.457,.226,.215,cream)
  }
  cap.cyl(0,eaves+rise+.238,z+.048,.03,.063,.222,tile,12)
  cap.ball(0,eaves+rise+.362,z+.048,.055,.068,.055,tile)
}

// G. Walklett's shop at 26. Taunt (POX0088436, 1904) catches
// the slim doorway on the right and a pillar box against Cooper's.
// Street View of the same end in August 2024: thin paired iron collars,
// little circular bosses between the shoulders of the two lights,
// broad fluted end pilasters, square panels under triangular caps.
// The present sign oversails the old cornice. Keep the older level.
function chemistCase(front,id,x,w){
  const tint='#5f3929',ivory='#d8c9ab',a=w/2-.334
  const {f,plane,light,head,entry,pier}=shopCase(front,id,x,w,{tint,top:3.724,
    rail:2.912,depth:.681,lining:'#a29779'})
  head(-w/2,w/2,'G. WALKLETT  •  CHEMIST')
  for(const k of sides){
    pier(k*(w/2-.183),.274,ivory)
    shopPier(plane,k*(w/2-.183),ivory)
  }
  entry(1.371,a,{fan:'diagonal',height:2.391,finish:'#493125'})
  const stops=[-a,-.641,1.205]
  light(-a,1.371,[-.641],{right:.166,bar:.056,frame:ivory,
    trade:'drugs',shelves:[.663,1.347],spacing:.543})
  for(let i=1;i<stops.length;i++)
    shoulder(f,stops[i-1],stops[i],2.819,.731,ivory,.364,stops[i]-stops[i-1]-.849)
  for(const u of stops){
    for(const y of [2.212,2.291,2.461])f.cyl(u,y,.718,.049,.047,.024,ivory,14)
    f.cyl(u,2.742,.733,.045,.047,.034,'#bd9a5c',16,0,pi/2)
    f.cyl(u,2.742,.761,.028,.034,.034,ivory,14,0,pi/2)
  }
  f.box(-.063,1.852,.368,2.206,.049,.382,'#65422c')
  for(const k of [-1,1]){
    f.beam(k*.921,1.57,.144,k*.921,1.84,.493,.025,'#ad9048')
    carboy(plane,k*.73,1.878,k<0?1:0)
  }
  // Small upper board is bedded to the oriel breast.
  f.box(0,3.836,.875,3.516,.452,.059,'#582a1e')
  plane.sign('POST  OFFICE',0,3.836,.913,3.46,.416,'#842f23',cream)
}

function victoriaCase(front,id,x,w,west,i){
  if(!west&&!i)return chemistCase(front,id,x,w)
  const a=w/2-.303
  const tint=(west?['#573629','#294034','#284134','#3e3038','#493e2e']:['','#2f4147','#58402d'])[i]
  const {f,plane,light,entry,pier,head}=shopCase(front,id,x,w,{tint,top:3.722,
    rail:west&&i===3?3.116:2.877,depth:.663,lining:i===1?'#5a4d37':'#483b31'})
  for(const k of sides){
    pier(k*(w/2-.165),.258)
    shopPier(plane,k*(w/2-.165),tint)
  }
  // Unidentified trades and arrangements of stock are inferred.
  // The only named western cases form the double fruit business.
  head(-w/2,w/2,west&&i===1?'JOSEPH WHITE':west&&i===2?'& SON':'')
  if(!west&&i===1){
    // Single broad case and small doorway below the eastern hip.
    light(-a,1.449,[-1.329,.077],{transom:2.42,steps:5,
      right:.212,sill:.704,trade:'tea',shelves:[.741,1.414]})
    entry(1.449,a,{height:2.342})
  }else if(!west){
    entry(-.603,.603,{fan:'festoon',height:2.208})
    light(-a,-.603,[-1.827],{transom:2.446,right:.165,trade:'boots',shelves:[.671,1.16,1.613]})
    light(.603,a,[1.819],{transom:2.446,left:.165,trade:'trunks',shelves:[.671,1.16]})
  }else if(!i){
    entry(-a,-.857,{height:2.23})
    light(-.857,a,[.716],{left:.232,sill:.548,trade:'trunks',shelves:[.573,1.207],spacing:.641})
    for(const u of [-.625,.716,a])f.box(u,2.634,.725,.109,.422,.063,tint)
  }else if(i===1){
    light(-a,.951,[-1.211,-.223],{transom:2.369,steps:3,
      right:.126,trade:'grocer',shelves:[.684,1.226,1.698]})
    entry(.951,a,{fan:'diagonal'})
  }else if(i===2){
    entry(-a,-.979,{fan:'diagonal'})
    light(-.979,a,[.629],{transom:2.369,steps:4,left:.132,trade:'jars',shelves:[.684,1.287]})
  }else if(i===3){
    entry(-.58,.58,{fan:'festoon',height:2.359})
    light(-a,-.58,[],{right:.203,trade:'stationer',shelves:[.691,1.283,1.871]})
    light(.58,a,[],{left:.203,trade:'paper',shelves:[.691,1.283,1.871]})
    for(const k of sides)shoulder(f,k<0?-a:.783,k<0?-.783:a,2.941,.71,cream,.483,.382)
  }else{
    light(-a,.865,[-1.242,-.216],{sill:.727,transom:2.523,steps:2,trade:'cloth',shelves:[.774,1.439]})
    entry(.865,a,{height:2.391})
  }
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
    inferred:'Aug 2024 Street View of surviving gables. Depths, upper side returns, shop joinery, stock, colour and rear lights conjectural.'})
  f.box(0,eaves/2-.62,-depth/2,f.w,eaves+1.24,depth-2*facingDepth,red)
  f.block(0,-depth/2,f.w,depth)
  const front=model.elevation('front',f,{base:-1.24,skin:true})
  const back=model.elevation('rear',face(f,0,-depth,pi),{base:-1.24,skin:true})
  for(let i=0;i<n;i++){
    const x=w*(i+.5-n/2)
    const chemist=!west&&i===0,fruit=west&&(i===1||i===2)
    const g=face(f,x,0)
    g.w=w
    const id='plot-'+(i+1)
    const form=(west?['square','full','cant','full','square']:['square','hip','square'])[i]
    mooreBay(model,front,g,x,w,id,form,red,depth,eaves,rise,tile)
    if(i)castEaves(g,-w/2,10.641,.473,3.674,-w/2)
    castEaves(face(g,0,-depth,pi),w/2-.083,10.584,w)
    victoriaCase(front,id+'-case',x,w,west,i)
    if(fruit){
      // Shallow trays leave the two neighbouring entrances free.
      for(let j=-1.5;j<=1.5;j++){
        const u=(i===1?-.694:.694)+j*.638
        const tray=retain(g,'fruit-crate')
        tray.box(u,.683,.951,.612,.063,.409,'#806144')
        for(const k of sides){
          const v=u+k*.29
          tray.box(v,.453,.943,.036,.704,.391,'#987853')
          tray.box(v,.122,.943,.047,.052,.434,'#6a4b3b')
          for(const y of [.714,.781]){
            tray.box(u,y,.951+k*.201,.613,.058,.019,'#b59068')
            for(const x of [-.29,.29])tray.cyl(u+x,y,1.164,.004,.005,.009,iron,8,0,pi/2)
          }
        }
        for(let row=0;row<3;row++)for(let a=0;a<5;a++){
          const v=u+(a-2)*.108+(row%2)*.024,z=.831+row*.112
          tray.ball(v,.768,z,.053,.057,.053,{ornament:j<0?'#a14323':'#cba049'})
          tray.cyl(v,.822,z,.002,.004,.018,'#6b4939',6)
        }
        g.block(u,.952,.612,.424,false)
      }
    }
    if(chemist){
      pillarBox(placed(g,-2.12,2.21,0,groundLevel(g,-2.12,2.21)),.253)
      g.block(-2.12,2.21,.571,.571,false)
    }
    if(west&&i===2)g.sign('VICTORIA  BUILDINGS',0,6.997,1.085,1.681,.358,cream,iron)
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
  const f=run(...plot),lot=f.w
  f.w=hotelWidth
  const range=streetRange({id:'park-end/castle-hotel',period,depth:hotelDepth,eaves:9.33,
    wall:material('brick','#995039'),frontDepth:.25,gableEnds:sides,roof:{kind:'pitched',rise:2.83,cover:'#754538'},
    workroom:{level:f.datum+hotelRise,ceiling:3.31},eavesTrim:false,
    source:'Oxford Heritage Walks IV p 31, Cobb 1888, no. 23. POX0081074 and Minn POX0106396 (1919). Oxford City Council, Heritage Impact Assessments p 34, former temperance hotel.',
    inferred:'Surviving bay joinery, gated strips and cresting projected back to 1907. Colours, floor levels, fittings and temperance service conjectural.'},f)
  const {rear}=range
  castleFront(f,range,lot)
  castleRoom(f,range)
  stack(f,-4.31,12.28,-5.19,5,brick)
  const lodging=face(f,lot/2-6.98,-10.31-9.56,-pi/2)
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
    for(const y of [4.876,7.738])rear.opening({id:'room-'+y+'-'+k,x:3.01+k*1.126,y,width:1.134,height:1.795,kind:'sash',lights:2,rows:4})
  }
  rear.door({id:'service',x:3.91,sill:hotelRise,width:1.02,height:2.22,paint:'#482f1f'})
}

// The east corner of Hollybush Row. Minn POX0106397 and POX0106420
// (May 1914) show two storeys below the hip, a small dormer to the Row
// and advertising wrapped round the corner. The 1898–1900 OS extract
// (8 Hollybush Row assessment p 7) stops the plot at the brewery gate.
function hollybushCorner(){
  const {depth}=hollybush,eaves=5.73,rise=3.84
  const {front,rear,right,model}=hippedRange({id:'park-end/hollybush',period,
    ...hollybush,eaves,wall:material('brick','#9b654b'),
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
  castEaves(front,front.w/2-.152,eaves-.014)
  castEaves(right,4.859,eaves-.014,depth)
  castEaves(rear,-front.w/2+.189,eaves-.014)
  const end=front.w/2
  front.sign('BOVRIL',end-1.03,3.14,.09,1.97,.64,'#63352c',cream)
  for(const [f,x,w,h,y] of [[front,end-1.02,1.86,1.41,4.39],[right,-4.28,1.56,2,4.22],[right,-2.17,3.97,.62,3.14]]){
    billFrame(f,x,y,.095,w,h,h>1.5?0:h>1?2:3)
  }
  // Minn's roof stack stands on the hip, short of the ridge.
  stack(right,-.77,8.622,-3.83,3,brick)
  right.box(-2.153,1.627,.041,2.233,1.49,.136,'#6a4a37')
  for(let j=-3;j<=3;j++)right.box(-2.153+j*.292,1.627,.114,.276,1.307,.063,'#beb396')
  right.box(-2.153,.883,.132,2.302,.141,.233,stone)
  for(const v of [1.138,2.133])right.box(-2.153,v,.17,2.218,.141,.047,'#786353')
  strapPair(right,-2.153,1.636,.196,2.218,1.489)
  right.box(-2.153,2.453,.098,2.463,.217,.263,'#5a4936')
  drip(right,-2.153,2.548,.206,2.501,iron)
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
