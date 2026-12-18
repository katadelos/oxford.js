import {placed} from '../core/placement.js'
import {angle as rotation,world} from '../survey/southRoads.js'
import {surface,clay,lawn} from './cover.js'

// Registered as districts load, including the deferred University Parks.
export const grounds=[]

// Outfield, mowing stripes and rolled square are surface treatments.
// Stumps, bails and the narrow crease lines remain actual fittings.
export function cricket(x,z,angle,w,d,stripe,marked=true){
  const [X,Z]=world(x,z)
  grounds.push({x:X,z:Z,yaw:-angle-rotation})
  const r=Math.max(w,d)+1,area=[x-r,z-r,x+r,z+r]
  function local(g){
    g.translate(x,z)
    g.rotate(angle)
    g.beginPath()
    g.ellipse(0,0,w,d,0,0,Math.PI*2)
  }
  surface(area,{...lawn,colour:'#829950',height:.047,priority:5},g=>{
    local(g)
    g.fill()
  })
  surface(area,{colour:'#788f49',height:.047,priority:6},g=>{
    local(g)
    g.clip()
    for(let i=-Math.ceil(w/stripe/2);i*stripe*2<w;i++)g.fillRect(i*stripe*2,-d,stripe,2*d)
  })
  if(marked)surface(area,{colour:'#ddd9a8',height:0,priority:7},g=>{
    local(g)
    g.lineWidth=.27
    g.stroke()
  })
  surface(area,{colour:'#a6ad66',height:.024,priority:8},g=>{
    local(g)
    g.fillRect(-9,-13,18,26)
  })
  surface(area,clay,g=>{
    local(g)
    g.fillRect(-1.6,-11.3,3.2,22.6)
  })
}

export function collegePitch(s,x,z,a,w,d){
  cricket(x,z,a,w,d,8)
  const p=placed(s,x,z,-a,0),cream='#e5dcc2'
  for(const k of [-1,1]){
    for(const j of [-1,0,1])p.cyl(j*.095,.43,k*10.058,.018,.02,.75,cream,7)
    for(const j of [-1,1])p.box(j*.048,.806,k*10.058,.094,.018,.024,cream)
    for(const [l,v] of [[3.45,8.84],[2.65,10.058]])p.box(0,.074,k*v,l,.024,.075,cream)
    for(const j of [-1,1])p.box(j*1.32,.071,k*10.21,.07,.02,2.76,cream)
  }
}
