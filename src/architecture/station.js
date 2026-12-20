import {face,pitch,pi,sides} from './range.js'

// Shadow lines under horizontal boards stop at the elevation's apertures.
export function weatherboard(e,{base,top,spacing=.204,shade='#ae9675'}){
  for(let y=base+spacing/2;y<top;y+=spacing)
    e.course({y,height:.019,depth:.045,material:shade})
}

// Attach a ridged awning to a platform elevation. Depth is measured
// from that wall towards the rails. Columns and knees share one line.
export function platformCanopy(e,{id,x,width,depth,eaves,rise,base,columns,setback,
  roof,paint,stripe,timber,edge,name}){
  e.part(id,{kind:'platform-canopy',x,width,depth,eaves,rise,base,columns,setback})
  const canopy=face(e,x,depth/2)
  pitch(canopy,0,eaves,0,width,depth,rise,roof,paint)
  const n=Math.round(depth/.19),step=depth/n
  for(const k of sides){
    const end=face(canopy,k*(width/2+.025),0,k*pi/2)
    for(let i=0;i<n;i++){
      const u=(i+.5)*step-depth/2,h=rise*(1-2*Math.abs(u)/depth)
      const color=i%2?stripe:paint
      end.box(u,eaves+(h-.36)/2,.034,step,h+.36,.094,color)
      end.box(u,eaves-.36,.034,step*.7,step*.7,.085,{ornament:color},0,pi/4)
    }
    for(const j of sides)end.beam(0,eaves+rise+.02,.116,j*(depth/2+.08),eaves,.116,.123,edge)
  }
  const z=depth/2-.03
  canopy.box(0,eaves-.17,z,width+.11,.36,.143,paint)
  const count=Math.round(width/step)
  for(let i=0;i<count;i++)canopy.box((i+.5)*width/count-width/2,eaves-.4,z,.135,.17,.14,{ornament:paint})
  for(const u of columns){
    const v=depth/2-setback
    canopy.box(u,(base+eaves)/2,v,.167,eaves-base,.167,timber)
    canopy.obstacle(u,v,.167,.167)
    for(const k of sides){
      canopy.beam(u,eaves-1,v,u,eaves,v+k*1.16,.122,timber)
      canopy.beam(u,eaves-.69,v,u+k*.76,eaves,v,.103,timber)
    }
    canopy.box(u,eaves,0,.15,.19,depth-.11,timber)
  }
  if(name)canopy.sign(name,0,eaves-.19,z+.09,2.34,.408,timber,paint)
}
