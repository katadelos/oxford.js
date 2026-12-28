import {groundLevel} from '../../architecture/range.js'
import {world,angle} from '../../survey/southRoads.js'
import {layFlag} from '../../survey/streetProfile.js'
import {layPaving} from '../../survey/flagstones.js'
import {pitchedCobbles} from '../../survey/pitchedCobbles.js'

// University Hall. Taunt POX0099102 and POX0099092 (July 1901) show
// the pale strip between the pitched stones, the kerb at the cellar
// lights and two returns to the doors. POX0099081 looks back through
// the passage. Module, falls and course of the channel are inferred.
export function hallCourt(s){
  const data=[],line=[s.survey(1.4,0),s.survey(.76,-26.17)]
  const level=z=>.054+.067*Math.max(0,1+z/1.8)
  const top=(x,z)=>groundLevel(s,x,z)+level(z)
  function paved(l,r,a,b,fall=0){
    layFlag(...world(...s.survey((l+r)/2,(a+b)/2)),s.yaw-angle,r-l,b-a,0,line,level(a)-fall,level(b)-fall)
  }
  function strip(l,r,a,b,n,channel=false){
    const face=(x,z)=>[x,top(x,z)-(channel?.007:0),z]
    for(let i=0;i<n;i++){
      const v=a+(b-a)*i/n,w=a+(b-a)*(i+1)/n
      if(channel)data.push(...face(l,w),...face(l,v),...face(r,v),...face(r,w),9)
      else data.push(...face(l,v),...face(r,v),...face(r,w),...face(l,w),[1,0,5,4,3,1,7][i%7])
    }
    // The leaves fold back over the first two flags. Allow for their
    // stiles, strap hinges and handle when marking the open walk.
    if(b===0)paved(Math.max(l,.59),Math.min(r,2.21),a,b)
    else paved(l,r,a,b,channel?.01:0)
  }
  // Carry two courses up to the public flags under the door leaves.
  for(const [l,r] of [[.29,.88],[.88,1.92],[1.92,2.51]]){
    strip(l,r,-8,-1.8,7)
    strip(l,r,-1.8,0,2)
  }
  strip(-.87,-.63,-26.17,-8,39,true)
  strip(.41,1.43,-26.17,-8,21)
  strip(1.43,1.61,-26.17,-8,44,true)
  // Cross slabs take the last step to the doors. Neither the cobbled
  // apron nor the drain continues under a doorstep.
  function shoulder(l,r,a,b,doors){
    for(const z of doors){
      pitchedCobbles(s,l,r,a,z-.58,top,Math.round(-a*37))
      paved(l,r,a,z-.58)
      const n=Math.round((r-l)/.92)
      for(let j=0;j<n;j++)strip(l+(r-l)*j/n,l+(r-l)*(j+1)/n,z-.58,z+.58,2)
      a=z+.58
    }
    pitchedCobbles(s,l,r,a,b,top,Math.round(-b*43))
    paved(l,r,a,b)
  }
  shoulder(-.63,.41,-26.17,-8,[-19.014,-13.875])
  shoulder(1.61,2.47,-26.17,-19.77,[])
  shoulder(1.61,3.71,-19.77,-8,[-12.59])
  layPaving(s,data)
}
