import {siteBlocks} from '../src/world/obstacles.js'

// A lantern on a wall casts light too. Only plot fixtures directly above
// a small free-standing collision box, using the assembled city transforms.
function posts({scene,T,grid}){
  const key=(x,z)=>Math.round(x*100)+','+Math.round(z*100)
  const bases=new Map(),matrix=new T.Matrix4(),lights=new Set()
  for(const b of siteBlocks)if(b[2]<.6&&b[3]<.6)bases.set(key(b[0],b[1]),b)
  scene.traverse(o=>{
    if(!o.isInstancedMesh||o.userData.source!=='gas')return
    o.updateWorldMatrix(true,false)
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,matrix)
      const m=matrix.premultiply(o.matrixWorld).elements
      const base=bases.get(key(...grid(m[12],m[14])))
      if(base)lights.add(base)
    }
  })
  return [...lights]
}

export function flow(city,{at,span,seconds,daypart,weather}){
  const {world,grid,pavement,streetClear}=city
  const width=960,top=80,scale=width/span,left=at[0]-span/2,north=at[1]-span/2
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=top+width+46
  const g=canvas.getContext('2d')
  g.fillStyle='#132c39';g.fillRect(0,0,width,canvas.height)
  g.save()
  g.translate(0,top)
  g.beginPath();g.rect(0,0,width,width);g.clip()
  // The actual flags, including gaps and the walker's collision margin.
  const step=Math.min(2,Math.max(1,Math.floor(scale*.045)))
  for(let j=0;j<width;j+=step)for(let i=0;i<width;i+=step){
    const [x,z]=world(left+(i+step/2)/scale,north+(j+step/2)/scale)
    g.fillStyle=!streetClear(x,z)||!city.index.space(x,z)?'#526371':pavement(x,z)?'#fff9e6':'#c2d1d8'
    g.fillRect(i,j,step,step)
  }
  g.scale(scale,scale);g.translate(-left,-north)
  city.posts??=posts(city)
  const inside=(a,b)=>a>=left&&a<left+span&&b>=north&&b<north+span
  const lamps=city.posts.filter(([a,b])=>inside(a,b)).map(([a,b,r])=>({a,b,r,seen:new Set(),moving:0,sharp:0,off:0,min:Infinity}))
  const walkers=new Map()
  const blue='#006aa3',pink='#ac2458',yellow='#ffbb17'
  function sample(p,dt,sharp){
    const [a,b]=grid(p.x,p.z)
    if(!inside(a,b))return
    let w=walkers.get(p)
    if(!w)walkers.set(p,w={distance:p.id%7*.43})
    const [u,v]=grid(p.baseX,p.baseZ),dx=a-u,dz=b-v,d=Math.hypot(dx,dz)
    if(d>dt*3.5+.035)return
    for(const l of lamps){
      const gap=Math.hypot(l.a-a,l.b-b)
      if(gap>1.5)continue
      l.seen.add(p.id)
      l.min=Math.min(l.min,gap)
      if(d<.5*dt)continue
      l.moving+=dt
      if(sharp)l.sharp+=dt
      if(!pavement(p.x,p.z))l.off+=dt
    }
    if(d<.02*dt)return
    const colour=dx>dz?blue:pink
    g.globalAlpha=.38;g.strokeStyle=colour;g.lineWidth=1.65/scale;g.lineCap='round'
    g.beginPath();g.moveTo(u,v);g.lineTo(a,b);g.stroke()
    w.distance+=d
    if(w.distance>Math.max(2.5,span/6)){
      w.distance=0
      g.save();g.translate(a,b);g.rotate(Math.atan2(dz,dx));g.scale(1/scale,1/scale)
      g.globalAlpha=.8;g.fillStyle=colour
      g.beginPath();g.moveTo(6,0);g.lineTo(-5,3.5);g.lineTo(-5,-3.5);g.fill()
      g.restore()
    }
  }
  const pct=(n,d)=>d?+(100*n/d).toFixed(2):null
  function result(){
    g.globalAlpha=1
    for(const {a,b,r} of lamps){
      g.lineWidth=2/scale;g.strokeStyle='#132c39';g.fillStyle=yellow
      g.beginPath();g.arc(a,b,Math.max(5/scale,r-.23),0,2*Math.PI);g.fill();g.stroke()
    }
    g.restore()
    g.fillStyle='white';g.font='bold 23px sans-serif'
    g.fillText('Pedestrian flow   /   '+at.join(', '),22,32)
    g.font='17px sans-serif'
    g.fillText(walkers.size+' walkers    ·    '+seconds+' s    ·    '+daypart+'    ·    '+weather+'    ·    '+span+' m across',22,61)
    g.fillText('N ↑',902,46)
    for(const [x,t,c] of [[22,'Pavement','#fff9e6'],[175,'Other open ground','#c2d1d8'],[403,'Blocked','#526371'],[542,'Lamp',yellow],[659,'North / east','#52c5ff'],[820,'South / west','#ff81ab']]){
      g.fillStyle=c;g.fillRect(x,width+top+17,13,13)
      g.fillStyle='white';g.fillText(t,x+21,width+top+30)
    }
    return {png:canvas.toDataURL().split(',')[1],flow:{span,walkers:walkers.size,lamps:lamps.map(l=>({
      at:[+l.a.toFixed(2),+l.b.toFixed(2)],walkers:l.seen.size,nearest:l.seen.size?+l.min.toFixed(2):null,
      movingSeconds:+l.moving.toFixed(2),sharpTurnPct:pct(l.sharp,l.moving),offPavementPct:pct(l.off,l.moving)}))}}
  }
  return {sample,result}
}
