import {Vector3} from 'three'
import {facade,facingDepth} from '../core/facade.js'
import {sillHorn} from '../core/sash.js'
import {placed} from '../core/placement.js'
import {building} from './building.js'
import {wallInfill,joinedGable} from './gable.js'
import {stockSection} from './geometry/stock.js'
import {covering,ridgeCap,laidEaves} from './roofs/cover.js'
import {material} from './materials.js'
import {face,pitch,pi,groundLevel,gradedSill} from './range.js'

// Victor Street (POX0065580) and the corner of Albert Street
// (POX0100519) have a narrow shadow beneath the gutter. Infer two
// successive brick ledges below the plate. Do not interrupt the roof
// between houses or take a ledge through a high stair light.
const wallHead=stockSection('terrace-head',[
  [-.5,-.5],[.21,-.5],[.21,-.18],[.34,-.18],[.34,.15],[.5,.15],[.5,.5],[-.5,.5]
])
const flashing=stockSection('scullery-flashing',[
  [-.5,-.5],[.5,-.5],[.5,-.24],[-.21,-.12],[-.21,.5],[-.5,.5]
])(material('lead','#70716c'))
const edge=stockSection('scullery-edge',[
  [-.5,-.5],[-.42,-.5],[-.39,.26],[-.25,.37],[.5,.26],[.5,.42],[-.37,.5],[-.5,.4]
])(material('lead','#686966'))

// One rigid shell and two cut faces for the full run. Plot centres are
// measured left to right from the street, so the rear sees -x.
export function pairedTerrace(s,spec,gable){
  const {width,depth,eaves,base,roof,wall,houses,doorInset,windowFraction,frontDepth=facingDepth}=spec
  if(!Number.isInteger(houses)||houses<1)throw Error(spec.id+' needs a positive house count')
  const b=building(s,spec)
  const core=depth-frontDepth-facingDepth
  if(!(frontDepth>0&&core>0))throw Error(spec.id+' invalid terrace facing depth')
  s.box(0,(eaves+base)/2,-frontDepth-core/2,width,eaves-base,core,wall)
  s.block(0,-depth/2,width,depth)
  const span=width/houses,plots=[]
  for(let i=0;i<houses;i++){
    const x=(i-(houses-1)/2)*span,hand=(i%2?-1:1)*(spec.firstHand??1),id='house-'+(i+1)
    const door=x+hand*(span/2-doorInset),window=x-hand*windowFraction*span
    const party=hand===1&&i+1<houses?x+span/2:null
    b.part(id,{kind:'house',x,y:eaves/2,width:span,height:eaves,door,window,party})
    plots.push({id,index:i,x,hand,width:span,door,window,party})
  }
  const gables=gable&&plots.map(p=>joinedGable(spec,gable(p)))
  pitch(s,0,eaves,-depth/2,width,depth,roof.rise,roof.cover,wall,
    undefined,undefined,gables?.map(g=>g.wing))
  const front=b.elevation('front',s,{base})
  front.cut=facade(front,width,eaves,base,wall,frontDepth)
  const rear=b.elevation('rear',face(s,0,-depth,pi),{base,skin:true})
  for(const f of [front,rear]){
    f.facing={depth:f===front?frontDepth:facingDepth,left:0,right:0}
    if(wall.role==='brick')
      f.course({y:eaves-.133,z:0,height:.228,depth:.162,material:wallHead(wall)})
  }
  if(gables)for(const p of plots)p.gable=gables[p.index].build(front)
  return {building:b,front,rear,plots,rearWings:options=>rearWings(rear,plots,eaves,options)}
}

