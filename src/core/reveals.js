import {registerDoor} from '../activity/doors.js'
import {spatialIndex} from './spatial.js'
import {facingDepth,panels} from './facade.js'
import {costs} from './inspection.js'

// All dimensions are in the rigid workshop frame. A pane may be on any of
// the four faces, including the returns of a projecting bay. Compare planes
// before cutting so glazing in freestanding fittings stays independent.
function indexFace(index,face){
  const {x,z,c,s,w}=face
  const dx=Math.abs(c)*w/2+.35,dz=Math.abs(s)*w/2+.35
  index.add(face,x-dx,z-dz,x+dx,z+dz)
}
function local(f,p){
  const dx=p.x-f.x,dz=p.z-f.z
  return [dx*f.c-dz*f.s,p.y-f.y,dx*f.s+dz*f.c]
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
  function* finish(){
    let processed=0
    if(!panes.length&&!doors.length){
      walls.forEach(draw);backs.forEach(draw);bars.forEach(draw)
      walls.length=backs.length=bars.length=0
      return
    }
    const faces=spatialIndex(4),windows=spatialIndex(3)
    for(const wall of walls){
      if(++processed%128===0)yield
      const {x,y,z,w,h,d,color,a}=wall
      wall.faces=[]
      for(let i=0;i<4;i++){
        const yaw=a+i*Math.PI/2,c=Math.cos(yaw),s=Math.sin(yaw),r=(i%2?w:d)/2
        const f={x:x+r*s,y,z:z+r*c,w:i%2?d:w,depth:2*r,h,color,a:yaw,c,s}
        if(costs)f.owner=wall.owner
        wall.faces.push(f)
        indexFace(faces,f)
      }
    }
    // Reserve space for a second recess on the opposite elevation and
    // the window leaf of each return. The collision box stays intact.
    for(const p of doors){
      if(++processed%128===0)yield
      let face,u,v,gap=.66
      for(const f of faces.at(p.x,p.z)??[]){
        if(f.depth<4.14||f.c*p.c+f.s*p.s<.99999)continue
        const [x,y,z]=local(f,p)
        if(z<-.01||z>=gap||Math.abs(x)+p.w/2+facingDepth>f.w/2||Math.abs(y)+p.h/2>f.h/2)continue
        face=f;u=x;v=y;gap=z
      }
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
      opening(face,p,u,v)
      const deep=face.thresholds??=[]
      deep.push(face.cuts.at(-1))
      // Dark rear wall and wooden floor beyond the shadow of the lintel.
      const lining=costs?costs.emit.bind(null,p.owner,box):box
      lining(p.x-1.96*p.s,p.y,p.z-1.96*p.c,p.w,p.h,.07,'#221c19',p.a)
      lining(p.x-.96*p.s,p.y-p.h/2-.027,p.z-.96*p.c,p.w,.067,1.95,'#564437',p.a)
    }
    doors.length=0
    for(const p of panes){
      if(++processed%128===0)yield
      if(p.fitted&&p.color.depth<0)continue
      let best=.31,face,u,v,gap
      for(const f of faces.at(p.x,p.z)??[]){
        if(Math.abs(f.c*p.c+f.s*p.s)<.99999)continue
        const [x,y,z]=local(f,p)
        if(z<(p.fitted?-.115:-.5*p.d-.006)||Math.abs(z)>=best||
          Math.abs(x)+p.w/2>f.w/2+.001||Math.abs(y)+p.h/2>f.h/2+.001)continue
        face=f;best=Math.abs(z);u=x;v=y;gap=z
      }
      if(face){
        opening(face,p,u,v)
        p.c=face.c;p.s=face.s
        if(p.fitted){
          p.a=face.a
          p.stone=face.color.tint??face.color
        }
        p.shift=-.12-gap
        indexFace(windows,p)
      }
    }
    for(const b of backs){
      if(++processed%128===0)yield
      // Solid surrounds originally filled the whole opening. Retain just
      // the perimeter. A thin lining leaves the reveal visible.
      for(const p of windows.at(b.x,b.z)??[]){
        if(Math.abs(b.c*p.c+b.s*p.s)<.99999)continue
        const [x,y,z]=local(b,p)
        if(Math.abs(z)>.28||Math.abs(x)+p.w/2>b.w/2+.002||
          Math.abs(y)+p.h/2>b.h/2+.002)continue
        opening(b,p,x,y)
      }
      if(b.cuts)skin(box,b,Math.min(.135,b.d))
      else draw(b)
    }
    for(const b of bars){
      if(++processed%128===0)yield
      for(const p of windows.at(b.x,b.z)??[]){
        const [x,y,z]=local(p,b)
        const alignment=Math.abs(p.c*Math.cos(b.a)+p.s*Math.sin(b.a))
        // Individually drawn windows often have a projecting slab below
        // the light. Match the sill to one opening, never a continuous
        // string course, bay floor or shop counter.
        if(!p.fitted&&alignment>.99999&&Math.abs(x)<.035&&z>-.2&&z<.18&&
          b.d>.2&&b.w>=p.w+.09&&b.w<=p.w+.58&&Math.abs(y+(p.h+b.h)/2)<.078){
          b.w=Math.min(b.w,p.w+.19)
          b.h=Math.min(b.h,.083)
          b.d=.21
          b.y=p.y-(p.h+b.h)/2
          b.x=p.x+p.s*(p.shift+.088)
          b.z=p.z+p.c*(p.shift+.088)
          break
        }
        if(p.fitted||b.d>.2||z<-.03||z>.18||Math.abs(y)+b.h/2>p.h/2+.035)continue
        // A vertical bar may have its thin axis along either local axis.
        if(alignment<.99999&&(alignment>.00001||b.w>.2))continue
        const width=alignment>.5?b.w:b.d
        if(Math.abs(x)+width/2>p.w/2+.035)continue
        // Keep small putty bars with the glass on compact builds. A stone
        // mullion keeps its full section and stands forward of the cames.
        if(Math.min(b.w,b.h)<=.058&&b.d<.09&&typeof b.color==='string'){
          if(b.h>b.w)b.w=Math.min(b.w,.026)
          else b.h=Math.min(b.h,.026)
          b.color={ornament:b.color}
        }
        const shift=p.shift+.017-p.d/2
        b.x+=p.s*shift;b.z+=p.c*shift
        break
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
      for(const [side,f] of wall.faces.entries()){
        if(!f.cuts)continue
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
