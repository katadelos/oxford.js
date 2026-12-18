import {surface,clay,lawn} from './cover.js'

// Outfield, mowing stripes and rolled square are surface treatments.
// Stumps, bails and the narrow crease lines remain actual fittings.
export function cricket(x,z,angle,w,d,stripe,marked=true){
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
