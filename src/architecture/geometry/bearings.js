// Signed clearance to the actual arris, positive inside. Workshop rings
// can include re-entrant edges or duplicate stations at a crease.
export function polygonMargin(plan,x,z){
  let inside=false,d2=Infinity
  let [a,b]=plan.at(-1)
  for(const [u,v] of plan){
    const dx=u-a,dz=v-b,length2=dx*dx+dz*dz
    if(!length2)continue
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/length2))
    d2=Math.min(d2,(x-a-t*dx)**2+(z-b-t*dz)**2)
    if((b>z)!==(v>z)&&x<a+dx*(z-b)/dz)inside=!inside
    a=u;b=v
  }
  return (inside?1:-1)*Math.sqrt(d2)
}

// A rectangular foot fits a convex bed iff all four corners fit. Require
// every vertex on the inner side of every edge, in either winding.
function convex(plan){
  if(!Array.isArray(plan)||plan.length<3||
    !plan.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))return false
  let sign=0
  for(const [i,[x,z]] of plan.entries()){
    const [a,b]=plan.at(i-1)
    if(a===x&&b===z)return false
    for(const [u,v] of plan){
      const cross=(x-a)*(v-b)-(z-b)*(u-a)
      if(Math.abs(cross)<1e-12)continue
      if(sign*cross<0)return false
      sign=Math.sign(cross)
    }
  }
  return !!sign
}

// Rectangle centred at the seat, or a convex plan in its local frame.
// +Z faces out of the assembly.
export function bearing({id,x=0,y,z=0,yaw=0,width,depth,plan}){
  if(!id||![x,y,z,yaw].every(Number.isFinite))throw Error('Invalid bearing '+id)
  if(plan){
    if(width!==undefined||depth!==undefined||!convex(plan))throw Error('Expected convex bearing plan for '+id)
    return Object.freeze({id,x,y,z,yaw,plan:Object.freeze(plan.map(p=>Object.freeze([...p])))})
  }
  if(![width,depth].every(Number.isFinite)||width<=0||depth<=0)
    throw Error('Invalid bearing '+id)
  return Object.freeze({id,x,y,z,yaw,width,depth})
}

// A turned foot must fit at every corner, including the rear two.
export function attach(seat,{id,width,depth,height,x=0,z=0,yaw=0,inset=0}){
  if(![x,z,yaw,height,inset].every(Number.isFinite)||height<=0||inset<0)
    throw Error('Invalid attachment '+id)
  const c=Math.cos(seat.yaw),s=Math.sin(seat.yaw)
  const u=seat.x+c*x+s*z,v=seat.z-s*x+c*z
  const top=bearing({id,x:u,y:seat.y+height,z:v,yaw:seat.yaw+yaw,width,depth})
  const a=Math.cos(yaw),b=Math.sin(yaw)
  let clearance=Infinity
  if(seat.plan){
    for(const i of [-width/2,width/2])for(const j of [-depth/2,depth/2])
      clearance=Math.min(clearance,polygonMargin(seat.plan,x+a*i+b*j,z-b*i+a*j))
  }else{
    const across=(seat.width-Math.abs(a)*width-Math.abs(b)*depth)/2-Math.abs(x)
    const along=(seat.depth-Math.abs(b)*width-Math.abs(a)*depth)/2-Math.abs(z)
    clearance=Math.min(across,along)
  }
  if(clearance<inset-1e-7)
    throw Error(id+' exceeds '+seat.id+' bearing by '+Math.ceil((inset-clearance)*1000)+' mm')
  return Object.freeze({...top,y:seat.y,height,top,clearance})
}

// Transfer a seat between elevations without changing its survey pose.
export function rebase(seat,from,to){
  const [x,z]=from.survey(seat.x,seat.z),[a,b]=to.survey(0,0)
  const c=Math.cos(to.yaw),s=Math.sin(to.yaw)
  return bearing({...seat,x:c*(x-a)-s*(z-b),z:s*(x-a)+c*(z-b),
    y:seat.y+from.datum-to.datum,yaw:seat.yaw+from.yaw-to.yaw})
}

