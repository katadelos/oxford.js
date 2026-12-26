import {Color} from 'three'
import {face} from '../architecture/range.js'
import {leadRoof} from '../architecture/roofs/leadRoof.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {roofPlanes,roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {belfry,dome,finial} from '../architecture/roofs/crowns.js'
import {downpipe,gutter} from '../architecture/roofs/rainwater.js'
import {mouldings} from '../architecture/nearby.js'
import {archPath,section} from '../architecture/profiles.js'
import {gableFace} from '../architecture/gable.js'
import {material} from '../architecture/materials.js'
import {loft} from '../architecture/geometry/surfaces.js'

const ash=new Color('#c6af88'),pale=new Color('#e4d2aa'),lead=new Color('#686967')
const slate='#52575d',iron='#454445',wall=material('ashlar','#c6af88')
const sides=[-1,1],pi=Math.PI
const coping=[[-.084,-.151],[-.084,.047],[-.053,.092],[-.016,.093],[.012,.164],[.089,.164],[.139,.048],[.139,-.151]]
export function verge(f,w,y,h){
  const draw=mouldings(f,950)
  section([[-w/2,y],[0,y+h],[w/2,y]],coping,(...p)=>draw(pale,...p))
}

// Follow each exposed plane after the valleys have been cut. The lower
// edge of each slate course projects just beyond the course below it.
function cover(f,wings,openings,faces=[]){
  const {panels}=roofPlanes(f,{wings,faces,openings,colour:slate,thickness:.064})
  const draw=mouldings(f,175),edge=new Color('#42474b')
  for(const panel of panels){
    const levels=panel.map(p=>p[1]),top=Math.max(...levels)
    for(let y=Math.ceil(Math.min(...levels)/.232)*.232;y<top;y+=.232){
      const ends=[]
      for(const [i,[x,b,z]] of panel.entries()){
        const [u,t,v]=panel.at(i-1)
        if((b>y)===(t>y))continue
        const k=(y-b)/(t-b)
        ends.push([x+k*(u-x),y+.006,z+k*(v-z)])
      }
      if(ends.length!==2)continue
      const [a,b]=ends
      draw(edge,a,b,[b[0],y+.021,b[2]],[a[0],y+.021,a[2]])
    }
  }
}

// Waterhouse, 1g and POX0150583. A breast is broad across the pitch
// and narrow along the ridge. Keep the flue mouths over their own pots.
function breast(f,x,z,top,yaw){
  const g=face(f,x,z,yaw)
  const cut=roofStack(f,{x,z,yaw,base:top-6,shoulder:top-3.21,sill:top-1.11,top,width:2.11,depth:.94,colour:ash})
  for(const i of [-1,0,1])g.flue(i*2.11/3,top+.94,0)
  return cut
}

