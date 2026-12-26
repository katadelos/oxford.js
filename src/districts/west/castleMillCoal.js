import {run,stack,sides,groundLevel} from '../../architecture/range.js'
import {parcel,path} from '../../landscape/cover.js'
import {placed} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {dormer} from '../../architecture/roofs/assembly.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'

const wall=material('rubble','#afa28b'),brick=material('brick','#8f5545')
const slate='#606169',cap='#bead91',wood='#564132',paint='#d3caba'
const source='OS POX0582104 and 25-inch plate. Oxford Archaeology OXTL94 pp.5,8–9. Taunt POX0102516 (1901), POX0089619 (1903).'
const inferred='Retain Franklin’s dwelling and cottage in 1907. Court sash and dormer positions, roof pitches, stable door divisions and gate widths inferred.'

function range(id,from,to,depth,eaves,rise,level,roof){
  const frame=run(...from,...to)
  const host=placed(frame,0,0,0,level-frame.datum)
  host.w=frame.w
  return streetRange({id:'castle-mill/'+id,period:1907,source,inferred,from,to,depth,eaves,
    roof:{rise,cover:slate},gableBase:-1.84,gableEnds:sides,wall},host,roof)
}

// Taunt looks past a blank gable on the far side of Quaking Bridge.
// In the closer view a single small light pierces the lower return.
// Put the sashes and dormers described in OXTL94 towards the yard.
export function castleHouse(){
  const depth=6.18,eaves=5.87,rise=2.47
  const {front,rear}=range('castle-house',[-79.95,349.71],[-87.79,342.54],depth,eaves,rise,-6.08,
    (f,{width})=>{
      const pitch=2*rise/(depth+.22)
      const openings=[-2.94,2.97].map(x=>dormer(f,{x,z:-.46,y:eaves+.084+.57*pitch,
        pitch,opening:1.43,lift:1.18,rise:.49,headRise:0}))
      roofPlanes(f,{wings:[{width:width+.19,z:-depth/2,depth:depth+.22,y:eaves+.084,rise}],
        openings,colour:slate,thickness:.121})
    })
  for(const x of [-3.18,.13,3.32]){
    for(const y of [1.77,4.41]){
      if(x===.13&&y<2)continue
      front.opening({id:'sash-'+x+'-'+y,x,y,width:1.17,height:1.65,kind:'sash',lights:2,rows:4,trim:paint})
      front.box(x,y+.919,.023,1.54,.164,.257,cap)
    }
  }
  front.door({id:'yard',x:.13,width:1.06,sill:.1,height:2.18,kind:'boarded',paint:'#39443c'})
  front.box(.13,2.41,.074,1.59,.179,.33,cap)
  const ground=groundLevel(front,.13,.55),climb=.091-ground
  const treads=Math.max(1,Math.ceil(climb/.172))
  for(let j=0;j<treads;j++){
    const h=climb*(1-j/treads)
    front.box(.13,ground+(h-.12)/2,.17+j*.288,1.46,.12+h,.312,cap)
  }
  for(const f of [front,rear]){
    f.box(0,5.77,.132,f.w+.07,.142,.167,'#45423c')
    f.cyl(-4.84,2.85,.167,.064,.064,5.84,'#46443e',8)
  }
  stack(front,-4.52,8.19,-depth/2,2,brick)
  rear.course({y:.13,height:3.17,z:.012,depth:.076,material:brick})

  const wing=range('coal-wing',[-84.12,354.27],[-75.87,361.8],3.69,3.27,1.29,-5.91)
  wing.front.opening({id:'vent',x:.37,y:1.56,width:.46,height:.56,kind:'fixed',lights:1,rows:1})
  wing.front.box(.37,1.91,.053,.79,.132,.24,cap)
  wing.rear.door({id:'entry',x:-1.63,width:1.07,height:2.11,kind:'boarded',paint:wood})
  wing.rear.opening({id:'cottage',x:.92,y:1.55,width:1.36,height:1.39,kind:'casement',lights:2,rows:3})
  stack(wing.front,-3.46,4.49,-1.85,1,brick)

  const stable=range('coal-stable',[-73.38,359.08],[-66.23,351.24],3.64,3.44,1.25,-6.01)
  for(const x of [-2.84,2.94]){
    stable.front.door({id:'stall-'+x,x,width:1.69,height:2.37,kind:'boarded',paint:wood})
    for(const y of [.36,1.57])stable.front.box(x-.27,y,.067,1.114,.071,.046,'#393633')
    stable.front.box(x,2.58,.076,2.15,.24,.31,wood)
  }
  stable.front.opening({id:'rack',x:0,y:2.1,width:1.64,height:.84,kind:'fixed',rows:2,lights:4})
  // The lane returns beside the house. A cart can enter here but the
  // stable court is enclosed against the diagonal prison wall.
  for(const [a,b] of [[[-87.79,342.54],[-84.46,340.96]],[[-81.1,339.38],[-74.44,336.23]],
    [[-74.44,336.23],[-68.92,348.79]]]){
    const f=run(...a,...b)
    f.box(0,.574,0,f.w+.088,2.73,.324,brick)
    f.box(0,1.975,0,f.w+.16,.14,.412,cap)
    f.obstacle(0,0,f.w,.34)
  }
  const gate=run(-84.46,340.96,-81.1,339.38)
  parcel([[-87.79,342.54],[-74.44,336.23],[-68.92,348.79],[-75.97,356.69],[-82.41,351.25]],
    {colour:'#847660',height:0,priority:21})
  path([gate.survey(0,-.54),gate.survey(0,3.72),[-77.14,348.81],[-74.96,351.81]],
    2.54,{colour:'#99896e',height:0,priority:22})
  for(const k of sides){
    const x=k*gate.w/2
    gate.box(x,.836,0,.483,3.08,.483,brick)
    gate.box(x,2.42,0,.608,.168,.608,cap)
    gate.box(x,1.04,1.03,.089,2.02,1.56,wood)
    for(const y of [.27,1.85])gate.box(x-k*.05,y,1.03,.057,.105,1.53,'#34312c')
    gate.obstacle(x,.798,.437,2.06)
  }
}
