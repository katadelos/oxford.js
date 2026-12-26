import {Color} from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {section} from '../../architecture/profiles.js'
import {sides,pi} from '../../architecture/range.js'

const stone=new Color('#c7b89b'),arris=new Color('#dbcdaf'),recess=new Color('#a0947c')

// Turner & Bourne, Oxford Archaeological Unit newsletter XVIII/3
// (March 1990), pp.19–20, fig.3. Half of the square-headed north
// light: the long return under the centre lobe hooks over the cusp.
// Only this pair retained all its tracery before the 1990 works.
const cusp=[[1,0],[.938,.113],[.816,.181],[.623,.198],[.714,.248],
  [.792,.374],[.783,.499],[.704,.578],[.575,.62],[.451,.606],
  [.314,.553],[.365,.661],[.361,.773],[.29,.888],[.176,.969],[0,1]]

function light(x,b,top,r,rise,ogee){
  const half=k=>cusp.map(([u,v])=>[x+k*r*u,top-rise*(1-v)+(ogee?.065*r*Math.max(0,1-u*4):0)])
  return [[x-r,b],...half(-1),...half(1).reverse().slice(1),[x+r,b]]
}

function eye(x,y,r){
  const points=[]
  for(let j=0;j<4;j++){
    const a=j*pi/2
    for(let i=-3;i<3;i++){
      const u=a+i*pi/6
      points.push([x+r*.5*(Math.cos(a)+Math.cos(u)),y+r*.5*(Math.sin(a)+Math.sin(u))])
    }
  }
  return points
}

// The older quatrefoil stops reused on the parlour fireplace are
// blind relief. Model the recessed bed and the lip in one section.
export function quatrefoil(f,x,y,z,r){
  const q=mouldings(f),outer=eye(x,y,r),inner=insetContour(outer,.019)
  const {plane,bevel}=stoneTrace(q)
  plane(recess,z,inner)
  bevel(stone,inner,z,outer,z-.037)
  bevel(arris,outer,z-.037,outer,z+.026)
}

function pierced(f,frame,openings,z,thickness){
  const {plane,bevel}=stoneTrace(mouldings(f,640))
  const fore=z+thickness/2,rear=z-thickness/2
  plane(stone,fore,frame,openings)
  plane(stone,rear,frame,openings)
  bevel(stone,frame,fore,frame,rear)
  for(const opening of openings){
    const throat=insetContour(opening,.036)
    bevel(arris,opening,fore,throat,fore-.055)
    bevel(recess,throat,fore-.055,throat,rear+.055)
    bevel(stone,throat,rear+.055,opening,rear)
  }
}

// The west chamber has ogee tips and four pierced eyes in each tier.
// UK Southwest 'Northwest wall', 14 Feb 2020. Keep the flying rear arch
// separate. The south-west tower lodging has lost even the mullion.
export function tracery(f,x,b,w,h,z,chamber=false){
  const r=w*.196,top=b+h,frame=[[x-w/2,b],[x+w/2,b],[x+w/2,top],[x-w/2,top]]
  const holes=[]
  for(const [sill,head] of chamber?[[b+.052,b+.454*h],[b+.454*h+.126,top]]:[[b+.026,top]]){
    for(const k of sides){
      const u=x+k*w/4
      holes.push(light(u,sill,head-(chamber?.327:.133),r,r*1.29,chamber))
      if(chamber)for(const j of sides)holes.push(eye(u+j*r*.549,head-.213,r*.363))
    }
  }
  pierced(f,frame,holes,z,.252)
}

// Emery III p.119. The three ground-floor windows had lost the outer
// heads by Taunt POX0118841 (1888). The rear arches kept their pierced
// spandrels. POX0069854 (tentative attribution), section inferred.
export function splayedArch(f,x,y,r,h,z){
  const haunch=[[1,0],[.964,.292],[.855,.514],[.695,.655],[.39,.826],[0,1]]
  const side=k=>haunch.map(([u,v])=>[x+k*r*u,y+h*v])
  const outer=[[x-r,y],[x-r,y+h+.184],[x+r,y+h+.184],[x+r,y],
    ...side(1).map(([u,v])=>[x+.932*(u-x),v]),...side(-1).reverse().slice(1).map(([u,v])=>[x+.932*(u-x),v])]
  pierced(f,outer,sides.map(k=>eye(x+k*r*.772,y+h*.865,r*.123)),z,.214)
  const arch=[...side(-1),...side(1).reverse().slice(1)]
  const q=mouldings(f)
  section(arch,[[-.073,z+.087],[-.036,z+.147],[.023,z+.147],[.079,z+.089]],
    (...p)=>q(arris,...p))
}

// Negative-side face of a two-centred doorway. Carry the hollows and
// rolls round both arrises to the ground, leaving the middle soffit bare.
export function doorway(f,x,r,spring,h,d,outer=false){
  const centre=(h*h-r*r)/(2*r),angle=Math.atan2(h,centre)
  const arc=k=>Array.from({length:15},(_,i)=>{
    const a=angle*i/14
    return [x+k*((centre+r)*Math.cos(a)-centre),spring+(centre+r)*Math.sin(a)]
  })
  const line=[[x-r,-1.24],...arc(-1),...arc(1).reverse().slice(1),[x+r,-1.24]]
  const q=mouldings(f,380)
  const wave=[[0,-.23],[-.047,-.12],[-.052,-.042],[-.018,.015],[.013,.027],
    [.047,.005],[.078,.019],[.113,.074],[.164,.087],[.19,.043],[.247,.017],
    [.301,.026],[.344,.064],[.38,.064],[.423,.011],[.424,-.03]]
  const roll=[[0,-.236],[-.051,-.096],[-.026,-.039],[.014,-.014],[.044,.063],
    [.087,.093],[.134,.075],[.164,.021],[.176,-.007],[.217,.007],[.231,.065],
    [.268,.087],[.301,.057],[.319,-.023]]
  for(const k of sides){
    section(line,(outer?wave:roll).map(([u,v])=>[u,k*(d/2+v)]),(...p)=>q(stone,...p))
    for(const j of sides){
      const u=x+j*(r+.204)
      f.box(u,spring-.053,k*(d/2-.034),.501,.104,.287,'#baab92')
      f.box(u,spring+.017,k*(d/2-.046),.526,.045,.389,'#d0bfa7')
    }
  }
}
