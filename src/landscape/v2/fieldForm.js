import * as T from 'three'
import {treeForm} from './treeForms.js'
import {treeShape,treeWood} from './treeShapes.js'
import {specimen} from './specimen.js'
import {sprigAtlas} from './treeSprigs.js'

// The city visibility pass splits cells at the planted origins.
// Keep the main forks when leaves fall, even in the skyline. Foliage at
// each step is a coarser partition of exactly the same terminal shoots.
const profiles=[
  {axes:82,stem:12,rings:14,depth:9,forks:32},
  {axes:9,stem:5,rings:4,depth:6,forks:8},
  {axes:4,stem:3,rings:1,depth:3,forks:3}
]

// Keeping only the thickest axes can leave the end of a long, lightly
// laden arm in mid-air. Carry the leader and outermost shoots through
// the coarser tiers before filling the gaps inside the crown. Each new
// fork can carry the next, even on a bare winter tree.
function outerForks(branch,lines,groups,height,forks,tier){
  const tips=[],foot=new T.Vector3(),bounds=new T.Box3()
  for(let i=0;i<groups.length;i+=6){
    const end=new T.Vector3().fromArray(groups,i).multiplyScalar(height)
    bounds.expandByPoint(end)
    tips.push({end,joint:new T.Vector3(),gap:Infinity})
  }
  const {min,max}=bounds
  for(const tip of tips){
    const {x,y,z}=tip.end
    tip.rank=y===max.y?2:x===min.x||x===max.x||z===min.z||z===max.z?1:0
    tip.close=((tip.rank?.025:.072)*height)**2
  }
  let first=0
  for(let i=0;i<forks;i++){
    let farthest
    for(const tip of tips){
      if(tip.gap<=tip.close)continue
      for(let j=first;j<lines.length;j++){
        lines[j].closestPointToPoint(tip.end,true,foot)
        const gap=foot.distanceToSquared(tip.end)
        if(gap<tip.gap){
          tip.gap=gap
          tip.joint.copy(foot)
        }
      }
      if(tip.gap>tip.close&&(!farthest||tip.rank>farthest.rank||
        tip.rank===farthest.rank&&tip.gap>farthest.gap))farthest=tip
    }
    first=lines.length
    if(!farthest)break
    const {joint,end}=farthest
    const length=Math.sqrt(farthest.gap)
    if(tier){
      branch([joint,end],[.023*length,.003*length],3)
      lines.push(new T.Line3(joint,end))
      continue
    }
    const crook=joint.clone().lerp(end,.51)
    crook.y-=length*.11
    branch([joint,crook,end],[.023*length,.014*length,.003*length],3)
    lines.push(new T.Line3(joint,crook),new T.Line3(crook,end))
  }
}

function branches(axes,height,species,groups){
  // Score the length of wood presented to the eye, including an old
  // cut head even when its new leaders carry almost all of the leaves.
  const scored=axes.map(({path,radii})=>{
    const first=path[0],tip=path.at(-1)
    const stem=first.y<=0&&tip.y>0
    const root=tip.y<=0
    const length=first.distanceTo(tip)
    // Keep a high leader in the winter skyline, even on a wide oak.
    const lift=T.MathUtils.smoothstep(tip.y,.64*height,.92*height)
    const weight=radii[0]*Math.max(.07*height,length)*(1+lift*2)
    return {path,radii,stem,root,weight,length}
  }).sort((a,b)=>b.stem-a.stem||b.root-a.root||b.weight-a.weight)
  // A vigorous replacement rod can outscore the short old spur that
  // bears it. Draw its parent first, right back to the split scaffold.
  const bearer=new Map(),ordered=new Set(),ranked=[]
  // Curve samples can recreate the junction as a new point.
  const key=p=>Math.round(p.x*1000)+65536*Math.round(p.y*1000)+4294967296*Math.round(p.z*1000)
  for(const axis of scored)for(let i=1;i<axis.path.length;i++)bearer.set(key(axis.path[i]),axis)
  function keep(axis){
    if(!axis||ordered.has(axis))return
    ordered.add(axis)
    keep(bearer.get(key(axis.path[0])))
    ranked.push(axis)
  }
  for(const axis of scored)keep(axis)
  return profiles.map(({axes:limit,stem,rings,forks},tier)=>{
    const {branch,finish}=treeWood(height,species),lines=[]
    const joint=new T.Vector3(),test=new T.Vector3()
    let count=0
    for(const axis of ranked){
      if(count===limit)break
      const {path,radii,root}=axis
      if(tier===2&&root)continue
      const heavy=radii[0]>.009*height
      const sides=axis.stem?stem:root&&!tier?7:tier?3:heavy?5:3
      const bends=Math.ceil(Math.min(8,2+12*axis.length/height))
      const segments=Math.min(path.length-1,axis.stem?rings:tier===2?1:tier===1?2:root?5:bends)
      const p=[],r=[]
      for(let i=0;i<=segments;i++){
        // On a long root retain the tight turn down the flare before
        // sampling the shallow run across the bank more sparingly.
        const t=i/segments
        const j=Math.max(i,Math.round((root&&path.length>7?t**1.55:t)*(path.length-1)))
        p.push(path[j].clone())
        r.push(radii[j])
      }
      if(axis.stem){
        // Bury the flare on a sloping verge. Keep the stem above it
        // upright even when the bank falls steeply to the water.
        if(!tier&&p[0].y>-.025*height){
          p.unshift(p[0].clone())
          r.unshift(r[0]*1.1)
        }
        p[0].y=Math.min(p[0].y,-height*.053)
      }else{
        // Sampling a sinuous bough removes the exact attachment point
        // of many laterals. Seat each on the retained wood in this tier.
        let best=Infinity
        for(const line of lines){
          line.closestPointToPoint(p[0],true,test)
          const d=test.distanceToSquared(p[0])
          if(d<best){best=d;joint.copy(test)}
        }
        if(best>(height*(tier?.21:.077))**2)continue
        // Ease the offset out over the shoulder instead of leaving a
        // sharp kink where a young lateral springs from the older wood.
        joint.sub(p[0])
        for(let j=0;j<segments;j++)p[j].addScaledVector(joint,(1-j/segments)**3)
      }
      if(p[0].distanceToSquared(p[1])<1e-10)continue
      // Keep each buttress on its own side of the bole. Roots never
      // serve as supports for low shoots or the next buttress round.
      if(!root)for(let j=1;j<p.length;j++)lines.push(new T.Line3(p[j-1],p[j]))
      branch(p,r,sides)
      if(!root)count++
    }
    outerForks(branch,lines,groups,height,forks,tier)
    return finish()
  })
}

