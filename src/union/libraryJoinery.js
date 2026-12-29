import {placed,retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {clearPane} from '../architecture/plateGlass.js'
import {archPath} from '../architecture/profiles.js'
import {revolve,samples} from '../architecture/geometry/surfaces.js'
import {course} from '../architecture/geometry/moulding.js'
import {archOrder,bed,spandrels,bath,pale,red,blue,brickHead} from './woodward.js'

export const oak=material('wood','#744228'),wood=material('wood','#46271a')
export const brass=material('brass','#bd9355')
const iron=material('iron','#3d3733'),frame=material('wood','#693721')
const pi=Math.PI,D=[-1,1]

// Six arcs share their intersections. Each centre lies on a point of
// the two triangular glazing bars visible in Lanigan's interior plates.
function rose(r,foils=6){
  const a=pi/foils,centre=.634*r,p=.366*r
  const half=a+Math.asin(centre*Math.sin(a)/p)
  return Array.from({length:foils},(_,i)=>{
    const angle=2*a*i+pi/2
    return samples(10,t=>{
      const u=angle+(2*t-1)*half
      return [centre*Math.cos(angle)+p*Math.cos(u),centre*Math.sin(angle)+p*Math.sin(u)]
    },true)
  }).flat()
}

export function roseWindow(f,id,x,r){
  const y=9.516
  const p=placed(f.light(id,x,2*r,y-r,y+r,1),0,0,0,y)
  const {plane,bevel}=stoneTrace(mouldings(p,640))
  const circle=k=>samples(48,t=>[r*k*Math.cos(2*pi*t),r*k*Math.sin(2*pi*t)],true)
  const box=[[-r,-r],[r,-r],[r,r],[-r,r]],round=circle(.987)
  const face=rose(r*.826),throat=rose(r*.748),lip=rose(r*.796)
  for(const z of [0,-.38])plane(red,z,box,[round])
  plane(bath,-.054,round,[face])
  bevel(red,round,0,round,-.054)
  bevel(bath,face,-.054,lip,-.115)
  bevel(pale,lip,-.115,throat,-.153)
  bevel(bath,throat,-.153,throat,-.291)
  bevel(pale,throat,-.291,face,-.38)
  plane(bath,-.38,round,[face])
  const rim=circle(1.003)
  archOrder(p,[...rim,rim[0]],[[.021,-.054],[.042,.011],[.021,.049],[-.013,.061],[-.078,.059],[-.091,.024],[-.098,0]],red)
  archOrder(p,[...face,face[0]],[[.008,-.349],[.008,-.395],[-.019,-.42],[-.037,-.404],[-.037,-.379]],pale)
  const metal=retain(p,'rose-bars')
  for(let i=0;i<3;i++){
    const a=i*pi/3,u=.768*r*Math.sin(a),v=.768*r*Math.cos(a)
    metal.beam(-u,-v,-.231,u,v,-.231,.019,iron)
    for(const d of D){
      const X=.408*r*Math.cos(a),Y=.408*r*Math.sin(a)
      metal.beam(d*u*.539-X,d*v*.539+Y,-.232,d*u*.539+X,d*v*.539-Y,-.232,.017,iron)
    }
  }
  clearPane(placed(p,0,-.122,0,0),0,0,2*r,2*r)
  return face.map(([u,v])=>[u+x,v+y])
}

// Rectangular cases under the gallery, with a pointed timber head to
// each group of three panes. Bookcases run on across the low aprons.
export function readingLight(f,id,x,w){
  const r=w/2,base=1.023,spring=2.793,top=3.68
  const p=f.light(id,x,w,base,top,3),q=retain(p,'desk-lights')
  const head=archPath(0,spring,r,top-spring,true,11)
  spandrels(p,head,top)
  brickHead(p,head)
  const path=[[-r,base],...head,[r,base]]
  archOrder(p,path,[[-.126,-.284],[-.126,-.137],[-.072,-.117],[-.066,-.062],[-.047,-.029],[-.025,.023],[.015,.023],[.015,-.38]],bath)
  archOrder(p,path,[[-.126,-.275],[-.161,-.266],[-.161,-.349],[-.126,-.388],[.058,-.391],[.058,-.379]],wood)
  const width=w-.286
  for(const k of D){
    const u=k*width/6
    q.box(u,(spring+base)/2,-.236,.046,spring-base,.089,frame)
    q.beam(u,spring,-.236,u,spring+.542,-.236,.043,frame)
  }
  for(const y of [1.606,2.264,2.861])q.box(0,y,-.232,width,y>2.7?.066:.035,.078,frame)
  clearPane(placed(p,0,-.09,0,0),0,(base+top)/2,w,top-base)
  bed(p,w+.222,base)
  p.box(0,base,-.319,w+.247,.079,.571,oak)
}

export function portal(f,u,garden){
  const p=f.passage('door',u,2.366,3.274)
  const spring=2.248,head=archPath(0,spring,1.183,3.274-spring,true)
  spandrels(p,head,3.274)
  const surround=[[-1.183,.12],...head,[1.183,.12]]
  archOrder(p,surround,[[-.064,-.272],[-.064,-.112],[-.036,-.035],[0,.024],[.055,.071],[.082,.06],[.141,.013],[.167,.012],[.185,.038],[.22,0]],bath)
  archOrder(p,surround,[[-.049,-.254],[-.049,-.371],[-.008,-.419],[.03,-.421],[.05,-.48],[.104,-.48],[.117,-.424],[.185,-.399],[.185,-.352]],wood)
  for(const k of D){
    const q=placed(p,k*1.083,garden?.566:-.749,k<0?pi/2:-pi/2,0)
    q.box(0,1.234,0,1.058,2.223,.114,wood)
    for(const y of [.692,1.784]){
      q.box(0,y,.067,.873,.903,.054,oak)
      q.box(0,y,.099,.737,.781,.047,frame)
      q.box(0,y,.121,.834,.094,.031,iron)
      for(const x of [-.334,.334])q.ball(x,y,.141,.021,.021,.013,brass)
    }
    q.ball(k*.388,1.243,.168,.047,.047,.061,brass)
  }
}

// Lanigan 23, gallery brackets built up against the standards. Hollow
// beneath the curve, so the glass of the next bay shows between them.
export function bracket(f,x){
  const p=placed(f,x,-.389,pi/2,0)
  const {plane,bevel}=stoneTrace(mouldings(p,185))
  const cheeks=[[0,2.819],[.167,2.819],...samples(12,t=>[1.159-.992*Math.cos(t*pi/2),2.847+.938*Math.sin(t*pi/2)]),
    [1.286,3.785],[1.286,3.982],[0,3.982]]
  for(const d of D)plane(wood,.079*d,cheeks)
  bevel(oak,cheeks,-.079,cheeks,.079)
  p.box(.084,2.774,0,.188,.142,.243,oak)
  p.box(1.149,3.761,0,.185,.106,.236,oak)
  p.box(.685,3.917,0,1.361,.156,.201,oak)
}

export function gallery(f,lo,hi){
  const count=Math.round((hi-lo)/1.19),step=(hi-lo)/count
  const rail=retain(f,'gallery')
  for(let j=0;j<count;j++){
    const x=lo+step*j
    rail.cyl(x,4.675,-1.517,.026,.029,1.004,iron,8)
    for(const y of [4.276,4.756,5.112])rail.cyl(x,y,-1.517,.04,.04,.062,brass,8)
    rail.ball(x,5.196,-1.517,.061,.054,.056,oak)
    for(const k of D){
      const u=x+step/2+k*step*.264
      rail.cyl(u,4.656,-1.517,.014,.018,.926,brass,6)
    }
  }
}

export function casework(f,u,w,base,top,addBooks){
  const n=Math.max(1,Math.round(w/1.233)),pitch=w/n,h=top-base,mid=(base+top)/2
  const pen=retain(f,'bookcase')
  for(let i=0;i<=n;i++){
    const x=u+w/2-i*pitch
    f.box(x,mid,-.551,.074,h,.341,wood)
    pen.box(x,mid,-.739,.108,h,.061,oak)
    pen.box(x,mid,-.783,.067,h-.146,.033,frame)
  }
  for(let i=0;i<n;i++){
    const x=u+w/2-pitch*(i+.5)
    addBooks(x,mid,pitch,h,-.658)
    for(let j=0;j<=7;j++){
      const y=base+j*h/7
      f.box(x,y,-.551,pitch,.042,.346,j===0||j===7?oak:frame)
      pen.box(x,y+.011,-.725,pitch,.014,.024,oak)
    }
    pen.box(x,top-.03,-.737,.156,.041,.033,brass)
  }
  course(f,oak,[[u+w/2+.057,top,-.5],[u-w/2-.057,top,-.5]],
    [[.01,0],[.217,0],[.268,.027],[.268,.051],[.303,.068],[.303,.107],[.01,.107]])
  f.box(u,base-.078,-.553,w+.134,.173,.419,wood)
}

export function pendant(f,z){
  f=retain(f,'reading-lamp')
  // A spun bowl with a suspended ring and individual gas mantles. The
  // surviving lamps supply the bowl profile, the burner spacing is inferred.
  f.cyl(0,12.683,z,.024,.025,11.866,iron,8)
  revolve(f,brass,[[6.288,.104],[6.36,.124],[6.433,.083],[6.492,.09],[6.551,.062],[6.846,.028]],{z,steps:12,caps:true})
  revolve(f,wood,[[5.212,.059],[5.243,.202],[5.302,.38],[5.49,.938],[5.523,1.043],[5.57,1.053],
    [5.583,.964],[5.502,.85],[5.362,.034]],{z,steps:28,creases:[4,5,6]})
  f.cyl(0,5.255,z,.243,.161,.056,brass,16)
  f.ball(0,5.166,z,.135,.132,.135,{gas:'#efd699'})
  for(const y of [5.563,6.006]){
    const r=y>6?.79:1.048
    revolve(f,brass,[[y-.028,r],[y,r+.016],[y+.025,r]],{z,steps:28})
  }
  for(let j=0;j<8;j++){
    const x=Math.cos(j*pi/4),v=Math.sin(j*pi/4)
    f.beam(x*.948,5.569,z+v*.948,0,6.647,z,.022,iron)
    f.cyl(x*.69,5.581,z+v*.69,.064,.048,.266,brass,8)
    f.ball(x*.69,5.742,z+v*.69,.09,.117,.09,{gas:'#f2cc82'})
  }
}
