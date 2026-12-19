import {spatialIndex} from '../../core/spatial.js'
import {site} from '../../core/site.js'
import {extent} from '../../data/heights.js'
import {onExtension} from '../../rail/formation.js'
import {oval,path} from '../../landscape/cover.js'
import {heightAt} from '../../landscape/terrain.js'
import {broadleaf,tree} from '../../landscape/trees.js'
import {bladonRoads} from '../../survey/bladon.js'
import {blenheimRoads} from '../../survey/blenheim.js'
import {blenheimFringeRoads} from '../../survey/blenheimFringe.js'
import {world} from '../../survey/southRoads.js'
import {woodstockTownRoads} from '../../survey/woodstockTown.js'
import {nearestBank} from '../../water/valley.js'

const litter={colour:'#645f36a0',height:.07,priority:-2}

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

export function parkPlanting(g,roadSets=[blenheimRoads,blenheimFringeRoads,bladonRoads,woodstockTownRoads]){
  const routes=spatialIndex(32),stems=spatialIndex(12)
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

  function stand(a,b,h,pine=false,gap=4,spreading=true){
    if(stems.at(a,b)?.some(([x,z,r])=>(a-x)**2+(b-z)**2<Math.min(gap,r)**2))return false
    if(reserved(a,b))return false
    // The water outline spans Queen Elizabeth's Island. The actual
    // terrain emerges above the 76.88 m lake there and at the shore.
    const bank=nearestBank(a,b)
    if(bank&&heightAt(...world(a,b))<bank.y+.22)return false
    stems.add([a,b,gap],a-gap,b-gap,a+gap,b+gap)
    if(pine)tree(g,a,b,h,0,true)
    else broadleaf(g,a,b,h,spreading)
    return true
  }

  function line(points,spacing=14,low=15,high=21,pines=0){
    const rand=samples(points)
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i]
      const n=Math.max(1,Math.round(Math.hypot(u-x,v-z)/spacing))
      for(let j=i===1?0:1;j<=n;j++){
        stand(x+(u-x)*j/n,z+(v-z)*j/n,low+(high-low)*rand(),rand()<pines,4,false)
      }
    }
  }

  function wood(points,spacing=12,low=14,high=23,pines=0){
    const rand=samples(points)
    const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
    const left=Math.min(...xs),top=Math.min(...zs)
    const w=Math.max(...xs)-left,d=Math.max(...zs)-top
    const attempts=2*w*d/(spacing*spacing)
    for(let i=0;i<attempts;i++){
      const a=left+w*rand(),b=top+d*rand()
      if(!inside(points,a,b))continue
      const h=low+(high-low)*rand()
      if(!stand(a,b,h,rand()<pines,spacing*.62,spacing>16))continue
      // Overlapping crowns suppress long grass. Keep the ground
      // open under the park standards and outlying pasture trees.
      if(spacing>13||low<9)continue
      const t=rand()*Math.PI*2
      oval(a,b,.42*h,.32*h,t,litter)
      if(rand()>.24)continue
      const x=a+4*Math.cos(t),z=b+4*Math.sin(t)
      for(let j=0;j<4;j++){
        const u=x+rand()*6-3,v=z+rand()*6-3
        if(inside(points,u,v))stand(u,v,1.7+rand()*4,false,1.6)
      }
    }
  }
  // Field divisions are interpreted as mixed hedges. Short, overlapping
  // lengths follow the grade, breaking at lanes, rides and the branch line.
  function hedge(points,height=1.6,width=1.45){
    const rand=samples(points)
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i],dx=u-x,dz=v-z
      const length=Math.hypot(dx,dz),n=Math.ceil(length/5)
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,a=x+t*dx,b=z+t*dz
        const h=height*(.89+.23*rand()),w=length/n
        if(reserved(a,b)||reserved(a-.4*dx/n,b-.4*dz/n)||reserved(a+.4*dx/n,b+.4*dz/n))continue
        const f=site(0,0,a,b,Math.atan2(dz,dx))
        f.box(0,.31*h,0,w+.06,h+.38,.68*width,'#46582d')
        f.ball(-.19*w,.69*h,.08*width,.48*w,.37*h,.51*width,'#5c7036')
        f.ball(.22*w,.64*h,-.1*width,.43*w,.32*h,.46*width,rand()<.5?'#65783b':'#546832')
        f.obstacle(0,0,w,.7*width)
      }
    }
  }
  return {wood,stand,line,walk,hedge}
}
