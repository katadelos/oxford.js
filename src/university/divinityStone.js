import {mobile} from '../core/device.js'
import {Color} from 'three'
import {face,sides,pi} from '../architecture/range.js'
import {glass as glaze} from './divinityLights.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {course} from '../architecture/geometry/moulding.js'
import {sweep,samples} from '../architecture/geometry/surfaces.js'
import {ash,honey,pale,shade} from './schoolsFabric.js'

export const limestone=new Color(honey),arris=new Color(pale),bed=new Color(ash),hollow=new Color(shade)
const lead=new Color('#393635')
export function string(f,l,r,y,z=0){
  course(f,limestone,[[l,y,z],[r,y,z]],[[-.025,-.092],[.07,-.092],[.084,-.053],[.16,-.035],
    [.184,-.043],[.184,.014],[.032,.097],[-.025,.097]],{range:185})
}

export function order(f,line,z,w,d,col=arris,range=185){
  const r=w*.5
  const section=mobile?[[-r,-d*.6],[-r*.61,d],[r*.61,d],[r,-d*.6]]:
    [[-r,0],[-r*.48,d],[r*.48,d],[r,0],[r,-d*.6],[-r,-d*.6]]
  sweep(f,col,line.map(([x,y])=>[x,y,z]),section,
    {up:[0,0,1],closed:true,range})
}

export function head(r,y,rise,point=.32,x=0,n=20){
  return samples(n,t=>{
    const u=-Math.cos(pi*t)
    return [x+r*u,y+rise*Math.sin(t*pi)*(1-point*Math.abs(u))]
  })
}

// The spandrels and soffit follow the innermost order. Below spring
// the ends of the adjoining ashlar form the reveals.
export function through(f,path,top,d){
  const q=mouldings(f,640)
  for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1],[u,v]=path[i]
    for(const z of [0,-d])q(bed,[x,y,z],[u,v,z],[u,top,z],[x,top,z])
    q(limestone,[x,y,0],[u,v,0],[u,v,-d],[x,y,-d])
  }
}

export function cusps(x,y,w,h,five){
  const half=five?[[-1,0],[-.94,.23],[-.77,.41],[-.56,.43],[-.68,.54],[-.59,.72],
    [-.4,.78],[-.25,.74],[-.24,.88],[0,1]]:
    [[-1,0],[-.91,.32],[-.65,.51],[-.38,.49],[-.49,.62],[-.34,.81],[0,1]]
  // Keep each cusp and the extrema of the lobes on the shorter section.
  const edge=mobile?half.filter((_,i)=>five?![1,5,8].includes(i):i!==1&&i!==5):half
  return [...edge,...edge.slice(0,-1).reverse().map(([u,v])=>[-u,v])].map(([u,v])=>[x+u*w/2,y+v*h])
}

export function arcade(f,x,y,z,w,h,n,short=false){
  const step=w/n,cap=Math.min(.72*h,step*.8),top=y+h
  const q=mouldings(f,90),trace=stoneTrace(q)
  for(let i=0;i<n;i++){
    const l=x-w/2+i*step,r=l+step,u=(l+r)/2
    const under=cusps(u,top-cap,step-.053,cap-.036,false)
    const outline=[...under,[r,top-cap],[r,top],[l,top],[l,top-cap]]
    trace.plane(limestone,z+.062,outline)
    for(let j=1;j<under.length;j++){
      const a=under[j-1],b=under[j]
      q(bed,[...a,z+.062],[...b,z+.062],[...b,z-.014],[...a,z-.014])
    }
    if(!short)for(const a of i?[r]:[l,r]){
      const height=h-cap+.006
      f.box(a,y+height/2,z+.025,.054,height,.082,honey)
    }
    if(short)f.cyl(l,top-cap-.021,z+.019,.057,.024,.086,honey,6)
  }
}

export function foil(x,y,w,h,n=4){
  return samples(n*6,t=>{
    const a=2*pi*t,r=.91+.09*Math.cos(n*a)
    return [x+w*r*Math.cos(a)/2,y+h*r*Math.sin(a)/2]
  },true)
}