// Divide the cloud along the widest axis. The near tier can keep the
// air between the two halves of an old fruit tree, the skyline the
// unequal heights of its arms. Pair a vertical fan with an inclined one
// so the spread survives sightlines from the river and from above.
function canopy(tree,species,seed,first){
  const buds=[]
  let blade
  for(const m of tree.children)if(m.isInstancedMesh){
    blade=m.material.map
    const poses=m.instanceMatrix.array
    for(let i=0;i<m.count;i++){
      const j=i*16
      buds.push({x:poses[j+12]+.12*poses[j+4],y:poses[j+13]+.12*poses[j+5],
        z:poses[j+14]+.12*poses[j+6],tone:m.instanceColor.getY(i)})
    }
  }
  const all=new T.Box3().setFromPoints(buds)
  const height=all.max.y,span=all.getSize(new T.Vector3())
  const width=(span.x+span.z)/(2*height)
  const clusters=profiles.map(()=>[])
  function divide(shoots,depth){
    const {min,max}=new T.Box3().setFromPoints(shoots)
    const x=max.x-min.x,y=max.y-min.y,z=max.z-min.z
    const last=depth===profiles[0].depth||shoots.length<2
    for(let i=0;i<profiles.length;i++){
      if(depth!==profiles[i].depth&&!(last&&depth<profiles[i].depth))continue
      const centre=new T.Vector3()
      let tone=0
      for(const p of shoots){centre.add(p);tone+=p.tone}
      centre.multiplyScalar(1/(shoots.length*height))
      const across=(x+z)*.5/height,rise=y/height
      const r=.017+.62*across+.12*rise,t=.017+.19*across+.57*rise
      clusters[i].push(centre.x,centre.y,centre.z,r,t,Math.min(1.19,.54+1.63*tone/shoots.length))
    }
    if(last)return
    const axis=x>y&&x>z?'x':y>z?'y':'z',cut=(min[axis]+max[axis])*.5
    const left=[],right=[]
    for(const p of shoots)(p[axis]<cut?left:right).push(p)
    if(left.length)divide(left,depth+1)
    if(right.length)divide(right,depth+1)
  }
  divide(buds,0)
  const shapes=clusters.map((groups,tier)=>treeShape({kind:'field',species,seed,tier},new Float64Array(groups)))
  const map=first?sprigAtlas(blade,species):null
  return {shapes,map,height,width,tips:clusters[0]}
}

export function fieldForm(species,seed,first){
  // The first variant of a species supplies the shared spray image.
  const key=species+'/'+seed+(first?'/spray':'')
  return treeForm('field',key,()=>{
    const tree=specimen(species,seed,new T.Texture(),true)
    const {tips,...leaves}=canopy(tree,species,seed,first)
    const axes=tree.children.flatMap(m=>m.axes??[])
    return {...leaves,shapes:[...leaves.shapes,...branches(axes,leaves.height,species,tips)]}
  })
}
