import * as T from 'three'
import {building} from '../../architecture/building.js'
import {face,iron,pi,sides} from '../../architecture/range.js'
import {placed,retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {wallInfill} from '../../architecture/gable.js'
import {archPath,section} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {glassFaces,openingContour} from '../../architecture/masonry/deepOpening.js'
import {cuspedHead,traceryLayout} from '../../architecture/gothic/tracery.js'
import {diamondQuarries} from '../../architecture/craft/leaded.js'

export const rubble=material('rubble','#b4a589'),ashlar=material('weatheredAshlar','#c6b79c')
export const pale='#d7c9aa',edge='#e0d3ba',shadow='#9b8b71',stoneSlate=material('slate','#786e60')
const paint=new T.Color(pale),honey=new T.Color('#c8b699'),chalk=new T.Color(edge)
const dark=new T.Color('#3a494c'),light=new T.Color('#d9d6b7'),lead=new T.Color('#4a4541')
const stainedGlass=[new T.Color('#B79B7C'),new T.Color('#9faeb5'),light]

export function range(f,id,w,d,h,source,inferred){
  f.footprint(0,0,w,d)
  return building(face(f,0,d/2),{id:'old-marston/'+id,width:w,depth:d,eaves:h,
    period:'1913',source,inferred,wall:rubble,base:-.85})
}

// Cut the whole bonded wall including its pitched head. The two faces
// share one list of reveals. The wall itself forms the deep rear return.
export function wall(model,id,g,width,h,{rise=0,peak=0,base=-.85,depth=.48,
    stone=rubble,door,blocked=true}={}){
  const l=width/2,points=[[-l,base],[-l,h]]
  if(rise){
    if(peak===-l)points.pop()
    points.push([peak,h+rise])
  }
  if(!rise||peak!==l)points.push([l,h])
  points.push([l,base])
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
  g.beforeBatch(()=>{
    const {vertices,pose}=wallInfill(g,stone)
    const solid=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false})
    solid.translate(0,0,-depth).applyMatrix4(pose)
    vertices.push(...solid.attributes.position.array)
  })
  const f=model.elevation(id,g,{width,base,top:h+rise,wall:stone})
  f.thick=depth
  f.pierce=outline=>shape.holes.push(new T.Path(outline.map(([x,y])=>new T.Vector2(x,y))))
  f.cut=(x,y,w,height)=>{
    f.pierce([[x-w/2,y-height/2],[x-w/2,y+height/2],[x+w/2,y+height/2],[x+w/2,y-height/2]])
    return -.1
  }
  const stop=(a,b)=>{if(b>a)f.obstacle((a+b)/2,-depth/2,b-a,depth)}
  if(blocked){
    if(door){
      const [x,w]=door
      stop(-l,x-w/2)
      stop(x+w/2,l)
    }else stop(-l,l)
  }
  return f
}

export function profile(f,points,bead,colour=paint,range=620){
  const draw=mouldings(f,range)
  section(points,bead,(...args)=>draw(colour,...args))
}

export function label(f,x,y,w,drop=.32){
  const a=x-w/2,b=x+w/2
  profile(f,[[a,y-drop],[a,y],[b,y],[b,y-drop]],
    [[-.05,-.02],[-.05,.047],[-.021,.054],[.001,.107],[.042,.107],[.071,-.018]],honey)
  for(const k of sides){
    const u=x+k*w/2
    f.box(u,y-drop,.044,.154,.157,.189,pale)
    f.box(u,y-drop,.145,.104,.108,.029,shadow)
    f.ball(u,y-drop,.167,.036,.036,.024,edge)
  }
}

// The arrises broaden to the quarry bed on both sides. Only the
// main lights take saddle bars.
function glazed(f,outer,holes,depth,{bells,school,stained}){
  const trace=stoneTrace(mouldings(f,1250)),front=-.084,back=-.253,bed=(front+back)/2
  const glass=!bells&&stoneTrace(glassFaces(f,1251))
  const mouths=holes.map(h=>h.mouth)
  trace.plane(paint,front,outer,mouths)
  trace.plane(chalk,back,outer,mouths)
  const wire=mouldings(f,48)
  for(const [i,{mouth,maxBevel=.021}] of holes.entries()){
    const core=insetContour(mouth,Math.min(.021,maxBevel))
    trace.bevel(chalk,mouth,front,core,front-.043)
    trace.bevel(honey,core,front-.043,core,back+.046)
    trace.bevel(paint,core,back+.046,mouth,back)
    const u=core.map(p=>p[0]),v=core.map(p=>p[1])
    const a=Math.min(...u),b=Math.max(...u),s=Math.min(...v),t=Math.max(...v)
    if(bells){
      for(let y=s+.08;y<t-.14;y+=.146)f.box((a+b)/2,y,bed,b-a,.077,.161,'#473b2f',0,0,.55)
      continue
    }
    glass.plane(dark,bed+.002,core)
    glass.plane(stained?stainedGlass[i%3]:light,bed-.002,core)
    for(const k of sides){
      const z=bed+k*.006
      if(school){
        const count=Math.max(2,Math.round((b-a)/.166))
        for(let j=1;j<count;j++){
          const x=a+(b-a)*j/count
          wire(lead,[x-.007,s,z],[x+.007,s,z],[x+.007,t,z],[x-.007,t,z])
        }
        for(let y=s+.223;y<t-.08;y+=.223)
          wire(lead,[a,y-.008,z],[b,y-.008,z],[b,y+.008,z],[a,y+.008,z])
      }else{
        diamondQuarries(f,core,{z,pitch:.211,gauge:.011,range:32})
        for(let y=s+.536;y<t-.42;y+=.536)
          wire(lead,[a,y-.016,z],[b,y-.016,z],[b,y+.016,z],[a,y+.016,z])
      }
    }
  }
  trace.bevel(paint,outer,back,outer,-depth-.004)
}