export function panel(f,outline,holes,z,d,col=limestone,embedded=false){
  const trace=stoneTrace(mouldings(f,185))
  trace.plane(col,z,outline,holes)
  trace.plane(col,z-d,outline,holes)
  if(!embedded)trace.bevel(bed,outline,z,outline,z-d)
  for(const hole of holes){
    const inner=insetContour(hole,.022)
    trace.bevel(arris,hole,z,inner,z-.032)
    trace.bevel(bed,inner,z-.032,inner,z-d+.032)
    trace.bevel(limestone,inner,z-.032,hole,z-d)
  }
}

function leadwork(f,r,sill,line,n,z){
  const q=mouldings(f,90),dx=r*2/n
  function at(x){
    const i=line.findIndex(([u])=>u>=x)
    if(i<1)return line[0][1]
    const [l,y]=line[i-1],[u,v]=line[i]
    return y+(v-y)*(x-l)/(u-l)
  }
  const high=line[line.length>>1][1]
  glaze(f,[[[-r,sill],...line,[r,sill]]],z)
  z+=.011
  for(let i=0;i<n;i++){
    const x=-r+(i+.5)*dx
    const a=x-.011,b=x+.011
    q(lead,[a,sill,z],[a,at(a),z],[b,at(b),z],[b,sill,z])
  }
  for(let y=sill+.36;y<high-.05;y+=.36){
    const i=line.findIndex(p=>p[1]>y)
    const x=i?line[i-1][0]+(line[i][0]-line[i-1][0])*(y-line[i-1][1])/(line[i][1]-line[i-1][1]):-r
    q(lead,[x,y-.014,z],[-x,y-.014,z],[-x,y+.014,z],[x,y+.014,z])
  }
}

// Clark (1906), pp. 41–42 locates the three narrative pieces below
// Elizabeth’s arms. RCHME inventories the later arrangement. Figures,
// exact stations and colours here are abbreviated interpretations.
function painted(f,place,step,sill,z){
  const tr=stoneTrace(mouldings(f,90))
  const gold=new Color('#d59d40'),blue=new Color('#334774'),ruby=new Color('#9c3439')
  const silver=new Color('#eadbb2'),green=new Color('#445c4d')
  function paint(x,y,c,path,d=0){
    const points=path.map(([u,v])=>[x+u,y+v])
    if(!d)tr.plane(c,z,points)
    else for(const k of sides)tr.plane(c,z+k*.009*d,points)
  }
  function roundel(x,y,c){
    paint(x,y,lead,foil(0,0,.381,.381,8))
    paint(x,y,gold,foil(0,0,.345,.345,8),1)
    paint(x,y,c,foil(0,0,.29,.29,6),2)
  }
  function figure(x,y,c,halo){
    if(halo)paint(x,y+.095,gold,foil(0,0,.107,.107,6),3)
    paint(x,y,c,[[-.068,-.116],[-.043,.028],[-.018,.062],[.04,.048],[.06,-.116]],4)
    paint(x,y+.085,silver,foil(0,0,.065,.073,5),5)
  }
  const y=sill+1.62
  if(place==='east'){
    const h=sill+3.76
    const shield=[[-.287,.268],[.287,.268],[.26,-.06],[.178,-.206],[0,-.317],[-.178,-.206],[-.26,-.06]]
    paint(0,h,lead,shield)
    paint(0,h,gold,insetContour(shield,.026),1)
    paint(0,h,blue,insetContour(shield,.054),2)
    for(const k of sides){
      paint(0,h,ruby,[[0,0],[.222*k,0],[.195*k,.132*k],[.126*k,.202*k],[0,.204*k]],3)
      for(let i=0;i<3;i++){
        const x=k*(.116-i*.016)
        paint(x,h+k*(.047+i*.058),gold,[[-.066,0],[-.053,.026],[.06,.019],[.054,-.007]],4)
        paint(-k*(i===2?.101:i?.168:.055),h+k*(i===2?.053:.158),gold,foil(0,0,.067,.084,3),3)
      }
    }
    paint(0,h+.304,gold,[[-.179,0],[-.21,.142],[-.09,.051],[0,.177],[.09,.051],[.21,.142],[.179,0]])
    for(const k of [-1,0,1]){
      const x=k*step,b=sill+1.26
      const frame=[[-.242,-.326],[-.242,.326],[.242,.326],[.242,-.326]]
      paint(x,b,lead,frame)
      paint(x,b,gold,insetContour(frame,.023),1)
      paint(x,b,blue,insetContour(frame,.046),2)
      figure(x-.099,b+.044,ruby,k===1)
      figure(x+.095,b-(k===0?.117:.024),silver,false)
      if(k===1)paint(x+.156,b,gold,[[-.01,-.212],[.004,-.212],[.004,.111],[.045,.161],[.017,.21],[-.038,.187],[-.008,.165]])
      if(k===-1){
        paint(x,b+.186,ruby,foil(0,0,.167,.167,5),4)
        paint(x,b+.186,silver,foil(0,0,.096,.096,5),5)
      }
    }
  }else if(place==='artsNorth'){
    roundel(step*.5,y,ruby)
    figure(step*.5,y,green,false)
  }else{
    for(let i=0;i<4;i++){
      const x=(i-1.5)*step
      roundel(x,y,i%2?green:blue)
      if(place==='seldenWest')figure(x,y,i%2?silver:ruby,i===0)
      else{
        paint(x,y,ruby,foil(0,0,.231,.231,i===2?5:4),3)
        paint(x,y,silver,foil(0,0,.143,.143,i===2?5:4),4)
      }
    }
  }
}

