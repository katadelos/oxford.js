import {face,iron,pi} from './range.js'

// Set a railing along local x, using its actual span for walking
// clearance. For a folded gate the hinge is at x,z on the parent face.
export function ironwork(f,{x=0,z=0,width,height,spacing=.15,rails,colour=iron,fold=0,lattice=false}){
  const span=face(f,x,z,fold*pi/2),paint={ornament:colour}
  const count=Math.max(1,Math.round(width/spacing)),step=width/count
  for(const y of rails)span.box(width/2,y,0,width,.056,.056,paint)
  for(let i=0;i<=count;i++){
    const gauge=i===0||i===count?.064:.024
    span.box(i*step,height/2,0,gauge,height,gauge,paint)
  }
  if(lattice)for(let i=0;i<2;i++){
    const a=i*width/2,b=a+width/2
    for(const y of [rails[0],rails.at(-1)])span.beam(a,y,.044,b,rails[0]+rails.at(-1)-y,.044,.047,paint)
  }
  span.obstacle(width/2,0,width,.087)
}