export function collegeRoof(f,{width,depth,y,rise,ends,wall,cross,crest=false}){
  const pitch=2*rise/depth,openings=[],faces=[]
  const root={width,depth,y,rise}
  for(const k of sides){
    if(!ends||ends===1&&k===(cross?1:-1))f.gable(k*(width/2-.09),y,0,.18,rise,depth,wall)
    gutter(f,{path:[[-k*width/2,y-.031,k*depth/2],[k*width/2,y-.031,k*depth/2]]})
    f.box(0,y-.125,k*depth/2,width,.135,.223,lead)
  }
  if(crest){
    const n=Math.floor(width/.474),draw=mouldings(f,410)
    f.box(0,y+rise+.092,0,width,.107,.167,lead)
    for(let i=0;i<n;i++){
      const x=(i+.5)*width/n-width/2
      draw(lead,[x-.07,y+rise+.138,0],[x,y+rise+.342,0],[x+.07,y+rise+.138,0])
    }
  }
  function stack(x,z,top){
    const mask=breast(f,x,z,top,pi/2)
    openings.push({...mask,upstand:.175})
  }
  function side(b,k){
    // Positive X on the opposite elevation runs back towards the gate.
    b.roofLight=(id,x,w,h,n,lights,raise=0)=>{
      const a=w/2,lift=.94+raise,base=y+raise-(y<9?.88:1.373),top=y+lift
      const front=face(b,x,.282)
      const g=b.elevation(id,front,{width:w,base,top:top+h,wall})
      gableFace(g,{width:w,base,eaves:top,rise:h,wall})
      lights(g,'casement',0,base+.213,Math.min(w-.575,n*.836),top-base-.421,n,{hood:false,rise:.17})
      verge(g,w,top,h)
      finial(face(g,0,.047),{y:top+h+.098,radius:.108,height:.556})
      const eye=top+h*.434
      g.cyl(0,eye,.098,.163,.163,.204,pale,12,0,pi/2)
      g.cyl(0,eye,.215,.092,.092,.035,iron,12,0,pi/2)
      const point=(u,v,d)=>[k*(x+u),v,k*(depth/2-d)]
      const run=lift/pitch,end=(lift+h)/pitch
      const draw=mouldings(f,1250)
      for(const u of [-a,a]){
        draw(ash,point(u,base,-.282),point(u,top,-.282),point(u,top,run),point(u,y,0))
        draw(ash,point(u,base,-.282),point(u,y,0),point(u,base,0))
        faces.push([point(u,top,-.26),point(u,top,run),point(0,top+h,end),point(0,top+h,-.26)])
      }
    }
    return b
  }
  return {side,stack,finish:()=>cover(f,[root],openings,faces)}
}

export function pipe(f,x,y){
  downpipe(f,{path:[[x,y-.36,.206],[x,y-.7,.206],[x,y-.91,.251],[x,.39,.251],[x,.18,.394]]})
}

// The photograph shows daylight between the posts at the west corner.
// The base of the conical cap flares out over their common head.
export function lantern(f,y,r,h,{open=false,stone=ash}={}){
  const spring=y+(open?1.68:0)
  if(open)belfry(f,{y,radius:r,height:1.68,louvres:0,colour:stone})
  const ring=(v,d)=>Array.from({length:8},(_,i)=>{
    const a=(i+.5)*pi/4
    return [Math.sin(a)*d*r,spring+v,Math.cos(a)*d*r]
  })
  loft(f,pale,[ring(-.13,.971),ring(-.056,1.084),ring(.069,1.084),ring(.132,1.014)],{smooth:false,caps:true})
  dome(f,{y:spring+.125,radius:r*1.09,rise:h,style:'cone',sides:8,faceted:true,seams:8,colour:new Color(slate)})
  finial(f,{y:spring+h+.082,height:.711,radius:.118,colour:lead})
}

// The skyline in Victorian Web 1g is a level coping above an open
// arcade. Stop the holes short of the corner pier on all four faces.
export function gateRoof(f,y){
  const support=roofFootprint({width:6.54,depth:10.8})
  function parapet(g,{length:w,depth:d}){
    const n=w<7?11:17,pitch=(w-.39)/n
    const rim=[[-w/2,y],[-w/2,y+1.12],[w/2,y+1.12],[w/2,y]]
    const holes=Array.from({length:n},(_,i)=>{
      const x=pitch*(i-(n-1)/2),r=.287*pitch
      return [[x-r,y+.171],...archPath(x,y+.72,r,.218,true,6),[x+r,y+.171]]
    })
    const trace=stoneTrace(mouldings(g,1100))
    trace.plane(ash,0,rim,holes)
    const rear=holes.map(path=>insetContour(path,.026))
    trace.plane(ash,-d,rim,rear)
    for(const [i,path] of holes.entries()){
      trace.bevel(pale,path,0,rear[i],-.067)
      trace.bevel(ash,rear[i],-.067,rear[i],-d)
    }
    g.box(0,y+1.158,-.116,w+.19,.142,.519,pale)
    g.box(0,y+1.293,-.116,w+.31,.141,.632,pale)
  }
  leadRoof(f,{support,y,edges:support.map(()=>({depth:.32,gutter:.18,parapet})),rolls:{across:0}})
}