// Three lights under each sub-arch, a seventh climbing between them.
function seven(f,r,sill,top,z){
  const step=2*r/7,y=top-2.77
  for(const k of sides){
    const x=k*step*2
    order(f,head(1.5*step,y,2.28,.43,x),z,.11,.117)
    order(f,[[x-1.37*step,y+1.52],[x+1.37*step,y+1.52]],z,.08,.085)
    panel(f,foil(x,y+1.886,.699,.68),[foil(x,y+1.886,.541,.527)],z+.074,.15)
  }
  for(let i=-3;i<=3;i++){
    const x=i*step,h=y+(i?0:.41)
    order(f,cusps(x,h,step-.052,.66,true),z,.079,.091)
    const a=h+.66,b=i?y+1.52:top-.64
    for(const k of sides){
      const u=x+step*k*.47
      order(f,[[x,a],[x+.14*k,a+.136],[x+.214*k,a+.34],[x+.25*k,b]],z,.07,.073)
      order(f,[[x+.25*k,b-.26],[(x+u)/2,b-.14],[u,b-.23]],z,.05,.067)
    }
    if(i!==3)order(f,[[x+step/2,sill],[x+step/2,i===-1||i===0?top-.155:y+1.52]],z,.119,.134)
  }
  panel(f,foil(0,top-.399,.831,.64),[foil(0,top-.399,.666,.48)],z+.07,.14)
  painted(f,'east',step,sill,z)
}

