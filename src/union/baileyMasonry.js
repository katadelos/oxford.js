import {holiday} from './baileyGlass.js'
import {placed,retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {masonryFaces} from '../architecture/mitredRange.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {archPath,section} from '../architecture/profiles.js'
import {course} from '../architecture/geometry/moulding.js'
import {samples} from '../architecture/geometry/surfaces.js'
import {cuspedHead} from '../architecture/gothic/tracery.js'
import {diamondQuarries} from '../architecture/craft/leaded.js'
import {clearPane} from '../architecture/plateGlass.js'
import {hinge,ironBar} from '../architecture/craft/wrought.js'

export const bath=material('ashlar','#d4c2a1'),stone=material('weatheredAshlar','#baa887')
export const cream=material('ashlar','#e4ceaa'),inside=material('render','#e6d8bc')
export const slate=material('slate','#51535c'),lead=material('lead','#656360')
export const oak=material('wood','#744327'),dark=material('wood','#482c20')
const irons=material('iron','#413f3b')
const D=[-1,1],pi=Math.PI

export function roll(f,path,sectionPoints,col=bath){
  const draw=mouldings(f,1100)
  section(path,sectionPoints,(...p)=>draw(col,...p))
}

export function string(f,y,from=-f.w/2,to=f.w/2){
  course(f,stone,[[from,y,0],[to,y,0]],[[-.019,-.158],[.134,-.158],[.159,-.136],[.183,-.117],
    [.184,-.071],[.169,-.042],[.131,-.04],[.047,.011],[-.019,.011]])
}

// Both faces follow the same cut. Gable openings can cross the plate
// without meeting a separate triangular slab. Footings stop at passages.
export function wall(model,id,f,w,eaves,rise=0,base=-.92,depth=.473,outline){
  const g=model.elevation(id,f,{width:w,base,top:eaves+rise,wall:bath})
  const r=w/2,outer=outline??[[-r,base],[-r,eaves],...(rise?[[0,eaves+rise]]:[]),[r,eaves],[r,base]]
  const holes=[],breaks=[]
  g.bed=depth
  g.cutArch=(name,x,sill,width,height,rise,lights,round=false)=>{
    const a=width/2
    const path=[[-a,0],...archPath(0,height-rise,a,rise,!round,19),[a,0]]
    holes.push(path.map(([u,y])=>[x+u,y+sill]))
    if(lights)g.opening({id:name,x,y:sill+height/2,width,height,rise,kind:'tracery',lights,bars:0},()=>{})
    else{
      g.part(name,{x,bottom:sill,width,top:height+sill,kind:'passage'})
      breaks.push([x-a,x+a])
    }
    return [placed(g,x,0,0,sill),path]
  }
  g.cutSlit=(x,y,width,height)=>{
    const path=D.flatMap(k=>[[x+k*width/2,y+k*height/2],[x-k*width/2,y+k*height/2]])
    holes.push(path)
    const trace=stoneTrace(mouldings(g,720))
    trace.bevel(stone,path,0,insetContour(path,.023),-.15)
    trace.plane(dark,-.151,path)
  }
  g.close=()=>{
    const outerFill=masonryFaces(g,bath),innerFill=masonryFaces(g,inside)
    stoneTrace((_,...p)=>outerFill(...p)).plane(bath,0,outer,holes)
    stoneTrace((_,a,b,c)=>innerFill(a,c,b)).plane(inside,-depth,outer,holes)
    for(let i=0;i<outer.length;i++){
      const p=outer[i],q=outer[(i+1)%outer.length]
      outerFill([...p,0],[...q,0],[...q,-depth],[...p,-depth])
    }
    if(base>=.17)return
    let start=-r
    for(const [l,h] of [...breaks.sort((a,b)=>a[0]-b[0]),[r,r]]){
      if(l>start){
        g.block((l+start)/2,-depth/2,l-start,depth)
        string(g,.491,start,l)
      }
      start=h
    }
  }
  return g
}

// June 2022, 150.51 237.53 and 157.11 256.96. Five lights under an
// intersecting head, not a wheel. Strike the two-centred curves from
// every mullion. Each half-light of horizontal travel closes another
// row of lozenges. The heads below the first crossings are cusped.
function network(r,spring,rise,n){
  const pitch=2*r/n,rho=(r*r+rise*rise)/(2*r)
  const height=u=>spring+Math.sqrt(u*(2*rho-u))
  const holes=[]
  for(let j=0;j<n;j++){
    const x=pitch*(j+.5-n/2),a=(pitch-.106)/2
    const y=height(a)
    const teeth=cuspedHead(x,spring-.046,a,.696,3)
    const tip=teeth.at((teeth.length-1)/2)
    holes.push([[x-a,.091],...teeth,[x+a,.091]])
    const half=k=>samples(9,t=>{
      const h=t*.931+.069
      return [x+k*a*(1-h),height(a*h)]
    })
    if(y>tip[1]+.276){
      const l=half(-1),u=half(1)
      // Short cusped shoulders spring toward the first pointed eye.
      holes.push([...l.slice(3),...u.slice(3,-1).reverse(),
        [x+a*.377,spring+.689],[x,spring+.839],[x-a*.377,spring+.661]])
    }
  }
  for(let row=1;row<n;row++){
    const d=pitch*.5*row
    for(let j=0;j<n-row;j++){
      const x=pitch*(j+.5-(n-row)/2)
      const a=pitch*.5-.073
      const corners=[[0,-a],[a,0],[0,a],[-a,0]]
      const field=corners.flatMap(([u,v],i)=>{
        const [U,V]=corners[(i+1)%4]
        return samples(6,t=>[x+u+(U-u)*t,height(d+v+(V-v)*t)],true)
      })
      holes.push(field)
    }
  }
  return holes
}

export function light(f,id,x,sill,w,h,rise,n){
  const [p,path]=f.cutArch(id,x,sill,w,h,rise,n)
  const draw=mouldings(p,1100),trace=stoneTrace(draw)
  const r=w/2-.112,spring=h-rise
  const inner=[[-r,.011],...archPath(0,spring,r,rise-.112,true,19),[r,.011]]
  const fields=network(r,spring,rise-.112,n)
  if(id==='east-window')holiday(p,2*r,spring)
  trace.bevel(cream,path,0,inner,-.112)
  trace.bevel(bath,inner,-.303,path,-f.bed)
  const order=placed(p,0,-f.bed,pi,0)
  roll(order,path,[[.003,-.049],[.003,.019],[.039,.064],[.081,.068],[.131,.043],[.153,.005],[.153,-.032]],stone)
  const stones=Math.round(spring/.289)
  for(let i=0;i<stones;i++)for(const k of D){
    const width=i%2?.183:.302
    order.box(k*(w/2+width/2),spring*(i+.5)/stones,.002,width,spring/stones-.004,.011,bath)
  }
  for(const z of [-.112,-.303])trace.plane(bath,z,inner,fields)
  const q=retain(p,'bailey-saddle-bars')
  for(const [j,hole] of fields.entries()){
    // Reduce the bevel around the little pointed eyes. A constant
    // width inset would pinch out the bottom of the smaller ones.
    const eye=j<n*2&&hole[0][1]>.12
    const [cx,cy]=hole.reduce(([a,b],[x,y])=>[a+x/hole.length,b+y/hole.length],[0,0])
    const throat=eye?hole.map(([x,y])=>[cx+.878*(x-cx),cy+.878*(y-cy)]):insetContour(hole,.02)
    trace.bevel(cream,hole,-.112,throat,-.166)
    trace.bevel(stone,throat,-.166,throat,-.26)
    trace.bevel(cream,throat,-.26,hole,-.303)
    diamondQuarries(p,throat,{z:-.192,pitch:.219,gauge:.011,range:185})
    if(hole[0][1]>.12)continue
    const a=hole[0][0],b=hole.at(-1)[0]
    for(let y=.667;y<spring-.11;y+=.648)q.box((a+b)/2,y,-.219,b-a,.027,.042,irons)
  }
  clearPane(placed(p,0,-.081,0,0),0,h/2,w,h)
  roll(p,path,[[0,0],[.011,.022],[.03,.028],[.057,.005],[.079,0]],cream)
  const hood=archPath(0,spring,w/2+.127,rise+.127,true,19)
  roll(p,hood,[[-.036,-.033],[-.036,.087],[-.019,.117],[.029,.138],[.083,.138],[.113,.095],[.119,-.021]],stone)
  for(const k of D){
    q.box(k*(w/2+.161),spring-.087,.043,.212,.185,.226,stone)
    q.ball(k*(w/2+.161),spring-.105,.163,.088,.092,.085,bath)
  }
  string(p,.018,-w/2-.136,w/2+.136)
  p.box(0,-.107,-.309,w+.178,.193,.554,cream)
}

export function portal(f,x,width,doors){
  const r=width/2,h=doors?3.685:4.087,rise=doors?1.422:1.681
  const [p,path]=f.cutArch(doors?'church-door':'outer-arch',x,.079,width,h,rise,0)
  const draw=mouldings(p,720)
  stoneTrace(draw).bevel(bath,path,0,path,-f.bed)
  roll(p,path,[[-.063,-.319],[-.063,-.081],[-.041,-.042],[.014,-.012],[.026,.075],[.053,.107],[.097,.116],
    [.134,.071],[.137,.021],[.202,.021],[.242,.064],[.278,.157],[.339,.183],[.38,.147],[.389,-.025]],cream)
  const q=retain(p,'porch')
  for(const k of D){
    q.box(k*(r+.187),.279,.016,.406,.751,.487,stone)
    for(const y of [h-rise,.608])q.box(k*(r+.197),y,.031,.416,.115,.417,bath)
  }
  if(!doors)return
  // Two open plank leaves. Their curved heads follow the opening
  // around each pintle. The strap hinges continue across the boards.
  for(const k of D){
    const leaf=retain(placed(p,k*(r-.083),-.273,pi/2,0),'south-leaf')
    const front=placed(leaf,0,-.065,pi,0)
    const n=7
    for(let j=0;j<n;j++){
      const a=.015+j*(r-.068)/n,b=a+(r-.075)/n-.004
      const top=t=>h-rise+.91*rise*Math.sqrt(1-((r-.058-t)/r)**2)
      const board=[[a,.028],[a,top(a)],[b,top(b)],[b,.028]]
      const trace=stoneTrace(mouldings(leaf,640))
      for(const d of D)trace.plane(j%3?oak:dark,d*.057,board)
      trace.bevel(dark,board,-.057,board,.057)
    }
    for(const y of [.377,1.917]){
      hinge(placed(leaf,0,.076,0,0),{length:r-.186,y})
      ironBar(front,[[.009,y,0],[.143-r,y,0]],{width:.089,depth:.034})
    }
    leaf.box(r/2,1.105,.051,r-.073,.107,.078,oak)
    leaf.ball(r-.219,1.107,.143,.076,.076,.067,irons)
  }
}