// HE 1181921 and Taunt POX0115939. Three lights beneath paired upper
// panels in the east window. The individual head radii are estimates.
export function window(f,id,x,sill,w,h,n,{rise=0,cusps=5,bells=false,school=false,
    stained=false,transom=0,hood=true,arch=.25}={}){
  const kind=rise?'tracery':'square'
  const outer=rise?openingContour({width:w,sill:0,head:h,rise,pointed:true}):
    [[-w/2,0],[-w/2,h],[w/2,h],[w/2,0]]
  const cut=outer.map(([u,v])=>[x+u,sill+v])
  let holes=[]
  if(rise&&n>1){
    const light={tiers:[{head:h-rise-.207,rise:.34,cusps:5},
      {lights:[{rise:.141,cusps:3},{rise:.141,cusps:3}],mullion:.064}]}
    holes=traceryLayout({width:w,height:h,rise,design:{lights:Array(n).fill(light)}}).holes
  }else{
    const step=(w-.113)/n,r=(step-.105)/2
    const rectangle=(a,b,s,t)=>({mouth:[[a,s],[a,t],[b,t],[b,s]]})
    for(let j=0;j<n;j++){
      const u=(j-(n-1)/2)*step,s=h-.1-arch
      if(school){
        holes.push(rectangle(u-r,u+r,.103,transom?transom-.055:h-.095))
        if(transom)holes.push(rectangle(u-r,u+r,transom+.055,h-.095))
      }else{
        const top=cusps?cuspedHead(u,s,r,arch,cusps):archPath(u,s,r,arch,!!rise,6)
        holes.push({mouth:[[u-r,.09],...top,[u+r,.09]]})
      }
    }
  }
  const rectangular=f.cut
  f.cut=()=>{f.pierce(cut);return -.084}
  f.opening({id,kind,x,y:sill+h/2,width:w,height:h,lights:n,rise,bars:transom?1:0},()=>{
    const g=placed(f,x,0,0,sill)
    glazed(g,outer,holes,f.thick,{bells,school,stained})
    profile(g,[...outer,outer[0]],[[.006,-.11],[.006,-.048],[.049,.004],[.103,.004],[.103,-.018]],honey)
    if(hood){
      if(rise)profile(g,archPath(0,h-rise,w/2+.103,rise+.123,true),
        [[-.046,-.023],[-.046,.058],[.007,.115],[.051,.115],[.077,-.023]],paint)
      else label(f,x,sill+h+.099,w+.19)
    }
    g.box(0,-.048,.042,w+.33,.116,.225,pale,0,0,.15)
  })
  f.cut=rectangular
}

export function passage(f,id,x,w,h,rise){
  const cut=openingContour({x,width:w,sill:-.19,head:h,rise,pointed:true})
  f.pierce(cut)
  f.part(id,{kind:'passage',x,y:h/2,width:w,height:h})
  const bead=[[-.039,-.024],[-.039,.004],[.006,.052],[.032,.052],[.058,.029],[.098,.029],
    [.098,.073],[.148,.073],[.181,.037],[.181,-.022]]
  profile(f,cut,bead)
  profile(f,cut,bead.map(([u,v])=>[u,-f.thick-v]),honey)
  return cut
}

// Rafters follow the underside of the two roof planes. Only the
// triangle of the end wall rises above the eaves.
export function roof(f,w,d,h,rise,finish=stoneSlate,{slopes=sides,verges=sides,over=.08}={}){
  const p=Math.atan2(rise,d/2),run=Math.hypot(rise,d/2)
  for(const k of slopes){
    f.box(0,h+rise/2,k*d/4,w+over*2,.127,run+.157,finish,0,0,k*p)
    f.box(0,h-.122,k*(d/2+.035),w+over*2,.137,.137,'#574b3c')
    for(const sign of verges)
      f.beam(sign*w/2,h+.005,k*(d/2+.092),sign*w/2,h+rise+.131,0,.173,pale)
  }
  if(slopes.length===2)f.box(0,h+rise+.064,0,w+2*over,.118,.173,'#9d9077')
}

export function openLeaf(f,x,w,h,k){
  const g=retain(face(f,x+k*(w/2-.056),w/4,-k*pi/2),'marston-leaf')
  g.box(0,h/2,0,w/2,h,.076,'#513c2d')
  for(let i=1;i<5;i++)g.box(w*(i/10-.25),h/2,.044,.012,h,.018,'#33281f')
  for(const y of [.31,h-.32]){
    g.box(0,y,.054,w/2,.053,.049,iron)
    g.cyl(-k*w*.21,y,.081,.032,.032,.15,iron,8)
  }
}
