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
