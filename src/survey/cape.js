// The Cape, 1900. The sill, walkable public rooms and joinery share
// the same irregular shell. The bow sets out the counter across the fork.
export const capeOrigin=[1295.5,565.5],capeRise=.15
// Dresser coordinates. The server faces the case from 730 mm out.
// Newel, English Victorian beer pub engine 2, 28 × 14 × 58 inches.
// The pivot, nozzle, ferrules and stroke are reconstructed.
export const capePump={
  pivot:1.17,grip:.163,axis:.24,jet:.477,lip:1.1195,pitch:.17,stand:.73,hand:.145,
  foot:[[.022,.018],[.026,.029],[.033,.031],[.038,.029],[.042,.023],[.048,.024],[.052,.027]],
  handle:[[.046,.024],[.054,.026],[.069,.021],[.088,.02],[.127,.024],[.163,.03],
    [.203,.034],[.225,.035],[.248,.033],[.261,.028],[.27,.022]],
  cap:[[.262,.026],[.266,.029],[.271,.029],[.275,.023],[.281,.021],[.285,.024],
    [.291,.023],[.298,.017],[.302,.009],[.3032,.005]]
}
export const capeCorners=[[15.156,1.91],[8.769,-2.561],[2.992,-6.737],[-.91,-8.022],[-4.36,-7.643],
  [-6.661,-4.704],[-6.48,-.626],[-4.65,2.353],[-3.293,4.562],[-1.91,6.894],[1.206,12.186]]
const [x,z]=capeCorners[4],[u,v]=capeCorners[5]
export const capeBar=[(x+u)/2,(z+v)/2,-Math.atan2(v-z,u-x)]
export function barPoint(a,b){
  const [x,z,yaw]=capeBar,c=Math.cos(yaw),s=Math.sin(yaw)
  return [capeOrigin[0]+x+c*a+s*b,capeOrigin[1]+z-s*a+c*b]
}

export function insideCape(a,b){
  const x=a-capeOrigin[0],z=b-capeOrigin[1]
  let inside=false
  for(let i=0,j=capeCorners.length-1;i<capeCorners.length;j=i++){
    const [l,p]=capeCorners[j],[r,q]=capeCorners[i]
    if((p>z)!==(q>z)&&x<l+(r-l)*(z-p)/(q-p))inside=!inside
  }
  return inside
}
