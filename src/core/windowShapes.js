import * as T from 'three'

// Weathered top, a short nose and the throat that breaks water running
// back along the underside. The outer edge projects 70 mm past the wall.
export function sillShape(){
  const section=new T.Shape()
  section.moveTo(.5,.5)
  section.lineTo(-.17,.5)
  section.lineTo(-.47,.33)
  section.lineTo(-.5,.26)
  section.lineTo(-.5,-.45)
  section.lineTo(-.46,-.5)
  section.lineTo(-.36,-.5)
  section.lineTo(-.33,-.37)
  section.lineTo(-.3,-.5)
  section.lineTo(.5,-.5)
  section.closePath()
  const g=new T.ExtrudeGeometry(section,{depth:1,bevelEnabled:false})
  g.translate(0,0,-.5).rotateY(Math.PI/2)
  g.type='WindowSill'
  return g
}

// Profiles in metres on a typical opening, scaled to the surveyed aperture.
// A whole frame shares one instance, including the narrowest glazing bars.
// The faces are open at the back, against the glass or the masonry reveal.
export function windowShape({kind,lights:n,rows,bars,rise:ratio},part){
  const glass=part==='glass'
  const fan=kind==='fan',sash=kind==='sash'||fan,casement=kind==='casement'
  const wood=sash||casement||kind==='fixed'
  const pointed=kind==='pointed'||kind==='tracery',arched=pointed||kind==='segmental'
  const W=wood?(casement?.53*n:1.21):Math.max(.74,n*.79)
  const H=wood?(casement?1.29:1.79):(arched?2.9:2.04)
  const height=fan?H/(1-ratio):H
  const L=-W/2,R=W/2,B=-height/2,Tp=B+H
  const positions=[],uv=[],indices=[]
  function quad(a,b,c,d){
    const i=positions.length/3
    for(const p of [a,b,c,d])positions.push(p[0]/W,p[1]/height,p[2]/.16)
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  // Sweep the chamfer, face and two returns together. Mitre successive
  // sections so curved labels meet at the crown without exposed box ends.
  function mould(path,width,back,front,bevel){
    if(part!=='frame')return
    const r=width*.5,b=Math.min(r*.78,bevel)
    const profile=[[-r,back],[-r,front-b],[b-r,front],[r-b,front],[r,front-b],[r,back]]
    let last
    const normal=([x,y],[u,v])=>{
      const l=Math.hypot(u-x,v-y)
      return [(y-v)/l,(u-x)/l]
    }
    for(let j=0;j<path.length;j++){
      const p=path[j],prev=path[j-1],next=path[j+1]
      const [a,c]=prev?normal(prev,p):normal(p,next)
      const [e,f]=next?normal(p,next):[a,c]
      const scale=1/Math.max(.5,1+a*e+c*f)
      const section=profile.map(([d,z])=>[p[0]+(a+e)*scale*d,p[1]+(c+f)*scale*d,z])
      if(last)for(let i=0;i<section.length-1;i++)quad(last[i],section[i],section[i+1],last[i+1])
      last=section
    }
  }
  const upright=(x,y,t,...args)=>mould([[x,y],[x,t]],...args)
  const rail=(y,x,r,...args)=>mould([[x,y],[r,y]],...args)
  function sheet(x,y,r,t,z,cols,high,offset=0){
    if(!glass)return
    quad([x,y,z],[r,y,z],[r,t,z],[x,t,z])
    uv.push(0,offset,cols,offset,cols,offset+high,0,offset+high)
  }
  if(wood){
    if(fan){
      const crown=[],h=height-H
      for(let i=0;i<=24;i++){
        const t=Math.PI*i/24,x=-R*Math.cos(t),y=Tp+h*Math.sin(t)
        if(i){
          const [u,v]=crown.at(-1)
          if(glass){
            quad([u,Tp,-.096],[x,Tp,-.096],[x,y,-.096],[u,v,-.096])
            for(const [a,b] of [[u,Tp],[x,Tp],[x,y],[u,v]])uv.push((a-L)/W,rows+(b-Tp)/h)
          }else if(part==='spandrel')quad([u,v,0],[x,y,0],[x,B+height,0],[u,B+height,0])
        }
        crown.push([x,y])
        if(i&&i<24&&i%4===0)mould([[0,Tp],[x,y]],.024,-.102,-.067,.005)
      }
      mould(crown,.077,-.125,-.019,.014)
    }
    // Outer lining and the projecting staff bead. The upper sash runs in
    // the outside channel. Its bottom rail overlaps the inner meeting rail.
    for(const k of [-1,1]){
      upright(k*(R-.019),B,Tp,.044,-.145,-.023,.005)
      upright(k*(R-.043),B,Tp,.014,-.117,-.045,.004)
    }
    rail(Tp-.018,L,R,.042,-.145,-.019,.006)
    rail(B+.017,L,R,.038,-.145,-.028,.008)
    function leaf(left,right,low,high,z,cols,lines,offset,top,bottom){
      const stile=.044
      for(const u of [left+stile/2,right-stile/2])upright(u,low,high,stile,z-.014,z+.026,.006)
      const x=left+stile,r=right-stile,y=low+bottom,t=high-top
      rail(low+bottom/2,x,r,bottom,z-.014,z+.027,.005)
      rail(high-top/2,x,r,top,z-.014,z+.027,.005)
      sheet(x,y,r,t,z,cols,lines,offset)
      for(let i=1;i<cols;i++)upright(x+(r-x)*i/cols,y,t,.019,z-.003,z+.017,.005)
      for(let j=1;j<lines;j++)rail(y+(t-y)*j/lines,x,r,.019,z-.003,z+.017,.005)
    }
    if(sash){
      const low=Math.floor(rows/2),meeting=B+.035+(H-.07)*low/rows
      leaf(L+.046,R-.046,B+.033,meeting+.025,-.13,n,low,0,.047,.076)
      leaf(L+.046,R-.046,meeting-.025,Tp-.036,-.081,n,rows-low,low,.046,.046)
      rail(meeting-.022,L+.046,R-.046,.014,-.072,-.047,.004)
    }else{
      const count=casement?(n>=4&&n%2===0?n/2:n):1,pitch=(W-.092)/count
      for(let i=0;i<count;i++){
        const x=L+.046+pitch*i
        leaf(x,x+pitch,B+.033,Tp-.036,-.085,n/count,rows,i*rows,.046,.056)
        if(casement)for(const y of [B+.21,Tp-.21]){
          const u=i%2?x+pitch-.014:x+.014
          upright(u,y-.043,y+.043,.014,-.061,-.042,.004)
        }
      }
    }
  }else{
    const step=W/n,rise=pointed?H*ratio:arched?.23:0
    const spring=Tp-rise
    // Each pointed half is a circular arc tangent to the jamb.
    function arch(x,y,r,h,steps=14){
      const peak=pointed?Math.max(h,r*1.42):h
      const path=[],radius=(r*r+peak*peak)/(2*r),angle=Math.acos(1-r/radius)
      for(let i=-steps;i<=steps;i++){
        const u=1-Math.abs(i)/steps
        const dx=pointed?r-radius*(1-Math.cos(angle*u)):r*Math.cos(Math.PI*.5*u)
        const dy=pointed?h/peak*radius*Math.sin(angle*u):h*Math.sin(Math.PI*.5*u)
        path.push([x+Math.sign(i)*dx,y+dy])
      }
      return path
    }
    const crown=arched?arch(0,spring,R,rise):[[L,Tp],[R,Tp]]
    const reveal=[[L,B],...crown,[R,B]]
    mould(reveal,.124,-.15,.004,.033)
    mould(reveal,.064,-.026,.031,.012)
    rail(B+.015,L,R,.056,-.143,-.017,.012)
    // The soffit and spandrels close the rectangular wall cut above the arch.
    if(arched)for(let i=1;i<crown.length;i++){
      const [x,y]=crown[i-1],[u,v]=crown[i]
      if(glass){
        quad([x,spring,-.126],[u,spring,-.126],[u,v,-.126],[x,y,-.126])
        for(const [a,b] of [[x,spring],[u,spring],[u,v],[x,y]])uv.push(n*(a-L)/W,(b-B)*rows/H)
      }else if(part==='spandrel')quad([x,y,0],[u,v,0],[u,Tp,0],[x,Tp,0])
    }
    sheet(L,B,R,spring,-.126,n,rows*(spring-B)/H)
    const tracery=kind==='tracery',cap=Math.min(step*.58,rise*.5)
    const start=spring-cap*.28
    for(let i=1;i<n;i++){
      const x=L+i*step
      upright(x,B,pointed?start:arched?spring+rise*Math.sqrt(1-(x/R)**2):Tp,.102,-.14,-.016,.028)
    }
    for(let j=1;j<=bars;j++)rail(B+(spring-B)*(j+.22)/(bars+1),L,R,.087,-.143,-.024,.022)
    if(part==='frame'&&pointed&&n>1){
      for(let i=0;i<n;i++){
        const x=L+(i+.5)*step
        const head=arch(x,start,step*.5,cap,10)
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
        const branch=arch(k*step*(n-1)/2,start,step*.5,cap,10)
        const end=crown[k<0?7:21]
        mould([branch[10],end],.058,-.132,-.036,.013)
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
  }
  const g=new T.BufferGeometry()
  g.userData.joinery={kind,lights:n,rows,bars,rise:ratio,part}
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  if(glass){
    // Negative U marks leaded lights. Reserve the first full interval so
    // even the outside edge has the same sign as the rest of the pane.
    if(!wood)for(let i=0;i<uv.length;i+=2)uv[i]=-1-uv[i]
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
  g.setIndex(indices)
  g.computeVertexNormals()
  g.type=glass?'WindowGlass':part==='frame'?'WindowFrame':'Spandrel'
  return g
}