export function bedBlock(f,seat,spec,material){
  const block=attach(seat,spec)
  f.box(block.x,block.y+block.height/2,block.z,block.width,block.height,block.depth,material,block.yaw)
  return block.top
}

// Name the solid behind the finish, even where the elevation is drawn
// as one broad leaf. Local +Z faces out. Depth excludes the render. A
// narrow pier or embedded lintel can occupy just part of the elevation.
export function wallBearing(f,{id,left,right,bottom,top,z,coat,depth,host}){
  if(!id||![left,right,bottom,top,z,coat,depth].every(Number.isFinite)||
      !(right>left&&top>bottom&&depth>0&&coat>=0))throw Error('Invalid wall bearing '+id)
  const cuts=[]
  if(host){
    // Transform actual cuts from their host into the attachment frame.
    const [x0,z0]=f.survey(0,0),[x1,z1]=host.survey(0,0)
    const c=Math.cos(f.yaw),s=Math.sin(f.yaw)
    const u=(x1-x0)*c-(z1-z0)*s,v=host.datum-f.datum
    if(Math.cos(host.yaw-f.yaw)<1-1e-8||Math.abs((x1-x0)*s+(z1-z0)*c-z)>1e-6)
      throw Error(id+' backing and elevation are on different planes')
    if(left<u-host.w/2-1e-6||right>u+host.w/2+1e-6)
      throw Error(id+' backing exceeds elevation width')
    for(const cut of host.cut.openings)
      cuts.push({l:u+cut.left,r:u+cut.right,b:v+cut.bottom,t:v+cut.head})
  }
  return function fixing({id:name,x,y,back,width,height,thickness,bolts,reach,radius,inset=0}){
    const label=name+' on '+id
    if(!name||![x,y,back,width,height,thickness,reach,radius,inset].every(Number.isFinite)||
       !(width>0&&height>0&&thickness>0&&radius>0&&inset>=0&&bolts?.length))
      throw Error('Invalid fixing '+label)
    if(Math.abs(z-back)>1e-6)throw Error(label+' misses face by '+Math.round((back-z)*1000)+' mm')
    const l=x-width/2,r=x+width/2,b=y-height/2,t=y+height/2
    let clearance=Math.min(l-left,right-r,b-bottom,top-t)
    for(const cut of cuts)
      clearance=Math.min(clearance,Math.max(l-cut.r,cut.l-r,b-cut.t,cut.b-t))
    if(clearance<inset-1e-7)throw Error(label+' exceeds bearing by '+Math.ceil((inset-clearance)*1000)+' mm')
    const bite=reach-thickness-coat
    if(!(bite>0&&bite<=depth))throw Error(label+' has '+Math.round(bite*1000)+' mm in backing')
    const fixings=bolts.map(([u,v])=>{
      if(!(Math.abs(u)+radius<=width/2&&Math.abs(v)+radius<=height/2))
        throw Error('Bolt outside plate '+label)
      return {x:x+u,y:y+v,z:back+thickness-reach/2,radius,reach}
    })
    return {id:name,x,y,z:back+thickness/2,width,height,thickness,fixings,clearance,bite}
  }
}

// The same dimensions place the plate, the shanks and the exposed heads.
export function boltPlate(f,bearing,spec,metal,round=false){
  const plate=bearing(spec),{x,y,z,width,height,thickness,fixings}=plate
  const angle=Math.PI/2
  if(round){
    if(width!==height)throw Error('Expected a circular rose '+plate.id)
    f.cyl(x,y,z,width/2,width/2,thickness,metal,32,0,angle)
  }else f.box(x,y,z,width,height,thickness,metal)
  for(const {x:u,y:v,z:w,radius:r,reach} of fixings){
    if(round&&Math.hypot(u-x,v-y)+r>width/2)throw Error('Bolt outside rose '+plate.id)
    const front=w+reach/2
    f.cyl(u,v,w,r,r,reach,metal,12,0,angle)
    f.cyl(u,v,front+.23*r,1.97*r,1.97*r,.46*r,metal,18,0,angle)
    f.cyl(u,v,front+1.18*r,1.61*r,1.61*r,1.44*r,metal,6,0,angle)
  }
  return plate
}
