// Survey frame of the original Beaumont Street front. The treads run
// inwards from the projecting face of the porch, down the local -z axis.
export const randolphPorch={east:196.08,south:-23.95,yaw:Math.PI+.26,
  front:.18,width:2.26,depth:2.82,screen:.203,sill:.12,rise:.16,treads:[.47,.16,-.15]}

const {east,south,yaw,front,width,depth,screen,sill,rise,treads}=randolphPorch
const c=Math.cos(yaw),s=Math.sin(yaw)
export const randolphPoint=(x,z)=>[east+c*x+s*z,south-s*x+c*z]

export function randolphRise(a,b){
  const x=c*(a-east)-s*(b-south),z=s*(a-east)+c*(b-south)-front
  if(Math.abs(x)>width/2||z>treads[0]||z<screen-depth)return
  let y=sill
  for(const nose of treads)if(z<=nose)y+=rise
  return y
}