// Two wash houses meet at the door-side party line. The shorter plan
// sets the common ground station, so even unequal wings have one ridge.
// A lone house at either end keeps its own half and a closed high wall.
function rearWings(rear,plots,top,{id,width,depth,base,eaves,wall,groundInset=0,roof}){
  const {rise,cover,thickness,out}=roof
  const lengths=plots.map(p=>typeof depth==='function'?depth(p):depth)
  if(!(id&&width>facingDepth&&eaves>base&&rise>0&&out>=0&&thickness>0&&groundInset>=0&&wall?.role&&cover)
    ||plots.some((p,i)=>!(Math.abs(p.hand)===1&&width+out<=p.width&&lengths[i]>facingDepth&&lengths[i]>=groundInset)))
    throw Error('Invalid rear wing dimensions or wall material for '+id)
  const slope=rise/width,angle=Math.atan(slope),cos=Math.cos(angle)
  const ridge=eaves+rise+thickness/cos
  return plots.map(p=>{
    const {index,hand:k}=p,mate=plots[index+k],d=lengths[index]
    const party=-(p.party??mate?.party??p.x+k*p.width/2)
    const shared=mate?Math.min(d,lengths[mate.index]):0
    const datum=groundLevel(rear,party,(shared||d)-groundInset)
    const f=placed(rear,0,0,0,datum),side=party+k*width,x=party+k*width/2
    const name=p.id+'-'+id,run=d-facingDepth
    const end=rear.elevation(name+'-end',face(f,x,d),{width,base,top:eaves,wall,skin:true})
    const flank=rear.elevation(name+'-side',face(f,side,run/2,k*pi/2),
      {width:run,base,top:eaves,wall,skin:true})
    f.box(x-k*facingDepth/2,(eaves+base)/2,run/2,width-facingDepth,eaves-base,run,wall)
    f.block(x,d/2,width,d)
    rear.abut(end,{base,top:eaves})
    rear.part(name,{kind:'wing',x,y:datum+(ridge+base)/2,z:d/2,width,height:ridge-base,
      depth:d,party,eaves:datum+eaves,ridge:datum+ridge})

    // End triangle and any exposed party cheek, in the wall's own bond.
    const {vertices,pose}=wallInfill(f,wall),v=new Vector3()
    function triangle(a,b,c){
      for(const point of k>0?[a,b,c]:[a,c,b])v.fromArray(point).applyMatrix4(pose).toArray(vertices,vertices.length)
    }
    const foot=[party,eaves,d],peak=[party,eaves+rise,d]
    triangle(foot,[side,eaves,d],peak)
    if(shared<d){
      const start=[party,eaves,shared]
      triangle(foot,peak,start)
      triangle(peak,[party,eaves+rise,shared],start)
    }
    // Both upper arrises meet at the shared ridge above the party wall.
    const reach=width+out
    f.box(party+k*(reach-thickness*Math.sin(angle))/2,ridge-(reach*slope+thickness*cos)/2,
      (d+out)/2,reach/cos,thickness,d+out,cover,0,-k*angle)
    // The low edge follows the actual length of this wing. The
    // kitchen side is a drip, the exposed garden end is a cut verge.
    const tail=[party+k*reach,ridge-reach*slope]
    laidEaves(f,[...tail,k>0?d+out:0],[...tail,k>0?0:d+out],slope,covering(cover))
    f.box(party+k*reach/2,eaves+(width-out)*slope/2-.031,d+.033,
      reach/cos,.133,.088,material('wood','#796855'),0,-k*angle)
    // A short turn-up under the stair sill. The slate-to-sill gap at
    // the uphill corner leaves just 53 mm over a brick window bed.
    f.box(party+k*reach/2,ridge-reach*slope/2+.015,.077,reach/cos,.058,.202,flashing,0,-k*angle)
    if(shared&&index<mate.index){
      const length=shared+out
      ridgeCap(face(f,party,length/2,pi/2),0,ridge,0,length,slope,covering(cover))
    }
    // At the end of an odd row (Warwick) or on the longer half of a
    // pair the high edge is against an exposed cheek. Fold lead over
    // the arris, without continuing half a ridge over empty air.
    if(shared<d){
      const start=shared?shared+out:0,length=d+out-start
      f.box(party+k*.046,ridge-.051,start+length/2,length,.146,.184,edge,k*pi/2)
    }

    // Ground and plot limits use the aperture. The standard stone in
    // horn follows the actual window section. Sample the slate
    // under its uphill end, stopping at the party ridge.
    function rearOpening({level,clearance,at=.11,roofGap=.14,headLimit=top,...o}){
      const {x,width,height}=o
      const near=k*(x-party)-width/2,eps=1e-7
      const uphill=o.sill===false?near:Math.max(0,near-sillHorn(o.kind,width))
      let sill=level
      if(clearance!==undefined)sill=Math.max(sill,gradedSill(rear,x,width,clearance,at))
      if(uphill<=reach)sill=Math.max(sill,datum+ridge-slope*uphill+roofGap)
      if(!(width>0&&height>0&&near>=-eps&&near+width<=p.width+eps&&sill+height<=Math.min(headLimit,top)+eps))
        throw Error('Rear opening outside '+name+' plot or above head limit: '+o.id)
      rear.opening({...o,y:sill+height/2})
    }
    return {frame:f,end,flank,x,side,party,width,depth:d,eaves,rearOpening}
  })
}
