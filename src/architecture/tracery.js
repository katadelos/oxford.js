// Profiles are swept into the shared frame geometry, never separate meshes.
// The plain pointed and cusped windows use the same two-centred arch as
// the label. Keep their proportions independent of named tracery designs.
function pointed({n,step,L,Tp,cap,start,crown,arch,mould,upright,kind}){
  const tracery=kind==='tracery'
  for(let i=0;i<n;i++){
    const x=L+(i+.5)*step
    const head=arch(x,start,step*.5,cap)
    mould(head,.074,-.135,-.024,.018)
    if(tracery){
      // Each cusp grows from the haunch and returns into the main
      // rib. Leave the three lobes open to the leaded glass behind.
      for(const k of [-1,1]){
        const points=[[.5,.03],[.48,.2],[.42,.34],[.33,.43],[.24,.45],[.16,.4],
          [.18,.54],[.16,.69],[.095,.82],[0,.89]]
        mould(points.map(([u,v])=>[x+k*step*u,start+cap*v]),.042,-.121,-.048,.009)
      }
    }
  }
  // Curving branches over the mullions meet the outer hood. Close
  // the centre with a quatrefoil whose lower lobe rests on the lights.
  const r=Math.min(step*.32,(Tp-start-cap)*.395)
  const centre=start+cap+r-.018
  for(let i=1;i<n;i++){
    const x=L+i*step,k=Math.sign(x)
    if(k===0){
      upright(0,start,centre-r,.073,-.133,-.02,.017)
    }else{
      const to=k*r*.78,branch=[]
      for(let j=0;j<=9;j++){
        const t=j/9
        branch.push([x+(to-x)*t*t,start+(centre-r*.6-start)*t])
      }
      mould(branch,.07,-.133,-.02,.016)
    }
  }
  for(const k of [-1,1]){
    const branch=arch(k*step*(n-1)/2,start,step*.5,cap)
    const end=crown[Math.round((crown.length-1)*(k<0?.25:.75))]
    mould([branch[(branch.length-1)/2],end],.058,-.132,-.036,.013)
  }
  const ring=[],foil=[]
  for(let i=0;i<=48;i++){
    const a=Math.PI*i/24,c=Math.cos(a),s=Math.sin(a)
    ring.push([c*r,centre+s*r])
    const d=r*(.74+.13*Math.cos(4*a))
    foil.push([c*d,centre+s*d])
  }
  mould(ring,.063,-.132,-.018,.014)
  if(tracery)mould(foil,.037,-.131,-.034,.009)
}

// A measured design describes ribs with [-1,1] across the opening,
// [0,1] from the mullion shoulders to the apex. A roundel is
// [centreX,centreY,radiusX,radiusY,foils]. Separate radii compensate
// for the width and rise of a particular head. Each profile is swept
// only when building a new window shape.
export function tracery(frame){
  const {pattern,n,L,R,Tp,step,start,cap,crown,arch,mould,upright}=frame
  if(!pattern)return pointed(frame)
  const height=Tp-start
  const rib=path=>mould(path,.073,-.135,-.023,.017)
  const fillet=path=>mould(path,.041,-.123,-.043,.009)
  // Meet the actual sampled intrados, even with a very shallow rise.
  function soffit(x){
    for(let i=1;i<crown.length;i++){
      const [u,v]=crown[i]
      if(x<=u){
        const [a,b]=crown[i-1]
        return b+(x-a)*(v-b)/(u-a)
      }
    }
    return crown.at(-1)[1]
  }
  if(pattern==='y'||pattern==='intersecting'||pattern==='flowing'){
    // Fork each mullion. In intersecting tracery one branch crosses
    // the next before meeting the arch. The Y terminates sooner.
    for(let i=1;i<n;i++)for(const k of [-1,1]){
      const x=L+i*step,to=x+k*Math.min(R-k*x,step*(pattern==='y'?.72:1.25))*.92
      const y=soffit(to),path=[]
      for(let j=0;j<=8;j++){
        const t=j/8,u=pattern==='flowing'?t*t*(3-2*t):t*t
        path.push([x+u*(to-x),start+(y-start)*t])
      }
      rib(path)
    }
    return
  }
  // Trefoiled sub-arches. A cusp is a return in the stone moulding,
  // with the leaded pane visible through all three lobes.
  const h=Math.min(cap,pattern.lightRise*height||cap)
  for(let i=0;i<n;i++){
    const x=L+step*(i+.5)
    rib(arch(x,start,step/2,h))
    for(const k of [-1,1]){
      const cusp=[[.5,0],[.46,.27],[.34,.42],[.17,.4],[.16,.67],[.09,.81],[0,.91]]
      fillet(cusp.map(([a,b])=>[x+k*a*step,start+h*b]))
    }
  }
  if(pattern==='panel'){
    for(let i=1;i<n;i++){
      const x=L+step*i
      upright(x,start,soffit(x),.079,-.138,-.022,.019)
    }
    for(let i=0;i<n;i++){
      const x=L+step*(i+.5),y=start+h
      if(soffit(x)>y+.08)upright(x,y,soffit(x),.048,-.13,-.045,.011)
    }
    return
  }
  function roundel(x,y,rx,ry,lobes){
    const ring=[],foil=[]
    for(let i=0;i<=24;i++){
      const a=Math.PI*i/12,u=rx*Math.cos(a),v=ry*Math.sin(a)
      ring.push([x+u,y+v])
      if(lobes){
        const f=.75+.15*Math.cos(lobes*a)
        foil.push([x+f*u,y+f*v])
      }
    }
    rib(ring)
    if(lobes)fillet(foil)
  }
  if(pattern==='geometric'){
    const r=Math.min(step*.42,(height-h)*.39)
    const centre=start+h+r
    roundel(0,centre,r,r,4)
    for(let i=1;i<n;i++){
      const x=L+i*step
      if(Math.abs(x)<.001)rib([[0,start],[0,centre-r]])
      else rib([[x,start],[x,start+h*.59],[x*.86,start+h],[Math.sign(x)*r*.8,centre-r*.6]])
    }
    for(const k of [-1,1]){
      const x=k*(R-step/2)
      rib([[x,start+h],[k*r,centre]])
    }
    return
  }
  if(typeof pattern==='string')throw Error('Unknown tracery pattern '+pattern)
  for(const path of pattern.paths??[])rib(path.map(([u,v])=>[u*R,start+v*height]))
  for(const [u,v,w,h,foils] of pattern.roundels||[])roundel(u*R,start+v*height,w*R,h*height,foils)
}
