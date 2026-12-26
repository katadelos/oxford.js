import {Color} from 'three'
import {placed,retain} from '../core/placement.js'
import {building} from '../architecture/building.js'
import {sides,pi} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {shaft} from '../architecture/classical/orders.js'
import {coffers} from '../architecture/classical/portico.js'
import {course} from '../architecture/geometry/moulding.js'
import {roofField,roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {loft,samples,revolve,sweep} from '../architecture/geometry/surfaces.js'
import {carving} from '../architecture/ornament/relief.js'
import {repeatRelief,patch} from '../architecture/nearby.js'
import {terrace} from './ashmoleanLevels.js'
import {pedimentSculpture} from './ashmoleanSculpture.js'

// 1898. University Galleries entrance, POX0109909 (1880), NHLE 1047111.
// The volumes are set out from the landing and the roof intersection.
// Remi Mathis, Oxford - Ashmolean Museum - columns / facade sud (Commons)
// for the unequal intervals, the second rank and three fields of coffers.
// Ashmolean museum front entrance, Oxford (Picasso banner, 2017) gives
// the mouldings, the half-stop of the flutes and the faces of the scrolls.
const portland='#e2d5bd',lip='#f0e4cc',terra='#d8b482'
const stone=new Color(portland),light=new Color(lip)
const outer=5.88,inner=2.15,front=4.98,base=3.126,bearing=12.66,eaves=14.58
const square=(y,r)=>[[-r,y,r],[r,y,r],[r,y,-r],[-r,y,-r]]
const tau=2*pi

// Cockerell's Bassae Ionic. See Calder Loth, ICAA, 14 April 2014,
// figs 6–8. The fascia arches UP, the eyes turn forward, the abacus
// cuts in on all four sides. The capitals on the returns have the
// same scrolls to the flanks. No anthemion between the eyes.
function bassaeCapital(f,top,r){
  const neck=top-1.22*r
  revolve(f,stone,[[0,.826],[.05,.855],[.065,.947],[.129,.95],[.15,.89],
    [.208,.948],[.25,.96],[.29,.94],[.37,1.012],[.442,1.057],[.54,1.08],
    [.59,.88],[1.047,.88]].map(([h,d])=>[neck+h*r,d*r]),{steps:32,creases:[2,3,4,7],caps:true})
  const petals=carving(f,{y:neck,size:r,colour:lip})
  for(let i=0;i<28;i++){
    const a=tau*i/28
    petals.skin([.25,.36,.49].map((h,j)=>[-1,0,1].map(k=>{
      const b=a+k*[.086,.102,.022][j],d=[.953,1.025,1.07][j]+(k?0:.048)
      return [d*Math.sin(b),h,d*Math.cos(b)]
    })))
  }
  // Four hollow faces taper to points. Keep the top flat under the beam.
  const plan=(y,k)=>samples(24,(_,i)=>{
    const a=Math.floor(i/6)*pi/2,t=i%6/3-1
    const x=t*1.14*r*k,z=(.95+.19*t*t)*r*k
    return [x*Math.cos(a)+z*Math.sin(a),top+y*r,z*Math.cos(a)-x*Math.sin(a)]
  },true)
  loft(f,light,[plan(-.29,.928),plan(-.094,.984),plan(-.06,1),plan(0,1)],{caps:true,smooth:false})
  for(let j=0;j<4;j++){
    const g=placed(f,0,0,j*pi/2,top)
    const strip=carving(g,{size:r,colour:portland,range:640})
    const bow=x=>1.038+.142*x*x
    const curve=samples(12,t=>{
      const x=1.79*(t-.5)
      return [x,-.174-.195*x*x,bow(x)]
    })
    const edge=curve.map(([x,,z])=>[x,-.762+.38*(1-Math.cos(pi*x/.72))/2,z])
    strip.skin([curve,edge])
    strip.skin([edge,edge.map(([x,y])=>[x,y,.73])])
    strip.skin([curve.map(([x])=>[x,-.128,.944]),curve])
    strip.tube(curve,.022,{steps:5})
    strip.tube(edge.slice(1,-1),.026,{steps:5})
    for(const k of sides){
      const ring=(d,w)=>samples(20,t=>{
        const x=k*(.72+w*Math.sin(tau*t))
        return [x,-.827+w*Math.cos(tau*t),Math.max(Math.abs(x)*.96,bow(x)+d-.022)]
      },true)
      strip.skin([ring(-.58,.345),ring(-.13,.452),ring(-.024,.469),ring(0,.451),
        ring(0,.28),ring(0,.051)],true,true,true)
      const scroll=samples(34,t=>{
        const a=t*3.7*pi,d=.445*(1-t)+.063*t,x=k*(.72+d*Math.sin(a))
        return [x,-.827+d*Math.cos(a),bow(x)-.003]
      })
      strip.tube(scroll,.031,{steps:5,scale:t=>1-.44*t})
      strip.oval(.72*k,-.827,bow(.72)+.038,.091,.091,.061,9)
    }
  }
}

// Plinth and double torus traced on the west inner pedestal. The 24
// rounded flutes diminish with the shaft. Entasis and drum joints are
// estimated between the observed bottom diameter and neck.
export function bassae(f,places,{base,bearing,radius:r,flutes=24}){
  repeatRelief(f,places,g=>{
    loft(g,stone,[square(base,1.267*r),square(base+.299*r,1.267*r)],{smooth:false,caps:true})
    revolve(g,light,[[.299,1.24],[.35,1.236],[.43,1.067],[.455,1.121],[.5,1.145],
      [.53,1.108],[.59,1.071],[.63,1.12],[.67,1.12],[.703,1.067],
      [.78,1.148],[.87,1.178],[.959,1.146],[1.042,1.035],[1.064,1]]
      .map(([h,d])=>[base+r*h,d*r]),{steps:32,creases:[1,2,5,7,8,9],caps:true})
    shaft(g,{bottom:base+1.064*r,top:bearing-1.22*r,radius:r,ratio:.826,
      flutes,fluteDepth:.068,fillet:.17,entasis:.027,drums:8,joint:.004,colour:portland})
    bassaeCapital(g,bearing,r)
  },g=>revolve(g,stone,[[base,1.27*r],[base+.55*r,1.17*r],[base+r,r],
    [bearing-1.22*r,.826*r],[bearing-.84*r,1.26*r],[bearing,1.18*r]],{steps:10,caps:true}))
}

// The terracotta plait stands proud of a convex ground. Each short strip
// rises over the next strand and turns down behind it. End knots oppose
// each other. The centre of the entrance alone takes the round boss.
export function plait(f,{x,y,z,width,height:h,boss=false}){
  const a=width/2
  const bed=t=>h*(.036+.12*Math.sin(pi*t))
  const ground=new Color('#c29e72')
  const curve=samples(8,t=>sides.map(k=>[x+k*a,y+h*(t-.5),z+bed(t)]))
  const draw=patch(f)
  draw(ground,curve)
  for(const i of [0,1]){
    draw(ground,curve.map(row=>[row[i],[row[i][0],row[i][1],z-.006]]))
    const edge=curve[8*i]
    draw(ground,[edge,edge.map(([u,v])=>[u,v,z-.006])])
  }
  const knot=.48*h,span=a-1.37*h
  if(span<=0)return
  const n=Math.max(2,Math.round(2*span/(h*.241))),step=2*span/n
  const rows=[]
  for(let i=0;i<n;i++)if(!boss||Math.abs((i+.5)*step-span)>.465*h)
    rows.push({x:x+(i+.5)*step-span,y,z})
  repeatRelief(f,rows,g=>{
    const draw=patch(g,185)
    for(let j=0;j<4;j++){
      const k=j%2?1:-1
      draw(new Color(terra),samples(3,t=>{
        const u=(t-.5)*step*1.32*k,v=.017+(j+t)*.24
        return [-1,0,1].map(q=>{
          const w=v+.043*k*q,d=bed(w)+h*(.079*Math.sin(pi*t)-.041*q*q)
          return [u-.268*q*step,h*(w-.5),d]
        })
      }))
    }
  })
  const relief=carving(f,{x,y,z,colour:terra,size:h})
  if(boss){
    relief.oval(0,0,.12,.528,.501,.103,24)
    relief.tube(samples(28,t=>[.46*Math.sin(tau*t),.46*Math.cos(tau*t),.18],true),.038,{loop:true})
  }
  for(const k of sides){
    const A=k*(a-knot)/h
    relief.oval(A,0,.103,.474,.475,.093,16)
    for(const [u,v,s] of [[0,0,.48],[-.634,-.173,.29]]){
      relief.tube(samples(26,t=>{
        const b=pi*(.495+3.37*t),d=s*(1-.91*t)
        return [A+k*(u+d*Math.cos(b)),v+d*Math.sin(b),.171]
      }),.059,{scale:t=>1-.57*t,steps:5})
    }
    relief.tube([[A+.41*k,-.3,.11],[A+.244*k,.326,.174],[A-.112*k,.411,.174],
      [A-.552*k,.19,.145],[A-.88*k,.34,.112]],.061,{steps:5})
  }
}

function pedestal(f,{x,z}){
  f.obstacle(x,z,1.55,1.55)
  f.box(x,(terrace+2.267)/2,z,1.55,2.267-terrace,1.55,'#d6c7ab')
  const g=placed(f,x,z,0,0)
  const steps=[[2.267,.775],[2.313,.755],[2.369,.669],[2.431,.591],[2.964,.591],
    [2.987,.627],[3.012,.627],[3.061,.704],[3.088,.718],[3.088,.752],[base,.752]]
  for(let j=1;j<steps.length;j++)
    loft(g,stone,steps.slice(j-1,j+1).map(([y,r])=>square(y,r)),{smooth:false})
  patch(g)(stone,[square(base,.752).slice(0,2),square(base,.752).slice(2).reverse()])
}

export function portico(f){
  const span=14.1,depth=6.15
  const model=building(placed(f,0,depth,0,0),{id:'ashmolean/portico',width:span,depth,
    base:terrace,eaves,ridge:17.13,wall:material('ashlar',portland),
    period:'1898',source:'POX0109909 (1880). NHLE 1047111. Cockerell’s Bassae Ionic, Loth fig. 8.',
    inferred:'Drum beds, entasis, back of the pediment and lead joints.'})
  const g=model.elevation('front',f,{width:span,top:19.48})
  f.footprint(0,depth/2,span,depth)
  const places=sides.flatMap(k=>[{x:k*outer,z:front},{x:k*inner,z:front},{x:k*outer,z:1.18}])
  for(const p of places)pedestal(g,p)
  bassae(g,places,{base,bearing,radius:.526})
  g.part('capital',{kind:'capital',x:-outer,y:bearing-.275,z:front,width:1.36,height:.77,depth:1.36})
  g.part('foot',{kind:'pedestal',x:-outer,y:2.62,z:front,width:1.55,height:2.4,depth:1.55})
  g.part('ceiling',{kind:'coffers',x:0,y:12.84,z:front/2,width:11.76,height:.4,depth:front})
  g.part('pediment',{kind:'pediment',x:0,y:16.15,z:5.77,width:span,height:6.69,depth:1.56})
  g.part('apollo',{kind:'sculpture',x:0,y:18.29,z:5.549,width:1.24,height:2.23,depth:1.45})
  g.part('genii',{kind:'sculpture',x:0,y:15.57,z:5.723,width:4.26,height:2.21,depth:.49})
  g.part('plait',{kind:'frieze',x:-5.45,y:13.7,z:5.62,width:2.47,height:1.72,depth:.79})
  const order=retain(g,'entablature',380)
  soffit(order)
  entablature(order)
  roof(g)
  pedimentSculpture(g)
}

// The photograph from the foot of the steps shows a rose in each of
// twelve sunk panels. Each field has its own margin between the beams.
function soffit(g){
  const axes=[-outer,-inner,inner,outer]
  const margin=.395,from=.675,to=front-.57,d=to-from
  const flowers=[]
  for(const [i,x] of axes.entries()){
    const b=i===0||i===3?.57:margin
    g.box(x,bearing+.17,to/2,b*2,.34,to,portland)
    if(!i)continue
    const a=axes[i-1]+(i===1?.57:margin),w=x-b-a
    const c=a+w/2,h=bearing+.127
    coffers(placed(g,c,from,0,0),{width:w,depth:d,columns:2,rows:2,y:h,colour:lip})
    for(const k of sides)for(const j of sides)
      flowers.push({x:c+k*w/4,y:h+.065*Math.min(w,d),z:from+d*(.5+j/4)})
    for(const k of sides)g.box(c+k*(w/2-.036),h-.045,(to+from)/2,.105,.096,d,lip)
  }
  g.box(0,bearing+.15,from/2,2*(outer-.57),.30,from,portland)
  repeatRelief(g,flowers,f=>{
    const rose=carving(f,{ceiling:true,colour:portland})
    rose.oval(0,0,.028,.075,.072,.072)
    for(let j=0;j<12;j++){
      const turn=rose.child(0,0,0,1,j*pi/6)
      turn.skin([[.037,.017,.027],[.167,.032,.054],[.264,.062,.042],[.317,.018,.014]].map(
        ([y,w,d])=>[[-w,y,0],[0,y,d],[w,y,0]]))
    }
  })
  // The interlaced strand is inset in the undersurface of the lintel.
  const braid=[]
  for(let i=1;i<4;i++){
    const a=axes[i-1]+.586,w=axes[i]-axes[i-1]-1.172
    const n=Math.floor(w/.18)
    for(let j=0;j<n;j++)braid.push({x:a+w*(j+.5)/n,y:bearing,z:front})
  }
  repeatRelief(g,braid,f=>{
    const relief=carving(f,{ceiling:true,colour:'#cbb899'})
    for(const k of sides)
      relief.tube(samples(8,t=>[.109*(t-.5)*2,.077*k*Math.cos(pi*t),.015+.008*k*Math.sin(pi*t)]),
        .019,{steps:4})
  })
}

function entablature(g){
  const back=outer+.57,z=front+.57
  g.box(0,bearing+.24,front,2*back,.48,1.14,portland)
  g.box(0,bearing+.429,(front-.57)/2,2*back,.102,front-.57,portland)
  const path=[[-back,bearing,.235],[-back,bearing,z],[back,bearing,z],[back,bearing,.235]]
  course(g,stone,path,[[0,.007],[.018,.007],[.018,.244],[.044,.251],[.044,.482],
    [.071,.49],[.087,.525],[.069,.558],[.116,.681],[.145,.69],[.145,.738],[.069,.77],
    [.069,1.31],[.168,1.338],[.182,1.388],[.241,1.401],[.241,1.602],[.501,1.682],
    [.501,1.747],[.543,1.773],[.567,1.801],[.567,1.893],[.6,1.899],[.6,1.92],[0,1.92]],
    {range:1600})
  // Backing above the coffers, stopped inside the returning architrave.
  g.box(0,13.86,(z+.285)/2,2*back,1.44,z-.285,portland)
  const egg=[]
  function band(f,width,n,boss){
    plait(f,{x:0,y:13.7,z:.069,width,height:.54,boss})
    for(let j=0;j<n;j++)f.box(width*((j+.5)/n-.5),14.165,.344,.104,.195,.229,lip)
    const count=Math.round(width/.128)
    for(let j=0;j<count;j++){
      const x=width*((j+.5)/count-.5),[a,b]=f.point(x,.092)
      egg.push({x:a,z:b,y:13.272,yaw:f.yaw-g.yaw})
    }
  }
  band(placed(g,0,z,0,0),back*2,83,true)
  for(const k of sides)band(placed(g,k*back,(z+.415)/2,k*pi/2,0),z-.415,33,false)
  repeatRelief(g,egg,f=>{
    const r=carving(f,{colour:lip})
    r.skin([[-.06,.008,.016],[-.022,.029,.037],[.022,.033,.041],[.062,.026,.024]]
      .map(([y,w,d])=>[[-w,y,0],[0,y,d],[w,y,0]]))
    r.tube([[.046,.066,0],[.041,-.026,.014],[.018,-.057,.018],[0,-.065,.024],
      [-.018,-.057,.018],[-.041,-.026,.014],[-.046,.066,0]],.009,{steps:4})
  })
}

// The two diagonal valleys meet the gallery ridge. The front of the
// ridge lifts slightly to the apex. Return the same lead into both valleys.
function roof(f){
  const a=7.05,z=5.56,crest=[0,17.13,z],rear=[0,16.8,-4.2]
  const faces=[]
  for(const k of sides){
    const foot=[k*a,eaves,0]
    faces.push(...roofField([foot,[a*k,eaves,z],crest,rear]))
    sweep(f,new Color('#848380'),[foot,rear],[[-.096,.061],[-.048,.027],[0,.022],[.055,.035],[.094,.061]])
  }
  roofPlanes(f,{faces,colour:'#64666a',thickness:.088})
  const rake=[[-a,eaves,z],crest,[a,eaves,z]]
  sweep(f,stone,rake,[[0,0],[0,.57],[.036,.59],[.128,.59],[.161,.547],
    [.188,.531],[.188,.564],[.232,.564],[.253,.516],[.336,.467],[.336,.42],
    [.377,.397],[.377,-.055],[.102,-.055]],{up:[0,0,1],closed:true,caps:true})
  const field=carving(f,{x:0,y:eaves,z,colour:'#cdbea2',range:1600})
  field.slab([[-6.92,0],[6.92,0],[0,2.51]],-.184,.192)
}
