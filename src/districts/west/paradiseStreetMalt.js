import {site} from '../../core/site.js'
import {retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {gableFace} from '../../architecture/gable.js'
import {roofField,roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {face,gradedSill,iron,oak,slate,stone,sides} from '../../architecture/range.js'

// Oxford Archaeology OX19PS13 figs 2–5, §§2.2.4 and 3.2.3–11.
// Keep the long west gable on the channel plinth and the narrow east
// gable against the malt yard row. The 1899 map had already lost the
// 1878 link. Ignore office dormers, stairs and concrete-headed windows.
// The scar and cut joists give the platform level but not its projection.
export function oldMalthouse(){
  const frame=site(0,0,-57,488)
  const ne=[4.62,-7.32],nw=[-8.69,-3.15],sw=[-8.29,7.03],se=[7.77,-3.09]
  const outline=[ne,nw,sw,se],ends=[[nw,sw],[se,ne]],base=-.335,h=5.86,rise=3.54
  const wall=material('rubble','#b5a380'),plinth=material('ashlar','#89755b')
  const model=building(frame,{id:'paradise/old-malthouse',period:1907,width:Math.hypot(13.31,4.17),
    depth:7.7,eaves:h,wall,roof:{rise,cover:slate},outline:outline.map(v=>frame.survey(...v)),
    source:'Oxford Archaeology, OX19PS13 (2013) figs 2–5, pre-conversion masonry and joist ends',
    inferred:'Skew reconciled to bank and adjoining row, timber doors, ironwork and hoisting gear'})
  frame.footprintPolygon(outline)
  const [yard,river,rear,end]=outline.map(([x,z],i)=>{
    const [a,b]=outline[(i+1)%4],width=Math.hypot(a-x,b-z)
    const p=face(frame,(x+a)/2,(z+b)/2,Math.atan2(z-b,a-x))
    p.obstacle(0,-.22,width,.44)
    // All four leaves close on one another, the base drops to the
    // channel only below the reveal so the cart threshold stays open.
    p.box(0,-1.0575,-.186,width+.03,1.445,.433,plinth)
    if(i%2)gableFace(p,{width,base,eaves:h,rise,wall})
    const f=model.elevation(['front','river','rear','east'][i],p,
      {width,base,top:i%2?h+rise:h,skin:i%2===0})
    for(const k of sides)for(let j=0;j<9;j++){
      const length=j%2?.292:.472
      f.box(k*(width-length)/2,.576+j*.602,-.067,length,.293,.174,stone)
    }
    return f
  })
  const roof=([x,z])=>[x,h,z]
  const [west,east]=ends.map(([[x,z],[a,b]])=>[(x+a)/2,h+rise,(z+b)/2])
  // The ridge line bisects both gables. The corresponding rafters twist
  // so the two eaves can follow different bearings.
  roofPlanes(frame,{faces:[...roofField([roof(nw),roof(ne),east,west]),
    ...roofField([roof(se),roof(sw),west,east])],colour:slate,thickness:.093})
  frame.beam(...west,...east,.139,'#706960')
  function vent(f,id,x,y){
    f.opening({id,x,y,kind:'segmental',width:.91,height:1.03,rise:.099,lights:2,rows:3,
      trim:material('ashlar',stone)})
    f.box(x,y+.583,.025,.19,.216,.111,stone)
  }
  function hatch(f,id,x,sill,width,height){
    f.door({id,x,sill,width,height,paint:oak,trim:'#302723',kind:'boarded',paired:true})
    f.box(x,sill+height+.127,.021,width+.48,.216,.224,'#534234')
    for(const k of sides)for(const level of [.28,height-.31]){
      f.box(x+k*width*.341,sill+level,.002,width*.316,.067,.051,iron)
    }
  }
  hatch(yard,'cart',-1.79,gradedSill(yard,-1.79,1.62,.129),1.62,2.29)
  hatch(yard,'loading',-1.79,2.976,1.51,2.43)
  hatch(yard,'sacks',-5.02,2.976,1.45,2.43)
  vent(yard,'lower-west',4.07,1.73)
  vent(yard,'lower-middle',1.51,1.73)
  for(const x of [-1.04,3.3,6.57])vent(rear,'loft-'+x,x,4.26)
  vent(rear,'store',6.57,1.55)
  for(const k of sides){
    vent(river,'water-'+k,k*2.112,1.81)
    river.opening({id:'slit-'+k,x:k*2.28,y:6.34,width:.178,height:.517,
      kind:'fixed',lights:1,rows:1,trim:material('wood',oak)})
  }
  hatch(river,'hoist',-.141,h+.035,1.573,1.946)
  hatch(end,'loft',.04,h+.072,1.36,1.64)
  const deck=retain(river,'old-malthouse-platform')
  for(const k of sides){
    deck.box(k*1.03,4.623,.072,.187,2.44,.221,oak)
    deck.beam(k*1.03,3.56,.117,k*1.03,5.62,1.159,.161,oak)
    deck.box(k*1.03,5.677,.608,.158,.218,1.473,oak)
    deck.box(k*1.03,4.27,.136,.244,.13,.219,iron)
  }
  for(let i=0;i<8;i++)deck.box(0,5.823,.083+.16*i,2.398,.083,.155,'#6c523b')
  deck.box(-.141,8.157,.761,.18,.193,1.85,oak)
  deck.beam(-.141,8.44,.026,-.141,8.157,1.427,.097,iron)
  deck.cyl(-.141,8.001,1.509,.132,.132,.12,iron,12,Math.PI/2)
}
