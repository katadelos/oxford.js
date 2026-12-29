import {registerDoor} from '../activity/doors.js'
import {material} from '../architecture/materials.js'
import {openingPlan,wallPlane,local} from '../world/openings.js'
import {facingDepth,panels} from './facade.js'
import {costs} from './inspection.js'

let compile
export function compileOpenings(fn){compile=fn}

function faceAt(walls,id){
  if(!id)return
  const wall=walls[(id-1)>>2],side=(id-1)&3
  const faces=wall.faces??=[]
  if(!faces[side]){
    const face=faces[side]=wallPlane(wall,side)
    face.color=wall.color
    if(costs)face.owner=wall.owner
  }
  return faces[side]
}
function opening(f,p,x,y){
  const cuts=f.cuts??=[]
  cuts.push({left:x-p.w/2,right:x+p.w/2,bottom:y-p.h/2,head:y+p.h/2})
}
function skin(box,f,depth,offset=0){
  const {x,y,z,w,h,c,s,a,color,cuts}=f
  if(costs)box=costs.emit.bind(null,f.owner,box)
  panels(w,-h/2,h/2,cuts,(u,v,width,height)=>{
    box(x+c*u+s*offset,y+v,z-s*u+c*offset,width,height,depth,color,a)
  })
}

export function windowJoinery(box,parent,fitWindow,fixedDoor){
  // The cutting pass runs after other buildings have emitted their parts.
  // Only the workshop needs to carry the original owner through that pass.
  const doors=[]
  function door(x,y,z,w,h,d,color,a){
    const part={x,y,z,w,h,d,color,a,c:Math.cos(a),s:Math.sin(a)}
    if(costs)part.owner=costs.active
    doors.push(part)
  }
  const walls=[],panes=[],backs=[],bars=[]
  function window(x,y,z,w,h,color,a){
    const part={x,y,z,w,h,d:.06,color,a,c:Math.cos(a),s:Math.sin(a),fitted:true}
    if(costs)part.owner=costs.active
    panes.push(part)
  }
  function collect(x,y,z,w,h,d,color,a,glazed){
    if(w<=.3&&d>=.29&&w<d){[w,d]=[d,w];a+=Math.PI/2}
    if(w>=.34&&d>=.34&&h>=.65){
      const wall={x,y,z,w,h,d,color,a}
      if(costs)wall.owner=costs.active
      walls.push(wall)
    }else if(d<=.3&&w>=.29&&h>=.48){
      const part={x,y,z,w,h,d,color,a,c:Math.cos(a),s:Math.sin(a)}
      if(costs)part.owner=costs.active
      if(glazed&&d<=.2&&w<=14&&h<=6)panes.push(part)
      else backs.push(part)
    }else if(d<=.2&&Math.min(w,h)<=.16&&Math.max(w,h)>=.25||
      h>=.075&&h<=.21&&w>=.63&&w<=5.5&&d>.2&&d<=.54){
      const bar={x,y,z,w,h,d,color,a}
      if(costs)bar.owner=costs.active
      bars.push(bar)
    }else return false
    return true
  }
  function draw(p){
    if(costs)costs.emit(p.owner,box,p.x,p.y,p.z,p.w,p.h,p.d,p.color,p.a)
    else box(p.x,p.y,p.z,p.w,p.h,p.d,p.color,p.a)
  }
  function* finish(staged){
    let processed=0
    if(!panes.length&&!doors.length){
      walls.forEach(draw);backs.forEach(draw);bars.forEach(draw)
      walls.length=backs.length=bars.length=0
      return
    }
    const parts={walls,doors,panes,backs,bars}
    const solve=import.meta.worldCompiler&&staged?compile:openingPlan
    const {faces,ends,lights,members}=yield* solve(parts)
    for(let i=0;i<doors.length;i++){
      const p=doors[i],face=faceAt(walls,faces[i])
      if(++processed%128===0)yield
      // A built room has its own opening, floor and rear wall.
      if(p.color.record)p.color.record.hinged=(p.color.walkThrough||!!face)&&!p.color.paired
      if(!face&&!p.color.walkThrough||p.color.paired){
        if(costs)costs.emit(p.owner,fixedDoor,p)
        else fixedDoor(p)
        continue
      }
      // A stationary leaf stands in for each interactive door in the workshop.
      if(costs)costs.emit(p.owner,fixedDoor,p)
      else registerDoor(parent,p)
      if(p.color.walkThrough)continue
      const [u,v]=local(face,p)
      opening(face,p,u,v)
      const deep=face.thresholds??=[]
      deep.push(face.cuts.at(-1))
      // Dark rear wall and wooden floor beyond the shadow of the lintel.
      const lining=costs?costs.emit.bind(null,p.owner,box):box
      lining(p.x-1.96*p.s,p.y,p.z-1.96*p.c,p.w,p.h,.07,'#221c19',p.a)
      lining(p.x-.96*p.s,p.y-p.h/2-.027,p.z-.96*p.c,p.w,.067,1.95,material('wood','#564437'),p.a)
    }
    for(let i=0;i<panes.length;i++){
      if(++processed%128===0)yield
      const p=panes[i],face=faceAt(walls,faces[doors.length+i])
      if(face){
        const [u,v,gap]=local(face,p)
        opening(face,p,u,v)
        p.c=face.c;p.s=face.s
        if(p.fitted){
          p.a=face.a
          p.stone=face.color
        }
        p.shift=-.12-gap
      }
    }
    doors.length=0
    for(let i=0,j=0;i<backs.length;i++){
      if(++processed%128===0)yield
      const b=backs[i]
      // Retain just the perimeter of a solid surround.
      while(j<ends[i]){
        const p=panes[lights[j++]],[x,y]=local(b,p)
        opening(b,p,x,y)
      }
      if(b.cuts)skin(box,b,Math.min(.135,b.d))
      else draw(b)
    }
    for(let i=0;i<bars.length;i++){
      if(++processed%128===0)yield
      const b=bars[i],match=members[i]
      if(!match){draw(b);continue}
      const p=panes[Math.abs(match)-1]
      if(match<0){
        b.w=Math.min(b.w,p.w+.19)
        b.h=Math.min(b.h,.083)
        b.d=.21
        b.y=p.y-(p.h+b.h)/2
        b.x=p.x+p.s*(p.shift+.088)
        b.z=p.z+p.c*(p.shift+.088)
      }else{
        // Keep small putty bars with the glass on compact builds. A stone
        // mullion keeps its full section and stands forward of the cames.
        if(Math.min(b.w,b.h)<=.058&&b.d<.09&&
          (typeof b.color==='string'||import.meta.worldCompiler&&b.color?.districtPaint)){
          if(b.h>b.w)b.w=Math.min(b.w,.026)
          else b.h=Math.min(b.h,.026)
          b.color={ornament:b.color}
        }
        const shift=p.shift+.017-p.d/2
        b.x+=p.s*shift;b.z+=p.c*shift
      }
      draw(b)
    }
    for(const p of panes){
      if(++processed%128===0)yield
      if(p.fitted){
        if(p.shift!==undefined){
          p.x+=p.s*(p.shift+.12);p.z+=p.c*(p.shift+.12)
        }
        const recessed=p.shift!==undefined||p.color.depth<0
        if(costs)costs.emit(p.owner,fitWindow,p,recessed)
        else fitWindow(p,recessed)
        continue
      }
      if(p.shift!==undefined){
        p.x+=p.s*(p.shift-.017);p.z+=p.c*(p.shift-.017)
        p.d=.034
      }
      draw(p)
    }
    for(const wall of walls){
      if(++processed%128===0)yield
      // Peel one outer leaf per glazed face. Trim the following returns
      // back to that leaf so the mitres never duplicate a wall corner.
      if(wall.faces)for(let side=0;side<4;side++){
        const f=wall.faces[side]
        if(!f?.cuts)continue
        const along=side%2===0
        const span=along?'w':'d',depth=along?'d':'w'
        const [u]=local(f,wall)
        f.x+=u*f.c;f.z-=u*f.s
        f.w=wall[span]
        for(const o of f.cuts){o.left-=u;o.right-=u}
        skin(box,f,facingDepth,-facingDepth/2)
        // The second cut leaves full masonry behind windows and only
        // extends the entrance. Keep the original collision footprint.
        let inset=facingDepth
        if(f.thresholds){
          f.cuts=f.thresholds
          skin(box,f,2-facingDepth,-1-facingDepth/2)
          inset=2
        }
        wall[depth]-=inset
        wall.x-=f.s*inset/2;wall.z-=f.c*inset/2
      }
      draw(wall)
    }
    walls.length=panes.length=backs.length=bars.length=0
  }
  return {collect,door,window,finish}
}
