import {habitat,inReach,habitatRegion} from './habitat.js'

function cellNoise(x,y){
  let h=Math.imul(x,73856093)^Math.imul(y,19349663)
  h=Math.imul(h^(h>>>16),0x7feb352d)
  return ((h^(h>>>15))>>>0)/2147483648-1
}
function noise(x,y){
  const a=Math.floor(x),b=Math.floor(y)
  let u=x-a,v=y-b
  u*=u*(3-2*u);v*=v*(3-2*v)
  return (cellNoise(a,b)*(1-u)+cellNoise(a+1,b)*u)*(1-v)+
    (cellNoise(a,b+1)*(1-u)+cellNoise(a+1,b+1)*u)*v
}

// Stain the field plan before compression. Work in the same survey frame
// as the growth mask, including the gutter shared between adjacent pages.
// Keep metalling, trodden paths and the exact edge of a headland intact.
export function meadowSoil(pixels,mask,side,west,north,pitch){
  const width=side*pitch
  const region=habitatRegion(west+width*.5,north+width*.5,width*.5)
  if(!region)return
  const {step}=region
  const cells=new Map()
  function sample(i,j){
    const key=i+j*65536
    let cell=cells.get(key)
    if(!cell){
      const s=habitat(step*(i+.5),step*(j+.5))
      const meadow=s&&s.use!=='outside'
      cell=meadow?[s.moisture-.35,s.shade,s.litter,s.wear]:[0,0,0,0]
      cells.set(key,cell)
    }
    return cell
  }
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
    const k=4*(y*side+x)
    if(!mask[k]||!pixels[k+3])continue
    const a=west+(x+.5)*pitch,b=north+(y+.5)*pitch
    if(!inReach(a,b))continue
    const u=a/step-.5,v=b/step-.5,i=Math.floor(u),j=Math.floor(v)
    const p=sample(i,j),q=sample(i+1,j),r=sample(i,j+1),s=sample(i+1,j+1)
    const blend=n=>(p[n]+(q[n]-p[n])*(u-i))*(1-v+j)+(r[n]+(s[n]-r[n])*(u-i))*(v-j)
    const damp=blend(0),shade=blend(1),mulch=blend(2),wear=blend(3)
    // Blown grass and the longer, irregular sweeps of a wet hollow.
    const sweep=noise(.029*a+.041*b,.019*a-.021*b)
    const tuft=noise(.31*a-.14*b+2*sweep,.11*a+.19*b)
    const light=1-.13*damp-.24*shade+.066*sweep+.069*tuft
    pixels[k]=pixels[k]*light-12*damp+11*mulch+16*wear
    pixels[k+1]=pixels[k+1]*light-8*mulch+4*wear
    pixels[k+2]=pixels[k+2]*light+6*damp-5*mulch
  }
}
