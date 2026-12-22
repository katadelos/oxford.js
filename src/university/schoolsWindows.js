// High Street, Street View July 2026. The tall hall pairs have iron
// guards, then lozenges, then two tiers of clear roundels. Projecting
// rooms replace two tiers with blind ashlar and carved outer panels.
import {sides,pi} from '../architecture/range.js'
import {samples} from '../architecture/geometry/surfaces.js'
import {carving,blade,carvedLeaf} from '../architecture/ornament/relief.js'
import {registerWindow} from '../architecture/windows/registers.js'
import {levels} from './schoolsLevels.js'

const blind=head=>({head,blind:true,cells:[{blind:'carved'},null,null,null,{blind:'carved'}]})
export const schoolsRegisters={
  lower:{base:levels.sill,width:4.69,groups:[1,3,1],rows:[
    {head:levels.lowerTransom,rise:.195,guard:true},
    blind(levels.lowerPanel),
    {head:levels.lowerHead,rise:.287,device:'diamond'}
  ]},
  upper:{base:levels.upperSill,width:4.69,groups:[1,3,1],rows:[
    blind(levels.upperPanel),
    {head:levels.upperTransom},
    {head:levels.head,rise:.309}
  ]},
  // Earth L22 (866,268), 188° at 14° and 33°, with opposing obliques
  // from 852.03 and 871.75. Three narrow pairs over the porch roof.
  // Only one stone transom. The finer horizontal bars are iron.
  overdoor:{base:levels.porchSill,width:4.104,groups:[2,2,2],rows:[
    {head:levels.hallThird},
    {head:levels.head,rise:.287,bars:[levels.head-1.119,levels.head-.459]}
  ]},
  hall:{base:levels.sill,width:4.624,groups:[2,2,2],rows:[
    {head:levels.hallFirst,guard:true},
    {head:levels.hallSecond,device:'diamond'},
    {head:levels.hallThird},
    {head:levels.head,rise:.292}
  ]}
}

// Paired tendrils growing from a vertical stem with alternately
// reversed scrolls and an upright spray. Undercuts stay dark.
function foliage(f,x,y,z,w,h,hand){
  const g=carving(f,{x,y,z,size:w,colour:'#c9ad81',range:100}),r=h/w/2
  g.tube([[0,-r,.008],[0,-.226,.079],[0,0,.04],[0,.226,.079],[0,r,.008]],.031,{steps:5})
  for(const k of sides)for(const j of sides){
    const a=g.child(0,j*r*.496,.02,1,j===hand?0:pi)
    a.tube(samples(16,t=>{
      const theta=t*2.61*pi,d=.297-.277*t
      return [k*(.224-d*Math.cos(theta)),d*Math.sin(theta),.026+.045*t]
    }),.032,{steps:4})
    blade(a.child(k*.036,-.161,.022,.533,-k*.858),{lobes:3,veins:false})
  }
  for(const k of sides){
    blade(g.child(0,0,.044,.485,k*pi/2),{lobes:2,veins:false})
    carvedLeaf(g.child(-k*.032,k*r*.435,.034,.522,k>0?0:pi),{curl:.63,veins:false})
  }
}

export function highLights(f,id,x=0){
  const key=id==='above-porch'?'overdoor':id==='lower'||id==='upper'?id:'hall'
  return registerWindow(f,{id,x,...schoolsRegisters[key],carve:foliage})
}

export function returnLight(f,id='return'){
  for(const tier of ['lower','upper']){
    const {base,rows}=schoolsRegisters[tier]
    registerWindow(f,{id:id+'-'+tier,width:.76,groups:[1],bar:.056,base,
      rows:rows.map(row=>row.blind?{head:row.head,blind:true}:row)})
  }
}