// Project the vertical tracery into the falling label. The short
// outermost openings die out first. Both faces use the same piercings.
function tracery(f,path,n,r,sill,bar,z,rise,point){
  const dx=2*r/n,y=path[0][1],holes=[]
  for(let i=0;i<n;i++){
    const u=(i+.5)*dx-r,a=dx*.5-.049
    const crown=y+(n===2?.249:(i===0||i===3)?.185:.366)
    const start=crown-dx*.495
    holes.push([[u-a,sill+.025],...cusps(u,start,2*a,crown-start,true),[u+a,sill+.025]])
    if(n===4)for(const k of sides){
      const v=u+k*dx*.233,l=dx*(Math.abs(v)>r*.8?.149:.198)
      const high=x=>y+rise*Math.sqrt(1-(x/r)**2)*(1-point*Math.abs(x/r))-.086
      const low=crown+.049
      const top=high(Math.abs(v)+l),h=Math.min(.194,(top-low)*.32)
      if(h<.066)continue
      const arch=cusps(v,top-h,l*2,h,false).map(([x,b])=>[x,b+(high(x)-top)*.78])
      const tail=cusps(v,0,l*2,h,false).map(([x,b])=>[x,low+h-b])
      holes.push([...arch,...tail.reverse()])
    }
    if(bar)order(f,cusps(u,bar-.217,dx-.034,.2,false),z,.069,.085)
  }
  panel(f,[[-r,sill],...path,[r,sill]],holes,z+.104,.208,limestone,true)
  if(bar)order(f,[[-r,bar],[r,bar]],z,.14,.124,limestone)
}

export function light(f,{w,sill,top,base=7.66,ceiling,d,n,rise,point=.24,bar=0,open=false,glass},placements){
  const r=w/2,y=top-rise,z=-d*.48,steps=mobile&&n===2?12:20,path=head(r,y,rise,point,0,steps)
  function casing(m){
    through(m,path,ceiling,d)
    for(const g of [m,face(m,0,-d,pi)]){
      order(g,[[-r,sill],...path,[r,sill]],-.017,.156,.066)
      order(g,head(r+.111,y,rise+.11,point,0,steps),.017,.083,.061,limestone)
      string(g,-r-.104,r+.104,sill-.065)
    }
    if(n===7)seven(m,r,sill,top,z)
    else tracery(m,path,n,r,sill,bar,z,rise,point)
  }
  function aperture(g){
    if(sill>base)g.box(0,(sill+base)/2,-d/2,w,sill-base,d,ash)
    for(const k of sides)for(const a of [.035,-d-.035])g.box(k*(r+.11),y,a,.134,.103,.171,honey)
    if(!open)leadwork(g,r,sill,path,n,z)
    if(glass)painted(g,glass,w/n,sill,z)
  }
  if(placements){
    repeatRelief(f,placements,casing)
    for(const {x,z,yaw} of placements)aperture(face(f,x,z,yaw))
  }else{
    aperture(f)
    casing(f)
  }
}

export function blindEnd(f,x,w,base,top,n){
  const r=w/2,y=top-w*.284,step=w/n,line=head(r,y,top-y,.59,x)
  for(const [a,z,d] of [[0,.19,.18],[.11,.131,.105],[.225,.073,.102]]){
    const curve=head(r+a,y,top-y+a,.59,x)
    order(f,[[x-r-a,base],...curve,[x+r+a,base]],z,d,.071,a===0?arris:limestone)
  }
  const shoulders=y-.83,holes=[]
  for(let i=0;i<n;i++){
    const u=x-r+step*(i+.5),left=u-step*.5
    const end=n===3?shoulders:y-.17,span=step-.094
    if(n===3){
      f.box(u,(base+end)/2,.048,step-.062,end-base,.073,ash)
      order(f,cusps(u,end-.29,step-.053,.33,true),.116,.055,.054)
    }
    if(i){
      const foot=n===3?base:2.22+1.19*Math.sqrt(1-((left-x)/r)**2)*(1-.39*Math.abs((left-x)/r))
      order(f,[[left,foot],[left,y]],.132,.088,.088,limestone)
    }
    const h=n===3?step*.49:.21
    holes.push([[u-span/2,end-.016],...cusps(u,y+.113-h,span,h,true),[u+span/2,end-.016]])
    if(Math.abs(i+.5-n/2)<1)holes.push(foil(u,y+.306,step*.59,.269))
  }
  const bottom=n===3?y-.89:y-.237
  panel(f,[[x-r,bottom],...line,[x+r,bottom]],holes,.174,.092)
  if(n===4)order(f,[[x-r,bottom],[x+r,bottom]],.174,.077,.061)
}
