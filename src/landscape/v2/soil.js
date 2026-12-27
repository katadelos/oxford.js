import {habitat,inReach,habitatRegion,canopyAt} from './habitat.js'
import {nearWood,soilNoise} from './groundRegion.js'
import {environment} from './environment.js'

// Riutta et al. (2012), Wytham Woods, pp. 127–129. Moist interior plots
// lost litter faster than dry edges. Rates here are visual estimates.
// Use soil moisture for breakdown and the passing shower only for wetting.
export function floorState(site){
  const {moisture,drainage,shadow,litter,wear,fresh}=site
  const {wetness,snow}=environment
  const damp=Math.min(1,moisture+wetness*(.12+.38*(1-drainage)))
  const light=(1-.59*shadow)*(1-.22*wetness-.09*damp)
  const decay=moisture*(.26+.23*drainage)*(1-fresh)
  return {damp,light,fresh:fresh*(1-.37*damp),
    litter:litter*(1-decay)*(1-.8*wear)*(1-snow)}
}

// The archived plan holds the long-term humus layer. A cold bare crown
// still has dark soil below it. Keep the day's leaf bank in floorState.
// Sample only near actual trees, on a survey-aligned lattice shared by
// touching pages. Three tones preserve long runs in the packed fields.
function stainCover(pixels,mask,side,west,north,pitch,region){
  const step=4,width=side*pitch
  if(!nearWood(west+width/2,north+width/2,width/2+step))return
  const left=Math.floor(west/step)*step,top=Math.floor(north/step)*step
  const n=Math.ceil(width/step)+2,bed=new Float32Array(n*n),site={}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    canopyAt(left+step*i,top+step*j,site)
    // The copse study's split between oblique shade and vertical cover.
    // Fallen leaves soften that edge downwind of the outermost boughs.
    const cover=.43*site.shade+.57*site.overhead
    bed[i+j*n]=.8*cover+.2*site.mulch
  }
  const edge=m=>Math.max(0,Math.min(side,Math.ceil(m/pitch-.5)))
  for(let j=1;j<n;j++)for(let i=1;i<n;i++){
    const k=i+n*j,p=bed[k-n-1],q=bed[k-n],r=bed[k-1],s=bed[k]
    if(Math.max(p,q,r,s)<.24)continue
    const u=left-west+step*(i-1),v=top-north+step*(j-1)
    const x0=edge(u),x1=edge(u+step),y0=edge(v),y1=edge(v+step)
    for(let y=y0;y<y1;y++){
      const t=((y+.5)*pitch-v)/step,l=p+(r-p)*t,h=q+(s-q)*t
      for(let x=x0;x<x1;x++){
        const offset=4*(x+side*y)
        if(!mask[offset]||mask[offset]>54||!pixels[offset+3])continue
        if(region&&inReach(west+(x+.5)*pitch,north+(y+.5)*pitch))continue
        const f=l+(h-l)*((x+.5)*pitch-u)/step
        if(f<.24)continue
        const w=f<.4?.23:f<.58?.49:.78
        pixels[offset]+=(83-pixels[offset])*w
        pixels[offset+1]+=(57-pixels[offset+1])*w
        pixels[offset+2]+=(33-pixels[offset+2])*w
      }
    }
  }
}

// Stain the field plan before compression. Work in the same survey frame
// as the growth mask, including the gutter shared between adjacent pages.
// Keep metalling, trodden paths and the exact edge of a headland intact.
export function meadowSoil(pixels,mask,side,west,north,pitch){
  const width=side*pitch
  const region=habitatRegion(west+width*.5,north+width*.5,width*.5)
  stainCover(pixels,mask,side,west,north,pitch,region)
  if(!region)return
  const {step}=region
  const cells=new Map()
  function sample(i,j){
    const key=i+j*65536
    let cell=cells.get(key)
    if(!cell){
      const s=habitat(step*(i+.5),step*(j+.5))
      const meadow=s&&s.use!=='outside'
      cell=meadow?[s.moisture-.35,s.shade,s.mulch,s.wear]:[0,0,0,0]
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
    // Taunt POX0091306, Crawley, 1900. Short mottled pasture down to
    // the water. The broad sweeps of damp ground are inferred.
    const sweep=soilNoise(.029*a+.041*b,.019*a-.021*b)
    const tuft=soilNoise(.31*a-.14*b+2*sweep,.11*a+.19*b)
    const light=1-.13*damp-.24*shade+.066*sweep+.069*tuft
    pixels[k]=pixels[k]*light-12*damp+11*mulch+16*wear
    pixels[k+1]=pixels[k+1]*light-8*mulch+4*wear
    pixels[k+2]=pixels[k+2]*light+6*damp-5*mulch
  }
}
