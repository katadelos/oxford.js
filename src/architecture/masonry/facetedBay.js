import {Color} from 'three'
import {face} from '../range.js'
import {course} from '../geometry/moulding.js'
import {cap} from '../geometry/surfaces.js'
import {mouldings,profiledSupport} from '../nearby.js'
import {roofPlanes} from '../roofs/roofPlanes.js'

const tint=c=>new Color(c.tint??c)

export function cantedPlan({width,frontWidth=width,projection}){
  return [[-width/2,0],[-frontWidth/2,projection],[frontWidth/2,projection],[width/2,0]]
}

// Traverse the exposed perimeter from the left abutment to the right.
// A cut leaf owns the full depth of its reveals. A rectangular core would
// project through the glazing on the splays. Leave the interior clear.
export function projection(f,plan,front=1){
  const facets=plan.slice(1).map(([x,z],i)=>{
    const [a,b]=plan[i],width=Math.hypot(x-a,z-b)
    if(!width)throw Error('Zero width bay facet '+i)
    return {width,normal:[(b-z)/width,(x-a)/width],plane:face(f,(a+x)/2,(b+z)/2,Math.atan2(b-z,x-a))}
  })
  if(!facets[front])throw Error('Missing front facet')
  // Intersect the parallel offsets at each arris. At either end extend
  // the offset cheek to the plane of the backing wall instead.
  const offsets=plan.map((_,i)=>{
    if(i===0||i===facets.length){
      const [nx]=facets[i?i-1:0].normal
      return nx?[1/nx,0]:null
    }
    const [x,z]=facets[i-1].normal,[u,v]=facets[i].normal,d=1+x*u+z*v
    return d>1e-8?[(x+u)/d,(z+v)/d]:null
  })
  function rail(y,out=0){
    return plan.map(([x,z],i)=>{
      if(!out)return [x,y,z]
      if(!offsets[i])throw Error('No mitre at bay corner '+i)
      const [dx,dz]=offsets[i]
      return [x+out*dx,y,z+out*dz]
    })
  }
  function storey(model,{id,base,top,wall,faces=[],skin=true}){
    const leaves=facets.map(({plane,width},i)=>{
      const name=faces[i]?.id??(i===front?id:id+'-facet-'+i)
      return model.elevation(name,plane,{base,top,wall,skin,...faces[i],width})
    })
    return {leaves,front:leaves[front]}
  }
  // Close only the exposed bed of a floor. The cut leaves and the
  // parent wall already own its vertical faces.
  function deck(y,colour,under=false){
    const points=rail(y)
    cap(mouldings(f,900),tint(colour),under?points.reverse():points)
  }
  function band(y,colour,section){
    return course(f,tint(colour),rail(y),section)
  }
  // The horizontal bed, fascia and sloping weathering stop at the
  // wall. No hidden floor slab across the rooms behind each string.
  function weather({y,rise,out,thickness,colour,lining=colour}){
    const draw=mouldings(f,900),c=tint(colour),edge=tint(lining)
    const rings=[rail(y-thickness),rail(y-thickness,out),rail(y,out),rail(y+rise)]
    for(let i=0;i<3;i++)for(let j=0;j<facets.length;j++){
      const a=rings[i],b=rings[i+1]
      draw(i===2?c:edge,a[j],a[j+1],b[j+1],b[j])
    }
  }
  // Contract about a chosen bearing. Each strip starts at the last
  // station of the previous strip but has its own normals at the break.
  function support({colour,strips,centre=[(plan[0][0]+plan.at(-1)[0])/2,plan[0][1]]}){
    const [a,b]=centre,c=tint(colour)
    const ring=(y,s,t=s)=>plan.map(([x,z])=>[a+(x-a)*s,y,b+(z-b)*t])
    const sweep=profiledSupport(f,ring,900)
    cap(mouldings(f,900),c,ring(...strips[0][0]).reverse())
    let last
    for(const strip of strips){
      sweep(c,last?[last,...strip]:strip)
      last=strip.at(-1)
    }
  }
  // A hip takes two ridge ends, a pyramid one. For a gable the
  // near end of the ridge sits above the front and the cheeks run
  // back to the junction. Clip together with any adjoining pitches.
  function roof({y,out=0,ridge,gable=false,faces=[],hip,bed,lining,...options}){
    const edge=rail(y,out),[a,b=a]=ridge
    const planes=[...faces]
    for(let i=0;i<facets.length;i++){
      const l=edge[i],r=edge[i+1]
      if(i===front&&gable)planes.push([l,a,b],[r,b,a])
      else if(i===front&&a!==b)planes.push([l,r,b,a])
      else planes.push([l,r,i<front&&!gable?a:b])
    }
    // A flat soffit meets the upper jambs. Only the overhang is lined.
    if(bed!==undefined){
      const draw=mouldings(f,900),c=tint(lining??options.colour)
      const lower=rail(bed,out),inner=rail(bed)
      for(let i=0;i<facets.length;i++){
        if(out)draw(c,inner[i],inner[i+1],lower[i+1],lower[i])
        if(y!==bed)draw(c,lower[i],lower[i+1],edge[i+1],edge[i])
      }
    }
    const result=roofPlanes(f,{seams:false,...options,faces:planes})
    if(hip)for(const {a,b,kind} of result.joints)
      if(kind==='hip')f.beam(...a,...b,hip.width,hip.material)
    return result
  }
  return {plan,facets,rail,storey,deck,band,weather,support,roof}
}

export function facetedBay(model,f,spec){
  const {plan,front,base,top,wall,support,roof}=spec
  const bay=projection(f,plan,front)
  if(roof)bay.roof({y:top,bed:top,...roof})
  else bay.deck(top,wall)
  if(support)bay.support({colour:wall,...support})
  else bay.deck(base,wall,true)
  return {...bay,...bay.storey(model,spec)}
}
