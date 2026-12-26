import {Color} from 'three'
import {face} from '../architecture/range.js'
import {gableFace} from '../architecture/gable.js'
import {mouldings} from '../architecture/nearby.js'
import {roofField,roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {downpipe,gutter} from '../architecture/roofs/rainwater.js'
import {roofStack} from '../architecture/roofs/assembly.js'

// Wright & Wright, pp.31–32, surveyed levels less 59.98 m. The slim
// original verges follow the steeper (~61°) pitch. On the 1894 pair
// the bargeboards are broader, and the outer peak is a full metre lower.
// Street and garden x differ slightly on the two measured elevations.
export function hallRoof(p,villa,extension,{wall,red,stone,slate}){
  const wings=[],faces=[],openings=[]
  const paint='#d9cfb8',shadow='#655548'
  const draw=mouldings(p,1600)
  const cheek=new Color(wall.tint)
  for(const [left,right,y,ridge] of [[-14.42,2.5,9.43,13.7],[2.5,14.42,10.71,14.02]]){
    wings.push({x:(left+right)/2,width:right-left,depth:12.04,y,rise:ridge-y+.1})
  }
  // The raised stair head breaks the rear eaves alone. Close both
  // cheeks against the lower roof all the way to the ridge.
  for(const x of [1.5,4.65]){
    draw(cheek,[x,9.43,5.9],[x,11.78,5.9],[x,14,0],[x,13.7,0])
  }
  faces.push([[1.5,11.87,6.02],[4.65,11.87,6.02],[4.65,14.12,0],[1.5,14.12,0]])
  p.gable(2.51,10.71,0,.16,3.31,11.8,wall)
  p.box(2.51,10.07,0,.16,1.28,11.48,wall)
  function peak(model,id,side,x,width,base,eaves,top,w,h,y){
    const f=face(p,x,side*5.9,side<0?Math.PI:0)
    gableFace(f,{width,base,eaves,rise:top-eaves,wall})
    const g=model.elevation(id,f,{width,base,top})
    g.opening({id:'attic',kind:'sash',x:0,y,width:w,height:h,lights:1,rows:2})
    const twin=model===extension
    const trim=side<0?stone:red
    for(const k of [-1,1]){
      g.box(k*(w/2+.07),y,.016,.14,h+.14,.11,trim)
      for(let i=-1;i<=1;i++)g.box(k*(w/2+.184),y+i*h*.37,.012,.09,.16,.092,{ornament:trim.tint})
      g.beam(0,top+.02,.156,k*width/2,eaves,.156,twin?.23:.135,paint)
      g.beam(0,top-.06,.087,k*width/2,eaves-.08,.087,.08,shadow)
    }
    g.box(0,y+h/2+.066,.022,w+.31,.132,.145,trim)
    g.box(0,y-h/2-.051,.05,w+.36,.102,.23,stone)
    g.cyl(0,top+.116,.138,.029,.049,.26,{ornament:shadow},8)
    return [-1,0,1].map(k=>[x+k*width/2,(k?eaves:top)+.095,side*6.09])
  }
  // Join each pair of unequal rakes with a continuous slate field.
  function cross(model,id,a,b){
    const front=peak(model,'street-'+id,-1,...a)
    const rear=peak(model,'garden-'+id,1,...b)
    for(let i=0;i<2;i++){
      faces.push(...roofField([front[i],front[i+1],rear[i+1],rear[i]]))
    }
  }
  cross(villa,'west',[-10.96,6.68,9.43,9.43,15.24,.87,1.64,11.3],
    [-11.45,5.7,9.43,9.43,15.21,.86,1.64,11.2])
  cross(villa,'east',[.31,4.38,9.43,9.81,13.89,.88,1.7,11.32],
    [-.95,4.9,9.43,9.9,13.92,.88,1.64,11.22])
  cross(extension,'inner',[7.96,5,10.3,10.71,14.32,1.09,1.63,11.24],
    [7.15,5,10.3,10.71,14.28,1.12,1.56,11.19])
  cross(extension,'outer',[12.38,3.84,10.3,10.71,13.18,.92,1.54,11.2],
    [11.975,4.65,10.3,10.71,13.13,.96,1.56,11.19])
  for(const [side,x,width,head,top] of [[-1,-4.74,1.68,11.96,13.41],[1,-7,1.59,12.07,13.66]]){
    const z=4.55,base=10.42
    const f=face(p,x,side*z,side<0?Math.PI:0)
    gableFace(f,{width,base,eaves:head,rise:top-head,wall})
    const g=villa.elevation(side<0?'street-dormer':'garden-dormer',f,{width,base,top})
    g.opening({id:'light',kind:'casement',x:0,y:11.23,width:1.21,height:1.25,lights:side<0?2:1,rows:2})
    for(const k of [-1,1]){
      const u=x+k*width/2
      draw(cheek,[u,base,side*z],[u,head,side*z],[u,head,side*2.15],[u,base,side*2.15])
      g.beam(k*width/2,head,.11,0,top,.11,.14,paint)
      g.beam(k*.56,head,.04,0,top-.22,.04,.081,shadow)
    }
    g.box(0,head,.05,width,.115,.12,paint)
    g.box(0,(head+top)/2,.05,.09,top-head,.12,paint)
    wings.push({x,z:side*(z+.16)/2,y:head+.08,yaw:Math.PI/2,width:z+.16,depth:width,rise:top-head})
  }
  // The paired breasts on Codd's plan (p.25) explain the long, blind
  // return. Recover the removed inner stack from the Davis skyline.
  // Offsets on the east end and the number of pots are inferred.
  for(const [x,z,top] of [[-14.29,-2.72,15.4],[-14.29,2.72,15.34],
    [2.26,-2.55,15.36],[2.26,2.55,15.32],[5.18,-.12,15.66],[13.88,0,15.05]]){
    const outer=x<0
    if(outer){
      p.box(x,4.26,z,.63,10.52,1.66,wall)
      p.obstacle(x,z,.63,1.66)
    }
    openings.push(roofStack(p,{x,z,yaw:Math.PI/2,width:1.36,depth:.6,
      base:outer?9.46:10.25,shoulder:12.45,sill:14.5,top,flues:3,colour:new Color(wall.tint)}))
  }
  roofPlanes(p,{wings,faces,openings,colour:slate,thickness:.093})
  const street=face(p,0,-5.9,Math.PI)
  gutter(street,{path:[[1.88,9.43,.045],[7.62,9.43,.045]]})
  downpipe(street,{path:[[2.23,9.35,.153],[2.23,.19,.153],[2.23,.07,.32]],head:false})
  gutter(face(p,0,5.9),{path:[[-8.6,9.43,.045],[-3.4,9.43,.045]]})
}
