// A clear-sky radiance table shared by the two renderers. Integrate
// concentric atmospheric shells in kilometres. Squared elevation spacing
// resolves long slant paths near the horizon without a per-pixel march.
const width=64,height=32,layers=28,radius=6371
const air=new Uint8Array(width*height*4)
const shells=Array.from({length:layers+1},(_,i)=>56*(i/layers)**2)
function path(mu){
  const y=radius*mu
  const distance=shells.map(h=>Math.sqrt(y*y+h*(2*radius+h))-y)
  return distance.slice(1).map((d,j)=>d-distance[j])
}
const views=Array.from({length:width},(_,i)=>path((i/(width-1))**2))
const directions=[.112702,.5,.887298].map((mu,i)=>({mu,weight:i===1?4/9:5/18}))
const encode=x=>Math.round(255*Math.sqrt(Math.min(1,x)))
for(const [c,coefficient] of [.0058,.0135,.0331].entries()){
  const medium=shells.slice(1).map((top,i)=>{
    const h=(top+shells[i])*.5
    const rayleigh=coefficient*Math.exp(-h/8),mie=.014*Math.exp(-h/1.2)
    const extinction=rayleigh+mie
    const fraction=rayleigh/extinction
    return {extinction,fraction,albedo:fraction+.91*(1-fraction),depth:extinction*(top-shells[i])}
  })
  for(let j=0;j<height;j++){
    const sun=(j/(height-1))**2,beam=path(sun)
    const direct=new Float64Array(layers),diffuse=new Float64Array(layers)
    let optical=0
    for(let k=layers-1;k>=0;k--){
      const depth=beam[k]*medium[k].extinction
      direct[k]=Math.exp(-optical-depth*.5)
      optical+=depth
    }
    // Propagate three orders of diffuse return through the column.
    // Angular quadrature covers both hemispheres and a diffuse ground.
    let ground=4*.16*sun*Math.exp(-optical)
    let source=direct.map((energy,k)=>energy*medium[k].albedo)
    for(let order=0;order<3;order++){
      const next=new Float64Array(layers)
      let reflected=0
      for(const {mu,weight} of directions){
        let incoming=0
        for(let k=layers-1;k>=0;k--){
          const half=Math.exp(-.5*medium[k].depth/mu)
          const middle=source[k]+(incoming-source[k])*half
          next[k]+=middle*weight*.5
          incoming=source[k]+(middle-source[k])*half
        }
        reflected+=.16*incoming*mu*2*weight
        incoming=ground
        for(let k=0;k<layers;k++){
          const half=Math.exp(-.5*medium[k].depth/mu)
          const middle=source[k]+(incoming-source[k])*half
          next[k]+=middle*weight*.5
          incoming=source[k]+(middle-source[k])*half
        }
      }
      for(let k=0;k<layers;k++){
        next[k]*=medium[k].albedo
        diffuse[k]+=next[k]
      }
      source=next
      ground=reflected
    }
    for(let i=0;i<width;i++){
      let transmittance=1,radiance=0,aerosol=0
      for(let k=0;k<layers;k++){
        const {extinction,fraction}=medium[k]
        const t=Math.exp(-views[i][k]*extinction)
        const weight=transmittance*(1-t)
        radiance+=weight*(direct[k]*fraction+diffuse[k])
        aerosol+=weight*direct[k]*(1-fraction)*.91
        transmittance*=t
      }
      const pixel=(i+j*width)*4
      air[pixel+c]=encode(.625*radiance)
      if(c===1)air[pixel+3]=encode(aerosol)
    }
  }
}
export default air
