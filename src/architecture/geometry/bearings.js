// Rectangular bearing in the host's coordinates. The origin is at the
// centre of the contact plane, with +Z facing out of the assembly.
export function bearing({id,x=0,y,z=0,yaw=0,width,depth}){
  if(!id||![x,y,z,yaw,width,depth].every(Number.isFinite)||width<=0||depth<=0)
    throw Error('Invalid bearing '+id)
  return Object.freeze({id,x,y,z,yaw,width,depth})
}

// Resolve the two independent plan clearances before emitting any stone.
// A turned foot must fit at every corner, including the rear two.
export function attach(seat,{id,width,depth,height,x=0,z=0,yaw=0,inset=0}){
  if(![x,z,yaw,height,inset].every(Number.isFinite)||height<=0||inset<0)
    throw Error('Invalid attachment '+id)
  const c=Math.cos(seat.yaw),s=Math.sin(seat.yaw)
  const u=seat.x+c*x+s*z,v=seat.z-s*x+c*z
  const top=bearing({id,x:u,y:seat.y+height,z:v,yaw:seat.yaw+yaw,width,depth})
  const a=Math.abs(Math.cos(yaw)),b=Math.abs(Math.sin(yaw))
  const across=(seat.width-a*width-b*depth)/2-Math.abs(x)
  const along=(seat.depth-b*width-a*depth)/2-Math.abs(z)
  const clearance=Math.min(across,along)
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
