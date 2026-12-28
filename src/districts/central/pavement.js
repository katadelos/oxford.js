import {gasStandard} from '../../architecture/lampStandards.js'
import {placed} from '../../core/placement.js'
import {pavedWalk} from '../../survey/pavedApron.js'
import {site} from '../../core/site.js'

const iron='#32322c'
export function flags(s,p,q,width){
  pavedWalk(s,p,q,width,.09)
}
export function lamp(p,lift=0,post=iron){
  const base=site(0,0,...p)
  const s=lift?placed(base,0,0,0,lift):base
  gasStandard(s,{post,y:3.62,h:.64,r:.308,tint:'#e3dabc',rest:false})
  s.obstacle(0,0,.36,.36)
}

// Suspended from a vault or a ceiling beam. Exact fittings are inferred.
export function pendant(s,x,y,z){
  s.beam(x,y,z,x,y-.39,z,.046,iron)
  s.cyl(x,y-.45,z,.059,.269,.135,iron,6)
  s.cyl(x,y-.67,z,.205,.146,.373,{gas:'#ffdf9b'},6)
  s.cyl(x,y-.88,z,.168,.103,.082,iron,6)
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,c=Math.cos(a),t=Math.sin(a)
    s.beam(x+.208*c,y-.489,z+.208*t,x+.149*c,y-.852,z+.149*t,.023,iron)
  }
}
