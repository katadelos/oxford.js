import {Vector3} from 'three'
import {grid} from '../src/survey/southRoads.js'

// Source viewer only. Project a pick through the actual street camera,
// then follow that person on a 20 m plan independent of the camera yaw.
export function inspectWalkers(canvas,camera,observe,index){
  const panel=document.createElement('aside')
  panel.style.cssText='position:fixed;right:12px;top:74px;width:min(302px,calc(100vw - 24px));max-height:calc(100dvh - 146px);overflow:auto;background:#102922f5;border:1px solid #dec48a70;border-radius:9px;padding:12px;color:#fff4de;z-index:4;font:13px/1.4 system-ui'
  const title=document.createElement('div'),details=document.createElement('div')
  title.style.cssText='font:21px/1.3 Georgia,serif;margin-bottom:8px'
  const map=document.createElement('canvas')
  map.width=map.height=600
  map.style.cssText='display:block;width:min(100%,max(140px,100dvh - 352px));height:auto;position:static;margin:0 auto 8px;cursor:crosshair'
  const g=map.getContext('2d'),v=new Vector3()
  panel.append(title,map,details)
  document.body.append(panel)
  let selected,updated=-1
  function choose(e){
    const {near}=observe(),bounds=e.currentTarget.getBoundingClientRect()
    const x=e.clientX-bounds.left,z=e.clientY-bounds.top
    let best=42,pick
    for(const p of near){
      if(!p.route||p.visit)continue
      let dx,dz
      if(e.currentTarget===canvas){
        v.set(p.x,p.y+.93,p.z).project(camera)
        if(v.z>1||v.z< -1)continue
        dx=(v.x+1)*bounds.width/2-x;dz=(1-v.y)*bounds.height/2-z
      }else if(selected){
        dx=(.5+(p.x-selected.x)/20)*bounds.width-x
        dz=(.5+(p.z-selected.z)/20)*bounds.height-z
      }else return
      const d=Math.hypot(dx,dz)
      if(d<best){best=d;pick=p}
    }
    if(pick)selected=pick
    updated=-1
  }
  map.addEventListener('click',choose)
  canvas.addEventListener('click',choose)
  function line(x,z,a,b,tint,width){
    g.strokeStyle=tint;g.lineWidth=width
    g.beginPath();g.moveTo(x,z);g.lineTo(a,b);g.stroke()
  }
  function plan(p,near,mesh){
    g.setTransform(1,0,0,1,0,0);g.fillStyle='#2b4541';g.fillRect(0,0,600,600)
    g.setTransform(30,0,0,30,300-30*p.x,300-30*p.z)
    for(let i=Math.floor((p.x-10)/12);i<=Math.floor((p.x+10)/12);i++)
      for(let j=Math.floor((p.z-10)/12);j<=Math.floor((p.z+10)/12);j++)
        for(const f of mesh.tile(i,j)){
          g.beginPath()
          for(const q of f.poly)g.lineTo(...q)
          g.closePath()
          g.fillStyle=({road:'#77858a',open:'#708575',walk:'#a8a88e',pavement:'#e2d7bd'})[f.kind]
          g.fill();g.lineWidth=.018;g.strokeStyle='#243b363d';g.stroke()
        }
    const a=index.surfaces
    for(let i=0;i<a.length;i+=10){
      if(Math.abs(a[i]-p.x)>23||Math.abs(a[i+1]-p.z)>23)continue
      if(a[i+8]>0)line(a[i],a[i+1],a[i+2],a[i+3],'#ffce62',.105)
      line(a[i+4],a[i+5],a[i+6],a[i+7],'#372f29',.1)
    }
    const d=p.route.at(p.along)
    for(let t=p.along+.35;t<=p.route.length+.35&&t<p.along+18;t+=.35){
      const next=p.route.at(t)
      line(d.x,d.z,next.x,next.z,'#245a92',.088)
      Object.assign(d,next)
    }
    for(const c of p.teams??[]){
      const b=c.body
      if(!b)continue
      line(b.x-.6*b.u,b.z-.6*b.v,b.x+1.65*b.u,b.z+1.65*b.v,'#482d1f',1.9)
      line(b.x+1.65*b.u,b.z+1.65*b.v,b.x+4.35*b.u,b.z+4.35*b.v,'#905c3d',.92)
      for(let i=1;i<c.samples;i++){
        const u=c.sweep[i-1].horse,w=c.sweep[i].horse
        line(u.x,u.z,w.x,w.z,'#843424',.1)
      }
    }
    for(const q of near){
      g.fillStyle=p===q?'#ff643a':p.party&&p.party===q.party?'#a12e4d':'#314153'
      g.beginPath();g.arc(q.x,q.z,.29,0,Math.PI*2);g.fill()
      line(q.x,q.z,q.x+.55*q.sin,q.z+.55*q.cos,g.fillStyle,.095)
    }
    let x=p.x,z=p.z
    for(const [a,b] of p.motionPlan?.points??[]){
      line(x,z,a,b,'#d33523',.15)
      x=a;z=b
    }
  }
  return ()=>{
    const {near,mesh,time}=observe()
    if(time-updated<.12)return
    updated=time
    if(!near.includes(selected)){
      selected=undefined
      let nearest=Infinity
      for(const p of near){
        if(!p.route||p.visit)continue
        v.set(p.x,p.y+.93,p.z).project(camera)
        const score=p.distance+(v.z>1||v.z< -1||v.x< -1||v.x>.4||Math.abs(v.y)>1?100:0)
        if(score<nearest){selected=p;nearest=score}
      }
    }
    const p=selected
    map.hidden=!p
    map.style.display=p?'block':'none'
    if(!p){title.textContent='Street movement';details.textContent='Approach a street to select a pedestrian.';return}
    const decision=p.motionPlan,traffic=p.crossing
    const label=p.intent??p.purpose??'walking'
    const [a,b]=grid(p.x,p.z)
    title.textContent='Walker '+p.id+' · '+label
    plan(p,near,mesh)
    const at=p.route.at(p.along)
    const text=[p.route.origin+' → '+p.route.destination+' · '+Math.round(p.route.length-p.along)+' m left',
      'E '+a.toFixed(1)+'   S '+b.toFixed(1)+' · '+mesh.surface(p.x,p.z),
      'Clear width '+(at.left+at.right+.28).toFixed(2)+' m · '+Math.hypot(p.vxLast??0,p.vzLast??0).toFixed(2)+' m/s',
      p.visit?'Visiting':(decision?.reason??'Walking')+(decision?.side?' · '+(decision.side>0?'right':'left')+' of '+decision.other:''),
      traffic?.driver!=null?'Carriage '+traffic.driver+' · '+traffic.phase:'',
      'Direction changes '+(p.avoidReversals??0)+' · stops '+(p.emergencyStops??0),
      'Select a walker in the street or plan. Blue shows the route, red the proposed steps and gold the kerb.']
    details.replaceChildren(...text.filter(Boolean).map(s=>{
      const line=document.createElement('div')
      line.textContent=s
      return line
    }))
    details.lastChild.style.cssText='color:#dccaa7;margin-top:7px;font-size:12px'
  }
}
