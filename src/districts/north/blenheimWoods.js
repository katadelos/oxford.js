import {spatialIndex} from '../../core/spatial.js'
import {extent} from '../../data/heights.js'
import {onExtension} from '../../rail/formation.js'
import {path} from '../../landscape/cover.js'
import {heightAt} from '../../landscape/terrain.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {habits} from '../../landscape/v2/stand.js'
import {fieldSeed,plantation} from '../../landscape/v2/fieldEcology.js'
import {fieldHedges} from '../../landscape/v2/fieldHedges.js'
import {fieldTraces} from '../../landscape/v2/fieldTraces.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {bladonRoads} from '../../survey/bladon.js'
import {blenheimRoads} from '../../survey/blenheim.js'
import {blenheimFringeRoads} from '../../survey/blenheimFringe.js'
import {world} from '../../survey/southRoads.js'
import {woodstockTownRoads} from '../../survey/woodstockTown.js'
import {nearestBank} from '../../water/valley.js'

// Each compartment has its own seed. Keep the OS boundaries, but avoid
// treating the conventional woodland symbols as a grid of actual trunks.
function samples([[a,b]]){
  let seed=Math.imul(a,73856093)^Math.imul(b,19349663)
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

function inside(points,x,z){
  let [a,b]=points.at(-1),within=false
  for(const [u,v] of points){
    if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))within=!within
    a=u;b=v
  }
  return within
}

// Resolve light across the whole estate before fieldTrees divides it
// into cells. A specimen shades the surrounding timber, but plantStand
// owns both its trunk and its obstacle.
function timber(g,trees,specimens){
  const shade=specimens.length?plantStand(g,specimens).map(t=>({...t,width:t.radius*2})):[]
  if(!trees.length)return
  fieldTrees(g,trees,shade,{worldSpace:false})
  for(const t of trees){
    if(['holly','hazel','blackthorn'].includes(t.species))continue
    const diameter=t.height*habits[t.species].diameter
    g.block(t.a,t.b,diameter,diameter,false)
  }
}

export function estatePlanting(g,roadSets=[blenheimRoads,blenheimFringeRoads,bladonRoads,woodstockTownRoads]){
  const routes=spatialIndex(32),stems=spatialIndex(12)
  const specimens=[],trees=[],boundaries=[]
  function reserve(points,width){
    const r=width/2+1.7
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i],dx=u-x,dz=v-z
      routes.add({x,z,dx,dz,r},Math.min(x,u)-r,Math.min(z,v)-r,Math.max(x,u)+r,Math.max(z,v)+r)
    }
  }
  for(const roads of roadSets){
    for(const [points,width,,sections] of roads)reserve(points,width+(sections?4:0))
  }
  function walk(points,width){
    reserve(points,width)
    path(points,width)
  }

  // The northern EA survey boundary is oblique to the OS grid. Keep
  // the wooded margins clear of the railway cuttings and carriage drives.
  function reserved(a,b){
    return world(a,b)[1]<extent[1]+40||onExtension(a,b)||routes.at(a,b)?.some(({x,z,dx,dz,r})=>{
      const t=Math.max(0,Math.min(1,((a-x)*dx+(b-z)*dz)/(dx*dx+dz*dz||1)))
      return (a-x-t*dx)**2+(b-z-t*dz)**2<r*r
    })
  }

  function accept(a,b,gap,close=false){
    if(stems.at(a,b)?.some(([x,z,r,fixed])=>(a-x)**2+(b-z)**2<(fixed?r:Math.min(gap,r))**2))return false
    if(reserved(a,b))return false
    // The water outline spans Queen Elizabeth's Island. The actual
    // terrain emerges above the 76.88 m lake there and at the shore.
    const bank=nearestBank(a,b)
    if(bank&&heightAt(...world(a,b))<bank.y+.22)return false
    stems.add([a,b,gap,close],a-gap,b-gap,a+gap,b+gap)
    return true
  }
  function close(a,b,height,species,gap=4){
    if(!accept(a,b,gap,true))return false
    specimens.push({a,b,height,species,seed:fieldSeed(a,b,1912)})
    return true
  }
  function stand(a,b,h,pine=false,gap=4,spreading=true,species){
    if(!accept(a,b,gap))return false
    // Open-grown standards can reach well beyond the short bole.
    // Let the county soil and moisture choose unrecorded deciduous
    // timber. A named avenue, fruit plot or conifer overrides that mix.
    const kind=pine?'pine':species??'wood'
    const width=kind==='wood'?h*(spreading?1.04:.77):2*h*habits[kind].width
    trees.push(plantation(kind,a,b,h,width,spreading?1:.42))
    return true
  }

  function line(points,spacing=14,low=15,high=21,pines=0,species){
    const rand=samples(points)
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i]
      const n=Math.max(1,Math.round(Math.hypot(u-x,v-z)/spacing))
      for(let j=i===1?0:1;j<=n;j++){
        stand(x+(u-x)*j/n,z+(v-z)*j/n,low+(high-low)*rand(),rand()<pines,4,false,species)
      }
    }
  }

  function wood(points,spacing=12,low=14,high=23,pines=0,species){
    const rand=samples(points)
    const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
    const left=Math.min(...xs),top=Math.min(...zs)
    const w=Math.max(...xs)-left,d=Math.max(...zs)-top
    const attempts=2*w*d/(spacing*spacing)
    for(let i=0;i<attempts;i++){
      const a=left+w*rand(),b=top+d*rand()
      if(!inside(points,a,b))continue
      const h=low+(high-low)*rand()
      if(!stand(a,b,h,rand()<pines,spacing*.62,spacing>16,species))continue
      // Only the close compartments carry stools. At an opening let
      // hazel take the light, with holly further beneath the canopy.
      if(spacing>13||low<9||species==='orchard')continue
      const t=rand()*Math.PI*2
      if(rand()>.24)continue
      const dx=Math.cos(t),dz=Math.sin(t),x=a+4*dx,z=b+4*dz
      const stool=inside(points,a+12*dx,b+12*dz)?'holly':'hazel'
      for(let j=0;j<4;j++){
        const u=x+rand()*6-3,v=z+rand()*6-3
        if(inside(points,u,v))stand(u,v,1.7+rand()*4,false,1.6,true,stool)
      }
    }
  }
  // One hand trace per treatment. Share the county cut and duplicate
  // tests, but apply the local rides even when they came from another
  // sheet. Keep the two sides of a lane and the gaps between holdings.
  function hedge(points,height=1.6,width=1.45,management,brush){
    management??=height<1.35?'trimmed':height>1.75?'overgrown':'laid'
    const seed=fieldSeed(...points[0],1912)
    boundaries.push({lines:[points.flat()],height,width,management,brush:brush??(seed&1?1:-1),seed})
  }
  function finish(){
    const open=(a,b)=>!reserved(a,b)&&!(nearestBank(a,b)?.distance<0)
    const runs=[]
    function cut(points,{height,width,management,brush,seed}){
      runs.push({points,height,width,management,brush,seed})
    }
    for(const _ of fieldTraces(boundaries,open,cut)){}
    if(runs.length)fieldHedges(g,runs)
    // Several compartment plans add a connecting ride after the wood
    // on the adjoining sheet. Give the whole walking route priority.
    const clear=t=>!reserved(t.a,t.b)
    timber(g,trees.filter(clear),specimens.filter(clear))
  }
  return {wood,stand,line,walk,hedge,reserve,close,finish}
}
