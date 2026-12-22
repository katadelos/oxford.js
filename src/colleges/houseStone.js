import {Color} from 'three'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pitch,sides} from '../architecture/range.js'
import {facade} from '../core/facade.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {mouldings} from '../architecture/nearby.js'
import {archPath,section} from '../architecture/profiles.js'

export const ash=material('ashlar','#c3b194'),trim='#dac8a6',weather='#a18d71'
export const light=new Color(trim),buff=new Color('#baa585'),dark=new Color('#806e56')
export const leaf=.46
const pi=Math.PI

// Local origin at the centre of the range, long axis along x. The
// long walls take the corners. End cuts stop at the inner arrises.
export function range(s,id,w,d,h,source,{rise=0,roof='#666766',ends=sides,wall=ash,courses,base=-2,block=true,inferred}={}){
  const front=face(s,0,d/2)
  const model=building(front,{id:'christ-church/'+id,width:w,depth:d,base,eaves:h,wall,
    period:1899,source,inferred:inferred??'Reveal profiles, glass divisions and concealed returns',
    roof:{rise,material:roof}})
  const core=w-2*leaf
  front.box(0,(h+base)/2,-d/2,core,h-base,d-2*leaf,wall)
  if(block)front.block(0,-d/2,w,d)
  if(rise)pitch(front,0,h,-d/2,w,d,rise,roof,wall,ends)
  function side(name,x,z,a,width){
    const f=model.elevation(name,face(front,x,z,a),{width})
    // A flush change of bond divides the actual wall after all cuts.
    // Both materials meet on the same plane, including inside reveals.
    const bands=courses?.[name]
    function laid(x,y,z,w,height,d){
      let low=y-height/2
      const top=y+height/2
      for(const [centre,thickness,stone] of bands){
        const a=Math.max(centre-thickness/2,low),b=Math.min(centre+thickness/2,top)
        if(b<=a)continue
        if(a>low+.0001)f.box(x,(a+low)/2,z,w,a-low,d,wall)
        f.box(x,(a+b)/2,z,w,b-a,d,stone)
        low=b
      }
      if(top>low+.0001)f.box(x,(top+low)/2,z,w,top-low,d,wall)
    }
    f.cut=facade(f,width,h,base,bands?laid:wall,leaf)
    return f
  }
  return {model,front:side('front',0,0,0,w),rear:side('rear',0,-d,pi,w),
    left:side('left',-w/2,-d/2,-pi/2,d-2*leaf),right:side('right',w/2,-d/2,pi/2,d-2*leaf)}
}

export function surround(f,x,bottom,spring,r,rise,pointed=true,z=0,t=.14){
  const quad=mouldings(f),path=archPath(x,spring,r,rise,pointed,9)
  if(bottom<spring)path.unshift([x-r,bottom]),path.push([x+r,bottom])
  section(path,[[0,z-.01],[0,z+.09],[t*.45,z+.144],[t*.82,z+.144],[t,z+.067],[t,z-.01]],
    (...pts)=>quad(light,...pts))
}

export function circle(x,y,r,n=24,ry=r){
  return Array.from({length:n},(_,i)=>{
    const t=i*2*pi/n
    return [x+r*Math.cos(t),y+ry*Math.sin(t)]
  })
}

export function pane(f,id,x,y,width,height,rise,lights,depth,rows,panel){
  f.opening({id,x,y,width,height,kind:'tracery',rise,lights,rows,bars:0},item=>{
    if(panel){
      const b=y-height/2,t=y+height/2,r=width/2
      f.paint.add(f,[[x-r,b],[x-r,t],[x+r,t],[x+r,b]],x,b,width,height,panel,undefined,-depth)
      return
    }
    const sheet={...item,kind:'square',lights:1,rise:0,sill:false,record:f.describe&&item}
    f.box(x,y,.126-depth,width,height,.06,{window:sheet})
  })
}

// Cut a complete plate, including the gable spandrels. The back edge
// of each reveal meets the glazing, including the small head openings.
export function plate(f,id,x,b,w,h,rise,n,holes,panel){
  const t=b+h,r=w/2,spring=t-rise
  const quad=mouldings(face(f,x,0)),{plane,bevel}=stoneTrace(quad)
  const arch=d=>[[-r+d,b+d],...archPath(0,spring,r-d,rise-d,true,9),[r-d,b+d]]
  const outer=arch(0)
  for(const k of sides)plane(buff,0,[...outer.slice(1,-1).filter(([u])=>k*u>=0),[k*r,t]])
  bevel(light,outer,0,arch(.062),-.084)
  bevel(dark,arch(.062),-.084,arch(.076),-.141)
  bevel(buff,arch(.076),-.141,arch(.132),-.197)
  plane(light,-.197,arch(.132),holes)
  for(const cut of holes){
    const inner=insetContour(cut,.034)
    bevel(buff,cut,-.197,inner,-.257)
    bevel(dark,inner,-.257,inner,-.351)
  }
  pane(f,id,x,b+h/2,w,h,rise,n,.35,Math.round(h/.51),panel)
  surround(f,x,spring,spring,r+.025,rise+.025,true)
  f.box(x,b-.081,.038,w+.33,.162,.36,trim)
}

// Pairs of Norman shafts with a rolled impost.
export function shaft(f,x,b,h,z,r=.084){
  f.cyl(x,b+h/2,z,r,r*1.04,h,trim,8)
  for(const [y,a,c] of [[b,1.35,1.58],[b+.12,1.2,1.29],[b+h-.12,1.24,1.18],[b+h,1.7,1.18]])
    f.cyl(x,y,z,a*r,c*r,.123,trim,8)
}

// Open soffit. Use the same curve on the intrados and both arch faces.
export function vault(f,x,spring,r,rise,top,depth,pointed=false){
  const quad=mouldings(f),arc=archPath(x,spring,r,rise,pointed,14)
  for(let i=1;i<arc.length;i++){
    const a=arc[i-1],b=arc[i]
    for(const z of [0,-depth])quad(buff,[...a,z],[...b,z],[b[0],top,z],[a[0],top,z])
    quad(dark,[...a,0],[...b,0],[...b,-depth],[...a,-depth])
  }
  surround(f,x,spring,spring,r,rise,pointed)
}
